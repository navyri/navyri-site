import Link from "next/link";
import { notFound } from "next/navigation";
import ProtectedImage from "@/components/portfolio/ProtectedImage";
import TimelineIndex from "@/components/portfolio/TimelineIndex";
import {
    getDirectoryByPath,
    getGroupedRecords,
    getLatestRecordForPath,
    getRecordsForPath,
    hasNewRecordsForPath,
    type ClientRecord,
} from "@/data/portfolio";
import {
    getDirectoryDescription,
    getDirectoryTitle,
    getRecordAlt,
    getRecordTitle,
    getRecordType,
} from "@/i18n/portfolioText";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type PortfolioFolderViewProps = {
    folder: string[];
    t: Dictionary;
    locale: Locale;
};

function ClientLabel({
    client,
    serviceSampleLabel,
}: {
    client: ClientRecord | null;
    serviceSampleLabel: string;
}) {
    if (!client) {
        return (
            <span className="portfolio-record__client-value">
                {serviceSampleLabel}
            </span>
        );
    }

    if (!client.url) {
        return (
            <span className="portfolio-record__client-value">{client.label}</span>
        );
    }

    return (
        <a
            className="portfolio-record__client-link"
            href={client.url}
            target="_blank"
            rel="noreferrer"
        >
            {client.label}
        </a>
    );
}

