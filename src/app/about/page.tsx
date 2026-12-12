import type { Metadata } from "next";
import AboutView from "@/views/AboutView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "About Navyri",
    description:
        "About Navyri — the VTuber, artist and collector behind the streams, the art and the archive.",
};

export default function AboutPage() {
    const t = getDictionary("en");

    return <AboutView copy={t.about} locale="en" />;
}
