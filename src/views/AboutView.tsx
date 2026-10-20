import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import RichText from "@/components/RichText";
import NowPlaying from "@/components/widgets/NowPlaying";
import SpotifyPlaylistEmbed from "@/components/widgets/SpotifyPlaylistEmbed";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

const favoriteGames = [
    "Fatal Frame",
    "Valorant",
    "Elden Ring Nightreign",
    "Alice: Madness Returns",
    "Silent Hill f",
    "Dead by Daylight",
    "Identity V",
    "Warframe",
    "Arknights: Endfield",
    "Minecraft",
    "Fortnite",
    "Stardew Valley",
    "The Coffin of Andy and Leyley",
    "Sims 4"
];

const wantToPlayGames = [
    "Bayoneta",
    "Lies of P",
    "Devil May Cry 5",
    "NieR:Automata™",
    "Elden Ring",
    "Tomb Raider Series",
    "Tormented Souls",
    "Resident Evil series",
    "Final Fantasy",
    "Dark Souls franchise",
    "Catherine Classic",
    "Gris",
    "Horizon Zero Dawn™",
    "Omori",
    "Lost Ruins",
    "Shady Part of Me",
    "Sekiro™: Shadows Die Twice",
];

const gameWishlist = [
    "Final Fantasy VII Rebirth",
    "The Last of Us™ Part I",
    "Clair Obscur: Expedition 33",
    "Mudborne: Frog Management Sim",
    "Doloc Town",
    "Fields of Mistria",
    "Celeste",
    "Neverway",
    "NEEDY STREAMER OVERLOAD",
    "SILENT HILL 2",
];

const favoriteAnime = [
    "Ao Haru Ride",
    "Kimi ni Todoke",
    "Toradora!",
    "Tamako Market",
    "Kyoukai no Kanata",
    "Sword Art Online",
    "Shigatsu wa Kimi no Uso",
    "Kotoura-san",
    "Diabolik Lovers",
    "Mahou Shoujo Madoka★Magica",
    "Owari no Seraph",
    "Mahou Shoujo Site",
    "Yuuki Yuuna wa Yuusha de Aru",
    "Noragami",
    "Violet Evergarden",
    "Sakurasou no Pet na Kanojo",
    "Mirai Nikki",
    "Death Note",
    "Kimi no Na wa.",
    "Plastic Memories",
    "Hotarubi no Mori e",
    "Mekakucity Actors",
    "Charlotte",
    "Another",
    "Koe no Katachi",
    "Howl no Ugoku Shiro",
    "Tonari no Totoro",
    "Sousou no Frieren",
];

type AboutCopy = Dictionary["about"];

type AboutViewProps = {
    copy: AboutCopy;
    locale: Locale;
};

type SlotCopy = AboutCopy["slots"]["process"];
type LinkGroup = AboutCopy["links"]["groups"][number];
type LinkItem = LinkGroup["items"][number];

function ArchiveSlot({
    slot,
    ratio,
    pending,
}: {
    slot: SlotCopy;
    ratio: string;
    pending: AboutCopy["pending"];
}) {
    return (
        <div className={`archive-slot archive-slot--${ratio}`}>
            <span className="archive-slot__code">{slot.code}</span>

            <div className="archive-slot__center">
                <span className="archive-slot__mark">+</span>
                <strong>{pending.title}</strong>
                <span>{pending.note}</span>
            </div>

            <span className="archive-slot__title">{slot.title}</span>
            <span className="archive-slot__ratio">{ratio}</span>
        </div>
    );
}

function ExternalLinkList({
    links,
    locale,
}: {
    links: LinkItem[];
    locale: Locale;
}) {
    return (
        <div className="about-link-list">
            {links.map((link) => {
                const isExternal = link.href.startsWith("http");

                if (!isExternal) {
                    return (
                        <Link
                            key={link.label}
                            className="about-link-list__item retro-underline"
                            href={localizePath(locale, link.href)}
                        >
                            <span>{link.label}</span>
                            <span>{link.value}</span>
                        </Link>
                    );
                }

                return (
                    <a
                        key={link.label}
                        className="about-link-list__item retro-underline"
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                    >
                        <span>{link.label}</span>
                        <span>{link.value}</span>
                    </a>
                );
            })}
        </div>
    );
}

function Lines({ lines }: { lines: string[] }) {
    return (
        <>
            {lines.map((line, index) => (
                <Fragment key={line}>
                    {index > 0 && <br />}
                    {line}
                </Fragment>
            ))}
        </>
    );
}

