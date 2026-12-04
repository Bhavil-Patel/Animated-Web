import React, { useEffect, useRef } from "react";

const PHRASES = [
    { plain: "Ten silks. ", accent: "Ten muses." },
    { plain: "Every thread ", accent: "an offering." },
    { plain: "Woven by hand. ", accent: "Worn in devotion." },
];

const REPEATS = [0, 1, 2, 3, 4, 5];

// Curve controls:
// - CURVENESS > 0 arches upward in the middle (e.g. 126 = gentle arch, 275 = deep arch)
// - CURVENESS = 0 makes a flat straight line
// - CURVENESS < 0 dips downward in the middle
const DEFAULT_CURVENESS = 300;
const TOP_PADDING = 28;
const BOTTOM_PADDING = 22;
const DEFAULT_SPEED = 0.75;

function CurvedMarqueeRibbon({ curveness = DEFAULT_CURVENESS, speed = DEFAULT_SPEED } = {}) {
    const textPathRef = useRef(null);
    const cycleSpanRef = useRef(null);
    const pausedRef = useRef(false);

    // Keep the arch peak inside the SVG viewBox no matter how large `curveness` is
    const edgeY = curveness >= 0 ? TOP_PADDING + curveness / 2 : TOP_PADDING;
    const controlY = edgeY - curveness;
    const maxY = curveness >= 0 ? edgeY : TOP_PADDING + Math.abs(curveness) / 2;
    const vbHeight = Math.ceil(Math.max(88, maxY + BOTTOM_PADDING));
    const arcPath = `M -260,${edgeY} Q 720,${controlY} 1700,${edgeY}`;

    useEffect(() => {
        const textPath = textPathRef.current;
        const cycleSpan = cycleSpanRef.current;
        if (!textPath || !cycleSpan) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion) return;

        let cycleWidth = 0;
        const measure = () => {
            try {
                cycleWidth = cycleSpan.getComputedTextLength();
            } catch (_) {
                cycleWidth = 820;
            }
        };
        measure();
        window.addEventListener("resize", measure);

        let offset = 0;
        let raf = 0;

        const tick = () => {
            if (!pausedRef.current && cycleWidth > 0) {
                offset -= speed;
                if (offset <= -cycleWidth) {
                    offset += cycleWidth;
                }
                textPath.setAttribute("startOffset", `${offset.toFixed(2)}px`);
            }
            raf = requestAnimationFrame(tick);
        };

        raf = requestAnimationFrame(tick);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", measure);
        };
    }, [speed]);

    return (
        <div
            className="pointer-events-none relative z-10 -mt-12 w-full select-none overflow-x-clip md:-mt-16"
            onMouseEnter={() => {
                pausedRef.current = true;
            }}
            onMouseLeave={() => {
                pausedRef.current = false;
            }}
            style={{
                maskImage: "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
                WebkitMaskImage: "linear-gradient(to right, transparent, black 7%, black 93%, transparent)",
            }}
        >
            <svg
                viewBox={`0 0 1440 ${vbHeight}`}
                className="h-auto w-full overflow-visible"
                preserveAspectRatio="xMidYMid meet"
                aria-label="Ten silks. Ten muses. Every thread an offering. Woven by hand. Worn in devotion."
            >
                <defs>
                    <path id="wornCurvedRibbonArc" d={arcPath} fill="none" />
                </defs>

                <text className="font-[sans-serif] text-[18px] font-medium tracking-tight md:text-[20px]">
                    <textPath ref={textPathRef} href="#wornCurvedRibbonArc" startOffset="0px">
                        {REPEATS.map((repIdx) => (
                            <tspan key={repIdx} ref={repIdx === 0 ? cycleSpanRef : undefined}>
                                {PHRASES.map((phrase, pIdx) => (
                                    <React.Fragment key={pIdx}>
                                        <tspan fill="#1f1a17">{phrase.plain}</tspan>
                                        <tspan fill="#9e1b3b" fontWeight="600">
                                            {phrase.accent}
                                        </tspan>
                                        <tspan fill="#1f1a17" fillOpacity="0.45">
                                            {"  •  "}
                                        </tspan>
                                    </React.Fragment>
                                ))}
                            </tspan>
                        ))}
                    </textPath>
                </text>
            </svg>
        </div>
    );
}

export default CurvedMarqueeRibbon;
