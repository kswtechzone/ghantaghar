import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account Settings | Ghantaghar",
  description: "Manage your Ghantaghar profile, profile picture, and business information.",
};

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
