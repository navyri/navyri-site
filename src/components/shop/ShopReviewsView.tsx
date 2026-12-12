import Image from "next/image";
import ReviewAccess from "./ReviewAccess";
import { shopItems, type ShopItem } from "@/data/shop-items";
import { shopReviews, type ShopReview } from "@/data/shop-reviews";
import { type Locale } from "@/i18n/config";
import { fillShopText, getShopText } from "@/i18n/shopText";
import { localizeShopItem } from "@/i18n/shopProductText";

/** Resolves a review to its real shop product (purchase/trade) when linked. */
function resolveLinkedProduct(review: ShopReview): ShopItem | undefined {
    if (review.itemId) {
        const byId = shopItems.find((item) => item.id === review.itemId);

        if (byId) {
            return byId;
        }
    }

    if (review.itemLabel) {
        return shopItems.find(
            (item) =>
                (item.cardReference &&
                    review.itemLabel?.includes(item.cardReference)) ||
                review.itemLabel?.includes(item.id),
        );
    }

    return undefined;
}

const REVIEWS_PER_PAGE = 5;

/**
 * Dedicated customer-reviews page (/shop/reviews, /en/shop/reviews):
 * published reviews in the main column — each linked to its real
 * purchase/trade — plus the buyer access and help panels on the side.
 * Reviews paginate server-side (?page=N) with the same compact,
 * centered-window pattern as the catalog.
 */
