import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Suspense } from "react";

async function BlogsList() {
  const blogs = await prisma.blog.findMany({
    include: {
      images: true,
      author: { select: { name: true, role: true } },
      vendor: { select: { businessName: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {blogs.length === 0 ? (
        <p style={{ textAlign: "center", color: "var(--secondary-foreground)", padding: "3rem" }}>
          No articles published yet. Check back soon!
        </p>
      ) : (
        blogs.map(blog => {
          const coverImage = blog.images?.[0]?.imageUrl;

          return (
            <Link href={`/blog/${blog.id}`} key={blog.id} style={{ textDecoration: "none", color: "inherit" }}>
              <div className="card blog-card" style={{ 
                display: "flex", 
                flexDirection: "column", 
                padding: "0", 
                overflow: "hidden",
                transition: "transform 0.2s, box-shadow 0.2s"
              }}>
                {coverImage && (
                  <div style={{ 
                    height: "250px", 
                    width: "100%", 
                    background: `url(${coverImage}) center/cover no-repeat` 
                  }} />
                )}
                <div style={{ padding: "2rem" }}>
                  <h2 style={{ margin: "0 0 1rem 0", fontSize: "1.75rem", color: "var(--primary)" }}>{blog.title}</h2>
                  <div style={{ display: "flex", gap: "1rem", color: "var(--secondary-foreground)", fontSize: "0.875rem", marginBottom: "1.5rem" }}>
                    <span>By: {blog.vendor?.businessName || blog.author?.name || "Hourlyplace Staff"}</span>
                    <span>•</span>
                    <span>{new Date(blog.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p style={{ margin: 0, color: "var(--secondary-foreground)", lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {blog.content}
                  </p>
                  <div style={{ marginTop: "1.5rem", fontWeight: 500, color: "var(--primary)" }}>
                    Read Article →
                  </div>
                </div>
              </div>
            </Link>
          )
        })
      )}
    </div>
  );
}

export default function BlogsPage() {
  return (
    <div className="container animate-fade-in" style={{ padding: "4rem 1rem" }}>
      <div style={{ textAlign: "center", marginBottom: "4rem" }}>
        <h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>Hourlyplace Blog</h1>
        <p style={{ color: "var(--secondary-foreground)", fontSize: "1.2rem", maxWidth: "600px", margin: "0 auto" }}>
          Discover the latest stories, tips, and insights from our community of hosts and travelers.
        </p>
      </div>

      <div style={{ maxWidth: "800px", margin: "0 auto" }}>
        <Suspense fallback={<p style={{ textAlign: "center" }}>Loading articles...</p>}>
          <BlogsList />
        </Suspense>
      </div>
    </div>
  );
}
