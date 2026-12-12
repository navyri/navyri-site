import { NextResponse } from "next/server";
import {
    hasAdminSession,
    validateReviews,
    writeReviewsFile,
} from "@/lib/shop-admin";

/** Saves the full customer-reviews list to src/data/shop-reviews.json. */
export async function POST(request: Request) {
    if (!(await hasAdminSession())) {
        return NextResponse.json(
            { error: "No autorizado." },
            { status: 401 },
        );
    }

    const body = (await request.json().catch(() => null)) as {
        reviews?: unknown;
    } | null;

    const result = validateReviews(body?.reviews);

    if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 400 });
    }

    try {
        await writeReviewsFile(result.reviews);
    } catch (error) {
        console.error("Shop reviews save failed:", error);
        return NextResponse.json(
            { error: "No se pudieron escribir shop-reviews.json." },
            { status: 500 },
        );
    }

    return NextResponse.json({ ok: true, count: result.reviews.length });
}
