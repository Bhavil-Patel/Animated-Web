import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart } from "lucide-react";

import blushDesignerPortrait from "../Assets/Images/BridalCollection/blush-pink-designer-lehenga-portrait.png";
import blushGarden from "../Assets/Images/BridalCollection/blush-pink-embroidered-bridal-lehenga-garden.png";
import champagnePalace from "../Assets/Images/BridalCollection/champagne-gold-bridal-lehenga-palace.png";
import darkBrownPalace from "../Assets/Images/BridalCollection/dark-brown-bridal-lehenga-palace.png";
import ivoryFloral from "../Assets/Images/BridalCollection/ivory-floral-embroidered-lehenga.png";
import ivoryGoldVeil from "../Assets/Images/BridalCollection/ivory-gold-bridal-lehenga-veil.png";
import mauveStaircase from "../Assets/Images/BridalCollection/mauve-embroidered-lehenga-royal-staircase.png";
import peachInterior from "../Assets/Images/BridalCollection/peach-bridal-lehenga-draped-interior.png";
import roseGoldVeil from "../Assets/Images/BridalCollection/rose-gold-bridal-lehenga-veil-portrait.png";

export const BRIDAL_ITEMS = [
    {
        id: "bridal-01",
        name: "Gulab Zari Lehenga",
        subtitle: "Pure Silk & Zardozi",
        price: 54000,
        priceFormatted: "₹54,000",
        category: "THE BRIDAL COLLECTION",
        image: blushDesignerPortrait,
    },
    {
        id: "bridal-02",
        name: "Bagh-e-Bahar Bridal",
        subtitle: "Blush Organza & Resham",
        price: 62500,
        priceFormatted: "₹62,500",
        category: "THE BRIDAL COLLECTION",
        image: blushGarden,
    },
    {
        id: "bridal-03",
        name: "Noor Champagne Gold",
        subtitle: "Tissue Silk & Kasab",
        price: 68000,
        priceFormatted: "₹68,000",
        category: "THE BRIDAL COLLECTION",
        image: champagnePalace,
    },
    {
        id: "bridal-04",
        name: "Manjal Kalyanam Pattu",
        subtitle: "Pure Zari Kanjivaram",
        price: 58900,
        priceFormatted: "₹58,900",
        category: "THE BRIDAL COLLECTION",
        image: ivoryGoldVeil,
    },
    {
        id: "bridal-05",
        name: "Kasturi Velvet Couture",
        subtitle: "Deep Umber Silk & Dabka",
        price: 72000,
        priceFormatted: "₹72,000",
        category: "THE BRIDAL COLLECTION",
        image: darkBrownPalace,
    },
    {
        id: "bridal-06",
        name: "Chandni Floral Ensemble",
        subtitle: "Ivory Silk & Threadwork",
        price: 49500,
        priceFormatted: "₹49,500",
        category: "THE BRIDAL COLLECTION",
        image: ivoryFloral,
    },
    {
        id: "bridal-07",
        name: "Rajwada Mauve Lehenga",
        subtitle: "Crushed Silk & Gota Patti",
        price: 64000,
        priceFormatted: "₹64,000",
        category: "THE BRIDAL COLLECTION",
        image: mauveStaircase,
    },
    {
        id: "bridal-08",
        name: "Kesar Peach Drape",
        subtitle: "Handloom Tissue & Pearls",
        price: 52000,
        priceFormatted: "₹52,000",
        category: "THE BRIDAL COLLECTION",
        image: peachInterior,
    },
    {
        id: "bridal-09",
        name: "Ruhani Rose Gold",
        subtitle: "Sheer Veil & Sequin Jaal",
        price: 66500,
        priceFormatted: "₹66,500",
        category: "THE BRIDAL COLLECTION",
        image: roseGoldVeil,
    },
];

// Shortest circular offset in [-total/2, total/2]
function getCircularOffset(index, activeIndex, total) {
    let diff = index - activeIndex;
    const half = total / 2;
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
}

