import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, ShoppingBag, X } from "lucide-react";
import { RAIL_CATEGORIES, RAIL_ITEMS } from "../data/railData";

const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

const wrapIndex = (index, length) => {
    if (length <= 0) return 0;
    return ((index % length) + length) % length;
};

const CAROUSEL_OFFSETS = [-3, -2, -1, 0, 1, 2, 3];

function Rail({
    bagItems: externalBagItems,
    setBagItems: externalSetBagItems,
    likedItems: externalLikedItems,
    setLikedItems: externalSetLikedItems,
} = {}) {
    const [activeCategory, setActiveCategory] = useState("silk-sarees");
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [isCarouselOpen, setIsCarouselOpen] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [slideDir, setSlideDir] = useState("open");
    const [selectedSize, setSelectedSize] = useState("M");
    const [viewSide, setViewSide] = useState("front");
    const [internalLikedItems, setInternalLikedItems] = useState({});
    const [hoveredId, setHoveredId] = useState(null);
    const [internalBagItems, setInternalBagItems] = useState({});

    const trackRef = useRef(null);
    const itemRefs = useRef([]);
    const isDraggingRef = useRef(false);
    const dragStartXRef = useRef(0);
    const dragStartScrollRef = useRef(0);
    const didDragRef = useRef(false);

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;
    const likedItems = externalLikedItems ?? internalLikedItems;
    const setLikedItems = externalSetLikedItems ?? setInternalLikedItems;

    const categoryCounts = useMemo(() => {
        const counts = { all: RAIL_ITEMS.length };
        for (const item of RAIL_ITEMS) {
            counts[item.category] = (counts[item.category] || 0) + 1;
        }
        return counts;
    }, []);

    const filteredItems = useMemo(() => {
        if (activeCategory === "all") return RAIL_ITEMS;
        return RAIL_ITEMS.filter((item) => item.category === activeCategory);
    }, [activeCategory]);

    const activeItem = filteredItems[wrapIndex(selectedIndex, filteredItems.length)] || filteredItems[0];

    useEffect(() => {
        setSelectedIndex(0);
        setIsCarouselOpen(false);
        if (trackRef.current) {
            trackRef.current.scrollTo({ left: 0, behavior: "smooth" });
        }
    }, [activeCategory]);

    const closeCarousel = () => {
        if (!isCarouselOpen || isClosing) return;
        setIsClosing(true);
        setTimeout(() => {
            setIsCarouselOpen(false);
            setIsClosing(false);
        }, 250);
    };

    useEffect(() => {
        if (!isCarouselOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                closeCarousel();
            } else if (e.key === "ArrowLeft") {
                setSlideDir("prev");
                setSelectedIndex((prev) => wrapIndex(prev - 1, filteredItems.length));
            } else if (e.key === "ArrowRight") {
                setSlideDir("next");
                setSelectedIndex((prev) => wrapIndex(prev + 1, filteredItems.length));
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    });

    const sizeOptions = useMemo(() => {
        if (!activeItem) return ["XS", "S", "M", "L", "XL"];
        return ["XS", "S", "M", "L", "XL"];
    }, [activeItem]);

    useEffect(() => {
        if (!sizeOptions.includes(selectedSize)) {
            setSelectedSize(sizeOptions[0]);
        }
    }, [sizeOptions, selectedSize]);

    const handleCategoryClick = (categoryId) => {
        setActiveCategory(categoryId);
    };

    const openCarouselAt = (idx) => {
        const nextIdx = wrapIndex(idx, filteredItems.length);
        setSlideDir("open");
        setViewSide("front");
        setSelectedIndex(nextIdx);
        setIsCarouselOpen(true);
    };

    const stepCarousel = (delta) => {
        setSlideDir(delta > 0 ? "next" : "prev");
        setViewSide("front");
        setSelectedIndex((prev) => wrapIndex(prev + delta, filteredItems.length));
    };

    const toggleBagItem = (itemId) => {
        const key = `rail:${itemId}`;
        setBagItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handlePointerDown = (e) => {
        if (!trackRef.current) return;
        isDraggingRef.current = true;
        didDragRef.current = false;
        dragStartXRef.current = e.clientX;
        dragStartScrollRef.current = trackRef.current.scrollLeft;
    };

    const handlePointerMove = (e) => {
        if (!isDraggingRef.current || !trackRef.current) return;
        const dx = e.clientX - dragStartXRef.current;
        if (Math.abs(dx) > 5) {
            didDragRef.current = true;
        }
        trackRef.current.scrollLeft = dragStartScrollRef.current - dx;
    };

    const handlePointerUp = () => {
        isDraggingRef.current = false;
    };

    const isItemInBag = activeItem ? Boolean(bagItems[`rail:${activeItem.id}`]) : false;

    return (
        <section
            id="rack"
            onClick={() => {
                if (isCarouselOpen) closeCarousel();
            }}
            className="relative w-full overflow-hidden bg-[#faf7f2] py-16 text-[#1f1a17] md:py-24 select-none"
        >
            {/* Heading & Category Tabs */}
            <div className="mx-auto max-w-7xl px-6 md:px-12">
                <div className="mb-7 flex flex-col items-center text-center md:mb-9">
                    <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                        Every silk,{" "}
                        <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-4xl tracking-tight text-transparent md:text-5xl lg:text-6xl">
                            On the rail.
                        </span>
                    </h2>
                </div>

                {/* Centered Category Filter Pills */}
                <div
                    role="tablist"
                    aria-label="Rail garment categories"
                    className="mb-10 flex flex-wrap items-center justify-center gap-2 md:mb-12"
                >
                    {RAIL_CATEGORIES.map((cat) => {
                        const isActive = activeCategory === cat.id;
                        const count = categoryCounts[cat.id] || 0;
                        return (
                            <button
                                key={cat.id}
                                role="tab"
                                aria-selected={isActive}
                                type="button"
                                onClick={() => handleCategoryClick(cat.id)}
                                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-all duration-200 md:text-sm ${isActive
                                    ? "bg-[#8f1d41] text-white shadow-md shadow-[#8f1d41]/25"
                                    : "border border-[#1f1a17]/10 bg-white/85 text-[#1f1a17]/75 hover:border-[#8f1d41]/35 hover:text-[#1f1a17]"
                                    }`}
                            >
                                <span>{cat.label}</span>
                                <span
                                    className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold transition-colors ${isActive
                                        ? "bg-white text-[#8f1d41]"
                                        : "bg-[#1f1a17]/[0.06] text-[#1f1a17]/65"
                                        }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Clothing Rail Stage */}
            <div className="relative mx-auto max-w-[1380px] px-4 sm:px-8 md:px-12">
                {isCarouselOpen && activeItem ? (
                    <div
                        className={`relative pt-8 sm:pt-10 md:pt-12 pb-6 transition-opacity duration-300 ${isClosing ? "animate-carousel-exit pointer-events-none" : ""
                            }`}
                    >
                        {/* Blurred Background Rail (Rod + Neighbor Garments) */}
                        <div
                            aria-hidden="true"
                            className="animate-bg-rack-blur pointer-events-none absolute inset-x-0 top-10 sm:top-12 md:top-14 z-10 origin-top scale-[0.94] opacity-45 blur-[4.5px]"
                        >
                            {/* Blurred Horizontal Metallic Rod */}
                            <div className="mx-auto flex items-center">
                                <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-b from-[#e4e4e7] via-[#a1a1aa] to-[#52525b] shadow-sm ring-1 ring-black/10" />
                                <div className="h-[7px] w-full bg-gradient-to-b from-[#f4f4f5] via-[#cbd5e1] to-[#94a3b8] shadow-[0_6px_14px_rgba(31,26,23,0.16)]" />
                                <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-b from-[#e4e4e7] via-[#a1a1aa] to-[#52525b] shadow-sm ring-1 ring-black/10" />
                            </div>

                            {/* Blurred Neighbor Garments */}
                            <div className="-mt-[12px] sm:-mt-[14px] md:-mt-[15px] flex items-start justify-center overflow-hidden px-10 sm:px-14">
                                {CAROUSEL_OFFSETS.map((offset) => {
                                    if (filteredItems.length <= 1 && offset !== 0) return null;
                                    const itemIdx = wrapIndex(
                                        selectedIndex + offset,
                                        filteredItems.length
                                    );
                                    const item = filteredItems[itemIdx];
                                    if (!item) return null;

                                    const isCenter = offset === 0;
                                    const isBlouse =
                                        item.category === "full-sleeve-blouses" ||
                                        item.category === "half-sleeve-blouses";
                                    const isHalfSaree = item.category === "half-sarees";

                                    const widthClass = isBlouse
                                        ? "w-[165px] sm:w-[195px] md:w-[225px]"
                                        : isHalfSaree
                                            ? "w-[175px] sm:w-[210px] md:w-[245px]"
                                            : "w-[145px] sm:w-[170px] md:w-[195px]";

                                    return (
                                        <div
                                            key={`bg-${offset}-${item.id}`}
                                            className={`relative flex shrink-0 flex-col items-center -mx-3 sm:-mx-4 md:-mx-5 ${widthClass} ${Math.abs(offset) > 2 ? "hidden sm:flex" : ""
                                                } ${isCenter ? "opacity-0" : ""}`}
                                        >
                                            <img
                                                src={item.image}
                                                alt=""
                                                draggable={false}
                                                className="h-[250px] sm:h-[300px] md:h-[350px] w-full object-contain object-top"
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Left Carousel Arrow */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                stepCarousel(-1);
                            }}
                            aria-label="Previous product"
                            className="absolute left-1 top-[165px] z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1f1a17]/15 bg-white/95 text-[#1f1a17]/80 shadow-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 hover:border-[#8f1d41]/40 hover:text-[#8f1d41] sm:left-4 sm:top-[195px]"
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </button>

                        {/* Right Carousel Arrow */}
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                stepCarousel(1);
                            }}
                            aria-label="Next product"
                            className="absolute right-1 top-[165px] z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1f1a17]/15 bg-white/95 text-[#1f1a17]/80 shadow-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 hover:border-[#8f1d41]/40 hover:text-[#8f1d41] sm:right-4 sm:top-[195px]"
                        >
                            <ArrowRight className="h-4 w-4" />
                        </button>

                        {/* Foreground Elevated Active Garment */}
                        <div className="relative z-30 mx-auto flex flex-col items-center">
                            <div
                                key={`${activeItem.id}-${slideDir}`}
                                onClick={(e) => e.stopPropagation()}
                                className={`w-[180px] sm:w-[215px] md:w-[250px] ${slideDir === "next"
                                    ? "animate-carousel-next"
                                    : slideDir === "prev"
                                        ? "animate-carousel-prev"
                                        : "animate-carousel-focus"
                                    }`}
                            >
                                <img
                                    src={activeItem.image}
                                    alt={activeItem.name}
                                    draggable={false}
                                    className={`h-[260px] sm:h-[315px] md:h-[365px] w-full object-contain object-top drop-shadow-[0_26px_30px_rgba(31,26,23,0.28)] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${viewSide === "back" ? "-scale-x-100" : ""
                                        }`}
                                />
                            </div>

                            {/* Product Info, Front/Back Toggle, Sizes & Add to Bag */}
                            <div
                                key={`info-${activeItem.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="animate-rail-enter mx-auto mt-5 flex max-w-md flex-col items-center text-center"
                            >
                                <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#1f1a17] sm:text-sm">
                                    {activeItem.name}
                                </h3>
                                <span className="mt-1 text-xs font-medium tracking-wide text-[#1f1a17]/65 sm:text-sm">
                                    {formatINR(activeItem.price)}.00
                                </span>

                                {/* Front / Back Toggle */}
                                <div className="mt-3 inline-flex items-center rounded-full border border-[#1f1a17]/12 bg-white/90 p-0.5 shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() => setViewSide("front")}
                                        className={`rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition ${viewSide === "front"
                                            ? "bg-[#1f1a17] text-white"
                                            : "text-[#1f1a17]/60 hover:text-[#1f1a17]"
                                            }`}
                                    >
                                        Front
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setViewSide("back")}
                                        className={`rounded-full px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition ${viewSide === "back"
                                            ? "bg-[#1f1a17] text-white"
                                            : "text-[#1f1a17]/60 hover:text-[#1f1a17]"
                                            }`}
                                    >
                                        Back
                                    </button>
                                </div>

                                {/* Size Selector */}
                                <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                                    {sizeOptions.map((size) => {
                                        const activeSize = selectedSize === size;
                                        return (
                                            <button
                                                key={size}
                                                type="button"
                                                onClick={() => setSelectedSize(size)}
                                                className={`min-w-[28px] rounded-full px-2 py-0.5 text-[11px] font-medium transition ${activeSize
                                                    ? "bg-[#1f1a17]/10 font-semibold text-[#1f1a17]"
                                                    : "text-[#1f1a17]/55 hover:text-[#1f1a17]"
                                                    }`}
                                            >
                                                {size}
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Add to Bag + Wishlist Row */}
                                <div className="mt-4 flex items-center justify-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => toggleBagItem(activeItem.id)}
                                        className={`inline-flex items-center gap-2 rounded-full px-8 py-2.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all duration-200 ${isItemInBag
                                            ? "bg-[#1f1a17] text-white"
                                            : "bg-[#8f1d41] text-white shadow-md shadow-[#8f1d41]/25 hover:bg-[#751634]"
                                            }`}
                                    >
                                        {isItemInBag ? (
                                            <>
                                                <Check className="h-3.5 w-3.5" />
                                                <span>In Bag</span>
                                            </>
                                        ) : (
                                            <>
                                                <ShoppingBag className="h-3.5 w-3.5" />
                                                <span>Add to Bag</span>
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setLikedItems((prev) => ({
                                                ...prev,
                                                [activeItem.id]: !prev[activeItem.id],
                                            }))
                                        }
                                        aria-label="Save to wishlist"
                                        className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${likedItems[activeItem.id]
                                            ? "border-[#8f1d41] bg-[#8f1d41]/10 text-[#8f1d41]"
                                            : "border-[#1f1a17]/15 bg-white text-[#1f1a17]/70 hover:border-[#8f1d41]/40 hover:text-[#8f1d41]"
                                            }`}
                                    >
                                        <Heart className={`h-4 w-4 ${likedItems[activeItem.id] ? "fill-[#8f1d41]" : ""}`} />
                                    </button>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeCarousel}
                                    className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1f1a17]/55 underline underline-offset-4 transition hover:text-[#8f1d41]"
                                >
                                    Back to rail
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Horizontal Metallic Rod */}
                        <div className="relative z-10 mx-auto flex items-center">
                            {/* Left End Cap */}
                            <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-b from-[#e4e4e7] via-[#a1a1aa] to-[#52525b] shadow-sm ring-1 ring-black/10" />
                            {/* Rod Bar */}
                            <div className="h-[7px] w-full bg-gradient-to-b from-[#f4f4f5] via-[#cbd5e1] to-[#94a3b8] shadow-[0_6px_14px_rgba(31,26,23,0.16)]" />
                            {/* Right End Cap */}
                            <div className="h-3.5 w-3.5 shrink-0 rounded-full bg-gradient-to-b from-[#e4e4e7] via-[#a1a1aa] to-[#52525b] shadow-sm ring-1 ring-black/10" />
                        </div>

                        <div
                            ref={trackRef}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerLeave={handlePointerUp}
                            className="relative z-20 -mt-[12px] sm:-mt-[14px] md:-mt-[15px] overflow-x-auto pb-4 md:pb-6 cursor-grab active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                        >
                            <div
                                key={activeCategory}
                                className="animate-rail-enter mx-auto flex w-max min-w-full items-start justify-center px-8 sm:px-12 md:px-16"
                            >
                                {filteredItems.map((item, idx) => {
                                    const isSelected = idx === wrapIndex(selectedIndex, filteredItems.length);
                                    const isHovered = hoveredId === item.id;
                                    const isBlouse =
                                        item.category === "full-sleeve-blouses" ||
                                        item.category === "half-sleeve-blouses";
                                    const isHalfSaree = item.category === "half-sarees";

                                    const spacingClass = isBlouse
                                        ? "-mx-1 sm:-mx-1.5 md:-mx-2 w-[160px] sm:w-[190px] md:w-[215px]"
                                        : isHalfSaree
                                            ? "-mx-3 sm:-mx-4 md:-mx-5 w-[170px] sm:w-[205px] md:w-[235px]"
                                            : "-mx-2 sm:-mx-3 md:-mx-4 w-[140px] sm:w-[165px] md:w-[185px]";

                                    return (
                                        <button
                                            key={item.id}
                                            ref={(el) => {
                                                itemRefs.current[idx] = el;
                                            }}
                                            type="button"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (didDragRef.current) return;
                                                openCarouselAt(idx);
                                            }}
                                            onMouseEnter={() => setHoveredId(item.id)}
                                            onMouseLeave={() => setHoveredId(null)}
                                            aria-label={`${item.name} - ${formatINR(item.price)}`}
                                            style={{
                                                zIndex: isHovered ? 40 : isSelected ? 30 : 10 + (idx % 10),
                                            }}
                                            className={`group relative flex shrink-0 flex-col items-center focus:outline-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top ${spacingClass} ${isSelected
                                                ? "scale-[1.04] hover:scale-[1.07] hover:-rotate-1"
                                                : "hover:scale-[1.05] hover:-rotate-1"
                                                }`}
                                        >
                                            {/* Subtle warm spotlight behind selected garment */}
                                            {isSelected && (
                                                <span
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute inset-x-4 top-10 bottom-4 -z-10 rounded-full bg-[#8f1d41]/10 blur-2xl transition-opacity duration-300"
                                                />
                                            )}

                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                draggable={false}
                                                className={`h-[250px] sm:h-[300px] md:h-[350px] w-full object-contain object-top transition-all duration-300`}
                                            />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </section>
    );
}

export default Rail;
