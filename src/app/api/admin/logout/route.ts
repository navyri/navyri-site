import { NextResponse } from "next/server";
import { SHOP_ADMIN_COOKIE } from "@/lib/shop-admin";

export async function POST() {
    const response = NextResponse.json({ ok: true });

    response.cookies.set(SHOP_ADMIN_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });

    return response;
}
