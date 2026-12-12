import type { Locale } from "./config";
import type { ShopItem } from "@/data/shop-items";

/*
 * The product catalog lives in shop-products.json as a single English source
 * of truth (the admin edits it), so Spanish is applied at render time here.
 * Anything without a known translation falls back to the original text.
 */

const descriptions: Record<string, string> = {
    "Handmade clothing for 8 cm My Little Pony G4 brushables: Rainbow Dash future outfit recreation (denim overalls and vest), 100% handmade. Traded as part of a bundle exchange.":
        "Ropa hecha a mano para brushables G4 de 8 cm de My Little Pony: recreación del outfit futuro de Rainbow Dash (overol y chaleco de jean), 100% hecha a mano. Intercambiada como parte de un intercambio en lote.",
    "Handmade clothing for 8 cm My Little Pony G4 brushables: Applejack future outfit recreation (cowboy hat and apple-print scarf), 100% handmade. Traded as part of a bundle exchange.":
        "Ropa hecha a mano para brushables G4 de 8 cm de My Little Pony: recreación del outfit futuro de Applejack (sombrero vaquero y bufanda de manzanitas), 100% hecha a mano. Intercambiada como parte de un intercambio en lote.",
    "Handmade clothing for 8 cm My Little Pony G4 brushables: Rainbow Dash wedding outfit recreation (beaded headdress, floral collar and cape dress), 100% handmade. Traded as part of a bundle exchange.":
        "Ropa hecha a mano para brushables G4 de 8 cm de My Little Pony: recreación del outfit de boda de Rainbow Dash (tocado de cuentas, cuello de flores y vestido con capa), 100% hecha a mano. Intercambiada como parte de un intercambio en lote.",
    "Handmade clothing for 8 cm My Little Pony G4 brushables: Applejack wedding outfit recreation (hat with bead band, bead necklace and cape dress), 100% handmade. Traded as part of a bundle exchange.":
        "Ropa hecha a mano para brushables G4 de 8 cm de My Little Pony: recreación del outfit de boda de Applejack (sombrero con banda de cuentas, collar de cuentas y vestido con capa), 100% hecha a mano. Intercambiada como parte de un intercambio en lote.",
    "Freebie included as an extra in a trade bundle exchange.":
        "Freebie incluido como extra en un intercambio en lote.",
    "Mystery R pack of 15 Kayou cards: 15 different R cards with no repeats inside the pack. Curated at the time of sale from available secondary-character stock (main cast stays available as singles), all cards fresh from pack. The budget way to grow a Kayou collection in one shipment.":
        "Pack misterioso R de 15 cartas Kayou: 15 cartas R diferentes, sin repetidas dentro del pack. Se arma al momento de la venta con el stock disponible de personajes secundarios (el elenco principal sigue disponible en cartas sueltas); todas recién sacadas del sobre. La forma económica de hacer crecer tu colección Kayou en un solo envío.",
    "Mystery starter pack of 18 Kayou cards: 15 different R cards + 3 SR cards, with no repeats inside the pack. Curated at the time of sale from available secondary-character stock (main cast stays available as singles), all cards fresh from pack.":
        "Pack misterioso de inicio con 18 cartas Kayou: 15 cartas R diferentes + 3 cartas SR, sin repetidas dentro del pack. Se arma al momento de la venta con el stock disponible de personajes secundarios (el elenco principal sigue disponible en cartas sueltas); todas las cartas recién sacadas del sobre.",
    "Kayou Moon 11 HR lenticular card featuring Starlight Glimmer and Trixie. The horizontal artwork has a motion-effect finish that changes as the card is tilted under the light, creating an animated visual effect. Currently reserved as part of a multi-item reservation.":
        "Carta HR lenticular Kayou Moon 11 con Starlight Glimmer y Trixie. El arte horizontal tiene un acabado con efecto de movimiento que cambia al inclinar la carta bajo la luz, creando un efecto animado. Actualmente reservada como parte de una reserva de varios artículos.",
    "Restoration and collector care service for My Little Pony figures. Send photos of the pony and its current condition to receive an evaluation and personalized quote.":
        "Servicio de restauración y cuidado de colección para figuras de My Little Pony. Envía fotos del pony y de su estado actual para recibir una evaluación y una cotización personalizada.",
    "Custom clothing and accessories for 8 cm My Little Pony G4 brushables. Share your character idea, color palette, measurements and requested pieces to receive a personalized quote.":
        "Ropa y accesorios personalizados para brushables G4 de 8 cm de My Little Pony. Comparte tu idea de personaje, paleta de colores, medidas y piezas solicitadas para recibir una cotización personalizada.",
    "A space for future collector-focused commissions, handmade accessories, custom work and specialty requests. Contact Navyri with your idea to check whether it can be considered.":
        "Un espacio para futuros encargos centrados en coleccionistas, accesorios hechos a mano, trabajos personalizados y solicitudes especiales. Contacta a Navyri con tu idea para verificar si puede considerarse.",
};

