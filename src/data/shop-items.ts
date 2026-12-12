import rawProducts from "./shop-products.json";

export type ShopCategory =
    | "pony"
    | "card"
    | "handmade"
    | "clothing"
    | "service";

export type ShopFulfillment = "shipping" | "pickup" | "service";

export type ShopListingMode =
    | "sale"
    | "trade"
    | "sale-or-trade"
    | "service";

export type ShopInventory = {
    available: number;
    reserved: number;
    sold: number;
};

export type ShopSaleReference = {
    label: string;
    image: string;
    alt: string;
};

export type ShopItem = {
    id: string;
    category: ShopCategory;
    name: string;
    description: string;
    generationOrSeries: string;
    condition: string;
    image: string;
    alt: string;
    tags: string[];
    fulfillment: ShopFulfillment;
    listingMode: ShopListingMode;
    inventory?: ShopInventory;
    priceCop?: number;
    priceLabel?: string;
    included?: string;
    rarity?: string;
    cardReference?: string;
    backImage?: string;
    backAlt?: string;
    imageNote?: string;
    imageOrientation?: "portrait" | "landscape";
    /** Pinned to the front of the catalog (e.g. the mystery starter pack). */
    featured?: boolean;
    /** ISO date (YYYY-MM-DD) when this listing was sold, if applicable. */
    soldAt?: string;
    /** Manual order inside its sale/reservation group (lower first). */
    groupOrder?: number;
    reservationGroupId?: string;
    saleGroupId?: string;
    tradeGroupId?: string;
    saleReferences?: ShopSaleReference[];
};

/*
 * Shared listing bases. They are no longer spread into the catalog (the
 * products now live in shop-products.json), but they are exported so the
 * shop admin (/shop/admin) can pre-fill new listings with sensible defaults.
 */

const kayouRainbow4Base = {
    category: "card" as const,
    generationOrSeries: "Kayou · Rainbow Edition Series 4",
    condition: "Fresh from pack",
    fulfillment: "shipping" as const,
    listingMode: "sale-or-trade" as const,
    included:
        "Packed carefully for shipping according to rarity (top loader for the rarest cards, protective sleeve for mid-tier, resealable bag for commons and packs). Additional photos or videos can be requested through WhatsApp. Plus, every order may randomly include a freebie treat — completely at random!",
    tags: [
        "cards",
        "card",
        "kayou",
        "rainbow 4",
        "rainbow edition series 4",
        "t3w4",
        "tier 3",
        "rainbow series",
        "rainbow box 4",
        "my little pony",
        "mlp",
    ],
};

const kayouMoon11Base = {
    category: "card" as const,
    generationOrSeries: "Kayou · Moon 11",
    condition: "Fresh from pack",
    fulfillment: "shipping" as const,
    listingMode: "sale-or-trade" as const,
    included:
        "Packed carefully for shipping according to rarity (top loader for the rarest cards, protective sleeve for mid-tier, resealable bag for commons and packs). Additional photos or videos can be requested through WhatsApp. Plus, every order may randomly include a freebie treat — completely at random!",
    tags: [
        "cards",
        "card",
        "kayou",
        "moon 11",
        "moon11",
        "my little pony",
        "mlp",
    ],
};

const brushableBase = {
    category: "pony" as const,
    generationOrSeries: "My Little Pony G4 · Brushable",
    fulfillment: "shipping" as const,
    listingMode: "sale" as const,
    included:
        "The pony will be packed carefully for shipping. Additional photos or videos of the actual item can be requested through WhatsApp. Plus, every order may randomly include a freebie treat — completely at random!",
    tags: [
        "ponies",
        "pony",
        "brushables",
        "brushable",
        "my little pony",
        "mlp",
        "g4",
        "generation 4",
    ],
};

const serviceBase = {
    category: "service" as const,
    fulfillment: "service" as const,
    listingMode: "service" as const,
    priceLabel: "Quote based on request",
    tags: [
        "services",
        "service",
        "my little pony",
        "mlp",
        "custom request",
        "colombia",
    ],
};

/** Starter templates used by the shop admin when creating a new listing. */
export const shopBases = {
    card: kayouRainbow4Base,
    cardMoon11: kayouMoon11Base,
    pony: brushableBase,
    service: serviceBase,
};

