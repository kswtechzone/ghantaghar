import Link from "next/link";
import "./globals.css";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserMenu from "@/components/UserMenu";
import NotificationBell from "@/components/NotificationBell";
import Footer from "@/components/Footer";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  let user = null;
  if (session) {
    user = await prisma.user.findUnique({ where: { id: session.userId } });
  }

  return (
    <html lang="en">
      <body>
        <header style={{ 
          backgroundColor: "var(--primary)",
          color: "var(--primary-foreground)",
          position: "sticky",
          top: 0,
          zIndex: 50,
          boxShadow: "var(--shadow-md)"
        }}>
          <div className="container" style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            paddingTop: "1rem",
            paddingBottom: "1rem"
          }}>
            <Link href="/" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "var(--primary-foreground)" }}>
              Hourlyplace
            </Link>
            <nav style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <Link href="/search" className="btn" style={{ display: "inline-flex", padding: "0.5rem 1rem", backgroundColor: "rgba(255,255,255,0.2)", color: "white" }}>Find Rooms</Link>
              
              {user ? (
                <>
                  <div>
                    <NotificationBell />
                  </div>
                  <UserMenu user={user} />
                </>
              ) : (
                <Link href="/login" className="btn" style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}>Sign In</Link>
              )}
            </nav>
          </div>
        </header>

        <main style={{ minHeight: "calc(100vh - 100px - 200px)" }}>
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