/** English sentence tails appended to otherwise formulaic descriptions. */
const descriptionSuffixes: Array<[string, string]> = [
    [
        ". Traded as part of a bundle exchange.",
        ". Intercambiada como parte de un intercambio en lote.",
    ],
    [
        ". Currently reserved as part of a multi-item reservation.",
        ". Actualmente reservada como parte de una reserva de varios artículos.",
    ],
    [". Currently reserved.", ". Actualmente reservada."],
    [
        ", preserved as part of a completed multi-item sale.",
        ", conservada como parte de una venta completada de varios artículos.",
    ],
    [", back in stock.", ", de vuelta en stock."],
];

/** Scene titles of the comic-panel cards (English in the source data). */
const sceneTitles: Record<string, string> = {
    "The Wrong Treasure": "El tesoro equivocado",
    "Discover Treasures": "Descubrir tesoros",
    "Able to breathe": "Poder respirar",
    "Take the enemy by surprise": "Tomar al enemigo por sorpresa",
};

function translateScene(scene: string): string {
    return sceneTitles[scene] ?? scene;
}

function translateDescriptionCore(core: string): string {
    const rules: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
        [
            /^(Kayou .+?) comic panel card of (.+?) \(scene: (.+)\)$/,
            (m) =>
                `Carta de panel de cómic ${m[1]} de ${m[2]} (escena: ${translateScene(m[3])})`,
        ],
        [
            /^(Kayou .+?) comic panel card of (.+?), adapted from the IDW My Little Pony comic series$/,
            (m) =>
                `Carta de panel de cómic ${m[1]} de ${m[2]}, adaptada de la serie de cómics IDW de My Little Pony`,
        ],
        [
            /^(Kayou .+?) card of (.+?) \(scene: (.+)\)$/,
            (m) => `Carta ${m[1]} de ${m[2]} (escena: ${translateScene(m[3])})`,
        ],
        [/^(Kayou .+?) card of (.+?) from (.+)$/, (m) => `Carta ${m[1]} de ${m[2]} de ${m[3]}`],
        [/^(Kayou .+?) card of (.+)$/, (m) => `Carta ${m[1]} de ${m[2]}`],
        [
            /^My Little Pony G4 brushable (.+)$/,
            (m) => `Pony brushable G4 de My Little Pony ${m[1]}`,
        ],
    ];

    for (const [pattern, build] of rules) {
        const match = core.match(pattern);

        if (match) {
            return build(match).replace(
                /\(scene: (.+?)\)/g,
                (_m, scene) => `(escena: ${translateScene(scene)})`,
            );
        }
    }

    return core;
}

