import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Ghantaghar — Nepal's first hourly hotel booking platform. Reach us at +977-9863198323 or email kswtechzone@gmail.com. We're here 24/7 to help with hourly stays, short-term room bookings, and more.",
  keywords:
    "contact ghantaghar, hourly hotel kathmandu, hourly hotels nepal, ghantaghar contact, hourly stay nepal, short term stay booking, kswtechzone, hourly hotel customer support",
  openGraph: {
    title: "Contact Ghantaghar — Nepal's #1 Hourly Hotel Platform",
    description:
      "Need help booking hourly hotels or short-term stays in Nepal? Contact Ghantaghar at +977-9863198323 or kswtechzone@gmail.com.",
    url: "https://ghantaghar.org/contact",
    siteName: "Ghantaghar",
    images: [{ url: "/icon-512x512.png", width: 512, height: 512 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Ghantaghar — Hourly Hotel Booking Nepal",
    description:
      "Reach Ghantaghar for hourly hotel bookings, short-term stays, and day-use rooms across Nepal.",
    images: ["/icon-512x512.png"],
  },
};

export default function ContactLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
