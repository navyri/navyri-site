import type { Metadata } from "next";
import ShopView from "@/components/shop/ShopView";

/*
 * The shop defaults to Spanish (see i18n/config.ts): the English version
 * lives at /en/shop and /es/shop redirects here for the locale boot script.
 */
export const metadata: Metadata = {
    title: "Mercado de Coleccionistas Navyri",
    robots: {
        index: false,
        follow: false,
    },
};

export default function ShopPage() {
    return <ShopView locale="es" />;
}
