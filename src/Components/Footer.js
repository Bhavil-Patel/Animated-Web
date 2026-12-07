import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, X } from "lucide-react";

const SHOP_LINKS = [
    { label: "Silk sarees", href: "#pickASilk" },
    { label: "Half sarees", href: "#rail", railCategory: "half-sarees" },
    { label: "Full-sleeve blouses", href: "#rail", railCategory: "full-sleeve-blouses" },
    { label: "Half-sleeve blouses", href: "#rail", railCategory: "half-sleeve-blouses" },
];

const EXPLORE_LINKS = [
    { label: "Our story", href: "#mood" },
    { label: "Craftsmanship", href: "#oneWeave" },
    { label: "The lookbook", href: "#wornInLight" },
    { label: "Bridal collection", href: "#bridalCollection" },
];

const SUPPORT_INFO = {
    "Contact us": {
        title: "Contact Atelier",
        body: "Reach our weaving studio and styling concierge at concierge@noolam.in or +91 44 2815 4490, Monday to Saturday from 10:00 AM to 7:00 PM IST.",
    },
    "Shipping & delivery": {
        title: "Shipping & Delivery",
        body: "Complimentary insured express shipping across India within 4–7 business days. Handloom bridal orders and custom weaves ship in heirloom muslin packaging within 10–14 days.",
    },
    "Returns & exchanges": {
        title: "Returns & Exchanges",
        body: "Unworn sarees with original silk mark tags and intact zari folds may be exchanged or returned within 14 days of delivery. Custom-woven Three Silks commissions are final sale.",
    },
    "Terms & conditions": {
        title: "Terms & Conditions",
        body: "Every NOOLAM weave is handloom-crafted; subtle variations in slub, selvedge, and zari tension are hallmarks of authentic pit-loom silk rather than defects.",
    },
    "Privacy policy": {
        title: "Privacy Policy",
        body: "We collect only the details needed to fulfil your orders and deliver private collection notes when you subscribe. Your information is never sold or shared with third parties.",
    },
};

const SUPPORT_LINKS = ["Contact us", "Shipping & delivery", "Returns & exchanges"];
const LEGAL_LINKS = ["Terms & conditions", "Privacy policy"];

