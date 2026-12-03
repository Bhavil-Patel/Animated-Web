import React, { useEffect, useRef, useState } from "react";
import { Check, Plus } from "lucide-react";

import greenSaree from "../Assets/Images/Looks/green-saree.png";
import marigoldFestive from "../Assets/Images/Looks/marigold-festive.png";
import purpleBanarasi from "../Assets/Images/Looks/purple-banarasi.png";
import redSaree from "../Assets/Images/Looks/red-saree.png";
import royalCobalt from "../Assets/Images/Looks/royal-cobalt.png";
import turquoiseKanjivaram from "../Assets/Images/Looks/turquoise-kanjivaram.png";

const SILK_WEAVES = [
    {
        id: "koorai-check",
        titleTop: "KOORAI",
        titleBottom: "CHECK",
        price: 38900,
        bgColor: "#0e9f4d",
        image: greenSaree,
    },
    {
        id: "murshidabad-maroon",
        titleTop: "MURSHIDABAD",
        titleBottom: "MAROON",
        price: 32900,
        bgColor: "#c81422",
        image: redSaree,
    },
    {
        id: "monsoon-neel",
        titleTop: "MONSOON",
        titleBottom: "NEEL",
        price: 28900,
        bgColor: "#0284c7",
        image: turquoiseKanjivaram,
    },
    {
        id: "sindoor-lal",
        titleTop: "SINDOOR",
        titleBottom: "LAL",
        price: 34900,
        bgColor: "#eb9605",
        image: marigoldFestive,
    },
    {
        id: "magenta-shot-silk",
        titleTop: "MAGENTA",
        titleBottom: "SHOT SILK",
        price: 36900,
        bgColor: "#3b1df0",
        image: royalCobalt,
    },
    {
        id: "banarasi-plum",
        titleTop: "BANARASI",
        titleBottom: "PLUM",
        price: 41500,
        bgColor: "#7a1c4b",
        image: purpleBanarasi,
    },
];

// Duplicate the 6 weaves so the arc wraps seamlessly off-screen on wide viewports
const RING_ITEMS = [...SILK_WEAVES, ...SILK_WEAVES];
const TOTAL_CARDS = RING_ITEMS.length;
const ARC_RADIUS = 2150;
const STEP_ANGLE = 6.2; // degrees between adjacent cards along the arc
const TOTAL_SPAN = TOTAL_CARDS * STEP_ANGLE;
const HALF_SPAN = TOTAL_SPAN / 2;

const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

// Wrap angle into [-HALF_SPAN, HALF_SPAN)
const wrapAngle = (deg) => {
    let a = ((deg + HALF_SPAN) % TOTAL_SPAN + TOTAL_SPAN) % TOTAL_SPAN - HALF_SPAN;
    return a;
};