function translateDescription(text: string): string {
    const exact = descriptions[text];

    if (exact) {
        return exact;
    }

    let translated = "";

    for (const [english, spanish] of descriptionSuffixes) {
        if (text.endsWith(english)) {
            const base = text.slice(0, -english.length).replace(/\.$/, "");

            translated = `${translateDescriptionCore(base)}${spanish}`;
            break;
        }
    }

    if (!translated) {
        const hasPeriod = text.endsWith(".");
        const core = hasPeriod ? text.slice(0, -1) : text;

        translated = `${translateDescriptionCore(core)}.`;
    }

    return applyNames(
        translated.replace(", also featuring ", ", también con "),
    );
}

/** Rewrites known English product names inside an already translated string. */
function applyNames(text: string): string {
    let result = text;

    for (const [english, spanish] of Object.entries(names)) {
        result = result.split(english).join(spanish);
    }

    return result;
}

const conditions: Record<string, string> = {
    "Collector-owned (trade)": "De colección propia (intercambio)",
    "Handmade": "Hecho a mano",
    "Included in trade": "Incluido en el intercambio",
    "Fresh from pack": "Recién sacada del sobre",
    "Perfect condition": "Estado perfecto",
    "Short tail; otherwise in perfect condition":
        "Pelo corto; de lo demás en estado perfecto",
    "Assessment required. The final price depends on the pony, materials, level of restoration and requested work.":
        "Requiere evaluación. El precio final depende del pony, los materiales, el nivel de restauración y el trabajo solicitado.",
    "Made to order. Final price depends on the design, materials, number of pieces, details and requested accessories.":
        "Hecho por encargo. El precio final depende del diseño, los materiales, la cantidad de piezas, los detalles y los accesorios solicitados.",
    "Availability and price are confirmed individually according to the requested project.":
        "La disponibilidad y el precio se confirman de forma individual según el proyecto solicitado.",
};

const included: Record<string, string> = {
    "Normal protective sleeve plus a rigid top loader for extra protection in shipping (sleeve first, top loader second, so the rigid plastic never touches the card's shine). This keeps the corners safe from bends in transit. Plus, every order may randomly include a freebie treat — completely at random!":
        "Funda protectora normal más un top loader rígido para mayor protección en el envío (primero la funda, después el top loader, para que el plástico rígido nunca toque el brillo de la carta). Así las esquinas quedan a salvo de dobleces en tránsito. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "Normal protective sleeve, taped gently with masking tape to a piece of thick cardboard for shipping, so the shiny finish does not scratch against the packaging. Plus, every order may randomly include a freebie treat — completely at random!":
        "Funda protectora normal, pegada suavemente con cinta de enmascarar a un trozo de cartón grueso para el envío, para que el acabado brillante no se raye con el empaque. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "Packed together in a small transparent resealable bag (ziploc or cellophane), pressed between two sheets of recycled cardboard for protection in shipping. Plus, every order may randomly include a freebie treat — completely at random!":
        "Empacadas juntas en una bolsita resellable transparente pequeña (ziploc o celofán), prensadas entre dos láminas de cartón reciclado para protegerlas en el envío. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "Packed together in a small transparent resealable bag (ziploc or cellophane), pressed between two sheets of recycled cardboard for protection in shipping. If sleeves are available, the 3 SR cards in this pack each get an individual sleeve. Plus, every order may randomly include a freebie treat — completely at random!":
        "Empacadas juntas en una bolsita resellable transparente pequeña (ziploc o celofán), prensadas entre dos láminas de cartón reciclado para protegerlas en el envío. Si hay fundas disponibles, las 3 cartas SR de este pack llevan cada una su funda individual. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "Packed carefully for shipping according to rarity (top loader for the rarest cards, protective sleeve for mid-tier, resealable bag for commons and packs). Additional photos or videos can be requested through WhatsApp. Plus, every order may randomly include a freebie treat — completely at random!":
        "Empaque cuidadoso según la rareza (top loader para las cartas más raras, funda protectora para el nivel medio, bolsita resellable para las comunes y los packs). Se pueden solicitar fotos o videos adicionales por WhatsApp. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "The pony will be packed carefully for shipping. Additional photos or videos of the actual item can be requested through WhatsApp. Plus, every order may randomly include a freebie treat — completely at random!":
        "El pony se empacará cuidadosamente para el envío. Se pueden solicitar fotos o videos adicionales del artículo real por WhatsApp. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "Handmade clothing, packed carefully for shipping. Additional photos or videos can be requested through WhatsApp. Plus, every order may randomly include a freebie treat — completely at random!":
        "Ropa hecha a mano, empacada cuidadosamente para el envío. Se pueden solicitar fotos o videos adicionales por WhatsApp. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
    "Extra freebie included with this trade bundle — no separate shipping.":
        "Freebie extra incluido con este intercambio en lote, sin envío separado.",
    "Only two sleeves were used for the whole trade: the cards were packed together inside them (4 cards in one sleeve and 3 in the other), well protected as a bundle, with no top loaders used on this trade. Plus, every order may randomly include a freebie treat — completely at random!":
        "Solo se usaron dos fundas para todo el intercambio: las cartas se empacaron juntas dentro de ellas (4 cartas en una funda y 3 en la otra), bien protegidas como lote, sin top loaders en este intercambio. Además, cualquier pedido puede incluir al azar un freebie de regalo.",
};

