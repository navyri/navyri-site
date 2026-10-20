import ContactView from "@/views/ContactView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishContactPage() {
    return <ContactView t={getDictionary("es")} locale="es" />;
}
