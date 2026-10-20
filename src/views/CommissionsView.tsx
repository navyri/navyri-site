import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type CommissionsViewProps = {
    t: Dictionary;
    locale: Locale;
};

function ServicePreview({
    image,
    alt,
    code,
    title,
    sampleLabel,
}: {
    image: string;
    alt: string;
    code: string;
    title: string;
    sampleLabel: string;
}) {
    return (
        <div className="commission-service__preview commission-service__preview--protected">
            <Image
                className="commission-service__image"
                src={image}
                alt={alt}
                fill
                sizes="(max-width: 680px) 100vw, (max-width: 920px) 42vw, 31vw"
                draggable={false}
            />

            <span className="commission-service__texture" aria-hidden="true" />
            <span className="commission-service__code">{code}</span>
            <span className="commission-service__caption">{title}</span>
            <span className="commission-service__ratio">{sampleLabel}</span>
        </div>
    );
}

export default function CommissionsView({ t, locale }: CommissionsViewProps) {
    const intro = t.commissions.intro;
    const guidelines = t.commissions.guidelines;
    const serviceArchive = t.commissions.serviceArchive;
    const customRequests = t.commissions.customRequests;
    const process = t.commissions.process;
    const payment = t.commissions.payment;

    return (
        <main className="commissions-page">
            <section className="content-panel commissions-intro">
                <div className="introduction-heading">
                    <p className="introduction-heading__update">
                        {intro.update}
                    </p>

                    <h1 className="introduction-heading__title">
                        {intro.title}
                    </h1>
                </div>

                <div className="commissions-intro__body">
                    <div className="commissions-intro__status">
                        <span className="commissions-intro__status-label">
                            {intro.statusLabel}
                        </span>
                        <strong>{intro.status}</strong>
                        <span>{intro.statusMeta}</span>
                    </div>

                    <div className="commissions-intro__copy">
                        <p>{intro.paragraphs[0]}</p>

                        <p>{intro.paragraphs[1]}</p>

                        <div className="commissions-intro__actions">
                            <Link
                                className="archive-action-link"
                                href={localizePath(locale, "/contact")}
                            >
                                {intro.requestAction}{" "}
                                <span aria-hidden="true">↗</span>
                            </Link>

                            <a
                                className="archive-action-link"
                                href="https://discord.com/invite/Aee7t3w"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {intro.discordAction}{" "}
                                <span aria-hidden="true">↗</span>
                            </a>

                            <Link
                                className="archive-action-link"
                                href={localizePath(locale, "/terms")}
                            >
                                {intro.termsAction} <span aria-hidden="true">↗</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <section className="content-panel commissions-section">
                <div className="panel-titlebar">
                    <span>{guidelines.titlebar}</span>
                    <span>{guidelines.titlebarMeta}</span>
                </div>

                <div className="commissions-section__body commission-guidelines">
                    <p className="commissions-section__lead">
                        {guidelines.lead}
                    </p>

                    <div className="commission-guidelines__grid">
                        <section className="commission-guidelines__group commission-guidelines__group--yes">
                            <h2>{guidelines.canDraw}</h2>
                            <div className="about-tags">
                                {guidelines.canDrawItems.map((item) => (
                                    <span key={item}>{item}</span>
                                ))}
                            </div>
                        </section>

                        <section className="commission-guidelines__group commission-guidelines__group--ask">
                            <h2>{guidelines.ask}</h2>
                            <div className="about-tags">
                                {guidelines.askItems.map((item) => (
                                    <span key={item}>{item}</span>
                                ))}
                            </div>
                        </section>

                        <section className="commission-guidelines__group commission-guidelines__group--no">
                            <h2>{guidelines.cannot}</h2>
                            <div className="about-tags">
                                {guidelines.cannotItems.map((item) => (
                                    <span key={item}>{item}</span>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </section>

            <section className="content-panel commissions-section">
                <div className="panel-titlebar">
                    <span>{serviceArchive.titlebar}</span>
                    <span>{serviceArchive.titlebarMeta}</span>
                </div>

                <div className="commissions-section__body">
                    <p className="commissions-section__lead">
                        {serviceArchive.lead}
                    </p>

                    <div className="commission-service-list">
                        {serviceArchive.services.map((service) => (
                            <article className="commission-service" key={service.id}>
                                <ServicePreview
                                    image={service.image}
                                    alt={service.alt}
                                    code={service.code}
                                    title={service.title}
                                    sampleLabel={serviceArchive.sampleLabel}
                                />

                                <div className="commission-service__details">
                                    <div className="commission-service__heading">
                                        <h2>{service.title}</h2>
                                        <span>{service.price}</span>
                                    </div>

                                    <p>{service.description}</p>

                                    <ul>
                                        {service.details.map((detail) => (
                                            <li key={detail}>{detail}</li>
                                        ))}
                                    </ul>

                                    <Link
                                        className="commission-service__terms-link"
                                        href={localizePath(locale, "/terms")}
                                    >
                                        {serviceArchive.termsLink}{" "}
                                        <span aria-hidden="true">↗</span>
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            <section className="content-panel commissions-section">
                <div className="panel-titlebar">
                    <span>{customRequests.titlebar}</span>
                    <span>{customRequests.titlebarMeta}</span>
                </div>

                <div className="commissions-section__body">
                    <p className="commissions-section__lead">
                        {customRequests.lead}
                        <br />
                        {customRequests.leadSecond}
                    </p>

                    <div className="commission-request-grid">
                        {customRequests.items.map((request, index) => (
                            <Link
                                className="commission-request-card"
                                href={localizePath(locale, "/contact")}
                                key={request}
                                aria-label={customRequests.requestLabel.replace(
                                    "{item}",
                                    request,
                                )}
                            >
                                <span className="commission-request-card__topline">
                                    <span className="commission-request-card__file">
                                        FILE / {String(index + 7).padStart(2, "0")}
                                    </span>

                                    <span className="commission-request-card__status">
                                        {customRequests.status}{" "}
                                        <span aria-hidden="true">↗</span>
                                    </span>
                                </span>

                                <span className="commission-request-card__title">
                                    {request}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            <section className="commissions-bottom-grid">
                <section className="content-panel commissions-section commission-process-panel">
                    <div className="panel-titlebar">
                        <span>{process.titlebar}</span>
                        <span>{process.titlebarMeta}</span>
                    </div>

                    <div className="commissions-section__body">
                        <ol className="commission-process-list">
                            {process.steps.map((step, index) => (
                                <li key={step.title}>
                                    <span>
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <div>
                                        <strong>{step.title}</strong>
                                        <p>{step.text}</p>
                                    </div>
                                </li>
                            ))}
                        </ol>

                        <div className="commission-process-panel__footer">
                            <Link
                                className="archive-action-link"
                                href={localizePath(locale, "/terms")}
                            >
                                {process.termsLink}{" "}
                                <span aria-hidden="true">↗</span>
                            </Link>
                        </div>
                    </div>
                </section>

                <section className="content-panel commissions-section commission-payment-panel">
                    <div className="panel-titlebar">
                        <span>{payment.titlebar}</span>
                        <span>{payment.titlebarMeta}</span>
                    </div>

                    <div className="commissions-section__body">
                        <div
                            className="commission-payment-status"
                            aria-label={payment.availabilityLabel}
                        >
                            <span
                                className="commission-payment-status__lamp"
                                aria-hidden="true"
                            />
                            <span>{payment.availableLabel}</span>
                            <span className="commission-payment-status__meta">
                                {payment.availableMeta}
                            </span>
                        </div>

                        <dl className="commission-payment-list">
                            {payment.regions.map((region) => (
                                <div key={region.region}>
                                    <dt>{region.region}</dt>
                                    <dd>
                                        {region.methods.map(
                                            (method, methodIndex) => (
                                                <Fragment key={method}>
                                                    {methodIndex > 0 && (
                                                        <span aria-hidden="true">
                                                            ·
                                                        </span>
                                                    )}
                                                    <span>{method}</span>
                                                </Fragment>
                                            ),
                                        )}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <p className="commission-payment-disclosure">
                            {payment.disclosure}
                        </p>

                        <div className="commission-payment-guidance">
                            <div className="commission-payment-note">
                                <div className="commission-payment-note__head">
                                    <span
                                        className="commission-payment-note__icon"
                                        aria-hidden="true"
                                    >
                                        ↓
                                    </span>
                                    <p className="about-panel__label">
                                        {payment.digitalDeliveryLabel}
                                    </p>
                                </div>

                                <p>{payment.digitalDelivery}</p>
                            </div>

                            <div className="commission-payment-note">
                                <div className="commission-payment-note__head">
                                    <span
                                        className="commission-payment-note__icon"
                                        aria-hidden="true"
                                    >
                                        ©
                                    </span>
                                    <p className="about-panel__label">
                                        {payment.personalUseLabel}
                                    </p>
                                </div>

                                <p>{payment.personalUse}</p>
                            </div>
                        </div>
                    </div>
                </section>
            </section>
        </main>
    );
}
