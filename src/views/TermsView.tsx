import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type TermsViewProps = {
    copy: Dictionary["terms"];
    locale: Locale;
};

export default function TermsView({ copy, locale }: TermsViewProps) {
    return (
        <main className="terms-page">
            <section className="terms-intro-panel" aria-labelledby="terms-title">
                <div className="terms-intro-panel__titlebar">
                    <span className="terms-intro-panel__code">{copy.code}</span>
                    <span className="terms-intro-panel__status">
                        {copy.status}
                    </span>
                </div>

                <div className="terms-intro-panel__body">
                    <p className="terms-intro-panel__eyebrow">{copy.eyebrow}</p>
                    <h1 id="terms-title">{copy.title}</h1>
                    <p className="terms-intro-panel__summary">
                        {copy.summary[0]}
                        <br />
                        {copy.summary[1]}
                    </p>

                    <div className="terms-quick-notes">
                        {copy.quickNotes.map((note) => (
                            <div className="terms-quick-note" key={note.label}>
                                <span className="terms-quick-note__label">
                                    {note.label}
                                </span>
                                <p>{note.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <nav className="terms-index" aria-label={copy.indexLabel}>
                <span className="terms-index__label">{copy.indexLabel}</span>
                {copy.index.map((entry) => (
                    <a href={entry.href} key={entry.href}>
                        {entry.label}
                    </a>
                ))}
            </nav>

            <section
                className="terms-record"
                aria-label={copy.recordLabel}
            >
                <article className="terms-section" id="general">
                    <div className="terms-section__heading">
                        <span className="terms-section__number">01</span>
                        <div>
                            <p className="terms-section__eyebrow">
                                {copy.general.eyebrow}
                            </p>
                            <h2>{copy.general.heading}</h2>
                        </div>
                    </div>

                    <div className="terms-section__content">
                        <p>{copy.general.intro}</p>

                        <ul className="terms-list">
                            {copy.general.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </article>

                <article className="terms-section" id="payment">
                    <div className="terms-section__heading">
                        <span className="terms-section__number">02</span>
                        <div>
                            <p className="terms-section__eyebrow">
                                {copy.payment.eyebrow}
                            </p>
                            <h2>{copy.payment.heading}</h2>
                        </div>
                    </div>

                    <div className="terms-section__content">
                        <p>{copy.payment.intro}</p>

                        <div
                            className="terms-payment-methods"
                            aria-label={copy.paymentMethodsLabel}
                        >
                            {copy.paymentMethods.map((method) => (
                                <div
                                    className="terms-payment-method"
                                    key={method.region}
                                >
                                    <span>{method.region}</span>
                                    <strong>{method.methods}</strong>
                                </div>
                            ))}
                        </div>

                        <ul className="terms-list">
                            {copy.payment.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>

                        <br />

                        <p className="terms-section__supporting-note">
                            {copy.payment.noteBefore}
                            <br />
                            {copy.payment.noteLead}{" "}
                            <a
                                href="https://droxpay.com/nueva-calculadora-de-comisiones-paypal/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                {copy.payment.noteLink}
                            </a>
                            {copy.payment.noteAfter}
                        </p>
                    </div>
                </article>

                <article className="terms-section" id="rights">
                    <div className="terms-section__heading">
                        <span className="terms-section__number">03</span>
                        <div>
                            <p className="terms-section__eyebrow">
                                {copy.rights.eyebrow}
                            </p>
                            <h2>{copy.rights.heading}</h2>
                        </div>
                    </div>

                    <div className="terms-section__content">
                        <ul className="terms-list">
                            {copy.rights.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </article>

                <article className="terms-section" id="refunds">
                    <div className="terms-section__heading">
                        <span className="terms-section__number">04</span>
                        <div>
                            <p className="terms-section__eyebrow">
                                {copy.refunds.eyebrow}
                            </p>
                            <h2>{copy.refunds.heading}</h2>
                        </div>
                    </div>

                    <div className="terms-section__content">
                        <ul className="terms-list">
                            {copy.refunds.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </div>
                </article>
            </section>

            <aside
                className="terms-contact-note"
                aria-label={copy.aside.label}
            >
                <div>
                    <span className="terms-contact-note__label">
                        {copy.aside.label}
                    </span>
                    <p>{copy.aside.text}</p>
                </div>

                <Link
                    className="terms-contact-note__action"
                    href={localizePath(locale, "/commissions")}
                >
                    {copy.aside.action}
                </Link>
            </aside>
        </main>
    );
}
