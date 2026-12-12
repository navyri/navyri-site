import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import type { ShopItem } from "@/data/shop-items";
import type { ShopReview } from "@/data/shop-reviews";

export const SHOP_ADMIN_COOKIE = "navyri_shop_admin";

const SESSION_CONTEXT = "navyri-shop-admin-session";
const PRODUCTS_FILE = path.join(
    process.cwd(),
    "src",
    "data",
    "shop-products.json",
);
const REVIEWS_FILE = path.join(
    process.cwd(),
    "src",
    "data",
    "shop-reviews.json",
);
const ACCOUNTS_FILE = path.join(
    process.cwd(),
    "src",
    "data",
    "shop-accounts.json",
);

function getPassword(): string | null {
    const value = process.env.SHOP_ADMIN_PASSWORD?.trim();
    return value ? value : null;
}

/** The panel only works where SHOP_ADMIN_PASSWORD is defined (local dev). */
export function isAdminEnabled(): boolean {
    return getPassword() !== null;
}

function sessionToken(password: string): string {
    return createHmac("sha256", password)
        .update(SESSION_CONTEXT)
        .digest("hex");
}

function constantTimeEquals(a: string, b: string): boolean {
    const bufferA = Buffer.from(a);
    const bufferB = Buffer.from(b);

    return (
        bufferA.length === bufferB.length &&
        timingSafeEqual(bufferA, bufferB)
    );
}

/** Checks the submitted password without leaking its length through timing. */
export function checkPassword(attempt: string): boolean {
    const password = getPassword();

    if (!password) {
        return false;
    }

    const bufferAttempt = Buffer.from(attempt);
    const bufferPassword = Buffer.from(password);

    return (
        bufferAttempt.length === bufferPassword.length &&
        timingSafeEqual(bufferAttempt, bufferPassword)
    );
}

export function createSessionToken(): string | null {
    const password = getPassword();
    return password ? sessionToken(password) : null;
}

/** Reads and validates the admin session cookie from the current request. */
export async function hasAdminSession(): Promise<boolean> {
    const password = getPassword();

    if (!password) {
        return false;
    }

    const store = await cookies();
    const value = store.get(SHOP_ADMIN_COOKIE)?.value;

    if (!value) {
        return false;
    }

    return constantTimeEquals(value, sessionToken(password));
}

export type ValidationResult =
    | { ok: true; products: ShopItem[] }
    | { ok: false; error: string };

const VALID_CATEGORIES = [
    "pony",
    "card",
    "handmade",
    "clothing",
    "service",
] as const;

const VALID_FULFILLMENT = ["shipping", "pickup", "service"] as const;

