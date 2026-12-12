import type { MetadataRoute } from "next";
import { getAllDirectoryPaths } from "@/data/portfolio";

const BASE =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "https://navyri.net";

const STATIC_ROUTES = [
    "",
    "/about",
    "/commissions",
    "/portfolio",
    "/terms",
    "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
    const lastModified = new Date();
    const entries: MetadataRoute.Sitemap = [];

    for (const route of STATIC_ROUTES) {
        entries.push({
            url: `${BASE}${route || "/"}`,
            lastModified,
            alternates: {
                languages: {
                    en: `${BASE}${route || "/"}`,
                    es: `${BASE}/es${route}`,
                },
            },
        });
        entries.push({
            url: `${BASE}/es${route}`,
            lastModified,
            alternates: {
                languages: {
                    en: `${BASE}${route || "/"}`,
                    es: `${BASE}/es${route}`,
                },
            },
        });
    }

    for (const path of getAllDirectoryPaths()) {
        const suffix = `/portfolio/${path.join("/")}`;

        entries.push({
            url: `${BASE}${suffix}`,
            lastModified,
            alternates: {
                languages: {
                    en: `${BASE}${suffix}`,
                    es: `${BASE}/es${suffix}`,
                },
            },
        });
        entries.push({
            url: `${BASE}/es${suffix}`,
            lastModified,
            alternates: {
                languages: {
                    en: `${BASE}${suffix}`,
                    es: `${BASE}/es${suffix}`,
                },
            },
        });
    }

    return entries;
}
