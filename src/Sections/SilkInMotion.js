import React, { useEffect, useRef, useState } from "react";
import { Heart, Play, Volume2, VolumeX, X } from "lucide-react";

import video1 from "../Assets/Images/SilkInMotion/Video-481.mp4";
import video2 from "../Assets/Images/SilkInMotion/Video-29110.mp4";
import video3 from "../Assets/Images/SilkInMotion/Video-33428.mp4";
import video4 from "../Assets/Images/SilkInMotion/Video-48276.mp4";
import video5 from "../Assets/Images/SilkInMotion/Video-62536.mp4";
import video6 from "../Assets/Images/SilkInMotion/Video-73365.mp4";
import video7 from "../Assets/Images/SilkInMotion/Video-74899.mp4";
import video8 from "../Assets/Images/SilkInMotion/Video-96132.mp4";
import video9 from "../Assets/Images/SilkInMotion/7684823-hd_1080_1920_30fps.mp4";

export const REELS = [
    {
        id: "reel-01",
        reelNumber: "REEL 01",
        category: "TISSUE KANJIVARAM",
        title: "Ponni Kanjivaram",
        subtitle: "Temple town, Kanchipuram",
        description: "Molten gold tissue silk woven with traditional temple borders for sunlit celebrations.",
        price: "₹18,500",
        priceValue: 18500,
        fallbackDuration: "0:18",
        src: video1,
    },
    {
        id: "reel-02",
        reelNumber: "REEL 02",
        category: "HAND-BLOCK COTTON",
        title: "Marina Morning",
        subtitle: "Mylapore to the sea",
        description: "A temple-street print that walks from flower market to shoreline.",
        price: "₹9,800",
        priceValue: 9800,
        fallbackDuration: "0:19",
        src: video2,
    },
    {
        id: "reel-03",
        reelNumber: "REEL 03",
        category: "BANARASI KATAN",
        title: "Kaali Banarasi",
        subtitle: "Twilight, Dashashwamedh",
        description: "Deep obsidian katan silk lit with antique silver zari along the evening ghats.",
        price: "₹22,400",
        priceValue: 22400,
        fallbackDuration: "0:17",
        src: video3,
    },
    {
        id: "reel-04",
        reelNumber: "REEL 04",
        category: "KORVAI MULBERRY",
        title: "Pannai Pattu",
        subtitle: "Courtyard loom, Madurai",
        description: "Hand-joined mulberry silk with a crisp pallu that holds every pleat effortlessly.",
        price: "₹14,200",
        priceValue: 14200,
        fallbackDuration: "0:15",
        src: video4,
    },
    {
        id: "reel-05",
        reelNumber: "REEL 05",
        category: "GEORGETTE SILK",
        title: "Gali Sindoor",
        subtitle: "Old city, Jaipur",
        description: "Fluid vermilion georgette kissed with delicate gota along the drape.",
        price: "₹11,600",
        priceValue: 11600,
        fallbackDuration: "0:16",
        src: video5,
    },
    {
        id: "reel-06",
        reelNumber: "REEL 06",
        category: "ORGANZA ZARI",
        title: "Nila Chanderi",
        subtitle: "Monsoon breeze, Malwa",
        description: "Featherlight translucent Chanderi silk woven with fine floral butis.",
        price: "₹12,900",
        priceValue: 12900,
        fallbackDuration: "0:14",
        src: video6,
    },
    {
        id: "reel-07",
        reelNumber: "REEL 07",
        category: "BRIDAL BROCADE",
        title: "Rani Paithani",
        subtitle: "Heirloom weave, Yeola",
        description: "Jewel-toned Paithani brocade featuring handwoven peacock motifs.",
        price: "₹26,000",
        priceValue: 26000,
        fallbackDuration: "0:21",
        src: video7,
    },
    {
        id: "reel-08",
        reelNumber: "REEL 08",
        category: "PURE CREPE",
        title: "Kaveri Dusk",
        subtitle: "Riverbank ghat, Mysuru",
        description: "Silky Mysuru crepe with a luminous fall and minimal gold selvedge.",
        price: "₹13,500",
        priceValue: 13500,
        fallbackDuration: "0:18",
        src: video8,
    },
    {
        id: "reel-09",
        reelNumber: "REEL 09",
        category: "HERITAGE PALLU",
        title: "Zari Twilight",
        subtitle: "Festive lantern, Varanasi",
        description: "Rich brocade pallu crafted for candlelit evenings and heirloom wardrobes.",
        price: "₹19,800",
        priceValue: 19800,
        fallbackDuration: "0:20",
        src: video9,
    },
];