const VALID_LISTING_MODE = [
    "sale",
    "trade",
    "sale-or-trade",
    "service",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function optionalString(
    value: unknown,
    field: string,
    id: string,
): string | null {
    if (value === undefined || value === null || value === "") {
        return null;
    }

    if (typeof value !== "string") {
        return `El campo "${field}" de "${id}" debe ser texto.`;
    }

    return null;
}

/**
 * Validates the payload sent by the shop admin before it touches disk,
 * so a malformed save can never corrupt the live catalog.
 */
export function validateProducts(value: unknown): ValidationResult {
    if (!Array.isArray(value)) {
        return { ok: false, error: "Se esperaba una lista de productos." };
    }

    if (value.length > 500) {
        return { ok: false, error: "Demasiados productos (máximo 500)." };
    }

    const seenIds = new Set<string>();

    for (const [index, item] of value.entries()) {
        if (!isRecord(item)) {
            return {
                ok: false,
                error: `El producto en la posición ${index} no es un objeto.`,
            };
        }

        for (const field of ["id", "name", "image", "alt"] as const) {
            if (typeof item[field] !== "string" || !item[field].trim()) {
                return {
                    ok: false,
                    error: `El producto en la posición ${index} necesita un "${field}" válido.`,
                };
            }
        }

        const id = item.id as string;

        if (seenIds.has(id)) {
            return {
                ok: false,
                error: `El id "${id}" está duplicado.`,
            };
        }

        seenIds.add(id);

        if (
            !VALID_CATEGORIES.includes(
                item.category as (typeof VALID_CATEGORIES)[number],
            )
        ) {
            return {
                ok: false,
                error: `El producto "${id}" tiene una categoría inválida.`,
            };
        }

        if (
            !VALID_FULFILLMENT.includes(
                item.fulfillment as (typeof VALID_FULFILLMENT)[number],
            )
        ) {
            return {
                ok: false,
                error: `El producto "${id}" tiene un modo de entrega inválido.`,
            };
        }

        if (
            !VALID_LISTING_MODE.includes(
                item.listingMode as (typeof VALID_LISTING_MODE)[number],
            )
        ) {
            return {
                ok: false,
                error: `El producto "${id}" tiene un modo de venta inválido.`,
            };
        }

        if (
            item.tags !== undefined &&
            (!Array.isArray(item.tags) ||
                item.tags.some((tag) => typeof tag !== "string"))
        ) {
            return {
                ok: false,
                error: `Las etiquetas de "${id}" deben ser texto.`,
            };
        }

        for (const field of [
            "description",
            "generationOrSeries",
            "condition",
            "priceLabel",
            "included",
            "rarity",
            "cardReference",
            "backImage",
            "backAlt",
            "imageNote",
            "imageOrientation",
            "soldAt",
            "reservationGroupId",
            "saleGroupId",
            "tradeGroupId",
        ]) {
            const error = optionalString(item[field], field, id);

            if (error) {
                return { ok: false, error };
            }
        }
    }

    return { ok: true, products: value as ShopItem[] };
}

/** Writes the validated catalog back to shop-products.json (4-space indent). */
export async function writeProductsFile(products: ShopItem[]): Promise<void> {
    await writeFile(
        PRODUCTS_FILE,
        `${JSON.stringify(products, null, 4)}\n`,
        "utf8",
    );
}

export type ReviewsValidation =
    | { ok: true; reviews: ShopReview[] }
    | { ok: false; error: string };

/** Validates a reviews payload before it is written to shop-reviews.json. */
export function validateReviews(value: unknown): ReviewsValidation {
    if (!Array.isArray(value)) {
        return { ok: false, error: "Las reseñas deben ser una lista." };
    }

    const ids = new Set<string>();

    for (const item of value) {
        if (!item || typeof item !== "object") {
            return { ok: false, error: "Cada reseña debe ser un objeto." };
        }

        const review = item as Partial<ShopReview>;

        if (typeof review.id !== "string" || !review.id.trim()) {
            return { ok: false, error: "Cada reseña necesita un id." };
        }
        if (ids.has(review.id)) {
            return { ok: false, error: `Id de reseña duplicado: ${review.id}.` };
        }
        ids.add(review.id);

        if (typeof review.name !== "string" || !review.name.trim()) {
            return { ok: false, error: `La reseña ${review.id} no tiene nombre.` };
        }
        if (
            typeof review.rating !== "number" ||
            !Number.isInteger(review.rating) ||
            review.rating < 1 ||
            review.rating > 5
        ) {
            return {
                ok: false,
                error: `La reseña ${review.id} debe tener entre 1 y 5 estrellas.`,
            };
        }
        if (typeof review.text !== "string" || !review.text.trim()) {
            return { ok: false, error: `La reseña ${review.id} no tiene texto.` };
        }
        if (
            typeof review.date !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(review.date)
        ) {
            return {
                ok: false,
                error: `La reseña ${review.id} necesita una fecha válida (YYYY-MM-DD).`,
            };
        }
        if (
            review.itemLabel !== undefined &&
            typeof review.itemLabel !== "string"
        ) {
            return {
                ok: false,
                error: `El artículo de la reseña ${review.id} debe ser texto.`,
            };
        }
        if (
            review.itemId !== undefined &&
            (typeof review.itemId !== "string" || !review.itemId.trim())
        ) {
            return {
                ok: false,
                error: `El artículo enlazado de la reseña ${review.id} debe ser un id válido.`,
            };
        }
    }

    return { ok: true, reviews: value as ShopReview[] };
}

/** Reads the published reviews file (empty list when missing/invalid). */
export async function readReviewsFile(): Promise<ShopReview[]> {
    try {
        const raw = await readFile(REVIEWS_FILE, "utf8");
        const validation = validateReviews(JSON.parse(raw));

        return validation.ok ? validation.reviews : [];
    } catch {
        return [];
    }
}

/** Writes the validated reviews back to shop-reviews.json. */
export async function writeReviewsFile(reviews: ShopReview[]): Promise<void> {
    await writeFile(
        REVIEWS_FILE,
        `${JSON.stringify(reviews, null, 2)}\n`,
        "utf8",
    );
}

// ---------------------------------------------------------------------------
// Customer review access accounts (username + password generated by the
// admin for a specific purchase; passwords are only ever stored as scrypt
// hashes in shop-accounts.json — never in plaintext, never shipped to the
// browser as part of the public bundle since the file is read on the server).
// ---------------------------------------------------------------------------

export type ReviewAccount = {
    username: string;
    salt: string;
    passwordHash: string;
    purchaseLabel: string;
    createdAt: string;
    lastReviewAt?: string;
    reviewCount: number;
};

export type ReviewAccountMeta = Omit<ReviewAccount, "salt" | "passwordHash">;

export const REVIEW_COOKIE = "navyri_review_user";

export function normalizeUsername(value: string): string {
    return value.trim().toLowerCase();
}

export function toReviewAccountMeta(
    account: ReviewAccount,
): ReviewAccountMeta {
    return {
        username: account.username,
        purchaseLabel: account.purchaseLabel,
        createdAt: account.createdAt,
        lastReviewAt: account.lastReviewAt,
        reviewCount: account.reviewCount,
    };
}

export async function readAccountsFile(): Promise<ReviewAccount[]> {
    try {
        const raw = await readFile(ACCOUNTS_FILE, "utf8");
        const parsed: unknown = JSON.parse(raw);
        return Array.isArray(parsed) ? (parsed as ReviewAccount[]) : [];
    } catch {
        return [];
    }
}

export async function writeAccountsFile(
    accounts: ReviewAccount[],
): Promise<void> {
    await writeFile(
        ACCOUNTS_FILE,
        `${JSON.stringify(accounts, null, 2)}\n`,
        "utf8",
    );
}

export function hashReviewPassword(password: string): {
    salt: string;
    passwordHash: string;
} {
    const salt = randomBytes(16).toString("hex");
    const passwordHash = scryptSync(password, salt, 64).toString("hex");
    return { salt, passwordHash };
}

export function verifyReviewPassword(
    account: ReviewAccount,
    password: string,
): boolean {
    const candidate = scryptSync(password, account.salt, 64);
    const expected = Buffer.from(account.passwordHash, "hex");

    return (
        candidate.length === expected.length &&
        timingSafeEqual(candidate, expected)
    );
}

export function findReviewAccount(
    accounts: ReviewAccount[],
    username: string,
): ReviewAccount | undefined {
    const normalized = normalizeUsername(username);
    return accounts.find((account) => account.username === normalized);
}

/** Picks `cliente-NNN` (or validates a requested name) without collisions. */
export function generateReviewUsername(
    accounts: ReviewAccount[],
    requested?: string,
): string | null {
    const taken = new Set(accounts.map((account) => account.username));

    if (requested && requested.trim()) {
        const candidate = normalizeUsername(requested);

        if (!/^[a-z0-9_-]{3,32}$/.test(candidate) || taken.has(candidate)) {
            return null;
        }

        return candidate;
    }

    let counter = accounts.length + 1;

    for (;;) {
        const candidate = `cliente-${String(counter).padStart(3, "0")}`;

        if (!taken.has(candidate)) {
            return candidate;
        }

        counter++;
    }
}

function reviewSessionSecret(): string {
    return (
        process.env.REVIEW_SESSION_SECRET?.trim() ||
        getPassword() ||
        "navyri-reviews-local-secret"
    );
}

function reviewSessionToken(username: string): string {
    return createHmac("sha256", reviewSessionSecret())
        .update(`navyri-review-session:${username}`)
        .digest("hex");
}

export function createReviewSessionValue(username: string): string {
    return `${encodeURIComponent(username)}.${reviewSessionToken(username)}`;
}

/** Reads and validates the customer review session cookie, if present. */
export async function getReviewSessionUsername(): Promise<string | null> {
    const store = await cookies();
    const value = store.get(REVIEW_COOKIE)?.value;

    if (!value) {
        return null;
    }

    const separator = value.lastIndexOf(".");

    if (separator <= 0) {
        return null;
    }

    let username: string;

    try {
        username = decodeURIComponent(value.slice(0, separator));
    } catch {
        return null;
    }

    const token = value.slice(separator + 1);

    return constantTimeEquals(token, reviewSessionToken(username))
        ? username
        : null;
}

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
    "image/avif": "avif",
};

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export type UploadResult =
    | { ok: true; path: string }
    | { ok: false; error: string };

