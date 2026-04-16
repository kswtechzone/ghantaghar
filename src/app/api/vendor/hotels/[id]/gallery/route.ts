import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import fs from "fs";
import path from "path";

// Add a new gallery image
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const resolvedParams = await params;
    const formData = await req.formData();
    
    // Support multiple files from formData using 'images' instead of 'image'
    const imageFiles = formData.getAll("images") as File[];
    
    if (!imageFiles || imageFiles.length === 0) {
      return NextResponse.json({ error: "No image files provided" }, { status: 400 });
    }

    // Verify vendor owns the hotel
    const hotel = await prisma.hotel.findUnique({
      where: { id: resolvedParams.id },
      include: { vendor: true }
    });

    if (!hotel || hotel.vendor.userId !== session.userId) {
      return NextResponse.json({ error: "Unauthorized or hotel not found" }, { status: 403 });
    }

    const uploadDir = path.join(process.cwd(), "public/uploads/hotels/gallery");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

    // Save and Create mappings for all uploaded images
    const createdImagesData: any[] = [];
    
    for (const imageFile of imageFiles) {
      if (imageFile.size === 0) continue;
      
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const ext = imageFile.name.split('.').pop() || 'png';
      const filename = `${Date.now()}-gallery-${Math.random().toString(36).substring(7)}.${ext}`;
      fs.writeFileSync(path.join(uploadDir, filename), buffer);
      
      const imageUrl = `/uploads/hotels/gallery/${filename}`;
      createdImagesData.push({
        hotelId: hotel.id,
        imageUrl: imageUrl
      });
    }

    if (createdImagesData.length === 0) {
       return NextResponse.json({ error: "No valid images found" }, { status: 400 });
    }

    await prisma.hotelImage.createMany({
      data: createdImagesData
    });

    // Fetch the newly created records (because createMany doesn't return them directly)
    const newImages = await prisma.hotelImage.findMany({
      where: {
        hotelId: hotel.id,
        imageUrl: { in: createdImagesData.map(img => img.imageUrl) }
      }
    });

    return NextResponse.json(newImages, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Gallery Upload Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// Delete a gallery image
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const resolvedParams = await params;
    const { imageId } = await req.json();

    if (!imageId) return NextResponse.json({ error: "Image ID required" }, { status: 400 });

    const hotel = await prisma.hotel.findUnique({
      where: { id: resolvedParams.id },
      include: { vendor: true, images: true }
    });

    if (!hotel || hotel.vendor.userId !== session.userId) {
      return NextResponse.json({ error: "Unauthorized or hotel not found" }, { status: 403 });
    }

    const imageObj = hotel.images.find(img => img.id === imageId);
    if (!imageObj) return NextResponse.json({ error: "Image not found" }, { status: 404 });

    // Option: physically remove from disk to save space
    try {
       const absolutePath = path.join(process.cwd(), "public", imageObj.imageUrl);
       if (fs.existsSync(absolutePath)) {
           fs.unlinkSync(absolutePath);
       }
    } catch(e) {
       console.error("Failed to delete physical file", e);
    }

    // Delete DB record
    await prisma.hotelImage.delete({ where: { id: imageId } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
     if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
