import type { Metadata } from "next";
import ContactView from "@/views/ContactView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Contact — Navyri",
    description: "Contact Navyri to request a commission or ask about custom artwork.",
};

export default function ContactPage() {
    return <ContactView t={getDictionary("en")} locale="en" />;
}