// Smoothly interpolate card transforms along a continuous 3D perspective arc
const CURVE_STOPS = [
    { d: 0, x: 0, scale: 1.0, rotateY: 0, opacity: 1.0 },
    { d: 1, x: 105, scale: 0.87, rotateY: 8, opacity: 0.96 },
    { d: 2, x: 194, scale: 0.75, rotateY: 15, opacity: 0.88 },
    { d: 3, x: 270, scale: 0.64, rotateY: 21, opacity: 0.72 },
    { d: 4, x: 334, scale: 0.54, rotateY: 26, opacity: 0.0 },
];

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function getContinuousTransform(dist) {
    const abs = Math.abs(dist);
    const sign = dist < 0 ? -1 : 1;

    if (abs >= 4) {
        const last = CURVE_STOPS[CURVE_STOPS.length - 1];
        return {
            transform: `translate3d(${sign * last.x}%, 0, 0) scale(${last.scale}) rotateY(${sign * last.rotateY}deg)`,
            zIndex: 1,
            opacity: 0,
            pointerEvents: "none",
        };
    }

    const idx = Math.floor(abs);
    const t = abs - idx;
    const a = CURVE_STOPS[idx];
    const b = CURVE_STOPS[idx + 1];

    const x = lerp(a.x, b.x, t);
    const scale = lerp(a.scale, b.scale, t);
    const rotateY = lerp(a.rotateY, b.rotateY, t);
    const opacity = lerp(a.opacity, b.opacity, t);

    return {
        transform: `translate3d(${sign * x}%, 0, 0) scale(${scale}) rotateY(${sign * rotateY}deg)`,
        zIndex: Math.round(50 - abs * 10),
        opacity,
        pointerEvents: abs <= 3.4 ? "auto" : "none",
    };
}

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function SilkInMotion({
    bagItems: externalBagItems,
    setBagItems: externalSetBagItems,
    likedItems: externalLikedItems,
    setLikedItems: externalSetLikedItems,
} = {}) {
    const [unmutedId, setUnmutedId] = useState(null);
    const [durations, setDurations] = useState({});
    const [modalIndex, setModalIndex] = useState(null);
    const [modalMuted, setModalMuted] = useState(false);
    const [modalPlaying, setModalPlaying] = useState(true);
    const [modalProgress, setModalProgress] = useState(0);
    const [internalBagItems, setInternalBagItems] = useState({});
    const [internalLikedItems, setInternalLikedItems] = useState({});

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;
    const likedItems = externalLikedItems ?? internalLikedItems;
    const setLikedItems = externalSetLikedItems ?? setInternalLikedItems;

    const cardRefs = useRef([]);
    const videoRefs = useRef([]);
    const modalVideoRef = useRef(null);
    const positionRef = useRef(0);
    const isDraggingRef = useRef(false);
    const isHoveredRef = useRef(false);
    const dragLastXRef = useRef(0);
    const didDragRef = useRef(false);

    // Continuous 60fps always-running carousel loop
    useEffect(() => {
        let rafId;
        let lastTime = performance.now();
        const speedCardsPerSec = 0.24; // Smooth continuous glide speed

        const tick = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            if (!isDraggingRef.current && !isHoveredRef.current) {
                positionRef.current = (positionRef.current + speedCardsPerSec * dt) % REELS.length;
            }

            const total = REELS.length;
            const half = total / 2;

            for (let i = 0; i < total; i++) {
                const el = cardRefs.current[i];
                if (!el) continue;

                let dist = i - positionRef.current;
                if (dist > half) dist -= total;
                if (dist < -half) dist += total;

                const style = getContinuousTransform(dist);
                el.style.transform = style.transform;
                el.style.zIndex = String(style.zIndex);
                el.style.opacity = String(style.opacity);
                el.style.pointerEvents = style.pointerEvents;
            }

            rafId = requestAnimationFrame(tick);
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, []);

    // Ensure all reels stay playing continuously
    useEffect(() => {
        videoRefs.current.forEach((video) => {
            if (!video) return;
            if (video.paused) {
                const p = video.play();
                if (p !== undefined) p.catch(() => {});
            }
        });
    }, []);

    const handlePointerDown = (e) => {
        isDraggingRef.current = true;
        dragLastXRef.current = e.clientX;
        didDragRef.current = false;
    };

    const handlePointerMove = (e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - dragLastXRef.current;
        if (Math.abs(dx) > 3) {
            didDragRef.current = true;
        }
        dragLastXRef.current = e.clientX;
        const total = REELS.length;
        positionRef.current = (((positionRef.current - dx / 240) % total) + total) % total;
    };

    const handlePointerUp = () => {
        isDraggingRef.current = false;
        setTimeout(() => {
            didDragRef.current = false;
        }, 0);
    };

    const toggleMute = (e, reelId) => {
        e.stopPropagation();
        if (didDragRef.current) return;
        setUnmutedId((prev) => (prev === reelId ? null : reelId));
    };

    const openModal = (idx) => {
        if (didDragRef.current) return;
        setModalIndex(idx);
        setModalPlaying(true);
        setModalProgress(0);
    };

    const closeModal = () => {
        setModalIndex(null);
    };

    // Modal keyboard navigation & body scroll lock
    useEffect(() => {
        if (modalIndex === null) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKeyDown = (e) => {
            if (e.key === "Escape") {
                setModalIndex(null);
            } else if (e.key === "ArrowLeft") {
                setModalProgress(0);
                setModalPlaying(true);
                setModalIndex((prev) => (prev - 1 + REELS.length) % REELS.length);
            } else if (e.key === "ArrowRight") {
                setModalProgress(0);
                setModalPlaying(true);
                setModalIndex((prev) => (prev + 1) % REELS.length);
            } else if (e.key === " ") {
                e.preventDefault();
                setModalPlaying((prev) => !prev);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [modalIndex]);

    // Sync modal video playback
    useEffect(() => {
        const video = modalVideoRef.current;
        if (!video || modalIndex === null) return;
        video.muted = modalMuted;
        if (modalPlaying) {
            const p = video.play();
            if (p !== undefined) p.catch(() => {});
        } else {
            video.pause();
        }
    }, [modalIndex, modalMuted, modalPlaying]);

    const activeModalReel = modalIndex !== null ? REELS[modalIndex] : null;
    const prevModalIndex = modalIndex !== null ? (modalIndex - 1 + REELS.length) % REELS.length : null;
    const nextModalIndex = modalIndex !== null ? (modalIndex + 1) % REELS.length : null;

    return (
        <section id="silkInMotion" className="w-full overflow-hidden pt-10 pb-20 md:pt-14 md:pb-28">
            <div className="mx-auto max-w-7xl px-6 md:px-12">
                <div className="mb-8 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
                    <div>
                        <div className="mb-3 flex items-center gap-3">
                            <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8b1e3f] md:text-xs">
                                The Must Reels
                            </p>
                            <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                        </div>
                        <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                            Silk,{" "}
                            <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-5xl tracking-tight text-transparent md:text-6xl">
                                in motion
                            </span>
                        </h2>
                    </div>
                </div>
            </div>

            {/* Continuous 3D Perspective Reels Carousel */}
            <div
                onMouseEnter={() => {
                    isHoveredRef.current = true;
                }}
                onMouseLeave={() => {
                    isHoveredRef.current = false;
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                onPointerCancel={handlePointerUp}
                aria-label="Silk in motion continuous reels carousel"
                className="relative mx-auto flex h-[430px] w-full cursor-grab select-none items-center justify-center active:cursor-grabbing sm:h-[490px] md:h-[550px]"
                style={{ perspective: "1500px" }}
            >
                <div
                    className="relative flex h-full w-full items-center justify-center"
                    style={{ transformStyle: "preserve-3d" }}
                >
                    {REELS.map((reel, idx) => {
                        const isUnmuted = unmutedId === reel.id;
                        const durationLabel = durations[reel.id] || reel.fallbackDuration;

                        return (
                            <div
                                key={reel.id}
                                ref={(el) => {
                                    cardRefs.current[idx] = el;
                                }}
                                onClick={() => openModal(idx)}
                                className="group absolute aspect-[9/16] w-[210px] cursor-pointer overflow-hidden rounded-[20px] bg-[#141110] shadow-[0_24px_55px_-14px_rgba(20,14,12,0.48)] ring-1 ring-white/15 will-change-transform sm:w-[240px] md:w-[270px]"
                            >
                                <video
                                    ref={(el) => {
                                        videoRefs.current[idx] = el;
                                    }}
                                    src={reel.src}
                                    autoPlay
                                    loop
                                    muted={!isUnmuted}
                                    playsInline
                                    preload="auto"
                                    onLoadedMetadata={(e) => {
                                        const video = e.currentTarget;
                                        const formatted = formatTime(video.duration);
                                        if (formatted) {
                                            setDurations((prev) => ({
                                                ...prev,
                                                [reel.id]: formatted,
                                            }));
                                        }
                                    }}
                                    className="h-full w-full object-cover"
                                />

                                {/* Top & Bottom Scrim Gradients */}
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/55 via-transparent to-black/85" />

                                {/* Top Metadata Bar */}
                                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between px-3.5 pt-3 text-[10px] font-medium tracking-[0.14em] text-white/90">
                                    <span className="flex items-center gap-1.5 uppercase">
                                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e63950]" />
                                        {reel.reelNumber}
                                    </span>
                                    <span className="rounded bg-black/35 px-1.5 py-0.5 font-mono text-[10px] tracking-normal text-white/85 backdrop-blur-sm">
                                        {durationLabel}
                                    </span>
                                </div>

                                {/* Mute / Unmute Button */}
                                <button
                                    type="button"
                                    aria-label={isUnmuted ? "Mute reel" : "Unmute reel"}
                                    onClick={(e) => toggleMute(e, reel.id)}
                                    className="absolute right-3 bottom-16 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/45 text-white/90 opacity-0 backdrop-blur-md transition duration-200 hover:bg-black/75 group-hover:opacity-100"
                                >
                                    {isUnmuted ? (
                                        <Volume2 className="h-3.5 w-3.5" />
                                    ) : (
                                        <VolumeX className="h-3.5 w-3.5" />
                                    )}
                                </button>

                                {/* Bottom Caption */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-4 pt-8 text-left">
                                    <p className="mb-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#e8b87d]">
                                        {reel.category}
                                    </p>
                                    <h3 className="truncate text-base font-semibold leading-tight text-white sm:text-lg">
                                        {reel.title}
                                    </h3>
                                    <p className="mt-0.5 truncate text-[11px] text-white/70">
                                        {reel.subtitle}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Full-Screen Story Reel Modal */}
            {activeModalReel && (
                <div
                    onClick={closeModal}
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#080607] px-4"
                >
                    {/* Dynamic Ambient Video Glow Background */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <video
                            key={`ambient-${activeModalReel.id}`}
                            src={activeModalReel.src}
                            autoPlay
                            loop
                            muted
                            playsInline
                            className="h-full w-full scale-125 object-cover opacity-60 blur-[95px] saturate-150 transition-opacity duration-700"
                        />
                        <div
                            className="absolute inset-0"
                            style={{
                                background:
                                    "radial-gradient(circle at center, rgba(8,6,7,0.15) 0%, rgba(8,6,7,0.62) 55%, rgba(8,6,7,0.94) 100%)",
                            }}
                        />
                    </div>

                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative z-10 flex w-full max-w-5xl items-center justify-center gap-8 md:gap-14"
                    >
                        {/* Previous Reel Preview (Left) */}
                        {prevModalIndex !== null && (
                            <button
                                type="button"
                                onClick={() => {
                                    setModalProgress(0);
                                    setModalPlaying(true);
                                    setModalIndex(prevModalIndex);
                                }}
                                className="group relative hidden aspect-[9/16] w-36 overflow-hidden rounded-xl bg-[#181412] opacity-55 ring-1 ring-white/15 transition duration-300 hover:scale-105 hover:opacity-85 md:block lg:w-44"
                            >
                                <video
                                    src={REELS[prevModalIndex].src}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
                                <p className="absolute inset-x-2.5 bottom-2.5 truncate text-left text-xs font-medium text-white">
                                    {REELS[prevModalIndex].title}
                                </p>
                            </button>
                        )}

                        {/* Center Active Reel Player */}
                        <div className="relative aspect-[9/16] h-[84vh] max-h-[760px] w-auto max-w-[92vw] overflow-hidden rounded-2xl bg-[#110e0d] shadow-[0_30px_90px_rgba(0,0,0,0.85)] ring-1 ring-white/20">
                            <video
                                key={activeModalReel.id}
                                ref={modalVideoRef}
                                src={activeModalReel.src}
                                autoPlay
                                playsInline
                                muted={modalMuted}
                                onClick={() => setModalPlaying((prev) => !prev)}
                                onTimeUpdate={(e) => {
                                    const v = e.currentTarget;
                                    if (v.duration > 0) {
                                        setModalProgress((v.currentTime / v.duration) * 100);
                                    }
                                }}
                                onEnded={() => {
                                    setModalProgress(0);
                                    setModalPlaying(true);
                                    setModalIndex((prev) => (prev + 1) % REELS.length);
                                }}
                                className="h-full w-full cursor-pointer object-cover"
                            />

                            {/* Top & Bottom Gradients */}
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-transparent to-black/90" />

                            {/* Top Story Progress Bars */}
                            <div className="pointer-events-none absolute inset-x-3 top-3 flex gap-1">
                                {REELS.map((r, i) => {
                                    const width =
                                        i < modalIndex ? "100%" : i === modalIndex ? `${modalProgress}%` : "0%";
                                    return (
                                        <div
                                            key={r.id}
                                            className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/30"
                                        >
                                            <div
                                                className="h-full bg-white transition-[width] duration-100"
                                                style={{ width }}
                                            />
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Top Header Bar */}
                            <div className="absolute inset-x-3 top-6 flex items-center justify-between">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8b84b] text-xs font-bold text-[#1f1a17] shadow">
                                        N
                                    </div>
                                    <div className="text-left">
                                        <p className="text-xs font-semibold leading-tight text-white">
                                            noolam
                                        </p>
                                        <p className="text-[11px] leading-tight text-white/75">
                                            {activeModalReel.subtitle}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        aria-label={modalMuted ? "Unmute" : "Mute"}
                                        onClick={() => setModalMuted((prev) => !prev)}
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/90 backdrop-blur-sm transition hover:bg-black/65"
                                    >
                                        {modalMuted ? (
                                            <VolumeX className="h-4 w-4" />
                                        ) : (
                                            <Volume2 className="h-4 w-4" />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Close reel viewer"
                                        onClick={closeModal}
                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-white/90 backdrop-blur-sm transition hover:bg-black/65"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Paused Indicator */}
                            {!modalPlaying && (
                                <button
                                    type="button"
                                    aria-label="Play reel"
                                    onClick={() => setModalPlaying(true)}
                                    className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-md transition hover:scale-105"
                                >
                                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                                </button>
                            )}

                            {/* Bottom Info & Actions */}
                            <div className="absolute inset-x-0 bottom-0 p-5 text-left">
                                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#e8b87d]">
                                    {activeModalReel.category}
                                </p>
                                <h3 className="text-2xl font-semibold leading-tight text-white sm:text-3xl">
                                    {activeModalReel.title}
                                </h3>
                                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/80">
                                    {activeModalReel.description}
                                </p>

                                <div className="mt-4 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <span className="text-sm font-semibold text-white">
                                            {activeModalReel.price}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const key = `reel:${activeModalReel.id}`;
                                                setBagItems((prev) => ({
                                                    ...prev,
                                                    [key]: !prev[key],
                                                }));
                                            }}
                                            className={`rounded-full px-4 py-1.5 text-xs font-semibold text-white transition ${
                                                bagItems[`reel:${activeModalReel.id}`]
                                                    ? "bg-[#2e6f40]"
                                                    : "bg-[#c81e32] hover:bg-[#a81728]"
                                            }`}
                                        >
                                            {bagItems[`reel:${activeModalReel.id}`] ? "Added to bag" : "Add to bag"}
                                        </button>
                                        <button
                                            type="button"
                                            aria-label="Like saree"
                                            onClick={() => {
                                                const key = `reel:${activeModalReel.id}`;
                                                setLikedItems((prev) => ({
                                                    ...prev,
                                                    [key]: !prev[key],
                                                }));
                                            }}
                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c81e32] text-white transition hover:bg-[#a81728]"
                                        >
                                            <Heart
                                                className={`h-3.5 w-3.5 ${
                                                    likedItems[`reel:${activeModalReel.id}`] ? "fill-white" : ""
                                                }`}
                                            />
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setModalProgress(0);
                                            setModalPlaying(true);
                                            setModalIndex(nextModalIndex);
                                        }}
                                        className="text-xs font-medium text-white/80 underline underline-offset-4 transition hover:text-white"
                                    >
                                        More drapes
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Next Reel Preview (Right) */}
                        {nextModalIndex !== null && (
                            <button
                                type="button"
                                onClick={() => {
                                    setModalProgress(0);
                                    setModalPlaying(true);
                                    setModalIndex(nextModalIndex);
                                }}
                                className="group relative hidden aspect-[9/16] w-36 overflow-hidden rounded-xl bg-[#181412] opacity-55 ring-1 ring-white/15 transition duration-300 hover:scale-105 hover:opacity-85 md:block lg:w-44"
                            >
                                <video
                                    src={REELS[nextModalIndex].src}
                                    autoPlay
                                    loop
                                    muted
                                    playsInline
                                    className="h-full w-full object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
                                <p className="absolute inset-x-2.5 bottom-2.5 truncate text-left text-xs font-medium text-white">
                                    {REELS[nextModalIndex].title}
                                </p>
                            </button>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default SilkInMotion;
