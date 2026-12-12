import { NextResponse } from "next/server";
import { hasAdminSession, saveUploadedImage } from "@/lib/shop-admin";

/**
 * Saves an uploaded image under public/images/shop/<folder>/ and returns
 * its public path for the product form.
 */
export async function POST(request: Request) {
    if (!(await hasAdminSession())) {
        return NextResponse.json(
            { error: "No autorizado." },
            { status: 401 },
        );
    }

    const form = await request.formData().catch(() => null);

    if (!form) {
        return NextResponse.json(
            { error: "Formulario inválido." },
            { status: 400 },
        );
    }

    const file = form.get("file");
    const folder = form.get("folder");

    if (!(file instanceof File)) {
        return NextResponse.json(
            { error: "Falta la imagen." },
            { status: 400 },
        );
    }

    const result = await saveUploadedImage(
        file,
        typeof folder === "string" ? folder : null,
    );

    if (!result.ok) {
        return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ ok: true, path: result.path });
}