function NoolamWordmark({ onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="NOOLAM — back to top"
            className="group relative inline-flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b731]/80 rounded-lg"
        >
            <span
                className="font-serif text-3xl font-normal italic tracking-[0.06em] text-white transition-opacity duration-300 group-hover:opacity-90 sm:text-4xl lg:text-[42px]"
                style={{ fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif" }}
            >
                NO
                <span className="relative inline-block">
                    O
                    <svg
                        viewBox="0 0 12 16"
                        aria-hidden="true"
                        className="absolute -bottom-1.5 left-1/2 h-3.5 w-2.5 -translate-x-1/2 text-white/90 transition-transform duration-300 group-hover:translate-y-0.5"
                        fill="currentColor"
                    >
                        <path d="M6 0C6 0 10.5 6.2 10.5 10.2C10.5 12.8 8.5 15 6 15C3.5 15 1.5 12.8 1.5 10.2C1.5 6.2 6 0 6 0Z" />
                    </svg>
                </span>
                LAM
            </span>
        </button>
    );
}

function Footer() {
    const [email, setEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);
    const [emailError, setEmailError] = useState("");
    const [activeModalKey, setActiveModalKey] = useState(null);
    const scrollCancelRef = useRef(null);

    useEffect(() => {
        return () => {
            scrollCancelRef.current?.();
        };
    }, []);

    useEffect(() => {
        if (!activeModalKey) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") setActiveModalKey(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [activeModalKey]);

    const smoothScrollToY = (targetY) => {
        scrollCancelRef.current?.();

        const startY = window.scrollY || window.pageYOffset || 0;
        const delta = targetY - startY;
        if (Math.abs(delta) < 1) return;

        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            window.scrollTo(0, targetY);
            return;
        }

        // Scale duration by distance so long pages glide gracefully without feeling rushed
        const duration = Math.min(2200, Math.max(900, Math.abs(delta) * 0.24));
        const startTime = performance.now();
        let rafId = 0;

        // Smooth quintic ease-in-out for a soft start and feather-light arrival at the top
        const easeInOutQuint = (t) =>
            t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2;

        const cancel = () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener("wheel", cancel);
            window.removeEventListener("touchstart", cancel);
            window.removeEventListener("keydown", onKeyInterrupt);
            if (scrollCancelRef.current === cancel) {
                scrollCancelRef.current = null;
            }
        };

        const onKeyInterrupt = (e) => {
            if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) {
                cancel();
            }
        };

        window.addEventListener("wheel", cancel, { passive: true });
        window.addEventListener("touchstart", cancel, { passive: true });
        window.addEventListener("keydown", onKeyInterrupt);
        scrollCancelRef.current = cancel;

        const step = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeInOutQuint(progress);
            window.scrollTo(0, startY + delta * eased);

            if (progress < 1) {
                rafId = requestAnimationFrame(step);
            } else {
                cancel();
            }
        };

        rafId = requestAnimationFrame(step);
    };

    const scrollToSection = (e, href, railCategory) => {
        e.preventDefault();
        if (railCategory) {
            window.dispatchEvent(new CustomEvent("rail:select-category", { detail: railCategory }));
        }
        if (href === "#home" || href === "#hero") {
            smoothScrollToY(0);
            return;
        }
        const target = document.querySelector(href);
        if (target) {
            const top = target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
            smoothScrollToY(top);
        }
    };

    const scrollToTop = () => {
        smoothScrollToY(0);
    };

    const handleSubscribe = (e) => {
        e.preventDefault();
        const trimmed = email.trim();
        if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
            setEmailError("Please enter a valid email address.");
            return;
        }
        setEmailError("");
        setSubscribed(true);
        setEmail("");
    };

    const activeModal = activeModalKey ? SUPPORT_INFO[activeModalKey] : null;

    return (
        <footer id="store" className="w-full bg-[#faf7f2] px-3 pb-4 pt-6 text-left sm:px-6 sm:pb-6 md:px-10 md:pb-8">
            <div
                className="relative mx-auto w-full overflow-hidden rounded-[26px] text-white shadow-[0_24px_64px_rgba(68,6,26,0.28)] sm:rounded-[34px]"
                style={{
                    background:
                        "linear-gradient(112deg, #c61051 0%, #9b0b3e 36%, #6a0728 72%, #47051a 100%)",
                }}
            >
                {/* Ambient silk sheen gradients */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            "radial-gradient(ellipse at 12% 16%, rgba(255, 92, 150, 0.28) 0%, transparent 52%), radial-gradient(ellipse at 90% 88%, rgba(22, 1, 8, 0.48) 0%, transparent 56%)",
                    }}
                />

                {/* Subtle inner frame + 4 corner pin-dots */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3.5 rounded-[18px] border border-white/15 sm:inset-5 sm:rounded-[24px]"
                />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute left-5 top-5 h-1.5 w-1.5 rounded-full bg-white/55 sm:left-8 sm:top-8"
                />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-5 top-5 h-1.5 w-1.5 rounded-full bg-white/55 sm:right-8 sm:top-8"
                />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-5 left-5 h-1.5 w-1.5 rounded-full bg-white/55 sm:bottom-8 sm:left-8"
                />
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-5 right-5 h-1.5 w-1.5 rounded-full bg-white/55 sm:bottom-8 sm:right-8"
                />

                {/* Main content */}
                <div className="relative z-10 px-7 pb-8 pt-10 sm:px-12 sm:pb-10 sm:pt-12 lg:px-16 lg:pb-11 lg:pt-14">
                    {/* Top row: Editorial headline + Brand wordmark */}
                    <div className="flex flex-col-reverse items-start justify-between gap-6 md:flex-row md:items-start">
                        <h2 className="font-sans text-[28px] font-bold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[46px]">
                            Woven with heritage.
                            <br />
                            Draped for{" "}
                            <span className="text-[#f5b731]">today.</span>
                        </h2>

                        <div className="md:pt-1">
                            <NoolamWordmark onClick={scrollToTop} />
                        </div>
                    </div>

                    {/* Middle row: 4 link columns + newsletter subscription */}
                    <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:mt-12 lg:grid-cols-12 lg:gap-x-8">
                        {/* SHOP */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                Shop
                            </h3>
                            <ul className="mt-3.5 space-y-2.5">
                                {SHOP_LINKS.map((item) => (
                                    <li key={item.label}>
                                        <a
                                            href={item.href}
                                            onClick={(e) => scrollToSection(e, item.href, item.railCategory)}
                                            className="inline-block text-[13px] font-normal text-white/85 transition-colors duration-200 hover:text-[#f5b731]"
                                        >
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* EXPLORE */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                Explore
                            </h3>
                            <ul className="mt-3.5 space-y-2.5">
                                {EXPLORE_LINKS.map((item) => (
                                    <li key={item.label}>
                                        <a
                                            href={item.href}
                                            onClick={(e) => scrollToSection(e, item.href, item.railCategory)}
                                            className="inline-block text-[13px] font-normal text-white/85 transition-colors duration-200 hover:text-[#f5b731]"
                                        >
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* SUPPORT */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                Support
                            </h3>
                            <ul className="mt-3.5 space-y-2.5">
                                {SUPPORT_LINKS.map((label) => (
                                    <li key={label}>
                                        <button
                                            type="button"
                                            onClick={() => setActiveModalKey(label)}
                                            className="inline-block text-left text-[13px] font-normal text-white/85 transition-colors duration-200 hover:text-[#f5b731]"
                                        >
                                            {label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* LEGAL */}
                        <div className="col-span-1 lg:col-span-2">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                Legal
                            </h3>
                            <ul className="mt-3.5 space-y-2.5">
                                {LEGAL_LINKS.map((label) => (
                                    <li key={label}>
                                        <button
                                            type="button"
                                            onClick={() => setActiveModalKey(label)}
                                            className="inline-block text-left text-[13px] font-normal text-white/85 transition-colors duration-200 hover:text-[#f5b731]"
                                        >
                                            {label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* STAY UPDATED */}
                        <div className="col-span-2 lg:col-span-4">
                            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                                Stay Updated
                            </h3>
                            <p className="mt-3.5 max-w-sm text-[13px] leading-relaxed text-white/80">
                                New collections, private previews and styling notes, delivered thoughtfully.
                            </p>

                            {subscribed ? (
                                <div className="mt-4 flex items-center justify-between gap-3 rounded-full border border-[#f5b731]/40 bg-black/25 px-4 py-2.5 text-xs text-white backdrop-blur-sm">
                                    <span className="inline-flex items-center gap-2 font-medium">
                                        <Check className="h-4 w-4 text-[#f5b731]" />
                                        Thank you — you’re on our private preview list.
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSubscribed(false)}
                                        className="text-[11px] text-white/60 underline-offset-2 hover:text-white hover:underline"
                                    >
                                        Reset
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubscribe} noValidate className="mt-4">
                                    <div className="flex items-center rounded-full border border-white/15 bg-black/25 p-1.5 backdrop-blur-sm transition-colors focus-within:border-white/40 focus-within:bg-black/35">
                                        <label htmlFor="footer-newsletter-email" className="sr-only">
                                            Your email address
                                        </label>
                                        <input
                                            id="footer-newsletter-email"
                                            type="email"
                                            value={email}
                                            onChange={(e) => {
                                                setEmail(e.target.value);
                                                if (emailError) setEmailError("");
                                            }}
                                            placeholder="Your email address"
                                            className="min-w-0 flex-1 bg-transparent px-3.5 py-1.5 text-xs text-white placeholder:text-white/50 focus:outline-none sm:text-[13px]"
                                        />
                                        <button
                                            type="submit"
                                            className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#6b0d2d] shadow-sm transition-all duration-200 hover:bg-[#f5b731] hover:text-[#2a0612] active:scale-[0.98] sm:px-5"
                                        >
                                            Subscribe
                                        </button>
                                    </div>
                                    {emailError && (
                                        <p className="mt-2 pl-3 text-[11px] text-[#fbd38d]">
                                            {emailError}
                                        </p>
                                    )}
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Bottom bar */}
                    <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-5 sm:mt-12 sm:flex-row sm:items-center">
                        <p className="text-[11px] tracking-wide text-white/60">
                            © 2026 NOOLAM. All rights reserved.
                        </p>

                        <button
                            type="button"
                            onClick={scrollToTop}
                            className="group inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-white/75 transition-colors hover:text-white"
                        >
                            <span>Back to top</span>
                            <ArrowUp className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-y-0.5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Lightweight Support & Legal info modal */}
            {activeModal && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="footer-info-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
                    onClick={() => setActiveModalKey(null)}
                >
                    <div
                        className="relative w-full max-w-md rounded-3xl border border-[#1f1a17]/10 bg-[#faf7f2] p-6 text-[#1f1a17] shadow-2xl sm:p-7"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setActiveModalKey(null)}
                            aria-label="Close dialog"
                            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-[#1f1a17]/60 transition hover:bg-[#1f1a17]/10 hover:text-[#1f1a17]"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8f1d41]">
                            NOOLAM Atelier
                        </p>
                        <h4
                            id="footer-info-title"
                            className="mt-1.5 text-xl font-semibold tracking-tight text-[#1f1a17]"
                        >
                            {activeModal.title}
                        </h4>
                        <p className="mt-3 text-sm leading-relaxed text-[#1f1a17]/75">
                            {activeModal.body}
                        </p>
                        <div className="mt-6 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setActiveModalKey(null)}
                                className="rounded-full bg-[#6b1230] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[#8f1d41]"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </footer>
    );
}

export default Footer;
