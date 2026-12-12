import { redirect } from "next/navigation";

/**
 * The shop is Spanish at the bare path, so the /es/... alias the locale boot
 * script may build on the first visit lands on the canonical URL instead.
 */
export default function EsShopPage() {
    redirect("/shop");
}
