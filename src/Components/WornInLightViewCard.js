import React from "react";
import { ShoppingBag, X } from "lucide-react";

const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

function WornInLightViewCard({ item, inBag, onToggleBag, onClose }) {
    if (!item) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative grid w-full max-w-2xl grid-cols-1 overflow-hidden rounded-3xl bg-[#faf7f2] text-[#1f1a17] shadow-2xl sm:grid-cols-[260px_1fr]"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close card details"
                    className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[#1f1a17] shadow transition hover:bg-white"
                >
                    <X className="h-4 w-4" />
                </button>

                <div className="relative h-72 w-full bg-[#1a1412] sm:h-full">
                    <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-top"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-black/55 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                        {item.num}
                    </span>
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-7">
                    <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9e1b3b]">
                            {item.category}
                        </span>
                        <h3 className="mt-1 font-[sans-serif] text-2xl font-semibold tracking-tight text-[#1f1a17]">
                            {item.name}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-[#1f1a17]/75">
                            {item.description}
                        </p>
                        {item.weave && (
                            <div className="mt-4 rounded-xl border border-[#1f1a17]/10 bg-white/70 px-3.5 py-2.5 text-xs text-[#1f1a17]/80">
                                <span className="font-semibold text-[#1f1a17]">Craft: </span>
                                {item.weave}
                            </div>
                        )}
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#1f1a17]/10 pt-4">
                        <div>
                            <span className="block text-[10px] uppercase tracking-widest text-[#1f1a17]/50">
                                Price
                            </span>
                            <span className="text-xl font-semibold text-[#1f1a17]">
                                {formatINR(item.price)}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => onToggleBag(item.id)}
                            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                                inBag
                                    ? "bg-[#1f1a17] text-white"
                                    : "bg-[#a81c36] text-white hover:bg-[#8f162d]"
                            }`}
                        >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            {inBag ? "In Cart" : "Add to Cart"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default WornInLightViewCard;
