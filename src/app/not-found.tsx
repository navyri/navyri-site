"use client";

import NotFoundView from "@/views/NotFoundView";
import { getDictionary } from "@/i18n/dictionaries";
import { useLocale } from "@/i18n/useLocale";

/**
 * Locale-aware on purpose: the URL is the only source of truth for the
 * language of a 404, since no route component runs for unmatched paths.
 */
export default function NotFoundPage() {
    const locale = useLocale();

    return <NotFoundView t={getDictionary(locale)} locale={locale} />;
}
