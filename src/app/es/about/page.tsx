import TermsView from "@/views/TermsView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishAboutPage() {
    const t = getDictionary("es");

    // In Spanish /about and /terms read the same: the only differences in
    // the English source are missing commas from an uncommitted edit.
    return <TermsView copy={t.about} locale="es" />;
}
