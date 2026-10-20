"use client";

import { useEffect, useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { useLocale } from "@/i18n/useLocale";

type TwitchStatusData = {
    isLive: boolean;
    configured: boolean;
    channel: string;
    title?: string;
    gameName?: string;
    viewerCount?: number;
    message?: string;
};

const POLL_INTERVAL_MS = 60_000;

export default function TwitchStatus() {
    const copy = getDictionary(useLocale()).widgets.twitch;

    const [status, setStatus] = useState<TwitchStatusData | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function loadStatus() {
            try {
                const response = await fetch("/api/twitch/stream", {
                    cache: "no-store",
                });

                const data = (await response.json()) as TwitchStatusData;

                if (!cancelled) {
                    setStatus(data);
                }
            } catch {
                if (!cancelled) {
                    setStatus({
                        isLive: false,
                        configured: false,
                        channel: "navyri",
                        message: "Twitch status is temporarily unavailable.",
                    });
                }
            }
        }

        loadStatus();

        const intervalId = window.setInterval(loadStatus, POLL_INTERVAL_MS);

        return () => {
            cancelled = true;
            window.clearInterval(intervalId);
        };
    }, []);

    const isLive = status?.isLive === true;
    const unavailable = status?.configured === false && Boolean(status?.message);

    return (
        <div
            className={`twitch-status ${isLive
                ? "twitch-status--live"
                : "twitch-status--offline"
                }`}
            aria-live="polite"
        >
            <a
                className="twitch-status__link"
                href="https://www.twitch.tv/navyri"
                target="_blank"
                rel="noreferrer"
            >
                <span className={`twitch-status__lamp ${isLive
                    ? "twitch-status__lamp--live"
                    : ""
                    }`} />

                <span className="twitch-status__copy">
                    <span className="twitch-status__state">
                        {status === null
                            ? copy.checking
                            : isLive
                                ? copy.live
                                : copy.offline}
                    </span>

                    {isLive ? (
                        <>
                            <span className="twitch-status__title">
                                <span>{status.title || copy.liveTitle}</span>
                            </span>

                            <span className="twitch-status__meta">
                                <span>
                                    {status.gameName || copy.streamFallback}
                                    {typeof status.viewerCount === "number"
                                        ? ` · ${copy.watching.replace(
                                            "{count}",
                                            String(status.viewerCount),
                                        )}`
                                        : ""}
                                </span>
                            </span>
                        </>
                    ) : (
                        <>
                            <span className="twitch-status__title">
                                <span>
                                    {unavailable
                                        ? copy.unavailableTitle
                                        : copy.offlineTitle}
                                </span>
                            </span>

                            <span className="twitch-status__meta">
                                <span>
                                    {unavailable
                                        ? copy.unavailableMeta
                                        : copy.offlineMeta}
                                </span>
                            </span>
                        </>
                    )}
                </span>
            </a>
        </div>
    );
}