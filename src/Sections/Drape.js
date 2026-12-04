import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

import reel1 from "../Assets/Images/Drape/Reel 1.mp4";
import reel2 from "../Assets/Images/Drape/Reel 2.mp4";
import reel3 from "../Assets/Images/Drape/Reel 3.mp4";
import reel4 from "../Assets/Images/Drape/Reel 4.mp4";
import reel5 from "../Assets/Images/Drape/Reel 5.mp4";

import mood1 from "../Assets/Images/Moods/Elegant Handcrafted Saree.png";
import mood2 from "../Assets/Images/Moods/Green Viscos Cotton Pallu Saree.png";
import mood3 from "../Assets/Images/Moods/pure silk Classy Night Blue Colour Saree.png";
import mood4 from "../Assets/Images/Moods/Red Bridal Saree with Silver Embroidery Designer Blouse.png";
import mood5 from "../Assets/Images/Moods/Red Silk Embroidered Saree with Full Sleeve Silk Blouse.png";
import mood6 from "../Assets/Images/Moods/tradition, draped in elegance.webp";

import lookGreen from "../Assets/Images/Looks/green-saree.png";
import lookIvory from "../Assets/Images/Looks/ivory-elephant.png";
import lookMarigold from "../Assets/Images/Looks/marigold-festive.png";
import lookPurple from "../Assets/Images/Looks/purple-banarasi.png";
import lookPink from "../Assets/Images/Looks/rani-pink-peacock.png";
import lookRed from "../Assets/Images/Looks/red-saree.png";

const REELS = [
    { id: "reel-1", label: "01", title: "Crimson Temple Drape", src: reel1 },
    { id: "reel-2", label: "02", title: "Heirloom Zari Motion", src: reel2 },
    { id: "reel-3", label: "03", title: "Evening Silk Muse", src: reel3 },
    { id: "reel-4", label: "04", title: "Festive Courtyard", src: reel4 },
    { id: "reel-5", label: "05", title: "Bridal Kanjivaram", src: reel5 },
];

const LEFT_COLUMN_IMAGES = [
    { src: mood6, alt: "Tradition draped in elegance" },
    { src: lookGreen, alt: "Emerald silk drape" },
    { src: mood1, alt: "Handcrafted silk saree" },
    { src: lookMarigold, alt: "Marigold festive drape" },
    { src: mood2, alt: "Green pallu silk saree" },
    { src: lookIvory, alt: "Ivory elephant motif saree" },
];

const RIGHT_COLUMN_IMAGES = [
    { src: mood4, alt: "Red bridal saree" },
    { src: lookPink, alt: "Rani pink peacock silk" },
    { src: mood3, alt: "Night blue pure silk" },
    { src: lookPurple, alt: "Purple Banarasi silk" },
    { src: mood5, alt: "Red embroidered silk" },
    { src: lookRed, alt: "Crimson heritage saree" },
];

const TICKER_ITEMS = [
    { tag: "THE RACK", text: "Browse the full rail of silks" },
    { tag: "BRIDAL", text: "Heirloom bridal silks for the day that matters" },
    { tag: "THE LOOKS", text: "Handwoven in Kanchipuram & Banaras" },
    { tag: "WORN IN LIGHT", text: "Ten silks, ten muses" },
];

