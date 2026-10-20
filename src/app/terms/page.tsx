import TermsView from "@/views/TermsView";
import { getDictionary } from "@/i18n/dictionaries";

export default function TermsPage() {
    const t = getDictionary("en");

    return <TermsView copy={t.terms} locale="en" />;
}
