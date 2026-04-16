import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    // Parallelize queries for efficiency
    const [
      allUsers,
      activeVendorsCount,
      hotels,
      bookings,
      recentBookings,
      recentVendors,
      pendingVerificationsCount,
      deletionRequestsCount,
      blogsCount
    ] = await Promise.all([
      // 1. User breakdown
      prisma.user.findMany({ select: { role: true } }),
      
      // 2. Active Vendors
      prisma.vendor.count({ where: { isArchived: false } }),
      
      // 3. Hotel breakdown
      prisma.hotel.findMany({ select: { status: true } }),
      
      // 4. Booking finances
      prisma.booking.findMany({
        select: { status: true, totalPrice: true, paymentStatus: true }
      }),
      
      // 5. Recent Activity
      prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { 
          user: { select: { name: true } },
          room: { include: { hotel: { select: { name: true } } } }
        }
      }),
      prisma.vendor.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } }
      }),

      // 6. Actionable items
      prisma.userDocument.count({ where: { verificationStatus: "PENDING" } }),
      prisma.vendor.count({ where: { deletionRequest: true, isArchived: false } }),
      prisma.blog.count()
    ]);

    // Aggregate User Stats
    const userStats = {
      total: allUsers.length,
      customers: allUsers.filter(u => u.role === "USER").length,
      vendors: allUsers.filter(u => u.role === "VENDOR").length,
      admins: allUsers.filter(u => u.role === "ADMIN").length,
    };

    // Aggregate Hotel Stats
    const hotelStats = {
      total: hotels.length,
      live: hotels.filter(h => h.status === "APPROVED").length,
      pending: hotels.filter(h => h.status === "PENDING").length,
      suspended: hotels.filter(h => h.status === "SUSPENDED").length,
    };

    // Aggregate Booking & Revenue Stats
    const actualRevenue = bookings
      .filter(b => b.paymentStatus === "PAID")
      .reduce((acc, curr) => acc + curr.totalPrice, 0);

    const projectedRevenue = bookings
      .filter(b => b.paymentStatus !== "PAID" && (b.status === "ACCEPTED" || b.status === "PENDING"))
      .reduce((acc, curr) => acc + curr.totalPrice, 0);

    const bookingStats = {
      total: bookings.length,
      accepted: bookings.filter(b => b.status === "ACCEPTED").length,
      pending: bookings.filter(b => b.status === "PENDING").length,
      completed: bookings.filter(b => b.status === "COMPLETED").length,
    };

    // Combine into a unified Recent Activity feed
    const activities = [
      ...recentBookings.map(b => ({
        id: b.id,
        type: "BOOKING",
        title: "New Booking",
        detail: `${b.user?.name || 'A user'} booked ${b.room?.hotel?.name || 'a room'} ($${b.totalPrice})`,
        date: b.createdAt,
        status: b.status
      })),
      ...recentVendors.map(v => ({
        id: v.id,
        type: "VENDOR",
        title: "Vendor Registration",
        detail: `${v.businessName} (${v.user?.name || 'Unknown'}) signed up`,
        date: v.createdAt,
        status: v.approvalStatus
      }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 15);

    return NextResponse.json({
      counts: {
        users: userStats,
        activeVendors: activeVendorsCount,
        hotels: hotelStats,
        bookings: bookingStats,
        blogs: blogsCount,
      },
      revenue: {
        actual: actualRevenue,
        projected: projectedRevenue
      },
      pendingActions: {
        verifications: pendingVerificationsCount,
        deletions: deletionRequestsCount,
        total: pendingVerificationsCount + deletionRequestsCount
      },
      recentActivities: activities
    });

  } catch (error: any) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