function PickASilk({ bagItems: externalBagItems, setBagItems: externalSetBagItems } = {}) {
    const stageRef = useRef(null);
    const cardRefs = useRef([]);
    const tiltRefs = useRef([]);
    const modelRefs = useRef([]);
    const glareRefs = useRef([]);
    const hoveredCardIdxRef = useRef(null);
    const offsetRef = useRef(0);
    const velocityRef = useRef(0);
    const isDraggingRef = useRef(false);
    const dragStartXRef = useRef(0);
    const dragStartOffsetRef = useRef(0);
    const lastPointerXRef = useRef(0);
    const lastPointerTimeRef = useRef(0);
    const didDragRef = useRef(false);

    const [internalBagItems, setInternalBagItems] = useState({});
    const [isDragging, setIsDragging] = useState(false);

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;

    const toggleSilkBag = (silkId) => {
        const key = `silk:${silkId}`;
        setBagItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    useEffect(() => {
        let rafId;
        let lastTime = performance.now();

        const updateCardTransforms = () => {
            const offset = offsetRef.current;
            for (let i = 0; i < TOTAL_CARDS; i++) {
                const el = cardRefs.current[i];
                if (!el) continue;

                const theta = wrapAngle(i * STEP_ANGLE + offset);
                const rad = (theta * Math.PI) / 180;
                const x = ARC_RADIUS * Math.sin(rad);
                const y = ARC_RADIUS * (1 - Math.cos(rad));

                el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), ${y.toFixed(2)}px, 0) rotate(${theta.toFixed(2)}deg)`;
                // Elevate hovered card above neighbors; otherwise layer by distance from center
                el.style.zIndex = hoveredCardIdxRef.current === i
                    ? "200"
                    : String(Math.round(100 - Math.abs(theta)));
            }
        };

        const tick = (now) => {
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            // Only drag momentum moves the carousel now (no auto drift)
            if (!isDraggingRef.current) {
                if (Math.abs(velocityRef.current) > 0.05) {
                    offsetRef.current += velocityRef.current * dt;
                    velocityRef.current *= Math.pow(0.08, dt);
                } else {
                    velocityRef.current = 0;
                }
            }

            updateCardTransforms();
            rafId = requestAnimationFrame(tick);
        };

        updateCardTransforms();
        rafId = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(rafId);
    }, []);

    const handlePointerDown = (e) => {
        if (e.target.closest("button")) return;
        if (hoveredCardIdxRef.current !== null) {
            handleCardPointerLeave(hoveredCardIdxRef.current);
        }
        isDraggingRef.current = true;
        setIsDragging(true);
        didDragRef.current = false;
        velocityRef.current = 0;
        dragStartXRef.current = e.clientX;
        dragStartOffsetRef.current = offsetRef.current;
        lastPointerXRef.current = e.clientX;
        lastPointerTimeRef.current = performance.now();
        stageRef.current?.setPointerCapture?.(e.pointerId);
    };

    const handlePointerMove = (e) => {
        if (!isDraggingRef.current) return;
        const dx = e.clientX - dragStartXRef.current;
        if (Math.abs(dx) > 4) {
            didDragRef.current = true;
        }
        // Convert horizontal drag px to degrees along the arc
        const degDelta = (dx / ARC_RADIUS) * (180 / Math.PI) * 1.15;
        offsetRef.current = dragStartOffsetRef.current + degDelta;

        const now = performance.now();
        const dt = Math.max((now - lastPointerTimeRef.current) / 1000, 0.008);
        const stepDx = e.clientX - lastPointerXRef.current;
        const stepDeg = (stepDx / ARC_RADIUS) * (180 / Math.PI) * 1.15;
        velocityRef.current = stepDeg / dt;

        lastPointerXRef.current = e.clientX;
        lastPointerTimeRef.current = now;
    };

    const handlePointerUp = (e) => {
        if (!isDraggingRef.current) return;
        isDraggingRef.current = false;
        setIsDragging(false);
        stageRef.current?.releasePointerCapture?.(e.pointerId);
    };

    const handleCardPointerEnter = (idx) => {
        if (isDraggingRef.current) return;
        hoveredCardIdxRef.current = idx;
    };

    const handleCardPointerMove = (idx, e) => {
        if (isDraggingRef.current) return;
        const card = cardRefs.current[idx];
        const tiltEl = tiltRefs.current[idx];
        if (!card || !tiltEl) return;

        const rect = card.getBoundingClientRect();
        const px = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        const py = Math.min(Math.max((e.clientY - rect.top) / rect.height, 0), 1);
        const nx = px - 0.5; // [-0.5, 0.5]
        const ny = py - 0.5;

        const rotateY = nx * 22; // ±11deg
        const rotateX = -ny * 18; // ±9deg

        tiltEl.style.transition = "transform 100ms ease-out, box-shadow 250ms ease-out";
        tiltEl.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-10px) scale(1.05)`;
        tiltEl.style.boxShadow = `${(-nx * 24).toFixed(1)}px ${(26 - ny * 12).toFixed(1)}px 55px rgba(31, 26, 23, 0.34)`;

        const modelEl = modelRefs.current[idx];
        if (modelEl) {
            modelEl.style.transition = "transform 100ms ease-out";
            modelEl.style.transform = `translate3d(${(nx * 14).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 0) scale(1.04)`;
        }

        const glareEl = glareRefs.current[idx];
        if (glareEl) {
            glareEl.style.opacity = "1";
            glareEl.style.background = `radial-gradient(circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.32) 0%, rgba(255,255,255,0.08) 38%, transparent 70%)`;
        }
    };

    const handleCardPointerLeave = (idx) => {
        if (hoveredCardIdxRef.current === idx) {
            hoveredCardIdxRef.current = null;
        }
        const tiltEl = tiltRefs.current[idx];
        if (tiltEl) {
            tiltEl.style.transition = "transform 450ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 450ms ease-out";
            tiltEl.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)";
            tiltEl.style.boxShadow = "0 18px 40px rgba(31, 26, 23, 0.16)";
        }

        const modelEl = modelRefs.current[idx];
        if (modelEl) {
            modelEl.style.transition = "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)";
            modelEl.style.transform = "translate3d(0px, 0px, 0) scale(1)";
        }

        const glareEl = glareRefs.current[idx];
        if (glareEl) {
            glareEl.style.opacity = "0";
        }
    };

    return (
        <div id="pickASilk" className="w-full pt-10 pb-20 md:pt-14 md:pb-28">
            <div className="mx-auto max-w-7xl px-6 md:px-12">
                <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
                    <div>
                        <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                            Pick a{" "}
                            <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-5xl tracking-tight text-transparent md:text-6xl">Silk</span>
                        </h2>
                    </div>

                    <p className="max-w-xs text-xs leading-relaxed text-neutral-600 md:text-right md:text-sm">
                        Six distinct weaves, curated for every sacred moment and timeless celebration.
                    </p>
                </div>
            </div>

            {/* Curved Arc Carousel */}
            <div
                ref={stageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={() => {
                    if (isDraggingRef.current) {
                        isDraggingRef.current = false;
                        setIsDragging(false);
                    }
                }}
                className={`relative h-[430px] w-full select-none overflow-hidden pt-4 md:h-[510px] ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
                style={{ touchAction: "pan-y" }}
            >
                {RING_ITEMS.map((silk, idx) => {
                    const isAdded = Boolean(bagItems[`silk:${silk.id}`]);
                    return (
                        <div
                            key={`${silk.id}-${idx}`}
                            ref={(el) => { cardRefs.current[idx] = el; }}
                            onPointerEnter={() => handleCardPointerEnter(idx)}
                            onPointerMove={(e) => handleCardPointerMove(idx, e)}
                            onPointerLeave={() => handleCardPointerLeave(idx)}
                            style={{ perspective: "900px" }}
                            className="group absolute left-1/2 top-8 h-[350px] w-[220px] origin-bottom will-change-transform md:h-[395px] md:w-[248px]"
                        >
                            <div
                                ref={(el) => { tiltRefs.current[idx] = el; }}
                                style={{
                                    backgroundColor: silk.bgColor,
                                    boxShadow: "0 18px 40px rgba(31, 26, 23, 0.16)",
                                }}
                                className="relative h-full w-full overflow-hidden rounded-[22px] will-change-transform"
                            >
                                {/* Specular 3D Glare Overlay */}
                                <div
                                    ref={(el) => { glareRefs.current[idx] = el; }}
                                    className="pointer-events-none absolute inset-0 z-30 opacity-0 transition-opacity duration-300"
                                />

                                {/* Giant Condensed Uppercase Title Behind Model */}
                                <div className="pointer-events-none relative z-10 px-4 pt-5 text-center">
                                    <h3 className="font-[sans-serif] text-[26px] font-black uppercase leading-[0.92] tracking-tight text-white/95 md:text-[31px]">
                                        <span className="block">{silk.titleTop}</span>
                                        <span className="block">{silk.titleBottom}</span>
                                    </h3>
                                </div>

                                {/* Model Cutout Image */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[14%] z-20 flex items-end justify-center">
                                    <img
                                        ref={(el) => { modelRefs.current[idx] = el; }}
                                        src={silk.image}
                                        alt={`${silk.titleTop} ${silk.titleBottom}`}
                                        draggable={false}
                                        className="h-full w-auto max-w-none object-contain object-bottom will-change-transform"
                                    />
                                </div>

                                {/* Bottom Scrim */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-black/50 via-black/15 to-transparent" />

                                {/* Price & Add Button */}
                                <div className="absolute inset-x-0 bottom-0 z-30 flex items-center justify-between px-4 pb-3.5">
                                    <span className="text-xs font-semibold tracking-wide text-white/95 md:text-sm">{formatINR(silk.price)}</span>

                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            toggleSilkBag(silk.id);
                                        }}
                                        aria-label={
                                            isAdded
                                                ? `Remove ${silk.titleTop} ${silk.titleBottom} from bag`
                                                : `Add ${silk.titleTop} ${silk.titleBottom} to bag`
                                        }
                                        className={`flex h-7 w-7 items-center justify-center rounded-full border transition-all duration-200 ${isAdded
                                            ? "border-white bg-white text-[#1f1a17] scale-105"
                                            : "border-white/80 bg-black/15 text-white hover:bg-white hover:text-[#1f1a17]"
                                            }`}
                                    >
                                        {isAdded ? (
                                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                        ) : (
                                            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default PickASilk;
