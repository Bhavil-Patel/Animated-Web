import React, { useMemo } from "react";
import { ShoppingBag, X } from "lucide-react";
import { WORN_IN_LIGHT_ITEMS } from "../data/wornInLightData";
import { LOOKS_DATA } from "../data/looksData";
import { RAIL_ITEMS } from "../data/railData";
import { REELS as SILK_REELS } from "../Sections/SilkInMotion";
import { BRIDAL_ITEMS } from "../Sections/BridalCollection";
import { WEAVE_DISCOUNT_RATE, WEAVE_SILKS } from "../data/oneWeaveData";

const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

function resolveBagEntry(key) {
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

    // 2. Rail items (e.g. "rail:...")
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

function CartModal({ isOpen, onClose, bagItems = {}, onRemoveItem }) {
    const resolvedItems = useMemo(() => {
        return Object.entries(bagItems)
            .filter(([, added]) => Boolean(added))
            .map(([key]) => resolveBagEntry(key));
    }, [bagItems]);

    const totalAmount = useMemo(() => {
        return resolvedItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    }, [resolvedItems]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-md rounded-3xl bg-[#faf7f2] p-6 text-[#1f1a17] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-[#1f1a17]/10 pb-3.5">
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-[#a81c36]" />
                        <h3 className="text-base font-semibold">
                            Your Bag ({resolvedItems.length})
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close cart"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1f1a17] shadow-sm transition hover:bg-[#f0e9df]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                    {resolvedItems.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#1f1a17]/60">
                            Your bag is currently empty. Tap “Add to Cart” on any saree card.
                        </p>
                    ) : (
                        resolvedItems.map((item) => (
                            <div
                                key={item.key}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-[#1f1a17]/10 bg-white p-2.5"
                            >
                                <div className="flex items-center gap-3">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-14 w-11 rounded-xl object-cover object-top"
                                        />
                                    ) : item.weaveColors ? (
                                        <div className="flex h-14 w-11 shrink-0 flex-col overflow-hidden rounded-xl border border-[#1f1a17]/10">
                                            {item.weaveColors.map((color, idx) => (
                                                <span
                                                    key={idx}
                                                    className="flex-1 w-full"
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex h-14 w-11 items-center justify-center rounded-xl bg-[#f3e9df] text-[#a81c36]">
                                            <ShoppingBag className="h-4 w-4" />
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9e1b3b]">
                                            {item.category}
                                        </p>
                                        <p className="text-sm font-semibold text-[#1f1a17]">
                                            {item.name}
                                        </p>
                                        {item.price !== null && (
                                            <p className="text-xs font-medium text-[#1f1a17]/70">
                                                {formatINR(item.price)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {onRemoveItem && (
                                    <button
                                        type="button"
                                        onClick={() => onRemoveItem(item.key)}
                                        className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[#1f1a17]/60 transition hover:bg-[#faf4ec] hover:text-[#a81c36]"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {resolvedItems.length > 0 && totalAmount > 0 && (
                    <div className="mt-4 flex items-center justify-between border-t border-[#1f1a17]/10 pt-3.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#1f1a17]/60">
                            Subtotal
                        </span>
                        <span className="text-base font-semibold text-[#1f1a17]">
                            {formatINR(totalAmount)}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CartModal;
