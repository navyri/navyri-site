import { NextResponse } from "next/server";
import {
    checkPassword,
    createSessionToken,
    isAdminEnabled,
    SHOP_ADMIN_COOKIE,
} from "@/lib/shop-admin";

const SESSION_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export async function POST(request: Request) {
    if (!isAdminEnabled()) {
        return NextResponse.json(
            {
                error:
                    "El panel no está habilitado en este entorno (falta SHOP_ADMIN_PASSWORD).",
            },
            { status: 503 },
        );
    }

    const body = (await request.json().catch(() => null)) as {
        password?: unknown;
    } | null;

    const attempt =
        typeof body?.password === "string" ? body.password : "";

    if (!checkPassword(attempt)) {
        return NextResponse.json(
            { error: "Contraseña incorrecta." },
            { status: 401 },
        );
    }

    const token = createSessionToken();

    if (!token) {
        return NextResponse.json(
            { error: "No se pudo crear la sesión." },
            { status: 500 },
        );
    }

    const response = NextResponse.json({ ok: true });

    response.cookies.set(SHOP_ADMIN_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: SESSION_MAX_AGE,
        secure: process.env.NODE_ENV === "production",
    });

    return response;
}
