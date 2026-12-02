import { useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';
import Navbar from './Components/Navbar';
import Home from './Pages/Home';
import SixMoods from './Sections/SixMoods';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [curtainDisappeared, setCurtainDisappeared] = useState(false);
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Scroll-driven header reveal
      gsap.fromTo(
        headerRef.current,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            end: 'top 45%',
            scrub: 1,
          },
        }
      );

      // Scroll-driven staggered reveal for the 6 arched mood cards
      gsap.fromTo(
        cardsRef.current,
        { y: 65, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          stagger: 0.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'top 25%',
            scrub: 1,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="App">
      <Navbar hidden={curtainDisappeared} />
      <Home onCurtainDisappear={setCurtainDisappeared} />
      <section
        id="mood"
        ref={sectionRef}
        className="relative z-20 -mt-[100vh] w-full overflow-hidden bg-[#faf7f2] text-left text-[#1f1a17] shadow-[0_-20px_60px_rgba(0,0,0,0.35)]"
      >
        <SixMoods headerRef={headerRef} cardsRef={cardsRef} />
      </section>
    </div>
  );
}

export default App;
