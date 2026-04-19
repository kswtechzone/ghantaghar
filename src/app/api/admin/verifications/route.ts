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
            phoneCode: true,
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

    // Update models atomically
    const finalDoc = await prisma.$transaction(async (tx) => {
      // Update document status
      const ud = await tx.userDocument.update({
        where: { id: documentId },
        data: { verificationStatus: status }
      });

      if (status === "APPROVED") {
        await tx.user.update({
          where: { id: doc.userId },
          data: { isVerified: true }
        });
        await tx.vendor.updateMany({
          where: { userId: doc.userId },
          data: { approvalStatus: "APPROVED" }
        });
      } else if (status === "REJECTED") {
        await tx.user.update({
          where: { id: doc.userId },
          data: { isVerified: false }
        });
        await tx.vendor.updateMany({
          where: { userId: doc.userId },
          data: { approvalStatus: "REJECTED" }
        });
      }
      return ud;
    });

    // Create notification for the user
    await prisma.notification.create({
      data: {
        userId: doc.userId,
        title: `Identification ${status === "APPROVED" ? "Verified" : "Rejected"}`,
        message: `Your identification document (${doc.documentType}) has been ${status.toLowerCase()} by the admin.`,
        link: "/profile"
      }
    });

    return NextResponse.json({ message: "Verification status updated", document: finalDoc });
  } catch (error: any) {
    console.error("[Verifications PATCH Error]:", error);
    const status = error.message === "Unauthorized" || error.message === "Forbidden" ? 401 : 500;
    return NextResponse.json({ error: error.message }, { status });
  }
}
