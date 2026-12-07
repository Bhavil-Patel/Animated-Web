import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import curtainImage from "../Assets/Images/Curtain.png";
import NoolamLogo from "../Components/NoolamLogo";
import Hero from "../Sections/Hero";
import { buildHomeTimeline } from "../animations/homeTimeline";

gsap.registerPlugin(ScrollTrigger);

function Home({ onCurtainDisappear, onLoadingChange }) {
  const sectionRef = useRef(null);
  const curtainRef = useRef(null);
  const videoScrubRef = useRef(null);
  const heroContentRef = useRef(null);
  const heroOverlayRef = useRef(null);
  const scrollTextRefs = useRef([]);
  const onCurtainDisappearRef = useRef(onCurtainDisappear);
  const onLoadingChangeRef = useRef(onLoadingChange);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  onCurtainDisappearRef.current = onCurtainDisappear;
  onLoadingChangeRef.current = onLoadingChange;

  useEffect(() => {
    onLoadingChangeRef.current?.(!isVideoReady);
  }, [isVideoReady]);

  useEffect(() => {
    if (!isVideoReady) {
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      const preventScroll = (e) => {
        e.preventDefault();
      };

      const preventScrollKeys = (e) => {
        const scrollKeys = [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ];
        if (scrollKeys.includes(e.key)) {
          e.preventDefault();
        }
      };

      window.addEventListener("wheel", preventScroll, { passive: false });
      window.addEventListener("touchmove", preventScroll, { passive: false });
      window.addEventListener("keydown", preventScrollKeys, { passive: false });

      return () => {
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
        window.removeEventListener("wheel", preventScroll);
        window.removeEventListener("touchmove", preventScroll);
        window.removeEventListener("keydown", preventScrollKeys);
      };
    }

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    const timer = setTimeout(() => {
      setShowLoader(false);
    }, 650);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timer);
    };
  }, [isVideoReady]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      buildHomeTimeline(
        {
          sectionRef,
          curtainRef,
          videoScrubRef,
          heroContentRef,
          heroOverlayRef,
          scrollTextRefs,
        },
        (hidden) => onCurtainDisappearRef.current?.(hidden)
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-white"
    >
      <div className="absolute inset-0 z-0 flex items-center justify-center">
        <Hero
          videoScrubRef={videoScrubRef}
          contentRef={heroContentRef}
          overlayRef={heroOverlayRef}
          scrollTextRefs={scrollTextRefs}
          onLoadProgress={setLoadProgress}
          onVideoReady={() => setIsVideoReady(true)}
        />
      </div>

      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        <img
          ref={curtainRef}
          src={curtainImage}
          alt="Red and gold curtain"
          className="absolute left-0 top-0 h-[150vh] w-full object-cover object-center will-change-transform"
        />
      </div>

      {showLoader && (
        <div
          aria-live="polite"
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0b0908] text-white transition-opacity duration-700 ${
            isVideoReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div className="relative flex flex-col items-center gap-6 px-6 text-center">
            {/* Animated gold zari ring */}
            <div className="relative flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-amber-200/15" />
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-amber-300 border-r-amber-500/70" />
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-300 shadow-[0_0_14px_rgba(252,211,77,0.8)]" />
            </div>

            <NoolamLogo />

            <div className="flex flex-col items-center gap-2.5">
              <div className="h-[2px] w-56 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-200 to-amber-400 transition-[width] duration-200 ease-out"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-amber-200/80">
                Weaving the Experience · {loadProgress}%
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default Home;
