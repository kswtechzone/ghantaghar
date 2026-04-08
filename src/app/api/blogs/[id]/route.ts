import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR", "ADMIN"]);
    const paramData = await params;
    const blogId = paramData.id;

    const blog = await prisma.blog.findUnique({ where: { id: blogId } });
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Admins can delete anything. Vendors can only delete their own.
    if (session.role === "VENDOR") {
      if (blog.authorId !== session.userId) {
        return NextResponse.json({ error: "Forbidden: You do not own this blog." }, { status: 403 });
      }
    }

    await prisma.blog.delete({
      where: { id: blogId }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Delete Blog Error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR", "ADMIN"]);
    const paramData = await params;
    const blogId = paramData.id;
    const body = await req.json();

    const blog = await prisma.blog.findUnique({ where: { id: blogId } });
    if (!blog) {
      return NextResponse.json({ error: "Blog not found" }, { status: 404 });
    }

    // Admins can patch anything. Vendors can only patch their own.
    if (session.role === "VENDOR") {
      if (blog.authorId !== session.userId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
    }

    // Images logic
    let imagesUpdate = {};
    if (body.images) {
      if (body.images.length > 5) {
        return NextResponse.json({ error: "Maximum of 5 images allowed per blog" }, { status: 400 });
      }
      imagesUpdate = {
        images: {
          deleteMany: {}, // Clear old
          create: body.images.map((url: string) => ({ imageUrl: url }))
        }
      };
    }

    const updatedBlog = await prisma.blog.update({
      where: { id: blogId },
      data: {
        ...(body.title && { title: body.title }),
        ...(body.content && { content: body.content }),
        ...imagesUpdate
      },
      include: { images: true }
    });

    return NextResponse.json(updatedBlog);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Patch Blog Error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
