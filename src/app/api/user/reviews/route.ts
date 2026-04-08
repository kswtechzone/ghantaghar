import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { hotelId, rating, comment } = await req.json();

    if (!hotelId || !rating) return NextResponse.json({ error: "Missing hotelId or rating" }, { status: 400 });

    const review = await prisma.review.create({
      data: {
        userId: session.userId,
        hotelId,
        rating: Number(rating),
        comment
      }
    });

    return NextResponse.json(review, { status: 201 });
  } catch (error: any) {
    console.error("Review Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
