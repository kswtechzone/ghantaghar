import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const purposes = await prisma.stayPurpose.findMany({
      orderBy: { name: 'asc' }
    });
    return NextResponse.json(purposes);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
