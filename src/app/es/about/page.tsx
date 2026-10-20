import AboutView from "@/views/AboutView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishAboutPage() {
    const t = getDictionary("es");

    return <AboutView copy={t.about} locale="es" />;
}
