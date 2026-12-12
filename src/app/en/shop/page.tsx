import type { Metadata } from "next";
import ShopView from "@/components/shop/ShopView";

export const metadata: Metadata = {
    title: "Navyri Collector's Market",
    robots: {
        index: false,
        follow: false,
    },
};

export default function EnglishShopPage() {
    return <ShopView locale="en" />;
}
