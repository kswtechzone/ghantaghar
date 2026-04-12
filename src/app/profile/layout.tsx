import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account Settings | Hourlyplace",
  description: "Manage your Hourlyplace profile, profile picture, and business information.",
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
