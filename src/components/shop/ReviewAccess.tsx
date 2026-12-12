"use client";

import { useEffect, useState } from "react";
import { type Locale } from "@/i18n/config";
import { fillShopText, getShopText } from "@/i18n/shopText";

type SessionInfo = {
    username: string;
    purchaseLabel: string;
};

/**
 * Customer review access: buyers log in with the username/password given for
 * their purchase. Their review publishes instantly on the reviews page
 * (the seller also gets an email copy) and can be removed from the admin
 * panel if needed.
 */
export default function ReviewAccess({ locale }: { locale: Locale }) {
    const reviewsCopy = getShopText(locale).page.reviews;
    const t = reviewsCopy.access;

    const [session, setSession] = useState<SessionInfo | null>(null);
    const [checking, setChecking] = useState(true);
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rating, setRating] = useState(0);
    const [hovered, setHovered] = useState(0);
    const [displayName, setDisplayName] = useState("");
    const [text, setText] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [sent, setSent] = useState(false);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        let cancelled = false;

        fetch("/api/shop/review-session")
            .then(async (response) => {
                if (!response.ok) {
                    return;
                }

                const data = (await response.json()) as SessionInfo;

                if (!cancelled) {
                    setSession(data);
                }
            })
            .catch(() => {})
            .finally(() => {
                if (!cancelled) {
                    setChecking(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, []);

    async function handleLogin(event: React.FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError(null);

        try {
            const response = await fetch("/api/shop/review-login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password }),
            });

            if (!response.ok) {
                setError(
                    response.status === 401
                        ? t.invalidLogin
                        : t.genericError,
                );
                return;
            }

            const data = (await response.json()) as SessionInfo;
            setSession(data);
            setPassword("");
        } catch {
            setError(t.genericError);
        } finally {
            setBusy(false);
        }
    }

    async function handleLogout() {
        await fetch("/api/shop/review-logout", { method: "POST" }).catch(
            () => {},
        );
        setSession(null);
        setRating(0);
        setDisplayName("");
        setText("");
        setSent(false);
        setError(null);
    }

    async function handleSubmitReview(event: React.FormEvent) {
        event.preventDefault();

        if (!rating || !text.trim()) {
            setError(t.textRequired);
            return;
        }

        setBusy(true);
        setError(null);

        try {
            const response = await fetch("/api/shop/reviews/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    rating,
                    text: text.trim(),
                    name: displayName.trim() || undefined,
                }),
            });

            if (!response.ok) {
                setError(t.genericError);
                return;
            }

            setSent(true);
            setText("");
            setRating(0);
        } catch {
            setError(t.genericError);
        } finally {
            setBusy(false);
        }
    }

    if (checking) {
        return null;
    }

    if (!session) {
        return (
            <form
                className="shop-review-access"
                onSubmit={handleLogin}
                aria-label={t.loginTitle}
            >
                <strong>{t.loginTitle}</strong>
                <p>{t.loginHint}</p>

                <label>
                    <span>{t.username}</span>
                    <input
                        name="username"
                        autoComplete="username"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        required
                    />
                </label>

                <label>
                    <span>{t.password}</span>
                    <input
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                    />
                </label>

                {error ? (
                    <p className="shop-review-access__error" role="alert">
                        {error}
                    </p>
                ) : null}

                <button type="submit" disabled={busy}>
                    {t.login}
                </button>
            </form>
        );
    }

    return (
        <form
            className="shop-review-access"
            onSubmit={handleSubmitReview}
            aria-label={t.loginTitle}
        >
            <div className="shop-review-access__head">
                <strong>@{session.username}</strong>
                <button type="button" onClick={handleLogout}>
                    {t.logout}
                </button>
            </div>

            {session.purchaseLabel ? (
                <p className="shop-review-access__purchase">
                    {t.yourPurchase}: {session.purchaseLabel}
                </p>
            ) : null}

            {sent ? (
                <p className="shop-review-access__sent" role="status">
                    {t.sent}
                </p>
            ) : (
                <>
                    <label>
                        <span>{t.displayName}</span>
                        <input
                            value={displayName}
                            onChange={(event) =>
                                setDisplayName(event.target.value)
                            }
                            placeholder={t.displayNamePlaceholder}
                            autoComplete="nickname"
                            maxLength={80}
                        />
                    </label>

                    <span>{t.rating}</span>
                    <div
                        className="shop-review-access__stars"
                        role="radiogroup"
                        aria-label={t.rating}
                        onMouseLeave={() => setHovered(0)}
                    >
                        {[1, 2, 3, 4, 5].map((value) => (
                            <button
                                key={value}
                                type="button"
                                role="radio"
                                aria-checked={rating === value}
                                aria-label={fillShopText(reviewsCopy.ratedAria, {
                                    n: value,
                                })}
                                className={
                                    value <= (hovered || rating)
                                        ? "shop-review-access__star shop-review-access__star--on"
                                        : "shop-review-access__star"
                                }
                                onClick={() => {
                                    setRating(value);
                                    setError(null);
                                }}
                                onMouseEnter={() => setHovered(value)}
                            >
                                ★
                            </button>
                        ))}
                    </div>

                    <label>
                        <span>{t.reviewText}</span>
                        <textarea
                            name="reviewText"
                            rows={3}
                            placeholder={t.reviewPlaceholder}
                            value={text}
                            onChange={(event) => setText(event.target.value)}
                        />
                    </label>

                    {error ? (
                        <p className="shop-review-access__error" role="alert">
                            {error}
                        </p>
                    ) : null}

                    <button type="submit" disabled={busy}>
                        {t.submit}
                    </button>
                </>
            )}
        </form>
    );
}
