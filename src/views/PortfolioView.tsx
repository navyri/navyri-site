import Link from "next/link";
import {
    getLatestRecordForPath,
    getRecordsForPath,
    hasNewRecordsForPath,
    portfolioDirectories,
} from "@/data/portfolio";
import {
    getDirectoryDescription,
    getDirectoryTitle,
} from "@/i18n/portfolioText";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type PortfolioViewProps = {
    t: Dictionary;
    locale: Locale;
};

export default function PortfolioView({ t, locale }: PortfolioViewProps) {
    const folderCopy = t.portfolio.folder;
    const folderCount = portfolioDirectories.length
        .toString()
        .padStart(2, "0");

    return (
        <main className="portfolio-directory-page">
            <section
                className="portfolio-directory-intro"
                aria-labelledby="portfolio-title"
            >
                <div className="portfolio-directory-intro__titlebar">
                    <span>{t.portfolio.intro.titlebar}</span>
                    <span>{t.portfolio.intro.titlebarMeta}</span>
                </div>

                <div className="portfolio-directory-intro__body">
                    <p className="portfolio-directory-intro__eyebrow">
                        {t.portfolio.intro.eyebrow}
                    </p>

                    <h1 id="portfolio-title">{t.portfolio.intro.title}</h1>

                    <p>
                        {t.portfolio.intro.lead}
                        <br />
                        {t.portfolio.intro.leadSecond}
                    </p>

                    <div className="portfolio-directory-intro__path">
                        <span>{t.portfolio.intro.pathLabel}</span>
                        <strong>/portfolio</strong>
                        <span>
                            {folderCount} {t.portfolio.intro.folders}
                        </span>
                    </div>
                </div>
            </section>

            <section
                className="portfolio-directory"
                aria-labelledby="portfolio-directory-title"
            >
                <div className="portfolio-directory__titlebar">
                    <span id="portfolio-directory-title">
                        {t.portfolio.directory.titlebar}
                    </span>
                    <span>{t.portfolio.directory.titlebarMeta}</span>
                </div>

                <ul className="portfolio-folder-grid">
                    {portfolioDirectories.map((directory) => {
                        const hasSubfolders = Boolean(directory.children?.length);
                        const records = getRecordsForPath(directory.path);
                        const latestRecord = getLatestRecordForPath(directory.path);
                        const hasNewFiles = hasNewRecordsForPath(directory.path);

                        return (
                            <li key={directory.path.join("/")}>
                                <Link
                                    className="portfolio-folder-card"
                                    href={localizePath(
                                        locale,
                                        `/portfolio/${directory.path.join("/")}`,
                                    )}
                                >
                                    <span className="portfolio-folder-card__back-tab">
                                        {directory.code}
                                    </span>

                                    <span className="portfolio-folder-card__front">
                                        <span
                                            className="portfolio-folder-card__topline"
                                            aria-hidden="true"
                                        />

                                        <span className="portfolio-folder-card__body">
                                            <span className="portfolio-folder-card__name">
                                                {getDirectoryTitle(locale, directory)}
                                            </span>

                                            <span className="portfolio-folder-card__description">
                                                {getDirectoryDescription(
                                                    locale,
                                                    directory,
                                                )}
                                            </span>
                                        </span>

                                        <span
                                            className={`portfolio-folder-card__status ${hasSubfolders || records.length > 0
                                                    ? "portfolio-folder-card__status--ready"
                                                    : "portfolio-folder-card__status--empty"
                                                }`}
                                        >
                                            {hasSubfolders
                                                ? `${directory.children?.length
                                                    .toString()
                                                    .padStart(2, "0")} ${folderCopy.subfolders}`
                                                : records.length > 0
                                                    ? `${records.length
                                                        .toString()
                                                        .padStart(2, "0")} ${folderCopy.publicFiles}`
                                                    : folderCopy.noPublicFiles}
                                        </span>

                                        {!hasSubfolders && latestRecord && (
                                            <span className="portfolio-folder-card__updated">
                                                {folderCopy.latest} /{" "}
                                                {t.portfolio.months[latestRecord.month]}{" "}
                                                {latestRecord.year}
                                            </span>
                                        )}

                                        {hasNewFiles && (
                                            <span className="portfolio-folder-card__new">
                                                {folderCopy.newFiles}
                                            </span>
                                        )}
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <aside
                className="portfolio-directory-note"
                aria-label={t.portfolio.archiveLabel}
            >
                <div>
                    <span className="portfolio-directory-note__label">
                        {t.portfolio.note.label}
                    </span>

                    <p>
                        {t.portfolio.note.text}
                        <br />
                        {t.portfolio.note.second}
                    </p>
                </div>

                <Link
                    className="portfolio-directory-note__action"
                    href={localizePath(locale, "/commissions")}
                >
                    {t.portfolio.note.action}
                </Link>
            </aside>
        </main>
    );
}