const imageNotes: Record<string, string> = {
    "Front image: official character reference. Back image: photo of the actual item offered.":
        "Imagen frontal: referencia oficial del personaje. Imagen posterior: foto del artículo real ofrecido.",
    "Front and back images: photos of the actual brushable, from both sides. Tap or click the photo to flip it.":
        "Imagen frontal y posterior: fotos del brushable real, por ambos lados. Toca o haz clic en la foto para girarla.",
};

const priceLabels: Record<string, string> = {
    "Quote based on request": "Cotización según solicitud",
    "Trade": "Intercambio",
};

const series: Record<string, string> = {
    "Kayou · Mystery Starter Pack": "Kayou · Pack Misterioso",
    "Handmade clothing · 8 cm G4 brushables":
        "Ropa hecha a mano · brushables G4 de 8 cm",
    "Trade bundle extra": "Extra del intercambio",
    "My Little Pony collection care": "Cuidado de colección de My Little Pony",
    "Future custom services": "Futuros servicios personalizados",
    "My Little Pony G4 · 8 cm brushables":
        "My Little Pony G4 · brushables de 8 cm",
    "My Little Pony G4 · Brushable": "My Little Pony G4 · Pony brushable",
};

const names: Record<string, string> = {
    "Handmade Future Outfit — Rainbow Dash":
        "Ropa de futuro hecha a mano — Rainbow Dash",
    "Handmade Future Outfit — Applejack":
        "Ropa de futuro hecha a mano — Applejack",
    "Handmade Wedding Outfit — Rainbow Dash":
        "Ropa de boda hecha a mano — Rainbow Dash",
    "Handmade Wedding Outfit — Applejack":
        "Ropa de boda hecha a mano — Applejack",
    "Trade Freebie": "Freebie de intercambio",
    "Kayou R Pack — 15 Cards": "Pack Kayou R — 15 Cartas",
    "Kayou Mystery Starter Pack — 18 Cards": "Pack Misterioso Kayou — 18 Cartas",
    "MLP Restoration Service": "Servicio de restauración MLP",
    "Custom MLP G4 Pony Wear": "Ropa personalizada MLP G4",
    "Future Collector Services": "Servicios de coleccionista futuros",
    "Twilight Sparkle & Friends": "Twilight Sparkle y amigos",
    "Twilight Sparkle & Pirates": "Twilight Sparkle y piratas",
};