export default function AboutView({ copy, locale }: AboutViewProps) {
    return (
        <main className="about-page">
            <section className="content-panel about-archive-header">
                <div className="introduction-heading">
                    <p className="introduction-heading__update">
                        {copy.update}
                    </p>

                    <h1 className="introduction-heading__title">
                        {copy.title}
                    </h1>
                </div>

                <div className="about-archive-header__content">
                    <div className="about-fullbody-portrait">
                        <Image
                            className="about-fullbody-portrait__image"
                            src="/images/avatar/navyri-profile-fullbody.png"
                            alt={copy.portrait.alt}
                            fill
                            priority
                            sizes="(max-width: 680px) min(100vw - 3rem, 16rem), (max-width: 920px) 30vw, 18vw"
                        />

                        <span className="about-fullbody-portrait__code">
                            {copy.portrait.code}
                        </span>

                        <span className="about-fullbody-portrait__title">
                            {copy.portrait.title}
                        </span>

                        <span className="about-fullbody-portrait__ratio">
                            {copy.portrait.ratio}
                        </span>
                    </div>

                    <div className="about-archive-header__text">
                        <p className="about-archive-header__lead">
                            {copy.lead}
                        </p>

                        {copy.intro.map((paragraph) => (
                            <p key={paragraph}>
                                <RichText text={paragraph} />
                            </p>
                        ))}
                    </div>

                    <div className="about-archive-header__side">
                        <div className="about-secondary-portrait">
                            <Image
                                className="about-secondary-portrait__image"
                                src="/images/avatar/navyri-profile-2.png"
                                alt={copy.secondaryPortrait.alt}
                                fill
                                sizes="(max-width: 680px) 45vw, (max-width: 920px) 30vw, 14vw"
                            />

                            <span
                                className="about-secondary-portrait__texture"
                                aria-hidden="true"
                            />

                            <span className="about-secondary-portrait__code">
                                {copy.secondaryPortrait.code}
                            </span>

                            <span className="about-secondary-portrait__title">
                                {copy.secondaryPortrait.title}
                            </span>

                            <span className="about-secondary-portrait__ratio">
                                {copy.secondaryPortrait.ratio}
                            </span>
                        </div>

                        <div className="about-side-note">
                            <span>{copy.sideNote.label}</span>
                            <p>{copy.sideNote.text}</p>
                        </div>

                        <div className="about-quick-file">
                            <p className="about-panel__label">
                                {copy.quickFile.label}
                            </p>

                            <dl className="about-details">
                                {copy.quickFile.details.map((detail) => (
                                    <div key={detail.term}>
                                        <dt>{detail.term}</dt>

                                        <dd
                                            className={
                                                detail.accent
                                                    ? "about-details__open"
                                                    : undefined
                                            }
                                        >
                                            {detail.description}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                </div>
            </section>

            <section className="about-split-section">
                <div className="about-process-capture">
                    <ArchiveSlot
                        slot={copy.slots.process}
                        ratio="landscape"
                        pending={copy.pending}
                    />
                </div>

                <section className="content-panel about-section about-split-section__panel">
                    <div className="panel-titlebar">
                        <span>{copy.artistNotes.title}</span>
                        <span>{copy.artistNotes.subtitle}</span>
                    </div>

                    <div className="about-section__body">
                        {copy.artistNotes.paragraphs.map((paragraph) => (
                            <p key={paragraph}>
                                <RichText text={paragraph} />
                            </p>
                        ))}

                        <Link
                            className="archive-action-link"
                            href={localizePath(locale, "/commissions")}
                        >
                            {copy.artistNotes.action}{" "}
                            <span aria-hidden="true">↗</span>
                        </Link>
                    </div>
                </section>
            </section>

            <section className="about-split-section about-split-section--reverse">
                <section className="content-panel about-section about-split-section__panel">
                    <div className="panel-titlebar">
                        <span>{copy.collectionArchive.title}</span>
                        <span>{copy.collectionArchive.subtitle}</span>
                    </div>

                    <div className="about-section__body">
                        {copy.collectionArchive.paragraphs.map((paragraph) => (
                            <p key={paragraph}>
                                <RichText text={paragraph} />
                            </p>
                        ))}

                        <a
                            className="archive-action-link"
                            href="https://mary-collectors.notion.site/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            {copy.collectionArchive.action}{" "}
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>
                </section>

                <ArchiveSlot
                    slot={copy.slots.collection}
                    ratio="landscape"
                    pending={copy.pending}
                />
            </section>

            <section className="content-panel about-section">
                <div className="panel-titlebar">
                    <span>{copy.likes.title}</span>
                    <span>{copy.likes.subtitle}</span>
                </div>

                <div className="about-section__body">
                    <div className="about-tags">
                        {copy.likes.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                        ))}
                    </div>
                </div>
            </section>

            <section className="about-game-section">
                <ArchiveSlot
                    slot={copy.slots.game}
                    ratio="game"
                    pending={copy.pending}
                />

                <section className="content-panel about-section about-game-section__panel">
                    <div className="panel-titlebar">
                        <span>{copy.games.title}</span>

                        <a
                            className="about-game-section__steam-link"
                            href="https://steamcommunity.com/id/1tsNavy/"
                            target="_blank"
                            rel="noreferrer"
                        >
                            {copy.games.steamLink}{" "}
                            <span aria-hidden="true">↗</span>
                        </a>
                    </div>

                    <div className="about-section__body">
                        <p>{copy.games.intro}</p>

                        <div className="about-subsection">
                            <p className="about-panel__label">
                                {copy.games.favorite.label}
                            </p>

                            <p className="about-game-section__note">
                                {copy.games.favorite.note}
                            </p>

                            <div className="about-tags about-tags--games">
                                {favoriteGames.map((game) => (
                                    <span key={game}>{game}</span>
                                ))}
                            </div>
                        </div>

                        <div className="about-subsection">
                            <p className="about-panel__label">
                                {copy.games.wantToPlay.label}
                            </p>

                            <p className="about-game-section__note">
                                {copy.games.wantToPlay.note}
                            </p>

                            {wantToPlayGames.length > 0 ? (
                                <div className="about-tags about-tags--want-to-play">
                                    {wantToPlayGames.map((game) => (
                                        <span key={game}>{game}</span>
                                    ))}
                                </div>
                            ) : (
                                <p className="about-game-section__empty">
                                    {copy.games.wantToPlay.empty}
                                </p>
                            )}
                        </div>

                        <div className="about-subsection">
                            <p className="about-panel__label">
                                {copy.games.wishlist.label}
                            </p>

                            <p className="about-game-section__note">
                                {copy.games.wishlist.note}
                            </p>

                            <div className="about-tags about-tags--wishlist">
                                {gameWishlist.map((game) => (
                                    <span key={game}>{game}</span>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            </section>

            <section className="content-panel about-section about-anime-section">
                <div className="panel-titlebar">
                    <span>{copy.anime.title}</span>
                    <span>{copy.anime.subtitle}</span>
                </div>

                <div className="about-section__body">
                    <p>{copy.anime.intro}</p>

                    <ArchiveSlot
                        slot={copy.slots.media}
                        ratio="strip"
                        pending={copy.pending}
                    />

                    <div className="about-tags about-tags--anime">
                        {favoriteAnime.map((anime) => (
                            <span key={anime}>{anime}</span>
                        ))}
                    </div>
                </div>
            </section>

            <section className="about-media-setup-layout">
                <section className="content-panel about-section about-music-panel">
                    <div className="panel-titlebar">
                        <span>{copy.music.title}</span>
                        <span>{copy.music.subtitle}</span>
                    </div>

                    <div className="about-section__body">
                        <p>{copy.music.intro}</p>

                        <div className="spotify-playlist-preview">
                            <div className="spotify-playlist-preview__bar">
                                <span>{copy.music.playlistCode}</span>

                                <a
                                    className="spotify-playlist-preview__open"
                                    href="https://open.spotify.com/playlist/3uBNKhJx8dcLKDhTQBmIJw?si=a19ae1a195fa413c"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {copy.music.openInSpotify}
                                </a>
                            </div>

                            <SpotifyPlaylistEmbed />
                        </div>

                        <div className="about-section__action">
                            <a
                                className="archive-action-link"
                                href="https://open.spotify.com/user/mary_san2005?nd=1&dlsi=371d8bcd5b7e468c"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {copy.music.profileAction}{" "}
                                <span aria-hidden="true">↗</span>
                            </a>
                        </div>
                    </div>
                </section>

                <div className="about-media-setup-layout__right">
                    <section className="content-panel about-section now-playing-panel">
                        <div className="panel-titlebar">
                            <span>{copy.nowPlaying.title}</span>
                            <span>{copy.nowPlaying.subtitle}</span>
                        </div>

                        <div className="now-playing-panel__body">
                            <NowPlaying />
                        </div>
                    </section>

                    <section className="content-panel about-section about-setup-panel">
                        <div className="panel-titlebar">
                            <span>{copy.setup.title}</span>
                            <span>{copy.setup.subtitle}</span>
                        </div>

                        <div className="about-section__body">
                            <p className="about-panel__label">
                                {copy.setup.laptopLabel}
                            </p>

                            <p>
                                <Lines lines={copy.setup.laptopLines} />
                            </p>

                            <p className="about-panel__label">
                                {copy.setup.hardwareLabel}
                            </p>

                            <p>
                                <Lines lines={copy.setup.hardwareLines} />
                            </p>
                        </div>
                    </section>
                </div>
            </section>

            <section className="content-panel about-section about-links-panel">
                <div className="panel-titlebar">
                    <span>{copy.links.title}</span>
                    <span>{copy.links.subtitle}</span>
                </div>

                <div className="about-links-panel__body">
                    {copy.links.groups.map((group) => (
                        <section
                            className="about-links-group about-links-group--framed"
                            key={group.heading}
                        >
                            <h2>{group.heading}</h2>

                            <ExternalLinkList
                                links={group.items}
                                locale={locale}
                            />
                        </section>
                    ))}
                </div>
            </section>
        </main>
    );
}
