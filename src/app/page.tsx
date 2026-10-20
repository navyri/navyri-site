import HomeView from "@/views/HomeView";
import { getDictionary } from "@/i18n/dictionaries";

export default function HomePage() {
    return <HomeView t={getDictionary("en")} locale="en" />;
}
