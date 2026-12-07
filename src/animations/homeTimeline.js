import gsap from "gsap";

const STORY_TEXT_TIMINGS = [
  { start: 1.8, hold: 0.4, stayVisible: false },
  { start: 2.6, hold: 0.4, stayVisible: false },
  { start: 3.4, hold: 0.4, stayVisible: false },
  { start: 4.2, hold: 1.4, stayVisible: true },
];

/**
 * Builds the scroll-driven GSAP timeline for the Home curtain, hero video
 * frame scrubbing, initial copy fade-out, and 4 story text overlays.
 */
export function buildHomeTimeline(refs, onNavbarHiddenChange) {
  const {
    sectionRef,
    curtainRef,
    videoScrubRef,
    heroContentRef,
    heroOverlayRef,
    scrollTextRefs,
  } = refs;

  let navbarHidden = false;
  const videoState = { progress: 0 };

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sectionRef.current,
      start: "top top",
      end: "+=620%",
      scrub: 1,
      pin: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const shouldHideNavbar = self.progress >= 0.25;
        if (shouldHideNavbar !== navbarHidden) {
          navbarHidden = shouldHideNavbar;
          onNavbarHiddenChange?.(shouldHideNavbar);
        }
      },
      onRefresh: () => {
        videoScrubRef.current?.(videoState.progress);
      },
    },
  });

  // Phase 1: Curtain slides away on scroll
  tl.fromTo(
    curtainRef.current,
    { y: "-50vh" },
    { y: "100vh", duration: 1.5, ease: "none" },
    0
  );

  // Phase 2: Scrub Hero-video frames forward/backward on scroll & fade out initial hero copy
  tl.to(
    videoState,
    {
      progress: 1,
      duration: 3.35,
      ease: "none",
      onUpdate: () => {
        videoScrubRef.current?.(videoState.progress);
      },
    },
    1.5
  )
    .to(
      heroContentRef.current,
      { y: 10, opacity: 0, duration: 0.75, ease: "none" },
      1.5
    )
    .to(heroOverlayRef.current, { duration: 2, ease: "none" }, 1.5);

  // Phase 3: 4 scroll-driven hero story texts
  STORY_TEXT_TIMINGS.forEach((timing, idx) => {
    const el = scrollTextRefs.current[idx];
    if (!el) return;

    tl.set(el, { opacity: 0, y: 24 }, 0);
    tl.to(el, { opacity: 1, y: 0, duration: 0.25, ease: "none" }, timing.start);

    if (!timing.stayVisible) {
      tl.to(
        el,
        { opacity: 0, y: -16, duration: 0.2, ease: "none" },
        timing.start + 0.25 + timing.hold
      );
    }
  });

  // Hold the final video frame so the next section (#mood) slides up only after all frames complete
  tl.to({}, { duration: 1.5 }, 4.85);

  return tl;
}