const VALID_CATEGORIES: ShopCategory[] = [
    "pony",
    "card",
    "handmade",
    "clothing",
    "service",
];

/**
 * Light runtime validation so a broken or hand-edited shop-products.json
 * fails with a clear message instead of crashing the catalog at render.
 */
function parseShopItems(raw: unknown): ShopItem[] {
    if (!Array.isArray(raw)) {
        throw new Error("shop-products.json must contain an array of products.");
    }

    raw.forEach((item, index) => {
        if (!item || typeof item !== "object") {
            throw new Error(`Product at index ${index} is not an object.`);
        }

        const candidate = item as Record<string, unknown>;

        for (const field of ["id", "category", "name", "image", "alt"]) {
            if (typeof candidate[field] !== "string" || !candidate[field]) {
                throw new Error(
                    `Product at index ${index} is missing a valid "${field}".`,
                );
            }
        }

        if (!VALID_CATEGORIES.includes(candidate.category as ShopCategory)) {
            throw new Error(
                `Product "${candidate.id}" has an unknown category "${candidate.category}".`,
            );
        }
    });

    return raw as ShopItem[];
}

export const shopItems: ShopItem[] = parseShopItems(rawProducts);

/*
 * MOON 11 INVENTORY TEMPLATES
 *
 * Folder:
 * public/images/shop/cards/moon-11/
 *
 * Standard image routes:
 * image: "/images/shop/cards/moon-11/hy11-r-001-front.webp"
 * backImage: "/images/shop/cards/moon-11/hy11-r-001-back.webp"
 *
 * Moon 11 rarity order:
 * R · SR · HR · SSR · UR · LSR · SGR · ZR · SC · ◇ZR
 *
 * New products can be created from the admin panel (/shop/admin), which
 * writes to src/data/shop-products.json. The commented blocks below remain
 * as a quick reference for the expected field values.
 */

/*
{
    ...kayouMoon11Base,
    id: "NVC-M11-TRD-001",
    name: "Character Name",
    description:
        "Kayou Moon 11 card of Character Name. Open to trade.",
    rarity: "R",
    cardReference: "HY11-R-000",
    priceCop: 0,
    inventory: {
        available: 1,
        reserved: 0,
        sold: 0,
    },
    listingMode: "trade",
    tradeGroupId: "trade-moon11-001",
    image: "/images/shop/cards/moon-11/hy11-r-000-front.webp",
    backImage: "/images/shop/cards/moon-11/hy11-r-000-back.webp",
    alt: "Front of Kayou Moon 11 R Character Name card HY11-R-000",
    backAlt: "Back of Kayou Moon 11 R Character Name card HY11-R-000",
    tags: [...kayouMoon11Base.tags, "character name", "r"],
}
*/

/*
 * SALE OR TRADE TEMPLATE
 *
 * Copy this block when adding any of the remaining 17 Moon 11 cards.
 * Replace all placeholder values.
 */

/*
{
    ...kayouMoon11Base,
    id: "NVC-M11-001",
    name: "Character Name",
    description:
        "Kayou Moon 11 card of Character Name. Available for sale or trade.",
    rarity: "R",
    cardReference: "HY11-R-000",
    priceCop: 0,
    inventory: {
        available: 1,
        reserved: 0,
        sold: 0,
    },
    listingMode: "sale-or-trade",
    image: "/images/shop/cards/moon-11/hy11-r-000-front.webp",
    backImage: "/images/shop/cards/moon-11/hy11-r-000-back.webp",
    alt: "Front of Kayou Moon 11 R Character Name card HY11-R-000",
    backAlt: "Back of Kayou Moon 11 R Character Name card HY11-R-000",
    tags: [...kayouMoon11Base.tags, "character name", "r"],
}
*/

/*
 * For a horizontal Moon 11 card, add:
 *
 * imageOrientation: "landscape",
 *
 * For ◇ZR, use diamond-zr in the filename:
 *
 * image: "/images/shop/cards/moon-11/hy11-diamond-zr-000-front.webp"
 * backImage: "/images/shop/cards/moon-11/hy11-diamond-zr-000-back.webp"
 */
