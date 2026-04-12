import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    
    const documents = await prisma.userDocument.findMany({
      where: { userId: session.userId },
      orderBy: { uploadedAt: "desc" }
    });

    return NextResponse.json(documents);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { documentUrl, documentType } = await req.json();

    if (!documentUrl) {
      return NextResponse.json({ error: "Document URL is required" }, { status: 400 });
    }

    const newDoc = await prisma.userDocument.create({
      data: {
        userId: session.userId,
        documentUrl,
        documentType: documentType || "ID_CARD",
        verificationStatus: "PENDING"
      }
    });

    return NextResponse.json(newDoc, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}
