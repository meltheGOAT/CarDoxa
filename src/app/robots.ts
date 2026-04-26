import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cardoxa.com";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard/", "/checkout/", "/api/", "/reset-password/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
