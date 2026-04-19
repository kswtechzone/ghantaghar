import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signToken } from "@/lib/jwt";
import { validatePassword, sanitizeInput, isValidEmail } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Extract & sanitize inputs
    const name = sanitizeInput(body.name || "", 100);
    const email = sanitizeInput(body.email || "", 254).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";
    const phone = sanitizeInput(body.phone || "", 20);
    const phoneCode = sanitizeInput(body.phoneCode || "", 10);
    const role = body.role;

    // Required fields
    if (!name || !email || !password || !phone || !phoneCode) {
      return NextResponse.json({ error: "Missing required fields (Name, Email, Password, Phone, and Country Code are mandatory)" }, { status: 400 });
    }

    // Email format check
    if (!isValidEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    // Password policy enforcement
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.isValid) {
      return NextResponse.json(
        { error: "Password does not meet requirements: " + passwordCheck.errors.join(" ") },
        { status: 400 }
      );
    }

    // Role validation
    const validRole = ["USER", "VENDOR", "ADMIN"].includes(role) ? role : "USER";

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Email already in use" }, { status: 409 });
    }

    // bcrypt with cost factor 12 (stronger than default 10)
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: validRole,
        phone,
        phoneCode,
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

      // Trigger realtime notification to all admins
      const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
      if (admins.length > 0) {
        await prisma.notification.createMany({
          data: admins.map(admin => ({
            userId: admin.id,
            title: "New Vendor Registered",
            message: `Vendor ${name} (${email}) has joined the platform and is awaiting approval.`,
            link: "/admin/dashboard?tab=VENDORS"
          }))
        });
      }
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
    console.error("Registration Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
