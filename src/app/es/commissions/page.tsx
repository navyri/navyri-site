import type { Metadata } from "next";
import CommissionsView from "@/views/CommissionsView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Comisiones — Navyri",
    description:
        "Tipos de comisión, términos y precios del arte personalizado de Navyri.",
};

export default function SpanishCommissionsPage() {
    return <CommissionsView t={getDictionary("es")} locale="es" />;
}
