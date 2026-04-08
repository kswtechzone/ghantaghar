import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import fs from "fs";
import path from "path";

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
    const uploadDir = path.join(process.cwd(), "public/uploads/rooms");
    
    // Ensure directory exists
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate unique filename
    const ext = file.name.split('.').pop() || 'png';
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
    const filePath = path.join(uploadDir, filename);

    // Write file to filesystem
    fs.writeFileSync(filePath, buffer);

    // Save record to DB
    const relativeUrl = `/uploads/rooms/${filename}`;
    const newImage = await prisma.roomImage.create({
      data: {
        roomId,
        imageUrl: relativeUrl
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
