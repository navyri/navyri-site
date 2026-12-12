import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import ShopAdmin from "@/components/shop/ShopAdmin";
import ShopAdminLogin from "@/components/shop/ShopAdminLogin";
import type { ShopItem } from "@/data/shop-items";
import type { ShopReview } from "@/data/shop-reviews";
import {
    hasAdminSession,
    isAdminEnabled,
    readAccountsFile,
    toReviewAccountMeta,
} from "@/lib/shop-admin";
import "./admin.css";

export const metadata: Metadata = {
    title: "Panel de tienda — Navyri",
    robots: { index: false, follow: false },
};

async function loadProducts(): Promise<ShopItem[] | null> {
    try {
        const raw = await readFile(
            path.join(process.cwd(), "src", "data", "shop-products.json"),
            "utf8",
        );
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as ShopItem[]) : null;
    } catch (error) {
        console.error("Failed to read shop-products.json:", error);
        return null;
    }
}

async function loadReviews(): Promise<ShopReview[]> {
    try {
        const raw = await readFile(
            path.join(process.cwd(), "src", "data", "shop-reviews.json"),
            "utf8",
        );
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as ShopReview[]) : [];
    } catch (error) {
        console.error("Failed to read shop-reviews.json:", error);
        return [];
    }
}

function PanelNotice({ children }: { children: React.ReactNode }) {
    return (
        <main className="sa-shell">
            <div className="sa-login">
                <div className="sa-titlebar">
                    <span>SHOP ADMIN NOTICE</span>
                    <span>LOCAL ONLY</span>
                </div>

                <div className="sa-login__body">
                    <h1 className="sa-title">Panel de tienda</h1>
                    <p className="sa-note">{children}</p>
                </div>
            </div>
        </main>
    );
}

/**
 * Private shop admin (local use only). The route is inert on Vercel unless
 * SHOP_ADMIN_PASSWORD is explicitly defined there.
 */
export default async function ShopAdminPage() {
    if (!isAdminEnabled()) {
        return (
            <PanelNotice>
                El panel está deshabilitado en este entorno. Define
                SHOP_ADMIN_PASSWORD en .env.local para usarlo desde tu
                computadora.
            </PanelNotice>
        );
    }

    if (!(await hasAdminSession())) {
        return <ShopAdminLogin />;
    }

    const products = await loadProducts();
    const reviews = await loadReviews();
    const accounts = (await readAccountsFile()).map(toReviewAccountMeta);

    if (!products) {
        return (
            <PanelNotice>
                No se pudo leer src/data/shop-products.json. Revisa que el
                archivo exista y sea una lista JSON válida.
            </PanelNotice>
        );
    }

    return (
        <ShopAdmin
            initialProducts={products}
            initialReviews={reviews}
            initialAccounts={accounts}
        />
    );
}
