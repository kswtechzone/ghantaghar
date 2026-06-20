import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us — Nepal's First Hourly Hotel Booking Platform",
  description:
    "Ghantaghar is Nepal's first and most trusted hourly hotel booking platform. We connect travelers with short-term stays, day-use rooms, and flexible micro-stays in Kathmandu and across Nepal. Book by the hour, pay only for what you need.",
  keywords:
    "about ghantaghar, hourly hotels nepal, first hourly hotels in nepal, ghantaghar hotels, hourly stays kathmandu, short term stay platform, day use rooms nepal, micro stays, flex stay nepal, hotel booking by the hour, kswtechzone ghantaghar",
  openGraph: {
    title: "About Ghantaghar — Nepal's #1 Hourly Hotel Platform",
    description:
      "Discover Ghantaghar — Nepal's pioneering platform for hourly hotel bookings, short-term stays, and day-use rooms. Book flexibly, pay by the hour.",
    url: "https://ghantaghar.org/about",
    siteName: "Ghantaghar",
    images: [{ url: "/icon-512x512.png", width: 512, height: 512 }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "About Ghantaghar — Hourly Hotel Booking Nepal",
    description:
      "Nepal's first hourly hotel booking platform. Short-term stays, day-use rooms, and micro-stays — book by the hour, pay only for what you need.",
    images: ["/icon-512x512.png"],
  },
};

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
