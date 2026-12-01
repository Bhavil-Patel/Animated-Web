import React, { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import redSilkEmbroideredSaree from "../Assets/Images/Red Silk Embroidered Saree with Full Sleeve Silk Blouse.png";
import redBridalSareewithSilverEmbroidery from "../Assets/Images/Red Bridal Saree with Silver Embroidery Designer Blouse.png";
import elegantHandcraftedSaree from "../Assets/Images/Elegant Handcrafted Saree.png";
import greenViscosCottonPalluSaree from "../Assets/Images/Green Viscos Cotton Pallu Saree.png";
import pureSilkClassyNightBlueColourSaree from "../Assets/Images/pure silk Classy Night Blue Colour Saree.png";
import traditionDrapedElegance from "../Assets/Images/tradition, draped in elegance.webp";

gsap.registerPlugin(ScrollTrigger);

const TICKER_ITEMS = [
    "KANCHIPURAM",
    "PURE ZARI",
    "HANDWOVEN",
    "TEMPLE BORDERS",
    "BRIDAL SILK",
    "KANJIVARAM",
];

const MOODS = [
    {
        title: "Red Bridal Saree with Silver Embroidery Designer Blouse",
        subtitle: "Temple Gold",
        image: redBridalSareewithSilverEmbroidery,
        bgClass: "bg-gradient-to-b from-[#e8efe5] to-[#c7d6c3]",
        objectPosition: "object-top",
    },
    {
        title: "Pink Multi Colored Sequin Saree",
        subtitle: "Royal Zari",
        image: elegantHandcraftedSaree,
        bgClass: "bg-gradient-to-b from-[#f0e4e8] to-[#d4bcc4]",
        objectPosition: "object-top",
    },
    {
        title: "Red Silk Embroidered Saree with Full Sleeve Silk Blouse",
        subtitle: "Bridal Crimson",
        image: redSilkEmbroideredSaree,
        bgClass: "bg-gradient-to-b from-[#f3e7d9] to-[#d9c3aa]",
        objectPosition: "object-top",
    },
    {
        title: "Green Viscos Cotton Pallu Saree",
        subtitle: "Sacred Weave",
        image: greenViscosCottonPalluSaree,
        bgClass: "bg-gradient-to-b from-[#f5ebd6] to-[#dec89c]",
        objectPosition: "object-top",
    },
    {
        title: "tradition, draped in elegance",
        subtitle: "Handloom Heritage",
        image: traditionDrapedElegance,
        bgClass: "bg-gradient-to-b from-[#f2e2df] to-[#d4b2ac]",
        objectPosition: "object-center",
    },
    {
        title: "pure silk Classy Night Blue Colour Saree",
        subtitle: "Curated Vault",
        image: pureSilkClassyNightBlueColourSaree,
        bgClass: "bg-gradient-to-b from-[#ebe6e0] to-[#cfc6ba]",
        objectPosition: "object-center",
    },
];

function SixMoods() {
    const sectionRef = useRef(null);
    const tickerTrackRef = useRef(null);
    const headerRef = useRef(null);
    const cardsRef = useRef([]);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // Automatic seamless infinite marquee for ticker
            gsap.to(tickerTrackRef.current, {
                xPercent: -50,
                duration: 22,
                ease: "none",
                repeat: -1,
            });

            // Scroll-driven header reveal
            gsap.fromTo(
                headerRef.current,
                { y: 40, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    ease: "none",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 85%",
                        end: "top 45%",
                        scrub: 1,
                    },
                }
            );

            // Scroll-driven staggered reveal for the 6 arched mood cards
            gsap.fromTo(
                cardsRef.current,
                { y: 65, opacity: 0, scale: 0.96 },
                {
                    y: 0,
                    opacity: 1,
                    scale: 1,
                    stagger: 0.08,
                    ease: "none",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 78%",
                        end: "top 25%",
                        scrub: 1,
                    },
                }
            );
        }, sectionRef);

        return () => ctx.revert();
    }, []);

    return (
        <section
            id="mood"
            ref={sectionRef}
            className="relative z-20 -mt-[100vh] w-full overflow-hidden bg-[#faf7f2] text-left text-[#1f1a17] shadow-[0_-20px_60px_rgba(0,0,0,0.35)]"
        >
            {/* Top Maroon Marquee Ribbon */}
            <div className="relative z-10 overflow-hidden bg-[#6b1230] py-3.5 text-[#f6e7c8] shadow-md">
                <div
                    ref={tickerTrackRef}
                    className="flex w-max items-center whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.28em] will-change-transform md:text-xs"
                >
                    {[0, 1].map((dup) => (
                        <div key={dup} className="flex shrink-0 items-center gap-6 pr-6">
                            {TICKER_ITEMS.map((item, idx) => (
                                <React.Fragment key={`${dup}-${item}-${idx}`}>
                                    <span>{item}</span>
                                    <span className="text-amber-300/80">•</span>
                                </React.Fragment>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Content */}
            <div className="mx-auto max-w-7xl px-6 pb-20 pt-14 md:px-12 md:pb-28 md:pt-20">
                {/* Header Row */}
                <div
                    ref={headerRef}
                    className="mb-12 flex flex-col justify-between gap-6 md:mb-16 md:flex-row md:items-end"
                >
                    <div>
                        <div className="mb-3 flex items-center gap-3">
                            <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8b1e3f] md:text-xs">
                                The Archive
                            </p>
                        </div>
                        <h2 className="font-serif text-4xl font-light tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                            Six Moods.{" "}
                            <span className="text-[#8b1e3f]">Timeless Drapes</span>
                        </h2>
                    </div>

                    <p className="max-w-xs text-xs leading-relaxed text-neutral-600 md:text-right md:text-sm">
                        Six distinct weaves, curated for every sacred moment and timeless
                        celebration.
                    </p>
                </div>

                <svg width="0" height="0" className="absolute" aria-hidden="true">
                    <defs>
                        <clipPath id="mughal-arch-clip" clipPathUnits="objectBoundingBox">
                            <path d="M 0.50 0.00 C 0.504 0.025, 0.51 0.055, 0.514 0.085 C 0.56 0.14, 0.88 0.21, 0.93 0.41 L 0.985 0.41 L 0.985 1.00 L 0.015 1.00 L 0.015 0.41 L 0.07 0.41 C 0.12 0.21, 0.44 0.14, 0.486 0.085 C 0.49 0.055, 0.496 0.025, 0.50 0.00 Z" />
                        </clipPath>
                    </defs>
                </svg>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-6 lg:grid-cols-6">
                    {MOODS.map((mood, idx) => (
                        <div
                            key={mood.title}
                            ref={(el) => {
                                cardsRef.current[idx] = el;
                            }}
                            className="group cursor-pointer hover:!-translate-y-1 duration-300 ease-out"
                        >
                            <div className="relative aspect-[3/4.6] w-full drop-shadow-sm transition-all duration-300 group-hover:drop-shadow-xl">
                                <div
                                    style={{ clipPath: "url(#mughal-arch-clip)" }}
                                    className={`relative h-full w-full overflow-hidden ${mood.bgClass}`}
                                >
                                    <img
                                        src={mood.image}
                                        alt={mood.title}
                                        className={`h-full w-full object-cover ${mood.objectPosition} transition-transform duration-700 ease-out group-hover:scale-105`}
                                    />
                                </div>

                                <svg
                                    viewBox="0 0 300 460"
                                    preserveAspectRatio="none"
                                    aria-hidden="true"
                                    className="pointer-events-none absolute inset-0 h-full w-full"
                                >
                                    <path
                                        d="M 150 0 C 151.2 11.5, 153 25.3, 154.2 39.1 C 168 64.4, 264 96.6, 279 188.6 L 295.5 188.6 L 295.5 460 L 4.5 460 L 4.5 188.6 L 21 188.6 C 36 96.6, 132 64.4, 145.8 39.1 C 147 25.3, 148.8 11.5, 150 0 Z"
                                        fill="none"
                                        stroke="#d9cbb8"
                                        strokeWidth="3"
                                        vectorEffect="non-scaling-stroke"
                                    />
                                </svg>
                            </div>

                            {/* Card Caption */}
                            <div className="mt-3 text-center">
                                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#1f1a17] transition-colors group-hover:text-[#8b1e3f] md:text-[11px]">
                                    {mood.title}
                                </p>
                                <p className="mt-0.5 text-[10px] tracking-wide text-neutral-500">
                                    {mood.subtitle}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Bottom Footer Action */}
                <div className="mt-12 flex items-center justify-between border-t border-[#e7dfd3] pt-6">
                    <a
                        href="#tryTheLook"
                        className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8b1e3f] transition-opacity hover:opacity-75 md:text-xs"
                    >
                        Explore Head-to-Toe →
                    </a>
                    <span className="text-[10px] uppercase tracking-[0.22em] text-neutral-400">
                        06 Curated Editions
                    </span>
                </div>
            </div>
        </section>
    );
}

export default SixMoods;
