import rawReviews from "./shop-reviews.json";

export type ShopReview = {
    id: string;
    name: string;
    /** Whole stars, 1–5. */
    rating: number;
    text: string;
    /** ISO date (YYYY-MM-DD) the review was submitted. */
    date: string;
    /** Optional purchased item label, e.g. "Kayou Moon 9". */
    itemLabel?: string;
    /** Optional linked shop product id (the real purchase/trade). */
    itemId?: string;
};

function parseShopReviews(raw: unknown): ShopReview[] {
    if (!Array.isArray(raw)) {
        return [];
    }

    return raw.filter(
        (item): item is ShopReview =>
            !!item &&
            typeof item === "object" &&
            typeof (item as ShopReview).id === "string" &&
            typeof (item as ShopReview).name === "string" &&
            typeof (item as ShopReview).rating === "number" &&
            typeof (item as ShopReview).text === "string" &&
            typeof (item as ShopReview).date === "string",
    );
}

/** Customer reviews shown on the shop page (managed from the admin panel). */
export const shopReviews: ShopReview[] = parseShopReviews(rawReviews);
