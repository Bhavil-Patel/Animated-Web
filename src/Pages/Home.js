import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import image from "../Assets/Images/Ornate Red and Gold Silk Curtain.png";
import Hero from "../Sections/Hero";

gsap.registerPlugin(ScrollTrigger);

function Home({ onCurtainDisappear }) {
    const sectionRef = useRef(null);
    const curtainRef = useRef(null);
    const heroImageRef = useRef(null);
    const heroContentRef = useRef(null);
    const heroOverlayRef = useRef(null);
    const heroScrollIndicatorRef = useRef(null);
    const ladyGoldWalkRef = useRef(null);
    const ladyMaroonWalkRef = useRef(null);
    const ladyGoldSeatedRef = useRef(null);
    const ladyMaroonSeatedRef = useRef(null);
    const scrollTextRefs = useRef([]);
    const onCurtainDisappearRef = useRef(onCurtainDisappear);

    onCurtainDisappearRef.current = onCurtainDisappear;

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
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
                            onCurtainDisappearRef.current?.(shouldHideNavbar);
                        }
                    },
                },
            });

            tl.fromTo(
                curtainRef.current,
                { y: "-50vh" },
                { y: "100vh", duration: 1.5, ease: "none" },
                0
            );

            // Phase 2: Hero zoom, text fade-out, and overlay darken strictly on scroll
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
                .to(
                    heroOverlayRef.current,
                    { duration: 2, ease: "none" },
                    1.5
                )
                .to(
                    heroScrollIndicatorRef.current,
                    { opacity: 0, y: 20, duration: 0.6, ease: "none" },
                    1.5
                );

            // Phase 3: Two ladies walk in from the sides toward the center chairs, then sit down (strictly on scroll)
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

            // Fade in as they enter the frame near the end of the zoom
            tl.to(
                [ladyGoldWalkRef.current, ladyMaroonWalkRef.current],
                { opacity: 1, duration: 0.3, ease: "none" },
                2.8
            );

            // Walk horizontally toward the two center chairs
            tl.to(
                ladyGoldWalkRef.current,
                { x: "-7.5vw", scale: 1, duration: 1.4, ease: "none" },
                2.8
            ).to(
                ladyMaroonWalkRef.current,
                { x: "7.5vw", scale: 1, duration: 1.4, ease: "none" },
                2.8
            );

            // Scroll-driven walking stride bob across the walk
            const strideSteps = [
                { y: -6, duration: 0.23 },
                { y: 4, duration: 0.23 },
                { y: -6, duration: 0.23 },
                { y: 4, duration: 0.23 },
                { y: -4, duration: 0.24 },
                { y: 0, duration: 0.24 },
            ];
            let bobTime = 2.8;
            strideSteps.forEach((step) => {
                tl.to(
                    [ladyGoldWalkRef.current, ladyMaroonWalkRef.current],
                    { y: step.y, duration: step.duration, ease: "none" },
                    bobTime
                );
                bobTime += step.duration;
            });

            // Sit down onto the two chairs: crossfade walking -> seated and settle downward
            tl.to(
                [ladyGoldWalkRef.current, ladyMaroonWalkRef.current],
                { opacity: 0, y: 16, duration: 0.45, ease: "none" },
                4.2
            ).to(
                [ladyGoldSeatedRef.current, ladyMaroonSeatedRef.current],
                { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "none" },
                4.2
            );

            // Phase 4: 4 scroll-driven hero story texts (strictly on scroll)
            const textTimings = [
                { start: 1.8, hold: 0.4, end: 2.6, stayVisible: false },
                { start: 2.6, hold: 0.4, end: 3.4, stayVisible: false },
                { start: 3.4, hold: 0.4, end: 4.2, stayVisible: false },
                { start: 4.2, hold: 1.4, end: 5.8, stayVisible: true },
            ];

            textTimings.forEach((timing, idx) => {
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

            // Hold the final seated hero state so SixMoods only slides up after both ladies are seated
            tl.to({}, { duration: 1.5 }, 4.85);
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
                    imageRef={heroImageRef}
                    contentRef={heroContentRef}
                    overlayRef={heroOverlayRef}
                    scrollIndicatorRef={heroScrollIndicatorRef}
                    ladyGoldWalkRef={ladyGoldWalkRef}
                    ladyMaroonWalkRef={ladyMaroonWalkRef}
                    ladyGoldSeatedRef={ladyGoldSeatedRef}
                    ladyMaroonSeatedRef={ladyMaroonSeatedRef}
                    scrollTextRefs={scrollTextRefs}
                />
            </div>

            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                <img
                    ref={curtainRef}
                    src={image}
                    alt="Red and gold curtain"
                    className="absolute left-0 top-0 h-[150vh] w-full object-cover object-center will-change-transform"
                />
            </div>
        </section>
    );
}

export default Home;