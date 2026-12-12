import { NextResponse } from "next/server";
import {
    findReviewAccount,
    getReviewSessionUsername,
    readAccountsFile,
} from "@/lib/shop-admin";

export const runtime = "nodejs";

/** Returns the logged-in review customer (username + purchase), if any. */
export async function GET() {
    const username = await getReviewSessionUsername();

    if (!username) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const accounts = await readAccountsFile();
    const account = findReviewAccount(accounts, username);

    if (!account) {
        return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    return NextResponse.json({
        username: account.username,
        purchaseLabel: account.purchaseLabel,
    });
}
