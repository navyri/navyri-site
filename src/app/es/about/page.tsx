import type { Metadata } from "next";
import AboutView from "@/views/AboutView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Sobre Navyri",
    description:
        "Sobre Navyri: la VTuber, artista y coleccionista detrás de las transmisiones, el arte y el archivo.",
};

export default function SpanishAboutPage() {
    const t = getDictionary("es");

    return <AboutView copy={t.about} locale="es" />;
}
