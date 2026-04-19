import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth(["VENDOR", "ADMIN"]);
    
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json([]);

    const hotels = await prisma.hotel.findMany({
      where: { vendorId: vendor.id },
      include: {
        rooms: {
          include: { pricing: true, images: true, dynamicPricing: true }
        },

        reviews: {
          include: { user: true }
        },
        images: true,
        stayPurposes: true,
        hotelAmenities: true
      }
    });

    return NextResponse.json(hotels);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const formData = await req.formData();

    const name = formData.get("name") as string;
    const country = formData.get("country") as string;
    const district = formData.get("district") as string;
    const city = formData.get("city") as string;
    const street = formData.get("street") as string;
    const zipCode = formData.get("zipCode") as string | null;
    const description = formData.get("description") as string;
    const googleMapsLink = formData.get("googleMapsLink") as string | null;
    const amenitiesJson = formData.get("amenities") as string | null;
    const stayPurposesJson = formData.get("stayPurposes") as string | null;
    let amenities: string[] = [];
    let stayPurposes: string[] = [];
    if (amenitiesJson) {
      try { amenities = JSON.parse(amenitiesJson); } catch(e) {}
    }
    if (stayPurposesJson) {
      try { stayPurposes = JSON.parse(stayPurposesJson); } catch(e) {}
    }
    
    const coverFile = formData.get("coverImage") as File | null;
    const docFile = formData.get("registrationDoc") as File | null;

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

    // Enforce: Vendors with a suspended property cannot create more than 1 property total
    const existingHotels = await prisma.hotel.findMany({
      where: { vendorId: vendor.id }
    });

    const hasSuspended = existingHotels.some(h => h.status === "SUSPENDED");

    if (hasSuspended) {
      return NextResponse.json(
        { error: "Your account has suspended properties. You cannot create new listings until the suspension is resolved." }, 
        { status: 403 }
      );
    }

    // Handle Cover Image Upload
    let coverImage = null;
    if (coverFile && coverFile.size > 0) {
      const buffer = Buffer.from(await coverFile.arrayBuffer());
      const uploadDir = path.join(process.cwd(), "public/uploads/hotels");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const ext = coverFile.name.split('.').pop() || 'png';
      const filename = `${Date.now()}-img-${Math.random().toString(36).substring(7)}.${ext}`;
      fs.writeFileSync(path.join(uploadDir, filename), buffer);
      coverImage = `/uploads/hotels/${filename}`;
    }

    // Handle Registration Document Upload
    let registrationDoc = null;
    if (docFile && docFile.size > 0) {
      const buffer = Buffer.from(await docFile.arrayBuffer());
      const uploadDir = path.join(process.cwd(), "public/uploads/documents");
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      const ext = docFile.name.split('.').pop() || 'pdf';
      const filename = `${Date.now()}-doc-${Math.random().toString(36).substring(7)}.${ext}`;
      fs.writeFileSync(path.join(uploadDir, filename), buffer);
      registrationDoc = `/uploads/documents/${filename}`;
    }
    const newHotel = await prisma.hotel.create({
      data: {
        vendorId: vendor.id,
        name,
        location: `${city}, ${country}`, // Legacy string
        country,
        district,
        city,
        street,
        zipCode,
        coverImage,
        registrationDoc,
        googleMapsLink,
        description,
        hotelAmenities: {
          create: amenities.map(id => ({ amenityId: id }))
        },
        stayPurposes: {
          create: stayPurposes.map(id => ({ purposeId: id }))
        }
      }
    });


    // Reset status back to pending upon new submission
    await prisma.vendor.update({
      where: { id: vendor.id },
      data: { approvalStatus: "PENDING", adminFeedback: null }
    });

    // Notify admins
    const admins = await prisma.user.findMany({ where: { role: "ADMIN" } });
    if (admins.length > 0) {
      await prisma.notification.createMany({
        data: admins.map((admin: { id: string }) => ({
          userId: admin.id,
          title: "New Hotel Registered",
          message: `Vendor ${vendor.businessName} has registered a new property: ${name}`,
          link: "/admin/dashboard?tab=VENDORS"
        }))
      });
    }

    return NextResponse.json(newHotel, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
