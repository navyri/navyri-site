import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import {
    generateReviewUsername,
    hashReviewPassword,
    hasAdminSession,
    normalizeUsername,
    readAccountsFile,
    toReviewAccountMeta,
    writeAccountsFile,
} from "@/lib/shop-admin";

export const runtime = "nodejs";

/** Lists customer review accounts without any password material. */
export async function GET() {
    if (!(await hasAdminSession())) {
        return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    const accounts = await readAccountsFile();

    return NextResponse.json({
        accounts: accounts.map(toReviewAccountMeta),
    });
}

/**
 * Creates (action "create") or deletes (action "delete") a customer review
 * access account. Creation returns the plaintext password exactly once so
 * the admin can hand it over; only its scrypt hash is stored.
 */
export async function POST(request: Request) {
    if (!(await hasAdminSession())) {
        return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    const body = (await request.json().catch(() => null)) as {
        action?: unknown;
        username?: unknown;
        purchaseLabel?: unknown;
    } | null;

    const accounts = await readAccountsFile();

    if (body?.action === "delete") {
        const username =
            typeof body.username === "string"
                ? normalizeUsername(body.username)
                : "";
        const next = accounts.filter(
            (account) => account.username !== username,
        );

        try {
            await writeAccountsFile(next);
        } catch (error) {
            console.error("Failed to delete review account:", error);
            return NextResponse.json(
                { error: "No se pudo eliminar el acceso." },
                { status: 500 },
            );
        }

        return NextResponse.json({
            ok: true,
            accounts: next.map(toReviewAccountMeta),
        });
    }

    if (body?.action === "create") {
        const requested =
            typeof body.username === "string" && body.username.trim()
                ? body.username
                : undefined;
        const username = generateReviewUsername(accounts, requested);

        if (!username) {
            return NextResponse.json(
                {
                    error:
                        "Ese usuario no sirve (3–32 caracteres: letras, números, - o _) o ya existe.",
                },
                { status: 400 },
            );
        }

        const purchaseLabel =
            typeof body.purchaseLabel === "string"
                ? body.purchaseLabel.trim().slice(0, 120)
                : "";
        const password = randomBytes(9).toString("base64url");
        const { salt, passwordHash } = hashReviewPassword(password);

        const account = {
            username,
            salt,
            passwordHash,
            purchaseLabel,
            createdAt: new Date().toISOString().slice(0, 10),
            reviewCount: 0,
        };
        const next = [...accounts, account];

        try {
            await writeAccountsFile(next);
        } catch (error) {
            console.error("Failed to create review account:", error);
            return NextResponse.json(
                { error: "No se pudo crear el acceso." },
                { status: 500 },
            );
        }

        return NextResponse.json({
            ok: true,
            credential: { username, password },
            accounts: next.map(toReviewAccountMeta),
        });
    }

    return NextResponse.json(
        { error: "Acción no válida (create | delete)." },
        { status: 400 },
    );
}
