import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './App.css';
import Navbar from './Components/Navbar';
import CartModal from './Components/CartModal';
import LikedModal from './Components/LikedModal';
import Footer from './Components/Footer';
import Home from './Pages/Home';
import SixMoods from './Sections/SixMoods';
import TryTheLook from './Sections/TryTheLook';
import PickASilk from './Sections/PickASilk';
import Rail from './Sections/Rail';
import WornInLight from './Sections/WornInLight';
import Drape from './Sections/Drape';
import SilkInMotion from './Sections/SilkInMotion';
import BridalCollection from './Sections/BridalCollection';
import OneWeave from './Sections/OneWeave';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [heroLoading, setHeroLoading] = useState(true);
  const [curtainDisappeared, setCurtainDisappeared] = useState(false);
  const [scrollingUp, setScrollingUp] = useState(false);
  const [bagItems, setBagItems] = useState({});
  const [likedItems, setLikedItems] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [likesOpen, setLikesOpen] = useState(false);
  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardsRef = useRef([]);

  const bagCount = Object.values(bagItems).filter(Boolean).length;
  const likeCount = Object.values(likedItems).filter(Boolean).length;

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y < lastY - 4) {
        setScrollingUp(true);
      } else if (y > lastY + 4) {
        setScrollingUp(false);
      }
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <div className="App overflow-x-clip bg-black">
      <div className="max-w-[1910px] w-full mx-auto">
        <Navbar
          hidden={heroLoading || (curtainDisappeared && !scrollingUp)}
          bagCount={bagCount}
          likeCount={likeCount}
          onOpenCart={() => setCartOpen(true)}
          onOpenLikes={() => setLikesOpen(true)}
        />
        <Home
          onCurtainDisappear={setCurtainDisappeared}
          onLoadingChange={setHeroLoading}
        />
        <section
          id="mood"
          ref={sectionRef}
          className="relative z-20 -mt-[100vh] w-full overflow-hidden bg-[#faf7f2] text-left text-[#1f1a17] shadow-[0_-20px_60px_rgba(0,0,0,0.35)]"
        >
          <SixMoods headerRef={headerRef} cardsRef={cardsRef} />
          <TryTheLook bagItems={bagItems} setBagItems={setBagItems} />
          <PickASilk bagItems={bagItems} setBagItems={setBagItems} />
          <Rail
            bagItems={bagItems}
            setBagItems={setBagItems}
            likedItems={likedItems}
            setLikedItems={setLikedItems}
          />
          <WornInLight
            bagItems={bagItems}
            setBagItems={setBagItems}
            onOpenCart={() => setCartOpen(true)}
          />
          <Drape />
          <SilkInMotion
            bagItems={bagItems}
            setBagItems={setBagItems}
            likedItems={likedItems}
            setLikedItems={setLikedItems}
          />
          <BridalCollection
            bagItems={bagItems}
            setBagItems={setBagItems}
            likedItems={likedItems}
            setLikedItems={setLikedItems}
          />
          <OneWeave bagItems={bagItems} setBagItems={setBagItems} />
          <Footer />
        </section>
      </div>
      <CartModal
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        bagItems={bagItems}
        onRemoveItem={(key) =>
          setBagItems((prev) => ({
            ...prev,
            [key]: !prev[key],
          }))
        }
      />
      <LikedModal
        isOpen={likesOpen}
        onClose={() => setLikesOpen(false)}
        likedItems={likedItems}
        bagItems={bagItems}
        onRemoveItem={(key) =>
          setLikedItems((prev) => ({
            ...prev,
            [key]: !prev[key],
          }))
        }
        onToggleBag={(key) =>
          setBagItems((prev) => ({
            ...prev,
            [key]: !prev[key],
          }))
        }
      />
    </div>
  );
}

export default App;