function BridalCollection({
    bagItems: externalBagItems,
    setBagItems: externalSetBagItems,
    likedItems: externalLikedItems,
    setLikedItems: externalSetLikedItems,
} = {}) {
    const [activeIndex, setActiveIndex] = useState(3);
    const [internalBagItems, setInternalBagItems] = useState({});
    const [internalLikedItems, setInternalLikedItems] = useState({});
    const [isPaused, setIsPaused] = useState(false);

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;
    const likedItems = externalLikedItems ?? internalLikedItems;
    const setLikedItems = externalSetLikedItems ?? setInternalLikedItems;

    const pointerStartX = useRef(null);
    const didSwipe = useRef(false);
    const total = BRIDAL_ITEMS.length;

    const goNext = useCallback(() => {
        setActiveIndex((prev) => (prev + 1) % total);
    }, [total]);

    const goPrev = useCallback(() => {
        setActiveIndex((prev) => (prev - 1 + total) % total);
    }, [total]);

    useEffect(() => {
        if (isPaused) return;
        const timer = setInterval(goNext, 4500);
        return () => clearInterval(timer);
    }, [isPaused, goNext]);

    const handlePointerDown = (e) => {
        pointerStartX.current = e.clientX;
        didSwipe.current = false;
    };

    const handlePointerUp = (e) => {
        if (pointerStartX.current === null) return;
        const deltaX = e.clientX - pointerStartX.current;
        pointerStartX.current = null;
        if (Math.abs(deltaX) > 40) {
            didSwipe.current = true;
            if (deltaX < 0) {
                goNext();
            } else {
                goPrev();
            }
        }
    };

    const activeItem = BRIDAL_ITEMS[activeIndex];
    const activeBagKey = `bridal:${activeItem.id}`;
    const isAdded = Boolean(bagItems[activeBagKey]);
    const isLiked = Boolean(likedItems[activeBagKey]);

    const toggleBag = () => {
        setBagItems((prev) => ({
            ...prev,
            [activeBagKey]: !prev[activeBagKey],
        }));
    };

    const toggleLike = () => {
        setLikedItems((prev) => ({
            ...prev,
            [activeBagKey]: !prev[activeBagKey],
        }));
    };

    return (
        <section
            id="bridalCollection"
            className="w-full overflow-hidden pt-12 pb-20 md:pt-16 md:pb-24 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Centered Header */}
            <div className="mx-auto max-w-4xl px-6 text-center">
                <div className="mb-2 flex items-center justify-center gap-2.5">
                    <div className="mb-3 flex items-center gap-3">
                        <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8b1e3f] md:text-xs">
                            For the Muhurtham and Every Vow After
                        </p>
                        <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                    </div>
                </div>

                <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                    The Bridal{" "}
                    <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-5xl tracking-tight text-transparent md:text-6xl">Collection</span>
                </h2>
            </div>

            {/* Arched Fan Carousel Stage */}
            <div
                className="relative mx-auto mt-8 h-[330px] w-full max-w-[1320px] touch-pan-y sm:h-[370px] md:mt-10 md:h-[400px]"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => {
                    pointerStartX.current = null;
                }}
            >
                {BRIDAL_ITEMS.map((item, idx) => {
                    const offset = getCircularOffset(idx, activeIndex, total);
                    const absOffset = Math.abs(offset);
                    const isVisible = absOffset <= 3;

                    // Tightly overlapping semi-circular arch fan matching reference UI
                    const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;
                    const translateX =
                        absOffset === 0
                            ? 0
                            : absOffset === 1
                                ? sign * 168
                                : absOffset === 2
                                    ? sign * 320
                                    : sign * 452;
                    const translateY =
                        absOffset === 0
                            ? 0
                            : absOffset === 1
                                ? 22
                                : absOffset === 2
                                    ? 52
                                    : 88;
                    const rotate = offset * 8;
                    const scale =
                        absOffset === 0
                            ? 1
                            : absOffset === 1
                                ? 0.88
                                : absOffset === 2
                                    ? 0.76
                                    : 0.64;
                    const zIndex = 20 - absOffset * 3;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-label={`View ${item.name}`}
                            onClick={() => {
                                if (didSwipe.current) {
                                    didSwipe.current = false;
                                    return;
                                }
                                if (offset !== 0) setActiveIndex(idx);
                            }}
                            style={{
                                transform: `translate3d(calc(-50% + ${translateX}px), ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                                opacity: isVisible ? 1 : 0,
                                zIndex,
                                pointerEvents: isVisible ? "auto" : "none",
                            }}
                            className={`group absolute left-1/2 top-0 h-[310px] w-[205px] origin-center overflow-hidden rounded-t-full rounded-b-[4px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus:outline-none sm:h-[345px] sm:w-[228px] md:h-[375px] md:w-[248px] ${absOffset === 0
                                ? "cursor-default shadow-[0_22px_45px_-12px_rgba(31,26,23,0.28)]"
                                : "cursor-pointer shadow-[0_12px_28px_-10px_rgba(31,26,23,0.16)]"
                                }`}
                        >
                            <img
                                src={item.image}
                                alt={item.name}
                                draggable={false}
                                className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                            />
                            {/* Soft faded veil on side cards so center card pops */}
                            <div
                                className="pointer-events-none absolute inset-0 bg-[#faf7f2] transition-opacity duration-500"
                                style={{
                                    opacity:
                                        absOffset === 0
                                            ? 0
                                            : absOffset === 1
                                                ? 0.22
                                                : absOffset === 2
                                                    ? 0.42
                                                    : 0.62,
                                }}
                            />
                        </button>
                    );
                })}
            </div>

            {/* Active Piece Details & Controls */}
            <div className="relative z-30 mx-auto mt-1 flex max-w-md flex-col items-center px-6 text-center md:mt-2">
                <h3 className="text-lg font-medium tracking-tight text-[#1f1a17] md:text-[21px]">
                    {activeItem.name}
                </h3>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                    {activeItem.subtitle}
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-500">
                    {activeItem.priceFormatted}
                </p>

                {/* Controls Row: <-  [ Add to cart ]  ♡  -> */}
                <div className="mt-3.5 flex items-center justify-center gap-4">
                    <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous bridal piece"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#1f1a17]/60 transition hover:bg-[#1f1a17]/5 hover:text-[#1f1a17]"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" />
                    </button>

                    <button
                        type="button"
                        onClick={toggleBag}
                        className={`flex h-9 min-w-[138px] items-center justify-center gap-1.5 rounded-full px-6 text-xs font-medium tracking-wide transition-all duration-300 ${isAdded
                            ? "bg-[#1f1a17] text-[#faf7f2] hover:bg-[#332b26]"
                            : "bg-[#c41e3a] text-white hover:bg-[#a61830] shadow-[0_6px_18px_-4px_rgba(196,30,58,0.45)]"
                            }`}
                    >
                        {isAdded ? (
                            <>
                                <Check className="h-3.5 w-3.5" />
                                <span>Added to cart</span>
                            </>
                        ) : (
                            <span>Add to cart</span>
                        )}
                    </button>

                    <button
                        type="button"
                        onClick={toggleLike}
                        aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
                        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${isLiked
                            ? "text-[#c41e3a]"
                            : "text-[#1f1a17]/60 hover:bg-[#1f1a17]/5 hover:text-[#1f1a17]"
                            }`}
                    >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? "fill-current" : ""}`} />
                    </button>

                    <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next bridal piece"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#1f1a17]/60 transition hover:bg-[#1f1a17]/5 hover:text-[#1f1a17]"
                    >
                        <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                </div>

                {/* Pagination Dots */}
                <div className="mt-4 flex items-center justify-center gap-1.5">
                    {BRIDAL_ITEMS.map((item, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-label={`Go to ${item.name}`}
                                onClick={() => setActiveIndex(idx)}
                                className={`h-1 rounded-full transition-all duration-300 ${isActive
                                    ? "w-4 bg-[#c99b42]"
                                    : "w-1 bg-[#1f1a17]/20 hover:bg-[#1f1a17]/40"
                                    }`}
                            />
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

export default BridalCollection;
