"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { shopBases } from "@/data/shop-items";
import type {
    ShopCategory,
    ShopInventory,
    ShopItem,
} from "@/data/shop-items";
import type { ShopReview } from "@/data/shop-reviews";
import type { ReviewAccountMeta } from "@/lib/shop-admin";

type ShopAdminProps = {
    initialProducts: ShopItem[];
    initialReviews?: ShopReview[];
    initialAccounts?: ReviewAccountMeta[];
};

type Status = {
    kind: "ok" | "error";
    text: string;
};

type UploadTarget = "image" | "backImage";

const CATEGORIES: { value: ShopCategory; label: string }[] = [
    { value: "card", label: "Tarjeta" },
    { value: "pony", label: "Pony (brushable)" },
    { value: "handmade", label: "Hecho a mano" },
    { value: "clothing", label: "Ropa" },
    { value: "service", label: "Servicio" },
];

const FULFILLMENT_OPTIONS = [
    { value: "shipping", label: "Envío" },
    { value: "pickup", label: "Recogida" },
    { value: "service", label: "Servicio (sin envío)" },
] as const;

const LISTING_MODE_OPTIONS = [
    { value: "sale", label: "Venta" },
    { value: "trade", label: "Intercambio" },
    { value: "sale-or-trade", label: "Venta o intercambio" },
    { value: "service", label: "Servicio / cotización" },
] as const;

const IMAGE_FOLDERS = [
    { value: "cards/rainbow-4", label: "Tarjetas · Rainbow 4" },
    { value: "cards/moon-5", label: "Tarjetas · Moon 5" },
    { value: "cards/moon-6", label: "Tarjetas · Moon 6" },
    { value: "cards/moon-7", label: "Tarjetas · Moon 7" },
    { value: "cards/moon-8", label: "Tarjetas · Moon 8" },
    { value: "cards/moon-9", label: "Tarjetas · Moon 9" },
    { value: "cards/moon-11", label: "Tarjetas · Moon 11" },
    { value: "cards/adventure-1", label: "Tarjetas · Adventure Trip 1" },
    { value: "cards/starter-pack", label: "Tarjetas · Pack misterioso" },
    { value: "ponies", label: "Ponies" },
    { value: "clothing", label: "Ropa hecha a mano" },
    { value: "references", label: "Referencias" },
    { value: "services", label: "Servicios" },
    { value: "uploads", label: "Subidas generales" },
];

const OPTIONAL_STRING_KEYS = [
    "priceLabel",
    "included",
    "rarity",
    "cardReference",
    "backImage",
    "backAlt",
    "imageNote",
    "imageOrientation",
    "reservationGroupId",
    "saleGroupId",
    "tradeGroupId",
] as const;

function folderForCategory(category: ShopCategory): string {
    if (category === "pony") {
        return "ponies";
    }

    if (category === "service") {
        return "services";
    }

    return "cards/rainbow-4";
}

function newDraft(category: ShopCategory): ShopItem {
    const skeleton: ShopItem = {
        id: "",
        category,
        name: "",
        description: "",
        generationOrSeries: "",
        condition: "",
        image: "",
        alt: "",
        tags: [],
        fulfillment: category === "service" ? "service" : "shipping",
        listingMode: category === "service" ? "service" : "sale",
        inventory:
            category === "service"
                ? undefined
                : { available: 1, reserved: 0, sold: 0 },
    };

    const base =
        category === "pony"
            ? shopBases.pony
            : category === "service"
              ? shopBases.service
              : shopBases.card;

    return {
        ...skeleton,
        ...base,
        category,
        tags: [...base.tags],
    };
}

/** Applies the free-text tag editor and drops empty optional strings. */
function finalizeDraft(draft: ShopItem, tagsText: string): ShopItem {
    const result: ShopItem = {
        ...draft,
        tags: tagsText
            .split("\n")
            .map((tag) => tag.trim())
            .filter(Boolean),
    };

    for (const key of OPTIONAL_STRING_KEYS) {
        if (result[key] === "") {
            delete result[key];
        }
    }

    return result;
}

