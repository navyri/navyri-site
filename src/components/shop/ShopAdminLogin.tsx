"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Password gate for /shop/admin. The password lives in .env.local
 * (SHOP_ADMIN_PASSWORD) and is never exposed to the browser.
 */
export default function ShopAdminLogin() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setBusy(true);
        setError(null);

        try {
            const response = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });

            if (!response.ok) {
                const data = (await response.json().catch(() => null)) as {
                    error?: string;
                } | null;
                setError(data?.error ?? "No se pudo iniciar sesión.");
                return;
            }

            setPassword("");
            router.refresh();
        } catch {
            setError("Error de red. Intenta de nuevo.");
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="sa-shell">
            <div className="sa-login">
                <div className="sa-titlebar">
                    <span>SHOP ADMIN ACCESS</span>
                    <span>LOCAL ONLY</span>
                </div>

                <div className="sa-login__body">
                    <h1 className="sa-title">Panel de tienda</h1>
                    <p className="sa-note">
                        Acceso privado para actualizar los productos de la
                        tienda.
                    </p>

                    <form className="sa-login__form" onSubmit={handleSubmit}>
                        <label className="sa-field">
                            <span className="sa-field__label">Contraseña</span>
                            <input
                                className="sa-input"
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={(event) =>
                                    setPassword(event.target.value)
                                }
                                autoFocus
                            />
                        </label>

                        {error ? (
                            <p className="sa-login__error" role="alert">
                                {error}
                            </p>
                        ) : null}

                        <button
                            className="sa-btn sa-btn--primary"
                            type="submit"
                            disabled={busy || password.length === 0}
                        >
                            {busy ? "…" : "Entrar"}
                        </button>
                    </form>
                </div>
            </div>
        </main>
    );
}
