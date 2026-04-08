import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    
    // Vendor check vs Admin check
    let whereClause = {};
    if (session.role === "VENDOR") {
      const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
      if (vendor) {
        whereClause = { vendorId: vendor.id };
      }
    } else if (session.role === "USER") {
      // Normal users can filter by vendor if needed via searchParams, else they see all
      const { searchParams } = new URL(req.url);
      const vendorId = searchParams.get("vendorId");
      if (vendorId) {
        whereClause = { vendorId };
      }
    }
    // Admins see all by default unless specifying filter

    const blogs = await prisma.blog.findMany({
      where: whereClause,
      include: {
        images: true,
        author: { select: { name: true, role: true } },
        vendor: { select: { businessName: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(blogs);
  } catch (error: any) {
    console.error("Fetch Blogs Error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["VENDOR", "ADMIN"]);
    const body = await req.json();
    const { title, content, images } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    if (images && images.length > 5) {
      return NextResponse.json({ error: "Maximum of 5 images allowed per blog" }, { status: 400 });
    }

    let vendorId = null;
    if (session.role === "VENDOR") {
      const vendor = await prisma.vendor.findUnique({ where: { userId: session.userId } });
      if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 403 });
      vendorId = vendor.id;
    }

    const blog = await prisma.blog.create({
      data: {
        title,
        content,
        authorId: session.userId,
        vendorId,
        images: {
          create: images && Array.isArray(images) ? images.map((url: string) => ({ imageUrl: url })) : []
        }
      },
      include: {
        images: true,
        author: { select: { name: true, role: true } },
        vendor: { select: { businessName: true } }
      }
    });

    return NextResponse.json(blog, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Create Blog Error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
