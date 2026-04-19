import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    const vendors = await prisma.vendor.findMany({
      include: {
        hotels: true,
        user: {
          select: { name: true, email: true, phone: true, phoneCode: true, isVerified: true }
        }
      }
    });

    return NextResponse.json(vendors);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAuth(["ADMIN"]);
    const body = await req.json();
    const { vendorId, approvalStatus, adminFeedback, approveDeletion, rejectDeletion } = body;

    if (approveDeletion) {
      const updated = await prisma.$transaction(async (tx) => {
        const v = await tx.vendor.update({
          where: { id: vendorId },
          data: { isArchived: true, archivedAt: new Date(), deletionRequest: false }
        });
        // Also downgrade user role to USER
        await tx.user.update({
          where: { id: v.userId },
          data: { role: "USER" }
        });
        // Also suspend all their hotels
        await tx.hotel.updateMany({
          where: { vendorId: v.id },
          data: { status: "SUSPENDED" }
        });
        return v;
      });
      return NextResponse.json(updated);
    }

    if (rejectDeletion) {
      const updated = await prisma.vendor.update({
        where: { id: vendorId },
        data: { deletionRequest: false }
      });
      await prisma.notification.create({
        data: {
          userId: updated.userId,
          title: "Profile Deletion Request Rejected",
          message: `Your request to delete your profile was rejected by an administrator. ${adminFeedback ? `Feedback: ${adminFeedback}` : ""}`,
          link: "/dashboard/vendor"
        }
      });
      return NextResponse.json(updated);
    }

    if (!["PENDING", "APPROVED", "REJECTED"].includes(approvalStatus)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const isApp = approvalStatus === "APPROVED";

    const updatedVendor = await prisma.$transaction(async (tx) => {
      const v = await tx.vendor.update({
        where: { id: vendorId },
        data: { 
          approvalStatus, 
          adminFeedback,
          // Clear archiving flags if approved
          ...(isApp ? { isArchived: false, deletionRequest: false } : {})
        }
      });

      if (isApp) {
        await tx.user.update({
          where: { id: v.userId },
          data: { isVerified: true }
        });
      }
      
      return v;
    });

    await prisma.notification.create({
      data: {
        userId: updatedVendor.userId,
        title: `Account ${isApp ? "Approved!" : "Rejected"}`,
        message: `Your vendor account has been ${approvalStatus.toLowerCase()}. ${
          isApp ? "Your hotels are now live." : `Admin Feedback: ${adminFeedback || "Please contact support."}`
        }`,
        link: "/dashboard/vendor"
      }
    });

    return NextResponse.json(updatedVendor);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Admin Vendor PATCH error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
