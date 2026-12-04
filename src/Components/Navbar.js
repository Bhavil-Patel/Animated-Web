import { Heart } from "lucide-react";
import { useEffect, useState } from "react";

const LINKS = [
  { label: "Home", href: "#home" },
  { label: "Try the Look", href: "#tryTheLook" },
  { label: "Pick a Silk", href: "#pickASilk" },
  { label: "The Rack", href: "#rack" },
  { label: "The Mood", href: "#mood" },
  { label: "Bridal", href: "#bridal" },
  { label: "The World", href: "#world" },
];

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7h12l1 13H5L6 7Z" />
      <path d="M9 7a3 3 0 0 1 6 0" />
    </svg>
  );
}

export default function DummyNavbar({ hidden = false, bagCount = 0, likeCount = 0, onOpenCart }) {
  const [active, setActive] = useState(() => window.location.hash || "#home");
  const [open, setOpen] = useState(false);

  // Keep the active link in sync with the URL hash (back/forward, manual edits)
  useEffect(() => {
    const onHash = () => setActive(window.location.hash || "#home");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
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
        className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-[#6b1230] px-4 py-2 text-white shadow-xl shadow-black/30 ring-1 ring-white/10 sm:px-6"
      >
        {/* Logo */}
        <a href="#home" className="flex flex-col items-center leading-none">
          <span className="text-lg font-semibold tracking-[0.2em]">LOGO</span>
          <span className="mt-0.5 text-[8px] tracking-[0.25em] text-amber-200/80">
            TAGLINE HERE
          </span>
        </a>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                onClick={() => setActive(href)}
                aria-current={active === href ? "page" : undefined}
                className={`block rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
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
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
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
                  onClick={() => {
                    setActive(href);
                    setOpen(false);
                  }}
                  className={`block w-full rounded-full px-4 py-2.5 text-left text-sm font-medium ${
                    active === href ? "bg-amber-300 text-[#4a0d22]" : "hover:bg-white/10"
                  }`}
                >
                  {label}
                </a>
              </li>
            ))}
            <li className="mt-2 sm:hidden">
              <a href="#store" className="block rounded-full bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#6b1230]">
                Visit the Store
              </a>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}