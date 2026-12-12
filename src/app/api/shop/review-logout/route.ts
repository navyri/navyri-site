import { NextResponse } from "next/server";
import { REVIEW_COOKIE } from "@/lib/shop-admin";

export const runtime = "nodejs";

/** Logs the customer out of the review form. */
export async function POST() {
    const response = NextResponse.json({ ok: true });
    response.cookies.set(REVIEW_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
    return response;
}