export default async function PortfolioFolderView({
    folder,
    t,
    locale,
}: PortfolioFolderViewProps) {
    const folderCopy = t.portfolio.folder;
    const directory = getDirectoryByPath(folder);

    if (!directory) {
        notFound();
    }

    const hasSubfolders = Boolean(directory.children?.length);
    const records = getRecordsForPath(folder);
    const groupedRecords = getGroupedRecords(records);
    const years = Object.keys(groupedRecords)
        .map(Number)
        .sort((first, second) => second - first);
    const hasRecords = records.length > 0;
    const recordCount = records.length.toString().padStart(2, "0");
    const dateRange = hasRecords
        ? `${years.at(-1)}—${years[0]}`
        : folderCopy.datedRecordsFallback;
    const parentPath = folder.slice(0, -1);
    const backHref =
        parentPath.length > 0
            ? `/portfolio/${parentPath.join("/")}`
            : "/portfolio";
    const folderKey = folder.join("-");
    const directoryTitle = getDirectoryTitle(locale, directory);

    return (
        <main className="portfolio-folder-page">
            <nav
                className="portfolio-folder-page__pathbar"
                aria-label={folderCopy.pathLabel}
            >
                <Link href={localizePath(locale, "/portfolio")}>
                    {folderCopy.pathLabel}
                </Link>

                {folder.map((segment, index) => {
                    const currentPath = folder.slice(0, index + 1);
                    const currentDirectory = getDirectoryByPath(currentPath);

                    if (!currentDirectory) {
                        return null;
                    }

                    const isCurrent = index === folder.length - 1;
                    const href = localizePath(
                        locale,
                        `/portfolio/${currentPath.join("/")}`,
                    );

                    return (
                        <span
                            key={currentPath.join("/")}
                            className="portfolio-path-item"
                        >
                            <span aria-hidden="true">/</span>
                            {isCurrent ? (
                                <strong>
                                    {getDirectoryTitle(locale, currentDirectory)}
                                </strong>
                            ) : (
                                <Link href={href}>
                                    {getDirectoryTitle(locale, currentDirectory)}
                                </Link>
                            )}
                        </span>
                    );
                })}
            </nav>

            <article className="portfolio-folder-view">
                <div className="portfolio-folder-view__tab" aria-hidden="true">
                    {directory.code}
                </div>

                <header className="portfolio-folder-view__header">
                    <div>
                        <p>
                            {directory.code} /{" "}
                            {hasSubfolders
                                ? folderCopy.directorySuffix
                                : folderCopy.timelineSuffix}
                        </p>

                        <h1>~ {directoryTitle} ~</h1>

                        <span>{getDirectoryDescription(locale, directory)}</span>
                    </div>

                    <div className="portfolio-folder-view__meta">
                        {hasSubfolders ? (
                            <>
                                <span>
                                    {directory.children?.length
                                        .toString()
                                        .padStart(2, "0")}{" "}
                                    {folderCopy.subfolders}
                                </span>
                                <span>{folderCopy.directoryView}</span>
                            </>
                        ) : (
                            <>
                                <span>
                                    {hasRecords
                                        ? `${recordCount} ${folderCopy.publicFiles}`
                                        : folderCopy.noPublicFiles}
                                </span>
                                <span>{dateRange}</span>
                            </>
                        )}
                    </div>
                </header>

                {hasSubfolders ? (
                    <div className="portfolio-folder-view__directory">
                        <ul className="portfolio-folder-grid portfolio-folder-grid--nested">
                            {directory.children?.map((child) => {
                                const childRecords = getRecordsForPath(child.path);
                                const childHasRecords = childRecords.length > 0;
                                const latestRecord =
                                    getLatestRecordForPath(child.path);
                                const hasNewFiles =
                                    hasNewRecordsForPath(child.path);

                                return (
                                    <li key={child.path.join("/")}>
                                        <Link
                                            className="portfolio-folder-card"
                                            href={localizePath(
                                                locale,
                                                `/portfolio/${child.path.join("/")}`,
                                            )}
                                        >
                                            <span className="portfolio-folder-card__back-tab">
                                                {child.code}
                                            </span>

                                            <span className="portfolio-folder-card__front">
                                                <span
                                                    className="portfolio-folder-card__topline"
                                                    aria-hidden="true"
                                                />

                                                <span className="portfolio-folder-card__body">
                                                    <span className="portfolio-folder-card__name">
                                                        {getDirectoryTitle(
                                                            locale,
                                                            child,
                                                        )}
                                                    </span>

                                                    <span className="portfolio-folder-card__description">
                                                        {getDirectoryDescription(
                                                            locale,
                                                            child,
                                                        )}
                                                    </span>
                                                </span>

                                                <span
                                                    className={`portfolio-folder-card__status ${childHasRecords
                                                            ? "portfolio-folder-card__status--ready"
                                                            : "portfolio-folder-card__status--empty"
                                                        }`}
                                                >
                                                    {childHasRecords
                                                        ? `${childRecords.length
                                                            .toString()
                                                            .padStart(2, "0")} ${folderCopy.publicFiles}`
                                                        : folderCopy.noPublicFiles}
                                                </span>

                                                {latestRecord && (
                                                    <span className="portfolio-folder-card__updated">
                                                        {folderCopy.latest} /{" "}
                                                        {t.portfolio.months[
                                                            latestRecord.month
                                                        ]}{" "}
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
                    </div>
                ) : hasRecords ? (
                    <div className="portfolio-folder-view__body">
                        <TimelineIndex
                            years={years}
                            folderKey={folderKey}
                            label={folderCopy.timelineLabel.replace(
                                "{title}",
                                directoryTitle,
                            )}
                        />

                        {years.map((year, index) => (
                            <details
                                className="portfolio-year-group"
                                id={`${folderKey}-${year}`}
                                key={year}
                                open={index === 0}
                            >
                                <summary className="portfolio-year-group__heading">
                                    <span
                                        className="portfolio-year-group__marker"
                                        aria-hidden="true"
                                    />

                                    <h2>{year}</h2>

                                    <span>
                                        {groupedRecords[year].length
                                            .toString()
                                            .padStart(2, "0")}{" "}
                                        {folderCopy.files}
                                    </span>
                                </summary>

                                <ul className="portfolio-record-grid">
                                    {groupedRecords[year].map((record) => (
                                        <li
                                            className="portfolio-record"
                                            key={record.id}
                                        >
                                            <div className="portfolio-record__titlebar">
                                                <div>
                                                    <span>
                                                        {folderCopy.clientFile}
                                                    </span>
                                                    <ClientLabel
                                                        client={record.client}
                                                        serviceSampleLabel={
                                                            folderCopy.serviceSample
                                                        }
                                                    />
                                                </div>

                                                <div>
                                                    <span>{folderCopy.date}</span>
                                                    <strong>
                                                        {t.portfolio.months[
                                                            record.month
                                                        ]}{" "}
                                                        / {record.year}
                                                    </strong>
                                                </div>
                                            </div>

                                            <div className="portfolio-record__media">
                                                <ProtectedImage
                                                    className="portfolio-record__image portfolio-record__image--dark"
                                                    src={record.media.dark}
                                                    alt={getRecordAlt(
                                                        locale,
                                                        record,
                                                    )}
                                                    width={2048}
                                                    height={1249}
                                                    sizes="(max-width: 680px) 100vw, (max-width: 920px) 50vw, 33vw"
                                                />

                                                <ProtectedImage
                                                    className="portfolio-record__image portfolio-record__image--light"
                                                    src={record.media.light}
                                                    alt=""
                                                    aria-hidden="true"
                                                    width={2048}
                                                    height={1249}
                                                    sizes="(max-width: 680px) 100vw, (max-width: 920px) 50vw, 33vw"
                                                />
                                            </div>

                                            <div className="portfolio-record__footer">
                                                <span>
                                                    {getRecordType(locale, record)}
                                                </span>

                                                <p>
                                                    {getRecordTitle(locale, record)}
                                                </p>

                                                {record.client?.platform && (
                                                    <span className="portfolio-record__platform">
                                                        {record.client.platform}
                                                    </span>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </details>
                        ))}
                    </div>
                ) : (
                    <div className="portfolio-folder-view__empty">
                        <span>{folderCopy.emptyStatus}</span>

                        <h2>{folderCopy.emptyTitle}</h2>

                        <p>{folderCopy.emptyText}</p>
                    </div>
                )}
            </article>

            <aside
                className="portfolio-folder-page__footer"
                aria-label={folderCopy.footerTitle}
            >
                <div>
                    <span>{folderCopy.footerTitle}</span>

                    <p>{folderCopy.footerText}</p>
                </div>

                <Link href={localizePath(locale, backHref)}>
                    {folderCopy.backLink}
                </Link>
            </aside>
        </main>
    );
}
