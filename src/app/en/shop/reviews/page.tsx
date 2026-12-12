import type { Metadata } from "next";
import ShopReviewsView from "@/components/shop/ShopReviewsView";

export const metadata: Metadata = {
    title: "Customer Reviews — Navyri",
    robots: {
        index: false,
        follow: false,
    },
};

export default async function EnglishShopReviewsPage({
    searchParams,
}: {
    searchParams: Promise<{ page?: string | string[] }>;
}) {
    const params = await searchParams;
    const rawPage = Array.isArray(params.page) ? params.page[0] : params.page;
    const page = Number.parseInt(rawPage ?? "", 10);

    return (
        <ShopReviewsView
            locale="en"
            page={Number.isFinite(page) ? page : 1}
        />
    );
}
