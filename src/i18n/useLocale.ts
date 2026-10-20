"use client";

import { usePathname } from "next/navigation";
import { getLocaleFromPath, type Locale } from "./config";

/**
 * Locale of the page currently being viewed, derived from the URL.
 * Available inside any client component, including the ones rendered
 * by server pages (no provider or prop drilling required).
 */
export function useLocale(): Locale {
    const pathname = usePathname();

    return getLocaleFromPath(pathname ?? "/");
}
