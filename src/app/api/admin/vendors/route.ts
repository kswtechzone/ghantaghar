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
          select: { name: true, email: true, phone: true }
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
    const { vendorId, approvalStatus, adminFeedback } = await req.json(); // PENDING, APPROVED, REJECTED

    if (!["PENDING", "APPROVED", "REJECTED"].includes(approvalStatus)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    const updatedVendor = await prisma.vendor.update({
      where: { id: vendorId },
      data: { approvalStatus, adminFeedback }
    });

    const isApp = approvalStatus === "APPROVED";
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
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
