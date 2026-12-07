import React from "react";
import { ChevronRight } from "lucide-react";
import heroImage from "../Assets/Images/Hero/Hero-Bg.png";
import ladyGoldWalk from "../Assets/Images/Hero/Lady-Gold-Walk.jpg";
import ladyMaroonWalk from "../Assets/Images/Hero/Lady-Maroon-Walk.jpg";
import ladyGoldSeated from "../Assets/Images/Hero/Lady-Gold-Seated.jpg";
import ladyMaroonSeated from "../Assets/Images/Hero/Lady-Maroon-Seated.jpg";
import ChromaKeyImage from "../Components/ChromaKeyImage";

const HERO_SCROLL_TEXTS = [
    {
        tag: "01 · The Loom",
        title: ["Woven by hand, thread", "by thread."],
        subtitle: "Each Kanjivaram takes up to twenty days on a traditional pit loom.",
        positionClass: "bottom-12 right-6 text-right md:bottom-20 md:right-16 lg:right-24",
    },
    {
        tag: "02 · The Zari",
        title: ["Gold that catches", "temple light."],
        subtitle: "Silk and zari interlocked, so the lustre never lets go.",
        positionClass: "top-12 left-6 text-left md:top-20 md:left-16 lg:left-24",
    },
    {
        tag: "03 · The Drape",
        title: ["Made to move with you."],
        subtitle: "Heavy enough to hold its form, light enough to feel effortless.",
        positionClass: "bottom-12 right-6 text-right md:bottom-20 md:right-16 lg:right-24",
    },
    {
        tag: "04 · The Heritage",
        title: ["An heirloom from the", "first fold."],
        subtitle: "Worn once, kept for generations.",
        positionClass: "top-12 left-6 text-left md:top-20 md:left-16 lg:left-24",
    },
];

function Hero({
    imageRef,
    contentRef,
    overlayRef,
    scrollIndicatorRef,
    ladyGoldWalkRef,
    ladyMaroonWalkRef,
    ladyGoldSeatedRef,
    ladyMaroonSeatedRef,
    scrollTextRefs,
}) {
    const scrollToSection = (id) => {
        const target = document.getElementById(id);
        if (!target) return;
        const hash = `#${id}`;
        if (window.location.hash !== hash) {
            window.history.replaceState(null, "", hash);
        }
        const top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
        window.scrollTo({ top, behavior: "smooth" });
    };

    return (
        <section id="hero" className="relative h-screen w-full overflow-hidden bg-black text-left">
            {/* Background image */}
            <div className="absolute inset-0 overflow-hidden">
                <img
                    ref={imageRef}
                    src={heroImage}
                    alt="Hero background"
                    className="h-full w-full scale-110 object-cover will-change-transform"
                />
            </div>

            {/* Overlay */}
            <div
                ref={overlayRef}
                className="hero-overlay absolute inset-0 z-[2] bg-black opacity-30"
            />

            {/* Two ladies walking & sitting on the center chairs (scroll-driven) */}
            <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
                {/* Left lady (Gold Kanjivaram saree) - walking */}
                <ChromaKeyImage
                    ref={ladyGoldWalkRef}
                    src={ladyGoldWalk}
                    alt="Woman in gold Kanjivaram silk saree walking"
                    className="absolute bottom-[6vh] left-1/2 h-[52vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[62vh]"
                />

                {/* Right lady (Maroon Kanjivaram saree) - walking */}
                <ChromaKeyImage
                    ref={ladyMaroonWalkRef}
                    src={ladyMaroonWalk}
                    alt="Woman in maroon Kanjivaram silk saree walking"
                    className="absolute bottom-[6vh] left-1/2 h-[52vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[62vh]"
                />

                {/* Left lady (Gold Kanjivaram saree) - seated on left chair */}
                <ChromaKeyImage
                    ref={ladyGoldSeatedRef}
                    src={ladyGoldSeated}
                    alt="Woman in gold Kanjivaram silk saree seated"
                    className="absolute bottom-[6vh] left-[52.5%] h-[50vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[58vh]"
                />

                {/* Right lady (Maroon Kanjivaram saree) - seated on right chair */}
                <ChromaKeyImage
                    ref={ladyMaroonSeatedRef}
                    src={ladyMaroonSeated}
                    alt="Woman in maroon Kanjivaram silk saree seated"
                    className="absolute bottom-[6vh] left-[51%] h-[50vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[58vh]"
                />
            </div>

            {/* Hero content */}
            <div
                ref={contentRef}
                className="absolute inset-0 z-10 flex flex-col justify-end px-6 pb-16 md:px-16 md:pb-24 lg:px-24"
            >
                <div className="max-w-5xl">
                    <p className="mb-5 text-xs uppercase tracking-[0.4em] text-white/70 md:text-sm">
                        Heritage · Craft · Elegance
                    </p>

                    <h1 className="text-3xl md:text-5xl lg:text-7xl font-light leading-[0.95] tracking-tight text-white">
                        Woven for the Divine.
                    </h1>

                    <p className="mt-8 max-w-md text-sm leading-7 text-white/80 md:text-base">
                        A timeless expression of craftsmanship, tradition and elegance.
                    </p>

                    <div className="flex flex-wrap gap-3 mt-2">
                        <button
                            type="button"
                            onClick={() => scrollToSection("tryTheLook")}
                            className="group rounded-full bg-red-600 px-5 py-2 text-white transition-all duration-300 hover:translate-y-0.5 hover:bg-red-700 active:scale-95"
                        >
                            <span className="flex items-center gap-2">
                                Try The Look
                                <span className="transition-transform duration-300 group-hover:translate-x-1">
                                    <ChevronRight size={16} />
                                </span>
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => scrollToSection("rail")}
                            className="group rounded-full bg-slate-200 px-5 py-2 text-gray-900 transition-all duration-300 hover:translate-y-0.5 hover:bg-white active:scale-95"
                        >
                            <span className="flex items-center gap-2">
                                Browse the Rack
                                <span className="transition-transform duration-300 group-hover:translate-x-1">
                                    <ChevronRight size={16} />
                                </span>
                            </span>
                        </button>
                    </div>

                </div>
            </div>

            {/* 4 Scroll-driven story texts */}
            <div className="pointer-events-none absolute inset-0 z-10">
                {HERO_SCROLL_TEXTS.map((item, idx) => (
                    <div
                        key={item.tag}
                        ref={(el) => {
                            if (scrollTextRefs?.current) {
                                scrollTextRefs.current[idx] = el;
                            }
                        }}
                        className={`absolute max-w-md opacity-0 will-change-transform ${item.positionClass}`}
                    >
                        <p className="mb-2 text-[10px] uppercase tracking-[0.35em] text-amber-200/90 md:text-xs">
                            {item.tag}
                        </p>
                        <h2 className="text-2xl font-light leading-[1.1] tracking-tight text-white drop-shadow-md md:text-4xl lg:text-5xl">
                            {item.title.map((line, lineIdx) => (
                                <React.Fragment key={lineIdx}>
                                    {line}
                                    {lineIdx < item.title.length - 1 && <br />}
                                </React.Fragment>
                            ))}
                        </h2>
                        <p className="mt-3 text-xs leading-relaxed text-white/80 drop-shadow md:text-sm">
                            {item.subtitle}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    );
}

export default Hero;