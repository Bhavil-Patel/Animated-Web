import { WORN_IN_LIGHT_ITEMS } from "../data/wornInLightData";
import { LOOKS_DATA } from "../data/looksData";
import { RAIL_ITEMS } from "../data/railData";
import { REELS as SILK_REELS } from "../Sections/SilkInMotion";
import { BRIDAL_ITEMS } from "../Sections/BridalCollection";
import { WEAVE_DISCOUNT_RATE, WEAVE_SILKS } from "../data/oneWeaveData";

export const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

export function resolveProductEntry(key) {
    // 1. Worn in Light items (e.g. "worn-05")
    const worn = WORN_IN_LIGHT_ITEMS.find((item) => item.id === key);
    if (worn) {
        return {
            key,
            name: worn.name,
            category: worn.category,
            price: worn.price,
            image: worn.image,
        };
    }

    // 2. Rail items (e.g. "rail:..." or bare rail item id)
    if (key.startsWith("rail:")) {
        const railId = key.slice(5);
        const railItem = RAIL_ITEMS.find((item) => item.id === railId);
        if (railItem) {
            return {
                key,
                name: railItem.name,
                category: railItem.categoryLabel || railItem.category || "THE RACK",
                price: railItem.price,
                image: railItem.frontImage || railItem.image,
            };
        }
    }

    const bareRailItem = RAIL_ITEMS.find((item) => item.id === key);
    if (bareRailItem) {
        return {
            key,
            name: bareRailItem.name,
            category: bareRailItem.categoryLabel || bareRailItem.category || "THE RACK",
            price: bareRailItem.price,
            image: bareRailItem.frontImage || bareRailItem.image,
        };
    }

    // 3. Pick a Silk items (e.g. "silk:koorai-check")
    if (key.startsWith("silk:")) {
        const silkSlug = key.slice(5).replace(/-/g, " ");
        return {
            key,
            name: silkSlug.replace(/\b\w/g, (c) => c.toUpperCase()),
            category: "PICK A SILK",
            price: null,
            image: null,
        };
    }

    // 3.5 Silk in Motion reels (e.g. "reel:reel-01")
    if (key.startsWith("reel:")) {
        const reelId = key.slice(5);
        const reel = SILK_REELS.find((r) => r.id === reelId);
        if (reel) {
            return {
                key,
                name: reel.title,
                category: reel.category || "SILK IN MOTION",
                price: reel.priceValue,
                image: null,
            };
        }
    }

    // 3.6 Bridal Collection items (e.g. "bridal:bridal-04")
    if (key.startsWith("bridal:")) {
        const bridalId = key.slice(7);
        const bridalItem = BRIDAL_ITEMS.find((b) => b.id === bridalId);
        if (bridalItem) {
            return {
                key,
                name: bridalItem.name,
                category: bridalItem.category || "THE BRIDAL COLLECTION",
                price: bridalItem.price,
                image: bridalItem.image,
            };
        }
    }

    // 3.7 OneWeave 3-silk custom weave (e.g. "weave:id1+id2+id3")
    if (key.startsWith("weave:")) {
        const silkIds = key.slice(6).split("+").filter(Boolean);
        const silks = silkIds
            .map((id) => WEAVE_SILKS.find((s) => s.id === id))
            .filter(Boolean);
        if (silks.length > 0) {
            const rawSum = silks.reduce((sum, s) => sum + s.price, 0);
            const discounted = Math.round(rawSum * (1 - WEAVE_DISCOUNT_RATE));
            return {
                key,
                name: silks.map((s) => s.name).join(" • "),
                category: "THREE SILKS · ONE WEAVE (10% OFF)",
                price: discounted,
                image: null,
                weaveColors: silks.map((s) => s.palette.base),
            };
        }
    }

    // 4. Try the Look pieces (e.g. "greenSaree:saree")
    if (key.includes(":")) {
        const [lookId, pieceId] = key.split(":");
        const look = LOOKS_DATA.find((l) => l.id === lookId);
        const piece = look?.pieces?.find((p) => p.id === pieceId);
        if (piece) {
            return {
                key,
                name: piece.name,
                category: look.title || "TRY THE LOOK",
                price: piece.price,
                image: piece.image || look.image,
            };
        }
    }

    return {
        key,
        name: key,
        category: "SELECTED ITEM",
        price: null,
        image: null,
    };
}
