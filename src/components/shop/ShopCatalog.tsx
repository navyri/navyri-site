"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import type {
    ShopCategory,
    ShopInventory,
    ShopItem,
} from "@/data/shop-items";
import { type Locale } from "@/i18n/config";
import { localizeShopItem } from "@/i18n/shopProductText";
import { fillShopText, getShopText, shopEs as shopTextEs, type ShopText } from "@/i18n/shopText";

type ShopCatalogProps = {
    items: ShopItem[];
    locale: Locale;
};

type CatalogView = "available" | "reserved" | "sold";
type CategoryFilter = "all" | ShopCategory;
type CardBrandFilter = "all" | "kayou";
type KayouSetFilter =
    | "all"
    | "rainbow-4"
    | "moon-5"
    | "moon-6"
    | "moon-7"
    | "moon-8"
    | "moon-9"
    | "moon-11"
    | "adventure-1";
type RequestMode = "purchase" | "trade";

type RequestEntry = {
    itemId: string;
    quantity: number;
};

type ShopGroup = {
    id: string;
    items: ShopItem[];
    isGrouped: boolean;
};

type CatalogPage = {
    groups: ShopGroup[];
    listingCount: number;
};

/* Presentation strategy per product type: each kind chooses how its
   visual is framed, while name/price/stock/buttons stay shared.
   - "card-toploader": Kayou cards inside a rigid toploader with label
   - "pack": starter packs keep their current look
   - "photo": ponies / handmade / clothing flip between their photos
   - "service": single image, no flip */
type ProductPresentation = "card-toploader" | "pack" | "photo" | "service";

function getProductPresentation(item: ShopItem): ProductPresentation {
    if (item.category === "service") {
        return "service";
    }

    if (item.id.startsWith("NVC-LOT-")) {
        return "pack";
    }

    if (item.category === "card") {
        return "card-toploader";
    }

    return "photo";
}

/* Collector label stuck on the toploader: name · rarity on the first
   line, series · condition on the second (mirrors the reference) */
function ToploaderLabel({ item }: { item: ShopItem }) {
    const series = item.generationOrSeries.replace(/^Kayou\s*·\s*/, "");
    const condition =
        item.condition === "Recién sacada del sobre"
            ? "Recién sacada"
            : item.condition.length > 42
              ? ""
              : item.condition;

    if (item.id.startsWith("NVC-LOT-")) {
        const contents = item.id === "NVC-LOT-001" ? "15 R + 3 SR" : "15 R";
        const packTitle = item.name
            .replace(/^Kayou\s+/i, "")
            .replace(/\s+Kayou\s+/i, " ")
            .replace(/\s+(Cartas|Cards)\s*$/i, "")
            .replace(/\s*[—-]\s*/, " · ")
            .trim();

        return (
            <span className="shop-toploader-label" aria-hidden="true">
                <span className="shop-toploader-label__title">
                    {packTitle}
                </span>

                <span className="shop-toploader-label__meta">
                    {[contents, condition].filter(Boolean).join(" · ")}
                </span>
            </span>
        );
    }

    return (
        <span className="shop-toploader-label" aria-hidden="true">
            <span className="shop-toploader-label__title">
                {item.rarity ? (
                    <>
                        <strong>{item.rarity}</strong> ·{" "}
                        <span className="shop-toploader-label__name">
                            {item.name}
                        </span>
                    </>
                ) : (
                    item.name
                )}
            </span>

            <span className="shop-toploader-label__meta">
                {[series, condition].filter(Boolean).join(" · ")}
            </span>
        </span>
    );
}

const ITEMS_PER_PAGE = 12;

function getCatalogViews(t: ShopText): Array<{
    value: CatalogView;
    label: string;
    emptyTitle: string;
    emptyCopy: string;
}> {
    return [
        {
            value: "available",
            label: t.catalog.views.available.label,
            emptyTitle: t.catalog.views.available.emptyTitle,
            emptyCopy: t.catalog.views.available.emptyCopy,
        },
        {
            value: "reserved",
            label: t.catalog.views.reserved.label,
            emptyTitle: t.catalog.views.reserved.emptyTitle,
            emptyCopy: t.catalog.views.reserved.emptyCopy,
        },
        {
            value: "sold",
            label: t.catalog.views.sold.label,
            emptyTitle: t.catalog.views.sold.emptyTitle,
            emptyCopy: t.catalog.views.sold.emptyCopy,
        },
    ];
}

function getCategoryFilters(t: ShopText): Array<{
    value: CategoryFilter;
    label: string;
}> {
    return [
        { value: "all", label: t.catalog.categories.all },
        { value: "card", label: t.catalog.categories.card },
        { value: "pony", label: t.catalog.categories.pony },
        { value: "handmade", label: t.catalog.categories.handmade },
        { value: "clothing", label: t.catalog.categories.clothing },
        { value: "service", label: t.catalog.categories.service },
    ];
}

function getCardBrandFilters(t: ShopText): Array<{
    value: CardBrandFilter;
    label: string;
}> {
    return [
        { value: "all", label: t.catalog.brands.all },
        { value: "kayou", label: t.catalog.brands.kayou },
    ];
}

function getKayouSetFilters(t: ShopText): Array<{
    value: KayouSetFilter;
    label: string;
    tag: string;
}> {
    const packs: Array<{ value: KayouSetFilter; tag: string }> = [
        { value: "all", tag: "" },
        { value: "rainbow-4", tag: "t3w4" },
        { value: "moon-5", tag: "moon 5" },
        { value: "moon-6", tag: "moon 6" },
        { value: "moon-7", tag: "moon 7" },
        { value: "moon-8", tag: "moon 8" },
        { value: "moon-9", tag: "moon 9" },
        { value: "moon-11", tag: "moon 11" },
        { value: "adventure-1", tag: "adventure trip 1" },
    ];

    return packs.map((pack) => ({
        ...pack,
        label: t.catalog.editions[pack.value],
    }));
}

/*
 * Display order: the owner's rarity hierarchy, rarest first
 * (ZR/Z > SC/SCR > SGR > XR/USR/MTR > LSR > CR/PTR/FR/TGR > UR > HR >
 * TR > SSR > SR > R/N*). Rarities joined by "/" share a tier.
 */
const RARITY_RANK: Record<string, number> = {
    ZR: 1200,
    Z: 1200,
    SC: 1100,
    SCR: 1100,
    SGR: 1000,
    XR: 900,
    USR: 900,
    MTR: 900,
    LSR: 800,
    CR: 700,
    PTR: 700,
    FR: 700,
    TGR: 700,
    UR: 600,
    HR: 500,
    TR: 400,
    SSR: 300,
    SR: 200,
    R: 100,
    N: 100,
    C: 50,
};

function rarityRank(rarity: string | undefined) {
    if (!rarity) {
        return 0;
    }

    return RARITY_RANK[rarity.toUpperCase()] ?? 0;
}

/*
 * Every rarity code from the owner's hierarchy, listed individually in
 * the filter dropdown (collectors search the exact acronym printed on
 * their cards) in hierarchy order. Codes with zero cards in the current
 * browse scope still appear (disabled) so future rarities — ZR, SGR,
 * XR… — are ready the moment a card with that rarity is added. Any
 * future unlisted code present in the data is appended as its own row.
 */
const RARITY_CODES = [
    "ZR",
    "Z",
    "SC",
    "SCR",
    "SGR",
    "XR",
    "USR",
    "MTR",
    "LSR",
    "CR",
    "PTR",
    "FR",
    "TGR",
    "UR",
    "HR",
    "TR",
    "SSR",
    "SR",
    "R",
    "N",
] as const;

/** Featured listings first (the mystery packs), then manual group order, then portrait cards (landscape last), then rarest rarity, then highest price. */
function compareForDisplay(a: ShopItem, b: ShopItem) {
    const aFeatured = a.featured ? 0 : 1;
    const bFeatured = b.featured ? 0 : 1;

    if (aFeatured !== bFeatured) {
        return aFeatured - bFeatured;
    }

    // Inside the same sale/reservation group, honor the owner's list order.
    const aGroup = a.saleGroupId || a.reservationGroupId;
    const bGroup = b.saleGroupId || b.reservationGroupId;

    if (aGroup && aGroup === bGroup) {
        if (
            a.groupOrder !== undefined &&
            b.groupOrder !== undefined &&
            a.groupOrder !== b.groupOrder
        ) {
            return a.groupOrder - b.groupOrder;
        }
    }

    // Reservation blocks follow their numbering (reservation-001 before -002).
    if (a.reservationGroupId && b.reservationGroupId && a.reservationGroupId !== b.reservationGroupId) {
        const aNum = Number(a.reservationGroupId.match(/(\d+)\s*$/)?.[1] ?? 0);
        const bNum = Number(b.reservationGroupId.match(/(\d+)\s*$/)?.[1] ?? 0);

        if (aNum !== bNum) {
            return aNum - bNum;
        }
    }

    // Portrait cards first as a block; landscape cards go last (for a
    // clean, even grid), each block ordered by rarity then price below.
    const aLandscape = a.imageOrientation === "landscape" ? 1 : 0;
    const bLandscape = b.imageOrientation === "landscape" ? 1 : 0;

    if (aLandscape !== bLandscape) {
        return aLandscape - bLandscape;
    }

    const rarityDiff = rarityRank(b.rarity) - rarityRank(a.rarity);

    if (rarityDiff !== 0) {
        return rarityDiff;
    }

    // Within the same rarity tier: highest price first (no-price/trade
    // listings go last within the tier).
    return (b.priceCop ?? -1) - (a.priceCop ?? -1);
}

function getCategoryQuickFilters(t: ShopText): Partial<
    Record<
        Exclude<CategoryFilter, "all" | "card">,
        Array<{
            label: string;
            query: string;
        }>
    >
> {
    return {
        pony: [
            { label: t.catalog.quick.pony.all, query: "" },
            { label: t.catalog.quick.pony.g4, query: "g4" },
        ],
        handmade: [
            { label: t.catalog.quick.handmade.all, query: "" },
            {
                label: t.catalog.quick.handmade.accessories,
                query: "accessories",
            },
            { label: t.catalog.quick.handmade.custom, query: "custom" },
        ],
        clothing: [
            { label: t.catalog.quick.clothing.all, query: "" },
            { label: t.catalog.quick.clothing.g4, query: "g4" },
            { label: t.catalog.quick.clothing.size8, query: "8 cm" },
            { label: t.catalog.quick.clothing.custom, query: "custom" },
        ],
        service: [
            { label: t.catalog.quick.service.all, query: "" },
            {
                label: t.catalog.quick.service.restoration,
                query: "restoration",
            },
            { label: t.catalog.quick.service.ponyWear, query: "pony wear" },
            { label: t.catalog.quick.service.future, query: "future" },
        ],
    };
}

function getInventory(item: ShopItem): ShopInventory {
    return (
        item.inventory ?? {
            available: item.listingMode === "service" ? 1 : 0,
            reserved: 0,
            sold: 0,
        }
    );
}

function getViewQuantity(item: ShopItem, view: CatalogView) {
    if (item.listingMode === "service") {
        return view === "available" ? 1 : 0;
    }

    return getInventory(item)[view];
}

function formatCop(priceCop: number, locale: Locale) {
    return new Intl.NumberFormat(locale === "es" ? "es-CO" : "en-US", {
        style: "decimal",
        maximumFractionDigits: 0,
    }).format(priceCop);
}