function VerticalColumn({ items, direction = "up", onCardClick }) {
    return (
        <div
            className="relative hidden h-[560px] overflow-hidden lg:block xl:h-[640px]"
            style={{
                maskImage: "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)",
                WebkitMaskImage: "linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)",
            }}
        >
            <div
                className={`flex flex-col gap-4 ${direction === "up" ? "drape-col-up" : "drape-col-down"
                    }`}
            >
                {[0, 1].map((dupIdx) => (
                    <div key={dupIdx} className="flex flex-col gap-4">
                        {items.map((img, idx) => (
                            <button
                                key={`${dupIdx}-${idx}`}
                                type="button"
                                onClick={() => onCardClick(idx % REELS.length)}
                                className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl border border-[#1f1a17]/10 bg-[#1a1412] shadow-md transition-transform duration-300 hover:scale-[0.98]"
                            >
                                <img
                                    src={img.src}
                                    alt={img.alt}
                                    loading="lazy"
                                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                                />
                                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                            </button>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

function Drape() {
    const [activeReelIdx, setActiveReelIdx] = useState(0);
    const [isMuted, setIsMuted] = useState(true);
    const videoRef = useRef(null);

    const activeReel = REELS[activeReelIdx];

    useEffect(() => {
        const video = videoRef.current;
        if (!video) return;
        video.load();
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(() => {
                // Ignore autoplay block if browser restricts unmuted playback
            });
        }
    }, [activeReelIdx]);

    const handleNextReel = () => {
        setActiveReelIdx((prev) => (prev + 1) % REELS.length);
    };

    const handlePrevReel = () => {
        setActiveReelIdx((prev) => (prev - 1 + REELS.length) % REELS.length);
    };

    const scrollToRack = () => {
        const rackEl = document.getElementById("bridalCollection");
        if (rackEl) {
            rackEl.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <section
            id="feelTheDrape"
            className="relative w-full overflow-x-clip bg-[#faf7f2] pt-10 text-[#1f1a17] md:pt-14"
        >
            <style>{`
                @keyframes drapeScrollUp {
                    0% { transform: translateY(0); }
                    100% { transform: translateY(-50%); }
                }
                @keyframes drapeScrollDown {
                    0% { transform: translateY(-50%); }
                    100% { transform: translateY(0); }
                }
                @keyframes drapeTicker {
                    0% { transform: translateX(0); }
                    100% { transform: translateX(-50%); }
                }
                .drape-col-up {
                    animation: drapeScrollUp 28s linear infinite;
                }
                .drape-col-down {
                    animation: drapeScrollDown 28s linear infinite;
                }
                .drape-ticker-track {
                    animation: drapeTicker 34s linear infinite;
                }
                @media (prefers-reduced-motion: reduce) {
                    .drape-col-up,
                    .drape-col-down,
                    .drape-ticker-track {
                        animation: none;
                    }
                }
            `}</style>

            {/* 3-Column Editorial Stage */}
            <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[200px_1fr_200px] xl:grid-cols-[235px_1fr_235px] xl:gap-10">
                    {/* Left Vertical Scrolling Column */}
                    <VerticalColumn
                        items={LEFT_COLUMN_IMAGES}
                        direction="up"
                        onCardClick={setActiveReelIdx}
                    />

                    {/* Center Column: Heading + Clean Video + CTA */}
                    <div className="flex flex-col items-center">
                        <h2 className="mb-5 text-center font-[sans-serif] text-4xl font-semibold tracking-tight !leading-normal text-[#1f1a17] md:mb-6 md:text-5xl lg:text-6xl">
                            Feel the{" "}
                            <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-4xl tracking-tight !leading-normal text-transparent md:text-5xl lg:text-6xl">
                                drape
                            </span>
                        </h2>

                        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#120d0c] shadow-[0_24px_54px_rgba(18,12,10,0.22)]">
                            <video
                                ref={videoRef}
                                key={activeReel.id}
                                src={activeReel.src}
                                autoPlay
                                muted={isMuted}
                                playsInline
                                onEnded={handleNextReel}
                                className="h-full w-full object-cover"
                            />

                            {/* Subtle Top/Bottom Vignette */}
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />

                            {/* Top-Left Reel Indicator */}
                            <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-3 py-1 text-[11px] font-semibold tracking-wider text-white backdrop-blur-md">
                                <span className="h-1.5 w-1.5 rounded-full bg-[#e8b86d]" />
                                <span>
                                    REEL {activeReel.label} · {activeReel.title}
                                </span>
                            </div>

                            {/* Top-Right Sound Toggle */}
                            <button
                                type="button"
                                onClick={() => setIsMuted((m) => !m)}
                                aria-label={isMuted ? "Unmute video" : "Mute video"}
                                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:bg-white hover:text-[#1a1412]"
                            >
                                {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                            </button>

                            {/* Bottom Controls: Prev/Next + Dots */}
                            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    {REELS.map((reel, idx) => (
                                        <button
                                            key={reel.id}
                                            type="button"
                                            onClick={() => setActiveReelIdx(idx)}
                                            aria-label={`Play ${reel.title}`}
                                            className={`h-1.5 rounded-full transition-all ${idx === activeReelIdx
                                                    ? "w-6 bg-white"
                                                    : "w-1.5 bg-white/45 hover:bg-white/75"
                                                }`}
                                        />
                                    ))}
                                </div>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={handlePrevReel}
                                        aria-label="Previous reel"
                                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:bg-white hover:text-[#1a1412]"
                                    >
                                        <ChevronLeft className="h-4 w-4" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleNextReel}
                                        aria-label="Next reel"
                                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:bg-white hover:text-[#1a1412]"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={scrollToRack}
                            className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#a81c36] px-6 py-3 text-xs font-semibold tracking-wide text-white shadow-[0_12px_28px_rgba(168,28,54,0.3)] transition hover:bg-[#8f162d]"
                        >
                            <span>Purchase the Collection</span>
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#a81c36]">
                                <ArrowRight className="h-3.5 w-3.5" />
                            </span>
                        </button>
                    </div>

                    {/* Right Vertical Scrolling Column */}
                    <VerticalColumn
                        items={RIGHT_COLUMN_IMAGES}
                        direction="down"
                        onCardClick={setActiveReelIdx}
                    />
                </div>
            </div>
        </section>
    );
}

export default Drape;
