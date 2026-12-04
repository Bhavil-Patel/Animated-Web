export const WEAVE_DISCOUNT_RATE = 0.1;

export const ROMAN_SLOTS = ["I", "II", "III"];

export const WEAVE_SILKS = [
    {
        id: "kanjivaram-korvai-crimson",
        name: "Kanjivaram Korvai Crimson",
        subtitle: "Handwoven mulberry silk • Temple zari checks",
        price: 26400,
        pattern: "korvai-stripe",
        palette: {
            base: "#b91c48",
            secondary: "#e29a24",
            accent: "#6d122c",
            highlight: "#f7d37e",
            border: "#8c2f1b",
        },
        swatchColors: ["#b91c48", "#e29a24", "#8c2f1b"],
    },
    {
        id: "neelambari-royal-zari",
        name: "Neelambari Royal Zari",
        subtitle: "Sapphire katan silk • Antique silver-gold border",
        price: 28800,
        pattern: "royal-border",
        palette: {
            base: "#0a22c9",
            secondary: "#1335e6",
            accent: "#07147a",
            highlight: "#d7c49e",
            border: "#c2ab7c",
        },
        swatchColors: ["#0a22c9", "#1335e6", "#c2ab7c"],
    },
    {
        id: "muga-ivory-buta",
        name: "Muga Ivory Buta",
        subtitle: "Unbleached Assam muga • Copper floral butas",
        price: 24600,
        pattern: "ivory-buta",
        palette: {
            base: "#efe5d5",
            secondary: "#d8c4a6",
            accent: "#8f4e24",
            highlight: "#fffcf6",
            border: "#b97942",
        },
        swatchColors: ["#efe5d5", "#b97942", "#8f4e24"],
    },
    {
        id: "koorai-madras-checks",
        name: "Koorai Madras Checks",
        subtitle: "Heirloom Koorai pattu • Multicolour temple plaid",
        price: 16900,
        pattern: "madras-checks",
        palette: {
            base: "#e3b31c",
            secondary: "#c6242b",
            accent: "#22386c",
            highlight: "#2b6b46",
            border: "#b86420",
        },
        swatchColors: ["#e3b31c", "#c6242b", "#22386c"],
    },
    {
        id: "rani-pink-temple-border",
        name: "Rani Pink Temple Border",
        subtitle: "Pure Kanjivaram • Vermilion & saffron temple border",
        price: 29400,
        pattern: "temple-border",
        palette: {
            base: "#df0b70",
            secondary: "#f0368e",
            accent: "#8d0747",
            highlight: "#f4a428",
            border: "#e36822",
        },
        swatchColors: ["#df0b70", "#e36822", "#f4a428"],
    },
    {
        id: "temple-gold-brocade",
        name: "Temple Gold Brocade",
        subtitle: "Molten tissue silk • Burnished antique zari",
        price: 32500,
        pattern: "gold-brocade",
        palette: {
            base: "#9e7b18",
            secondary: "#c49d27",
            accent: "#5e460a",
            highlight: "#f3da7b",
            border: "#7a5b10",
        },
        swatchColors: ["#9e7b18", "#c49d27", "#f3da7b"],
    },
    {
        id: "manjal-stripe-koorai",
        name: "Manjal Stripe Koorai",
        subtitle: "Haldi turmeric silk • Warm sienna woven stripes",
        price: 19200,
        pattern: "manjal-stripe",
        palette: {
            base: "#e2c118",
            secondary: "#f2d63b",
            accent: "#7a3b1a",
            highlight: "#fff29c",
            border: "#a85624",
        },
        swatchColors: ["#e2c118", "#a85624", "#f2d63b"],
    },
    {
        id: "marakatham-forest-silk",
        name: "Marakatham Forest Silk",
        subtitle: "Emerald temple weave • Mustard korvai selvedge",
        price: 27500,
        pattern: "forest-korvai",
        palette: {
            base: "#156e40",
            secondary: "#1e8f53",
            accent: "#0d4428",
            highlight: "#dfb024",
            border: "#c49218",
        },
        swatchColors: ["#156e40", "#dfb024", "#0d4428"],
    },
    {
        id: "mayura-dual-shot-silk",
        name: "Mayura Dual Shot Silk",
        subtitle: "Iridescent peacock shot • Berry & sage tissue",
        price: 31000,
        pattern: "dual-shot",
        palette: {
            base: "#c6115c",
            secondary: "#6c8c80",
            accent: "#3a4f4b",
            highlight: "#e8b4cf",
            border: "#2f2a2d",
        },
        swatchColors: ["#c6115c", "#6c8c80", "#3a4f4b"],
    },
];

