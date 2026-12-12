import { NextResponse } from "next/server";
import {
    REVIEW_COOKIE,
    createReviewSessionValue,
    findReviewAccount,
    normalizeUsername,
    readAccountsFile,
    verifyReviewPassword,
} from "@/lib/shop-admin";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;

type RateLimitEntry = { count: number; resetAt: number };
const rateLimitStore = new Map<string, RateLimitEntry>();

function getClientIp(request: Request): string {
    const forwardedFor = request.headers.get("x-forwarded-for");

    if (forwardedFor) {
        return forwardedFor.split(",")[0]?.trim() || "unknown";
    }

    return request.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    const existing = rateLimitStore.get(ip);

    if (!existing || existing.resetAt <= now) {
        rateLimitStore.set(ip, {
            count: 1,
            resetAt: now + RATE_LIMIT_WINDOW_MS,
        });
        return false;
    }

    if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
        return true;
    }

    existing.count += 1;
    rateLimitStore.set(ip, existing);
    return false;
}

/** Logs a customer into the review form with their purchase access. */
export async function POST(request: Request) {
    if (isRateLimited(getClientIp(request))) {
        return NextResponse.json(
            { error: "rate-limited" },
            { status: 429 },
        );
    }

    const body = (await request.json().catch(() => null)) as {
        username?: unknown;
        password?: unknown;
    } | null;

    const username =
        typeof body?.username === "string"
            ? normalizeUsername(body.username)
            : "";
    const password =
        typeof body?.password === "string" ? body.password : "";

    if (!username || !password) {
        return NextResponse.json({ error: "invalid" }, { status: 401 });
    }

    const accounts = await readAccountsFile();
    const account = findReviewAccount(accounts, username);

    if (!account || !verifyReviewPassword(account, password)) {
        return NextResponse.json({ error: "invalid" }, { status: 401 });
    }

    const response = NextResponse.json({
        ok: true,
        username: account.username,
        purchaseLabel: account.purchaseLabel,
    });

    response.cookies.set(REVIEW_COOKIE, createReviewSessionValue(account.username), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
        secure: process.env.NODE_ENV === "production",
    });

    return response;
}
