import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Eye, Plus, ShoppingBag, X } from "lucide-react";
import { LOOKS_DATA, formatINR } from "../data/looksData";

// Card size and spacing (px). Tweak these to change the carousel's look.
const CARD_W = 250;
const CARD_H = 390;
const GAP = 22;
const TILT = -4;          // fixed slight downward angle of the ring
const MIN_CARDS = 10;     // repeat images until the ring has at least this many cards

// Repeat the images so the ring looks round even with only a few pictures
const items = Array.from(
    { length: Math.ceil(MIN_CARDS / LOOKS_DATA.length) * LOOKS_DATA.length },
    (_, i) => ({ ...LOOKS_DATA[i % LOOKS_DATA.length], lookIdx: i % LOOKS_DATA.length })
);
const N = items.length;
const STEP = 360 / N;
const RADIUS = Math.round((CARD_W / 2 + GAP) / Math.tan(Math.PI / N));

const norm = (a) => ((a % 360) + 360) % 360;
const nearestSnap = (a) => Math.round(a / STEP) * STEP;

function TryTheLook({ bagItems: externalBagItems, setBagItems: externalSetBagItems } = {}) {
    const stageRef = useRef(null);
    const ringRef = useRef(null);
    const cardRefs = useRef([]);
    const lastFrontLookIdxRef = useRef(0);
    const inspectLookIdxRef = useRef(null);

    const [activeLookIdx, setActiveLookIdx] = useState(0);
    const [inspectLookIdx, setInspectLookIdx] = useState(null);
    const [activePieceId, setActivePieceId] = useState("saree");
    const [internalBagItems, setInternalBagItems] = useState({});
    const [fullLookAddedId, setFullLookAddedId] = useState(null);

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;

    inspectLookIdxRef.current = inspectLookIdx;

    const currentLookIdx = inspectLookIdx !== null ? inspectLookIdx : activeLookIdx;
    const currentLook = LOOKS_DATA[currentLookIdx];
    const visiblePieces = currentLook.pieces.filter((p) => Boolean(p.image));
    const totalLookPrice = visiblePieces.reduce((sum, p) => sum + p.price, 0);

    const openInspect = (lookIdx) => {
        setInspectLookIdx(lookIdx);
        const firstVisible =
            LOOKS_DATA[lookIdx].pieces.find((p) => Boolean(p.image)) ||
            LOOKS_DATA[lookIdx].pieces[0];
        if (firstVisible) {
            setActivePieceId(firstVisible.id);
        }
    };

    const closeInspect = () => {
        setInspectLookIdx(null);
    };

    const toggleBagPiece = (lookId, pieceId) => {
        const key = `${lookId}:${pieceId}`;
        setBagItems((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const handleAddFullLook = () => {
        const updates = {};
        visiblePieces.forEach((p) => {
            updates[`${currentLook.id}:${p.id}`] = true;
        });
        setBagItems((prev) => ({ ...prev, ...updates }));
        setFullLookAddedId(currentLook.id);
        setTimeout(() => {
            setFullLookAddedId((prev) => (prev === currentLook.id ? null : prev));
        }, 2000);
    };

    useEffect(() => {
        const stage = stageRef.current;
        const ring = ringRef.current;
        if (!stage || !ring) return;

        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const AUTO = reduceMotion ? 0 : -0.10;

        let rot = -lastFrontLookIdxRef.current * STEP;
        let vel = 0;
        let autoSpeed = 0;
        let hovering = false;
        let snapTo = null;
        let snapLookIdx = null;
        let downCard = null;
        let dragging = false;
        let moved = 0;
        let startX = 0;
        let startY = 0;
        let lastX = 0;
        let lastT = 0;
        let idle = 0;
        let scale = 1;
        let raf = 0;

        const fit = () => {
            scale = Math.min(1, stage.clientWidth / (CARD_W * 2.4));
        };
        fit();
        window.addEventListener("resize", fit);

        const findCardFromEvent = (e) => {
            const direct = e.target && e.target.closest && e.target.closest("[data-card]");
            if (direct) return direct;

            const { clientX, clientY } = e;
            let bestEl = null;
            let bestCardDist = Infinity;
            for (let i = 0; i < N; i++) {
                const el = cardRefs.current[i];
                if (!el) continue;
                const a = norm(i * STEP + rot);
                const d = a > 180 ? 360 - a : a;
                if (d >= 85) continue;
                const rect = el.getBoundingClientRect();
                if (
                    clientX >= rect.left &&
                    clientX <= rect.right &&
                    clientY >= rect.top &&
                    clientY <= rect.bottom
                ) {
                    if (d < bestCardDist) {
                        bestCardDist = d;
                        bestEl = el;
                    }
                }
            }
            return bestEl;
        };

        const render = () => {
            // Keep ringRef face-on in Y so Chrome 3D hit-testing never drops children at rot = ±90° mod 180°
            ring.style.transform = `scale(${scale}) translateZ(${-RADIUS}px) rotateX(${TILT}deg)`;
            let bestCard = 0;
            let bestDist = Infinity;

            for (let i = 0; i < N; i++) {
                const a = norm(i * STEP + rot);
                const d = a > 180 ? 360 - a : a;
                if (d < bestDist) {
                    bestDist = d;
                    bestCard = i;
                }
                const f = 1 - d / 180;
                const el = cardRefs.current[i];
                if (!el) continue;
                el.style.transform = `rotateY(${i * STEP + rot}deg) translateZ(${RADIUS}px)`;
                el.style.opacity = (0.4 + 0.6 * f).toFixed(3);
                el.style.filter = `brightness(${(0.6 + 0.4 * f).toFixed(3)})`;
            }

            const frontLookIdx = snapLookIdx !== null ? snapLookIdx : bestCard % LOOKS_DATA.length;
            if (frontLookIdx !== lastFrontLookIdxRef.current) {
                lastFrontLookIdxRef.current = frontLookIdx;
                setActiveLookIdx(frontLookIdx);
            }
        };

        const tick = () => {
            if (!dragging) {
                if (snapTo !== null) {
                    const diff = snapTo - rot;
                    rot += diff * 0.09;
                    autoSpeed = 0;
                    if (Math.abs(diff) < 0.05) {
                        rot = snapTo;
                        snapTo = null;
                        snapLookIdx = null;
                    }
                } else if (Math.abs(vel) > 0.02) {
                    rot += vel;
                    vel *= 0.95;
                    autoSpeed = 0;
                } else {
                    vel = 0;
                    idle++;
                    const targetAuto = idle > 60 && !hovering ? AUTO : 0;
                    autoSpeed += (targetAuto - autoSpeed) * 0.05;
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

        const onDown = (e) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            dragging = true;
            snapTo = null;
            snapLookIdx = null;
            downCard = findCardFromEvent(e);
            vel = 0;
            idle = 0;
            moved = 0;
            startX = e.clientX;
            startY = e.clientY;
            lastX = e.clientX;
            lastT = performance.now();
            try {
                stage.setPointerCapture(e.pointerId);
            } catch (_) {}
            stage.style.cursor = "grabbing";
        };

        const onMove = (e) => {
            if (!dragging) return;
            const now = performance.now();
            const dt = Math.max(now - lastT, 1);
            const dx = e.clientX - lastX;
            moved = Math.max(moved, Math.hypot(e.clientX - startX, e.clientY - startY));
            if (moved > 5) {
                const dRot = dx * 0.35;
                rot += dRot;
                vel = vel * 0.6 + ((dRot / dt) * 16) * 0.4;
            }
            lastX = e.clientX;
            lastT = now;
            idle = 0;
        };

        const onUp = (e) => {
            if (!dragging) return;
            dragging = false;
            stage.style.cursor = "grab";
            if (moved < 8) {
                const card = downCard || findCardFromEvent(e);
                if (card) {
                    const i = Number(card.getAttribute("data-card"));
                    const a = norm(i * STEP + rot);
                    const d = a > 180 ? 360 - a : a;
                    const lookIdx = i % LOOKS_DATA.length;
                    const isActiveFrontCard =
                        d < 90 && (lookIdx === lastFrontLookIdxRef.current || d < STEP * 0.5);

                    // Open Inspect Mode whenever the active front card is clicked
                    if (isActiveFrontCard) {
                        openInspect(lookIdx);
                    } else {
                        let target = -i * STEP;
                        target += Math.round((rot - target) / 360) * 360;
                        snapTo = target;
                        snapLookIdx = lookIdx;
                        lastFrontLookIdxRef.current = lookIdx;
                        setActiveLookIdx(lookIdx);
                    }
                } else {
                    snapTo = nearestSnap(rot);
                }
                vel = 0;
            } else if (Math.abs(vel) < 0.5) {
                snapTo = nearestSnap(rot);
                vel = 0;
            }
            downCard = null;
        };

        const onCancel = () => {
            if (!dragging) return;
            dragging = false;
            stage.style.cursor = "grab";
            if (Math.abs(vel) < 0.5) {
                snapTo = nearestSnap(rot);
                vel = 0;
            }
            downCard = null;
        };

        const onWheel = (e) => {
            const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
            if (delta === 0) return;
            e.preventDefault();
            snapTo = null;
            snapLookIdx = null;
            idle = 0;
            vel -= delta * 0.02;
        };

        const onKey = (e) => {
            if (inspectLookIdxRef.current !== null) return;
            if (e.key === "ArrowLeft") {
                snapTo = nearestSnap(rot) + STEP;
                vel = 0;
                idle = 0;
            }
            if (e.key === "ArrowRight") {
                snapTo = nearestSnap(rot) - STEP;
                vel = 0;
                idle = 0;
            }
        };

        const onEnter = () => { hovering = true; };
        const onLeave = () => { hovering = false; };

        stage.addEventListener("pointerenter", onEnter);
        stage.addEventListener("pointerleave", onLeave);
        stage.addEventListener("pointerdown", onDown);
        stage.addEventListener("pointermove", onMove);
        stage.addEventListener("pointerup", onUp);
        stage.addEventListener("pointercancel", onCancel);
        stage.addEventListener("wheel", onWheel, { passive: false });
        stage.addEventListener("keydown", onKey);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", fit);
            stage.removeEventListener("pointerenter", onEnter);
            stage.removeEventListener("pointerleave", onLeave);
            stage.removeEventListener("pointerdown", onDown);
            stage.removeEventListener("pointermove", onMove);
            stage.removeEventListener("pointerup", onUp);
            stage.removeEventListener("pointercancel", onCancel);
            stage.removeEventListener("wheel", onWheel);
            stage.removeEventListener("keydown", onKey);
        };
    }, [inspectLookIdx]);

    // Escape key closes inspect view
    useEffect(() => {
        if (inspectLookIdx === null) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") closeInspect();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [inspectLookIdx]);

    const addedCountInLook = visiblePieces.filter(
        (p) => bagItems[`${currentLook.id}:${p.id}`]
    ).length;

    return (
        <section id="tryTheLook" className="w-full bg-[#faf7f2] py-14 text-[#1f1a17] md:py-20">
            <div className="mx-auto max-w-7xl px-6 md:px-12">
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_360px] lg:items-start">
                    {/* Left Column: Either Carousel or Inspect Stage */}
                    <div className="min-w-0">
                        {inspectLookIdx === null ? (
                            <>
                                {/* Header Row */}
                                <div className="mb-8 flex flex-col gap-3 md:mb-10">
                                    <div className="flex items-center gap-3">
                                        <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8b1e3f] md:text-xs">
                                            STYLED HEAD TO TOE
                                        </p>
                                        <span className="h-[1px] w-8 bg-[#8b1e3f]" />
                                    </div>
                                    <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                                        Try the{" "}
                                        <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-5xl tracking-tight text-transparent">
                                            Look.
                                        </span>
                                    </h2>
                                    <p className="text-xs leading-relaxed text-neutral-600 md:text-sm">
                                        Eight looks, styled head to toe. Tap the front look to inspect every piece.
                                    </p>
                                </div>

                                {/* 3D curved infinite carousel */}
                                <div
                                    ref={stageRef}
                                    tabIndex={0}
                                    aria-label="Looks carousel. Drag left or right, or use the arrow keys."
                                    className="relative mx-auto h-[440px] w-full select-none overflow-hidden outline-none md:h-[500px]"
                                    style={{
                                        perspective: "1400px",
                                        perspectiveOrigin: "50% 50%",
                                        touchAction: "pan-y",
                                        cursor: "grab",
                                    }}
                                >
                                    <div
                                        ref={ringRef}
                                        className="absolute left-1/2 top-1/2"
                                        style={{
                                            width: CARD_W,
                                            height: CARD_H,
                                            marginLeft: -CARD_W / 2,
                                            marginTop: -CARD_H / 2,
                                            transformStyle: "preserve-3d",
                                            willChange: "transform",
                                        }}
                                    >
                                        {items.map((item, i) => {
                                            const isFront = item.lookIdx === activeLookIdx;
                                            return (
                                                <div
                                                    key={i}
                                                    data-card={i}
                                                    ref={(el) => (cardRefs.current[i] = el)}
                                                    className={`group absolute inset-0 cursor-pointer overflow-hidden rounded-2xl bg-[#f1ebe1] transition-shadow ${isFront ? "ring-2 ring-[#6b1230]/70" : ""}`}
                                                    style={{
                                                        backfaceVisibility: "hidden",
                                                        willChange: "transform",
                                                    }}
                                                >
                                                    <img
                                                        src={item.image}
                                                        alt={item.title}
                                                        draggable={false}
                                                        className="pointer-events-none h-full w-full object-contain"
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Active Look Bar below carousel */}
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6ddd0] bg-white/80 px-5 py-3.5">
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8b1e3f]">
                                            Look {currentLook.lookNumber} of {String(LOOKS_DATA.length).padStart(2, "0")}
                                        </p>
                                        <p className="font-serif text-lg font-medium text-[#1f1a17]">
                                            {currentLook.title}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => openInspect(activeLookIdx)}
                                        className="inline-flex items-center gap-2 rounded-full bg-[#6b1230] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-white transition hover:bg-[#530d24]"
                                    >
                                        <Eye className="h-3.5 w-3.5" />
                                        Inspect Pieces
                                    </button>
                                </div>
                            </>
                        ) : (
                            /* Inspect Stage */
                            <div className="rounded-3xl border border-[#e6ddd0] bg-white p-5 shadow-sm md:p-7">
                                {/* Top Bar */}
                                <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#efe8dc] pb-4">
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={closeInspect}
                                            aria-label="Back to carousel"
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d9c9] bg-[#faf7f2] text-[#1f1a17] transition hover:border-[#6b1230] hover:text-[#6b1230]"
                                        >
                                            <ArrowLeft className="h-4 w-4" />
                                        </button>
                                        <div>
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8b1e3f]">
                                                LOOK {currentLook.lookNumber}
                                            </p>
                                            <h3 className="font-serif text-2xl font-medium text-[#1f1a17] md:text-3xl">
                                                {currentLook.title}
                                            </h3>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openInspect(
                                                    (currentLookIdx - 1 + LOOKS_DATA.length) % LOOKS_DATA.length
                                                )
                                            }
                                            aria-label="Previous look"
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d9c9] text-[#1f1a17] transition hover:border-[#6b1230] hover:text-[#6b1230]"
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                openInspect((currentLookIdx + 1) % LOOKS_DATA.length)
                                            }
                                            aria-label="Next look"
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d9c9] text-[#1f1a17] transition hover:border-[#6b1230] hover:text-[#6b1230]"
                                        >
                                            <ChevronRight className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeInspect}
                                            aria-label="Close inspect view"
                                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e3d9c9] text-neutral-600 transition hover:bg-[#6b1230] hover:text-white"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Model Image + Numbered Hotspot Pins */}
                                <div className="relative flex min-h-[460px] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#f8f4ed] to-[#efe7da] p-4 md:min-h-[540px]">
                                    <div className="relative inline-block max-h-[510px]">
                                        <img
                                            src={currentLook.image}
                                            alt={currentLook.title}
                                            className="block max-h-[510px] w-auto select-none object-contain"
                                            draggable={false}
                                        />

                                        {visiblePieces.map((piece) => {
                                            const isActive = activePieceId === piece.id;
                                            const alignLeft = piece.x > 55;
                                            return (
                                                <div
                                                    key={piece.id}
                                                    style={{ left: `${piece.x}%`, top: `${piece.y}%` }}
                                                    className="absolute -translate-x-1/2 -translate-y-1/2"
                                                >
                                                    {/* Pulse ring on active pin */}
                                                    {isActive && (
                                                        <span className="pointer-events-none absolute inset-0 -m-1.5 animate-ping rounded-full bg-[#6b1230]/35" />
                                                    )}

                                                    <button
                                                        type="button"
                                                        onClick={() => setActivePieceId(piece.id)}
                                                        onMouseEnter={() => setActivePieceId(piece.id)}
                                                        aria-label={`Inspect ${piece.category}: ${piece.name}`}
                                                        className={`relative z-10 flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold shadow-md transition-all duration-200 ${isActive
                                                            ? "scale-110 border-white bg-[#6b1230] text-white ring-2 ring-[#6b1230]/30"
                                                            : "border-[#6b1230]/40 bg-white/95 text-[#1f1a17] hover:scale-110 hover:bg-[#6b1230] hover:text-white"
                                                            }`}
                                                    >
                                                        {piece.number}
                                                    </button>

                                                    {/* Floating Callout Pill */}
                                                    {isActive && (
                                                        <div
                                                            className={`pointer-events-none absolute top-1/2 z-20 -translate-y-1/2 whitespace-nowrap rounded-xl border border-[#e6ddd0] bg-white/95 px-3 py-1.5 shadow-lg backdrop-blur-sm ${alignLeft ? "right-9" : "left-9"
                                                                }`}
                                                        >
                                                            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8b1e3f]">
                                                                {piece.category}
                                                            </p>
                                                            <p className="text-xs font-medium text-[#1f1a17]">
                                                                {piece.name}
                                                            </p>
                                                            <p className="text-[11px] font-semibold text-[#6b1230]">
                                                                {formatINR(piece.price)}
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <p className="pointer-events-none absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                                        Tap any numbered pin to inspect piece
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Pieces Breakdown Sidebar */}
                    <aside className="flex flex-col overflow-hidden rounded-3xl border border-[#e6ddd0] bg-white shadow-sm">
                        <div className="border-b border-[#efe8dc] px-5 py-4">
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8b1e3f]">
                                        LOOK {currentLook.lookNumber} • STYLED PIECES
                                    </p>
                                    <h3 className="font-serif text-xl font-medium text-[#1f1a17]">
                                        {currentLook.title}
                                    </h3>
                                </div>
                                <span className="rounded-full bg-[#faf7f2] px-2.5 py-1 text-[11px] font-medium text-neutral-600 ring-1 ring-[#e6ddd0]">
                                    {visiblePieces.length} pieces
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-neutral-500">{currentLook.subtitle}</p>
                        </div>

                        {/* Pieces List */}
                        <div className="divide-y divide-[#f2ece1]">
                            {visiblePieces.map((piece) => {
                                const isActive = activePieceId === piece.id;
                                const isInBag = Boolean(bagItems[`${currentLook.id}:${piece.id}`]);

                                return (
                                    <div
                                        key={piece.id}
                                        onClick={() => {
                                            setActivePieceId(piece.id);
                                            if (inspectLookIdx === null) {
                                                openInspect(currentLookIdx);
                                            }
                                        }}
                                        onMouseEnter={() => setActivePieceId(piece.id)}
                                        className={`flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors ${isActive
                                            ? "bg-[#6b1230]/[0.05]"
                                            : "hover:bg-[#faf7f2]"
                                            }`}
                                    >
                                        {/* Rail Product Image or Accessory Illustration */}
                                        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#e6ddd0] bg-[#faf7f2]">
                                            <img
                                                src={piece.image}
                                                alt={piece.name}
                                                className="h-full w-full object-contain p-1"
                                            />
                                            <span
                                                className={`absolute left-1 top-1 flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold shadow ${isActive
                                                    ? "bg-[#6b1230] text-white"
                                                    : "bg-white/90 text-[#1f1a17]"
                                                    }`}
                                            >
                                                {piece.number}
                                            </span>
                                        </div>

                                        {/* Piece Info */}
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5">
                                                <span
                                                    className="inline-block h-2 w-2 rounded-full border border-black/10"
                                                    style={{ backgroundColor: piece.swatch }}
                                                />
                                                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8b1e3f]">
                                                    {piece.category}
                                                </span>
                                            </div>
                                            <p className="truncate text-xs font-semibold text-[#1f1a17]">
                                                {piece.name}
                                            </p>
                                            <p className="truncate text-[11px] text-neutral-500">
                                                {piece.detail}
                                            </p>
                                        </div>

                                        {/* Price + Quick Add */}
                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <span className="text-xs font-semibold text-[#1f1a17]">
                                                {formatINR(piece.price)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleBagPiece(currentLook.id, piece.id);
                                                }}
                                                aria-label={
                                                    isInBag
                                                        ? `Remove ${piece.name} from bag`
                                                        : `Add ${piece.name} to bag`
                                                }
                                                className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs transition ${isInBag
                                                    ? "border-[#6b1230] bg-[#6b1230] text-white"
                                                    : "border-[#dcd1c0] bg-white text-[#1f1a17] hover:border-[#6b1230] hover:text-[#6b1230]"
                                                    }`}
                                            >
                                                {isInBag ? (
                                                    <Check className="h-3 w-3" />
                                                ) : (
                                                    <Plus className="h-3 w-3" />
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Footer: Total & Add Full Look */}
                        <div className="border-t border-[#efe8dc] bg-[#faf7f2] p-5">
                            <div className="mb-3 flex items-center justify-between">
                                <span className="text-xs font-medium uppercase tracking-[0.16em] text-neutral-600">
                                    Full Look Total
                                </span>
                                <span className="text-base font-semibold text-[#1f1a17]">
                                    {formatINR(totalLookPrice)}
                                </span>
                            </div>

                            <button
                                type="button"
                                onClick={handleAddFullLook}
                                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#6b1230] px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white shadow-md transition hover:bg-[#530d24]"
                            >
                                {fullLookAddedId === currentLook.id ? (
                                    <>
                                        <Check className="h-4 w-4" />
                                        Added Full Look to Bag
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag className="h-4 w-4" />
                                        Add Full Look to Bag
                                        {addedCountInLook > 0 && (
                                            <span className="ml-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px]">
                                                {addedCountInLook}/{visiblePieces.length}
                                            </span>
                                        )}
                                    </>
                                )}
                            </button>
                        </div>
                    </aside>
                </div>
            </div>
        </section>
    );
}

export default TryTheLook;
