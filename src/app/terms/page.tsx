import type { Metadata } from "next";
import TermsView from "@/views/TermsView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Terms of Service — Navyri",
    description: "Terms of service for commissions and custom work with Navyri.",
};

export default function TermsPage() {
    const t = getDictionary("en");

    return <TermsView copy={t.terms} locale="en" />;
}
