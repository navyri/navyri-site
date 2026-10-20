import TermsView from "@/views/TermsView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishTermsPage() {
    const t = getDictionary("es");

    return <TermsView copy={t.terms} locale="es" />;
}
