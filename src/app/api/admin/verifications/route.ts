import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    // Only Super Admins can see verification queue
    await requireAuth(["ADMIN"]);
    
    const pendingDocs = await prisma.userDocument.findMany({
      where: { 
        verificationStatus: "PENDING"
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true
          }
        }
      },
      orderBy: { uploadedAt: "desc" }
    });

    return NextResponse.json(pendingDocs);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAuth(["ADMIN"]);
    const { documentId, status } = await req.json();

    if (!documentId || !status) {
      return NextResponse.json({ error: "Document ID and status are required" }, { status: 400 });
    }

    // Find the document to know which user it belongs to
    const doc = await prisma.userDocument.findUnique({
      where: { id: documentId }
    });

    if (!doc) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 });
    }

    // Update document status
    const updatedDoc = await prisma.userDocument.update({
      where: { id: documentId },
      data: { verificationStatus: status }
    });

    // If approved, mark the user as verified
    if (status === "APPROVED") {
      await prisma.user.update({
        where: { id: doc.userId },
        data: { isVerified: true }
      });
    } else if (status === "REJECTED") {
        // If rejected, ensure user is NOT verified (safety check)
        await prisma.user.update({
            where: { id: doc.userId },
            data: { isVerified: false }
        });
    }

    return NextResponse.json({ message: "Verification status updated", document: updatedDoc });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}
