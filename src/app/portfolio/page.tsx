import type { Metadata } from "next";
import PortfolioView from "@/views/PortfolioView";
import { getDictionary } from "@/i18n/dictionaries";

export const metadata: Metadata = {
    title: "Portfolio — Navyri",
    description: "Portfolio archive of art, emotes and creations by Navyri.",
};

export default function PortfolioPage() {
    return <PortfolioView t={getDictionary("en")} locale="en" />;
}
