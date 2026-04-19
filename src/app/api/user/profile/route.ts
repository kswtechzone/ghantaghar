import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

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
      try {
        const buffer = Buffer.from(await imageFile.arrayBuffer());
        const { url } = await uploadToCloudinary(buffer, "profiles", { filename: imageFile.name });
        imagePath = url;
      } catch (uploadError: any) {
        console.error("Cloudinary Upload Error Details:", uploadError);
        return NextResponse.json({ 
          error: "Failed to upload image. Please check your Cloudinary configuration.",
          details: uploadError.message
        }, { status: 500 });
      }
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
