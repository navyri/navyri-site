import CommissionsView from "@/views/CommissionsView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishCommissionsPage() {
    return <CommissionsView t={getDictionary("es")} locale="es" />;
}
