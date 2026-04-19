import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["VENDOR"]);
    
    // Parse form data
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const roomId = formData.get("roomId") as string | null;

    if (!file || !roomId) {
      return NextResponse.json({ error: "Missing file or roomId" }, { status: 400 });
    }

    // Verify vendor owns this room via hotel ownership
    const room = await prisma.room.findFirst({
      where: {
        id: roomId,
        hotel: { vendor: { userId: session.userId } }
      }
    });

    if (!room) {
      return NextResponse.json({ error: "Room not found or unauthorized" }, { status: 403 });
    }

    // Determine upload directory
    const buffer = Buffer.from(await file.arrayBuffer());
    
    const { url } = await uploadToCloudinary(buffer, "rooms", { filename: file.name });

    // Save record to DB
    const newImage = await prisma.roomImage.create({
      data: {
        roomId,
        imageUrl: url
      }
    });

    return NextResponse.json(newImage, { status: 201 });

  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Upload Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
