import gsap from "gsap";

const STRIDE_STEPS = [
  { y: -6, duration: 0.23 },
  { y: 4, duration: 0.23 },
  { y: -6, duration: 0.23 },
  { y: 4, duration: 0.23 },
  { y: -4, duration: 0.24 },
  { y: 0, duration: 0.24 },
];

const STORY_TEXT_TIMINGS = [
  { start: 1.8, hold: 0.4, stayVisible: false },
  { start: 2.6, hold: 0.4, stayVisible: false },
  { start: 3.4, hold: 0.4, stayVisible: false },
  { start: 4.2, hold: 1.4, stayVisible: true },
];

/**
 * Builds the scroll-driven GSAP timeline for the Home curtain, hero zoom,
 * character walk-and-sit sequence, and 4 story text overlays.
 */
export function buildHomeTimeline(refs, onNavbarHiddenChange) {
  const {
    sectionRef,
    curtainRef,
    heroImageRef,
    heroContentRef,
    heroOverlayRef,
    heroScrollIndicatorRef,
    ladyGoldWalkRef,
    ladyMaroonWalkRef,
    ladyGoldSeatedRef,
    ladyMaroonSeatedRef,
    scrollTextRefs,
  } = refs;

  let navbarHidden = false;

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
    },
  });

  // Phase 1: Curtain slides away on scroll
  tl.fromTo(
    curtainRef.current,
    { y: "-50vh" },
    { y: "100vh", duration: 1.5, ease: "none" },
    0
  );

  // Phase 2: Hero zoom, initial copy fade-out, and scroll indicator exit
  tl.to(
    heroImageRef.current,
    { scale: 6, yPercent: -25, xPercent: -3, duration: 2, ease: "none" },
    1.5
  )
    .to(
      heroContentRef.current,
      { y: 10, opacity: 0, duration: 0.75, ease: "none" },
      1.5
    )
    .to(heroOverlayRef.current, { duration: 2, ease: "none" }, 1.5)
    .to(
      heroScrollIndicatorRef.current,
      { opacity: 0, y: 20, duration: 0.6, ease: "none" },
      1.5
    );

  // Phase 3: Two ladies walk toward the center chairs and sit down
  tl.set(
    ladyGoldWalkRef.current,
    { xPercent: -50, x: "-38vw", y: 12, scale: 0.9, opacity: 0 },
    0
  )
    .set(
      ladyMaroonWalkRef.current,
      { xPercent: -50, x: "38vw", y: 12, scale: 0.9, opacity: 0 },
      0
    )
    .set(
      ladyGoldSeatedRef.current,
      { xPercent: -50, x: "-7.5vw", y: -14, scale: 0.96, opacity: 0 },
      0
    )
    .set(
      ladyMaroonSeatedRef.current,
      { xPercent: -50, x: "7.5vw", y: -14, scale: 0.96, opacity: 0 },
      0
    );

  tl.to(
    [ladyGoldWalkRef.current, ladyMaroonWalkRef.current],
    { opacity: 1, duration: 0.3, ease: "none" },
    2.8
  )
    .to(
      ladyGoldWalkRef.current,
      { x: "-7.5vw", scale: 1, duration: 1.4, ease: "none" },
      2.8
    )
    .to(
      ladyMaroonWalkRef.current,
      { x: "7.5vw", scale: 1, duration: 1.4, ease: "none" },
      2.8
    );

  let bobTime = 2.8;
  STRIDE_STEPS.forEach((step) => {
    tl.to(
      [ladyGoldWalkRef.current, ladyMaroonWalkRef.current],
      { y: step.y, duration: step.duration, ease: "none" },
      bobTime
    );
    bobTime += step.duration;
  });

  tl.to(
    [ladyGoldWalkRef.current, ladyMaroonWalkRef.current],
    { opacity: 0, y: 16, duration: 0.45, ease: "none" },
    4.2
  ).to(
    [ladyGoldSeatedRef.current, ladyMaroonSeatedRef.current],
    { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "none" },
    4.2
  );

  // Phase 4: 4 scroll-driven hero story texts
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

  // Hold the final seated hero state so SixMoods slides up only after both ladies are seated
  tl.to({}, { duration: 1.5 }, 4.85);

  return tl;
}