const altExact: Record<string, string> = {
    "Handmade future outfit recreation (denim overalls and vest) for Rainbow Dash":
        "Ropa de futuro hecha a mano para Rainbow Dash (overol y chaleco de jean)",
    "Handmade future outfit recreation (cowboy hat and apple-print scarf) for Applejack":
        "Ropa de futuro hecha a mano para Applejack (sombrero vaquero y bufanda de manzanitas)",
    "Handmade wedding outfit recreation (beaded headdress, floral collar and cape dress) for Rainbow Dash":
        "Ropa de boda hecha a mano para Rainbow Dash (tocado de cuentas, cuello de flores y vestido con capa)",
    "Handmade wedding outfit recreation (hat with bead band, bead necklace and cape dress) for Applejack":
        "Ropa de boda hecha a mano para Applejack (sombrero con banda de cuentas, collar de cuentas y vestido con capa)",
    "Trade freebie included in the exchange":
        "Freebie del intercambio incluido en el trueque",
    "Placeholder for My Little Pony restoration service":
        "Imagen provisional del servicio de restauración de My Little Pony",
    "Placeholder for custom My Little Pony G4 pony wear service":
        "Imagen provisional del servicio de ropa personalizada MLP G4",
    "Placeholder for future collector services":
        "Imagen provisional de servicios futuros de coleccionista",
    "Photo of the actual My Little Pony G4 Rainbow Flash brushable, front/side view":
        "Foto real del brushable My Little Pony G4 Rainbow Flash, vista frontal/lateral",
    "Photo of the actual My Little Pony G4 Rainbow Flash brushable, other side view":
        "Foto real del brushable My Little Pony G4 Rainbow Flash, vista del otro lado",
    "Photo of the actual My Little Pony G4 Twirly Treats brushable, front/side view":
        "Foto real del brushable My Little Pony G4 Twirly Treats, vista frontal/lateral",
    "Photo of the actual My Little Pony G4 Twirly Treats brushable, other side view":
        "Foto real del brushable My Little Pony G4 Twirly Treats, vista del otro lado",
};

function translateAlt(text: string): string {
    const exact = altExact[text];

    if (exact) {
        return exact;
    }

    const rules: Array<[RegExp, (match: RegExpMatchArray) => string]> = [
        [
            /^(Front|Back) of (.+ lenticular) (.+) card (.+)$/,
            (m) =>
                `${m[1] === "Front" ? "Frente" : "Dorso"} de la carta ${m[2]} ${m[3].replace(/ and /g, " y ")} (${m[4]})`,
        ],
        [
            /^Front of (.+) card (.+)$/,
            (m) => `Frente de la carta ${m[1]} (${m[2]})`,
        ],
        [/^Back of (.+) card (.+)$/, (m) => `Dorso de la carta ${m[1]} (${m[2]})`],
        [
            /^Official reference image of (.+)$/,
            (m) => `Imagen de referencia oficial de ${m[1]}`,
        ],
        [
            /^Actual listing photo of the (.+) brushable for sale$/,
            (m) => `Foto real del artículo: brushable ${m[1]} en venta`,
        ],
    ];

    for (const [pattern, build] of rules) {
        const match = text.match(pattern);

        if (match) {
            return applyNames(build(match));
        }
    }

    return text;
}

export function localizeShopItem(item: ShopItem, locale: Locale): ShopItem {
    if (locale === "en") {
        return item;
    }

    return {
        ...item,
        name: names[item.name] ?? item.name,
        description: translateDescription(item.description),
        condition: conditions[item.condition] ?? item.condition,
        included: item.included
            ? (included[item.included] ?? item.included)
            : item.included,
        imageNote: item.imageNote
            ? (imageNotes[item.imageNote] ?? item.imageNote)
            : item.imageNote,
        priceLabel: item.priceLabel
            ? (priceLabels[item.priceLabel] ?? item.priceLabel)
            : item.priceLabel,
        generationOrSeries:
            series[item.generationOrSeries] ?? item.generationOrSeries,
        alt: translateAlt(item.alt),
        backAlt: item.backAlt ? translateAlt(item.backAlt) : item.backAlt,
    };
}
