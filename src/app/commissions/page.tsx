import CommissionsView from "@/views/CommissionsView";
import { getDictionary } from "@/i18n/dictionaries";

export default function CommissionsPage() {
    return <CommissionsView t={getDictionary("en")} locale="en" />;
}
