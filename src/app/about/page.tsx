import TermsView from "@/views/TermsView";
import { getDictionary } from "@/i18n/dictionaries";

export default function AboutPage() {
    const t = getDictionary("en");

    return <TermsView copy={t.about} locale="en" />;
}
