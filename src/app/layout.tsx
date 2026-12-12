import type { Metadata } from "next";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import SiteChrome from "@/components/SiteChrome";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://navyri.net",
  ),
  title: "Navyri",
  description: "Navyri — VTuber, artist, collector and creator.",
};

/**
 * Runs before the body is parsed: remembers the language choice, redirects
 * to /es the very first time the browser prefers Spanish, and keeps
 * <html lang> in sync with the URL on every load.
 */
const localeBootScript = `(function () {
  try {
    var path = location.pathname;
    var isEs =
      path === "/es" ||
      path.indexOf("/es/") === 0 ||
      path === "/shop" ||
      path.indexOf("/shop/") === 0;
    var stored = null;

    try {
      stored = window.localStorage.getItem("navyri-locale");
    } catch (storageError) {}

    if (stored !== "en" && stored !== "es") {
      var languages = [];

      if (navigator.languages && navigator.languages.length) {
        languages = Array.prototype.slice.call(navigator.languages);
      } else if (navigator.language) {
        languages = [navigator.language];
      }

      var prefersEs = languages.some(function (language) {
        return String(language || "").toLowerCase().indexOf("es") === 0;
      });

      var detected = prefersEs ? "es" : "en";

      try {
        window.localStorage.setItem("navyri-locale", detected);
      } catch (storageError) {}

      if (detected === "es" && !isEs) {
        var cleanPath = path === "/" ? "/" : path.replace(/\\/+$/, "");
        var target = cleanPath === "/" ? "/es" : "/es" + cleanPath;

        location.replace(target + location.search + location.hash);
        return;
      }
    }

    document.documentElement.lang = isEs ? "es" : "en";
  } catch (error) {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{ __html: localeBootScript }}
        />

        <SiteChrome>{children}</SiteChrome>

        <Analytics />
      </body>
    </html>
  );
}
