import HomeView from "@/views/HomeView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishHomePage() {
    return <HomeView t={getDictionary("es")} locale="es" />;
}
