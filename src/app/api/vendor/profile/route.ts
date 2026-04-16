import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth(["VENDOR"]);

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId },
      include: {
        user: {
          select: {
            isVerified: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

    return NextResponse.json(vendor);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const session = await requireAuth(["VENDOR"]);
    
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      include: { vendorProfile: true }
    });

    if (!user || !user.vendorProfile) {
      return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });
    }

    // if vendor is verified, they must request deletion
    if (user.isVerified) {
      const updated = await prisma.vendor.update({
        where: { id: user.vendorProfile.id },
        data: { deletionRequest: true }
      });

      // Notify admins
      const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
      if (admins.length > 0) {
        await prisma.notification.createMany({
          data: admins.map(admin => ({
            userId: admin.id,
            title: "Vendor Deletion Request",
            message: `Verified vendor ${user.vendorProfile?.businessName} has requested profile deletion.`,
            link: "/admin/dashboard?tab=VENDORS"
          }))
        });
      }

      return NextResponse.json({ message: "Deletion request submitted", vendor: updated });
    } else {
      // Unverified vendor archives directly
      const updated = await prisma.$transaction(async (tx) => {
        const v = await tx.vendor.update({
          where: { id: user.vendorProfile?.id },
          data: { 
            isArchived: true, 
            archivedAt: new Date(),
            deletionRequest: false 
          }
        });

        // Also downgrade user role to USER
        await tx.user.update({
          where: { id: v.userId },
          data: { role: "USER" }
        });

        // Suspend all hotels
        await tx.hotel.updateMany({
          where: { vendorId: v.id },
          data: { status: "SUSPENDED" }
        });

        return v;
      });

      return NextResponse.json({ message: "Profile archived", vendor: updated });
    }
  } catch (error: any) {
    console.error("Vendor Profile DELETE Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { cancelDeletionRequest } = await req.json();

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

    if (cancelDeletionRequest) {
      const updated = await prisma.vendor.update({
        where: { id: vendor.id },
        data: { deletionRequest: false }
      });
      return NextResponse.json({ message: "Deletion request cancelled", vendor: updated });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    console.error("Vendor Profile PATCH Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
