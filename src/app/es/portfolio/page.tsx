import type { Metadata } from "next";
import PortfolioView from "@/views/PortfolioView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Portafolio — Navyri",
    description: "Archivo de portafolio: arte, emotes y creaciones de Navyri.",
};

export default function SpanishPortfolioPage() {
    return <PortfolioView t={getDictionary("es")} locale="es" />;
}
