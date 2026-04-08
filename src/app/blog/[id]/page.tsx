import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function BlogDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const paramData = await params;
  const blogId = paramData.id;

  const blog = await prisma.blog.findUnique({
    where: { id: blogId },
    include: {
      images: true,
      author: { select: { name: true, role: true } },
      vendor: { select: { businessName: true } }
    }
  });

  if (!blog) notFound();

  return (
    <article className="container animate-fade-in" style={{ padding: "4rem 1rem", maxWidth: "800px", margin: "0 auto" }}>
      <Link href="/blogs" style={{ display: "inline-block", marginBottom: "2rem", color: "var(--secondary-foreground)", textDecoration: "none" }}>
        ← Back to all articles
      </Link>

      <header style={{ marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "3.5rem", lineHeight: 1.2, marginBottom: "1rem" }}>{blog.title}</h1>
        
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", color: "var(--secondary-foreground)", paddingBottom: "1rem", borderBottom: "1px solid var(--border)" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem" }}>
            👤
          </div>
          <div>
            <div style={{ fontWeight: 600, color: "var(--foreground)" }}>
              {blog.vendor?.businessName || blog.author?.name || "Hourlyplace Staff"}
            </div>
            <div style={{ fontSize: "0.875rem" }}>
              Published {new Date(blog.createdAt).toLocaleDateString()}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Images Area */}
      {blog.images && blog.images.length > 0 && (
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: blog.images.length > 1 ? "repeat(auto-fit, minmax(300px, 1fr))" : "1fr", 
          gap: "1rem", 
          marginBottom: "3rem" 
        }}>
          {blog.images.map((img: any, idx: number) => (
            <div key={img.id} style={{ 
              borderRadius: "var(--radius)", 
              overflow: "hidden", 
              boxShadow: "var(--shadow-sm)",
              gridColumn: idx === 0 && blog.images.length % 2 !== 0 ? "1 / -1" : "auto" 
            }}>
              <img 
                src={img.imageUrl} 
                alt={`Blog content ${idx + 1}`} 
                style={{ 
                  width: "100%", 
                  height: idx === 0 && blog.images.length % 2 !== 0 ? "400px" : "250px", 
                  objectFit: "cover",
                  display: "block"
                }} 
              />
            </div>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div style={{ 
        fontSize: "1.125rem", 
        lineHeight: 1.8, 
        color: "var(--foreground)",
        whiteSpace: "pre-wrap"
      }}>
        {blog.content}
      </div>

    </article>
  );
}
