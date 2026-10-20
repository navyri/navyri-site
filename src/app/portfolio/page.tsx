import PortfolioView from "@/views/PortfolioView";
import { getDictionary } from "@/i18n/dictionaries";

export default function PortfolioPage() {
    return <PortfolioView t={getDictionary("en")} locale="en" />;
}
