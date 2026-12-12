import { Suspense } from "react";
import ShopCatalog from "./ShopCatalog";
import { shopItems } from "@/data/shop-items";
import { shopReviews } from "@/data/shop-reviews";
import { type Locale } from "@/i18n/config";
import { fillShopText, getShopText } from "@/i18n/shopText";

type ShopViewProps = {
    locale: Locale;
};

/**
 * Shared shop page. `/shop` renders it with the Spanish copy (the shop's
 * default) and `/en/shop` with the English copy.
 */
export default function ShopView({ locale }: ShopViewProps) {
    const t = getShopText(locale).page;

    const sortedReviews = [...shopReviews].sort((a, b) =>
        b.date.localeCompare(a.date),
    );
    const averageRating =
        sortedReviews.length > 0
            ? sortedReviews.reduce((sum, review) => sum + review.rating, 0) /
              sortedReviews.length
            : null;
    const reviewsHref = locale === "es" ? "/shop/reviews" : "/en/shop/reviews";

    const availableCount = shopItems.reduce((total, item) => {
        if (item.listingMode === "service") {
            return total + 1;
        }

        return total + (item.inventory?.available ?? 0);
    }, 0);

    return (
        <main className="shop-page">
            <section
                className="shop-layout"
                aria-label={t.ariaLabel}
            >
                <div className="shop-main shop-main--catalog">
                    <section className="shop-intro" aria-labelledby="shop-title">
                        <div className="shop-intro__titlebar">
                            <span>{t.intro.titlebarLeft}</span>
                            <span>{t.intro.titlebarRight}</span>
                        </div>

                        <div className="shop-intro__body">
                            <p className="shop-intro__eyebrow">{t.intro.eyebrow}</p>

                            <h1 id="shop-title">{t.intro.heading}</h1>

                            <p>{t.intro.body}</p>
                        </div>
                    </section>

                    <section
                        className="shop-panel shop-panel--notice"
                        aria-labelledby="shop-location-title"
                    >
                        <div className="shop-panel__titlebar">
                            <span>{t.notice.titlebarLeft}</span>
                            <span>{t.notice.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body shop-notice">
                            <div className="shop-notice__signal" aria-hidden="true">
                                <span />
                            </div>

                            <div>
                                <h2 id="shop-location-title">{t.notice.heading}</h2>

                                <p>{t.notice.body}</p>
                            </div>
                        </div>
                    </section>

                    <section className="shop-panel shop-panel--catalog">
                        <div className="shop-panel__titlebar">
                            <span>{t.inventory.titlebarLeft}</span>
                            <span>
                                {availableCount} {t.inventory.availableLabel}
                            </span>
                        </div>

                        <div className="shop-panel__body">
                            <Suspense fallback={null}>
                                <ShopCatalog
                                    items={shopItems}
                                    locale={locale}
                                />
                            </Suspense>
                        </div>
                    </section>
                </div>

                <aside className="shop-sidebar">

                    <section className="shop-panel shop-panel--tiktok">
                        <div className="shop-panel__titlebar">
                            <span>{t.tiktok.titlebarLeft}</span>
                            <span>{t.tiktok.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body">
                            <p className="shop-tiktok__handle">{t.tiktok.handle}</p>

                            <p>{t.tiktok.body}</p>

                            <a
                                className="archive-action-link"
                                href="https://www.tiktok.com/@skyartmlp"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.tiktok.cta}
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </section>

                    <section
                        className="shop-panel shop-panel--reviews-entry"
                        aria-labelledby="shop-reviews-entry-title"
                    >
                        <div className="shop-panel__titlebar">
                            <span>{t.reviews.titlebarLeft}</span>
                            <span>
                                {averageRating !== null
                                    ? `${averageRating.toFixed(1)} ★ (${sortedReviews.length})`
                                    : t.reviews.noReviewsShort}
                            </span>
                        </div>

                        <div className="shop-panel__body shop-reviews-entry">
                            <span
                                className="shop-reviews-entry__stars"
                                aria-hidden="true"
                            >
                                {"★".repeat(
                                    averageRating !== null
                                        ? Math.round(averageRating)
                                        : 0,
                                )}
                                <span className="shop-reviews__stars--empty">
                                    {"☆".repeat(
                                        averageRating !== null
                                            ? 5 - Math.round(averageRating)
                                            : 5,
                                    )}
                                </span>
                            </span>

                            <div className="shop-reviews-entry__text">
                                <h2 id="shop-reviews-entry-title">
                                    {t.reviews.entryTitle}
                                </h2>

                                <p>
                                    {averageRating !== null
                                        ? fillShopText(t.reviews.entryCount, {
                                              average:
                                                  averageRating.toFixed(1),
                                              n: sortedReviews.length,
                                          })
                                        : t.reviews.entryEmpty}
                                </p>
                            </div>

                            <a
                                className="archive-action-link"
                                href={reviewsHref}
                            >
                                {t.reviews.viewReviews}
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </section>

                    <section className="shop-panel">
                        <div className="shop-panel__titlebar">
                            <span>{t.scope.titlebarLeft}</span>
                            <span>{t.scope.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body">
                            <ul className="shop-note-list">
                                {t.scope.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <section className="shop-panel">
                        <div className="shop-panel__titlebar">
                            <span>{t.howTo.titlebarLeft}</span>
                            <span>{t.howTo.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body">
                            <ul className="shop-note-list">
                                {t.howTo.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <section className="shop-panel">
                        <div className="shop-panel__titlebar">
                            <span>{t.payment.titlebarLeft}</span>
                            <span>{t.payment.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body">
                            <div className="shop-payment-list">
                                {t.payment.methods.map((method) => (
                                    <span key={method}>{method}</span>
                                ))}
                            </div>

                            <p className="shop-payment-note">{t.payment.note}</p>
                        </div>
                    </section>

                    <section className="shop-panel shop-panel--condition">
                        <div className="shop-panel__titlebar">
                            <span>{t.care.titlebarLeft}</span>
                            <span>{t.care.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body">
                            <dl className="shop-condition-list">
                                {t.care.entries.map((entry) => (
                                    <div key={entry.term}>
                                        <dt>{entry.term}</dt>
                                        <dd>{entry.description}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </section>

                    <section className="shop-panel">
                        <div className="shop-panel__titlebar">
                            <span>{t.status.titlebarLeft}</span>
                            <span>{t.status.titlebarRight}</span>
                        </div>

                        <div className="shop-panel__body">
                            <dl className="shop-condition-list">
                                {t.status.entries.map((entry) => (
                                    <div key={entry.term}>
                                        <dt>{entry.term}</dt>
                                        <dd>{entry.description}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </section>
                </aside>
            </section>
        </main>
    );
}
