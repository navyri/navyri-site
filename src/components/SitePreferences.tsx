"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { getDictionary } from "@/i18n/dictionaries";
import { switchLocalePath, type Locale } from "@/i18n/config";
import { useLocale } from "@/i18n/useLocale";

type Theme = "dark" | "light";

const DEFAULT_THEME: Theme = "dark";

function getStoredTheme(): Theme {
    const storedTheme = window.localStorage.getItem("navyri-theme");

    return storedTheme === "light" || storedTheme === "dark"
        ? storedTheme
        : DEFAULT_THEME;
}

export default function SitePreferences() {
    const router = useRouter();
    const pathname = usePathname() ?? "/";
    const locale = useLocale();
    const t = getDictionary(locale);

    const [theme, setTheme] = useState<Theme>(DEFAULT_THEME);

    useEffect(() => {
        const savedTheme = getStoredTheme();

        queueMicrotask(() => {
            setTheme(savedTheme);
            document.documentElement.dataset.theme = savedTheme;
        });
    }, []);

    function changeTheme(nextTheme: Theme) {
        setTheme(nextTheme);
        window.localStorage.setItem("navyri-theme", nextTheme);
        document.documentElement.dataset.theme = nextTheme;
    }

    function changeLocale(nextLocale: Locale) {
        if (nextLocale === locale) {
            return;
        }

        window.localStorage.setItem("navyri-locale", nextLocale);
        document.documentElement.lang = nextLocale;
        router.push(switchLocalePath(pathname, nextLocale));
    }

    return (
        <div
            className="site-preferences"
            aria-label={t.shell.preferences.label}
        >
            <div
                className="locale-switch"
                aria-label={t.shell.preferences.languageLabel}
            >
                <span
                    className={`locale-switch__indicator locale-switch__indicator--${locale}`}
                    aria-hidden="true"
                />

                <button
                    className={`locale-switch__option ${locale === "en" ? "locale-switch__option--active" : ""
                        }`}
                    type="button"
                    onClick={() => changeLocale("en")}
                    aria-pressed={locale === "en"}
                >
                    EN
                </button>

                <button
                    className={`locale-switch__option ${locale === "es" ? "locale-switch__option--active" : ""
                        }`}
                    type="button"
                    onClick={() => changeLocale("es")}
                    aria-pressed={locale === "es"}
                >
                    ES
                </button>
            </div>

            <button
                className="theme-switch"
                type="button"
                onClick={() => changeTheme(theme === "dark" ? "light" : "dark")}
                aria-label={
                    theme === "dark"
                        ? t.shell.preferences.themeToLight
                        : t.shell.preferences.themeToDark
                }
                title={
                    theme === "dark"
                        ? t.shell.preferences.themeToLight
                        : t.shell.preferences.themeToDark
                }
            >
                <span
                    className={`theme-switch__track theme-switch__track--${theme}`}
                    aria-hidden="true"
                >
                    <span className="theme-switch__symbol theme-switch__sun">☼</span>

                    <span className="theme-switch__symbol theme-switch__moon">☾</span>

                    <span
                        className={`theme-switch__thumb theme-switch__thumb--${theme}`}
                    />
                </span>
            </button>
        </div>
    );
}
