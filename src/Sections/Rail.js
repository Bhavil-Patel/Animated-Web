import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Heart, ShoppingBag } from "lucide-react";
import { RAIL_CATEGORIES, RAIL_ITEMS } from "../data/railData";

const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

const wrapIndex = (index, length) => {
    if (length <= 0) return 0;
    return ((index % length) + length) % length;
};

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
    const [enterOffsetX, setEnterOffsetX] = useState(0);
    const [exitTransform, setExitTransform] = useState({ x: 0, y: 0, scale: 1 });
    const [transitionNonce, setTransitionNonce] = useState(0);
    const [selectedSize, setSelectedSize] = useState("M");
    const [viewSide, setViewSide] = useState("front");
    const [internalLikedItems, setInternalLikedItems] = useState({});
    const [hoveredId, setHoveredId] = useState(null);
    const [internalBagItems, setInternalBagItems] = useState({});

    const stageRef = useRef(null);
    const trackRef = useRef(null);
    const fgImgRef = useRef(null);
    const closeTimerRef = useRef(null);
    const itemRefs = useRef([]);
    const isDraggingRef = useRef(false);
    const dragStartXRef = useRef(0);
    const dragStartScrollRef = useRef(0);
    const didDragRef = useRef(false);
    const isCarouselOpenRef = useRef(false);
    isCarouselOpenRef.current = isCarouselOpen;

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

    useEffect(() => {
        const onSelectCategory = (e) => {
            if (e.detail) {
                setActiveCategory(e.detail);
            }
        };
        window.addEventListener("rail:select-category", onSelectCategory);
        return () => window.removeEventListener("rail:select-category", onSelectCategory);
    }, []);

    const getOffsetFromStageCenter = (targetEl, railScale = 1) => {
        if (!targetEl || !stageRef.current) return 0;
        const stageRect = stageRef.current.getBoundingClientRect();
        const itemRect = targetEl.getBoundingClientRect();
        const rawDx = (itemRect.left + itemRect.width / 2 - (stageRect.left + stageRect.width / 2)) / railScale;
        const maxDx = Math.max(260, stageRect.width * 0.6);
        return Math.round(Math.max(-maxDx, Math.min(maxDx, rawDx)));
    };

    const finishCloseCarousel = () => {
        if (closeTimerRef.current) {
            clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setIsCarouselOpen(false);
        setIsClosing(false);
    };

    const closeCarousel = () => {
        if (!isCarouselOpen || isClosing) return;
        const currentIdx = wrapIndex(selectedIndex, filteredItems.length);
        const targetBtn = itemRefs.current[currentIdx];
        const railImg = targetBtn?.querySelector("img");
        const fgImg = fgImgRef.current;

        if (railImg && fgImg && stageRef.current) {
            const railScale = 0.94;
            const stageRect = stageRef.current.getBoundingClientRect();
            const stageCenterX = stageRect.left + stageRect.width / 2;
            const railRect = railImg.getBoundingClientRect();
            const fgRect = fgImg.getBoundingClientRect();

            const x = Math.round((railRect.left + railRect.width / 2 - stageCenterX) / railScale);
            const y = Math.round((railRect.top - stageRect.top) / railScale - (fgRect.top - stageRect.top));

            const natRatio = fgImg.naturalWidth && fgImg.naturalHeight
                ? fgImg.naturalWidth / fgImg.naturalHeight
                : fgRect.width / (fgRect.height || 1);
            const fgPaintedH = Math.min(fgRect.height, fgRect.width / natRatio);
            const railUnscaledW = railRect.width / railScale;
            const railUnscaledH = railRect.height / railScale;
            const railPaintedH = Math.min(railUnscaledH, railUnscaledW / natRatio);
            const scale = fgPaintedH > 0 ? Number((railPaintedH / fgPaintedH).toFixed(4)) : 1;

            setExitTransform({ x, y, scale });
        } else {
            const dx = getOffsetFromStageCenter(targetBtn, 0.94);
            setExitTransform({ x: dx, y: 0, scale: 1 });
        }

        setIsClosing(true);
        closeTimerRef.current = setTimeout(finishCloseCarousel, 580);
    };

    const syncRailScrollToIndex = (idx) => {
        const el = itemRefs.current[idx];
        if (el) {
            el.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
        }
    };

    useEffect(() => {
        if (!isCarouselOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                closeCarousel();
            } else if (e.key === "ArrowLeft") {
                setSlideDir("prev");
                setTransitionNonce((n) => n + 1);
                setSelectedIndex((prev) => {
                    const next = wrapIndex(prev - 1, filteredItems.length);
                    syncRailScrollToIndex(next);
                    return next;
                });
            } else if (e.key === "ArrowRight") {
                setSlideDir("next");
                setTransitionNonce((n) => n + 1);
                setSelectedIndex((prev) => {
                    const next = wrapIndex(prev + 1, filteredItems.length);
                    syncRailScrollToIndex(next);
                    return next;
                });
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

    const openCarouselAt = (idx, sourceEl) => {
        const nextIdx = wrapIndex(idx, filteredItems.length);
        const dx = getOffsetFromStageCenter(sourceEl || itemRefs.current[nextIdx]);
        setEnterOffsetX(dx);
        setSlideDir("origin");
        setTransitionNonce((n) => n + 1);
        setViewSide("front");
        setSelectedIndex(nextIdx);
        setIsCarouselOpen(true);
    };

    const stepCarousel = (delta) => {
        setSlideDir(delta > 0 ? "next" : "prev");
        setTransitionNonce((n) => n + 1);
        setViewSide("front");
        setSelectedIndex((prev) => {
            const next = wrapIndex(prev + delta, filteredItems.length);
            syncRailScrollToIndex(next);
            return next;
        });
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

    // Scroll rail items horizontally when using mouse wheel / trackpad over the rail
    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;

        let targetScrollLeft = track.scrollLeft;
        let rafId = 0;

        const animateScroll = () => {
            const diff = targetScrollLeft - track.scrollLeft;
            if (Math.abs(diff) < 0.5) {
                track.scrollLeft = targetScrollLeft;
                rafId = 0;
                return;
            }
            track.scrollLeft += diff * 0.22;
            rafId = requestAnimationFrame(animateScroll);
        };

        const onWheel = (e) => {
            if (isCarouselOpenRef.current) return;
            const maxScroll = track.scrollWidth - track.clientWidth;
            if (maxScroll <= 1) return;

            const rawDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (rawDelta === 0) return;

            const delta = e.deltaMode === 1 ? rawDelta * 32 : rawDelta;
            const current = rafId ? targetScrollLeft : track.scrollLeft;
            const atStart = current <= 0.5 && delta < 0;
            const atEnd = current >= maxScroll - 0.5 && delta > 0;
            if (atStart || atEnd) return;

            e.preventDefault();
            targetScrollLeft = Math.max(0, Math.min(maxScroll, current + delta));
            if (!rafId) {
                rafId = requestAnimationFrame(animateScroll);
            }
        };

        track.addEventListener("wheel", onWheel, { passive: false });
        return () => {
            track.removeEventListener("wheel", onWheel);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, [activeCategory]);

    const isItemInBag = activeItem ? Boolean(bagItems[`rail:${activeItem.id}`]) : false;

    return (
        <section
            id="rail"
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
            <div ref={stageRef} className="relative mx-auto max-w-[1380px] px-4 sm:px-8 md:px-12">
                {/* Always-Mounted Real Rail (Preserves Scroll Position & Smoothly Blurs/Unblurs) */}
                <div
                    aria-hidden={isCarouselOpen}
                    className={`relative z-10 origin-top will-change-[transform,opacity,filter] transition-[transform,opacity,filter] duration-[550ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${isCarouselOpen && !isClosing
                        ? "scale-[0.94] opacity-40 blur-[4.5px] pointer-events-none"
                        : "scale-100 opacity-100 blur-0"
                        }`}
                >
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
                                const isHiddenBehindActive = isCarouselOpen && isSelected;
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
                                            openCarouselAt(idx, e.currentTarget);
                                        }}
                                        onMouseEnter={() => setHoveredId(item.id)}
                                        onMouseLeave={() => setHoveredId(null)}
                                        aria-label={`${item.name} - ${formatINR(item.price)}`}
                                        style={{
                                            zIndex: isHovered ? 40 : isSelected ? 30 : 10 + (idx % 10),
                                        }}
                                        className={`group relative flex shrink-0 flex-col items-center focus:outline-none transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top ${spacingClass} ${isHiddenBehindActive
                                            ? "opacity-0 scale-[1.04]"
                                            : isSelected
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
                                            className="h-[250px] sm:h-[300px] md:h-[350px] w-full object-contain object-top transition-all duration-300"
                                        />
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* Foreground Active Garment + Arrows Overlay */}
                {isCarouselOpen && activeItem && (
                    <>
                        <div
                            style={{
                                "--exit-x": `${exitTransform.x}px`,
                                "--exit-y": `${exitTransform.y}px`,
                                "--exit-scale": exitTransform.scale,
                            }}
                            onAnimationEnd={(e) => {
                                if (isClosing && e.currentTarget === e.target) {
                                    finishCloseCarousel();
                                }
                            }}
                            className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex origin-top flex-col items-center ${isClosing ? "animate-carousel-exit" : ""}`}
                        >
                            {/* Left Carousel Arrow */}
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    stepCarousel(-1);
                                }}
                                aria-label="Previous product"
                                className={`pointer-events-auto absolute left-1 top-[125px] z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1f1a17]/15 bg-white/95 text-[#1f1a17]/80 shadow-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 hover:border-[#8f1d41]/40 hover:text-[#8f1d41] sm:left-4 sm:top-[155px] ${isClosing ? "opacity-0 scale-90 pointer-events-none" : ""}`}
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
                                className={`pointer-events-auto absolute right-1 top-[125px] z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#1f1a17]/15 bg-white/95 text-[#1f1a17]/80 shadow-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 hover:border-[#8f1d41]/40 hover:text-[#8f1d41] sm:right-4 sm:top-[155px] ${isClosing ? "opacity-0 scale-90 pointer-events-none" : ""}`}
                            >
                                <ArrowRight className="h-4 w-4" />
                            </button>

                            {/* Foreground Elevated Active Garment */}
                            <div
                                key={`${activeItem.id}-${slideDir}-${transitionNonce}`}
                                onClick={(e) => e.stopPropagation()}
                                style={{ "--enter-x": `${enterOffsetX}px` }}
                                className={`pointer-events-auto w-[180px] sm:w-[215px] md:w-[250px] ${slideDir === "origin"
                                    ? "animate-carousel-origin"
                                    : slideDir === "next"
                                        ? "animate-carousel-next"
                                        : slideDir === "prev"
                                            ? "animate-carousel-prev"
                                            : "animate-carousel-focus"
                                    }`}
                            >
                                <img
                                    ref={fgImgRef}
                                    src={activeItem.image}
                                    alt={activeItem.name}
                                    draggable={false}
                                    className={`h-[260px] sm:h-[315px] md:h-[365px] w-full object-contain object-top transition-[transform,filter] duration-[550ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${isClosing ? "drop-shadow-none" : "drop-shadow-[0_26px_30px_rgba(31,26,23,0.28)]"} ${viewSide === "back" ? "-scale-x-100" : ""
                                        }`}
                                />
                            </div>
                        </div>

                        {/* Collapsible Product Info Below Rail */}
                        <div
                            className={`relative z-30 grid transition-[grid-template-rows,opacity] duration-[500ms] ease-[cubic-bezier(0.25,1,0.5,1)] ${isClosing ? "grid-rows-[0fr] opacity-0 pointer-events-none" : "grid-rows-[1fr] opacity-100"
                                }`}
                        >
                            <div className="overflow-hidden">
                                {/* Product Info, Front/Back Toggle, Sizes & Add to Bag */}
                                <div
                                    key={`info-${activeItem.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="pointer-events-auto animate-rail-enter mx-auto mt-3 flex max-w-md flex-col items-center pb-2 text-center"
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
                                            onClick={() => {
                                                const key = `rail:${activeItem.id}`;
                                                setLikedItems((prev) => ({
                                                    ...prev,
                                                    [key]: !prev[key],
                                                }));
                                            }}
                                            aria-label="Save to wishlist"
                                            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border transition ${likedItems[`rail:${activeItem.id}`]
                                                ? "border-[#8f1d41] bg-[#8f1d41]/10 text-[#8f1d41]"
                                                : "border-[#1f1a17]/15 bg-white text-[#1f1a17]/70 hover:border-[#8f1d41]/40 hover:text-[#8f1d41]"
                                                }`}
                                        >
                                            <Heart className={`h-4 w-4 ${likedItems[`rail:${activeItem.id}`] ? "fill-[#8f1d41]" : ""}`} />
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
                    </>
                )}
            </div>
        </section>
    );
}

export default Rail;
