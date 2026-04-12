import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    // Parallelize queries for efficiency
    const [
      userCount,
      vendorCount,
      hotels,
      bookings,
      recentBookings,
      recentVendors
    ] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.vendor.count(),
      prisma.hotel.findMany({
        select: { status: true }
      }),
      prisma.booking.findMany({
        select: { status: true, totalPrice: true }
      }),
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
      })
    ]);

    // Aggregate Hotel Stats
    const hotelStats = {
      total: hotels.length,
      approved: hotels.filter(h => h.status === "APPROVED").length,
      pending: hotels.filter(h => h.status === "PENDING").length,
    };

    // Aggregate Booking & Revenue Stats
    const totalRevenue = bookings
      .filter(b => b.status === "ACCEPTED" || b.status === "COMPLETED")
      .reduce((acc, curr) => acc + curr.totalPrice, 0);

    const bookingStats = {
      total: bookings.length,
      accepted: bookings.filter(b => b.status === "ACCEPTED").length,
      pending: bookings.filter(b => b.status === "PENDING").length,
    };

    // Combine into a unified Recent Activity feed
    const activities = [
      ...recentBookings.map(b => ({
        id: b.id,
        type: "BOOKING",
        title: "New Booking",
        detail: `${b.user.name} booked ${b.room.hotel.name} ($${b.totalPrice})`,
        date: b.createdAt,
        status: b.status
      })),
      ...recentVendors.map(v => ({
        id: v.id,
        type: "VENDOR",
        title: "Vendor Registration",
        detail: `${v.businessName} (${v.user.name}) signed up`,
        date: v.createdAt,
        status: v.approvalStatus
      }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10);

    return NextResponse.json({
      counts: {
        users: userCount,
        vendors: vendorCount,
        hotels: hotelStats,
        bookings: bookingStats
      },
      revenue: {
        total: totalRevenue
      },
      recentActivities: activities
    });

  } catch (error: any) {
    console.error("Analytics API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 401 });
  }
}
