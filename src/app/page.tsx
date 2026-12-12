import type { Metadata } from "next";
import HomeView from "@/views/HomeView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Navyri — VTuber, Artist & Collector",
    description:
        "Navyri — VTuber, artist, collector and creator. Art commissions, portfolio and original creations.",
};

export default function HomePage() {
    return <HomeView t={getDictionary("en")} locale="en" />;
}