function getPriceLabel(item: ShopItem, t: ShopText, locale: Locale) {
    if (item.priceLabel) {
        return item.priceLabel;
    }

    if (item.priceCop !== undefined) {
        return `${formatCop(item.priceCop, locale)} COP`;
    }

    return t.catalog.priceToBeConfirmed;
}

function getSearchText(item: ShopItem) {
    return [
        item.id,
        item.category,
        item.name,
        item.description,
        item.generationOrSeries,
        item.condition,
        item.cardReference ?? "",
        item.rarity ?? "",
        item.included ?? "",
        item.fulfillment,
        item.listingMode,
        ...item.tags,
    ]
        .join(" ")
        .toLocaleLowerCase();
}

function getGroupId(item: ShopItem, view: CatalogView) {
    if (view === "reserved" && item.reservationGroupId) {
        return `reservation:${item.reservationGroupId}`;
    }

    if (view === "sold" && item.saleGroupId) {
        return `sale:${item.saleGroupId}`;
    }

    return `item:${item.id}`;
}

/** A grouped bundle is a trade when every item in it is trade-only. */
function isTradeGroup(group: ShopGroup) {
    return (
        group.items.length > 0 &&
        group.items.every((item) => item.listingMode === "trade")
    );
}

type GroupKind = "reservation" | "trade" | "sale";

function getGroupKind(view: CatalogView, group: ShopGroup): GroupKind {
    if (view === "reserved") {
        return "reservation";
    }

    return isTradeGroup(group) ? "trade" : "sale";
}

function getGroupInfoLabel(kind: GroupKind, t: ShopText) {
    if (kind === "reservation") {
        return t.catalog.group.infoReservation;
    }

    return kind === "trade"
        ? t.catalog.group.infoTrade
        : t.catalog.group.infoSale;
}

function getGroupTitle(view: CatalogView, group: ShopGroup, t: ShopText) {
    if (!group.isGrouped) {
        return null;
    }

    if (view === "reserved") {
        return t.catalog.group.reservationTitle;
    }

    if (isTradeGroup(group)) {
        return t.catalog.group.tradeTitle;
    }

    return t.catalog.group.saleTitle;
}

function getGroupDescription(view: CatalogView, group: ShopGroup, t: ShopText) {
    if (view === "reserved") {
        return t.catalog.group.reservationNote;
    }

    if (isTradeGroup(group)) {
        return t.catalog.group.tradeNote;
    }

    return t.catalog.group.saleNote;
}

function createCatalogPages(groups: ShopGroup[], perPage: number) {
    const pages: CatalogPage[] = [];
    let currentPage: CatalogPage = {
        groups: [],
        listingCount: 0,
    };

    groups.forEach((group) => {
        const groupSize = group.items.length;

        if (
            currentPage.groups.length > 0 &&
            currentPage.listingCount + groupSize > perPage
        ) {
            pages.push(currentPage);

            currentPage = {
                groups: [],
                listingCount: 0,
            };
        }

        currentPage.groups.push(group);
        currentPage.listingCount += groupSize;

        if (currentPage.listingCount >= perPage) {
            pages.push(currentPage);

            currentPage = {
                groups: [],
                listingCount: 0,
            };
        }
    });

    if (currentPage.groups.length > 0) {
        pages.push(currentPage);
    }

    return pages;
}

function createWhatsAppUrl(
    requestItems: Array<{
        item: ShopItem;
        quantity: number;
    }>,
    requestMode: RequestMode,
) {
    const phoneNumber = process.env.NEXT_PUBLIC_SHOP_WHATSAPP_NUMBER;

    if (!phoneNumber || requestItems.length === 0) {
        return null;
    }

    const physicalItems = requestItems.filter(
        ({ item }) => item.listingMode !== "service",
    );

    const services = requestItems.filter(
        ({ item }) => item.listingMode === "service",
    );

    const itemLines = physicalItems.flatMap(({ item, quantity }) => [
        `• ${item.name}`,
        `  Código: ${item.id}`,
        `  Referencia de carta: ${item.cardReference ?? "No aplica"}`,
        `  Cantidad solicitada: ${quantity}`,
        `  Precio unitario: ${getPriceLabel(item, shopTextEs, "es")}`,
        `  Tipo de publicación: ${shopTextEs.catalog.listingModes[item.listingMode]}`,
        "",
    ]);

    const serviceLines = services.flatMap(({ item }) => [
        `• ${item.name}`,
        `  Código: ${item.id}`,
        `  Tipo: ${item.generationOrSeries}`,
        `  Solicitud: ${item.condition}`,
        "",
    ]);

    const message =
        requestMode === "trade"
            ? [
                "¡Hola, Navyri! Me interesa conversar sobre un posible intercambio:",
                "",
                ...itemLines,
                "Puedo enviar fotos y una lista de los artículos que ofrezco.",
                "Mi ciudad en Colombia es:",
            ].join("\n")
            : [
                "¡Hola, Navyri! Me interesan estos artículos y/o servicios:",
                "",
                ...itemLines,
                ...serviceLines,
                "Solicito confirmación de disponibilidad, costo de envío y total.",
                "Para los servicios, me gustaría enviar fotos o explicar mi idea para recibir una evaluación y cotización.",
                "Mi ciudad en Colombia es:",
            ].join("\n");

    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
}

