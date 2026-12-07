import React, { useEffect, useRef } from "react";
import { ChevronRight } from "lucide-react";
import heroVideo from "../Assets/Images/Hero/Hero-video.mp4";

const TOTAL_FRAMES = 75;
const DECODER_WORKERS = 4;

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

function drawCoverFrame(canvas, frame) {
    if (!canvas || !frame) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const srcW = frame.width || frame.videoWidth;
    const srcH = frame.height || frame.videoHeight;
    if (!srcW || !srcH || !canvas.width || !canvas.height) return;

    const scale = Math.max(canvas.width / srcW, canvas.height / srcH);
    const drawW = srcW * scale;
    const drawH = srcH * scale;
    const dx = (canvas.width - drawW) / 2;
    const dy = (canvas.height - drawH) / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(frame, dx, dy, drawW, drawH);
}

async function captureVideoFrame(video) {
    if (typeof createImageBitmap === "function") {
        const targetWidth = Math.min(video.videoWidth || 1280, 1280);
        if (video.videoWidth > targetWidth) {
            try {
                const targetHeight = Math.round((video.videoHeight / video.videoWidth) * targetWidth);
                return await createImageBitmap(video, {
                    resizeWidth: targetWidth,
                    resizeHeight: targetHeight,
                    resizeQuality: "medium",
                });
            } catch {
                // Fallback to full-size bitmap if resize options are unsupported
            }
        }
        return createImageBitmap(video);
    }
    const offscreen = document.createElement("canvas");
    offscreen.width = video.videoWidth;
    offscreen.height = video.videoHeight;
    const offCtx = offscreen.getContext("2d");
    if (offCtx) {
        offCtx.drawImage(video, 0, 0);
    }
    return offscreen;
}

function seekVideoTo(video, time) {
    return new Promise((resolve) => {
        if (Math.abs(video.currentTime - time) < 0.005) {
            resolve();
            return;
        }
        const onSeeked = () => {
            video.removeEventListener("seeked", onSeeked);
            resolve();
        };
        video.addEventListener("seeked", onSeeked);
        video.currentTime = time;
    });
}

