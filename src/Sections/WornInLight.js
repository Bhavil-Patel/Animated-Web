import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Info, Plus } from "lucide-react";
import WornInLightViewCard from "../Components/WornInLightViewCard";
import CurvedMarqueeRibbon from "../Components/CurvedMarqueeRibbon";
import CartModal from "../Components/CartModal";
import { WORN_IN_LIGHT_ITEMS } from "../data/wornInLightData";

const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

// 3D Concave Cylindrical Arc configuration (independent from CurvedMarqueeRibbon)
const CARD_W = 235;
const CARD_H = 360;
const STEP = 18; // 20 slots = 2 full sets of 10 sarees for seamless 360° wrapping
const RING_ITEMS = [...WORN_IN_LIGHT_ITEMS, ...WORN_IN_LIGHT_ITEMS].map((item, idx) => ({
    ...item,
    slotIdx: idx,
}));
const N = RING_ITEMS.length;
const RADIUS = 860;
const TILT_X = -5.5;

const normSigned = (deg) => {
    let a = ((deg % 360) + 360) % 360;
    if (a > 180) a -= 360;
    return a;
};

function WornInLight({ bagItems: externalBagItems, setBagItems: externalSetBagItems, onOpenCart } = {}) {
    const stageRef = useRef(null);
    const ringRef = useRef(null);
    const cardRefs = useRef([]);
    const snapTargetRef = useRef(null);
    const currentRotRef = useRef(-6 * STEP); // Start centered on card 07 (index 6)

    const [internalBagItems, setInternalBagItems] = useState({});
    const [activeSlot, setActiveSlot] = useState(6);
    const [inspectItem, setInspectItem] = useState(null);
    const [cartOpen, setCartOpen] = useState(false);

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;

    const totalBagCount = Object.values(bagItems).filter(Boolean).length;

    const toggleBagItem = (id, e) => {
        if (e) e.stopPropagation();
        setBagItems((prev) => ({
            ...prev,
            [id]: !prev[id],
        }));
    };

    const openDetails = (item, e) => {
        if (e) e.stopPropagation();
        setInspectItem(item);
    };

    const rotateByStep = (dir) => {
        const currentNearest = Math.round(currentRotRef.current / STEP) * STEP;
        snapTargetRef.current = currentNearest + dir * STEP;
    };

    useEffect(() => {
        const stage = stageRef.current;
        const ring = ringRef.current;
        if (!stage || !ring) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const AUTO_SPEED = reduceMotion ? 0 : -0.055;

        let rot = currentRotRef.current;
        let vel = 0;
        let autoSpeed = 0;
        let hovering = false;
        let dragging = false;
        let moved = 0;
        let lastX = 0;
        let lastT = 0;
        let idleFrames = 0;
        let scale = 1;
        let raf = 0;
        let lastReportedSlot = 6;

        const fit = () => {
            const w = stage.clientWidth;
            if (w < 640) {
                scale = Math.min(0.92, w / 340);
            } else if (w < 1024) {
                scale = Math.min(0.95, w / 860);
            } else {
                scale = Math.min(1.06, w / 1220);
            }
        };
        fit();
        window.addEventListener("resize", fit);

        const render = () => {
            currentRotRef.current = rot;
            ring.style.transform = `scale(${scale}) translateY(34px) translateZ(${RADIUS * 0.72}px) rotateX(${TILT_X}deg) rotateY(${rot}deg)`;

            let bestSlot = 0;
            let bestAbs = Infinity;

            for (let i = 0; i < N; i++) {
                const angle = normSigned(i * STEP + rot);
                const absAngle = Math.abs(angle);
                if (absAngle < bestAbs) {
                    bestAbs = absAngle;
                    bestSlot = i;
                }

                const el = cardRefs.current[i];
                if (!el) continue;

                if (absAngle > 66) {
                    el.style.opacity = "0";
                    el.style.pointerEvents = "none";
                } else {
                    const fade = absAngle <= 40 ? 1 : Math.max(0, 1 - (absAngle - 40) / 26);
                    el.style.opacity = fade.toFixed(3);
                    el.style.pointerEvents = fade > 0.25 ? "auto" : "none";
                    el.style.filter = `brightness(${(0.84 + 0.16 * (1 - Math.min(1, absAngle / 55))).toFixed(3)})`;
                }
            }

            if (bestSlot !== lastReportedSlot) {
                lastReportedSlot = bestSlot;
                setActiveSlot(bestSlot);
            }
        };

        const tick = () => {
            if (!dragging) {
                if (snapTargetRef.current !== null) {
                    const diff = snapTargetRef.current - rot;
                    rot += diff * 0.11;
                    autoSpeed = 0;
                    if (Math.abs(diff) < 0.04) {
                        rot = snapTargetRef.current;
                        snapTargetRef.current = null;
                    }
                } else if (Math.abs(vel) > 0.02) {
                    rot += vel;
                    vel *= 0.94;
                    autoSpeed = 0;
                } else {
                    vel = 0;
                    idleFrames++;
                    const targetAuto = idleFrames > 75 && !hovering ? AUTO_SPEED : 0;
                    autoSpeed += (targetAuto - autoSpeed) * 0.04;
                    if (Math.abs(autoSpeed) > 0.001) {
                        rot += autoSpeed;
                    }
                }
            } else {
                autoSpeed = 0;
            }

            render();
            raf = requestAnimationFrame(tick);
        };
        tick();

        const onPointerDown = (e) => {
            // Never intercept clicks on interactive buttons or links inside cards
            if (e.target.closest && e.target.closest("button, a")) return;
            dragging = true;
            snapTargetRef.current = null;
            vel = 0;
            idleFrames = 0;
            moved = 0;
            lastX = e.clientX;
            lastT = performance.now();
            stage.setPointerCapture(e.pointerId);
            stage.style.cursor = "grabbing";
        };

        const onPointerMove = (e) => {
            if (!dragging) return;
            const now = performance.now();
            const dx = e.clientX - lastX;
            const dt = Math.max(8, now - lastT);
            moved += Math.abs(dx);
            const deltaDeg = -dx * 0.16;
            rot += deltaDeg;
            vel = (deltaDeg / dt) * 16;
            lastX = e.clientX;
            lastT = now;
        };

        const onPointerUp = (e) => {
            if (!dragging) return;
            dragging = false;
            stage.style.cursor = "grab";
            try {
                stage.releasePointerCapture(e.pointerId);
            } catch (_) {
                // ignore if pointer capture already released
            }

            if (moved < 6) {
                const cardEl = e.target.closest && e.target.closest("[data-worn-card]");
                if (cardEl) {
                    const slotIdx = Number(cardEl.getAttribute("data-slot-idx"));
                    const angleDiff = normSigned(slotIdx * STEP + rot);
                    if (Math.abs(angleDiff) < 4) {
                        setInspectItem(RING_ITEMS[slotIdx]);
                    } else {
                        snapTargetRef.current = rot - angleDiff;
                    }
                }
            } else {
                const projected = rot + vel * 8;
                snapTargetRef.current = Math.round(projected / STEP) * STEP;
                vel = 0;
            }
        };

        const onWheel = (e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 2) {
                e.preventDefault();
                snapTargetRef.current = null;
                idleFrames = 0;
                rot -= e.deltaX * 0.12;
            }
        };

        const onMouseEnter = () => {
            hovering = true;
        };
        const onMouseLeave = () => {
            hovering = false;
            idleFrames = 0;
        };

        stage.addEventListener("pointerdown", onPointerDown);
        stage.addEventListener("pointermove", onPointerMove);
        stage.addEventListener("pointerup", onPointerUp);
        stage.addEventListener("pointercancel", onPointerUp);
        stage.addEventListener("wheel", onWheel, { passive: false });
        stage.addEventListener("mouseenter", onMouseEnter);
        stage.addEventListener("mouseleave", onMouseLeave);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", fit);
            stage.removeEventListener("pointerdown", onPointerDown);
            stage.removeEventListener("pointermove", onPointerMove);
            stage.removeEventListener("pointerup", onPointerUp);
            stage.removeEventListener("pointercancel", onPointerUp);
            stage.removeEventListener("wheel", onWheel);
            stage.removeEventListener("mouseenter", onMouseEnter);
            stage.removeEventListener("mouseleave", onMouseLeave);
        };
    }, []);

    const scrollToRack = () => {
        const rackEl = document.getElementById("rack");
        if (rackEl) {
            rackEl.scrollIntoView({ behavior: "smooth" });
        }
    };

    return (
        <section id="wornInLight" className="relative w-full overflow-x-clip bg-[#faf7f2] py-14 text-[#1f1a17] md:py-20">
            {/* Section Heading */}
            <div className="mx-auto max-w-7xl px-6 md:px-12">
                <div className="mb-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end md:mb-6">
                    <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight !leading-normal text-[#1f1a17] md:text-5xl lg:text-6xl">
                        Draped in devotion.{" "}
                        <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-4xl tracking-tight !leading-normal text-transparent md:text-5xl lg:text-6xl">
                            Worn in light.
                        </span>
                    </h2>
                </div>
            </div>

            {/* 1. Card Carousel (3D Concave Cylindrical Stage) */}
            <div
                ref={stageRef}
                className="relative mx-auto flex h-[430px] w-full select-none items-center justify-center md:h-[465px]"
                style={{
                    perspective: "1250px",
                    perspectiveOrigin: "50% 48%",
                    cursor: "grab",
                    touchAction: "pan-y",
                }}
            >
                {/* Zero-size 3D pivot with pointer-events-none so it never blocks card buttons */}
                <div
                    ref={ringRef}
                    className="pointer-events-none relative flex h-0 w-0 items-center justify-center"
                    style={{ transformStyle: "preserve-3d" }}
                >
                    {RING_ITEMS.map((item, idx) => {
                        const inBag = Boolean(bagItems[item.id]);
                        return (
                            <div
                                key={`${item.id}-${idx}`}
                                ref={(el) => {
                                    cardRefs.current[idx] = el;
                                }}
                                data-worn-card
                                data-slot-idx={idx}
                                className="group pointer-events-auto absolute overflow-hidden rounded-[22px]"
                                style={{
                                    width: `${CARD_W}px`,
                                    height: `${CARD_H}px`,
                                    transform: `rotateY(${idx * STEP}deg) translateZ(${-RADIUS}px)`,
                                    backfaceVisibility: "hidden",
                                    transformStyle: "preserve-3d",
                                    willChange: "transform, opacity",
                                }}
                            >
                                {/* Full-bleed Portrait Image */}
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    draggable={false}
                                    className="pointer-events-none h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                                />

                                {/* Rich Bottom Gradient Overlay */}
                                <div
                                    className="pointer-events-none absolute inset-0"
                                    style={{
                                        background:
                                            "linear-gradient(180deg, rgba(10,8,8,0.12) 0%, rgba(10,8,8,0.02) 38%, rgba(12,8,8,0.68) 66%, rgba(10,6,6,0.94) 100%)",
                                    }}
                                />

                                {/* Top-Left Number Pill */}
                                <div className="pointer-events-none absolute left-3.5 top-3.5 rounded-full border border-white/25 bg-black/45 px-2.5 py-0.5 text-[11px] font-semibold tracking-wider text-white/90 backdrop-blur-md">
                                    {item.num}
                                </div>

                                {/* Bottom Card Details */}
                                <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col p-4 text-left text-white">
                                    <span className="pointer-events-none text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#e8b86d]">
                                        {item.category}
                                    </span>
                                    <h3 className="pointer-events-none mt-0.5 font-[sans-serif] text-[18px] font-semibold leading-tight tracking-tight text-white">
                                        {item.name}
                                    </h3>
                                    <p className="pointer-events-none mt-1 line-clamp-2 text-[11px] leading-snug text-white/75">
                                        {item.description}
                                    </p>

                                    {/* Price + Add to Cart + Show Details Row */}
                                    <div className="relative z-20 mt-3 flex items-center justify-between gap-2">
                                        <span className="pointer-events-none text-[14px] font-semibold tracking-tight text-white">
                                            {formatINR(item.price)}
                                        </span>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onPointerDown={(e) => e.stopPropagation()}
                                                onClick={(e) => toggleBagItem(item.id, e)}
                                                className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1.5 text-[9.5px] font-bold uppercase tracking-wider transition ${inBag
                                                    ? "bg-[#a81c36] text-white shadow-sm"
                                                    : "bg-white text-[#1a1412] hover:bg-[#f3e9df]"
                                                    }`}
                                            >
                                                {inBag ? (
                                                    <>
                                                        <span>Added</span>
                                                        <Check className="h-3 w-3" />
                                                    </>
                                                ) : (
                                                    <>
                                                        <span>Add to Cart</span>
                                                        <Plus className="h-3 w-3" />
                                                    </>
                                                )}
                                            </button>

                                            <button
                                                type="button"
                                                onPointerDown={(e) => e.stopPropagation()}
                                                onClick={(e) => openDetails(item, e)}
                                                aria-label={`Show details for ${item.name}`}
                                                title="Show details"
                                                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white/90 backdrop-blur-sm transition hover:bg-white hover:text-[#1a1412]"
                                            >
                                                <Info className="h-3 w-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 2. Curved Marquee Ribbon (Independent Component) */}
            <CurvedMarqueeRibbon />

            {/* Bottom Action Pills */}
            <div className="relative z-20 -mt-10 flex flex-wrap items-center justify-center gap-3 px-4 sm:-mt-16 md:-mt-24">
                <button
                    type="button"
                    onClick={() => (onOpenCart ? onOpenCart() : setCartOpen(true))}
                    className="inline-flex items-center gap-2.5 rounded-full bg-[#a81c36] px-5 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_10px_24px_rgba(168,28,54,0.28)] transition hover:bg-[#8f162d]"
                >
                    <span>View cart · {totalBagCount}</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">
                        {totalBagCount}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={scrollToRack}
                    className="inline-flex items-center gap-2.5 rounded-full border border-[#1f1a17]/10 bg-white px-5 py-2.5 text-xs font-semibold tracking-wide text-[#1f1a17] shadow-sm transition hover:border-[#8f1d41]/30 hover:bg-[#faf4ec]"
                >
                    <span>Shop the Rack</span>
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#a81c36] text-white">
                        <ArrowRight className="h-3 w-3" />
                    </span>
                </button>
            </div>

            {/* View Card Modal (Separate Component) */}
            <WornInLightViewCard
                item={inspectItem}
                inBag={inspectItem ? Boolean(bagItems[inspectItem.id]) : false}
                onToggleBag={toggleBagItem}
                onClose={() => setInspectItem(null)}
            />

            {/* Cart Summary Modal (Shared Component) */}
            {!onOpenCart && (
                <CartModal
                    isOpen={cartOpen}
                    onClose={() => setCartOpen(false)}
                    bagItems={bagItems}
                    onRemoveItem={(key) => toggleBagItem(key)}
                />
            )}
        </section>
    );
}

export default WornInLight;
