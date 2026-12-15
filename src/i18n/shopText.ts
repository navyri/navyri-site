/*
 * Shop copy for both locales. Kept in its own module because the shop is a
 * large, self-contained surface (page panels + catalog UI) and the string
 * count would dwarf the rest of the dictionaries.
 *
 * `shopEs` is typed as `typeof shopEn`, so both locales are forced to stay
 * structurally identical by the compiler.
 */

import type { Locale } from "./config";

const shopEn = {
    page: {
        ariaLabel: "Navyri collector's shop",
        title: "Navyri Collector's Market",
        intro: {
            titlebarLeft: "COLLECTOR'S MARKET / PRODUCT ARCHIVE",
            titlebarRight: "ONLINE INVENTORY",
            eyebrow: "NAVYRI SHOP FILE",
            heading: "~ COLLECTOR'S MARKET ~",
            body: "A small collector's catalog for Kayou cards, My Little Pony brushables, handmade pieces, custom G4 pony wear, restoration work and future collector-focused services.",
        },
        notice: {
            titlebarLeft: "SHOP ACCESS NOTICE",
            titlebarRight: "COLOMBIA ONLY",
            heading: "DOMESTIC SALES AND SERVICES ONLY",
            body: "Physical listings, shipping, restoration work, custom pony wear and collector services are currently available only within Colombia. Availability, delivery options, shipping cost, payment details and custom quotes are confirmed personally through WhatsApp Business.",
        },
        inventory: {
            titlebarLeft: "MARKET INVENTORY",
            availableLabel: "UNITS AVAILABLE",
        },
        tiktok: {
            titlebarLeft: "COLLECTION SIGNAL",
            titlebarRight: "TIKTOK",
            handle: "@SKYARTMLP",
            body: "Collection content, Kayou cards, pony finds, packaging, restoration work, handmade projects and future catalog updates.",
            cta: "VISIT TIKTOK",
        },
        scope: {
            titlebarLeft: "MARKET SCOPE",
            titlebarRight: "WHAT LIVES HERE",
            items: [
                "Kayou cards, collector finds and future card releases.",
                "My Little Pony brushables and other collectible ponies.",
                "Handmade pieces, accessories and small custom collector projects.",
                "Custom clothing for 8 cm My Little Pony G4 brushables.",
                "My Little Pony restoration and collector-care requests.",
                "Future services may be added as Navyri's collector work expands.",
            ],
        },
        howTo: {
            titlebarLeft: "HOW TO REQUEST",
            titlebarRight: "WHATSAPP BUSINESS",
            items: [
                "Open any available listing and select the WhatsApp button.",
                "For physical items, ask about availability, additional photos, videos and delivery options.",
                "For restoration or custom work, send clear photos or explain your idea and requested details.",
                "A final quote depends on materials, condition, complexity, package size and destination city.",
                "Please do not place calls without prior confirmation.",
            ],
        },
        payment: {
            titlebarLeft: "PAYMENT AND DELIVERY",
            titlebarRight: "COLOMBIA",
            methods: ["BANCOLOMBIA", "ARQ", "BRE-B KEY"],
            note: "Payment details are shared only after confirming the item or service, destination city, delivery method, shipping amount and final total through WhatsApp Business.",
        },
        care: {
            titlebarLeft: "COLLECTOR CARE NOTES",
            titlebarRight: "READ BEFORE REQUESTING",
            entries: [
                {
                    term: "CONDITION IS LISTED INDIVIDUALLY",
                    description:
                        "Every physical item has its own condition note. Please read the listing details before requesting it.",
                },
                {
                    term: "ACTUAL ITEM PHOTOS",
                    description:
                        "Some listings can flip: the front may be a reference image and the reverse may show the actual item offered.",
                },
                {
                    term: "ADDITIONAL PHOTOS AND VIDEOS",
                    description:
                        "You may request more visual material before confirming a purchase, reservation, or service.",
                },
                {
                    term: "PROTECTED SHIPPING",
                    description:
                        "Physical items are packed carefully according to their size, fragility and collector needs.",
                },
                {
                    term: "CUSTOM SERVICE QUOTES",
                    description:
                        "Restoration and made-to-order work are quoted individually after reviewing the request.",
                },
            ],
        },
        status: {
            titlebarLeft: "INVENTORY STATUS",
            titlebarRight: "ARCHIVE GUIDE",
            entries: [
                {
                    term: "AVAILABLE",
                    description:
                        "Open for questions, purchase requests, or service quote requests through WhatsApp.",
                },
                {
                    term: "RESERVED",
                    description:
                        "Temporarily held for another person and not currently available for new inquiries.",
                },
                {
                    term: "SALES ARCHIVE",
                    description:
                        "Completed listings kept as shop references. Some may include client-reference images inside their detail panel.",
                },
            ],
        },
        reviews: {
            titlebarLeft: "CUSTOMER REVIEWS",
            entryTitle: "What customers say",
            entryEmpty: "No published reviews yet.",
            entryCount: "{average} ★ average · {n} customer reviews",
            viewReviews: "View reviews",
            backToShop: "Back to the shop",
            eyebrow: "Navyri Collector's Market",
            pageTitle: "~ What customers say ~",
            pathLabel: "Route",
            reviewsLabel: "Reviews",
            noReviewsShort: "NO REVIEWS YET",
            linkedPurchase: "Linked purchase / trade",
            accessPanelRight: "CONFIRMED PURCHASE",
            how: {
                titlebarLeft: "HOW TO LEAVE A REVIEW",
                heading: "Leave your review in 3 steps",
                items: [
                    "Confirm your purchase or trade with Navyri on WhatsApp and receive your customer access.",
                    "Log in here with the username and password from your purchase.",
                    "Pick your stars and write your review — it publishes instantly on the shop.",
                ],
            },
            verified: {
                titlebarLeft: "VERIFIED REVIEWS",
                items: [
                    "Only confirmed purchases and trades can be reviewed.",
                    "Every review links to its real item, shown below the review.",
                    "Reviews publish instantly and can be removed from the admin panel if needed.",
                ],
            },
            empty: "No published reviews yet.",
            ratedAria: "Rated {n} out of 5",
            access: {
                loginTitle: "Customer access",
                loginHint:
                    "Enter the username and password from your purchase to leave your review.",
                username: "Username",
                password: "Password",
                login: "Log in",
                logout: "Log out",
                yourPurchase: "Your purchase",
                rating: "Your rating",
                reviewText: "Your review",
                reviewPlaceholder: "How was your card?",
                displayName: "Display name (optional)",
                displayNamePlaceholder: "Your name or nickname",
                submit: "Send review",
                sent: "Thanks! Your review is now published on the shop.",
                invalidLogin: "Invalid username or password.",
                textRequired: "Choose your stars and write your review.",
                genericError: "Something went wrong. Please try again.",
            },
        },
    },
    catalog: {
        sectionsAria: "Inventory sections",
        views: {
            available: {
                label: "AVAILABLE",
                emptyTitle: "NO AVAILABLE LISTINGS",
                emptyCopy:
                    "There are no available items or active services listed at the moment. Please check back for new cards, ponies, handmade pieces and collector services.",
            },
            reserved: {
                label: "RESERVED",
                emptyTitle: "NO RESERVED LISTINGS",
                emptyCopy: "There are no items currently marked as reserved.",
            },
            sold: {
                label: "SALES ARCHIVE",
                emptyTitle: "NO ARCHIVED SALES YET",
                emptyCopy:
                    "Completed sales will appear here as collector and shop references.",
            },
        },
        requestType: {
            label: "REQUEST TYPE",
            purchase: "PURCHASE REQUEST",
            trade: "TRADE INQUIRY",
            purchaseHint:
                "Add physical listings and service requests, then send one combined WhatsApp inquiry.",
            tradeHint:
                "Trade inquiries only include listings marked as open to trades or sale or trade.",
        },
        categories: {
            ariaLabel: "Product category filters",
            label: "BROWSE BY CATEGORY",
            all: "ALL ITEMS",
            card: "CARDS",
            pony: "BRUSHABLES",
            handmade: "HANDMADE",
            clothing: "PONY WEAR",
            service: "SERVICES",
        },
        archiveLabels: {
            pony: "PONY ARCHIVE",
            card: "CARD ARCHIVE",
            handmade: "HANDMADE ARCHIVE",
            clothing: "PONY WEAR ARCHIVE",
            service: "COLLECTOR SERVICE",
        },
        listingModes: {
            sale: "FOR SALE",
            trade: "TRADE",
            "sale-or-trade": "SALE OR TRADE",
            service: "SERVICE REQUEST",
        },
        priceToBeConfirmed: "PRICE TO BE CONFIRMED",
        brands: {
            ariaLabel: "Card brand filters",
            label: "SELECT CARD BRAND",
            all: "ALL CARD BRANDS",
            kayou: "KAYOU",
        },
        editions: {
            ariaLabel: "Kayou pack filters",
            label: "SELECT PACK",
            all: "ALL PACKS",
            "rainbow-4": "RAINBOW EDITION SERIES 4",
            "moon-5": "MOON 5",
            "moon-6": "MOON 6",
            "moon-7": "MOON 7",
            "moon-8": "MOON 8",
            "moon-9": "MOON 9",
            "moon-11": "MOON 11",
            "adventure-1": "ADVENTURE TRIP 1",
        },
        rarity: {
            ariaLabel: "Rarity filters",
            label: "FILTER BY RARITY",
            all: "ALL RARITIES",
        },
        quick: {
            ariaLabel: "{category} quick filters",
            label: "QUICK FILTERS",
            pony: { all: "ALL BRUSHABLES", g4: "G4" },
            handmade: {
                all: "ALL HANDMADE",
                accessories: "ACCESSORIES",
                custom: "CUSTOM",
            },
            clothing: {
                all: "ALL PONY WEAR",
                g4: "G4",
                size8: "8 CM",
                custom: "CUSTOM",
            },
            service: {
                all: "ALL SERVICES",
                restoration: "RESTORATION",
                ponyWear: "PONY WEAR",
                future: "FUTURE SERVICES",
            },
        },
        search: {
            label: "SEARCH {view}",
            placeholder: "Character, item code, rarity, series...",
        },
        results: { one: "LISTING FOUND", many: "LISTINGS FOUND" },
        empty: {
            noResults: "NO LISTINGS FOUND",
            noResultsHint:
                "Try another filter combination or reset the current shop filters.",
            reset: "RESET SHOP FILTERS",
            noInventory: "INVENTORY IN PREPARATION",
            noInventoryCopy:
                "There are no published listings yet. Please check back soon for ponies, cards, handmade pieces and collector services.",
        },
        group: {
            reservationTitle: "MULTI-ITEM RESERVATION",
            saleTitle: "MULTI-ITEM SALE",
            tradeTitle: "MULTI-ITEM TRADE",
            reservationNote: "PART OF A MULTI-ITEM RESERVATION",
            saleNote: "PART OF A MULTI-ITEM SALE",
            tradeNote: "PART OF A MULTI-ITEM TRADE",
            infoReservation: "FULL RESERVATION DETAILS",
            infoSale: "FULL SALE DETAILS",
            infoTrade: "FULL TRADE DETAILS",
            listingOne: "LISTING",
            listingMany: "LISTINGS",
        },
        card: {
            moreInfo: "MORE INFO",
            addToRequest: "ADD TO BASKET",
            addAnother: "ADD ANOTHER · {n}",
            addServiceRequest: "ADD SERVICE REQUEST",
            serviceRequestAdded: "SERVICE REQUEST ADDED",
            requestOpen: "REQUEST OPEN",
            inStock: "IN STOCK · {n}",
            reserved: "RESERVED · {n}",
            sold: "SOLD · {n}",
            traded: "TRADED · {n}",
            secondaryReserved: "{n} RESERVED",
            secondarySold: "{n} SOLD",
            notOpenToTrades: "THIS LISTING IS NOT OPEN TO TRADES",
            notAvailableForPurchase:
                "THIS LISTING IS NOT AVAILABLE FOR PURCHASE",
            flipHint: "TAP THE IMAGE TO FLIP IT",
            showFrontAria: "Show front side of {name}",
            showReverseAria: "Show the other side of {name}",
            reverseOf: "Other side of {name}",
        },
        pagination: {
            ariaLabel: "Catalog page navigation",
            label: "Page {current} of {total}",
            previous: "← PREVIOUS",
            next: "NEXT →",
            goToPageAria: "Go to page",
            previousPageAria: "Previous page",
            nextPageAria: "Next page",
        },
        basket: {
            requestList: "REQUEST LIST",
            tradeList: "TRADE LIST",
            itemCountOne: "ITEM",
            itemCountMany: "ITEMS",
            typeLabel: "REQUEST TYPE",
            purchase: "PURCHASE",
            trade: "TRADE",
            serviceRequest: "SERVICE REQUEST",
            inStockSuffix: "IN STOCK {n}",
            remove: "REMOVE",
            subtotal: "PRODUCT SUBTOTAL · {amount} COP",
            note: "You pay nothing yet\nNavyri confirms everything with you on WhatsApp.",
            receiptTitle: "Your order",
            receiptShop: "Navyri · Collector shop",
            wantPurchase: "I want to buy",
            wantTrade: "I want to trade",
            subtotalLabel: "SUBTOTAL",
            shippingLabel: "Shipping",
            shippingTbd: "to be confirmed",
            receiptStamp: "Ready to send",
            removeItemAria: "Remove {name} from your order",
            notAvailableTrade: "Not available for trade",
            notAvailablePurchase: "Not available for purchase",
            sendOrder: "Send order on WhatsApp",
            clearOrder: "Clear cart",
            clear: "CLEAR REQUEST",
            send: "SEND REQUEST ON WHATSAPP",
            minimizeAria: "Minimize request basket",
            openAriaEmpty: "Open request list (empty cart)",
            emptyTitle: "Your cart is empty",
            emptyCopy:
                "You have not added anything yet. Browse the catalog and tap “Add to basket” on anything you like.",
            openAriaOne: "Open request list with {n} item",
            openAriaMany: "Open request list with {n} items",
            removeOneAria: "Remove one {name}",
            addOneAria: "Add one more {name}",
        },
        modal: {
            closeAria: "Close listing details",
            rarity: "RARITY",
            reference: "REFERENCE",
            condition: "CONDITION",
            included: "INCLUDED",
            listingType: "LISTING TYPE",
            inStock: "IN STOCK",
            reserved: "RESERVED",
            sold: "SOLD",
            traded: "TRADED",
            reservationNote: "PART OF A MULTI-ITEM RESERVATION",
            saleNote: "PART OF A MULTI-ITEM SALE",
            tradeNote: "PART OF A MULTI-ITEM TRADE",
            soldOn: "SOLD ON {date}",
            tradedOn: "TRADED ON {date}",
            referenceValue: "Reference value for the trade",
            groupItems: "ITEMS IN THIS ORDER",
            groupTotal: "TOTAL",
            temporarilyReserved:
                "This listing is temporarily reserved and is not currently open for new inquiries.",
            clientReferences: "CLIENT REFERENCES",
            saleReference: "SALE REFERENCE",
            previous: "← PREVIOUS",
            next: "NEXT →",
            previousAria: "Show previous client reference",
            nextAria: "Show next client reference",
        },
    },
};

