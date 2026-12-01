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
    const onCurtainDisappearRef = useRef(onCurtainDisappear);

    onCurtainDisappearRef.current = onCurtainDisappear;

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            let navbarHidden = false;

            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: sectionRef.current,
                    start: "top top",
                    end: "+=350%",
                    scrub: 1,
                    pin: true,
                    anticipatePin: 1,
                    onUpdate: (self) => {
                        const shouldHideNavbar = self.progress >= 0.45;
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