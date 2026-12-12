export const locales = ["en", "es"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const localeLabels: Record<Locale, string> = {
    en: "EN",
    es: "ES",
};

export function isLocale(value: string | null | undefined): value is Locale {
    return value === "en" || value === "es";
}

function normalizePath(pathname: string): string {
    if (pathname === "/") {
        return "/";
    }

    return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export function getLocaleFromPath(pathname: string): Locale {
    const path = normalizePath(pathname);

    if (path === "/es" || path.startsWith("/es/")) {
        return "es";
    }

    if (path === "/en" || path.startsWith("/en/")) {
        return "en";
    }

    /*
     * The shop is Spanish by default ("/shop"), with the English version at
     * "/en/shop". Every other bare route keeps the site-wide default (en).
     */
    if (path === "/shop" || path.startsWith("/shop/")) {
        return "es";
    }

    return defaultLocale;
}

/** Removes the locale prefix from a pathname, returning the bare route ("/es/about" → "/about"). */
export function stripLocale(pathname: string): string {
    const path = normalizePath(pathname);

    if (path === "/es" || path === "/en") {
        return "/";
    }

    if (path.startsWith("/es/") || path.startsWith("/en/")) {
        return path.slice(3);
    }

    return path;
}

/**
 * Builds the URL for a bare route in the requested locale.
 * Bare routes are expected ("/about", "/"…), never already prefixed.
 */
export function localizePath(locale: Locale, path: string): string {
    const bare = stripLocale(path);

    /*
     * The shop inverts the site default: Spanish lives at the bare path and
     * English at /en/shop, so /shop reads Spanish before anything else.
     * Admin routes under /shop have no English twin, so they stay as-is.
     */
    if (bare === "/shop") {
        return locale === "es" ? bare : `/en${bare}`;
    }

    if (bare.startsWith("/shop/")) {
        return bare;
    }

    if (locale === "es") {
        return bare === "/" ? "/es" : `/es${bare}`;
    }

    return bare;
}

/** Keeps the current route while switching to another locale ("/es/about" → "/about"). */
export function switchLocalePath(pathname: string, target: Locale): string {
    return localizePath(target, pathname);
}
