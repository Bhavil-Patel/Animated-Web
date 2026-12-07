import React, { useMemo } from "react";
import { ShoppingBag, X } from "lucide-react";
import { formatINR, resolveProductEntry } from "../utils/resolveProductEntry";

function CartModal({ isOpen, onClose, bagItems = {}, onRemoveItem }) {
    const resolvedItems = useMemo(() => {
        return Object.entries(bagItems)
            .filter(([, added]) => Boolean(added))
            .map(([key]) => resolveProductEntry(key));
    }, [bagItems]);

    const totalAmount = useMemo(() => {
        return resolvedItems.reduce((sum, item) => sum + (Number(item.price) || 0), 0);
    }, [resolvedItems]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-md rounded-3xl bg-[#faf7f2] p-6 text-[#1f1a17] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-[#1f1a17]/10 pb-3.5">
                    <div className="flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-[#a81c36]" />
                        <h3 className="text-base font-semibold">
                            Your Bag ({resolvedItems.length})
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close cart"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1f1a17] shadow-sm transition hover:bg-[#f0e9df]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                    {resolvedItems.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#1f1a17]/60">
                            Your bag is currently empty. Tap “Add to Cart” on any saree card.
                        </p>
                    ) : (
                        resolvedItems.map((item) => (
                            <div
                                key={item.key}
                                className="flex items-center justify-between gap-3 rounded-2xl border border-[#1f1a17]/10 bg-white p-2.5"
                            >
                                <div className="flex items-center gap-3">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-14 w-11 rounded-xl object-cover object-top"
                                        />
                                    ) : item.weaveColors ? (
                                        <div className="flex h-14 w-11 shrink-0 flex-col overflow-hidden rounded-xl border border-[#1f1a17]/10">
                                            {item.weaveColors.map((color, idx) => (
                                                <span
                                                    key={idx}
                                                    className="flex-1 w-full"
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="flex h-14 w-11 items-center justify-center rounded-xl bg-[#f3e9df] text-[#a81c36]">
                                            <ShoppingBag className="h-4 w-4" />
                                        </div>
                                    )}
                                    <div>
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9e1b3b]">
                                            {item.category}
                                        </p>
                                        <p className="text-sm font-semibold text-[#1f1a17]">
                                            {item.name}
                                        </p>
                                        {item.price !== null && (
                                            <p className="text-xs font-medium text-[#1f1a17]/70">
                                                {formatINR(item.price)}
                                            </p>
                                        )}
                                    </div>
                                </div>
                                {onRemoveItem && (
                                    <button
                                        type="button"
                                        onClick={() => onRemoveItem(item.key)}
                                        className="rounded-full px-2.5 py-1 text-[11px] font-medium text-[#1f1a17]/60 transition hover:bg-[#faf4ec] hover:text-[#a81c36]"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {resolvedItems.length > 0 && totalAmount > 0 && (
                    <div className="mt-4 flex items-center justify-between border-t border-[#1f1a17]/10 pt-3.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#1f1a17]/60">
                            Subtotal
                        </span>
                        <span className="text-base font-semibold text-[#1f1a17]">
                            {formatINR(totalAmount)}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CartModal;
