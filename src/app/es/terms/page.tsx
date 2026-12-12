import type { Metadata } from "next";
import TermsView from "@/views/TermsView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Términos de servicio — Navyri",
    description:
        "Términos de servicio para comisiones y trabajos personalizados con Navyri.",
};

export default function SpanishTermsPage() {
    const t = getDictionary("es");

    return <TermsView copy={t.terms} locale="es" />;
}