export default function ShopCatalog({ items, locale }: ShopCatalogProps) {
    const t = getShopText(locale);
    // Deep links from review cards: /shop?view=sold&q=HY11-SR-001L2 lands
    // directly on that purchase/trade (read once, on first render).
    const searchParams = useSearchParams();
    const [view, setView] = useState<CatalogView>(() => {
        const viewParam = searchParams.get("view");

        return viewParam === "reserved" || viewParam === "sold"
            ? viewParam
            : "available";
    });
    const [category, setCategory] = useState<CategoryFilter>("all");
    const [cardBrand, setCardBrand] = useState<CardBrandFilter>("all");
    const [kayouSet, setKayouSet] =
        useState<KayouSetFilter>("all");
    const [selectedRarities, setSelectedRarities] = useState<Set<string>>(
        () => new Set(),
    );
    const [rarityOpen, setRarityOpen] = useState(false);
    const rarityDropdownRef = useRef<HTMLDivElement>(null);
    const [query, setQuery] = useState(() =>
        (searchParams.get("q") ?? "").slice(0, 120),
    );
    const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);
    const [selectedGroup, setSelectedGroup] = useState<ShopGroup | null>(
        null,
    );
    const [selectedGroupKind, setSelectedGroupKind] =
        useState<GroupKind>("sale");
    const [isShowingBack, setIsShowingBack] = useState(false);
    const [activeSaleReferenceIndex, setActiveSaleReferenceIndex] = useState(0);
    const [flippedItemIds, setFlippedItemIds] = useState<Set<string>>(
        () => new Set(),
    );
    const [requestMode, setRequestMode] = useState<RequestMode>("purchase");
    const [requestEntries, setRequestEntries] = useState<RequestEntry[]>([]);
    const [isRequestBasketOpen, setIsRequestBasketOpen] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);

    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const groupCloseButtonRef = useRef<HTMLButtonElement>(null);
    const requestBasketRef = useRef<HTMLDivElement>(null);
    const normalizedQuery = query.trim().toLocaleLowerCase();

    /*
     * Product copy (descriptions, conditions, alt texts…) lives in English in
     * shop-products.json, so it is localized once here and the translated
     * items flow through filtering, grouping and rendering.
     */
    const localizedItems = useMemo(
        () => items.map((item) => localizeShopItem(item, locale)),
        [items, locale],
    );

    const catalogViews = useMemo(() => getCatalogViews(t), [t]);
    const categoryFilters = useMemo(() => getCategoryFilters(t), [t]);
    const cardBrandFilters = useMemo(() => getCardBrandFilters(t), [t]);
    const kayouSetFilters = useMemo(() => getKayouSetFilters(t), [t]);
    const categoryQuickFilters = useMemo(() => getCategoryQuickFilters(t), [t]);

    const itemCounts = useMemo(
        () => ({
            available: items.reduce(
                (total, item) => total + getViewQuantity(item, "available"),
                0,
            ),
            reserved: items.reduce(
                (total, item) => total + getViewQuantity(item, "reserved"),
                0,
            ),
            sold: items.reduce(
                (total, item) => total + getViewQuantity(item, "sold"),
                0,
            ),
        }),
        [items],
    );

    /*
     * Rarities that actually exist under the current browse filters (view,
     * category, brand and pack — everything except rarity and search), with
     * their counts, so the dropdown only offers choices that return results.
     * Ordered rarest first.
     */
    const availableRarities = useMemo(() => {
        const selectedSet =
            kayouSetFilters.find((filter) => filter.value === kayouSet) ??
            kayouSetFilters[0];
        const counts = new Map<string, number>();

        localizedItems.forEach((item) => {
            const normalizedTags = item.tags.map((tag) =>
                tag.toLocaleLowerCase(),
            );

            if (getViewQuantity(item, view) < 1) {
                return;
            }

            if (category !== "all" && item.category !== category) {
                return;
            }

            if (
                category === "card" &&
                cardBrand !== "all" &&
                !normalizedTags.includes(cardBrand)
            ) {
                return;
            }

            if (
                category === "card" &&
                cardBrand === "kayou" &&
                kayouSet !== "all" &&
                !normalizedTags.includes(selectedSet.tag)
            ) {
                return;
            }

            if (item.rarity) {
                const code = item.rarity.toLocaleUpperCase();

                counts.set(code, (counts.get(code) ?? 0) + 1);
            }
        });

        const knownCodes = new Set<string>(RARITY_CODES);
        const unknownCodes = Array.from(counts.entries())
            .filter(([code]) => !knownCodes.has(code))
            .sort((a, b) => rarityRank(b[0]) - rarityRank(a[0]))
            .map(([id, count]) => ({ id, label: id, count }));

        return [
            ...RARITY_CODES.map((code) => ({
                id: code,
                label: code,
                count: counts.get(code) ?? 0,
            })),
            ...unknownCodes,
        ];
    }, [
        cardBrand,
        category,
        kayouSet,
        kayouSetFilters,
        localizedItems,
        view,
    ]);

    const filteredItems = useMemo(() => {
        const selectedSet =
            kayouSetFilters.find((filter) => filter.value === kayouSet) ??
            kayouSetFilters[0];

        return localizedItems.filter((item) => {
            const searchText = getSearchText(item);
            const normalizedTags = item.tags.map((tag) =>
                tag.toLocaleLowerCase(),
            );
            const normalizedRarity = item.rarity?.toLocaleUpperCase() ?? "";

            const belongsToView = getViewQuantity(item, view) > 0;

            const belongsToCategory =
                category === "all" || item.category === category;

            const matchesCardBrand =
                category !== "card" ||
                cardBrand === "all" ||
                normalizedTags.includes(cardBrand);

            const matchesKayouSet =
                category !== "card" ||
                cardBrand !== "kayou" ||
                kayouSet === "all" ||
                normalizedTags.includes(selectedSet.tag);

            const matchesRarity =
                selectedRarities.size === 0 ||
                selectedRarities.has(normalizedRarity);

            const matchesSearch =
                !normalizedQuery || searchText.includes(normalizedQuery);

            // Mystery packs are purchase-only: hide them in trade inquiries.
            const isPack = item.id.startsWith("NVC-LOT-");
            const matchesRequestMode =
                !(view === "available" && requestMode === "trade" && isPack);

            return (
                belongsToView &&
                belongsToCategory &&
                matchesCardBrand &&
                matchesKayouSet &&
                matchesRarity &&
                matchesSearch &&
                matchesRequestMode
            );
        })
            // Portrait cards first (landscape at the end), rarest rarity first.
            .sort(compareForDisplay);
    }, [
        cardBrand,
        category,
        localizedItems,
        kayouSet,
        kayouSetFilters,
        normalizedQuery,
        requestMode,
        selectedRarities,
        view,
    ]);

    const groupedItems = useMemo(() => {
        const groups = new Map<string, ShopGroup>();

        filteredItems.forEach((item) => {
            const groupId = getGroupId(item, view);
            const currentGroup = groups.get(groupId);

            if (currentGroup) {
                currentGroup.items.push(item);
                return;
            }

            groups.set(groupId, {
                id: groupId,
                items: [item],
                isGrouped:
                    groupId.startsWith("reservation:") ||
                    groupId.startsWith("sale:"),
            });
        });

        return Array.from(groups.values());
    }, [filteredItems, view]);

    const catalogPages = useMemo(
        () =>
            createCatalogPages(
                groupedItems,
                view === "available" ? ITEMS_PER_PAGE : ITEMS_PER_PAGE * 2,
            ),
        [groupedItems, view],
    );

    const safeCurrentPage = Math.min(
        currentPage,
        Math.max(catalogPages.length - 1, 0),
    );

    // Sliding window of 5 page numbers, same movement as the admin
    // pagination: the window shifts as you navigate and the current
    // page sits in its middle whenever the range allows it.
    const paginationWindowStart = Math.max(
        0,
        Math.min(
            safeCurrentPage - 2,
            Math.max(0, catalogPages.length - 5),
        ),
    );
    const paginationWindowEnd = Math.min(
        paginationWindowStart + 5,
        catalogPages.length,
    );
    const paginationPages = Array.from(
        { length: Math.max(0, paginationWindowEnd - paginationWindowStart) },
        (_, index) => paginationWindowStart + index,
    );

    const currentCatalogPage = catalogPages[safeCurrentPage];

    const requestItems = useMemo(() => {
        return requestEntries
            .map((entry) => {
                const item = localizedItems.find(
                    (candidate) => candidate.id === entry.itemId,
                );

                return item
                    ? {
                        item,
                        quantity: entry.quantity,
                    }
                    : null;
            })
            .filter(
                (
                    entry,
                ): entry is {
                    item: ShopItem;
                    quantity: number;
                } => entry !== null,
            );
    }, [localizedItems, requestEntries]);

    const requestPhysicalQuantity = requestItems
        .filter(({ item }) => item.listingMode !== "service")
        .reduce((total, entry) => total + entry.quantity, 0);

    const requestServiceCount = requestItems.filter(
        ({ item }) => item.listingMode === "service",
    ).length;

    const requestTotalCount = requestPhysicalQuantity + requestServiceCount;

    const requestSubtotal = requestItems
        .filter(({ item }) => item.listingMode !== "service")
        .reduce(
            (total, { item, quantity }) =>
                total + (item.priceCop ?? 0) * quantity,
            0,
        );

    const hasIncompatibleRequestItems = requestItems.some(
        ({ item }) => !canAddToRequest(item),
    );

    const requestWhatsAppUrl = hasIncompatibleRequestItems
        ? null
        : createWhatsAppUrl(requestItems, requestMode);

    const activeView = catalogViews.find((item) => item.value === view)!;

    const activeCategoryFilters =
        category === "all" || category === "card"
            ? []
            : categoryQuickFilters[category] ?? [];

    const saleReferences = selectedItem?.saleReferences ?? [];

    const activeSaleReference =
        saleReferences[activeSaleReferenceIndex] ?? saleReferences[0];

    const canChooseRarities =
        category === "card" && cardBrand === "kayou";

    const rarityButtonLabel =
        selectedRarities.size === 0
            ? t.catalog.rarity.all
            : selectedRarities.size === 1
              ? [...selectedRarities][0]
              : `${t.catalog.rarity.label} (${selectedRarities.size})`;

    // Close the rarity dropdown on outside click / Escape.
    useEffect(() => {
        if (!rarityOpen) {
            return;
        }

        function onPointerDown(event: PointerEvent) {
            if (
                rarityDropdownRef.current &&
                !rarityDropdownRef.current.contains(event.target as Node)
            ) {
                setRarityOpen(false);
            }
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setRarityOpen(false);
            }
        }

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [rarityOpen]);

    useEffect(() => {
        if (!selectedItem) {
            return;
        }

        function closeWithEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setSelectedItem(null);
            }
        }

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", closeWithEscape);

        requestAnimationFrame(() => {
            closeButtonRef.current?.focus();
        });

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", closeWithEscape);
        };
    }, [selectedItem]);

    useEffect(() => {
        if (!selectedGroup) {
            return;
        }

        function closeGroupWithEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setSelectedGroup(null);
            }
        }

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", closeGroupWithEscape);

        requestAnimationFrame(() => {
            groupCloseButtonRef.current?.focus();
        });

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", closeGroupWithEscape);
        };
    }, [selectedGroup]);

    useEffect(() => {
        if (!isRequestBasketOpen) {
            return;
        }

        function closeRequestBasketOnOutsideClick(event: MouseEvent) {
            if (
                requestBasketRef.current &&
                !requestBasketRef.current.contains(event.target as Node)
            ) {
                setIsRequestBasketOpen(false);
            }
        }

        function closeRequestBasketWithEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsRequestBasketOpen(false);
            }
        }

        document.addEventListener(
            "mousedown",
            closeRequestBasketOnOutsideClick,
        );
        document.addEventListener("keydown", closeRequestBasketWithEscape);

        return () => {
            document.removeEventListener(
                "mousedown",
                closeRequestBasketOnOutsideClick,
            );
            document.removeEventListener(
                "keydown",
                closeRequestBasketWithEscape,
            );
        };
    }, [isRequestBasketOpen]);

    function resetCatalogPage() {
        setCurrentPage(0);
    }

    function resetFilters() {
        setCategory("all");
        setCardBrand("all");
        setKayouSet("all");
        setSelectedRarities(new Set());
        setQuery("");
        resetCatalogPage();
    }

    function handleViewChange(nextView: CatalogView) {
        setView(nextView);
        resetFilters();
    }

    function handleCategoryChange(nextCategory: CategoryFilter) {
        setCategory(nextCategory);
        setCardBrand("all");
        setKayouSet("all");
        setSelectedRarities(new Set());
        setQuery("");
        resetCatalogPage();
    }

    function handleCardBrandChange(nextBrand: CardBrandFilter) {
        setCardBrand(nextBrand);
        setKayouSet("all");
        setSelectedRarities(new Set());
        setQuery("");
        resetCatalogPage();
    }

    function handleKayouSetChange(nextSet: KayouSetFilter) {
        setKayouSet(nextSet);
        setSelectedRarities(new Set());
        resetCatalogPage();
    }

    function handleCategoryQuickFilter(nextQuery: string) {
        setQuery(nextQuery);
        resetCatalogPage();
    }

    function handleSearchChange(nextQuery: string) {
        setQuery(nextQuery);
        resetCatalogPage();
    }

    function toggleRarity(rarity: string) {
        setSelectedRarities((currentRarities) => {
            const nextRarities = new Set(currentRarities);

            if (nextRarities.has(rarity)) {
                nextRarities.delete(rarity);
            } else {
                nextRarities.add(rarity);
            }

            return nextRarities;
        });

        resetCatalogPage();
    }

    function clearRarities() {
        setSelectedRarities(new Set());
        resetCatalogPage();
    }

    function openDetails(item: ShopItem) {
        setSelectedGroup(null);
        setIsShowingBack(false);
        setActiveSaleReferenceIndex(0);
        setSelectedItem(item);
    }

    function closeDetails() {
        setSelectedItem(null);
    }

    function openGroupDetails(group: ShopGroup, kind: GroupKind) {
        setSelectedItem(null);
        setSelectedGroupKind(kind);
        setSelectedGroup(group);
    }

    function closeGroupDetails() {
        setSelectedGroup(null);
    }

    function toggleCardSide() {
        if (selectedItem?.backImage) {
            setIsShowingBack((current) => !current);
        }
    }

    function toggleGridCard(item: ShopItem) {
        if (!item.backImage) {
            return;
        }

        setFlippedItemIds((currentIds) => {
            const nextIds = new Set(currentIds);

            if (nextIds.has(item.id)) {
                nextIds.delete(item.id);
            } else {
                nextIds.add(item.id);
            }

            return nextIds;
        });
    }

    /* Toploader gloss follows the pointer (light only — the card
       itself never tilts, so the movement stays straight/realistic) */
    function moveToploaderGloss(event: {
        currentTarget: HTMLElement;
        clientX: number;
        clientY: number;
    }) {
        const rect = event.currentTarget.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) {
            return;
        }

        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;

        event.currentTarget.style.setProperty("--plastic-x", `${x}%`);
        event.currentTarget.style.setProperty("--plastic-y", `${y}%`);
    }

    function resetToploaderGloss(event: { currentTarget: HTMLElement }) {
        event.currentTarget.style.setProperty("--plastic-x", "50%");
        event.currentTarget.style.setProperty("--plastic-y", "50%");
    }

    function showPreviousSaleReference() {
        if (saleReferences.length < 2) {
            return;
        }

        setActiveSaleReferenceIndex((currentIndex) =>
            currentIndex === 0 ? saleReferences.length - 1 : currentIndex - 1,
        );
    }

    function showNextSaleReference() {
        if (saleReferences.length < 2) {
            return;
        }

        setActiveSaleReferenceIndex((currentIndex) =>
            currentIndex === saleReferences.length - 1 ? 0 : currentIndex + 1,
        );
    }

    function canAddToRequest(item: ShopItem) {
        if (item.listingMode === "service") {
            return requestMode === "purchase";
        }

        if (requestMode === "trade") {
            return (
                item.listingMode === "trade" ||
                item.listingMode === "sale-or-trade"
            );
        }

        return (
            item.listingMode === "sale" ||
            item.listingMode === "sale-or-trade"
        );
    }

    function getRequestedQuantity(itemId: string) {
        return (
            requestEntries.find((entry) => entry.itemId === itemId)?.quantity ??
            0
        );
    }

    function addToRequest(item: ShopItem) {
        if (!canAddToRequest(item)) {
            return;
        }

        setRequestEntries((currentEntries) => {
            const existingEntry = currentEntries.find(
                (entry) => entry.itemId === item.id,
            );

            if (item.listingMode === "service") {
                return existingEntry
                    ? currentEntries
                    : [...currentEntries, { itemId: item.id, quantity: 1 }];
            }

            const availableStock = getInventory(item).available;

            if (availableStock < 1) {
                return currentEntries;
            }

            if (!existingEntry) {
                return [...currentEntries, { itemId: item.id, quantity: 1 }];
            }

            if (existingEntry.quantity >= availableStock) {
                return currentEntries;
            }

            return currentEntries.map((entry) =>
                entry.itemId === item.id
                    ? {
                        ...entry,
                        quantity: entry.quantity + 1,
                    }
                    : entry,
            );
        });
    }

    function changeRequestQuantity(item: ShopItem, nextQuantity: number) {
        setRequestEntries((currentEntries) => {
            if (item.listingMode === "service") {
                return nextQuantity < 1
                    ? currentEntries.filter((entry) => entry.itemId !== item.id)
                    : currentEntries;
            }

            const maxQuantity = getInventory(item).available;

            if (nextQuantity < 1) {
                return currentEntries.filter((entry) => entry.itemId !== item.id);
            }

            return currentEntries.map((entry) =>
                entry.itemId === item.id
                    ? {
                        ...entry,
                        quantity: Math.min(nextQuantity, maxQuantity),
                    }
                    : entry,
            );
        });
    }

    function removeFromRequest(itemId: string) {
        setRequestEntries((currentEntries) =>
            currentEntries.filter((entry) => entry.itemId !== itemId),
        );
    }

    function changeRequestMode(nextMode: RequestMode) {
        // Keep every entry: items that do not fit the new mode stay in
        // the basket flagged as unavailable (see receipt item stamps)
        // instead of being silently removed.
        setRequestMode(nextMode);
    }

    function clearRequestBasket() {
        setRequestEntries([]);
        setIsRequestBasketOpen(false);
    }

    function goToPreviousPage() {
        setCurrentPage((currentValue) => Math.max(currentValue - 1, 0));
    }

    function goToNextPage() {
        setCurrentPage((currentValue) =>
            Math.min(currentValue + 1, catalogPages.length - 1),
        );
    }

    function goToPage(pageIndex: number) {
        setCurrentPage(pageIndex);
    }

    if (items.length === 0) {
        return (
            <div className="shop-empty-state">
                <span className="shop-empty-state__icon" aria-hidden="true">
                    ◌
                </span>

                <div>
                    <strong>{t.catalog.empty.noInventory}</strong>

                    <p>
                        {t.catalog.empty.noInventoryCopy}
                    </p>
                </div>
            </div>
        );
    }

    const selectedItemInventory = selectedItem
        ? getInventory(selectedItem)
        : null;
    const selectedIsToploaderCard =
        selectedItem !== null &&
        getProductPresentation(selectedItem) === "card-toploader";

    return (
        <>
            <div className="shop-catalog">
                <div
                    className="shop-catalog__views"
                    aria-label={t.catalog.sectionsAria}
                    role="tablist"
                >
                    {catalogViews.map((catalogView) => {
                        const isActive = view === catalogView.value;

                        return (
                            <button
                                key={catalogView.value}
                                aria-selected={isActive}
                                className={
                                    isActive
                                        ? "shop-view-tab shop-view-tab--active"
                                        : "shop-view-tab"
                                }
                                role="tab"
                                type="button"
                                onClick={() => handleViewChange(catalogView.value)}
                            >
                                <span>{catalogView.label}</span>
                                <strong>{itemCounts[catalogView.value]}</strong>
                            </button>
                        );
                    })}
                </div>

                {view === "available" && (
                    <div className="shop-request-mode">
                        <span>{t.catalog.requestType.label}</span>

                        <div>
                            <button
                                className={
                                    requestMode === "purchase"
                                        ? "shop-request-mode__button shop-request-mode__button--active"
                                        : "shop-request-mode__button"
                                }
                                type="button"
                                onClick={() => changeRequestMode("purchase")}
                            >
                                {t.catalog.requestType.purchase}
                            </button>

                            <button
                                className={
                                    requestMode === "trade"
                                        ? "shop-request-mode__button shop-request-mode__button--active"
                                        : "shop-request-mode__button"
                                }
                                type="button"
                                onClick={() => changeRequestMode("trade")}
                            >
                                {t.catalog.requestType.trade}
                            </button>
                        </div>

                        <p>
                            {requestMode === "purchase"
                                ? t.catalog.requestType.purchaseHint
                                : t.catalog.requestType.tradeHint}
                        </p>
                    </div>
                )}

                <div className="shop-catalog__tools">
                    <div
                        className="shop-category-filters"
                        aria-label={t.catalog.categories.ariaLabel}
                    >
                        <span>{t.catalog.categories.label}</span>

                        <div>
                            {categoryFilters.map((filter) => {
                                const isActive = category === filter.value;

                                return (
                                    <button
                                        key={filter.value}
                                        type="button"
                                        className={
                                            isActive
                                                ? "shop-category-filter shop-category-filter--active"
                                                : "shop-category-filter"
                                        }
                                        onClick={() =>
                                            handleCategoryChange(filter.value)
                                        }
                                    >
                                        {filter.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {category === "card" && (
                        <div
                            className="shop-quick-filters"
                            aria-label={t.catalog.brands.ariaLabel}
                        >
                            <span>{t.catalog.brands.label}</span>

                            <div>
                                {cardBrandFilters.map((filter) => {
                                    const isActive = cardBrand === filter.value;

                                    return (
                                        <button
                                            key={filter.value}
                                            type="button"
                                            className={
                                                isActive
                                                    ? "shop-filter shop-filter--active"
                                                    : "shop-filter"
                                            }
                                            onClick={() =>
                                                handleCardBrandChange(filter.value)
                                            }
                                        >
                                            {filter.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {category === "card" && cardBrand === "kayou" && (
                        <div
                            className="shop-quick-filters"
                            aria-label={t.catalog.editions.ariaLabel}
                        >
                            <span>{t.catalog.editions.label}</span>

                            <div>
                                {kayouSetFilters.map((filter) => {
                                    const isActive = kayouSet === filter.value;

                                    return (
                                        <button
                                            key={filter.value}
                                            type="button"
                                            className={
                                                isActive
                                                    ? "shop-filter shop-filter--active"
                                                    : "shop-filter"
                                            }
                                            onClick={() =>
                                                handleKayouSetChange(filter.value)
                                            }
                                        >
                                            {filter.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {category !== "all" &&
                        category !== "card" &&
                        activeCategoryFilters.length > 0 && (
                            <div
                                className="shop-quick-filters"
                                aria-label={fillShopText(t.catalog.quick.ariaLabel, { category })}
                            >
                                <span>{t.catalog.quick.label}</span>

                                <div>
                                    {activeCategoryFilters.map((filter) => {
                                        const isActive =
                                            filter.query === ""
                                                ? normalizedQuery === ""
                                                : normalizedQuery ===
                                                filter.query.toLocaleLowerCase();

                                        return (
                                            <button
                                                key={filter.label}
                                                type="button"
                                                className={
                                                    isActive
                                                        ? "shop-filter shop-filter--active"
                                                        : "shop-filter"
                                                }
                                                onClick={() =>
                                                    handleCategoryQuickFilter(
                                                        filter.query,
                                                    )
                                                }
                                            >
                                                {filter.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                    <div className="shop-search-row">
                        <label className="shop-search" htmlFor="shop-search">
                            <span>
                                {fillShopText(t.catalog.search.label, {
                                    view: activeView.label,
                                })}
                            </span>

                            <div className="shop-search__input-wrap">
                                <span aria-hidden="true">⌕</span>

                                <input
                                    id="shop-search"
                                    type="search"
                                    value={query}
                                    onChange={(event) =>
                                        handleSearchChange(event.target.value)
                                    }
                                    placeholder={t.catalog.search.placeholder}
                                    autoComplete="off"
                                />
                            </div>
                        </label>

                        {canChooseRarities && (
                            <div
                                className="shop-rarity-dropdown"
                                ref={rarityDropdownRef}
                            >
                                <span>{t.catalog.rarity.label}</span>

                                <button
                                    type="button"
                                    className="shop-rarity-dropdown__button"
                                    aria-haspopup="true"
                                    aria-expanded={rarityOpen}
                                    onClick={() =>
                                        setRarityOpen((open) => !open)
                                    }
                                >
                                    <span>{rarityButtonLabel}</span>
                                    <span
                                        aria-hidden="true"
                                        className={
                                            rarityOpen
                                                ? "shop-rarity-dropdown__chevron shop-rarity-dropdown__chevron--open"
                                                : "shop-rarity-dropdown__chevron"
                                        }
                                    >
                                        ▾
                                    </span>
                                </button>

                                {rarityOpen ? (
                                    <div
                                        className="shop-rarity-dropdown__panel"
                                        role="group"
                                        aria-label={
                                            t.catalog.rarity.ariaLabel
                                        }
                                    >
                                        <label className="shop-rarity-dropdown__option">
                                            <input
                                                type="checkbox"
                                                checked={
                                                    selectedRarities.size ===
                                                    0
                                                }
                                                onChange={clearRarities}
                                            />
                                            <span>
                                                {t.catalog.rarity.all}
                                            </span>
                                            <span className="shop-rarity-dropdown__count">
                                                {
                                                    availableRarities.reduce(
                                                        (sum, entry) =>
                                                            sum + entry.count,
                                                        0,
                                                    )
                                                }
                                            </span>
                                        </label>

                                        {availableRarities.map(
                                            ({ id, label, count }) => {
                                                const isChecked =
                                                    selectedRarities.has(id);
                                                const isDisabled =
                                                    count === 0 && !isChecked;

                                                return (
                                                    <label
                                                        key={id}
                                                        className={
                                                            isDisabled
                                                                ? "shop-rarity-dropdown__option shop-rarity-dropdown__option--disabled"
                                                                : "shop-rarity-dropdown__option"
                                                        }
                                                    >
                                                        <input
                                                            type="checkbox"
                                                            checked={isChecked}
                                                            disabled={
                                                                isDisabled
                                                            }
                                                            onChange={() =>
                                                                toggleRarity(id)
                                                            }
                                                        />
                                                        <span>{label}</span>
                                                        <span className="shop-rarity-dropdown__count">
                                                            {count}
                                                        </span>
                                                    </label>
                                                );
                                            },
                                        )}

                                        {selectedRarities.size > 0 ? (
                                            <button
                                                type="button"
                                                className="shop-filter"
                                                onClick={clearRarities}
                                            >
                                                {t.catalog.rarity.all}
                                            </button>
                                        ) : null}
                                    </div>
                                ) : null}
                            </div>
                        )}
                    </div>
                </div>

                <p className="shop-catalog__result-count" aria-live="polite">
                    {filteredItems.length}{" "}
                    {filteredItems.length === 1
                        ? t.catalog.results.one
                        : t.catalog.results.many}
                </p>

                {filteredItems.length === 0 ? (
                    <div className="shop-empty-state shop-empty-state--search">
                        <span className="shop-empty-state__icon" aria-hidden="true">
                            ?
                        </span>

                        <div>
                            <strong>
                                {normalizedQuery ||
                                    selectedRarities.size > 0 ||
                                    category !== "all"
                                    ? t.catalog.empty.noResults
                                    : activeView.emptyTitle}
                            </strong>

                            <p>
                                {normalizedQuery ||
                                    selectedRarities.size > 0 ||
                                    category !== "all"
                                    ? t.catalog.empty.noResultsHint
                                    : activeView.emptyCopy}
                            </p>

                            {(normalizedQuery ||
                                selectedRarities.size > 0 ||
                                category !== "all") && (
                                    <button
                                        className="shop-reset-button"
                                        type="button"
                                        onClick={resetFilters}
                                    >
                                        {t.catalog.empty.reset}
                                    </button>
                                )}
                        </div>
                    </div>
                ) : (
                    <>
                        {currentCatalogPage && (
                            <div
                                className={
                                    view === "available"
                                        ? "shop-group-list"
                                        : "shop-group-list shop-group-list--compact"
                                }
                            >
                                {currentCatalogPage.groups.map((group) => {
                                    const groupTitle = getGroupTitle(view, group, t);
                                    const groupDescription =
                                        getGroupDescription(view, group, t);
                                    const groupKind = getGroupKind(view, group);
                                    // Portrait cards take 1 column and landscape
                                    // cards span 2: a group totalling 7 tracks
                                    // would strand its last card alone on row 2
                                    // of the 6-column compact grid. Widen just
                                    // that group to 7 columns (desktop only, in
                                    // CSS) so every item stays on one row.
                                    const groupTracks = group.items.reduce(
                                        (sum, item) =>
                                            sum +
                                            (item.imageOrientation ===
                                            "landscape"
                                                ? 2
                                                : 1),
                                        0,
                                    );
                                    const groupFitsOneRow =
                                        group.isGrouped && groupTracks === 7;

                                    return (
                                        <section
                                            className={[
                                                group.isGrouped
                                                    ? "shop-item-group shop-item-group--grouped"
                                                    : "shop-item-group",
                                                groupFitsOneRow
                                                    ? "shop-item-group--fit"
                                                    : "",
                                            ]
                                                .filter(Boolean)
                                                .join(" ")}
                                            key={group.id}
                                        >
                                            {groupTitle && (
                                                <div className="shop-item-group__titlebar">
                                                    <span className="shop-item-group__heading">
                                                        <span>{groupTitle}</span>
                                                        <span>
                                                            {group.items.length}{" "}
                                                            {group.items.length === 1
                                                                ? t.catalog.group.listingOne
                                                                : t.catalog.group.listingMany}
                                                        </span>
                                                    </span>

                                                    <button
                                                        className="shop-card__details-button shop-item-group__info-button"
                                                        type="button"
                                                        onClick={() =>
                                                            openGroupDetails(
                                                                group,
                                                                groupKind,
                                                            )
                                                        }
                                                    >
                                                        {getGroupInfoLabel(
                                                            groupKind,
                                                            t,
                                                        )}
                                                        <span aria-hidden="true">
                                                            ↗
                                                        </span>
                                                    </button>
                                                </div>
                                            )}

                                            {group.isGrouped && (
                                                <p className="shop-item-group__note">
                                                    {groupDescription}
                                                </p>
                                            )}

                                            <div className="shop-grid">
                                                {group.items.map((item) => {
                                                    const canFlip = Boolean(
                                                        item.backImage,
                                                    );
                                                    const presentation =
                                                        getProductPresentation(item);
                                                    const isToploaderCard =
                                                        presentation ===
                                                        "card-toploader";
                                                    const isFlipped =
                                                        flippedItemIds.has(item.id);
                                                    const viewQuantity =
                                                        getViewQuantity(item, view);
                                                    const inventory =
                                                        getInventory(item);
                                                    const requestedQuantity =
                                                        getRequestedQuantity(item.id);
                                                    const itemCanBeAdded =
                                                        view === "available" &&
                                                        canAddToRequest(item);
                                                    const showCardPrice =
                                                        view === "available" &&
                                                        requestMode ===
                                                            "purchase" &&
                                                        item.category ===
                                                            "card";

                                                    const requestButtonLabel =
                                                        item.listingMode ===
                                                            "service"
                                                            ? requestedQuantity > 0
                                                                ? t.catalog.card.serviceRequestAdded
                                                                : t.catalog.card.addServiceRequest
                                                            : requestedQuantity > 0
                                                                ? fillShopText(t.catalog.card.addAnother, { n: requestedQuantity })
                                                                : t.catalog.card.addToRequest;

                                                    return (
                                                        <article
                                                            key={item.id}
                                                            className={
                                                                item.imageOrientation === "landscape"
                                                                    ? "shop-card shop-card--landscape"
                                                                    : "shop-card"
                                                            }
                                                        >
                                                            {canFlip ? (
                                                                <button
                                                                    className={
                                                                        item.imageOrientation === "landscape"
                                                                            ? "shop-grid-card-flip shop-grid-card-flip--landscape"
                                                                            : "shop-grid-card-flip"
                                                                    }
                                                                    type="button"
                                                                    aria-label={
                                                                        isFlipped
                                                                            ? fillShopText(t.catalog.card.showFrontAria, { name: item.name })
                                                                            : fillShopText(t.catalog.card.showReverseAria, { name: item.name })
                                                                    }
                                                                    onClick={() => toggleGridCard(item)}
                                                                    onPointerMove={
                                                                        isToploaderCard
                                                                            ? moveToploaderGloss
                                                                            : undefined
                                                                    }
                                                                    onPointerLeave={
                                                                        isToploaderCard
                                                                            ? resetToploaderGloss
                                                                            : undefined
                                                                    }
                                                                >
                                                                    <span
                                                                        className={
                                                                            [
                                                                                "shop-grid-card-flip__inner",
                                                                                isFlipped ? "shop-grid-card-flip__inner--back" : "",
                                                                                item.imageOrientation === "landscape"
                                                                                    ? "shop-grid-card-flip__inner--landscape"
                                                                                    : "",
                                                                                isToploaderCard
                                                                                    ? "shop-grid-card-flip__inner--toploader"
                                                                                    : "",
                                                                                !isToploaderCard
                                                                                    ? "shop-grid-card-flip__inner--labeled"
                                                                                    : "",
                                                                            ]
                                                                                .filter(Boolean)
                                                                                .join(" ")
                                                                        }
                                                                    >
                                                                        <span
                                                                            className={
                                                                                isToploaderCard
                                                                                    ? "shop-grid-card-flip__face shop-grid-card-flip__face--front shop-grid-card-flip__face--toploader-front"
                                                                                    : "shop-grid-card-flip__face shop-grid-card-flip__face--front shop-grid-card-flip__face--labeled"
                                                                            }
                                                                        >
                                                                            <ToploaderLabel
                                                                                item={item}
                                                                            />

                                                                            <span
                                                                                className="shop-flip-badge"
                                                                                aria-hidden="true"
                                                                            >
                                                                                <svg
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2.2"
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    aria-hidden="true"
                                                                    focusable="false"
                                                                >
                                                                    <path d="M23 4v6h-6" />
                                                                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                                                                </svg>
                                                                            </span>

                                                                            <span className="shop-toploader-media">
                                                                                <Image
                                                                                    src={item.image}
                                                                                            alt={item.alt}
                                                                                            width={item.imageOrientation === "landscape" ? 1063 : 768}
                                                                                            height={item.imageOrientation === "landscape" ? 768 : 1063}
                                                                                            sizes="(max-width: 680px) 44vw, (max-width: 920px) 30vw, 300px"
                                                                                            className={
                                                                                                item.imageOrientation === "landscape"
                                                                                                    ? "shop-toploader-image shop-toploader-image--contain"
                                                                                                    : "shop-toploader-image"
                                                                                            }
                                                                                        />
                                                                                    </span>

                                                                        </span>

                                                                        <span
                                                                            className={
                                                                                isToploaderCard
                                                                                    ? "shop-grid-card-flip__face shop-grid-card-flip__face--back shop-grid-card-flip__face--toploader-back"
                                                                                    : "shop-grid-card-flip__face shop-grid-card-flip__face--back shop-grid-card-flip__face--labeled"
                                                                            }
                                                                        >
                                                                                    <ToploaderLabel
                                                                                        item={item}
                                                                                    />

                                                                                    <span className="shop-toploader-media">
                                                                                    <Image
                                                                                        src={item.backImage!}
                                                                                        alt={
                                                                                            item.backAlt ??
                                                                                            fillShopText(t.catalog.card.reverseOf, { name: item.name })
                                                                                        }
                                                                                        width={item.imageOrientation === "landscape" ? 1063 : 768}
                                                                                        height={item.imageOrientation === "landscape" ? 768 : 1063}
                                                                                        sizes="(max-width: 680px) 44vw, (max-width: 920px) 30vw, 300px"
                                                                                        className={
                                                                                            item.imageOrientation === "landscape"
                                                                                                ? "shop-toploader-image shop-toploader-image--contain"
                                                                                                : "shop-toploader-image"
                                                                                        }
                                                                                    />
                                                                                </span>

                                                                        </span>
                                                                    </span>
                                                                </button>
                                                            ) : (
                                                                <div
                                                                    className={
                                                                        isToploaderCard
                                                                            ? "shop-card__image-wrap shop-card__image-wrap--toploader"
                                                                            : "shop-card__image-wrap shop-card__image-wrap--labeled"
                                                                    }
                                                                    onPointerMove={
                                                                        isToploaderCard
                                                                            ? moveToploaderGloss
                                                                            : undefined
                                                                    }
                                                                    onPointerLeave={
                                                                        isToploaderCard
                                                                            ? resetToploaderGloss
                                                                            : undefined
                                                                    }
                                                                >
                                                                            <ToploaderLabel
                                                                                item={item}
                                                                            />

                                                                            <span className="shop-toploader-media">
                                                                                <Image
                                                                                    src={item.image}
                                                                                    alt={item.alt}
                                                                                    width={item.imageOrientation === "landscape" ? 1063 : 768}
                                                                                    height={item.imageOrientation === "landscape" ? 768 : 1063}
                                                                                    sizes="(max-width: 680px) 44vw, (max-width: 920px) 30vw, 300px"
                                                                                    className={
                                                                                        item.imageOrientation === "landscape"
                                                                                            ? "shop-toploader-image shop-toploader-image--contain"
                                                                                            : "shop-toploader-image"
                                                                                    }
                                                                                />
                                                                            </span>

                                                                </div>
                                                            )}

                                                            {!group.isGrouped ? (
                                                                <>
                                                                    <div className="shop-card__meta-row">
                                                                        {showCardPrice ? (
                                                                            <span className="shop-card__price">
                                                                                {getPriceLabel(
                                                                                    item,
                                                                                    t,
                                                                                    locale,
                                                                                )}
                                                                            </span>
                                                                        ) : (
                                                                            <span aria-hidden="true" />
                                                                        )}

                                                                        <span className="shop-card__stock">
                                                                    {item.listingMode ===
                                                                        "service"
                                                                        ? t.catalog.card.requestOpen
                                                                        : view ===
                                                                            "available"
                                                                            ? fillShopText(t.catalog.card.inStock, { n: viewQuantity })
                                                                            : view ===
                                                                                "reserved"
                                                                                ? fillShopText(t.catalog.card.reserved, { n: viewQuantity })
                                                                                : item.listingMode === "trade"
                                                                                    ? fillShopText(t.catalog.card.traded, { n: viewQuantity })
                                                                                    : fillShopText(t.catalog.card.sold, { n: viewQuantity })}
                                                                        </span>
                                                                    </div>
                                                                </>
                                                            ) : (
                                                                <div className="shop-card__status-row">
                                                                    <span className="shop-card__stock">
                                                                        {item.listingMode ===
                                                                        "service"
                                                                            ? t.catalog.card.requestOpen
                                                                            : view ===
                                                                              "available"
                                                                                ? fillShopText(t.catalog.card.inStock, { n: viewQuantity })
                                                                                : view ===
                                                                                  "reserved"
                                                                                    ? fillShopText(t.catalog.card.reserved, { n: viewQuantity })
                                                                                    : item.listingMode ===
                                                                                        "trade"
                                                                                      ? fillShopText(t.catalog.card.traded, { n: viewQuantity })
                                                                                      : fillShopText(t.catalog.card.sold, { n: viewQuantity })}
                                                                    </span>
                                                                </div>
                                                            )}

                                                            {view === "available" &&
                                                                item.listingMode !==
                                                                "service" &&
                                                                inventory.reserved >
                                                                0 && (
                                                                    <p className="shop-card__secondary-stock">
                                                                        {
                                                                            inventory.reserved
                                                                        }{" "}
                                                                        RESERVED
                                                                    </p>
                                                                )}

                                                            {view === "available" &&
                                                                item.listingMode !==
                                                                "service" &&
                                                                inventory.sold > 0 && (
                                                                    <p className="shop-card__secondary-stock">
                                                                        {inventory.sold} SOLD
                                                                    </p>
                                                                )}

                                                            {!group.isGrouped && (
                                                                <div className="shop-card__actions-row">
                                                                    {itemCanBeAdded && (
                                                                        <button
                                                                            className="shop-card__request-button"
                                                                            type="button"
                                                                            onClick={() =>
                                                                                addToRequest(item)
                                                                            }
                                                                            disabled={
                                                                                item.listingMode !==
                                                                                "service" &&
                                                                                requestedQuantity >=
                                                                                inventory.available
                                                                            }
                                                                        >
                                                                            {requestButtonLabel}
                                                                        </button>
                                                                    )}

                                                                    <button
                                                                        className="shop-card__details-button shop-card__details-button--inline"
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openDetails(item)
                                                                        }
                                                                    >
                                                                        {t.catalog.card.moreInfo}
                                                                        <span aria-hidden="true">
                                                                            ↗
                                                                        </span>
                                                                    </button>
                                                                </div>
                                                            )}

                                                            {view === "available" &&
                                                                !itemCanBeAdded &&
                                                                item.listingMode !==
                                                                "service" && (
                                                                    <p className="shop-card__request-note">
                                                                        {requestMode ===
                                                                            "trade"
                                                                            ? t.catalog.card.notOpenToTrades
                                                                            : t.catalog.card.notAvailableForPurchase}
                                                                    </p>
                                                                )}
                                                        </article>
                                                    );
                                                })}
                                            </div>
                                        </section>
                                    );
                                })}
                            </div>
                        )}

                        {catalogPages.length > 1 && (
                            <nav
                                className="shop-catalog-pagination"
                                aria-label={t.catalog.pagination.ariaLabel}
                            >
                                <div className="shop-catalog-pagination__controls">
                                    <button
                                        type="button"
                                        aria-label={
                                            t.catalog.pagination
                                                .previousPageAria
                                        }
                                        onClick={goToPreviousPage}
                                        disabled={safeCurrentPage === 0}
                                    >
                                        <span
                                            className="shop-catalog-pagination__nav-arrow"
                                            aria-hidden="true"
                                        >
                                            ‹
                                        </span>
                                        <span className="shop-catalog-pagination__nav-label">
                                            {t.catalog.pagination.previous}
                                        </span>
                                    </button>

                                    {paginationPages.map((pageIndex) =>
                                        pageIndex === safeCurrentPage ? (
                                            <form
                                                key={pageIndex}
                                                className="shop-catalog-pagination__goto"
                                                onSubmit={(event) => {
                                                    event.preventDefault();
                                                    const input =
                                                        event.currentTarget.querySelector<HTMLInputElement>(
                                                            "input",
                                                        );
                                                    const value = Number.parseInt(
                                                        input?.value ?? "",
                                                        10,
                                                    );

                                                    if (Number.isFinite(value)) {
                                                        goToPage(
                                                            Math.min(
                                                                Math.max(
                                                                    value - 1,
                                                                    0,
                                                                ),
                                                                catalogPages.length -
                                                                    1,
                                                            ),
                                                        );
                                                    }
                                                }}
                                            >
                                                <input
                                                    key={`${safeCurrentPage}/${catalogPages.length}`}
                                                    className="shop-catalog-pagination__input"
                                                    type="number"
                                                    min={1}
                                                    max={catalogPages.length}
                                                    step={1}
                                                    inputMode="numeric"
                                                    defaultValue={
                                                        safeCurrentPage + 1
                                                    }
                                                    aria-label={
                                                        t.catalog.pagination
                                                            .goToPageAria
                                                    }
                                                    onFocus={(event) =>
                                                        event.currentTarget.select()
                                                    }
                                                />
                                                <span className="shop-catalog-pagination__steppers">
                                                    <button
                                                        type="button"
                                                        className="shop-catalog-pagination__step-btn"
                                                        aria-label={
                                                            t.catalog
                                                                .pagination
                                                                .nextPageAria
                                                        }
                                                        onClick={goToNextPage}
                                                        disabled={
                                                            safeCurrentPage ===
                                                            catalogPages.length -
                                                                1
                                                        }
                                                    >
                                                        ▲
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="shop-catalog-pagination__step-btn"
                                                        aria-label={
                                                            t.catalog
                                                                .pagination
                                                                .previousPageAria
                                                        }
                                                        onClick={
                                                            goToPreviousPage
                                                        }
                                                        disabled={
                                                            safeCurrentPage ===
                                                            0
                                                        }
                                                    >
                                                        ▼
                                                    </button>
                                                </span>
                                            </form>
                                        ) : (
                                            <button
                                                key={pageIndex}
                                                type="button"
                                                className="shop-catalog-pagination__page"
                                                onClick={() =>
                                                    goToPage(pageIndex)
                                                }
                                            >
                                                {pageIndex + 1}
                                            </button>
                                        ),
                                    )}

                                    <button
                                        type="button"
                                        aria-label={
                                            t.catalog.pagination.nextPageAria
                                        }
                                        onClick={goToNextPage}
                                        disabled={
                                            safeCurrentPage ===
                                            catalogPages.length - 1
                                        }
                                    >
                                        <span
                                            className="shop-catalog-pagination__nav-arrow"
                                            aria-hidden="true"
                                        >
                                            ›
                                        </span>
                                        <span className="shop-catalog-pagination__nav-label">
                                            {t.catalog.pagination.next}
                                        </span>
                                    </button>

                                    <span className="shop-catalog-pagination__status-inline">
                                        {fillShopText(
                                            t.catalog.pagination.label,
                                            {
                                                current: safeCurrentPage + 1,
                                                total: catalogPages.length,
                                            },
                                        )}
                                    </span>
                                </div>
                            </nav>
                        )}
                    </>
                )}
            </div>

            {(
                <div
                    className={
                        isRequestBasketOpen
                            ? "shop-request-basket shop-request-basket--open shop-receipt"
                            : "shop-request-basket shop-request-basket--compact"
                    }
                    ref={requestBasketRef}
                >
                    {isRequestBasketOpen ? (
                        <>
                            <div className="shop-receipt__card">
                            <div className="shop-request-basket__summary shop-receipt__head">
                                <span className="shop-receipt__title">
                                    ~ {t.catalog.basket.receiptTitle} ~
                                </span>

                                <span className="shop-receipt__shop">
                                    {t.catalog.basket.receiptShop}
                                </span>
                            </div>

                            <button
                                className="shop-request-basket__close"
                                type="button"
                                aria-label={t.catalog.basket.minimizeAria}
                                onClick={() => setIsRequestBasketOpen(false)}
                            >
                                ×
                            </button>

                            {requestTotalCount === 0 ? (
                                <div
                                    className="shop-receipt__empty"
                                    role="status"
                                >
                                    <strong>
                                        {t.catalog.basket.emptyTitle}
                                    </strong>
                                    <p>{t.catalog.basket.emptyCopy}</p>
                                </div>
                            ) : (
                                <>
                            <div className="shop-request-basket__details">
                            <div className="shop-request-basket__mode">
                                <span>{t.catalog.requestType.label}</span>

                                <div>
                                    <button
                                        className={
                                            requestMode === "purchase"
                                                ? "shop-request-mode__button shop-request-mode__button--active"
                                                : "shop-request-mode__button"
                                        }
                                        type="button"
                                        onClick={() =>
                                            changeRequestMode("purchase")
                                        }
                                    >
                                        {t.catalog.basket.wantPurchase}
                                    </button>

                                    <button
                                        className={
                                            requestMode === "trade"
                                                ? "shop-request-mode__button shop-request-mode__button--active"
                                                : "shop-request-mode__button"
                                        }
                                        type="button"
                                        onClick={() =>
                                            changeRequestMode("trade")
                                        }
                                    >
                                        {t.catalog.basket.wantTrade}
                                    </button>
                                </div>
                            </div>

                            <div className="shop-request-basket__items">
                                {requestItems.map(({ item, quantity }) => {
                                    const inventory = getInventory(item);
                                    const isService =
                                        item.listingMode === "service";
                                    const isUnavailableForMode =
                                        !canAddToRequest(item);

                                    return (
                                        <div
                                            className={
                                                isUnavailableForMode
                                                    ? "shop-request-basket__item shop-receipt__item shop-receipt__item--unavailable"
                                                    : "shop-request-basket__item shop-receipt__item"
                                            }
                                            key={item.id}
                                        >
                                            <Image
                                                src={item.image}
                                                alt=""
                                                width={104}
                                                height={136}
                                                sizes="42px"
                                                className="shop-receipt__thumb"
                                            />

                                            <div className="shop-receipt__item-texts">
                                                <div className="shop-receipt__name-row">
                                                    <strong>{item.name}</strong>

                                                    <span
                                                        className="shop-receipt__leader"
                                                        aria-hidden="true"
                                                    />
                                                </div>

                                                <span className="shop-receipt__subtitle">
                                                    {isService
                                                        ? item.generationOrSeries
                                                        : [
                                                              item.rarity,
                                                              item.generationOrSeries,
                                                          ]
                                                              .filter(Boolean)
                                                              .join(" · ")}
                                                </span>

                                                {isUnavailableForMode && (
                                                    <span className="shop-receipt__not-available">
                                                        {requestMode ===
                                                        "trade"
                                                            ? t.catalog.basket
                                                                  .notAvailableTrade
                                                            : t.catalog.basket
                                                                  .notAvailablePurchase}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="shop-request-basket__item-actions shop-receipt__actions">
                                                <span className="shop-receipt__line-price">
                                                    {isService
                                                        ? t.catalog.basket
                                                              .serviceRequest
                                                        : item.priceCop !==
                                                            undefined
                                                          ? formatCop(
                                                                item.priceCop *
                                                                    quantity,
                                                                locale,
                                                            )
                                                          : getPriceLabel(
                                                                item,
                                                                t,
                                                                locale,
                                                            )}
                                                </span>
                                                {!isService && (
                                                    <div className="shop-quantity-control">
                                                        <button
                                                            type="button"
                                                            aria-label={fillShopText(t.catalog.basket.removeOneAria, { name: item.name })}
                                                            onClick={() =>
                                                                changeRequestQuantity(
                                                                    item,
                                                                    quantity - 1,
                                                                )
                                                            }
                                                        >
                                                            −
                                                        </button>

                                                        <span>{quantity}</span>

                                                        <button
                                                            type="button"
                                                            aria-label={fillShopText(t.catalog.basket.addOneAria, { name: item.name })}
                                                            onClick={() =>
                                                                changeRequestQuantity(
                                                                    item,
                                                                    quantity + 1,
                                                                )
                                                            }
                                                            disabled={
                                                                quantity >=
                                                                inventory.available
                                                            }
                                                        >
                                                            +
                                                        </button>
                                                    </div>
                                                )}

                                                {isService && (
                                                    <button
                                                        className="shop-receipt__remove"
                                                        type="button"
                                                        aria-label={fillShopText(
                                                            t.catalog.basket
                                                                .removeItemAria,
                                                            { name: item.name },
                                                        )}
                                                        onClick={() =>
                                                            removeFromRequest(item.id)
                                                        }
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {requestMode === "purchase" && requestSubtotal > 0 && (
                                <div className="shop-receipt__totals">
                                    <p className="shop-receipt__total-row">
                                        <span>
                                            {
                                                t.catalog.basket
                                                    .subtotalLabel
                                            }
                                        </span>
                                        <span
                                            className="shop-receipt__leader"
                                            aria-hidden="true"
                                        />
                                        <strong>
                                            {formatCop(
                                                requestSubtotal,
                                                locale,
                                            )}{" "}
                                            COP
                                        </strong>
                                    </p>

                                    <p className="shop-receipt__total-row shop-receipt__total-row--muted">
                                        <span>
                                            {t.catalog.basket.shippingLabel}
                                        </span>
                                        <span
                                            className="shop-receipt__leader"
                                            aria-hidden="true"
                                        />
                                        <span>
                                            {t.catalog.basket.shippingTbd}
                                        </span>
                                    </p>
                                </div>
                            )}

                            <p className="shop-request-basket__note">
                                {t.catalog.basket.note}
                            </p>

                            <div className="shop-receipt__cutline" aria-hidden="true">
                                <span className="shop-receipt__stamp">
                                    {t.catalog.basket.receiptStamp}
                                </span>
                                <span className="shop-receipt__scissors">✂</span>
                            </div>

                            <div className="shop-request-basket__footer">
                                {requestWhatsAppUrl && (
                                    <a
                                        className="archive-action-link shop-receipt__send"
                                        href={requestWhatsAppUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {t.catalog.basket.sendOrder}
                                        <span aria-hidden="true">↗</span>
                                    </a>
                                )}

                                <button
                                    className="shop-request-basket__clear shop-receipt__clear"
                                    type="button"
                                    onClick={clearRequestBasket}
                                >
                                    {t.catalog.basket.clearOrder}
                                </button>
                            </div>
                        </div>
                                </>
                            )}
                        </div>

                        <button
                            className="shop-request-basket__cart-trigger"
                            type="button"
                            onClick={() => setIsRequestBasketOpen(false)}
                            aria-label={t.catalog.basket.minimizeAria}
                        >
                            <svg
                                className="shop-request-basket__cart-icon"
                                viewBox="0 0 455 455"
                                fill="currentColor"
                                aria-hidden="true"
                                focusable="false"
                            >
                                <path d="M340.57,254.053c-54.826,0-99.429,44.604-99.429,99.43s44.604,99.43,99.429,99.43S440,408.308,440,353.482S395.396,254.053,340.57,254.053z M402.07,368.482h-123v-30h123V368.482z" />
                                <path d="M387.657,122.734L261.909,2.088l-20.77,21.648l103.185,98.999H110.273L211.99,23.657l-20.933-21.49L67.277,122.734H0v30h33.296l28.572,183.831c2.656,17.091,18.981,31.074,36.276,31.074h113.775c-0.508-4.651-0.777-9.372-0.777-14.156c0-71.368,58.062-129.43,129.429-129.43c24.222,0,46.906,6.694,66.313,18.321l14.693-89.639H455v-30H387.657z" />
                            </svg>

                            <span
                                className="shop-request-basket__cart-count"
                                aria-hidden="true"
                            >
                                {requestTotalCount}
                            </span>
                        </button>
                        </>
                    ) : (
                        <button
                            className="shop-request-basket__cart-trigger"
                            type="button"
                            onClick={() => setIsRequestBasketOpen(true)}
                            aria-label={
                                requestTotalCount === 0
                                    ? t.catalog.basket.openAriaEmpty
                                    : requestTotalCount === 1
                                      ? fillShopText(t.catalog.basket.openAriaOne, { n: requestTotalCount })
                                      : fillShopText(t.catalog.basket.openAriaMany, { n: requestTotalCount })
                            }
                        >
                            <svg
                                className="shop-request-basket__cart-icon"
                                viewBox="0 0 455 455"
                                fill="currentColor"
                                aria-hidden="true"
                                focusable="false"
                            >
                                <path d="M340.57,254.053c-54.826,0-99.429,44.604-99.429,99.43s44.604,99.43,99.429,99.43S440,408.308,440,353.482S395.396,254.053,340.57,254.053z M402.07,368.482h-46.5v46.5h-30v-46.5h-46.5v-30h46.5v-46.5h30v46.5h46.5V368.482z" />
                                <path d="M387.657,122.734L261.909,2.088l-20.77,21.648l103.185,98.999H110.273L211.99,23.657l-20.933-21.49L67.277,122.734H0v30h33.296l28.572,183.831c2.656,17.091,18.981,31.074,36.276,31.074h113.775c-0.508-4.651-0.777-9.372-0.777-14.156c0-71.368,58.062-129.43,129.429-129.43c24.222,0,46.906,6.694,66.313,18.321l14.693-89.639H455v-30H387.657z" />
                            </svg>

                            <span
                                className="shop-request-basket__cart-count"
                                aria-hidden="true"
                            >
                                {requestTotalCount}
                            </span>
                        </button>
                    )}
                </div>
            )}

            {selectedItem && selectedItemInventory && (
                <div
                    className="shop-modal-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeDetails();
                        }
                    }}
                >
                    <section
                        className="shop-modal"
                        aria-labelledby="shop-modal-title"
                        aria-modal="true"
                        role="dialog"
                    >
                        <div className="shop-modal__titlebar">
                            <span>
                                {selectedItem.cardReference ?? selectedItem.id}
                            </span>

                            <button
                                ref={closeButtonRef}
                                className="shop-modal__close"
                                type="button"
                                aria-label={t.catalog.modal.closeAria}
                                onClick={closeDetails}
                            >
                                ×
                            </button>
                        </div>

                        <div className="shop-modal__body">
                            <div
                                className={
                                    selectedItem.imageOrientation === "landscape"
                                        ? "shop-modal__media shop-modal__media--landscape"
                                        : "shop-modal__media"
                                }
                            >
                                {selectedItem.backImage ? (
                                    <button
                                        className={
                                            selectedItem.imageOrientation === "landscape"
                                                ? "shop-card-flip shop-card-flip--landscape"
                                                : "shop-card-flip"
                                        }
                                        type="button"
                                        aria-label={
                                            isShowingBack
                                                ? fillShopText(t.catalog.card.showFrontAria, { name: selectedItem.name })
                                                : fillShopText(t.catalog.card.showReverseAria, { name: selectedItem.name })
                                        }
                                        onClick={toggleCardSide}
                                        onPointerMove={
                                            selectedIsToploaderCard
                                                ? moveToploaderGloss
                                                : undefined
                                        }
                                        onPointerLeave={
                                            selectedIsToploaderCard
                                                ? resetToploaderGloss
                                                : undefined
                                        }
                                    >
                                        <span
                                            className={
                                                [
                                                    "shop-card-flip__inner",
                                                    isShowingBack ? "shop-card-flip__inner--back" : "",
                                                    selectedItem.imageOrientation === "landscape"
                                                        ? "shop-card-flip__inner--landscape"
                                                        : "",
                                                    selectedIsToploaderCard
                                                        ? "shop-card-flip__inner--toploader"
                                                        : "",
                                                    !selectedIsToploaderCard
                                                        ? "shop-card-flip__inner--labeled"
                                                        : "",
                                                ]
                                                    .filter(Boolean)
                                                    .join(" ")
                                            }
                                        >
                                            <span
                                                className={
                                                    selectedIsToploaderCard
                                                        ? "shop-card-flip__face shop-card-flip__face--front shop-card-flip__face--toploader-front"
                                                        : "shop-card-flip__face shop-card-flip__face--front shop-card-flip__face--labeled"
                                                }
                                            >
                                                        <ToploaderLabel
                                                            item={selectedItem}
                                                        />

                                                        <span
                                                            className="shop-flip-badge"
                                                            aria-hidden="true"
                                                        >
                                                            <svg
                                                                    viewBox="0 0 24 24"
                                                                    fill="none"
                                                                    stroke="currentColor"
                                                                    strokeWidth="2.2"
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    aria-hidden="true"
                                                                    focusable="false"
                                                                >
                                                                    <path d="M23 4v6h-6" />
                                                                    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                                                                </svg>
                                                        </span>

                                                        <span className="shop-toploader-media">
                                                            <Image
                                                                src={selectedItem.image}
                                                                alt={selectedItem.alt}
                                                                width={
                                                                    selectedItem.imageOrientation === "landscape" ? 1063 : 768
                                                                }
                                                                height={
                                                                    selectedItem.imageOrientation === "landscape" ? 768 : 1063
                                                                }
                                                                className={
                                                                    selectedItem.imageOrientation === "landscape"
                                                                        ? "shop-toploader-image shop-toploader-image--contain"
                                                                        : "shop-toploader-image"
                                                                }
                                                                priority
                                                            />
                                                        </span>

                                            </span>

                                            <span
                                                className={
                                                    selectedIsToploaderCard
                                                        ? "shop-card-flip__face shop-card-flip__face--back shop-card-flip__face--toploader-back"
                                                        : "shop-card-flip__face shop-card-flip__face--back shop-card-flip__face--labeled"
                                                }
                                            >
                                                        <ToploaderLabel
                                                            item={selectedItem}
                                                        />

                                                        <span className="shop-toploader-media">
                                                            <Image
                                                                src={selectedItem.backImage}
                                                            alt={
                                                                selectedItem.backAlt ??
                                                                fillShopText(t.catalog.card.reverseOf, { name: selectedItem.name })
                                                            }
                                                            width={
                                                                selectedItem.imageOrientation === "landscape" ? 1063 : 768
                                                            }
                                                            height={
                                                                selectedItem.imageOrientation === "landscape" ? 768 : 1063
                                                            }
                                                            className={
                                                                selectedItem.imageOrientation === "landscape"
                                                                    ? "shop-toploader-image shop-toploader-image--contain"
                                                                    : "shop-toploader-image"
                                                            }
                                                            priority
                                                        />
                                                    </span>

                                            </span>
                                        </span>

                                        <span
                                            className="shop-card-flip__hint"
                                            aria-hidden="true"
                                        >
                                            {t.catalog.card.flipHint}
                                        </span>
                                    </button>
                                ) : (
                                    <div
                                        className={
                                            selectedIsToploaderCard
                                                ? `shop-modal__image-wrap shop-modal__image-wrap--toploader${selectedItem.imageOrientation === "landscape" ? " shop-modal__image-wrap--landscape" : ""}`
                                                : selectedItem.imageOrientation === "landscape"
                                                  ? "shop-modal__image-wrap shop-modal__image-wrap--labeled shop-modal__image-wrap--landscape"
                                                  : "shop-modal__image-wrap shop-modal__image-wrap--labeled"
                                        }
                                        onPointerMove={
                                            selectedIsToploaderCard
                                                ? moveToploaderGloss
                                                : undefined
                                        }
                                        onPointerLeave={
                                            selectedIsToploaderCard
                                                ? resetToploaderGloss
                                                : undefined
                                        }
                                    >
                                        <ToploaderLabel item={selectedItem} />

                                        <span className="shop-toploader-media">
                                            <Image
                                                src={selectedItem.image}
                                                alt={selectedItem.alt}
                                                width={
                                                    selectedItem.imageOrientation === "landscape"
                                                        ? 608
                                                        : 768
                                                }
                                                height={
                                                    selectedItem.imageOrientation === "landscape"
                                                        ? 434
                                                        : 1063
                                                }
                                                className={
                                                    selectedItem.imageOrientation === "landscape"
                                                        ? "shop-toploader-image shop-toploader-image--contain"
                                                        : "shop-toploader-image"
                                                }
                                                priority
                                            />
                                        </span>
                                    </div>
                                )}
                            </div>

                            <div className="shop-modal__details">
                                <p className="shop-card__category">
                                    {t.catalog.archiveLabels[selectedItem.category]}
                                </p>

                                <h2 id="shop-modal-title">{selectedItem.name}</h2>

                                <p className="shop-modal__series">
                                    {selectedItem.generationOrSeries}
                                </p>

                                <p className="shop-modal__description">
                                    {selectedItem.description}
                                </p>

                                {selectedItem.imageNote && (
                                    <p className="shop-modal__image-note">
                                        {selectedItem.imageNote}
                                    </p>
                                )}

                                <dl className="shop-modal__meta">
                                    {selectedItem.rarity && (
                                        <div>
                                            <dt>{t.catalog.modal.rarity}</dt>
                                            <dd>{selectedItem.rarity}</dd>
                                        </div>
                                    )}

                                    {selectedItem.cardReference && (
                                        <div>
                                            <dt>{t.catalog.modal.reference}</dt>
                                            <dd>{selectedItem.cardReference}</dd>
                                        </div>
                                    )}

                                    <div>
                                        <dt>{t.catalog.modal.condition}</dt>
                                        <dd>{selectedItem.condition}</dd>
                                    </div>

                                    {selectedItem.included && (
                                        <div>
                                            <dt>{t.catalog.modal.included}</dt>
                                            <dd>{selectedItem.included}</dd>
                                        </div>
                                    )}

                                    <div>
                                        <dt>{t.catalog.modal.listingType}</dt>
                                        <dd>
                                            {
                                                t.catalog.listingModes[
                                                selectedItem.listingMode
                                                ]
                                            }
                                        </dd>
                                    </div>
                                </dl>

                                {selectedItem.listingMode !== "service" && (
                                    <dl className="shop-stock-summary">
                                        <div>
                                            <dt>{t.catalog.modal.inStock}</dt>
                                            <dd>{selectedItemInventory.available}</dd>
                                        </div>

                                        <div>
                                            <dt>{t.catalog.modal.reserved}</dt>
                                            <dd>{selectedItemInventory.reserved}</dd>
                                        </div>

                                        <div>
                                            <dt>
                                                {selectedItem.listingMode ===
                                                "trade"
                                                    ? t.catalog.modal.traded
                                                    : t.catalog.modal.sold}
                                            </dt>
                                            <dd>{selectedItemInventory.sold}</dd>
                                        </div>
                                    </dl>
                                )}

                                <p className="shop-modal__price">
                                    {getPriceLabel(selectedItem, t, locale)}
                                </p>

                                {view === "available" &&
                                    requestMode === "trade" && (
                                        <p className="shop-modal__price-note">
                                            {t.catalog.modal.referenceValue}
                                        </p>
                                    )}

                                {view === "available" &&
                                    canAddToRequest(selectedItem) && (
                                        <button
                                            className="shop-modal__action shop-modal__request-button"
                                            type="button"
                                            onClick={() => {
                                                addToRequest(selectedItem);
                                                closeDetails();
                                            }}
                                            disabled={
                                                selectedItem.listingMode !==
                                                "service" &&
                                                getRequestedQuantity(
                                                    selectedItem.id,
                                                ) >=
                                                selectedItemInventory.available
                                            }
                                        >
                                            {selectedItem.listingMode === "service"
                                                ? t.catalog.card.addServiceRequest
                                                : t.catalog.card.addToRequest}
                                        </button>
                                    )}

                                {selectedItem.reservationGroupId &&
                                    selectedItemInventory.reserved > 0 && (
                                        <p className="shop-modal__status-note">
                                            {t.catalog.modal.reservationNote}
                                        </p>
                                    )}

                                {selectedItem.saleGroupId &&
                                    selectedItemInventory.sold > 0 && (
                                        <p className="shop-modal__status-note">
                                            {selectedItem.listingMode ===
                                            "trade"
                                                ? t.catalog.modal.tradeNote
                                                : t.catalog.modal.saleNote}
                                        </p>
                                    )}

                                {selectedItem.soldAt &&
                                    selectedItemInventory.sold > 0 && (
                                        <p className="shop-modal__status-note">
                                            {fillShopText(
                                                selectedItem.listingMode ===
                                                    "trade"
                                                    ? t.catalog.modal.tradedOn
                                                    : t.catalog.modal.soldOn,
                                                {
                                                date: new Intl.DateTimeFormat(
                                                    locale === "es" ? "es-CO" : "en-US",
                                                    { dateStyle: "medium" },
                                                ).format(
                                                    new Date(
                                                        `${selectedItem.soldAt}T12:00:00`,
                                                    ),
                                                ),
                                            })}
                                        </p>
                                    )}

                                {selectedItemInventory.available === 0 &&
                                    selectedItemInventory.reserved > 0 &&
                                    !selectedItem.reservationGroupId && (
                                        <p className="shop-modal__status-note">
                                            {t.catalog.modal.temporarilyReserved}
                                        </p>
                                    )}

                                {selectedItemInventory.sold > 0 &&
                                    activeSaleReference && (
                                        <div className="shop-modal__sold-note">
                                            <strong>{t.catalog.modal.clientReferences}</strong>

                                            <div className="shop-sale-carousel">
                                                <div className="shop-sale-carousel__header">
                                                    <span>{t.catalog.modal.saleReference}</span>
                                                    <span>
                                                        {activeSaleReferenceIndex + 1} /{" "}
                                                        {saleReferences.length}
                                                    </span>
                                                </div>

                                                <Image
                                                    src={activeSaleReference.image}
                                                    alt={activeSaleReference.alt}
                                                    width={640}
                                                    height={640}
                                                    className="shop-sale-carousel__image"
                                                />

                                                <p className="shop-sale-carousel__label">
                                                    {activeSaleReference.label}
                                                </p>

                                                {saleReferences.length > 1 && (
                                                    <div className="shop-sale-carousel__controls">
                                                        <button
                                                            type="button"
                                                            onClick={
                                                                showPreviousSaleReference
                                                            }
                                                            aria-label={t.catalog.modal.previousAria}
                                                        >
                                                            {t.catalog.modal.previous}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={
                                                                showNextSaleReference
                                                            }
                                                            aria-label={t.catalog.modal.nextAria}
                                                        >
                                                            {t.catalog.modal.next}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                            </div>
                        </div>
                    </section>
                </div>
            )}

            {selectedGroup && (
                <div
                    className="shop-modal-backdrop"
                    role="presentation"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closeGroupDetails();
                        }
                    }}
                >
                    <section
                        className="shop-modal shop-group-modal"
                        aria-label={getGroupInfoLabel(selectedGroupKind, t)}
                        aria-modal="true"
                        role="dialog"
                    >
                        <div className="shop-modal__titlebar">
                            <span>
                                {getGroupInfoLabel(selectedGroupKind, t)}
                            </span>

                            <button
                                ref={groupCloseButtonRef}
                                className="shop-modal__close"
                                type="button"
                                aria-label={t.catalog.modal.closeAria}
                                onClick={closeGroupDetails}
                            >
                                ×
                            </button>
                        </div>

                        <div className="shop-group-modal__body">
                            <p className="shop-group-modal__summary">
                                <span>
                                    {selectedGroupKind === "reservation"
                                        ? t.catalog.modal.reservationNote
                                        : selectedGroupKind === "trade"
                                          ? t.catalog.modal.tradeNote
                                          : t.catalog.modal.saleNote}
                                </span>
                                <span>
                                    {selectedGroup.items.length}{" "}
                                    {selectedGroup.items.length === 1
                                        ? t.catalog.group.listingOne
                                        : t.catalog.group.listingMany}
                                </span>
                                {(() => {
                                    const groupDate = selectedGroup.items.find(
                                        (item) => item.soldAt,
                                    )?.soldAt;

                                    return groupDate ? (
                                        <span>
                                            {fillShopText(
                                                selectedGroupKind === "trade"
                                                    ? t.catalog.modal.tradedOn
                                                    : t.catalog.modal.soldOn,
                                                {
                                                    date: new Intl.DateTimeFormat(
                                                        locale === "es"
                                                            ? "es-CO"
                                                            : "en-US",
                                                        { dateStyle: "medium" },
                                                    ).format(
                                                        new Date(
                                                            `${groupDate}T12:00:00`,
                                                        ),
                                                    ),
                                                },
                                            )}
                                        </span>
                                    ) : null;
                                })()}
                                {(() => {
                                    const groupTotal = selectedGroup.items.reduce(
                                        (sum, item) => sum + (item.priceCop ?? 0),
                                        0,
                                    );

                                    return groupTotal > 0 ? (
                                        <span>
                                            {t.catalog.modal.groupTotal}:{" "}
                                            {formatCop(groupTotal, locale)} COP
                                        </span>
                                    ) : null;
                                })()}
                            </p>

                            <h3 className="shop-group-modal__heading">
                                {t.catalog.modal.groupItems}
                            </h3>

                            <ul className="shop-group-modal__list">
                                {selectedGroup.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="shop-group-modal__item"
                                    >
                                        <span className="shop-group-modal__thumb">
                                            <Image
                                                src={item.image}
                                                alt={item.alt}
                                                width={180}
                                                height={240}
                                                className="shop-group-modal__thumb-image"
                                            />
                                        </span>

                                        <div className="shop-group-modal__item-body">
                                            <h4>{item.name}</h4>

                                            <p className="shop-group-modal__meta">
                                                {[
                                                    item.cardReference ?? item.id,
                                                    item.rarity,
                                                    item.generationOrSeries,
                                                ]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </p>

                                            <p className="shop-group-modal__price">
                                                {getPriceLabel(item, t, locale)}
                                            </p>

                                            <p>{item.description}</p>

                                            {item.condition && (
                                                <p className="shop-group-modal__meta">
                                                    {t.catalog.modal.condition}:{" "}
                                                    {item.condition}
                                                </p>
                                            )}

                                            {item.included && (
                                                <>
                                                    <p className="shop-group-modal__included-label">
                                                        {t.catalog.modal.included}
                                                    </p>
                                                    <p>{item.included}</p>
                                                </>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}