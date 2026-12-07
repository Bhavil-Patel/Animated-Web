import React, { useEffect, useMemo } from "react";
import { Check, Heart, ShoppingBag, X } from "lucide-react";
import { formatINR, resolveProductEntry } from "../utils/resolveProductEntry";

function LikedModal({
    isOpen,
    onClose,
    likedItems = {},
    bagItems = {},
    onRemoveItem,
    onToggleBag,
}) {
    const resolvedItems = useMemo(() => {
        return Object.entries(likedItems)
            .filter(([, liked]) => Boolean(liked))
            .map(([key]) => resolveProductEntry(key));
    }, [likedItems]);

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === "Escape") onClose?.();
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="liked-modal-title"
                className="relative w-full max-w-md rounded-3xl bg-[#faf7f2] p-6 text-[#1f1a17] shadow-2xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-[#1f1a17]/10 pb-3.5">
                    <div className="flex items-center gap-2">
                        <Heart className="h-4 w-4 fill-[#a81c36] text-[#a81c36]" />
                        <h3 id="liked-modal-title" className="text-base font-semibold">
                            Liked Products ({resolvedItems.length})
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close liked products"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#1f1a17] shadow-sm transition hover:bg-[#f0e9df]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                    {resolvedItems.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#1f1a17]/60">
                            No liked products yet. Tap the heart icon on any saree or bridal piece.
                        </p>
                    ) : (
                        resolvedItems.map((item) => {
                            const isInBag = Boolean(bagItems[item.key]);
                            return (
                                <div
                                    key={item.key}
                                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#1f1a17]/10 bg-white p-2.5"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                className="h-14 w-11 shrink-0 rounded-xl object-cover object-top"
                                            />
                                        ) : item.weaveColors ? (
                                            <div className="flex h-14 w-11 shrink-0 flex-col overflow-hidden rounded-xl border border-[#1f1a17]/10">
                                                {item.weaveColors.map((color, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="w-full flex-1"
                                                        style={{ backgroundColor: color }}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="flex h-14 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f3e9df] text-[#a81c36]">
                                                <Heart className="h-4 w-4 fill-current" />
                                            </div>
                                        )}
                                        <div className="min-w-0">
                                            <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#9e1b3b]">
                                                {item.category}
                                            </p>
                                            <p className="truncate text-sm font-semibold text-[#1f1a17]">
                                                {item.name}
                                            </p>
                                            {item.price !== null && (
                                                <p className="text-xs font-medium text-[#1f1a17]/70">
                                                    {formatINR(item.price)}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1.5">
                                        {onToggleBag && (
                                            <button
                                                type="button"
                                                onClick={() => onToggleBag(item.key)}
                                                aria-label={isInBag ? "Remove from bag" : "Add to bag"}
                                                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                                                    isInBag
                                                        ? "bg-[#1f1a17] text-white"
                                                        : "bg-[#8f1d41] text-white hover:bg-[#751634]"
                                                }`}
                                            >
                                                {isInBag ? (
                                                    <>
                                                        <Check className="h-3 w-3" />
                                                        <span>In Bag</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <ShoppingBag className="h-3 w-3" />
                                                        <span>Add</span>
                                                    </>
                                                )}
                                            </button>
                                        )}
                                        {onRemoveItem && (
                                            <button
                                                type="button"
                                                onClick={() => onRemoveItem(item.key)}
                                                aria-label={`Remove ${item.name} from liked products`}
                                                className="rounded-full px-2 py-1 text-[11px] font-medium text-[#1f1a17]/60 transition hover:bg-[#faf4ec] hover:text-[#a81c36]"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}

export default LikedModal;