export const formatINR = (amount) => `₹${Number(amount).toLocaleString("en-IN")}`;

// Deterministic pseudo-random helper so silk textures never shimmer differently across renders
function seededNoise(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

/**
 * Generates an offscreen high-detail woven silk texture canvas (width x height)
 * with cylindrical ribbon shading, woven weft/warp micro-grain, and authentic motif patterns.
 */
export function createSilkTextureCanvas(silk, width = 640, height = 160) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const { palette, pattern } = silk;
    const rand = seededNoise(silk.price + silk.name.length * 131);

    // 1. Base gradient
    const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
    baseGrad.addColorStop(0, palette.accent);
    baseGrad.addColorStop(0.22, palette.base);
    baseGrad.addColorStop(0.62, palette.secondary || palette.base);
    baseGrad.addColorStop(0.86, palette.base);
    baseGrad.addColorStop(1, palette.accent);
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Pattern-specific woven motifs (soft organic cloth layer)
    ctx.save();
    if ("filter" in ctx) {
        ctx.filter = "blur(2.4px)";
    }

    if (pattern === "ivory-buta") {
        // Luminous unbleached ivory base with warm copper/sienna organic floral butas
        ctx.fillStyle = "#f6f0e4";
        ctx.fillRect(-10, -10, width + 20, height + 20);

        for (let i = 0; i < 20; i++) {
            const cx = (i / 20) * width + (rand() - 0.5) * 32;
            const cy = height * (0.15 + rand() * 0.7);
            const r = 38 + rand() * 38;
            const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, r);
            g.addColorStop(0, "rgba(176, 104, 46, 0.52)");
            g.addColorStop(0.55, "rgba(210, 158, 98, 0.25)");
            g.addColorStop(1, "rgba(246, 240, 228, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
        }

        for (let col = 0; col < 8; col++) {
            const bx = (col + 0.5) * (width / 8);
            const by = col % 2 === 0 ? height * 0.34 : height * 0.64;

            ctx.save();
            ctx.translate(bx, by);
            ctx.rotate((col % 2 === 0 ? -1 : 1) * 0.3);

            const butaGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
            butaGrad.addColorStop(0, "rgba(136, 68, 24, 0.88)");
            butaGrad.addColorStop(0.55, "rgba(184, 114, 52, 0.58)");
            butaGrad.addColorStop(1, "rgba(218, 172, 112, 0)");
            ctx.fillStyle = butaGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, 28, 17, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = "rgba(255, 248, 228, 0.6)";
            ctx.beginPath();
            ctx.ellipse(-4, -2, 7, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    } else if (pattern === "madras-checks") {
        // Rich soft woven Madras plaid: warm turmeric gold, vermilion, deep indigo, forest teal
        ctx.fillStyle = "#e8bc22";
        ctx.fillRect(-10, -10, width + 20, height + 20);

        const hBands = [
            { y: -0.05, h: 0.22, color: "rgba(212, 118, 28, 0.88)" },
            { y: 0.16, h: 0.2, color: "rgba(244, 212, 62, 0.82)" },
            { y: 0.35, h: 0.22, color: "rgba(214, 48, 42, 0.82)" },
            { y: 0.56, h: 0.22, color: "rgba(32, 56, 108, 0.84)" },
            { y: 0.77, h: 0.26, color: "rgba(42, 112, 74, 0.82)" },
        ];
        for (const b of hBands) {
            ctx.fillStyle = b.color;
            ctx.fillRect(-10, height * b.y, width + 20, height * b.h);
        }

        const stripeStep = width / 10;
        const vColors = [
            "rgba(32, 56, 108, 0.56)",
            "rgba(214, 48, 42, 0.54)",
            "rgba(255, 246, 210, 0.44)",
            "rgba(42, 112, 74, 0.52)",
            "rgba(244, 198, 42, 0.52)",
        ];
        for (let i = 0; i < 20; i++) {
            const x = i * (stripeStep / 2);
            const w = i % 3 === 0 ? 22 : i % 2 === 0 ? 15 : 10;
            ctx.fillStyle = vColors[i % vColors.length];
            ctx.fillRect(x, -10, w, height + 20);
        }

        // Soft glowing golden highlights across checks
        ctx.fillStyle = "rgba(255, 248, 224, 0.36)";
        for (let i = 0; i < 10; i++) {
            ctx.fillRect(i * stripeStep + 6, -10, 3, height + 20);
        }
    } else if (pattern === "temple-border") {
        // Luminous glowing Rani Pink fading softly into warm fiery marigold-orange border
        const raniGrad = ctx.createLinearGradient(0, 0, 0, height);
        raniGrad.addColorStop(0, "#e67c22");
        raniGrad.addColorStop(0.24, "#eb6528");
        raniGrad.addColorStop(0.38, "#e60c74");
        raniGrad.addColorStop(0.75, "#f8248e");
        raniGrad.addColorStop(1, "#ad0654");
        ctx.fillStyle = raniGrad;
        ctx.fillRect(-10, -10, width + 20, height + 20);

        for (let i = 0; i < 7; i++) {
            const hx = (i + 0.5) * (width / 7);
            const g = ctx.createRadialGradient(hx, height * 0.56, 4, hx, height * 0.56, 68);
            g.addColorStop(0, "rgba(255, 130, 204, 0.42)");
            g.addColorStop(1, "rgba(223, 11, 112, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(hx - 72, 0, 144, height);
        }

        ctx.fillStyle = "rgba(255, 214, 128, 0.38)";
        ctx.fillRect(-10, height * 0.22, width + 20, 4);
    } else if (pattern === "royal-border") {
        const g = ctx.createLinearGradient(0, 0, 0, height);
        g.addColorStop(0, "#081885");
        g.addColorStop(0.22, "#1435f2");
        g.addColorStop(0.68, "#0e26ce");
        g.addColorStop(0.78, "#d4be92");
        g.addColorStop(1, "#9a8255");
        ctx.fillStyle = g;
        ctx.fillRect(-10, -10, width + 20, height + 20);

        ctx.fillStyle = "rgba(255, 244, 206, 0.48)";
        for (let i = 0; i < 16; i++) {
            const x = i * (width / 16) + 16;
            ctx.beginPath();
            ctx.moveTo(x, height * 0.78);
            ctx.lineTo(x + 8, height * 0.86);
            ctx.lineTo(x, height * 0.94);
            ctx.lineTo(x - 8, height * 0.86);
            ctx.closePath();
            ctx.fill();
        }
    } else if (pattern === "manjal-stripe") {
        ctx.fillStyle = "#ecd024";
        ctx.fillRect(-10, -10, width + 20, height + 20);
        const stripes = [
            { y: 0.04, h: 0.16, color: "#a84c1e" },
            { y: 0.32, h: 0.2, color: "#f9e05a" },
            { y: 0.56, h: 0.08, color: "#bf6d28" },
            { y: 0.68, h: 0.2, color: "#e8be1c" },
            { y: 0.88, h: 0.14, color: "#9c441a" },
        ];
        for (const s of stripes) {
            ctx.fillStyle = s.color;
            ctx.fillRect(-10, height * s.y, width + 20, height * s.h);
        }
    } else if (pattern === "korvai-stripe") {
        ctx.fillStyle = palette.base;
        ctx.fillRect(-10, -10, width + 20, height + 20);
        const colW = width / 8;
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = i % 2 === 0 ? "rgba(232, 162, 42, 0.78)" : "rgba(176, 22, 68, 0.74)";
            ctx.fillRect(i * colW, height * 0.22, colW * 0.6, height * 0.78);
        }
        ctx.fillStyle = "rgba(168, 22, 66, 0.92)";
        ctx.fillRect(-10, -10, width + 20, height * 0.24);
    } else if (pattern === "forest-korvai") {
        ctx.fillStyle = palette.base;
        ctx.fillRect(-10, -10, width + 20, height * 0.5);
        ctx.fillStyle = palette.highlight;
        ctx.fillRect(-10, height * 0.5, width + 20, height * 0.54);
        ctx.fillStyle = "#183324";
        ctx.fillRect(-10, height * 0.45, width + 20, height * 0.08);
    } else if (pattern === "dual-shot") {
        ctx.fillStyle = palette.base;
        ctx.fillRect(-10, -10, width + 20, height * 0.48);
        ctx.fillStyle = palette.secondary;
        ctx.fillRect(-10, height * 0.5, width + 20, height * 0.54);
        ctx.fillStyle = palette.border;
        ctx.fillRect(-10, height * 0.45, width + 20, height * 0.1);
    } else {
        for (let i = 0; i < 12; i++) {
            const gx = (i + 0.5) * (width / 12);
            const g = ctx.createRadialGradient(gx, height * 0.5, 4, gx, height * 0.5, 46);
            g.addColorStop(0, "rgba(255, 238, 158, 0.55)");
            g.addColorStop(1, "rgba(168, 130, 26, 0)");
            ctx.fillStyle = g;
            ctx.fillRect(gx - 48, 0, 96, height);
        }
    }
    ctx.restore();

    // 3. Subtle silk warp/weft grain + warm crest luster (no dark borders)
    for (let y = 0; y < height; y += 3) {
        const alpha = y % 6 === 0 ? 0.045 : 0.02;
        ctx.fillStyle = y % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(30,18,12,${alpha})`;
        ctx.fillRect(0, y, width, 1);
    }
    for (let x = 0; x < width; x += 5) {
        ctx.fillStyle = `rgba(255, 250, 240, ${0.015 + rand() * 0.025})`;
        ctx.fillRect(x, 0, 1, height);
    }

    const sheenGrad = ctx.createLinearGradient(0, 0, 0, height);
    sheenGrad.addColorStop(0, "rgba(255, 255, 255, 0.04)");
    sheenGrad.addColorStop(0.36, "rgba(255, 252, 245, 0.22)");
    sheenGrad.addColorStop(0.66, "rgba(0, 0, 0, 0.02)");
    sheenGrad.addColorStop(1, "rgba(20, 12, 10, 0.08)");
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(0, 0, width, height);

    return canvas;
}

/**
 * Generates a circular swatch thumbnail data URL with subtle spherical lighting.
 */
export function createSwatchThumbnailUrl(texCanvas, size = 96) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();

    // Sample centered square slice from the silk texture canvas
    const srcW = Math.min(texCanvas.width, texCanvas.height * 1.15);
    const sx = (texCanvas.width - srcW) * 0.42;
    ctx.drawImage(texCanvas, sx, 0, srcW, texCanvas.height, 0, 0, size, size);

    // Spherical silk sheen + subtle edge depth
    const sphere = ctx.createRadialGradient(
        size * 0.34,
        size * 0.28,
        size * 0.05,
        size * 0.5,
        size * 0.5,
        size * 0.54
    );
    sphere.addColorStop(0, "rgba(255, 255, 255, 0.28)");
    sphere.addColorStop(0.45, "rgba(255, 255, 255, 0)");
    sphere.addColorStop(0.82, "rgba(18, 12, 10, 0.14)");
    sphere.addColorStop(1, "rgba(18, 12, 10, 0.36)");
    ctx.fillStyle = sphere;
    ctx.fillRect(0, 0, size, size);
    ctx.restore();

    return c.toDataURL("image/png");
}
