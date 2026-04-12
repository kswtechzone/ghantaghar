import { NextResponse } from "next/server";
import { headers } from "next/headers";

export async function GET() {
  const headersList = await headers();
  // Try to get IP from common headers
  let ip = headersList.get("x-forwarded-for")?.split(",")[0].trim() || 
           headersList.get("x-real-ip") || 
           "";

  // If local or no IP found, default to Nepal (NP) for this platform
  if (!ip || ip === "127.0.0.1" || ip === "::1" || ip.startsWith("192.168.") || ip.startsWith("10.")) {
    return NextResponse.json({ country_code: "NP" });
  }

  try {
    // Using ipwho.is as it's fast and doesn't require an API key for its basic tier
    const res = await fetch(`https://ipwho.is/${ip}?fields=country_code`);
    const data = await res.json();
    
    if (data && data.country_code) {
      return NextResponse.json({ country_code: data.country_code });
    }
    
    return NextResponse.json({ country_code: "NP" });
  } catch (err) {
    console.error("Geo lookup failed:", err);
    return NextResponse.json({ country_code: "NP" });
  }
}
