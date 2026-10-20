import PortfolioView from "@/views/PortfolioView";
import { getDictionary } from "@/i18n/dictionaries";

export default function SpanishPortfolioPage() {
    return <PortfolioView t={getDictionary("es")} locale="es" />;
}
