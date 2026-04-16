import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { paymentMethod } = await req.json();

    // 1. Verify existence and ownership
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { room: true }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.userId !== session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // 2. Verify status (only paid if accepted)
    if (booking.status !== "ACCEPTED") {
      return NextResponse.json({ error: "Booking must be accepted before payment" }, { status: 400 });
    }

    if (booking.paymentStatus === "PAID") {
      return NextResponse.json({ error: "Booking is already paid" }, { status: 400 });
    }

    // 3. Simulate payment processing (placeholder for real integration)
    // In a real scenario, you'd call Stripe/Khalti API here.
    const transactionId = `TXN_${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // 4. Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id },
      data: {
        paymentStatus: "PAID",
        paymentMethod: paymentMethod || "CARD_STUB",
        transactionId: transactionId
      }
    });

    return NextResponse.json({
      message: "Payment successful",
      booking: updatedBooking
    });

  } catch (error: any) {
    console.error("Payment Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
