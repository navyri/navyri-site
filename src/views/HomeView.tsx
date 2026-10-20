import Image from "next/image";
import Link from "next/link";
import NowPlaying from "@/components/widgets/NowPlaying";
import TwitchStatus from "@/components/widgets/TwitchStatus";
import VisitorCounter from "@/components/widgets/VisitorCounter";
import RichText from "@/components/RichText";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type HomeViewProps = {
    t: Dictionary;
    locale: Locale;
};

export default function HomeView({ t, locale }: HomeViewProps) {
    return (
        <main className="home-page">
            <div className="home-layout">
                <aside className="home-sidebar">
                    <section className="content-panel profile-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.about}</span>
                        </div>

                        <div className="profile-panel__body">
                            <div className="home-profile-archive">
                                <Image
                                    className="profile-panel__image home-profile-archive__image"
                                    src="/images/avatar/navyri-profile.png"
                                    alt={t.home.profile.avatarAlt}
                                    width={520}
                                    height={520}
                                    priority
                                />

                                <span className="home-profile-archive__code">
                                    {t.home.profile.archiveCode}
                                </span>

                                <span className="home-profile-archive__title">
                                    {t.home.profile.archiveTitle}
                                </span>

                                <span className="home-profile-archive__ratio">
                                    {t.home.profile.archiveRatio}
                                </span>
                            </div>

                            <h2 className="profile-panel__name">
                                {t.home.profile.name}
                            </h2>

                            <dl className="profile-panel__details">
                                {t.home.profile.details.map((detail) => (
                                    <div key={detail.label}>
                                        <dt>{detail.label}</dt>
                                        <dd
                                            className={
                                                detail.active
                                                    ? "profile-panel__active"
                                                    : undefined
                                            }
                                        >
                                            {detail.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </section>

                    <section className="content-panel mini-panel twitch-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.twitch}</span>
                        </div>

                        <div className="mini-panel__body">
                            <TwitchStatus />
                        </div>
                    </section>

                    <section className="content-panel mini-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.interests}</span>
                        </div>

                        <div className="mini-panel__body">
                            {t.home.interests.map((interest) => (
                                <p key={interest}>{interest}</p>
                            ))}
                        </div>
                    </section>
                </aside>

                <div className="home-main-column">
                    <section className="content-panel home-introduction">
                        <div className="introduction-heading">
                            <p className="introduction-heading__update">
                                {t.home.intro.update}
                            </p>

                            <h1 className="introduction-heading__title">
                                {t.home.intro.title}
                            </h1>
                        </div>

                        <div className="panel-body">
                            {t.home.intro.paragraphs.map(
                                (paragraph, paragraphIndex) => (
                                <p key={paragraph}>
                                    <RichText text={paragraph} />

                                    {paragraphIndex ===
                                        t.home.intro.paragraphs.length - 1 && (
                                            <>
                                                {" "}
                                                <Link
                                                    className="home-introduction__link"
                                                    href={localizePath(locale, "/about")}
                                                >
                                                    {t.home.intro.link}
                                                </Link>
                                            </>
                                        )}
                                </p>
                            ))}
                        </div>
                    </section>

                    <section className="content-panel tech-panel">
                        <div className="introduction-heading">
                            <h2 className="introduction-heading__title">
                                {t.home.tech.title}
                            </h2>
                        </div>

                        <div className="tech-panel__body">
                            {t.home.tech.groups.map((group) => (
                                <div className="tech-group" key={group.heading}>
                                    <h3>{group.heading}</h3>

                                    <div className="tech-tags">
                                        {group.tags.map((tag) => (
                                            <span key={tag}>{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>

                <aside className="home-sidebar home-sidebar--right">
                    <section className="content-panel mini-panel visitor-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.visits}</span>
                        </div>

                        <div className="mini-panel__body">
                            <VisitorCounter />
                        </div>
                    </section>

                    <section className="content-panel socials-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.socials}</span>
                        </div>

                        <div className="socials-panel__body">
                            <a
                                href="https://www.twitch.tv/navyri"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.twitch}
                                <span>@navyri</span>
                            </a>

                            <a
                                href="https://www.tiktok.com/@navyri_"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.tiktok}
                                <span>@navyri_</span>
                            </a>

                            <a
                                href="https://www.youtube.com/@navyri"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.youtube}
                                <span>@navyri</span>
                            </a>

                            <a
                                href="https://www.instagram.com/Navyri__"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.instagram}
                                <span>@navyri__</span>
                            </a>

                            <a
                                href="https://discord.com/invite/Aee7t3w"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.discord}
                                <span>{t.home.socials.joinServer}</span>
                            </a>

                            <a
                                href="https://ko-fi.com/navyri"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.kofi}
                                <span>{t.home.socials.supportMe}</span>
                            </a>

                            <a
                                href="https://vgen.co/navyri"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {t.home.socials.vgen}
                                <span>{t.home.socials.commissions}</span>
                            </a>

                            <a href={localizePath(locale, "/contact")}>
                                {t.home.socials.contact}
                                <span>{t.home.socials.contactForm}</span>
                            </a>
                        </div>
                    </section>

                    <section className="content-panel mini-panel commission-status-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.commissionStatus}</span>
                        </div>

                        <div className="mini-panel__body">
                            <p className="status-open">
                                {t.home.commissionStatus.state}
                            </p>

                            <dl className="commission-status-panel__details">
                                <div>
                                    <dt>{t.home.commissionStatus.payments}</dt>
                                    <dd>{t.home.commissionStatus.paymentsValue}</dd>
                                </div>

                                <div>
                                    <dt>{t.home.commissionStatus.delivery}</dt>
                                    <dd>{t.home.commissionStatus.deliveryValue}</dd>
                                </div>
                            </dl>
                        </div>
                    </section>

                    <section className="content-panel mini-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.collection}</span>
                        </div>

                        <div className="mini-panel__body">
                            <p>{t.home.collection}</p>
                        </div>
                    </section>

                    <section className="content-panel mini-panel spotify-panel">
                        <div className="panel-titlebar">
                            <span>{t.home.panels.spotify}</span>
                        </div>

                        <div className="mini-panel__body">
                            <NowPlaying />
                        </div>
                    </section>
                </aside>
            </div>
        </main>
    );
}
