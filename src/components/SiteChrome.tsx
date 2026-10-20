"use client";

import Image from "next/image";
import { useEffect } from "react";
import SiteNavigation from "./SiteNavigation";
import SitePreferences from "./SitePreferences";
import { getDictionary } from "@/i18n/dictionaries";
import { useLocale } from "@/i18n/useLocale";

type SiteChromeProps = {
    children: React.ReactNode;
};

/**
 * The site shell (banner, toolbar, navigation, footer). Locale comes from
 * the URL, so the same markup serves "/" and "/es/..." without a provider.
 */
export default function SiteChrome({ children }: SiteChromeProps) {
    const locale = useLocale();
    const t = getDictionary(locale);

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    return (
        <div className="site-background">
            <div className="site-shell">
                <header className="site-header">
                    <div className="site-banner">
                        <span className="site-banner__spark site-banner__spark--one" />
                        <span className="site-banner__spark site-banner__spark--two" />
                        <span className="site-banner__spark site-banner__spark--three" />

                        <Image
                            className="site-banner__logo"
                            src="/images/brand/navyri-logo.png"
                            alt="Navyri"
                            width={320}
                            height={128}
                            priority
                        />

                        <p className="site-banner__tagline">{t.shell.tagline}</p>
                    </div>

                    <div className="site-toolbar">
                        <span className="site-toolbar__label">
                            {t.shell.toolbarLabel}
                        </span>

                        <SitePreferences />
                    </div>

                    <SiteNavigation />
                </header>

                <div className="site-content">{children}</div>

                <footer className="site-footer">
                    <div className="site-footer__identity">
                        <span className="site-footer__title">
                            {t.shell.footer.title}
                        </span>

                        <span className="site-footer__subtitle">
                            {t.shell.footer.subtitle}
                        </span>
                    </div>

                    <div className="site-footer__signal">
                        <span>{t.shell.footer.signal}</span>
                        <span> © {new Date().getFullYear()} Navyri</span>
                    </div>
                </footer>
            </div>
        </div>
    );
}
