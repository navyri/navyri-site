import Image from "next/image";
import ContactForm from "@/components/contact/ContactForm";
import ContactSchedule from "@/components/contact/ContactSchedule";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type ContactViewProps = {
    t: Dictionary;
    locale: Locale;
};

export default function ContactView({ t, locale }: ContactViewProps) {
    const contact = t.contact;

    const contactChannels = [
        {
            label: contact.channels.email,
            value: "navyricomms@gmail.com",
            href: "mailto:navyricomms@gmail.com",
        },
        {
            label: contact.channels.discord,
            value: "Navyri",
        },
        {
            label: contact.channels.tiktok,
            value: "@navyri_",
            href: "https://www.tiktok.com/@navyri_",
        },
        {
            label: contact.channels.instagram,
            value: "@Navyri__",
            href: "https://www.instagram.com/Navyri__",
        },
        {
            label: contact.channels.vgen,
            value: "vgen.co/navyri",
            href: "https://vgen.co/navyri",
        },
        {
            label: contact.channels.kofi,
            value: "ko-fi.com/navyri",
            href: "https://ko-fi.com/navyri",
        },
    ];

    return (
        <main className="contact-page">
            <section
                className="contact-layout"
                aria-label={contact.channelsLabel}
            >
                <div className="contact-main">
                    <section
                        className="contact-intro"
                        aria-labelledby="contact-title"
                    >
                        <div className="contact-intro__titlebar">
                            <span>{contact.intro.titlebar}</span>
                            <span>{contact.intro.titlebarMeta}</span>
                        </div>

                        <div className="contact-intro__body">
                            <p className="contact-intro__eyebrow">
                                {contact.intro.eyebrow}
                            </p>
                            <h1 id="contact-title">{contact.intro.title}</h1>
                            <p>{contact.intro.text}</p>
                        </div>
                    </section>

                    <section className="contact-panel">
                        <div className="contact-panel__titlebar">
                            <span>{contact.notes.titlebar}</span>
                            <span>{contact.notes.titlebarMeta}</span>
                        </div>

                        <div className="contact-panel__body">
                            <ul className="contact-note-list">
                                {contact.notes.items.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <article className="contact-panel contact-panel--form">
                        <div className="contact-panel__titlebar">
                            <span>{contact.formPanel.titlebar}</span>
                            <span>{contact.formPanel.titlebarMeta}</span>
                        </div>

                        <div className="contact-panel__body">
                            <ContactForm />
                        </div>
                    </article>
                </div>

                <aside className="contact-sidebar">
                    <section className="contact-panel">
                        <div className="contact-panel__titlebar">
                            <span>{contact.directChannels.titlebar}</span>
                            <span>{contact.directChannels.titlebarMeta}</span>
                        </div>

                        <div className="contact-panel__body">
                            <ul className="contact-channel-list">
                                {contactChannels.map((channel) => (
                                    <li key={channel.label}>
                                        <span>{channel.label}</span>

                                        {channel.href ? (
                                            <a
                                                href={channel.href}
                                                target="_blank"
                                                rel="noreferrer"
                                            >
                                                {channel.value}
                                            </a>
                                        ) : (
                                            <strong>{channel.value}</strong>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    <ContactSchedule />

                    <section
                        className="contact-panel contact-operator-panel"
                        aria-labelledby="contact-operator-title"
                    >
                        <div className="contact-panel__titlebar">
                            <span>{contact.operator.titlebar}</span>
                            <span>{contact.operator.titlebarMeta}</span>
                        </div>

                        <div className="contact-panel__body contact-operator-panel__body">
                            <div className="home-profile-archive contact-operator-panel__archive">
                                <Image
                                    className="profile-panel__image home-profile-archive__image contact-operator-panel__image"
                                    src="/images/avatar/navyri-contact-portrait.png"
                                    alt={contact.operator.portraitAlt}
                                    width={300}
                                    height={300}
                                />

                                <span className="home-profile-archive__code">
                                    {contact.operator.archiveCode}
                                </span>

                                <span className="home-profile-archive__title">
                                    {contact.operator.archiveTitle}
                                </span>

                                <span className="home-profile-archive__ratio">
                                    {contact.operator.archiveRatio}
                                </span>
                            </div>

                            <div className="contact-operator-panel__details">
                                <div className="contact-operator-panel__identity">
                                    <p className="contact-operator-panel__eyebrow">
                                        {contact.operator.eyebrow}
                                    </p>

                                    <h2 id="contact-operator-title">
                                        {contact.operator.name}
                                    </h2>

                                    <p className="contact-operator-panel__availability">
                                        <span aria-hidden="true" />
                                        {contact.operator.availability}
                                    </p>
                                </div>

                                <dl className="contact-operator-panel__meta">
                                    <div>
                                        <dt>{contact.operator.replyWindow}</dt>
                                        <dd>{contact.operator.replyWindowValue}</dd>
                                    </div>

                                    <div>
                                        <dt>{contact.operator.baseSignal}</dt>
                                        <dd>{contact.operator.baseSignalValue}</dd>
                                    </div>
                                </dl>
                            </div>
                        </div>
                    </section>

                    <section className="contact-panel contact-panel--status">
                        <div className="contact-panel__titlebar">
                            <span>{contact.status.titlebar}</span>
                            <span>{contact.status.titlebarMeta}</span>
                        </div>

                        <div className="contact-panel__body contact-status-panel__body">
                            <div className="contact-status-panel__signal">
                                <span
                                    className="contact-status-panel__lamp"
                                    aria-hidden="true"
                                />

                                <div>
                                    <strong>{contact.status.strong}</strong>
                                    <span>{contact.status.meta}</span>
                                </div>
                            </div>

                            <div className="contact-status-panel__message">
                                <p className="contact-status-panel__label">
                                    {contact.status.nextLabel}
                                </p>

                                <p>{contact.status.nextText}</p>
                            </div>

                            <div className="contact-status-panel__resources">
                                <p className="contact-status-panel__label">
                                    {contact.status.beforeLabel}
                                </p>

                                <div className="contact-status__actions">
                                    <a
                                        className="archive-action-link"
                                        href={localizePath(locale, "/commissions")}
                                    >
                                        {contact.status.commissionInfo}
                                        <span aria-hidden="true">↗</span>
                                    </a>

                                    <a
                                        className="archive-action-link"
                                        href={localizePath(locale, "/terms")}
                                    >
                                        {contact.status.termsInfo}
                                        <span aria-hidden="true">↗</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </section>
                </aside>
            </section>
        </main>
    );
}