type ShopText = typeof shopEn;

const shopEs: ShopText = {
    page: {
        ariaLabel: "Tienda de coleccionismo de Navyri",
        title: "Mercado de Coleccionistas Navyri",
        intro: {
            titlebarLeft: "MERCADO DE COLECCIONISTAS / ARCHIVO DE PRODUCTOS",
            titlebarRight: "INVENTARIO EN LÍNEA",
            eyebrow: "ARCHIVO DE TIENDA NAVYRI",
            heading: "~ MERCADO DE COLECCIONISTAS ~",
            body: "Un pequeño catálogo de coleccionista con cartas Kayou, ponies brushables de My Little Pony, piezas hechas a mano, ropa personalizada para pony G4, trabajos de restauración y futuros servicios para coleccionistas.",
        },
        notice: {
            titlebarLeft: "AVISO DE ACCESO A LA TIENDA",
            titlebarRight: "SOLO COLOMBIA",
            heading: "VENTAS Y SERVICIOS SOLO EN COLOMBIA",
            body: "Los artículos físicos, el envío, los trabajos de restauración, la ropa personalizada para ponies y los servicios de coleccionista están disponibles actualmente solo dentro de Colombia. La disponibilidad, las opciones de entrega, el costo de envío, los datos de pago y las cotizaciones personalizadas se confirman de forma personal por WhatsApp Business.",
        },
        inventory: {
            titlebarLeft: "INVENTARIO DEL MERCADO",
            availableLabel: "UNIDADES DISPONIBLES",
        },
        tiktok: {
            titlebarLeft: "SEÑAL DE COLECCIÓN",
            titlebarRight: "TIKTOK",
            handle: "@SKYARTMLP",
            body: "Contenido de colección, cartas Kayou, hallazgos de ponies, empaques, trabajos de restauración, proyectos hechos a mano y futuras actualizaciones del catálogo.",
            cta: "VISITAR TIKTOK",
        },
        scope: {
            titlebarLeft: "ALCANCE DEL MERCADO",
            titlebarRight: "QUÉ VIVE AQUÍ",
            items: [
                "Cartas Kayou, hallazgos de coleccionista y próximos lanzamientos de cartas.",
                "Ponies brushables de My Little Pony y otros ponies coleccionables.",
                "Piezas hechas a mano, accesorios y pequeños proyectos personalizados de coleccionista.",
                "Ropa personalizada para ponies brushables G4 de 8 cm de My Little Pony.",
                "Solicitudes de restauración y cuidado de colección de My Little Pony.",
                "Podrían añadirse servicios futuros a medida que el trabajo de coleccionista de Navyri crece.",
            ],
        },
        howTo: {
            titlebarLeft: "CÓMO SOLICITAR",
            titlebarRight: "WHATSAPP BUSINESS",
            items: [
                "Abre cualquier artículo disponible y selecciona el botón de WhatsApp.",
                "Para artículos físicos, pregunta por la disponibilidad, fotos adicionales, videos y opciones de entrega.",
                "Para trabajos de restauración o personalizados, envía fotos claras o explica tu idea y los detalles solicitados.",
                "Una cotización final depende de los materiales, el estado, la complejidad, el tamaño del paquete y la ciudad de destino.",
                "Por favor no hagas llamadas sin confirmación previa.",
            ],
        },
        payment: {
            titlebarLeft: "PAGO Y ENTREGA",
            titlebarRight: "COLOMBIA",
            methods: ["BANCOLOMBIA", "ARQ", "BRE-B KEY"],
            note: "Los datos de pago se comparten solo después de confirmar el artículo o servicio, la ciudad de destino, el método de entrega, el monto de envío y el total final por WhatsApp Business.",
        },
        care: {
            titlebarLeft: "NOTAS DE CUIDADO DEL COLECCIONISTA",
            titlebarRight: "LEE ANTES DE SOLICITAR",
            entries: [
                {
                    term: "EL ESTADO SE INDICA DE FORMA INDIVIDUAL",
                    description:
                        "Cada artículo físico tiene su propia nota de estado. Lee los detalles del artículo antes de solicitarlo.",
                },
                {
                    term: "FOTOS DEL ARTÍCULO REAL",
                    description:
                        "Algunos artículos se pueden voltear: el frente puede ser una imagen de referencia y el dorso mostrar el artículo real ofrecido.",
                },
                {
                    term: "FOTOS Y VIDEOS ADICIONALES",
                    description:
                        "Puedes solicitar más material visual antes de confirmar una compra, una reserva o un servicio.",
                },
                {
                    term: "ENVÍO PROTEGIDO",
                    description:
                        "Los artículos físicos se empacan cuidadosamente según su tamaño, fragilidad y las necesidades del coleccionista.",
                },
                {
                    term: "COTIZACIONES DE SERVICIOS PERSONALIZADOS",
                    description:
                        "Los trabajos de restauración y por encargo se cotizan de forma individual después de revisar la solicitud.",
                },
            ],
        },
        status: {
            titlebarLeft: "ESTADO DEL INVENTARIO",
            titlebarRight: "GUÍA DEL ARCHIVO",
            entries: [
                {
                    term: "DISPONIBLE",
                    description:
                        "Abierta para preguntas, solicitudes de compra o solicitudes de cotización de servicios por WhatsApp.",
                },
                {
                    term: "RESERVADO",
                    description:
                        "Reservado temporalmente para otra persona y no disponible actualmente para nuevas consultas.",
                },
                {
                    term: "ARCHIVO DE VENTAS",
                    description:
                        "Artículos completados guardados como referencias de la tienda. Algunos pueden incluir imágenes de referencia de clientes dentro de su panel de detalles.",
                },
            ],
        },
        reviews: {
            titlebarLeft: "RESEÑAS DE CLIENTES",
            entryTitle: "Lo que dicen los clientes",
            entryEmpty: "Aún no hay reseñas publicadas.",
            entryCount: "Promedio {average} ★ · {n} reseñas de clientes",
            viewReviews: "Ver reseñas",
            backToShop: "Volver a la tienda",
            eyebrow: "Mercado de Coleccionistas Navyri",
            pageTitle: "~ Lo que dicen los clientes ~",
            pathLabel: "Ruta",
            reviewsLabel: "Reseñas",
            noReviewsShort: "SIN RESEÑAS AÚN",
            linkedPurchase: "Compra / intercambio real",
            accessPanelRight: "COMPRA CONFIRMADA",
            how: {
                titlebarLeft: "CÓMO DEJAR TU RESEÑA",
                heading: "Deja tu reseña en 3 pasos",
                items: [
                    "Confirma tu compra o intercambio con Navyri por WhatsApp y recibe tu acceso de cliente.",
                    "Inicia sesión aquí con el usuario y la contraseña de tu compra.",
                    "Elige tus estrellas y escribe tu reseña: se publica al instante en la tienda.",
                ],
            },
            verified: {
                titlebarLeft: "RESEÑAS VERIFICADAS",
                items: [
                    "Solo se pueden reseñar compras e intercambios confirmados.",
                    "Cada reseña enlaza a su artículo real, mostrado bajo la reseña.",
                    "Las reseñas se publican al instante y se pueden retirar desde el panel si hace falta.",
                ],
            },
            empty: "Aún no hay reseñas publicadas.",
            ratedAria: "Valoración de {n} sobre 5",
            access: {
                loginTitle: "Acceso de clientes",
                loginHint:
                    "Escribe el usuario y contraseña de tu compra para dejar tu reseña.",
                username: "Usuario",
                password: "Contraseña",
                login: "Entrar",
                logout: "Cerrar sesión",
                yourPurchase: "Tu compra",
                rating: "Tu valoración",
                reviewText: "Tu reseña",
                reviewPlaceholder: "¿Cómo te llegó tu carta?",
                displayName: "Nombre visible (opcional)",
                displayNamePlaceholder: "Tu nombre o apodo",
                submit: "Enviar reseña",
                sent: "¡Gracias! Tu reseña ya está publicada en la tienda.",
                invalidLogin: "Usuario o contraseña incorrectos.",
                textRequired: "Elige tus estrellas y escribe tu reseña.",
                genericError: "Algo salió mal. Inténtalo de nuevo.",
            },
        },
    },
    catalog: {
        sectionsAria: "Secciones del inventario",
        views: {
            available: {
                label: "DISPONIBLE",
                emptyTitle: "SIN ARTÍCULOS DISPONIBLES",
                emptyCopy:
                    "Ahora mismo no hay artículos ni servicios activos publicados. Vuelve pronto por nuevas cartas, ponies, piezas hechas a mano y servicios de coleccionista.",
            },
            reserved: {
                label: "RESERVADO",
                emptyTitle: "SIN ARTÍCULOS RESERVADOS",
                emptyCopy: "Ahora mismo no hay artículos marcados como reservados.",
            },
            sold: {
                label: "ARCHIVO DE VENTAS",
                emptyTitle: "AÚN SIN VENTAS ARCHIVADAS",
                emptyCopy:
                    "Las ventas completadas aparecerán aquí como referencias de coleccionista y de la tienda.",
            },
        },
        requestType: {
            label: "TIPO DE SOLICITUD",
            purchase: "SOLICITUD DE COMPRA",
            trade: "CONSULTA DE INTERCAMBIO",
            purchaseHint:
                "Añade artículos físicos y solicitudes de servicio, y luego envía una sola consulta combinada por WhatsApp.",
            tradeHint:
                "Las consultas de intercambio solo incluyen artículos marcados como abiertos a intercambios o venta o intercambio.",
        },
        categories: {
            ariaLabel: "Filtros de categoría de producto",
            label: "EXPLORAR POR CATEGORÍA",
            all: "TODOS LOS ARTÍCULOS",
            card: "CARTAS",
            pony: "BRUSHABLES",
            handmade: "HECHO A MANO",
            clothing: "ROPA DE PONY",
            service: "SERVICIOS",
        },
        archiveLabels: {
            pony: "ARCHIVO DE PONIES",
            card: "ARCHIVO DE CARTAS",
            handmade: "ARCHIVO HECHO A MANO",
            clothing: "ARCHIVO DE ROPA DE PONY",
            service: "SERVICIO DE COLECCIONISTA",
        },
        listingModes: {
            sale: "EN VENTA",
            trade: "INTERCAMBIO",
            "sale-or-trade": "VENTA O INTERCAMBIO",
            service: "SOLICITUD DE SERVICIO",
        },
        priceToBeConfirmed: "PRECIO POR CONFIRMAR",
        brands: {
            ariaLabel: "Filtros de marca de cartas",
            label: "SELECCIONA MARCA DE CARTA",
            all: "TODAS LAS MARCAS",
            kayou: "KAYOU",
        },
        editions: {
            ariaLabel: "Filtros de pack Kayou",
            label: "SELECCIONA PACK",
            all: "TODOS LOS PACKS",
            "rainbow-4": "RAINBOW EDITION SERIES 4",
            "moon-5": "MOON 5",
            "moon-6": "MOON 6",
            "moon-7": "MOON 7",
            "moon-8": "MOON 8",
            "moon-9": "MOON 9",
            "moon-11": "MOON 11",
            "adventure-1": "ADVENTURE TRIP 1",
        },
        rarity: {
            ariaLabel: "Filtros de rareza",
            label: "FILTRAR POR RAREZA",
            all: "TODAS LAS RAREZAS",
        },
        quick: {
            ariaLabel: "Filtros rápidos de {category}",
            label: "FILTROS RÁPIDOS",
            pony: { all: "TODOS LOS BRUSHABLES", g4: "G4" },
            handmade: {
                all: "TODO HECHO A MANO",
                accessories: "ACCESORIOS",
                custom: "PERSONALIZADO",
            },
            clothing: {
                all: "TODA LA ROPA DE PONY",
                g4: "G4",
                size8: "8 CM",
                custom: "PERSONALIZADO",
            },
            service: {
                all: "TODOS LOS SERVICIOS",
                restoration: "RESTAURACIÓN",
                ponyWear: "ROPA DE PONY",
                future: "SERVICIOS FUTUROS",
            },
        },
        search: {
            label: "BUSCAR EN {view}",
            placeholder: "Personaje, código del artículo, rareza, serie...",
        },
        results: { one: "ARTÍCULO ENCONTRADO", many: "ARTÍCULOS ENCONTRADOS" },
        empty: {
            noResults: "SIN ARTÍCULOS ENCONTRADOS",
            noResultsHint:
                "Prueba otra combinación de filtros o restablece los filtros actuales de la tienda.",
            reset: "RESTABLECER FILTROS DE LA TIENDA",
            noInventory: "INVENTARIO EN PREPARACIÓN",
            noInventoryCopy:
                "Aún no hay artículos publicados. Vuelve pronto por ponies, cartas, piezas hechas a mano y servicios de coleccionista.",
        },
        group: {
            reservationTitle: "RESERVACIÓN DE VARIOS ARTÍCULOS",
            saleTitle: "VENTA DE VARIOS ARTÍCULOS",
            tradeTitle: "INTERCAMBIO DE VARIOS ARTÍCULOS",
            reservationNote: "PARTE DE UNA RESERVACIÓN DE VARIOS ARTÍCULOS",
            saleNote: "PARTE DE UNA VENTA DE VARIOS ARTÍCULOS",
            tradeNote: "PARTE DE UN INTERCAMBIO DE VARIOS ARTÍCULOS",
            infoReservation: "INFORMACIÓN COMPLETA DE LA RESERVA",
            infoSale: "INFORMACIÓN COMPLETA DE LA VENTA",
            infoTrade: "INFORMACIÓN COMPLETA DEL INTERCAMBIO",
            listingOne: "ARTÍCULO",
            listingMany: "ARTÍCULOS",
        },
        card: {
            moreInfo: "MÁS INFO",
            addToRequest: "AÑADIR A LA CESTA",
            addAnother: "AÑADIR OTRO · {n}",
            addServiceRequest: "AÑADIR SOLICITUD DE SERVICIO",
            serviceRequestAdded: "SOLICITUD DE SERVICIO AÑADIDA",
            requestOpen: "SOLICITUDES ABIERTAS",
            inStock: "EN STOCK · {n}",
            reserved: "RESERVADO · {n}",
            sold: "VENDIDO · {n}",
            traded: "INTERCAMBIADO · {n}",
            secondaryReserved: "EN RESERVA: {n}",
            secondarySold: "VENDIDOS: {n}",
            notOpenToTrades: "ESTE ARTÍCULO NO ESTÁ ABIERTO A INTERCAMBIOS",
            notAvailableForPurchase:
                "ESTE ARTÍCULO NO ESTÁ DISPONIBLE PARA LA COMPRA",
            flipHint: "TOCA LA IMAGEN PARA VOLTEARLA",
            showFrontAria: "Mostrar el lado frontal de {name}",
            showReverseAria: "Mostrar el otro lado de {name}",
            reverseOf: "Otro lado de {name}",
        },
        pagination: {
            ariaLabel: "Navegación de páginas del catálogo",
            label: "Página {current} de {total}",
            previous: "← ANTERIOR",
            next: "SIGUIENTE →",
            goToPageAria: "Ir a la página",
            previousPageAria: "Página anterior",
            nextPageAria: "Página siguiente",
        },
        basket: {
            requestList: "LISTA DE SOLICITUD",
            tradeList: "LISTA DE INTERCAMBIO",
            itemCountOne: "ARTÍCULO",
            itemCountMany: "ARTÍCULOS",
            typeLabel: "TIPO DE SOLICITUD",
            purchase: "COMPRA",
            trade: "INTERCAMBIO",
            serviceRequest: "SOLICITUD DE SERVICIO",
            inStockSuffix: "EN STOCK {n}",
            remove: "QUITAR",
            subtotal: "SUBTOTAL DE PRODUCTOS · {amount} COP",
            note: "Aún no pagas nada\nNavyri te confirma todo por WhatsApp!",
            receiptTitle: "Tu pedido",
            receiptShop: "Navyri · Tienda de coleccionista",
            wantPurchase: "Quiero comprar",
            wantTrade: "Quiero intercambiar",
            subtotalLabel: "SUBTOTAL",
            shippingLabel: "Envío",
            shippingTbd: "por confirmar",
            receiptStamp: "Listo para enviar",
            removeItemAria: "Quitar {name} de tu pedido",
            notAvailableTrade: "No disponible para intercambio",
            notAvailablePurchase: "No disponible para compra",
            sendOrder: "Enviar pedido por WhatsApp",
            clearOrder: "Vaciar carrito",
            clear: "VACIAR LA SOLICITUD",
            send: "ENVIAR SOLICITUD POR WHATSAPP",
            minimizeAria: "Minimizar la lista de solicitud",
            openAriaEmpty: "Abrir la lista de solicitud (carrito vacío)",
            emptyTitle: "Tu carrito está vacío",
            emptyCopy:
                "Aún no agregaste nada. Explora el catálogo y toca «Añadir a la cesta» en lo que te guste.",
            openAriaOne: "Abrir la lista de solicitud con {n} artículo",
            openAriaMany: "Abrir la lista de solicitud con {n} artículos",
            removeOneAria: "Quitar uno: {name}",
            addOneAria: "Añadir uno más: {name}",
        },
        modal: {
            closeAria: "Cerrar los detalles del artículo",
            rarity: "RAREZA",
            reference: "REFERENCIA",
            condition: "ESTADO",
            included: "INCLUIDO",
            listingType: "TIPO DE ARTÍCULO",
            inStock: "EN STOCK",
            reserved: "RESERVADO",
            sold: "VENDIDO",
            traded: "INTERCAMBIADO",
            reservationNote: "PARTE DE UNA RESERVACIÓN DE VARIOS ARTÍCULOS",
            saleNote: "PARTE DE UNA VENTA DE VARIOS ARTÍCULOS",
            tradeNote: "PARTE DE UN INTERCAMBIO DE VARIOS ARTÍCULOS",
            soldOn: "VENDIDO EL {date}",
            tradedOn: "INTERCAMBIADO EL {date}",
            referenceValue: "Valor de referencia para el intercambio",
            groupItems: "ARTÍCULOS DE ESTE PEDIDO",
            groupTotal: "TOTAL",
            temporarilyReserved:
                "Este artículo está reservado temporalmente y no está disponible actualmente para nuevas consultas.",
            clientReferences: "REFERENCIAS DE CLIENTES",
            saleReference: "REFERENCIA DE VENTA",
            previous: "← ANTERIOR",
            next: "SIGUIENTE →",
            previousAria: "Mostrar la referencia de cliente anterior",
            nextAria: "Mostrar la referencia de cliente siguiente",
        },
    },
};

/** Replaces `{placeholder}` tokens in a shop copy string. */
export function fillShopText(
    template: string,
    values: Record<string, string | number>,
): string {
    return template.replace(/\{(\w+)\}/g, (match, key) =>
        key in values ? String(values[key]) : match,
    );
}

export type { ShopText };

/** Shop copy for a locale ("/shop" → Spanish, "/en/shop" → English). */
export function getShopText(locale: Locale): ShopText {
    return locale === "es" ? shopEs : shopEn;
}

export { shopEn, shopEs };
