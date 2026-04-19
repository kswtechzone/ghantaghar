import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { uploadToCloudinary } from "@/lib/cloudinary";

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
    
    const { url } = await uploadToCloudinary(buffer, safeType, { filename: file.name });
    
    return NextResponse.json({ url }, { status: 201 });

  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Upload Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
