import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/dashboard/", "/admin/", "/profile/"],
    },
    sitemap: "https://ghantaghar.org/sitemap.xml",
  };
}
