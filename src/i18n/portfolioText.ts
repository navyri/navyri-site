import type { Locale } from "./config";
import type {
    PortfolioDirectory,
    PortfolioRecord,
} from "../data/portfolio";

/**
 * Spanish overrides for the text that lives inside src/data/portfolio.ts.
 * The data file itself stays untouched (it is shared source of truth for
 * records, paths and media); views look the display text up from here.
 * Anything without an override falls back to the English source text.
 */

const directoryTextEs: Record<string, { title: string; description: string }> = {
    emotes: {
        title: "ARCHIVOS DE EMOTES",
        description: "Comisiones de emotes estáticos y animados.",
    },
    "emotes/static": {
        title: "EMOTES ESTÁTICOS",
        description:
            "Comisiones de emotes estáticos y muestras públicas de servicio.",
    },
    "emotes/animated": {
        title: "EMOTES ANIMADOS",
        description: "Comisiones de emotes animados y reacciones en movimiento.",
    },
    badges: {
        title: "ARCHIVOS DE BADGES",
        description: "Comisiones de badges agrupadas por estilo visual.",
    },
    "badges/normal": {
        title: "BADGES NORMALES",
        description: "Sets de badges estándar para comunidades e hitos.",
    },
    "badges/pixel": {
        title: "BADGES EN PIXEL ART",
        description:
            "Sets de badges en pixel art para comunidades y niveles de suscriptores.",
    },
    "profile-pictures-icons": {
        title: "ARCHIVOS DE FOTO DE PERFIL / ICONO",
        description:
            "Comisiones de foto de perfil e icono agrupadas por estilo visual.",
    },
    "profile-pictures-icons/normal": {
        title: "FOTOS DE PERFIL / ICONOS NORMALES",
        description: "Fotos de perfil e iconos estándar.",
    },
    "profile-pictures-icons/pixel": {
        title: "FOTOS DE PERFIL / ICONOS EN PIXEL ART",
        description: "Fotos de perfil e iconos con estilo pixel art.",
    },
    pngtuber: {
        title: "ARCHIVOS PNGTUBER",
        description: "Comisiones PNGTuber agrupadas por estilo visual.",
    },
    "pngtuber/normal": {
        title: "PNGTUBERS NORMALES",
        description:
            "Comisiones PNGTuber estándar para avatares expresivos de creadores.",
    },
    "pngtuber/pixel": {
        title: "PNGTUBERS EN PIXEL ART",
        description:
            "Comisiones PNGTuber en pixel art para avatares expresivos de creadores.",
    },
    ych: {
        title: "ARCHIVOS YCH",
        description: "Archivos de comisiones Your Character Here.",
    },
    "ych/emotes": {
        title: "EMOTES YCH",
        description:
            "Bases de emotes YCH de temporada personalizadas para cada cliente.",
    },
    "banners-stream-assets": {
        title: "ARCHIVOS DE BANNERS Y ASSETS DE STREAM",
        description: "Banners, overlays, paneles, alertas y assets listos para stream.",
    },
    "banners-stream-assets/banners": {
        title: "BANNERS",
        description: "Comisiones de banners para perfiles y canales de creadores.",
    },
    "banners-stream-assets/overlays": {
        title: "OVERLAYS",
        description: "Comisiones de overlays y disposiciones para stream.",
    },
    "banners-stream-assets/panels": {
        title: "PANELES",
        description: "Comisiones de paneles de stream y assets informativos.",
    },
    "banners-stream-assets/alerts": {
        title: "ALERTAS",
        description: "Comisiones de alertas y assets con movimiento.",
    },
    illustration: {
        title: "ARCHIVOS DE ILUSTRACIÓN",
        description: "Comisiones de ilustración agrupadas por tipo de pedido.",
    },
    "illustration/character-art": {
        title: "ARTE DE PERSONAJE",
        description: "Comisiones de ilustración de personajes.",
    },
    "illustration/chibi": {
        title: "CHIBI",
        description: "Comisiones de ilustración chibi.",
    },
    "illustration/custom-requests": {
        title: "PEDIDOS PERSONALIZADOS",
        description:
            "Pedidos de ilustración personalizados que no encajan en otro archivo.",
    },
};

const recordTypeEs: Record<string, string> = {
    "STATIC EMOTE": "EMOTE ESTÁTICO",
    "ANIMATED EMOTE": "EMOTE ANIMADO",
    "SERVICE SAMPLE": "MUESTRA DE SERVICIO",
    "PIXEL BADGE": "BADGE EN PIXEL ART",
    "BADGE SET": "SET DE BADGES",
    "PROFILE PICTURE": "FOTO DE PERFIL",
    PNGTUBER: "PNGTUBER",
    "YCH / VALENTINES": "YCH / SAN VALENTÍN",
    "YCH / HALLOWEEN": "YCH / HALLOWEEN",
};

