import type { Metadata } from "next";
import ContactView from "@/views/ContactView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Contacto — Navyri",
    description:
        "Contacta a Navyri para solicitar una comisión o preguntar por arte personalizado.",
};

export default function SpanishContactPage() {
    return <ContactView t={getDictionary("es")} locale="es" />;
}
