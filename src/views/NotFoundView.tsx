import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/i18n/dictionaries";
import { localizePath, type Locale } from "@/i18n/config";

type NotFoundViewProps = {
    t: Dictionary;
    locale: Locale;
};

export default function NotFoundView({ t, locale }: NotFoundViewProps) {
    const copy = t.notFound;

    return (
        <main className="not-found-page">
            <section className="content-panel not-found-panel">
                <div className="panel-titlebar">
                    <span>{copy.titlebar}</span>
                    <span>{copy.titlebarMeta}</span>
                </div>

                <div className="not-found-panel__body">
                    <p className="not-found-panel__code">{copy.code}</p>

                    <div className="not-found-panel__copy">
                        <h1>{copy.title}</h1>

                        <p>{copy.text}</p>
                    </div>

                    <div className="not-found-panel__glitch">
                        <Image
                            className="not-found-panel__gif not-found-panel__gif--base"
                            src="/images/404/navy-404.png"
                            alt={copy.imageAlt}
                            width={300}
                            height={300}
                            unoptimized
                            priority
                        />

                        <Image
                            className="not-found-panel__gif not-found-panel__gif--ghost not-found-panel__gif--ghost-a"
                            src="/images/404/navy-404.png"
                            alt=""
                            width={300}
                            height={300}
                            unoptimized
                            aria-hidden="true"
                        />

                        <Image
                            className="not-found-panel__gif not-found-panel__gif--ghost not-found-panel__gif--ghost-b"
                            src="/images/404/navy-404.png"
                            alt=""
                            width={300}
                            height={300}
                            unoptimized
                            aria-hidden="true"
                        />
                    </div>

                    <p className="not-found-panel__hint">
                        {copy.hint}
                        <br />
                        {copy.hintSecond}
                    </p>

                    <div className="not-found-panel__actions">
                        <Link
                            className="not-found-panel__link"
                            href={localizePath(locale, "/")}
                        >
                            {copy.action}
                        </Link>
                    </div>

                    <p className="not-found-panel__signal" aria-hidden="true">
                        {copy.signal}
                    </p>
                </div>
            </section>
        </main>
    );
}