function parseNumber(value: string): number | undefined {
    if (value.trim() === "") {
        return undefined;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0
        ? Math.floor(parsed)
        : undefined;
}

function numberValue(value: number | undefined): string {
    return value === undefined || Number.isNaN(value) ? "" : String(value);
}

function formatPrice(item: ShopItem): string {
    if (item.priceCop && item.priceCop > 0) {
        return `${item.priceCop.toLocaleString("es-CO")} COP`;
    }

    return item.priceLabel ?? "—";
}

function AdminImage({
    src,
    className,
}: {
    src: string;
    className?: string;
}) {
    if (!src) {
        return null;
    }

    // Arbitrary catalog paths (and unfinished drafts) — a plain <img> is the
    // only element that tolerates any string without throwing.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={className} />;
}

function Field({
    label,
    hint,
    wide,
    children,
}: {
    label: string;
    hint?: string;
    wide?: boolean;
    children: React.ReactNode;
}) {
    return (
        <label className={`sa-field${wide ? " sa-field--wide" : ""}`}>
            <span className="sa-field__label">{label}</span>
            {children}
            {hint ? <span className="sa-field__hint">{hint}</span> : null}
        </label>
    );
}

type ImageFieldProps = {
    label: string;
    value: string;
    busy: boolean;
    onPathChange: (path: string) => void;
    onUpload: (file: File) => void;
};

function ImageField({
    label,
    value,
    busy,
    onPathChange,
    onUpload,
}: ImageFieldProps) {
    return (
        <div className="sa-field sa-field--wide">
            <span className="sa-field__label">{label}</span>
            <div className="sa-image-row">
                <div className="sa-preview">
                    {value ? (
                        <AdminImage src={value} />
                    ) : (
                        <span className="sa-preview__placeholder">
                            Sin imagen
                        </span>
                    )}
                </div>

                <div className="sa-image-fields">
                    <input
                        className="sa-input"
                        type="text"
                        value={value}
                        placeholder="/images/shop/..."
                        onChange={(event) => onPathChange(event.target.value)}
                    />

                    <div className="sa-upload">
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                            disabled={busy}
                            onChange={(event) => {
                                const file = event.target.files?.[0];

                                if (file) {
                                    onUpload(file);
                                }

                                event.target.value = "";
                            }}
                        />
                        {busy ? (
                            <span className="sa-file-label">Subiendo…</span>
                        ) : (
                            <span className="sa-file-label">
                                O escribe la ruta a mano
                            </span>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ShopAdmin({
    initialProducts,
    initialReviews = [],
    initialAccounts = [],
}: ShopAdminProps) {
    const router = useRouter();
    const [products, setProducts] = useState<ShopItem[]>(initialProducts);
    const [reviews, setReviews] = useState<ShopReview[]>(initialReviews);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [saleDate, setSaleDate] = useState(() =>
        new Date().toISOString().slice(0, 10),
    );
    const [saleTarget, setSaleTarget] = useState("__new__");
    const [reviewName, setReviewName] = useState("");
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewText, setReviewText] = useState("");
    const [reviewItem, setReviewItem] = useState("");
    const [accounts, setAccounts] =
        useState<ReviewAccountMeta[]>(initialAccounts);
    const [accountUsername, setAccountUsername] = useState("");
    const [accountLabel, setAccountLabel] = useState("");
    const [credential, setCredential] = useState<{
        username: string;
        password: string;
    } | null>(null);
    const [adminTab, setAdminTab] = useState<
        "products" | "reviews" | "accounts"
    >("products");
    const [query, setQuery] = useState("");
    const [page, setPage] = useState(1);
    const [linesPerPage, setLinesPerPage] = useState<number | "all">(3);
    const [gridColumns, setGridColumns] = useState(4);
    const panelRef = useRef<HTMLDivElement>(null);
    const [draft, setDraft] = useState<ShopItem | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [tagsText, setTagsText] = useState("");
    const [uploadFolder, setUploadFolder] = useState("cards/rainbow-4");
    const [uploadBusy, setUploadBusy] = useState<UploadTarget | null>(null);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<Status | null>(null);
    const [selectedCategories, setSelectedCategories] = useState<
        ShopCategory[]
    >([]);
    const [filtersOpen, setFiltersOpen] = useState(false);
    const filtersRef = useRef<HTMLDivElement>(null);

    const patch = (changes: Partial<ShopItem>) => {
        setDraft((current) =>
            current ? { ...current, ...changes } : current,
        );
    };

    const patchInventory = (changes: Partial<ShopInventory>) => {
        setDraft((current) => {
            if (!current) {
                return current;
            }

            const base: ShopInventory = current.inventory ?? {
                available: 0,
                reserved: 0,
                sold: 0,
            };

            return { ...current, inventory: { ...base, ...changes } };
        });
    };

    const openNew = () => {
        const category =
            selectedCategories.length === 1
                ? selectedCategories[0]
                : "card";
        const fresh = newDraft(category);
        setDraft(fresh);
        setEditingId(null);
        setTagsText(fresh.tags.join("\n"));
        setUploadFolder(folderForCategory(category));
        setStatus(null);
    };

    const openEdit = (item: ShopItem) => {
        setDraft({
            ...item,
            tags: [...(item.tags ?? [])],
            inventory: item.inventory ? { ...item.inventory } : item.inventory,
        });
        setEditingId(item.id);
        setTagsText((item.tags ?? []).join("\n"));
        setUploadFolder(folderForCategory(item.category));
        setStatus(null);
    };

    const closeDraft = () => {
        setDraft(null);
        setEditingId(null);
    };

    const uploadImage = async (
        target: UploadTarget,
        file: File,
    ): Promise<void> => {
        setUploadBusy(target);
        setStatus(null);

        try {
            const form = new FormData();
            form.append("file", file);
            form.append("folder", uploadFolder);

            const response = await fetch("/api/admin/upload", {
                method: "POST",
                body: form,
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
                path?: string;
            } | null;

            if (!response.ok || !data?.path) {
                setStatus({
                    kind: "error",
                    text: data?.error ?? "No se pudo subir la imagen.",
                });
                return;
            }

            const suggestedAlt =
                target === "image" && draft && !draft.alt.trim()
                    ? file.name
                          .replace(/\.[^.]+$/, "")
                          .replace(/[-_]+/g, " ")
                          .trim()
                    : undefined;

            patch({
                [target]: data.path,
                ...(suggestedAlt ? { alt: suggestedAlt } : {}),
            } as Partial<ShopItem>);
        } catch {
            setStatus({
                kind: "error",
                text: "Error de red al subir la imagen.",
            });
        } finally {
            setUploadBusy(null);
        }
    };

    const persist = async (
        next: ShopItem[],
        successText: string,
    ): Promise<boolean> => {
        setSaving(true);
        setStatus(null);

        try {
            const response = await fetch("/api/admin/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ products: next }),
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
            } | null;

            if (!response.ok) {
                setStatus({
                    kind: "error",
                    text: data?.error ?? "No se pudo guardar.",
                });
                return false;
            }

            setProducts(next);
            setStatus({ kind: "ok", text: successText });
            return true;
        } catch {
            setStatus({
                kind: "error",
                text: "Error de red al guardar.",
            });
            return false;
        } finally {
            setSaving(false);
        }
    };

    const saveDraft = async () => {
        if (!draft) {
            return;
        }

        const finalized = finalizeDraft(draft, tagsText);
        const missing: string[] = [];

        if (!finalized.id.trim()) {
            missing.push("id");
        }
        if (!finalized.name.trim()) {
            missing.push("nombre");
        }
        if (!finalized.image.trim()) {
            missing.push("imagen");
        }
        if (!finalized.alt.trim()) {
            missing.push("texto alternativo (alt)");
        }

        if (missing.length > 0) {
            setStatus({
                kind: "error",
                text: `Completa: ${missing.join(", ")}.`,
            });
            return;
        }

        const duplicated = products.some(
            (item) =>
                (editingId === null || item.id !== editingId) &&
                item.id === finalized.id,
        );

        if (duplicated) {
            setStatus({
                kind: "error",
                text: `Ya existe un producto con el id "${finalized.id}".`,
            });
            return;
        }

        const next =
            editingId === null
                ? [...products, finalized]
                : products.map((item) =>
                      item.id === editingId ? finalized : item,
                  );

        const saved = await persist(
            next,
            editingId === null
                ? `Agregado: ${finalized.name}`
                : `Actualizado: ${finalized.name}`,
        );

        if (saved) {
            closeDraft();
        }
    };

    const removeProduct = async (item: ShopItem) => {
        const confirmed = window.confirm(
            `¿Eliminar "${item.name}" (${item.id})? Esta acción se guarda de inmediato.`,
        );

        if (!confirmed) {
            return;
        }

        const next = products.filter((product) => product.id !== item.id);
        await persist(next, `Eliminado: ${item.name}`);
    };

    const existingSaleGroups = useMemo(() => {
        const groups = new Set<string>();
        for (const item of products) {
            if (item.saleGroupId) {
                groups.add(item.saleGroupId);
            }
        }
        return Array.from(groups).sort();
    }, [products]);

    const toggleSelect = (id: string, checked: boolean) => {
        setSelectedIds((current) =>
            checked
                ? [...new Set([...current, id])]
                : current.filter((itemId) => itemId !== id),
        );
    };

    const markSelectedSold = async () => {
        if (selectedIds.length === 0) {
            return;
        }
        if (!saleDate) {
            setStatus({
                kind: "error",
                text: "Elige la fecha de venta (cuándo quedó vendido).",
            });
            return;
        }

        let groupId: string;

        if (saleTarget === "__new__") {
            const maxNumber = existingSaleGroups.reduce((max, group) => {
                const match = group.match(/(\d+)\s*$/);
                return match ? Math.max(max, Number(match[1])) : max;
            }, 0);
            groupId = `sale-${String(maxNumber + 1).padStart(3, "0")}`;
        } else {
            groupId = saleTarget;
        }

        const selected = products.filter((item) =>
            selectedIds.includes(item.id),
        );

        const confirmed = window.confirm(
            `¿Marcar ${selected.length} producto(s) como vendidos en el grupo ${groupId} con fecha ${saleDate}? Las unidades disponibles pasan a vendidas y se agrupan en la tienda.`,
        );

        if (!confirmed) {
            return;
        }

        const next = products.map((item) => {
            if (!selectedIds.includes(item.id)) {
                return item;
            }

            const inventory = item.inventory ?? {
                available: 0,
                reserved: 0,
                sold: 0,
            };
            const unitsSold = inventory.available;

            return {
                ...item,
                inventory: {
                    available: 0,
                    reserved: inventory.reserved,
                    sold: inventory.sold + unitsSold,
                },
                saleGroupId: groupId,
                soldAt: saleDate,
            };
        });

        const saved = await persist(
            next,
            `Venta ${groupId} registrada: ${selected.length} producto(s) · ${saleDate}`,
        );

        if (saved) {
            setSelectedIds([]);
        }
    };

    const persistReviews = async (
        next: ShopReview[],
        successText: string,
    ): Promise<boolean> => {
        setSaving(true);
        setStatus(null);

        try {
            const response = await fetch("/api/admin/reviews", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ reviews: next }),
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
            } | null;

            if (!response.ok) {
                setStatus({
                    kind: "error",
                    text: data?.error ?? "No se pudo guardar la reseña.",
                });
                return false;
            }

            setReviews(next);
            setStatus({ kind: "ok", text: successText });
            return true;
        } catch {
            setStatus({
                kind: "error",
                text: "Error de red al guardar la reseña.",
            });
            return false;
        } finally {
            setSaving(false);
        }
    };

    const addReview = async () => {
        const name = reviewName.trim();
        const text = reviewText.trim();

        if (!name || !text) {
            setStatus({
                kind: "error",
                text: "La reseña necesita nombre y texto.",
            });
            return;
        }

        // reviewItem holds the linked product id chosen in the select.
        const linkedProduct = products.find(
            (product) => product.id === reviewItem,
        );
        const review: ShopReview = {
            id: `rev-${Date.now().toString(36)}`,
            name,
            rating: reviewRating,
            text,
            date: new Date().toISOString().slice(0, 10),
            ...(linkedProduct
                ? {
                      itemId: linkedProduct.id,
                      itemLabel: `${linkedProduct.cardReference ?? linkedProduct.id} · ${linkedProduct.name}`,
                  }
                : {}),
        };

        const saved = await persistReviews(
            [review, ...reviews],
            `Reseña agregada: ${name}`,
        );

        if (saved) {
            setReviewName("");
            setReviewText("");
            setReviewItem("");
            setReviewRating(5);
        }
    };

    const removeReview = async (review: ShopReview) => {
        const confirmed = window.confirm(
            `¿Eliminar la reseña de "${review.name}"?`,
        );

        if (!confirmed) {
            return;
        }

        await persistReviews(
            reviews.filter((item) => item.id !== review.id),
            `Reseña eliminada: ${review.name}`,
        );
    };

    const createReviewAccount = async () => {
        setSaving(true);
        setStatus(null);
        setCredential(null);

        try {
            const response = await fetch("/api/admin/review-accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "create",
                    username: accountUsername.trim() || undefined,
                    purchaseLabel: accountLabel.trim() || undefined,
                }),
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
                credential?: { username: string; password: string };
                accounts?: ReviewAccountMeta[];
            } | null;

            if (!response.ok || !data?.credential) {
                setStatus({
                    kind: "error",
                    text: data?.error ?? "No se pudo crear el acceso.",
                });
                return;
            }

            setCredential(data.credential);
            if (data.accounts) {
                setAccounts(data.accounts);
            }
            setAccountUsername("");
            setAccountLabel("");
            setStatus({
                kind: "ok",
                text: `Acceso creado: ${data.credential.username} (copia la contraseña y entrégasela al cliente)`,
            });
        } catch {
            setStatus({
                kind: "error",
                text: "Error de red al crear el acceso.",
            });
        } finally {
            setSaving(false);
        }
    };

    const removeReviewAccount = async (account: ReviewAccountMeta) => {
        const confirmed = window.confirm(
            `¿Eliminar el acceso de "${account.username}"? Ya no podrá dejar reseñas.`,
        );

        if (!confirmed) {
            return;
        }

        setSaving(true);
        setStatus(null);

        try {
            const response = await fetch("/api/admin/review-accounts", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    action: "delete",
                    username: account.username,
                }),
            });
            const data = (await response.json().catch(() => null)) as {
                error?: string;
                accounts?: ReviewAccountMeta[];
            } | null;

            if (!response.ok) {
                setStatus({
                    kind: "error",
                    text: data?.error ?? "No se pudo eliminar el acceso.",
                });
                return;
            }

            if (data?.accounts) {
                setAccounts(data.accounts);
            }
            setStatus({
                kind: "ok",
                text: `Acceso eliminado: ${account.username}`,
            });
        } catch {
            setStatus({
                kind: "error",
                text: "Error de red al eliminar el acceso.",
            });
        } finally {
            setSaving(false);
        }
    };

    const logout = async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        router.refresh();
    };

    const counts = new Map<string, number>();

    // Close the category dropdown on outside click / Escape.
    useEffect(() => {
        if (!filtersOpen) {
            return;
        }

        function onPointerDown(event: PointerEvent) {
            if (
                filtersRef.current &&
                !filtersRef.current.contains(event.target as Node)
            ) {
                setFiltersOpen(false);
            }
        }

        function onKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setFiltersOpen(false);
            }
        }

        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);

        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [filtersOpen]);

    function toggleCategory(category: ShopCategory) {
        setSelectedCategories((current) =>
            current.includes(category)
                ? current.filter((value) => value !== category)
                : [...current, category],
        );
        setPage(1);
    }

    const filtersButtonLabel =
        selectedCategories.length === 0
            ? "Todas"
            : selectedCategories.length === 1
              ? (CATEGORIES.find(
                    (category) =>
                        category.value === selectedCategories[0],
                )?.label ?? selectedCategories[0])
              : `Categorías (${selectedCategories.length})`;
    for (const item of products) {
        counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }

    const visibleProducts =
        selectedCategories.length === 0
            ? products
            : products.filter((item) =>
                  selectedCategories.includes(item.category),
              );

    const searchedProducts = useMemo(() => {
        const needle = query
            .trim()
            .toLocaleLowerCase()
            .normalize("NFD")
            .replace(/\p{M}/gu, "");

        if (!needle) {
            return visibleProducts;
        }

        return visibleProducts.filter((item) => {
            const haystack = [
                item.id,
                item.name,
                item.cardReference ?? "",
                item.rarity ?? "",
                item.category,
            ]
                .join(" ")
                .toLocaleLowerCase()
                .normalize("NFD")
                .replace(/\p{M}/gu, "");

            return haystack.includes(needle);
        });
    }, [visibleProducts, query]);

    // The grid lays cards out in rows of auto-fill 255px columns; measuring
    // the panel width tells us how many cards fit per line, so "lines per
    // page" can be converted to an exact items-per-page count.
    useEffect(() => {
        const panel = panelRef.current;

        if (!panel || typeof ResizeObserver === "undefined") {
            return;
        }

        const observer = new ResizeObserver(() => {
            const contentWidth = panel.clientWidth - 34;
            const nextColumns = Math.max(
                1,
                Math.floor((contentWidth + 13.6) / (255 + 13.6)),
            );

            setGridColumns((previous) =>
                previous === nextColumns ? previous : nextColumns,
            );
        });

        observer.observe(panel);

        return () => observer.disconnect();
    }, []);

    const effectivePageSize =
        linesPerPage === "all"
            ? Math.max(searchedProducts.length, 1)
            : Math.max(1, linesPerPage * gridColumns);
    const totalPages = Math.max(
        1,
        Math.ceil(searchedProducts.length / effectivePageSize),
    );
    const safePage = Math.min(page, totalPages);
    const pagedProducts = searchedProducts.slice(
        (safePage - 1) * effectivePageSize,
        safePage * effectivePageSize,
    );

    const pageNumbers = useMemo(() => {
        const out: number[] = [];
        const start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
        const end = Math.min(totalPages, start + 4);

        for (let i = start; i <= end; i++) {
            out.push(i);
        }

        return out;
    }, [safePage, totalPages]);

    return (
        <main className="sa-shell">
            <div className="sa-panel" ref={panelRef}>
                <div className="sa-titlebar">
                    <span>SHOP ADMIN / ARCHIVO DE PRODUCTOS</span>
                    <span>LOCAL ONLY</span>
                </div>

                <div className="sa-panel__body">
                <div className="sa-bar__body">
                    <div>
                        <p className="sa-intro__eyebrow">
                            Administración de tienda Navyri
                        </p>

                        <h1 className="sa-title">~ Panel de tienda ~</h1>

                        <p className="sa-note">
                            {selectedCategories.length === 0 && !query.trim()
                                ? `${products.length} producto${products.length === 1 ? "" : "s"}`
                                : `Mostrando ${searchedProducts.length} de ${products.length} productos`}
                            {" · "}
                            los cambios se guardan en shop-products.json
                        </p>
                    </div>

                    <div className="sa-actions">
                        {status ? (
                            <span
                                className={`sa-status sa-status--${status.kind}`}
                                role="status"
                            >
                                {status.text}
                            </span>
                        ) : null}

                        <button
                            className="sa-btn sa-btn--primary"
                            type="button"
                            onClick={openNew}
                            disabled={saving}
                        >
                            ＋ Nuevo producto
                        </button>

                        <button
                            className="sa-btn"
                            type="button"
                            onClick={logout}
                            disabled={saving}
                        >
                            Cerrar sesión
                        </button>
                    </div>
                </div>

                <nav className="sa-filters" aria-label="Secciones del panel">
                    <button
                        className={`sa-filter${adminTab === "products" ? " sa-filter--active" : ""}`}
                        type="button"
                        aria-pressed={adminTab === "products"}
                        onClick={() => { setAdminTab("products"); setPage(1); }}
                    >
                        Productos
                        <span className="sa-filter__count">{products.length}</span>
                    </button>
                    <button
                        className={`sa-filter${adminTab === "reviews" ? " sa-filter--active" : ""}`}
                        type="button"
                        aria-pressed={adminTab === "reviews"}
                        onClick={() => { setAdminTab("reviews"); setPage(1); }}
                    >
                        Reseñas
                        <span className="sa-filter__count">{reviews.length}</span>
                    </button>
                    <button
                        className={`sa-filter${adminTab === "accounts" ? " sa-filter--active" : ""}`}
                        type="button"
                        aria-pressed={adminTab === "accounts"}
                        onClick={() => { setAdminTab("accounts"); setPage(1); }}
                    >
                        Accesos
                        <span className="sa-filter__count">{accounts.length}</span>
                    </button>
                </nav>

                {adminTab === "products" ? (
                    <>

            <div className="sa-toolbar">
                <label className="sa-search">
                    <span className="sa-filters__label">Buscar</span>
                    <input
                        className="sa-input"
                        type="search"
                        value={query}
                        placeholder="Nombre, código, rareza…"
                        onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                    />
                </label>

                <div className="sa-filters-dropdown" ref={filtersRef}>
                    <span className="sa-filters__label">Filtros</span>

                    <button
                        type="button"
                        className="sa-select sa-filters-dropdown__button"
                        aria-haspopup="true"
                        aria-expanded={filtersOpen}
                        onClick={() => setFiltersOpen((open) => !open)}
                    >
                        <span>{filtersButtonLabel}</span>
                        <span
                            aria-hidden="true"
                            className={
                                filtersOpen
                                    ? "sa-filters-dropdown__chevron sa-filters-dropdown__chevron--open"
                                    : "sa-filters-dropdown__chevron"
                            }
                        >
                            ▾
                        </span>
                    </button>

                    {filtersOpen ? (
                        <div
                            className="sa-filters-dropdown__panel"
                            role="group"
                            aria-label="Filtrar por categoría"
                        >
                            <label className="sa-filters-dropdown__option">
                                <input
                                    type="checkbox"
                                    checked={selectedCategories.length === 0}
                                    onChange={() => {
                                        setSelectedCategories([]);
                                        setPage(1);
                                    }}
                                />
                                <span>Todas</span>
                                <span className="sa-filters-dropdown__count">
                                    {products.length}
                                </span>
                            </label>

                            {CATEGORIES.map((category) => {
                                const count =
                                    counts.get(category.value) ?? 0;

                                return (
                                    <label
                                        key={category.value}
                                        className="sa-filters-dropdown__option"
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(
                                                category.value,
                                            )}
                                            onChange={() =>
                                                toggleCategory(category.value)
                                            }
                                        />
                                        <span>{category.label}</span>
                                        <span className="sa-filters-dropdown__count">
                                            {count}
                                        </span>
                                    </label>
                                );
                            })}

                            {selectedCategories.length > 0 ? (
                                <button
                                    type="button"
                                    className="sa-btn sa-btn--small"
                                    onClick={() => {
                                        setSelectedCategories([]);
                                        setPage(1);
                                    }}
                                >
                                    Limpiar
                                </button>
                            ) : null}
                        </div>
                    ) : null}
                </div>

                <label className="sa-pagesize">
                    <span className="sa-filters__label">
                        Líneas por página
                    </span>
                    <select
                        className="sa-select"
                        value={String(linesPerPage)}
                        onChange={(event) => {
                            setLinesPerPage(
                                event.target.value === "all"
                                    ? "all"
                                    : Number(event.target.value),
                            );
                            setPage(1);
                        }}
                    >
                        <option value={1}>1 línea</option>
                        <option value={2}>2 líneas</option>
                        <option value={3}>3 líneas</option>
                        <option value={5}>5 líneas</option>
                        <option value={10}>10 líneas</option>
                        <option value="all">
                            Todas ({products.length})
                        </option>
                    </select>
                </label>
            </div>

            {selectedIds.length > 0 ? (
                <div className="sa-bulkbar" role="region" aria-label="Venta múltiple">
                    <strong>{selectedIds.length} seleccionado(s)</strong>

                    <label>
                        Fecha de venta
                        <input
                            className="sa-input"
                            type="date"
                            value={saleDate}
                            onChange={(event) => setSaleDate(event.target.value)}
                        />
                    </label>

                    <label>
                        Grupo de venta
                        <select
                            className="sa-select"
                            value={saleTarget}
                            onChange={(event) => setSaleTarget(event.target.value)}
                        >
                            <option value="__new__">Nueva venta</option>
                            {existingSaleGroups.map((group) => (
                                <option key={group} value={group}>
                                    Añadir a {group}
                                </option>
                            ))}
                        </select>
                    </label>

                    <button
                        className="sa-btn sa-btn--primary"
                        type="button"
                        disabled={saving}
                        onClick={markSelectedSold}
                    >
                        Marcar como vendidos
                    </button>

                    <button
                        className="sa-btn"
                        type="button"
                        disabled={saving}
                        onClick={() => setSelectedIds([])}
                    >
                        Limpiar selección
                    </button>
                </div>
            ) : null}

            {products.length === 0 ? (
                <p className="sa-empty">
                    Aún no hay productos. Crea el primero con “Nuevo
                    producto”.
                </p>
            ) : searchedProducts.length === 0 ? (
                <p className="sa-empty">
                    {query.trim()
                        ? `Sin resultados para “${query.trim()}”.`
                        : "No hay productos en esta categoría. Crea el primero con “Nuevo producto”."}
                </p>
            ) : (
                <div className="sa-grid">
                    {pagedProducts.map((item) => (
                        <article
                            className={`sa-card${
                                selectedIds.includes(item.id)
                                    ? " sa-card--selected"
                                    : ""
                            }`}
                            key={item.id}
                        >
                            <div className="sa-card__top">
                                <label className="sa-card__select">
                                    <input
                                        type="checkbox"
                                        aria-label={`Seleccionar ${item.name} para venta múltiple`}
                                        checked={selectedIds.includes(item.id)}
                                        disabled={
                                            saving ||
                                            item.listingMode === "service"
                                        }
                                        onChange={(event) =>
                                            toggleSelect(
                                                item.id,
                                                event.target.checked,
                                            )
                                        }
                                    />
                                </label>

                                <div className="sa-card__thumb">
                                    <AdminImage src={item.image} />
                                </div>

                                <div>
                                    <h2 className="sa-card__name">
                                        {item.name}
                                    </h2>
                                    <p className="sa-card__meta">
                                        {item.id} · {formatPrice(item)}
                                    </p>
                                </div>
                            </div>

                            <div className="sa-badges">
                                <span className="sa-badge">
                                    {item.category}
                                </span>
                                <span className="sa-badge">
                                    {item.listingMode}
                                </span>
                                {item.inventory?.available ? (
                                    <span className="sa-badge sa-badge--open">
                                        {item.inventory.available} disp.
                                    </span>
                                ) : null}
                                {item.inventory?.reserved ? (
                                    <span className="sa-badge">
                                        {item.inventory.reserved} res.
                                    </span>
                                ) : null}
                                {item.inventory?.sold ? (
                                    <span className="sa-badge">
                                        {item.inventory.sold} vend.
                                    </span>
                                ) : null}
                                {item.inventory?.sold && item.soldAt ? (
                                    <span className="sa-badge">
                                        {item.soldAt}
                                    </span>
                                ) : null}
                                {item.saleGroupId ? (
                                    <span className="sa-badge">
                                        {item.saleGroupId}
                                    </span>
                                ) : null}
                            </div>

                            <div className="sa-card__actions">
                                <button
                                    className="sa-btn sa-btn--small"
                                    type="button"
                                    onClick={() => openEdit(item)}
                                    disabled={saving}
                                >
                                    Editar
                                </button>
                                <button
                                    className="sa-btn sa-btn--small sa-btn--danger"
                                    type="button"
                                    onClick={() => removeProduct(item)}
                                    disabled={saving}
                                >
                                    Eliminar
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {totalPages > 1 ? (
                <nav className="sa-pagination" aria-label="Páginas de productos">
                    <button
                        className="sa-btn sa-btn--small"
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage(safePage - 1)}
                    >
                        ← Anterior
                    </button>

                    {pageNumbers.map((pageNumber) => (
                        <button
                            key={pageNumber}
                            className={`sa-filter${pageNumber === safePage ? " sa-filter--active" : ""}`}
                            type="button"
                            aria-current={
                                pageNumber === safePage ? "page" : undefined
                            }
                            onClick={() => setPage(pageNumber)}
                        >
                            {pageNumber}
                        </button>
                    ))}

                    <button
                        className="sa-btn sa-btn--small"
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage(safePage + 1)}
                    >
                        Siguiente →
                    </button>

                    <span className="sa-pagination__status">
                        Página {safePage} de {totalPages}
                    </span>
                </nav>
            ) : null}

                    </>
                ) : null}

            {adminTab === "reviews" ? (
            <section className="sa-reviews" aria-label="Reseñas de clientes">
                <div className="sa-titlebar">
                    <span>RESEÑAS / CUSTOMER REVIEWS</span>
                    <span>{reviews.length} en la tienda</span>
                </div>

                <div className="sa-reviews__body">
                    <div className="sa-form">
                        <Field label="Nombre del cliente">
                            <input
                                className="sa-input"
                                type="text"
                                value={reviewName}
                                placeholder="Ej.: Valentina R."
                                onChange={(event) =>
                                    setReviewName(event.target.value)
                                }
                            />
                        </Field>

                        <Field label="Estrellas">
                            <select
                                className="sa-select"
                                value={reviewRating}
                                onChange={(event) =>
                                    setReviewRating(
                                        Number(event.target.value),
                                    )
                                }
                            >
                                {[5, 4, 3, 2, 1].map((stars) => (
                                    <option key={stars} value={stars}>
                                        {"★".repeat(stars)}
                                        {"☆".repeat(5 - stars)} ({stars})
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Compra / intercambio real (opcional)">
                            <select
                                className="sa-select"
                                value={reviewItem}
                                onChange={(event) =>
                                    setReviewItem(event.target.value)
                                }
                            >
                                <option value="">
                                    Sin enlazar a un artículo
                                </option>
                                {products.map((product) => (
                                    <option key={product.id} value={product.id}>
                                        {product.cardReference ??
                                            product.id}{" "}
                                        — {product.name}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Texto de la reseña" wide>
                            <textarea
                                className="sa-textarea"
                                value={reviewText}
                                placeholder="Lo que dijo el cliente…"
                                onChange={(event) =>
                                    setReviewText(event.target.value)
                                }
                            />
                        </Field>
                    </div>

                    <button
                        className="sa-btn sa-btn--primary"
                        type="button"
                        disabled={saving}
                        onClick={addReview}
                    >
                        Añadir reseña
                    </button>

                    {reviews.length === 0 ? (
                        <p className="sa-empty">
                            Aún no hay reseñas. Agrega la primera con el
                            formulario.
                        </p>
                    ) : (
                        <ul className="sa-reviews__list">
                            {reviews.map((review) => (
                                <li
                                    className="sa-reviews__item"
                                    key={review.id}
                                >
                                    <span className="sa-reviews__stars" aria-hidden="true">
                                        {"★".repeat(review.rating)}
                                        {"☆".repeat(5 - review.rating)}
                                    </span>
                                    <strong>{review.name}</strong>
                                    <span>{review.date}</span>
                                    {review.itemLabel ? (
                                        <span>{review.itemLabel}</span>
                                    ) : null}
                                    <p>{review.text}</p>
                                    <button
                                        className="sa-btn sa-btn--small sa-btn--danger"
                                        type="button"
                                        disabled={saving}
                                        onClick={() => removeReview(review)}
                                    >
                                        Eliminar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>

            ) : null}

            {adminTab === "accounts" ? (
            <section className="sa-reviews" aria-label="Accesos de clientes para reseñas">
                <div className="sa-titlebar">
                    <span>ACCESOS / RESEÑAS</span>
                    <span>{accounts.length} activo(s)</span>
                </div>

                <div className="sa-reviews__body">
                    <p className="sa-note" style={{ margin: 0 }}>
                        Genera un usuario y contraseña por compra y entrégaselos
                        al cliente (por WhatsApp). Con eso entra en la tienda y
                        deja su reseña con estrellas: se publica al instante
                        y te llega una copia por correo.
                    </p>

                    <div className="sa-form">
                        <Field
                            label="Usuario (opcional)"
                            hint="Déjalo vacío para usar cliente-001, cliente-002…"
                        >
                            <input
                                className="sa-input"
                                type="text"
                                value={accountUsername}
                                placeholder="cliente-001"
                                onChange={(event) =>
                                    setAccountUsername(event.target.value)
                                }
                            />
                        </Field>

                        <Field label="Compra / artículo (opcional)">
                            <input
                                className="sa-input"
                                type="text"
                                value={accountLabel}
                                placeholder="Ej.: Venta sale-002 · Rarity SCR"
                                onChange={(event) =>
                                    setAccountLabel(event.target.value)
                                }
                            />
                        </Field>
                    </div>

                    <button
                        className="sa-btn sa-btn--primary"
                        type="button"
                        disabled={saving}
                        onClick={createReviewAccount}
                    >
                        Generar acceso
                    </button>

                    {credential ? (
                        <div className="sa-credential" role="status">
                            <strong>Nuevo acceso — cópialo ahora:</strong>
                            <span>Usuario: {credential.username}</span>
                            <span>Contraseña: {credential.password}</span>
                            <button
                                className="sa-btn sa-btn--small"
                                type="button"
                                onClick={() => {
                                    void navigator.clipboard?.writeText(
                                        `Usuario: ${credential.username}\nContraseña: ${credential.password}`,
                                    );
                                }}
                            >
                                Copiar
                            </button>
                        </div>
                    ) : null}

                    {accounts.length === 0 ? (
                        <p className="sa-empty">
                            Todavía no hay accesos generados.
                        </p>
                    ) : (
                        <ul className="sa-reviews__list">
                            {accounts.map((account) => (
                                <li
                                    className="sa-reviews__item"
                                    key={account.username}
                                >
                                    <strong>@{account.username}</strong>
                                    {account.purchaseLabel ? (
                                        <span>{account.purchaseLabel}</span>
                                    ) : null}
                                    <span>
                                        creada {account.createdAt} · reseñas:{" "}
                                        {account.reviewCount}
                                        {account.lastReviewAt
                                            ? ` · última ${account.lastReviewAt}`
                                            : ""}
                                    </span>
                                    <button
                                        className="sa-btn sa-btn--small sa-btn--danger"
                                        type="button"
                                        disabled={saving}
                                        onClick={() =>
                                            removeReviewAccount(account)
                                        }
                                    >
                                        Eliminar
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </section>
            ) : null}
                </div>
            </div>

            {draft ? (
                <div
                    className="sa-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label={
                        editingId === null
                            ? "Nuevo producto"
                            : `Editar ${editingId}`
                    }
                >
                    <div className="sa-modal__panel">
                        <div className="sa-modal__head">
                            <h2 className="sa-title">
                                {editingId === null
                                    ? "Nuevo producto"
                                    : `Editar: ${editingId}`}
                            </h2>

                            <button
                                className="sa-btn sa-btn--small"
                                type="button"
                                onClick={closeDraft}
                                disabled={saving}
                            >
                                Cancelar
                            </button>
                        </div>

                        <div className="sa-modal__body">
                            <div className="sa-form">
                                <fieldset className="sa-fieldset">
                                    <legend className="sa-fieldset__title">
                                        Básico
                                    </legend>

                                    <div className="sa-form">
                                        <Field
                                            label="Id"
                                            hint="Único, ej. NVC-CRD-020"
                                        >
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.id}
                                                onChange={(event) =>
                                                    patch({
                                                        id: event.target.value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Nombre">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.name}
                                                onChange={(event) =>
                                                    patch({
                                                        name: event.target
                                                            .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Categoría">
                                            <select
                                                className="sa-select"
                                                value={draft.category}
                                                onChange={(event) =>
                                                    patch({
                                                        category: event.target
                                                            .value as ShopCategory,
                                                    })
                                                }
                                            >
                                                {CATEGORIES.map(
                                                    (category) => (
                                                        <option
                                                            key={
                                                                category.value
                                                            }
                                                            value={
                                                                category.value
                                                            }
                                                        >
                                                            {category.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </Field>

                                        <Field label="Serie / generación">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={
                                                    draft.generationOrSeries
                                                }
                                                onChange={(event) =>
                                                    patch({
                                                        generationOrSeries:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Estado / condición">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.condition}
                                                onChange={(event) =>
                                                    patch({
                                                        condition:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Precio (COP)">
                                            <input
                                                className="sa-input"
                                                type="number"
                                                min={0}
                                                value={numberValue(
                                                    draft.priceCop,
                                                )}
                                                onChange={(event) =>
                                                    patch({
                                                        priceCop: parseNumber(
                                                            event.target
                                                                .value,
                                                        ),
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Precio (texto alternativo)">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.priceLabel ?? ""}
                                                placeholder="Cotización, a convenir…"
                                                onChange={(event) =>
                                                    patch({
                                                        priceLabel:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Referencia de la tarjeta">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.cardReference ?? ""}
                                                placeholder="CH04-TR-002L3"
                                                onChange={(event) =>
                                                    patch({
                                                        cardReference:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Rareza">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.rarity ?? ""}
                                                placeholder="R, SR, HR, TR…"
                                                onChange={(event) =>
                                                    patch({
                                                        rarity:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Descripción" wide>
                                            <textarea
                                                className="sa-textarea"
                                                value={draft.description}
                                                onChange={(event) =>
                                                    patch({
                                                        description:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field
                                            label="Etiquetas (una por línea)"
                                            wide
                                        >
                                            <textarea
                                                className="sa-textarea sa-textarea--tags"
                                                value={tagsText}
                                                onChange={(event) => {
                                                    const text =
                                                        event.target.value;
                                                    setTagsText(text);
                                                    patch({
                                                        tags: text
                                                            .split("\n")
                                                            .map((tag) =>
                                                                tag.trim(),
                                                            ),
                                                    });
                                                }}
                                            />
                                        </Field>
                                    </div>
                                </fieldset>

                                <fieldset className="sa-fieldset">
                                    <legend className="sa-fieldset__title">
                                        Imágenes
                                    </legend>

                                    <div className="sa-form">
                                        <Field label="Carpeta de subida">
                                            <select
                                                className="sa-select"
                                                value={uploadFolder}
                                                onChange={(event) =>
                                                    setUploadFolder(
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                {IMAGE_FOLDERS.map(
                                                    (folder) => (
                                                        <option
                                                            key={
                                                                folder.value
                                                            }
                                                            value={
                                                                folder.value
                                                            }
                                                        >
                                                            {folder.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </Field>

                                        <ImageField
                                            label="Imagen principal"
                                            value={draft.image}
                                            busy={uploadBusy === "image"}
                                            onPathChange={(path) =>
                                                patch({ image: path })
                                            }
                                            onUpload={(file) =>
                                                uploadImage("image", file)
                                            }
                                        />

                                        <ImageField
                                            label="Imagen trasera (opcional)"
                                            value={draft.backImage ?? ""}
                                            busy={uploadBusy === "backImage"}
                                            onPathChange={(path) =>
                                                patch({ backImage: path })
                                            }
                                            onUpload={(file) =>
                                                uploadImage(
                                                    "backImage",
                                                    file,
                                                )
                                            }
                                        />

                                        <Field
                                            label="Texto alternativo (alt)"
                                            hint="Describe la imagen para buscadores y lectores de pantalla."
                                            wide
                                        >
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.alt}
                                                onChange={(event) =>
                                                    patch({
                                                        alt: event.target
                                                            .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field
                                            label="Texto alt de la imagen trasera"
                                            wide
                                        >
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.backAlt ?? ""}
                                                onChange={(event) =>
                                                    patch({
                                                        backAlt:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Nota sobre la imagen" wide>
                                            <textarea
                                                className="sa-textarea"
                                                value={draft.imageNote ?? ""}
                                                onChange={(event) =>
                                                    patch({
                                                        imageNote:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Orientación">
                                            <select
                                                className="sa-select"
                                                value={
                                                    draft.imageOrientation ??
                                                    ""
                                                }
                                                onChange={(event) =>
                                                    patch({
                                                        imageOrientation:
                                                            (event.target
                                                                .value ||
                                                                undefined) as
                                                                | "portrait"
                                                                | "landscape"
                                                                | undefined,
                                                    })
                                                }
                                            >
                                                <option value="">
                                                    Vertical (retrato)
                                                </option>
                                                <option value="landscape">
                                                    Horizontal (paisaje)
                                                </option>
                                            </select>
                                        </Field>
                                    </div>
                                </fieldset>

                                <fieldset className="sa-fieldset">
                                    <legend className="sa-fieldset__title">
                                        Venta y entrega
                                    </legend>

                                    <div className="sa-form">
                                        <Field label="Entrega">
                                            <select
                                                className="sa-select"
                                                value={draft.fulfillment}
                                                onChange={(event) =>
                                                    patch({
                                                        fulfillment:
                                                            event.target
                                                                .value as ShopItem["fulfillment"],
                                                    })
                                                }
                                            >
                                                {FULFILLMENT_OPTIONS.map(
                                                    (option) => (
                                                        <option
                                                            key={
                                                                option.value
                                                            }
                                                            value={
                                                                option.value
                                                            }
                                                        >
                                                            {option.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </Field>

                                        <Field label="Modo de publicación">
                                            <select
                                                className="sa-select"
                                                value={draft.listingMode}
                                                onChange={(event) =>
                                                    patch({
                                                        listingMode:
                                                            event.target
                                                                .value as ShopItem["listingMode"],
                                                    })
                                                }
                                            >
                                                {LISTING_MODE_OPTIONS.map(
                                                    (option) => (
                                                        <option
                                                            key={
                                                                option.value
                                                            }
                                                            value={
                                                                option.value
                                                            }
                                                        >
                                                            {option.label}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                        </Field>

                                        <Field
                                            label="Incluye"
                                            wide
                                        >
                                            <textarea
                                                className="sa-textarea"
                                                value={draft.included ?? ""}
                                                onChange={(event) =>
                                                    patch({
                                                        included:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Grupo de reservas">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={
                                                    draft.reservationGroupId ??
                                                    ""
                                                }
                                                placeholder="reservation-001"
                                                onChange={(event) =>
                                                    patch({
                                                        reservationGroupId:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Grupo de ventas">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.saleGroupId ?? ""}
                                                placeholder="sale-001"
                                                onChange={(event) =>
                                                    patch({
                                                        saleGroupId:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>

                                        <Field label="Grupo de intercambios">
                                            <input
                                                className="sa-input"
                                                type="text"
                                                value={draft.tradeGroupId ?? ""}
                                                placeholder="trade-moon11-001"
                                                onChange={(event) =>
                                                    patch({
                                                        tradeGroupId:
                                                            event.target
                                                                .value,
                                                    })
                                                }
                                            />
                                        </Field>
                                    </div>
                                </fieldset>

                                {draft.category !== "service" ? (
                                    <fieldset className="sa-fieldset">
                                        <legend className="sa-fieldset__title">
                                            Inventario
                                        </legend>

                                        <div className="sa-form">
                                            <Field
                                                label="Disponibles"
                                                hint="Pestaña “Disponibles” de la tienda."
                                            >
                                                <input
                                                    className="sa-input"
                                                    type="number"
                                                    min={0}
                                                    value={numberValue(
                                                        draft.inventory
                                                            ?.available,
                                                    )}
                                                    onChange={(event) =>
                                                        patchInventory({
                                                            available:
                                                                parseNumber(
                                                                    event
                                                                        .target
                                                                        .value,
                                                                ) ?? 0,
                                                        })
                                                    }
                                                />
                                            </Field>

                                            <Field
                                                label="Reservados"
                                                hint="Aparecen en “Reservados”."
                                            >
                                                <input
                                                    className="sa-input"
                                                    type="number"
                                                    min={0}
                                                    value={numberValue(
                                                        draft.inventory
                                                            ?.reserved,
                                                    )}
                                                    onChange={(event) =>
                                                        patchInventory({
                                                            reserved:
                                                                parseNumber(
                                                                    event
                                                                        .target
                                                                        .value,
                                                                ) ?? 0,
                                                        })
                                                    }
                                                />
                                            </Field>

                                            <Field
                                                label="Vendidos"
                                                hint="Aparecen en “Vendidos” (archivo)."
                                            >
                                                <input
                                                    className="sa-input"
                                                    type="number"
                                                    min={0}
                                                    value={numberValue(
                                                        draft.inventory?.sold,
                                                    )}
                                                    onChange={(event) =>
                                                        patchInventory({
                                                            sold:
                                                                parseNumber(
                                                                    event
                                                                        .target
                                                                        .value,
                                                                ) ?? 0,
                                                        })
                                                    }
                                                />
                                            </Field>
                                            <Field
                                                label="Fecha de venta"
                                                hint="Cuándo quedó vendido; se muestra en la tienda."
                                            >
                                                <input
                                                    className="sa-input"
                                                    type="date"
                                                    value={draft.soldAt ?? ""}
                                                    onChange={(event) =>
                                                        patch({
                                                            soldAt:
                                                                event.target
                                                                    .value ||
                                                                undefined,
                                                        })
                                                    }
                                                />
                                            </Field>
                                        </div>
                                    </fieldset>
                                ) : null}

                                <fieldset className="sa-fieldset">
                                    <legend className="sa-fieldset__title">
                                        Destacado
                                    </legend>

                                    <label className="sa-check">
                                        <input
                                            type="checkbox"
                                            checked={draft.featured ?? false}
                                            onChange={(event) =>
                                                patch({
                                                    featured: event.target
                                                        .checked
                                                        ? true
                                                        : undefined,
                                                })
                                            }
                                        />
                                        Mostrar primero en la tienda (packs)
                                    </label>
                                </fieldset>
                            </div>
                        </div>

                        <div className="sa-modal__foot">
                            <span
                                className={`sa-status${
                                    status
                                        ? ` sa-status--${status.kind}`
                                        : ""
                                }`}
                                role="status"
                            >
                                {status?.text ??
                                    "Los cambios se guardan de inmediato."}
                            </span>

                            <div className="sa-actions">
                                <button
                                    className="sa-btn"
                                    type="button"
                                    onClick={closeDraft}
                                    disabled={saving}
                                >
                                    Cancelar
                                </button>
                                <button
                                    className="sa-btn sa-btn--primary"
                                    type="button"
                                    onClick={saveDraft}
                                    disabled={saving}
                                >
                                    {saving ? "Guardando…" : "Guardar producto"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : null}
        </main>
    );
}
