import React from "react";
import heroImage from "../Assets/Images/Hero-Bg.png";
import ladyGoldWalk from "../Assets/Images/Lady-Gold-Walk.jpg";
import ladyMaroonWalk from "../Assets/Images/Lady-Maroon-Walk.jpg";
import ladyGoldSeated from "../Assets/Images/Lady-Gold-Seated.jpg";
import ladyMaroonSeated from "../Assets/Images/Lady-Maroon-Seated.jpg";
import ChromaKeyImage from "../Component/ChromaKeyImage";

function Hero({
  imageRef,
  contentRef,
  overlayRef,
  scrollIndicatorRef,
  ladyGoldWalkRef,
  ladyMaroonWalkRef,
  ladyGoldSeatedRef,
  ladyMaroonSeatedRef,
}) {
  return (
    <section className="relative h-screen w-full overflow-hidden bg-black text-left">
      {/* Background image */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          ref={imageRef}
          src={heroImage}
          alt="Hero background"
          className="h-full w-full scale-110 object-cover will-change-transform"
        />
      </div>

      {/* Overlay */}
      <div
        ref={overlayRef}
        className="hero-overlay absolute inset-0 z-[2] bg-black opacity-30"
      />

      {/* Two ladies walking & sitting on the center chairs (scroll-driven) */}
      <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
        {/* Left lady (Gold Kanjivaram saree) - walking */}
        <ChromaKeyImage
          ref={ladyGoldWalkRef}
          src={ladyGoldWalk}
          alt="Woman in gold Kanjivaram silk saree walking"
          className="absolute bottom-[6vh] left-1/2 h-[52vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[62vh]"
        />

        {/* Right lady (Maroon Kanjivaram saree) - walking */}
        <ChromaKeyImage
          ref={ladyMaroonWalkRef}
          src={ladyMaroonWalk}
          alt="Woman in maroon Kanjivaram silk saree walking"
          className="absolute bottom-[6vh] left-1/2 h-[52vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[62vh]"
        />

        {/* Left lady (Gold Kanjivaram saree) - seated on left chair */}
        <ChromaKeyImage
          ref={ladyGoldSeatedRef}
          src={ladyGoldSeated}
          alt="Woman in gold Kanjivaram silk saree seated"
          className="absolute bottom-[6vh] left-[52.5%] h-[50vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[58vh]"
        />

        {/* Right lady (Maroon Kanjivaram saree) - seated on right chair */}
        <ChromaKeyImage
          ref={ladyMaroonSeatedRef}
          src={ladyMaroonSeated}
          alt="Woman in maroon Kanjivaram silk saree seated"
          className="absolute bottom-[6vh] left-[51%] h-[50vh] w-auto -translate-x-1/2 opacity-0 will-change-transform md:h-[58vh]"
        />
      </div>

      {/* Hero content */}
      <div
        ref={contentRef}
        className="absolute inset-0 z-10 flex flex-col justify-end px-6 pb-16 md:px-16 md:pb-24 lg:px-24"
      >
        <div className="max-w-5xl">
          <p className="mb-5 text-xs uppercase tracking-[0.4em] text-white/70 md:text-sm">
            Heritage · Craft · Elegance
          </p>

          <h1 className="text-5xl font-light leading-[0.95] tracking-tight text-white md:text-7xl lg:text-9xl">
            Woven
            <br />
            for the Divine.
          </h1>

          <p className="mt-8 max-w-md text-sm leading-7 text-white/80 md:text-base">
            A timeless expression of craftsmanship, tradition and elegance.
          </p>
        </div>
      </div>

      {/* Scroll indicator */}
      <div
        ref={scrollIndicatorRef}
        className="absolute bottom-8 right-8 z-20 flex items-center gap-3 text-white md:right-16"
      >
        <span className="text-[10px] uppercase tracking-[0.3em]">
          Scroll to explore
        </span>
        <div className="h-10 w-[1px] bg-white/50" />
      </div>
    </section>
  );
}

export default Hero;