import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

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

    // Save and Create mappings for all uploaded images
    const createdImagesData: any[] = [];
    
    for (const imageFile of imageFiles) {
      if (imageFile.size === 0) continue;
      
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const { url } = await uploadToCloudinary(buffer, "gallery");
      
      createdImagesData.push({
        hotelId: hotel.id,
        imageUrl: url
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

    // Note: In a production app, you might want to call cloudinary.uploader.destroy() here 
    // using the public_id of the image if you are storing it.
    // For now, we just delete the database record.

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
