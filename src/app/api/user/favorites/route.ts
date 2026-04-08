import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { searchParams } = new URL(req.url);
    const expanded = searchParams.get("expanded") === "true";

    if (expanded) {
      const favs = await prisma.favorite.findMany({
        where: { userId: session.userId },
        include: {
          hotel: {
            include: {
              reviews: true,
              rooms: { include: { pricing: true } }
            }
          }
        }
      });
      return NextResponse.json(favs.map(f => f.hotel).filter(Boolean));
    }

    const favs = await prisma.favorite.findMany({
      where: { userId: session.userId },
      select: { hotelId: true }
    });
    return NextResponse.json(favs.map(f => f.hotelId));
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json([], { status: 200 }); // Not logged in, return empty
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { hotelId } = await req.json();

    if (!hotelId) return NextResponse.json({ error: "Missing hotelId" }, { status: 400 });

    const fav = await prisma.favorite.create({
      data: {
        userId: session.userId,
        hotelId
      }
    });

    return NextResponse.json(fav, { status: 201 });
  } catch (error: any) {
    if (error.code === 'P2002') return NextResponse.json({ error: "Already favorited" }, { status: 409 });
    console.error("Favorite Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { searchParams } = new URL(req.url);
    const hotelId = searchParams.get("hotelId");

    if (!hotelId) return NextResponse.json({ error: "Missing hotelId" }, { status: 400 });

    await prisma.favorite.delete({
      where: {
        userId_hotelId: {
          userId: session.userId,
          hotelId
        }
      }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Delete Favorite Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
