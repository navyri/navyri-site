"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePath, stripLocale } from "@/i18n/config";
import { useLocale } from "@/i18n/useLocale";

type NavigationKey =
    | "home"
    | "about"
    | "commissions"
    | "portfolio"
    | "terms"
    | "contact";

const navigationItems: Array<{ href: string; key: NavigationKey }> = [
    { href: "/", key: "home" },
    { href: "/about", key: "about" },
    { href: "/commissions", key: "commissions" },
    { href: "/portfolio", key: "portfolio" },
    { href: "/terms", key: "terms" },
    { href: "/contact", key: "contact" },
];

export default function SiteNavigation() {
    const pathname = usePathname() ?? "/";
    const locale = useLocale();
    const t = getDictionary(locale);
    const barePath = stripLocale(pathname);

    return (
        <nav className="site-tabs" aria-label={t.shell.navigationLabel}>
            {navigationItems.map((item) => {
                const isActive =
                    item.href === "/"
                        ? barePath === "/"
                        : barePath === item.href ||
                          barePath.startsWith(`${item.href}/`);

                return (
                    <Link
                        key={item.href}
                        href={localizePath(locale, item.href)}
                        className={`site-tab${isActive ? " site-tab--active" : ""}`}
                        aria-current={isActive ? "page" : undefined}
                    >
                        {t.shell.nav[item.key]}
                    </Link>
                );
            })}
        </nav>
    );
}
