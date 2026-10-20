import AboutView from "@/views/AboutView";
import { getDictionary } from "@/i18n/dictionaries";

export default function AboutPage() {
    const t = getDictionary("en");

    return <AboutView copy={t.about} locale="en" />;
}