export default function ShopReviewsView({
    locale,
    page = 1,
}: {
    locale: Locale;
    page?: number;
}) {
    const t = getShopText(locale).page.reviews;
    const tp = getShopText(locale).catalog.pagination;

    const sortedReviews = [...shopReviews].sort((a, b) =>
        b.date.localeCompare(a.date),
    );
    const averageRating =
        sortedReviews.length > 0
            ? sortedReviews.reduce((sum, review) => sum + review.rating, 0) /
              sortedReviews.length
            : null;
    const fullStars = averageRating !== null ? Math.round(averageRating) : 0;
    const reviewDateFormat = new Intl.DateTimeFormat(
        locale === "es" ? "es-CO" : "en-US",
        { dateStyle: "medium" },
    );
    const shopHref = locale === "es" ? "/shop" : "/en/shop";
    const reviewsRoute = locale === "es" ? "/shop/reviews" : "/en/shop/reviews";
    const totalPages = Math.max(
        1,
        Math.ceil(sortedReviews.length / REVIEWS_PER_PAGE),
    );
    const currentPage = Math.min(Math.max(page, 1), totalPages);
    const currentIndex = currentPage - 1;
    const visibleReviews = sortedReviews.slice(
        currentIndex * REVIEWS_PER_PAGE,
        (currentIndex + 1) * REVIEWS_PER_PAGE,
    );
    const reviewsWindowSize = 5;
    const windowStart = Math.max(
        0,
        Math.min(
            currentIndex - Math.floor(reviewsWindowSize / 2),
            Math.max(0, totalPages - reviewsWindowSize),
        ),
    );
    const windowEnd = Math.min(windowStart + reviewsWindowSize, totalPages);
    const windowPages = Array.from(
        { length: Math.max(0, windowEnd - windowStart) },
        (_, index) => windowStart + index,
    );

    return (
        <main className="shop-page">
            <div className="shop-layout shop-reviews-layout-page">
                <div className="shop-main">
                    <section
                        className="shop-panel shop-reviews-main-panel"
                        aria-labelledby="shop-reviews-title"
                    >
                        <div className="shop-panel__titlebar">
                            <span className="shop-reviews-titlebar-left">
                                <a
                                    className="archive-action-link shop-reviews-page__back"
                                    href={shopHref}
                                >
                                    <span aria-hidden="true">←</span>{" "}
                                    {t.backToShop}
                                </a>
                                <span>{t.titlebarLeft}</span>
                            </span>
                            <span>
                                {averageRating !== null
                                    ? `${averageRating.toFixed(1)} ★ (${sortedReviews.length})`
                                    : t.noReviewsShort}
                            </span>
                        </div>

                        <div className="shop-panel__body">
                            <div className="shop-reviews-page__head">
                                <p className="shop-reviews-page__eyebrow">
                                    {t.eyebrow}
                                </p>

                                <h1 id="shop-reviews-title">{t.pageTitle}</h1>

                                <p className="shop-reviews-page__count">
                                    {averageRating !== null
                                        ? fillShopText(t.entryCount, {
                                              average:
                                                  averageRating.toFixed(1),
                                              n: sortedReviews.length,
                                          })
                                        : t.entryEmpty}
                                </p>

                                <div className="shop-reviews-page__meta">
                                    <span>{t.pathLabel}</span>
                                    <strong>
                                        {locale === "es"
                                            ? "/shop/reviews"
                                            : "/en/shop/reviews"}
                                    </strong>
                                    <span
                                        className="shop-reviews-page__meta-stars"
                                        role="img"
                                        aria-label={fillShopText(t.ratedAria, {
                                            n: fullStars,
                                        })}
                                    >
                                        <span aria-hidden="true">
                                            {"★".repeat(fullStars)}
                                            <span className="shop-reviews__stars--empty">
                                                {"☆".repeat(5 - fullStars)}
                                            </span>
                                        </span>
                                    </span>
                                    <span>
                                        {averageRating !== null
                                            ? `${averageRating.toFixed(1)} ★ · `
                                            : ""}
                                        {sortedReviews.length}{" "}
                                        {t.reviewsLabel}
                                    </span>
                                </div>
                            </div>

                            {sortedReviews.length === 0 ? (
                                <p className="shop-reviews__empty shop-reviews-page__empty">
                                    {t.empty}
                                </p>
                            ) : (
                                <ul className="shop-reviews__list">
                                    {visibleReviews.map((review) => {
                                        const linkedProduct =
                                            resolveLinkedProduct(review);
                                        const linkedView = linkedProduct
                                            ? (linkedProduct.inventory
                                                  ?.sold ?? 0) > 0
                                                ? "sold"
                                                : (linkedProduct.inventory
                                                      ?.reserved ?? 0) > 0
                                                  ? "reserved"
                                                  : "available"
                                            : null;

                                        return (
                                            <li
                                                className="shop-reviews__item"
                                                key={review.id}
                                            >
                                                <span
                                                    className="shop-reviews__stars"
                                                    role="img"
                                                    aria-label={fillShopText(
                                                        t.ratedAria,
                                                        { n: review.rating },
                                                    )}
                                                >
                                                    <span aria-hidden="true">
                                                        {"★".repeat(
                                                            review.rating,
                                                        )}
                                                        <span className="shop-reviews__stars--empty">
                                                            {"☆".repeat(
                                                                5 -
                                                                    review.rating,
                                                            )}
                                                        </span>
                                                    </span>
                                                </span>

                                                <div className="shop-reviews__head">
                                                    <strong>
                                                        {review.name}
                                                    </strong>
                                                    <time
                                                        dateTime={review.date}
                                                    >
                                                        {reviewDateFormat.format(
                                                            new Date(
                                                                `${review.date}T12:00:00`,
                                                            ),
                                                        )}
                                                    </time>
                                                </div>

                                                <p>{review.text}</p>

                                                {linkedProduct && linkedView ? (
                                                    <a
                                                        className="shop-reviews-page__item-link"
                                                        href={`${shopHref}?view=${linkedView}&q=${encodeURIComponent(
                                                            linkedProduct.cardReference ??
                                                                linkedProduct.id,
                                                        )}`}
                                                    >
                                                        <Image
                                                            src={
                                                                linkedProduct.image
                                                            }
                                                            alt={
                                                                linkedProduct.alt
                                                            }
                                                            width={96}
                                                            height={128}
                                                            className="shop-reviews-page__item-thumb"
                                                        />
                                                        <span className="shop-reviews-page__item-texts">
                                                            <small>
                                                                {
                                                                    t.linkedPurchase
                                                                }
                                                            </small>
                                                            <strong>
                                                                {linkedProduct.cardReference ??
                                                                    linkedProduct.id}
                                                                {" · "}
                                                                {
                                                                    localizeShopItem(
                                                                        linkedProduct,
                                                                        locale,
                                                                    ).name
                                                                }
                                                            </strong>
                                                        </span>
                                                        <span aria-hidden="true">
                                                            ↗
                                                        </span>
                                                    </a>
                                                ) : review.itemLabel ? (
                                                    <small>
                                                        {review.itemLabel}
                                                    </small>
                                                ) : null}
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}

                            {totalPages > 1 ? (
                                <nav
                                    className="shop-catalog-pagination"
                                    aria-label={tp.ariaLabel}
                                >
                                    <div className="shop-catalog-pagination__controls">
                                        {currentPage > 1 ? (
                                            <a
                                                href={`${reviewsRoute}?page=${currentPage - 1}`}
                                                aria-label={
                                                    tp.previousPageAria
                                                }
                                            >
                                                <span
                                                    className="shop-catalog-pagination__nav-arrow"
                                                    aria-hidden="true"
                                                >
                                                    ‹
                                                </span>
                                                <span className="shop-catalog-pagination__nav-label">
                                                    {tp.previous}
                                                </span>
                                            </a>
                                        ) : (
                                            <span
                                                className="shop-catalog-pagination__page--disabled"
                                                aria-disabled="true"
                                            >
                                                <span
                                                    className="shop-catalog-pagination__nav-arrow"
                                                    aria-hidden="true"
                                                >
                                                    ‹
                                                </span>
                                                <span className="shop-catalog-pagination__nav-label">
                                                    {tp.previous}
                                                </span>
                                            </span>
                                        )}

                                        {windowPages.map((pageIndex) => {
                                            const pageNumber = pageIndex + 1;

                                            return pageNumber ===
                                                currentPage ? (
                                                <form
                                                    key={pageNumber}
                                                    className="shop-catalog-pagination__goto"
                                                    action={reviewsRoute}
                                                    method="get"
                                                >
                                                    <input
                                                        key={`${currentPage}/${totalPages}`}
                                                        className="shop-catalog-pagination__input"
                                                        type="number"
                                                        name="page"
                                                        min={1}
                                                        max={totalPages}
                                                        step={1}
                                                        inputMode="numeric"
                                                        defaultValue={
                                                            currentPage
                                                        }
                                                        aria-label={
                                                            tp.goToPageAria
                                                        }
                                                    />
                                                    <span className="shop-catalog-pagination__steppers">
                                                        {currentPage <
                                                        totalPages ? (
                                                            <a
                                                                className="shop-catalog-pagination__step-btn"
                                                                href={`${reviewsRoute}?page=${currentPage + 1}`}
                                                                aria-label={
                                                                    tp.nextPageAria
                                                                }
                                                            >
                                                                ▲
                                                            </a>
                                                        ) : (
                                                            <span
                                                                className="shop-catalog-pagination__step-btn shop-catalog-pagination__step-btn--disabled"
                                                                aria-hidden="true"
                                                            >
                                                                ▲
                                                            </span>
                                                        )}
                                                        {currentPage > 1 ? (
                                                            <a
                                                                className="shop-catalog-pagination__step-btn"
                                                                href={`${reviewsRoute}?page=${currentPage - 1}`}
                                                                aria-label={
                                                                    tp.previousPageAria
                                                                }
                                                            >
                                                                ▼
                                                            </a>
                                                        ) : (
                                                            <span
                                                                className="shop-catalog-pagination__step-btn shop-catalog-pagination__step-btn--disabled"
                                                                aria-hidden="true"
                                                            >
                                                                ▼
                                                            </span>
                                                        )}
                                                    </span>
                                                </form>
                                            ) : (
                                                <a
                                                    key={pageNumber}
                                                    className="shop-catalog-pagination__page"
                                                    href={`${reviewsRoute}?page=${pageNumber}`}
                                                >
                                                    {pageNumber}
                                                </a>
                                            );
                                        })}

                                        {currentPage < totalPages ? (
                                            <a
                                                href={`${reviewsRoute}?page=${currentPage + 1}`}
                                                aria-label={tp.nextPageAria}
                                            >
                                                <span
                                                    className="shop-catalog-pagination__nav-arrow"
                                                    aria-hidden="true"
                                                >
                                                    ›
                                                </span>
                                                <span className="shop-catalog-pagination__nav-label">
                                                    {tp.next}
                                                </span>
                                            </a>
                                        ) : (
                                            <span
                                                className="shop-catalog-pagination__page--disabled"
                                                aria-disabled="true"
                                            >
                                                <span
                                                    className="shop-catalog-pagination__nav-arrow"
                                                    aria-hidden="true"
                                                >
                                                    ›
                                                </span>
                                                <span className="shop-catalog-pagination__nav-label">
                                                    {tp.next}
                                                </span>
                                            </span>
                                        )}

                                        <span className="shop-catalog-pagination__status-inline">
                                            {fillShopText(tp.label, {
                                                current: currentPage,
                                                total: totalPages,
                                            })}
                                        </span>
                                    </div>
                                </nav>
                            ) : null}
                        </div>
                    </section>
                </div>

                <aside className="shop-sidebar">
                    <section
                        className="shop-panel"
                        aria-label={t.access.loginTitle}
                    >
                        <div className="shop-panel__titlebar">
                            <span>{t.access.loginTitle}</span>
                            <span>{t.accessPanelRight}</span>
                        </div>

                        <div className="shop-panel__body shop-reviews-sidebar-access">
                            <ReviewAccess locale={locale} />
                        </div>
                    </section>

                    <section className="shop-panel">
                        <div className="shop-panel__titlebar">
                            <span>{t.how.titlebarLeft}</span>
                            <span aria-hidden="true">★</span>
                        </div>

                        <div className="shop-panel__body">
                            <h2 className="shop-reviews-side-heading">
                                {t.how.heading}
                            </h2>

                            <ol className="shop-reviews-steps">
                                {t.how.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ol>
                        </div>
                    </section>

                    <section className="shop-panel">
                        <div className="shop-panel__titlebar">
                            <span>{t.verified.titlebarLeft}</span>
                            <span aria-hidden="true">✓</span>
                        </div>

                        <div className="shop-panel__body">
                            <ul className="shop-note-list">
                                {t.verified.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </section>
                </aside>
            </div>
        </main>
    );
}
