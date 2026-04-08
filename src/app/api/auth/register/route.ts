import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signToken } from "@/lib/jwt";

export async function POST(req: Request) {
  try {
    const { name, email, password, role, phone } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Role validation
    const validRole = ["USER", "VENDOR", "ADMIN"].includes(role) ? role : "USER";

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: validRole,
        phone,
      },
    });

    // If Vendor, also create a Vendor profile
    if (validRole === "VENDOR") {
      await prisma.vendor.create({
        data: {
          userId: user.id,
          businessName: `${name}'s Business`, // Temporary filler, vendor should setup later
          approvalStatus: "PENDING",
        },
      });
    }

    const token = signToken({ userId: user.id, role: user.role });

    // Set the cookie
    const response = NextResponse.json({
      message: "Registration successful",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Registraton Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
