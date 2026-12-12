import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import {
    findReviewAccount,
    getReviewSessionUsername,
    readAccountsFile,
    readReviewsFile,
    writeAccountsFile,
    writeReviewsFile,
} from "@/lib/shop-admin";
import { shopItems } from "@/data/shop-items";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 5;

type RateLimitEntry = { count: number; resetAt: number };
const rateLimitStore = new Map<string, RateLimitEntry>();

function getClientIp(request: NextRequest): string {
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

function escapeHtml(value: string): string {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

/**
 * Publishes a logged-in customer's review instantly: only accounts created
 * per confirmed purchase can submit, so the review goes live right away
 * (linked to its real item when the purchase label identifies one) and the
 * seller additionally gets an email copy via Resend. The owner can remove
 * any review from the admin panel afterwards.
 */
export async function POST(request: NextRequest) {
    const username = await getReviewSessionUsername();

    if (!username) {
        return NextResponse.json(
            { error: "unauthorized" },
            { status: 401 },
        );
    }

    if (isRateLimited(getClientIp(request))) {
        return NextResponse.json(
            { error: "rate-limited" },
            { status: 429 },
        );
    }

    const body = (await request.json().catch(() => null)) as {
        rating?: unknown;
        text?: unknown;
        name?: unknown;
    } | null;

    const rating = body?.rating;
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const displayName =
        typeof body?.name === "string" && body.name.trim()
            ? body.name.trim().slice(0, 80)
            : username;

    if (
        typeof rating !== "number" ||
        !Number.isInteger(rating) ||
        rating < 1 ||
        rating > 5 ||
        !text ||
        text.length > 2000
    ) {
        return NextResponse.json({ error: "invalid" }, { status: 400 });
    }

    const accounts = await readAccountsFile();
    const account = findReviewAccount(accounts, username);
    const today = new Date().toISOString().slice(0, 10);
    const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
    const purchaseLabel = account?.purchaseLabel?.trim() ?? "";
    const linkedProduct = purchaseLabel
        ? (shopItems.find(
              (item) =>
                  (item.cardReference &&
                      purchaseLabel.includes(item.cardReference)) ||
                  purchaseLabel.includes(item.id),
          ) ??
          shopItems.find((item) =>
              purchaseLabel
                  .toLowerCase()
                  .includes(item.name.toLowerCase()),
          ))
        : undefined;

    // Publish instantly (only purchase-linked accounts can submit).
    let published = false;

    if (account) {
        try {
            const existingReviews = await readReviewsFile();

            await writeReviewsFile([
                {
                    id: `rev-${Date.now().toString(36)}`,
                    name: displayName,
                    rating,
                    text,
                    date: today,
                    ...(linkedProduct
                        ? {
                              itemId: linkedProduct.id,
                              itemLabel: `${linkedProduct.cardReference ?? linkedProduct.id} · ${linkedProduct.name}`,
                          }
                        : purchaseLabel
                          ? { itemLabel: purchaseLabel }
                          : {}),
                },
                ...existingReviews,
            ]);
            published = true;
        } catch (error) {
            console.error("Failed to publish review directly:", error);
        }
    }

    // Best effort: record usage when the filesystem is writable (local dev).
    // On serverless deploys this silently no-ops; the email is the record.
    if (account) {
        try {
            await writeAccountsFile(
                accounts.map((item) =>
                    item.username === account.username
                        ? {
                              ...item,
                              lastReviewAt: today,
                              reviewCount: item.reviewCount + 1,
                          }
                        : item,
                ),
            );
        } catch {
            // Read-only filesystem in production — ignore.
        }
    }

    // Email copy for the seller (best effort; the review is already live
    // when published, and the email is the fallback record when it is not).
    let emailSent = false;

    if (
        process.env.RESEND_API_KEY &&
        process.env.EMAIL_FROM &&
        process.env.EMAIL_TO
    ) {
        try {
            const resend = new Resend(process.env.RESEND_API_KEY);
            const { error } = await resend.emails.send({
                from: process.env.EMAIL_FROM,
                to: [process.env.EMAIL_TO],
                subject: `New shop review — ${displayName} (${rating}/5)`,
                text: [
                    published
                        ? "NEW SHOP REVIEW (published automatically)"
                        : "NEW SHOP REVIEW (pending publication)",
                    "",
                    `Customer: ${displayName} (@${username})`,
                    `Rating: ${stars} (${rating}/5)`,
                    `Purchase: ${account?.purchaseLabel || "—"}`,
                    `Date: ${today}`,
                    "",
                    text,
                    "",
                    published
                        ? "It is already live on the shop reviews page."
                        : "Publish it from the shop admin panel (Reseñas de clientes).",
                ].join("\n"),
                html: `
      <div style="font-family: Arial, sans-serif; color: #2d1020; line-height: 1.6;">
        <h1 style="color: #751c4a;">New Shop Review</h1>
        <table style="border-collapse: collapse;">
          <tr><td><strong>Customer</strong></td><td>${escapeHtml(displayName)} (@${escapeHtml(username)})</td></tr>
          <tr><td><strong>Rating</strong></td><td>${stars} (${rating}/5)</td></tr>
          <tr><td><strong>Purchase</strong></td><td>${escapeHtml(account?.purchaseLabel || "—")}</td></tr>
          <tr><td><strong>Date</strong></td><td>${today}</td></tr>
        </table>
        <h2>Review</h2>
        <p>${escapeHtml(text).replaceAll("\n", "<br />")}</p>
        <p>${published ? "It is already live on the shop reviews page." : "Publish it from the shop admin panel (Reseñas de clientes)."}</p>
      </div>
    `,
            });

            if (error) {
                console.error("Resend review submit error:", error);
            } else {
                emailSent = true;
            }
        } catch (error) {
            console.error("Resend review submit error:", error);
        }
    }

    if (!published && !emailSent) {
        return NextResponse.json({ error: "email" }, { status: 503 });
    }

    return NextResponse.json({ ok: true, published });
}
