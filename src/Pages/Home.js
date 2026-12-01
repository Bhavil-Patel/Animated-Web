import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import image from "../Assets/Images/Ornate Red and Gold Silk Curtain.png";

gsap.registerPlugin(ScrollTrigger);

function Home({ onCurtainDisappear }) {
    const sectionRef = useRef(null);
    const curtainRef = useRef(null);

    useEffect(() => {
        const ctx = gsap.context(() => {
            let disappeared = false;

            const tween = gsap.fromTo(
                curtainRef.current,
                {
                    y: "-50vh",
                },
                {
                    y: "100vh",
                    ease: "none",
                    onComplete: () => {
                        if (!disappeared) {
                            disappeared = true;
                            onCurtainDisappear?.(true);
                        }
                    },
                    onUpdate: () => {
                        if (disappeared && tween.progress() < 1) {
                            disappeared = false;
                            onCurtainDisappear?.(false);
                        }
                    },
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top top",
                        end: "+=100%",
                        scrub: 1,
                        pin: true,
                        anticipatePin: 1,
                    },
                }
            );
        }, sectionRef);

        return () => ctx.revert();
    }, [onCurtainDisappear]);

    return (
        <section
            ref={sectionRef}
            className="relative h-screen w-full overflow-hidden bg-white"
        >
            <div className="absolute inset-0 z-0 flex items-center justify-center">
                <h1 className="text-5xl font-bold text-black">
                    Welcome to Our Website
                </h1>
            </div>

            <div className="absolute inset-0 z-10 overflow-hidden">
                <img
                    ref={curtainRef}
                    src={image}
                    alt="Red and gold curtain"
                    className="absolute left-0 top-0 w-full h-[150vh] object-cover object-center"
                />
            </div>
        </section>
    );
}

export default Home;