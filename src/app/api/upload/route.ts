import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { requireAuth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    // Allow USER, VENDOR, and ADMIN
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || "general"; // general, verification, etc.

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    // Safe folder name
    const safeType = type.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const uploadDir = path.join(process.cwd(), `public/uploads/${safeType}`);
    
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    const ext = file.name.split('.').pop() || 'png';
    const filename = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
    const filePath = path.join(uploadDir, filename);

    fs.writeFileSync(filePath, buffer);

    const relativeUrl = `/uploads/${safeType}/${filename}`;
    
    return NextResponse.json({ url: relativeUrl }, { status: 201 });

  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Upload Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
