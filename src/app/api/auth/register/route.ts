import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signToken } from "@/lib/jwt";
import { validatePassword, sanitizeInput, isValidEmail } from "@/lib/validation";
import { withErrorHandler } from "@/lib/api-utils";
import logger from "@/lib/logger";

export const POST = withErrorHandler(async (req: Request) => {
  const body = await req.json();

  // Extract & sanitize inputs
  const name = sanitizeInput(body.name || "", 100);
  const email = sanitizeInput(body.email || "", 254).toLowerCase().trim();
  const password = typeof body.password === "string" ? body.password : "";
  const phone = sanitizeInput(body.phone || "", 20);
  const phoneCode = sanitizeInput(body.phoneCode || "", 10);
  const role = body.role;

  // Required fields
  if (!name || !email || !password || !phone || !phoneCode) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const passwordCheck = validatePassword(password);
  if (!passwordCheck.isValid) {
    return NextResponse.json({ error: "Weak password" }, { status: 400 });
  }

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return NextResponse.json({ error: "Email already exists" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash: hashedPassword,
      phone,
      phoneCode,
      role: ["USER", "VENDOR", "ADMIN"].includes(role) ? role : "USER",
      isVerified: false,
    },
  });

  if (user.role === "VENDOR") {
    await prisma.vendor.create({
      data: {
        userId: user.id,
        businessName: `${name}'s Business`,
        approvalStatus: "PENDING",
      },
    });
    
    logger.info({ msg: "New vendor registered", userId: user.id, email: user.email });
  }

  const token = signToken({ userId: user.id, role: user.role });
  const response = NextResponse.json({
    message: "Registration successful",
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });

  response.cookies.set("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 24,
    path: "/",
  });

  return response;
});
