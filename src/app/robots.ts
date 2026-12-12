import type { MetadataRoute } from "next";

/*
 * The shop (/shop, /en/shop) is intentionally unlisted: it is a private
 * collector's market linked only where Navyri shares it, so it stays out of
 * search indexes (its pages also carry robots noindex).
 */
export default function robots(): MetadataRoute.Robots {
    const base =
        process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
        "https://navyri.net";

    return {
        rules: {
            userAgent: "*",
            allow: "/",
            disallow: ["/shop/", "/en/shop", "/es/shop", "/api/"],
        },
        sitemap: `${base}/sitemap.xml`,
    };
}