const recordTitleEs: Record<string, string> = {
    "Free Emotetober static emotes": "Emotes estáticos gratis de Emotetober",
    "Pixel badge service sample": "Muestra de servicio de badges en pixel art",
    "Badge service sample": "Muestra de servicio de badges",
    "Valentines YCH base sample": "Muestra de base YCH de San Valentín",
    "Halloween YCH base sample": "Muestra de base YCH de Halloween",
};

const recordTitlePrefixEs: Array<[RegExp, string]> = [
    [/^Static emote for /, "Emote estático para "],
    [/^Animated emote for /, "Emote animado para "],
    [/^Pixel badge set for /, "Set de badges en pixel art para "],
    [/^Badge set for /, "Set de badges para "],
    [/^Profile picture for /, "Foto de perfil para "],
    [/^PNGTuber commission for /, "Comisión PNGTuber para "],
    [/^Valentines YCH for /, "YCH de San Valentín para "],
    [/^Halloween YCH for /, "YCH de Halloween para "],
];

const recordAltPrefixEs: Array<[RegExp, string]> = [
    [/^Static emote commission for /, "Comisión de emote estático para "],
    [/^Animated emote commission for /, "Comisión de emote animado para "],
    [/^Pixel badge commission for /, "Comisión de badge en pixel art para "],
    [/^Badge commission for /, "Comisión de badge para "],
    [/^Profile picture commission for /, "Comisión de foto de perfil para "],
    [/^PNGTuber commission for /, "Comisión PNGTuber para "],
    [/^Valentines YCH commission for /, "Comisión YCH de San Valentín para "],
    [/^Halloween YCH commission for /, "Comisión YCH de Halloween para "],
    [/^Static emote created for /, "Emote estático creado para "],
    [
        /^Pixel badge service sample created in /,
        "Muestra de servicio de badge en pixel art creada en ",
    ],
    [/^Badge service sample created in /, "Muestra de servicio de badge creada en "],
    [
        /^Valentines YCH base sample created in /,
        "Muestra de base YCH de San Valentín creada en ",
    ],
    [
        /^Halloween YCH base sample created in /,
        "Muestra de base YCH de Halloween creada en ",
    ],
];

const monthNameEs: Record<string, string> = {
    January: "enero",
    February: "febrero",
    March: "marzo",
    April: "abril",
    May: "mayo",
    June: "junio",
    July: "julio",
    August: "agosto",
    September: "septiembre",
    October: "octubre",
    November: "noviembre",
    December: "diciembre",
};

const monthNamePattern =
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b (\d{4})/g;

function getDirectoryOverride(locale: Locale, directory: PortfolioDirectory) {
    if (locale !== "es") {
        return null;
    }

    return directoryTextEs[directory.path.join("/")] ?? null;
}

export function getDirectoryTitle(
    locale: Locale,
    directory: PortfolioDirectory,
) {
    return getDirectoryOverride(locale, directory)?.title ?? directory.title;
}

export function getDirectoryDescription(
    locale: Locale,
    directory: PortfolioDirectory,
) {
    return (
        getDirectoryOverride(locale, directory)?.description ??
        directory.description
    );
}

export function getRecordType(locale: Locale, record: PortfolioRecord) {
    if (locale !== "es") {
        return record.type;
    }

    return recordTypeEs[record.type] ?? record.type;
}

export function getRecordTitle(locale: Locale, record: PortfolioRecord) {
    if (locale !== "es") {
        return record.title;
    }

    const exactTitle = recordTitleEs[record.title];

    if (exactTitle) {
        return exactTitle;
    }

    for (const [pattern, replacement] of recordTitlePrefixEs) {
        if (pattern.test(record.title)) {
            return record.title.replace(pattern, replacement);
        }
    }

    return record.title;
}

export function getRecordAlt(locale: Locale, record: PortfolioRecord) {
    if (locale !== "es") {
        return record.media.alt;
    }

    let alt = record.media.alt;

    for (const [pattern, replacement] of recordAltPrefixEs) {
        if (pattern.test(alt)) {
            alt = alt.replace(pattern, replacement);
            break;
        }
    }

    alt = alt
        .replace(" completed in ", " completada en ")
        .replace(" created in ", " creada en ")
        .replace(/\bin\b/g, "en")
        .replace(monthNamePattern, (_match, month: string, year: string) => {
            return `${monthNameEs[month] ?? month} de ${year}`;
        });

    return alt;
}
