import ContactView from "@/views/ContactView";
import { getDictionary } from "@/i18n/dictionaries";

export default function ContactPage() {
    return <ContactView t={getDictionary("en")} locale="en" />;
}