function slugify(value: string): string {
    return value
        .normalize("NFKD")
        .replace(/[^\w.-]+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "")
        .toLowerCase();
}

function sanitizeFolder(value: string | null): string {
    const segments = (value ?? "")
        .replace(/\\/g, "/")
        .split("/")
        .map((segment) =>
            segment
                .toLowerCase()
                .replace(/[^a-z0-9_-]+/g, "-")
                .replace(/^-+|-+$/g, ""),
        )
        .filter((segment) => segment && segment !== "." && segment !== "..");

    return segments.length > 0 ? segments.join("/") : "uploads";
}

/**
 * Saves an uploaded product image under public/images/shop/<folder>/ and
 * returns the public path to store in the catalog.
 */
export async function saveUploadedImage(
    file: File,
    folder: string | null,
): Promise<UploadResult> {
    const extension = ALLOWED_IMAGE_TYPES[file.type];

    if (!extension) {
        return {
            ok: false,
            error: "Formato no soportado. Usa JPG, PNG, WebP, GIF o AVIF.",
        };
    }

    if (file.size > MAX_UPLOAD_BYTES) {
        return { ok: false, error: "La imagen supera los 15 MB." };
    }

    const safeFolder = sanitizeFolder(folder);
    const originalName = file.name.replace(/\.[^.]+$/, "");
    const baseName = slugify(originalName) || "imagen";
    const fileName = `${baseName}-${Date.now()}.${extension}`;
    const directory = path.join(
        process.cwd(),
        "public",
        "images",
        "shop",
        ...safeFolder.split("/"),
    );

    try {
        await mkdir(directory, { recursive: true });
        await writeFile(
            path.join(directory, fileName),
            Buffer.from(await file.arrayBuffer()),
        );
    } catch (error) {
        console.error("Shop image upload failed:", error);
        return { ok: false, error: "No se pudo guardar la imagen." };
    }

    return { ok: true, path: `/images/shop/${safeFolder}/${fileName}` };
}
