import { Heart } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import NoolamLogo from "./NoolamLogo";

const LINKS = [
  { label: "Home", href: "#hero" },
  { label: "The Mood", href: "#mood" },
  { label: "Try the Look", href: "#tryTheLook" },
  { label: "Pick a Silk", href: "#pickASilk" },
  { label: "The Rail", href: "#rail" },
  { label: "Worn in Light", href: "#wornInLight" },
  { label: "Silk in Motion", href: "#silkInMotion" },
  { label: "Bridal", href: "#bridalCollection" },
  { label: "One Weave", href: "#oneWeave" },
];

const SCROLL_SECTION_IDS = [
  "hero",
  "mood",
  "tryTheLook",
  "pickASilk",
  "rail",
  "wornInLight",
  "feelTheDrape",
  "silkInMotion",
  "bridalCollection",
  "oneWeave",
  "store",
];

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7h12l1 13H5L6 7Z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

export default function DummyNavbar({ hidden = false, bagCount = 0, likeCount = 0, onOpenCart, onOpenLikes }) {
  const [active, setActive] = useState(() => window.location.hash || "#hero");
  const [open, setOpen] = useState(false);
  const manualScrollUntilRef = useRef(0);

  const handleNavClick = useCallback((e, href) => {
    e.preventDefault();
    setActive(href);
    setOpen(false);
    manualScrollUntilRef.current = Date.now() + 900;

    if (window.location.hash !== href) {
      window.history.replaceState(null, "", href);
    }

    if (href === "#hero") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const id = href.replace(/^#/, "");
    const target = document.getElementById(id);
    if (target) {
      const top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, []);

  // Keep the active link in sync with the URL hash (back/forward, manual edits)
  useEffect(() => {
    const onHash = () => setActive(window.location.hash || "#hero");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // Update active link and URL hash based on the section currently in view
  useEffect(() => {
    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      if (Date.now() < manualScrollUntilRef.current) return;

      const scrollY = window.scrollY || window.pageYOffset || 0;
      const atBottom = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;

      let nextHash = "#hero";
      if (atBottom && document.getElementById("store")) {
        nextHash = "#store";
      } else if (scrollY >= 80) {
        const triggerY = window.innerHeight * 0.4;
        for (let i = SCROLL_SECTION_IDS.length - 1; i >= 0; i--) {
          const id = SCROLL_SECTION_IDS[i];
          const el = document.getElementById(id);
          if (!el) continue;
          if (el.getBoundingClientRect().top <= triggerY) {
            nextHash = `#${id}`;
            break;
          }
        }
      }

      setActive((prev) => (prev === nextHash ? prev : nextHash));
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, "", nextHash);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActiveSection);
      }
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Close mobile menu when navbar hides
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);

  return (
    <header
      className={`fixed inset-x-0 top-4 z-50 px-4 transition-transform duration-300 ease-out ${
        hidden ? "-translate-y-[150%]" : "translate-y-0"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl items-center justify-between rounded-full bg-[#6b1230] px-4 py-2 text-white shadow-xl shadow-black/30 ring-1 ring-white/10 sm:px-6"
      >
        {/* Logo */}
        <a
          href="#hero"
          onClick={(e) => handleNavClick(e, "#hero")}
          aria-label="NOOLAM — Back to top"
          className="flex shrink-0 items-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <NoolamLogo />
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-0.5 lg:flex xl:gap-1">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                onClick={(e) => handleNavClick(e, href)}
                aria-current={active === href ? "page" : undefined}
                className={`block whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 xl:px-3.5 xl:py-2 xl:text-sm ${
                  active === href
                    ? "bg-amber-300 text-[#4a0d22]"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Right side */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenLikes}
            aria-label={likeCount > 0 ? `Wishlist (${likeCount} items)` : "Wishlist"}
            className="relative rounded-full p-2 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <Heart className="h-5 w-5" />
            {likeCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-bold leading-none text-[#4a0d22] shadow">
                {likeCount > 99 ? "99+" : likeCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={bagCount > 0 ? `Cart (${bagCount} items)` : "Cart"}
            className="relative rounded-full p-2 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <BagIcon />
            {bagCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-bold leading-none text-[#4a0d22] shadow">
                {bagCount > 99 ? "99+" : bagCount}
              </span>
            )}
          </button>
          <a
            href="#store"
            onClick={(e) => handleNavClick(e, "#store")}
            className="hidden rounded-full bg-white px-5 py-2 text-sm font-semibold text-[#6b1230] transition-colors hover:bg-amber-100 sm:inline-block"
          >
            Visit the Store
          </a>

          {/* Mobile toggle */}
          <button
            type="button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="rounded-full p-2 hover:bg-white/10 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="mx-auto mt-2 max-w-6xl rounded-3xl bg-[#6b1230] p-3 text-white shadow-xl ring-1 ring-white/10 lg:hidden">
          <ul className="flex flex-col">
            {LINKS.map(({ label, href }) => (
              <li key={href}>
                <a
                  href={href}
                  onClick={(e) => handleNavClick(e, href)}
                  className={`block w-full rounded-full px-4 py-2.5 text-left text-sm font-medium ${
                    active === href ? "bg-amber-300 text-[#4a0d22]" : "hover:bg-white/10"
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
            <li className="mt-2 sm:hidden">
              <a
                href="#store"
                onClick={(e) => handleNavClick(e, "#store")}
                className="block rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#6b1230]"
              >
                Visit the Store
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}