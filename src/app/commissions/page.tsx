import type { Metadata } from "next";
import CommissionsView from "@/views/CommissionsView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Commissions — Navyri",
    description:
        "Commission types, terms and pricing for custom art by Navyri.",
};

export default function CommissionsPage() {
    return <CommissionsView t={getDictionary("en")} locale="en" />;
}
