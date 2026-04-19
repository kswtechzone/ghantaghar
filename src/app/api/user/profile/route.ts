import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import fs from "fs";
import path from "path";

export async function GET() {
  try {
    const session = await requireAuth();
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        phoneCode: true,
        role: true,
        image: true,
        isVerified: true,
        vendorProfile: {
          select: {
            businessName: true,
            approvalStatus: true,
            isArchived: true,
            deletionRequest: true
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(user);
  } catch (error: any) {
    console.error("Profile GET Error:", error);
    const status = error.message === "Unauthorized" || error.message === "Forbidden" ? 401 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await requireAuth();
    const formData = await req.formData();
    
    const name = formData.get("name") as string;
    const phone = formData.get("phone") as string;
    const phoneCode = formData.get("phoneCode") as string;
    const businessName = formData.get("businessName") as string | null;
    const imageFile = formData.get("image") as File | null;

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    let imagePath = undefined;
    if (imageFile && imageFile.size > 0) {
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const uploadDir = path.join(process.cwd(), "public/uploads/profiles");
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const ext = imageFile.name.split('.').pop() || 'png';
      const filename = `${session.userId}-${Date.now()}.${ext}`;
      const fullPath = path.join(uploadDir, filename);
      fs.writeFileSync(fullPath, buffer);
      imagePath = `/uploads/profiles/${filename}`;
    }

    // Update User record
    const updatedUser = await prisma.user.update({
      where: { id: session.userId },
      data: {
        name,
        phone,
        phoneCode,
        ...(imagePath ? { image: imagePath } : {})
      },
      select: {
        id: true,
        name: true,
        role: true
      }
    });

    // Update Vendor record if applicable (defensive upsert)
    if (updatedUser.role === "VENDOR" && businessName) {
      await prisma.vendor.upsert({
        where: { userId: session.userId },
        update: { businessName },
        create: { 
          userId: session.userId,
          businessName: businessName,
          approvalStatus: "PENDING" 
        }
      });
    }

    // Return the full updated user with vendor profile
    const finalUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        phoneCode: true,
        role: true,
        image: true,
        isVerified: true,
        vendorProfile: {
          select: {
            businessName: true,
            approvalStatus: true,
            isArchived: true,
            deletionRequest: true
          }
        }
      }
    });

    return NextResponse.json(finalUser);
  } catch (error: any) {
    console.error("Profile Update Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
