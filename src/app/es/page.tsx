import type { Metadata } from "next";
import HomeView from "@/views/HomeView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Navyri — VTuber, artista y coleccionista",
    description:
        "Navyri — VTuber, artista, coleccionista y creadora. Comisiones de arte, portafolio y creaciones originales.",
};

export default function SpanishHomePage() {
    return <HomeView t={getDictionary("es")} locale="es" />;
}
