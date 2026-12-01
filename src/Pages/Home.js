import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import curtainImage from "../Assets/Images/Ornate Red and Gold Silk Curtain.png";
import Hero from "../Sections/Hero";
import { buildHomeTimeline } from "../animations/homeTimeline";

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
      buildHomeTimeline(
        {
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
          src={curtainImage}
          alt="Red and gold curtain"
          className="absolute left-0 top-0 h-[150vh] w-full object-cover object-center will-change-transform"
        />
      </div>
    </section>
  );
}

export default Home;
