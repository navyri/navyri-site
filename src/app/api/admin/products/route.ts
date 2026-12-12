import { NextResponse } from "next/server";
import {
    hasAdminSession,
    validateProducts,
    writeProductsFile,
} from "@/lib/shop-admin";

/** Saves the full product catalog to src/data/shop-products.json. */
export async function POST(request: Request) {
    if (!(await hasAdminSession())) {
        return NextResponse.json(
            { error: "No autorizado." },
            { status: 401 },
        );
    }

    const body = (await request.json().catch(() => null)) as {
        products?: unknown;
    } | null;

    const result = validateProducts(body?.products);

    if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 400 });
    }

    try {
        await writeProductsFile(result.products);
    } catch (error) {
        console.error("Shop catalog save failed:", error);
        return NextResponse.json(
            { error: "No se pudo escribir shop-products.json." },
            { status: 500 },
        );
    }

    return NextResponse.json({ ok: true, count: result.products.length });
}