function Hero({
    videoScrubRef,
    contentRef,
    overlayRef,
    scrollTextRefs,
    onLoadProgress,
    onVideoReady,
}) {
    const canvasRef = useRef(null);
    const framesRef = useRef([]);
    const progressRef = useRef(0);
    const onLoadProgressRef = useRef(onLoadProgress);
    const onVideoReadyRef = useRef(onVideoReady);

    onLoadProgressRef.current = onLoadProgress;
    onVideoReadyRef.current = onVideoReady;

    useEffect(() => {
        let cancelled = false;
        let objectUrl = null;
        const canvas = canvasRef.current;
        if (!canvas) return undefined;

        const workers = [];

        const renderProgress = (progress) => {
            const clamped = Math.max(0, Math.min(1, progress));
            progressRef.current = clamped;
            const frames = framesRef.current;
            if (!frames.length) return;

            const targetIndex = Math.round(clamped * (TOTAL_FRAMES - 1));
            let frame = frames[targetIndex];
            if (!frame) {
                for (let i = targetIndex; i >= 0; i -= 1) {
                    if (frames[i]) {
                        frame = frames[i];
                        break;
                    }
                }
            }
            if (frame) {
                drawCoverFrame(canvas, frame);
            }
        };

        if (videoScrubRef) {
            videoScrubRef.current = renderProgress;
        }

        const updateCanvasSize = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const nextW = Math.max(1, Math.round(rect.width * dpr));
            const nextH = Math.max(1, Math.round(rect.height * dpr));
            if (canvas.width !== nextW || canvas.height !== nextH) {
                canvas.width = nextW;
                canvas.height = nextH;
            }
            renderProgress(progressRef.current);
        };

        updateCanvasSize();
        window.addEventListener("resize", updateCanvasSize);

        const finishReady = () => {
            if (cancelled) return;
            onLoadProgressRef.current?.(100);
            onVideoReadyRef.current?.();
        };

        const createReadyVideo = (src) =>
            new Promise((resolve, reject) => {
                const v = document.createElement("video");
                v.muted = true;
                v.playsInline = true;
                v.preload = "auto";
                workers.push(v);

                const onLoaded = () => {
                    v.removeEventListener("error", onError);
                    resolve(v);
                };
                const onError = () => {
                    v.removeEventListener("loadeddata", onLoaded);
                    reject(new Error("Video load failed"));
                };

                v.addEventListener("loadeddata", onLoaded, { once: true });
                v.addEventListener("error", onError, { once: true });
                v.src = src;
                v.load();
            });

        const extractFramesParallel = async (src) => {
            let primaryVideo;
            try {
                primaryVideo = await createReadyVideo(src);
            } catch {
                finishReady();
                return;
            }
            if (cancelled) return;

            const duration = primaryVideo.duration;
            if (!duration || !Number.isFinite(duration)) {
                finishReady();
                return;
            }

            drawCoverFrame(canvas, primaryVideo);
            framesRef.current = new Array(TOTAL_FRAMES);

            const extraVideos = await Promise.all(
                Array.from({ length: DECODER_WORKERS - 1 }, () =>
                    createReadyVideo(src).catch(() => null)
                )
            );
            if (cancelled) return;

            const pool = [primaryVideo, ...extraVideos.filter(Boolean)];
            let nextIndex = 0;
            let completed = 0;
            const maxTime = Math.max(0, duration - 0.02);

            const runWorker = async (workerVideo) => {
                while (!cancelled) {
                    const idx = nextIndex;
                    nextIndex += 1;
                    if (idx >= TOTAL_FRAMES) return;

                    const targetTime = (idx / (TOTAL_FRAMES - 1)) * maxTime;
                    await seekVideoTo(workerVideo, targetTime);
                    if (cancelled) return;

                    const bitmap = await captureVideoFrame(workerVideo);
                    if (cancelled) {
                        bitmap?.close?.();
                        return;
                    }
                    framesRef.current[idx] = bitmap;
                    completed += 1;

                    if (idx === 0 || Math.round(progressRef.current * (TOTAL_FRAMES - 1)) === idx) {
                        renderProgress(progressRef.current);
                    }

                    const framePct = Math.round(35 + (completed / TOTAL_FRAMES) * 65);
                    onLoadProgressRef.current?.(Math.min(99, framePct));
                }
            };

            await Promise.all(pool.map((v) => runWorker(v)));
            if (cancelled) return;

            renderProgress(progressRef.current);
            finishReady();
        };

        const loadFullVideo = async () => {
            try {
                onLoadProgressRef.current?.(0);
                const response = await fetch(heroVideo);
                if (!response.ok || !response.body) {
                    throw new Error("Stream unavailable");
                }

                const contentLength = Number(response.headers.get("content-length") || 0);
                const reader = response.body.getReader();
                const chunks = [];
                let received = 0;

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;
                    if (cancelled) {
                        reader.cancel().catch(() => { });
                        return;
                    }
                    chunks.push(value);
                    received += value.length;
                    if (contentLength > 0) {
                        const downloadPct = Math.round((received / contentLength) * 35);
                        onLoadProgressRef.current?.(Math.min(35, downloadPct));
                    }
                }

                if (cancelled) return;
                const blob = new Blob(chunks, { type: "video/mp4" });
                objectUrl = URL.createObjectURL(blob);
                onLoadProgressRef.current?.(35);
                await extractFramesParallel(objectUrl);
            } catch {
                if (cancelled) return;
                onLoadProgressRef.current?.(20);
                await extractFramesParallel(heroVideo);
            }
        };

        loadFullVideo();

        return () => {
            cancelled = true;
            window.removeEventListener("resize", updateCanvasSize);
            if (videoScrubRef) {
                videoScrubRef.current = null;
            }
            framesRef.current.forEach((frame) => frame?.close?.());
            framesRef.current = [];
            workers.forEach((v) => {
                v.removeAttribute("src");
                v.load();
            });
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [videoScrubRef]);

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
            {/* Scroll-driven video frames canvas */}
            <div className="absolute inset-0 overflow-hidden">
                <canvas
                    ref={canvasRef}
                    className="block h-full w-full will-change-transform"
                />
            </div>

            {/* Overlay */}
            <div
                ref={overlayRef}
                className="hero-overlay absolute inset-0 z-[2] bg-black opacity-5"
            />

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
