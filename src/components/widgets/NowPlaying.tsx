"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { useLocale } from "@/i18n/useLocale";

type NowPlayingData = {
    isPlaying: boolean;
    isTrack: boolean;
    title: string | null;
    artist: string | null;
    album: string | null;
    albumImageUrl: string | null;
    songUrl: string | null;
};

const EMPTY_TRACK: NowPlayingData = {
    isPlaying: false,
    isTrack: false,
    title: null,
    artist: null,
    album: null,
    albumImageUrl: null,
    songUrl: null,
};

export default function NowPlaying() {
    const copy = getDictionary(useLocale()).widgets.spotify;

    const [track, setTrack] = useState<NowPlayingData>(EMPTY_TRACK);
    const [isLoading, setIsLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    const trackTitleRef = useRef<HTMLSpanElement>(null);
    const artistTextRef = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        let active = true;

        async function loadNowPlaying() {
            try {
                const response = await fetch("/api/spotify/now-playing", {
                    cache: "no-store",
                    headers: {
                        Accept: "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error(`Spotify endpoint returned ${response.status}.`);
                }

                const data = (await response.json()) as NowPlayingData;

                if (active) {
                    setTrack(data);
                    setErrorMessage(null);
                }
            } catch (error) {
                const message =
                    error instanceof Error
                        ? error.message
                        : "Unknown Spotify loading error.";

                console.error("Could not load Spotify now playing:", error);

                if (active) {
                    setTrack(EMPTY_TRACK);
                    setErrorMessage(message);
                }
            } finally {
                if (active) {
                    setIsLoading(false);
                }
            }
        }

        void loadNowPlaying();

        const intervalId = window.setInterval(() => {
            void loadNowPlaying();
        }, 20_000);

        return () => {
            active = false;
            window.clearInterval(intervalId);
        };
    }, []);

    const isOffline = !isLoading && !errorMessage && !track.isTrack;
    const hasTrack = track.isTrack && !errorMessage;

    const statusText = isLoading
        ? copy.checking
        : errorMessage
            ? copy.error
            : track.isPlaying
                ? copy.listening
                : track.isTrack
                    ? copy.paused
                    : copy.standby;

    const trackTitle = isLoading
        ? copy.loadingTitle
        : errorMessage
            ? copy.errorTitle
            : hasTrack
                ? track.title
                : copy.noTrack;

    const artistText = isLoading
        ? copy.loadingArtist
        : errorMessage
            ? copy.errorArtist
            : hasTrack
                ? `${track.artist}${track.album ? ` · ${track.album}` : ""}`
                : copy.idleArtist;

    useEffect(() => {
        function updateScrollDistance() {
            const textElements = [trackTitleRef.current, artistTextRef.current];

            textElements.forEach((textElement) => {
                const container = textElement?.parentElement;

                if (!textElement || !container) {
                    return;
                }

                const distance = Math.max(
                    0,
                    Math.ceil(textElement.scrollWidth - container.clientWidth)
                );

                textElement.style.setProperty(
                    "--spotify-scroll-distance",
                    `-${distance}px`
                );

                textElement.dataset.overflows = distance > 0 ? "true" : "false";
            });
        }

        const frameId = window.requestAnimationFrame(updateScrollDistance);

        window.addEventListener("resize", updateScrollDistance);

        return () => {
            window.cancelAnimationFrame(frameId);
            window.removeEventListener("resize", updateScrollDistance);
        };
    }, [trackTitle, artistText]);

    const player = (
        <div
            className={`spotify-now-playing ${isOffline ? "spotify-now-playing--offline" : ""
                } ${errorMessage ? "spotify-now-playing--error" : ""}`}
        >
            <div
                className={`spotify-now-playing__vinyl ${track.isPlaying ? "spotify-now-playing__vinyl--spinning" : ""
                    }`}
                aria-hidden="true"
            >
                {track.albumImageUrl ? (
                    <Image
                        className="spotify-now-playing__cover"
                        src={track.albumImageUrl}
                        alt=""
                        width={160}
                        height={160}
                        sizes="70px"
                    />
                ) : (
                    <div className="spotify-now-playing__cover spotify-now-playing__cover--empty" />
                )}

                <span className="spotify-now-playing__label" />
            </div>

            <div className="spotify-now-playing__copy">
                <span className="now-playing-panel__status">
                    <span
                        className={`now-playing-panel__dot ${track.isPlaying && !errorMessage
                                ? "now-playing-panel__dot--active"
                                : ""
                            }`}
                        aria-hidden="true"
                    />
                    {statusText}
                </span>

                <p className="now-playing-panel__track">
                    <span ref={trackTitleRef}>{trackTitle}</span>
                </p>

                <span className="now-playing-panel__meta">
                    <span ref={artistTextRef}>{artistText}</span>
                </span>
            </div>
        </div>
    );

    if (!track.songUrl || errorMessage) {
        return player;
    }

    return (
        <a
            className="spotify-now-playing__link"
            href={track.songUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={copy.openLabel.replace(
                "{title}",
                track.title ?? copy.thisTrack,
            )}
        >
            {player}
        </a>
    );
}