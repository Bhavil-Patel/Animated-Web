import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ShoppingBag, X } from "lucide-react";
import {
    ROMAN_SLOTS,
    WEAVE_DISCOUNT_RATE,
    WEAVE_SILKS,
    createSilkTextureCanvas,
    createSwatchThumbnailUrl,
    formatINR,
} from "../data/oneWeaveData";

const SEGMENTS = 200;
const TEX_WIDTH = 512; // Exact power of 2 for WebGL MIRRORED_REPEAT + mipmaps
const TEX_HEIGHT = 128;
const HELIX_CYCLES = 2.75;
const FLOATS_PER_VERTEX = 8; // x, y, u, v, shade, spec, alpha, modeTexPacked

const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const SILK_BY_ID = Object.fromEntries(WEAVE_SILKS.map((s) => [s.id, s]));

const VERTEX_SHADER_SRC = `
attribute vec2 a_pos;
attribute vec2 a_uv;
attribute vec4 a_props; // shade, spec, alpha, modeTex (mode * 10.0 + texIdx)

uniform vec2 u_resolution;

varying vec2 v_uv;
varying vec4 v_props;

void main() {
    vec2 zeroToOne = a_pos / u_resolution;
    vec2 clip = zeroToOne * 2.0 - 1.0;
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    v_uv = a_uv;
    v_props = a_props;
}
`;

const FRAGMENT_SHADER_SRC = `
precision mediump float;

uniform sampler2D u_tex0;
uniform sampler2D u_tex1;
uniform sampler2D u_tex2;

varying vec2 v_uv;
varying vec4 v_props;

void main() {
    float shade = v_props.x;
    float spec = v_props.y;
    float alpha = v_props.z;
    float packed = v_props.w;

    float mode = floor(packed / 10.0 + 0.01);
    float texIdx = packed - mode * 10.0;

    if (mode > 1.5) {
        // Luminous golden-amber shuttle tip flare (premultiplied alpha)
        vec2 d = (v_uv - 0.5) * 2.0;
        float r2 = dot(d, d);
        float falloff = exp(-r2 * 4.2) * smoothstep(1.0, 0.18, length(d));
        vec3 flareCol = mix(vec3(0.94, 0.52, 0.12), vec3(1.0, 0.98, 0.88), exp(-r2 * 8.5));
        float outA = falloff * alpha;
        gl_FragColor = vec4(flareCol * outA, outA);
        return;
    }

    if (mode > 0.5) {
        // Soft ambient drop-shadow cast onto receding strands behind crossings (premultiplied alpha)
        float across = (v_uv.y - 0.5) * 2.0;
        float softBand = exp(-across * across * 3.1) * (1.0 - smoothstep(0.7, 1.0, abs(across)));
        float outA = alpha * softBand;
        gl_FragColor = vec4(vec3(0.11, 0.05, 0.07) * outA, outA);
        return;
    }

    vec4 tex;
    if (texIdx < 0.5) {
        tex = texture2D(u_tex0, v_uv);
    } else if (texIdx < 1.5) {
        tex = texture2D(u_tex1, v_uv);
    } else {
        tex = texture2D(u_tex2, v_uv);
    }

    // Subtle cylindrical cloth highlight across the belly + anti-aliased velvety edge feathering
    float across = sin(v_uv.y * 3.14159265);
    float clothCurve = 0.88 + 0.12 * across;
    float edgeAlpha = smoothstep(0.0, 0.06, v_uv.y) * smoothstep(1.0, 0.94, v_uv.y);
    float outA = tex.a * edgeAlpha * alpha;

    vec3 litColor = tex.rgb * shade * clothCurve + vec3(1.0, 0.97, 0.91) * (spec * pow(across, 1.8));
    gl_FragColor = vec4(litColor * outA, outA);
}
`;

function compileShader(gl, type, src) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

function createWebGLProgram(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) return null;

    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
    }
    return program;
}

function createGLTextureFromCanvas(gl, canvasEl) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvasEl);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
}

/**
 * Evaluates the resting individual curve Y (normalized 0..1 of stage height)
 * and gentle Z offset for each of the 3 strands before they weave into one.
 */
function getIndividualCurve(slotIdx, u, time) {
    const gentleWave = Math.sin(u * Math.PI * 2.1 - time * 0.55 + slotIdx * 1.9) * 0.012;

    if (slotIdx === 0) {
        const y =
            0.22 +
            0.14 * Math.sin(u * Math.PI * 1.05 - 0.15) -
            0.11 * Math.cos(u * Math.PI * 0.9) +
            gentleWave;
        const z = 0.25 + 0.1 * Math.sin(u * Math.PI * 2.0);
        return { y, z };
    }

    if (slotIdx === 1) {
        const y = 0.6 + 0.24 * Math.cos(u * Math.PI * 1.45) + 0.055 * u + gentleWave;
        const z = 0.08 * Math.cos(u * Math.PI * 2.2 + 1.1);
        return { y, z };
    }

    const y =
        0.62 +
        0.14 * Math.cos(u * Math.PI * 0.95) -
        0.08 * Math.sin(u * Math.PI * 1.8) -
        0.1 * u +
        gentleWave;
    const z = -0.1 + 0.22 * Math.sin(u * Math.PI * 1.8 - 0.8);
    return { y, z };
}

/**
 * Computes 3D centerline position (x, y, z) and surface normal angle in the Y-Z plane
 * for strand `slotIdx` at parameter `u` (0..1), seamlessly blending from individual path -> 3D helix.
 */
function sampleStrandPoint(slotIdx, u, timeSec, width, height, globalWeave) {
    const xSpan = width * 1.16;
    const x3D = (u - 0.5) * xSpan;

    // Individual curve in 3D space
    const rest = getIndividualCurve(slotIdx, u, timeSec);
    const iy = (rest.y - 0.5) * height;
    const ampY = height * 0.285;
    const ampZ = ampY * 1.06;
    const iz = rest.z * ampZ * 0.42;
    const indivSurfAngle = 0.34 * Math.sin(u * 5.0 - timeSec * 0.55 + slotIdx * 2.1);

    // 3D triple-helix curve (smooth sweeping helical turns across full width)
    const helixAngle =
        u * Math.PI * 2 * HELIX_CYCLES - timeSec * 0.78 + slotIdx * ((Math.PI * 2) / 3);
    const carrierY = Math.sin(u * Math.PI * 1.9 - timeSec * 0.38) * (height * 0.025);
    const hy = Math.sin(helixAngle) * ampY + carrierY;
    const hz = Math.cos(helixAngle) * ampZ;

    // Right-to-left organic convergence wave as the 3 ribbons braid into one
    const localMix = clamp(globalWeave * 1.3 - (1 - u) * 0.3 * (1 - globalWeave), 0, 1);
    const m = easeInOutCubic(localMix);

    const y3D = lerp(iy, hy, m);
    const z3D = lerp(iz, hz, m);
    const helixTwist = helixAngle + 0.42;

    return { x3D, y3D, z3D, indivTwist: indivSurfAngle, helixTwist, ampZ, m };
}

/**
 * Evaluates full 3D ribbon edge coordinates (top & bottom in projected screen pixels),
 * depth, shading, and specular highlight at parameter `u`.
 */
function evaluateRibbonSliceSample(slotIdx, u, timeSec, width, height, globalWeave, baseHalfW) {
    const du = 0.004;
    const p = sampleStrandPoint(slotIdx, u, timeSec, width, height, globalWeave);
    const pPrev = sampleStrandPoint(slotIdx, u - du, timeSec, width, height, globalWeave);
    const pNext = sampleStrandPoint(slotIdx, u + du, timeSec, width, height, globalWeave);

    // 3D tangent along strand
    let tx = pNext.x3D - pPrev.x3D;
    let ty = pNext.y3D - pPrev.y3D;
    let tz = pNext.z3D - pPrev.z3D;
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Screen-space perpendicular normal U_perp (guaranteed perpendicular to tangent in 2D)
    const t2dLen = Math.hypot(tx, ty) || 1;
    const ux = ty / t2dLen;
    const uy = -tx / t2dLen;

    // Slight vertical tilt on depth edge-axis so edge-on twists retain graceful silk fold volume
    const ex = 0;
    const ey = 0.22;
    const ez = 0.975;

    const twistAngle = lerp(p.indivTwist, p.helixTwist, p.m);
    const cT = Math.cos(twistAngle);
    const sT = Math.sin(twistAngle);

    let wx = ux * cT + ex * sT;
    let wy = uy * cT + ey * sT;
    let wz = ez * sT;
    const wLen = Math.hypot(wx, wy, wz) || 1;
    wx /= wLen;
    wy /= wLen;
    wz /= wLen;

    // True surface normal N = normalize(T x W) for accurate 3D silk lighting
    let nx = ty * wz - tz * wy;
    let ny = tz * wx - tx * wz;
    let nz = tx * wy - ty * wx;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;
    void nx;
    void ny;

    // Gentle cloth fold undulation on individual ribbons; lush wide sash in braid
    const foldPulse =
        1 + 0.14 * Math.sin(u * Math.PI * 4.5 - timeSec * 0.9 + slotIdx * 2.0) * (1 - p.m * 0.72);
    const hw = baseHalfW * lerp(0.92, 1.08, p.m) * foldPulse;

    const camDist = Math.max(880, width * 0.88);
    const halfW = width * 0.5;
    const halfH = height * 0.5;

    // Project top (+W) and bottom (-W) edges through 3D perspective camera
    const tx3 = p.x3D + wx * hw;
    const ty3 = p.y3D + wy * hw;
    const tz3 = p.z3D + wz * hw;
    const tScale = camDist / Math.max(120, camDist - tz3);

    const bx3 = p.x3D - wx * hw;
    const by3 = p.y3D - wy * hw;
    const bz3 = p.z3D - wz * hw;
    const bScale = camDist / Math.max(120, camDist - bz3);

    const cScale = camDist / Math.max(120, camDist - p.z3D);
    const cx = halfW + p.x3D * cScale;
    const cy = halfH + p.y3D * cScale;

    // Depth factor (0 = backmost, 1 = frontmost)
    const zNorm = clamp((p.z3D / (p.ampZ || 1)) * 0.5 + 0.5, 0, 1);

    // Rich 3D lighting: bright sunlit front ribbons, richly shadowed receding turns
    const faceLight = Math.abs(nz);
    const baseShade = lerp(0.9, lerp(0.4, 1.08, Math.pow(zNorm, 0.82)), p.m);
    const angleShade = lerp(1.0, 0.74 + 0.26 * faceLight, p.m);
    const shade = baseShade * angleShade;

    const spec = Math.pow(faceLight, 2.4) * (0.07 + 0.22 * zNorm * p.m);

    return {
        topX: halfW + tx3 * tScale,
        topY: halfH + ty3 * tScale,
        botX: halfW + bx3 * bScale,
        botY: halfH + by3 * bScale,
        cx,
        cy,
        ang: Math.atan2(ty, tx),
        z: p.z3D,
        zNorm,
        shade,
        spec,
        m: p.m,
    };
}

function pushQuad(buf, offset, p0, p1, u0, u1, alpha0, alpha1, modeTex, padScale = 1) {
    let t0x = p0.topX;
    let t0y = p0.topY;
    let b0x = p0.botX;
    let b0y = p0.botY;
    let t1x = p1.topX;
    let t1y = p1.topY;
    let b1x = p1.botX;
    let b1y = p1.botY;

    if (padScale !== 1) {
        const m0x = (t0x + b0x) * 0.5;
        const m0y = (t0y + b0y) * 0.5;
        const sc0y = m0y + 6;
        t0x = m0x + (t0x - m0x) * padScale;
        t0y = sc0y + (t0y - m0y) * padScale;
        b0x = m0x + (b0x - m0x) * padScale;
        b0y = sc0y + (b0y - m0y) * padScale;

        const m1x = (t1x + b1x) * 0.5;
        const m1y = (t1y + b1y) * 0.5;
        const sc1y = m1y + 6;
        t1x = m1x + (t1x - m1x) * padScale;
        t1y = sc1y + (t1y - m1y) * padScale;
        b1x = m1x + (b1x - m1x) * padScale;
        b1y = sc1y + (b1y - m1y) * padScale;
    }

    // Triangle 1: t0, t1, b0
    buf[offset++] = t0x; buf[offset++] = t0y; buf[offset++] = u0; buf[offset++] = 0;
    buf[offset++] = p0.shade; buf[offset++] = p0.spec; buf[offset++] = alpha0; buf[offset++] = modeTex;

    buf[offset++] = t1x; buf[offset++] = t1y; buf[offset++] = u1; buf[offset++] = 0;
    buf[offset++] = p1.shade; buf[offset++] = p1.spec; buf[offset++] = alpha1; buf[offset++] = modeTex;

    buf[offset++] = b0x; buf[offset++] = b0y; buf[offset++] = u0; buf[offset++] = 1;
    buf[offset++] = p0.shade; buf[offset++] = p0.spec; buf[offset++] = alpha0; buf[offset++] = modeTex;

    // Triangle 2: b0, t1, b1
    buf[offset++] = b0x; buf[offset++] = b0y; buf[offset++] = u0; buf[offset++] = 1;
    buf[offset++] = p0.shade; buf[offset++] = p0.spec; buf[offset++] = alpha0; buf[offset++] = modeTex;

    buf[offset++] = t1x; buf[offset++] = t1y; buf[offset++] = u1; buf[offset++] = 0;
    buf[offset++] = p1.shade; buf[offset++] = p1.spec; buf[offset++] = alpha1; buf[offset++] = modeTex;

    buf[offset++] = b1x; buf[offset++] = b1y; buf[offset++] = u1; buf[offset++] = 1;
    buf[offset++] = p1.shade; buf[offset++] = p1.spec; buf[offset++] = alpha1; buf[offset++] = modeTex;

    return offset;
}

function pushFlareQuad(buf, offset, cx, cy, ang, rx, ry, alpha) {
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const makeCorner = (lx, ly) => [
        cx + lx * cosA - ly * sinA,
        cy + lx * sinA + ly * cosA,
    ];

    const [x0, y0] = makeCorner(-rx, -ry);
    const [x1, y1] = makeCorner(rx, -ry);
    const [x2, y2] = makeCorner(-rx, ry);
    const [x3, y3] = makeCorner(rx, ry);
    const modeTex = 20.0;

    buf[offset++] = x0; buf[offset++] = y0; buf[offset++] = 0; buf[offset++] = 0;
    buf[offset++] = 1; buf[offset++] = 0; buf[offset++] = alpha; buf[offset++] = modeTex;

    buf[offset++] = x1; buf[offset++] = y1; buf[offset++] = 1; buf[offset++] = 0;
    buf[offset++] = 1; buf[offset++] = 0; buf[offset++] = alpha; buf[offset++] = modeTex;

    buf[offset++] = x2; buf[offset++] = y2; buf[offset++] = 0; buf[offset++] = 1;
    buf[offset++] = 1; buf[offset++] = 0; buf[offset++] = alpha; buf[offset++] = modeTex;

    buf[offset++] = x2; buf[offset++] = y2; buf[offset++] = 0; buf[offset++] = 1;
    buf[offset++] = 1; buf[offset++] = 0; buf[offset++] = alpha; buf[offset++] = modeTex;

    buf[offset++] = x1; buf[offset++] = y1; buf[offset++] = 1; buf[offset++] = 0;
    buf[offset++] = 1; buf[offset++] = 0; buf[offset++] = alpha; buf[offset++] = modeTex;

    buf[offset++] = x3; buf[offset++] = y3; buf[offset++] = 1; buf[offset++] = 1;
    buf[offset++] = 1; buf[offset++] = 0; buf[offset++] = alpha; buf[offset++] = modeTex;

    return offset;
}

function OneWeave({ bagItems: externalBagItems, setBagItems: externalSetBagItems } = {}) {
    const [slots, setSlots] = useState([null, null, null]);
    const [hoveredSilkId, setHoveredSilkId] = useState(null);
    const [internalBagItems, setInternalBagItems] = useState({});

    const bagItems = externalBagItems ?? internalBagItems;
    const setBagItems = externalSetBagItems ?? setInternalBagItems;

    const hairlineCanvasRef = useRef(null);
    const glCanvasRef = useRef(null);
    const stageRef = useRef(null);
    const texturesRef = useRef({});

    // Mutable animation state read at 60fps by the RAF render loop
    const animStateRef = useRef({
        slots: [null, null, null],
        displaySilkIds: [null, null, null],
        hoveredSlotIdx: -1,
        reveal: [0, 0, 0],
        targetReveal: [0, 0, 0],
        opacity: [0, 0, 0],
        weaveMix: 0,
        weaveActiveUntil: 0,
        lastTs: 0,
        reducedMotion: false,
    });

    // Build procedural woven silk textures & circular swatch data URLs once on mount
    const swatchThumbnails = useMemo(() => {
        if (typeof document === "undefined") return {};
        const thumbs = {};
        const texMap = {};
        for (const silk of WEAVE_SILKS) {
            const texCanvas = createSilkTextureCanvas(silk, TEX_WIDTH, TEX_HEIGHT);
            texMap[silk.id] = texCanvas;
            thumbs[silk.id] = createSwatchThumbnailUrl(texCanvas, 96);
        }
        texturesRef.current = texMap;
        return thumbs;
    }, []);

    // Selected silk objects, counts, and pricing (10% weave bundle privilege)
    const selectedSilks = useMemo(
        () => slots.map((id) => (id ? SILK_BY_ID[id] : null)),
        [slots]
    );
    const selectedCount = useMemo(
        () => selectedSilks.filter(Boolean).length,
        [selectedSilks]
    );
    const rawTotal = useMemo(
        () => selectedSilks.reduce((sum, silk) => sum + (silk ? silk.price : 0), 0),
        [selectedSilks]
    );
    const discountedTotal = useMemo(
        () => Math.round(rawTotal * (1 - WEAVE_DISCOUNT_RATE)),
        [rawTotal]
    );

    const [animatedPrice, setAnimatedPrice] = useState(0);
    const animatedPriceRef = useRef(0);

    // Smoothly roll displayed price when silks are woven or removed
    useEffect(() => {
        const startVal = animatedPriceRef.current;
        const targetVal = discountedTotal;
        if (startVal === targetVal) return;

        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
            animatedPriceRef.current = targetVal;
            setAnimatedPrice(targetVal);
            return;
        }

        const duration = 360;
        const startTime = performance.now();
        let rafId = 0;

        const step = (now) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased = easeInOutCubic(progress);
            const nextVal = Math.round(lerp(startVal, targetVal, eased));
            animatedPriceRef.current = nextVal;
            setAnimatedPrice(nextVal);
            if (progress < 1) {
                rafId = requestAnimationFrame(step);
            }
        };

        rafId = requestAnimationFrame(step);
        return () => cancelAnimationFrame(rafId);
    }, [discountedTotal]);

    // Sync React slot & hover state into the 60fps animation state
    useEffect(() => {
        const state = animStateRef.current;
        const prevSlots = state.slots;

        for (let i = 0; i < 3; i++) {
            const nextId = slots[i];
            const prevId = prevSlots[i];
            if (nextId && nextId !== prevId) {
                state.displaySilkIds[i] = nextId;
                state.reveal[i] = state.reducedMotion ? 1 : 0.02;
                state.targetReveal[i] = 1;
                state.opacity[i] = 1;
            } else if (!nextId && prevId) {
                state.targetReveal[i] = 0;
            }
        }
            if (!slots.every(Boolean)) {
                state.weaveActiveUntil = 0;
            }
            state.slots = [...slots];
    }, [slots]);

    useEffect(() => {
        const state = animStateRef.current;
        if (!hoveredSilkId) {
            state.hoveredSlotIdx = -1;
            return;
        }
        const existingIdx = slots.indexOf(hoveredSilkId);
        if (existingIdx !== -1) {
            state.hoveredSlotIdx = existingIdx;
        } else {
            state.hoveredSlotIdx = slots.indexOf(null);
        }
    }, [hoveredSilkId, slots]);

    // Main 60fps WebGL 3D Silk Ribbon + Hairline Overlay Renderer
    useEffect(() => {
        const hairlineCanvas = hairlineCanvasRef.current;
        const glCanvas = glCanvasRef.current;
        const stage = stageRef.current;
        if (!hairlineCanvas || !glCanvas || !stage) return;

        const hCtx = hairlineCanvas.getContext("2d");
        const gl = glCanvas.getContext("webgl", {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
        });

        const state = animStateRef.current;
        state.reducedMotion = Boolean(
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        );

        let glProgram = null;
        let vbo = null;
        let glTextures = {};
        let locs = null;

        if (gl) {
            glProgram = createWebGLProgram(gl);
            if (glProgram) {
                gl.useProgram(glProgram);
                vbo = gl.createBuffer();
                locs = {
                    a_pos: gl.getAttribLocation(glProgram, "a_pos"),
                    a_uv: gl.getAttribLocation(glProgram, "a_uv"),
                    a_props: gl.getAttribLocation(glProgram, "a_props"),
                    u_resolution: gl.getUniformLocation(glProgram, "u_resolution"),
                    u_tex0: gl.getUniformLocation(glProgram, "u_tex0"),
                    u_tex1: gl.getUniformLocation(glProgram, "u_tex1"),
                    u_tex2: gl.getUniformLocation(glProgram, "u_tex2"),
                };
                for (const silk of WEAVE_SILKS) {
                    const c = texturesRef.current[silk.id];
                    if (c) glTextures[silk.id] = createGLTextureFromCanvas(gl, c);
                }
            }
        }

        // Preallocate vertex buffer: max 3 strands * SEGMENTS * 2 (ribbon + shadow) + 3 flares
        const MAX_QUADS = SEGMENTS * 3 * 2 + 8;
        const vertexData = new Float32Array(MAX_QUADS * 6 * FLOATS_PER_VERTEX);

        let width = stage.clientWidth;
        let height = stage.clientHeight;
        let dpr = Math.min(window.devicePixelRatio || 1, 2);

        const resizeCanvases = () => {
            if (!stage) return;
            width = stage.clientWidth;
            height = stage.clientHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            const pw = Math.max(1, Math.floor(width * dpr));
            const ph = Math.max(1, Math.floor(height * dpr));

            hairlineCanvas.width = pw;
            hairlineCanvas.height = ph;
            glCanvas.width = pw;
            glCanvas.height = ph;
        };

        resizeCanvases();
        const resizeObserver =
            typeof ResizeObserver !== "undefined" ? new ResizeObserver(resizeCanvases) : null;
        resizeObserver?.observe(stage);
        window.addEventListener("resize", resizeCanvases);

        let rafId = 0;

        const renderFrame = (nowMs) => {
            const dt = state.lastTs ? Math.min((nowMs - state.lastTs) / 1000, 0.05) : 0.016;
            state.lastTs = nowMs;
            const timeSec = state.reducedMotion ? 0 : nowMs / 1000;

            // Advance ribbon unfurl / retraction progress
            for (let i = 0; i < 3; i++) {
                const target = state.targetReveal[i];
                const cur = state.reveal[i];
                if (state.reducedMotion) {
                    state.reveal[i] = target;
                    state.opacity[i] = target > 0 ? 1 : 0;
                    if (target === 0) state.displaySilkIds[i] = null;
                } else if (target > cur) {
                    state.reveal[i] = Math.min(1, cur + dt * 1.18);
                    state.opacity[i] = Math.min(1, state.opacity[i] + dt * 5);
                } else if (target < cur) {
                    state.reveal[i] = Math.max(0, cur - dt * 2.1);
                    state.opacity[i] = Math.max(0, state.reveal[i] * 1.2);
                    if (state.reveal[i] <= 0.005) {
                        state.reveal[i] = 0;
                        state.opacity[i] = 0;
                        state.displaySilkIds[i] = null;
                    }
                }
            }

            const allFilled = state.slots.every(Boolean);
            const allNearlyUnfurled =
                allFilled &&
                state.reveal[0] > 0.72 &&
                state.reveal[1] > 0.72 &&
                state.reveal[2] > 0.72;
            const isWeaveTriggered = nowMs < state.weaveActiveUntil;
            const targetWeave = allNearlyUnfurled && isWeaveTriggered ? 1 : 0;

            if (state.reducedMotion) {
                state.weaveMix = targetWeave;
            } else if (targetWeave > state.weaveMix) {
                state.weaveMix = Math.min(1, state.weaveMix + dt * 0.9);
            } else if (targetWeave < state.weaveMix) {
                state.weaveMix = Math.max(0, state.weaveMix - dt * 1.5);
            }

            const globalWeave = easeInOutCubic(state.weaveMix);

            if (width <= 0 || height <= 0) {
                rafId = requestAnimationFrame(renderFrame);
                return;
            }

            // 1. Sample waiting hairline curves & render crisp 2D hairline threads
            if (hCtx) {
                hCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
                hCtx.clearRect(0, 0, width, height);

                for (let k = 0; k < 3; k++) {
                    const reveal = state.reveal[k];
                    if (reveal >= 0.995 && globalWeave > 0.85) continue;

                    const isNextHovered = state.hoveredSlotIdx === k && !state.slots[k];
                    const hairlineAlpha = (1 - globalWeave * 0.92) * (isNextHovered ? 0.72 : 0.42);
                    if (hairlineAlpha <= 0.02) continue;

                    const startU = clamp(reveal * 0.98, 0, 1);
                    const steps = 90;
                    hCtx.save();
                    hCtx.beginPath();
                    for (let i = 0; i <= steps; i++) {
                        const u = lerp(startU, 1, i / steps);
                        const pt = sampleStrandPoint(k, u, timeSec, width, height, globalWeave);
                        const camDist = Math.max(880, width * 0.88);
                        const sc = camDist / Math.max(120, camDist - pt.z3D);
                        const sx = width * 0.5 + pt.x3D * sc;
                        const sy = height * 0.5 + pt.y3D * sc;
                        if (i === 0) hCtx.moveTo(sx, sy);
                        else hCtx.lineTo(sx, sy);
                    }
                    hCtx.strokeStyle = isNextHovered
                        ? `rgba(143, 29, 65, ${hairlineAlpha.toFixed(3)})`
                        : `rgba(31, 26, 23, ${hairlineAlpha.toFixed(3)})`;
                    hCtx.lineWidth = isNextHovered ? 1.6 : 1.1;
                    hCtx.stroke();
                    hCtx.restore();
                }
            }

            // 2. Render seamless 3D twisted silk ribbons + flares via WebGL (with 2D fallback)
            const baseHalfW = clamp(height * 0.125, 22, 48);
            if (gl && glProgram && vbo && locs) {
                const slices = [];
                const shuttleTips = [];

                // Sample continuous 3D ribbon strips per active strand
                for (let k = 0; k < 3; k++) {
                    const silkId = state.displaySilkIds[k];
                    const reveal = state.reveal[k];
                    const alpha = state.opacity[k];
                    if (!silkId || reveal <= 0.005 || alpha <= 0.01) continue;

                    const maxSeg = Math.min(SEGMENTS, Math.ceil(reveal * SEGMENTS));
                    const pts = [];
                    const fadeTipSpan = 0.16;

                    for (let i = 0; i <= maxSeg; i++) {
                        const rawU = i / SEGMENTS;
                        const u = Math.min(rawU, reveal);
                        const sample = evaluateRibbonSliceSample(
                            k,
                            u,
                            timeSec,
                            width,
                            height,
                            globalWeave,
                            baseHalfW
                        );

                        // Taper ribbon width neatly at the leading tip while unfurling
                        const distToTip = reveal - u;
                        let tipAlpha = alpha;
                        if (reveal < 0.995 && distToTip < fadeTipSpan) {
                            const taper = Math.pow(clamp(distToTip / fadeTipSpan, 0.02, 1), 0.72);
                            const midX = (sample.topX + sample.botX) * 0.5;
                            const midY = (sample.topY + sample.botY) * 0.5;
                            sample.topX = lerp(midX, sample.topX, taper);
                            sample.topY = lerp(midY, sample.topY, taper);
                            sample.botX = lerp(midX, sample.botX, taper);
                            sample.botY = lerp(midY, sample.botY, taper);
                            tipAlpha *= clamp(distToTip / 0.04, 0.15, 1);
                        }

                        pts.push({ ...sample, u, alpha: tipAlpha });
                    }

                    const uvRepeat = 2.45;
                    for (let i = 0; i < pts.length - 1; i++) {
                        const p0 = pts[i];
                        const p1 = pts[i + 1];
                        const avgZ = (p0.z + p1.z) * 0.5;
                        const avgZNorm = (p0.zNorm + p1.zNorm) * 0.5;
                        slices.push({
                            texIdx: k,
                            p0,
                            p1,
                            u0: p0.u * uvRepeat,
                            u1: p1.u * uvRepeat,
                            z: avgZ,
                            zNorm: avgZNorm,
                            weaveM: (p0.m + p1.m) * 0.5,
                        });
                    }

                    if (reveal > 0.02 && reveal < 0.975 && state.targetReveal[k] === 1 && pts.length > 0) {
                        const tip = pts[pts.length - 1];
                        shuttleTips.push({
                            x: tip.cx,
                            y: tip.cy,
                            ang: tip.ang,
                            scale: clamp(height / 340, 0.72, 1.15),
                        });
                    }
                }

                // Sort all 3D ribbon quads back-to-front by Z depth
                slices.sort((a, b) => a.z - b.z);

                let floatOffset = 0;
                for (let s = 0; s < slices.length; s++) {
                    const sl = slices[s];

                    // Cast subtle soft shadow under front-facing braided strands onto back strands
                    if (sl.weaveM > 0.2 && sl.zNorm > 0.52) {
                        const shadowAlpha = 0.16 * sl.weaveM * clamp((sl.zNorm - 0.52) * 2.5, 0, 1);
                        floatOffset = pushQuad(
                            vertexData,
                            floatOffset,
                            sl.p0,
                            sl.p1,
                            sl.u0,
                            sl.u1,
                            shadowAlpha * sl.p0.alpha,
                            shadowAlpha * sl.p1.alpha,
                            10.0,
                            1.18
                        );
                    }

                    floatOffset = pushQuad(
                        vertexData,
                        floatOffset,
                        sl.p0,
                        sl.p1,
                        sl.u0,
                        sl.u1,
                        sl.p0.alpha,
                        sl.p1.alpha,
                        sl.texIdx,
                        1.0
                    );
                }

                for (const tip of shuttleTips) {
                    floatOffset = pushFlareQuad(
                        vertexData,
                        floatOffset,
                        tip.x,
                        tip.y,
                        tip.ang,
                        56 * tip.scale,
                        24 * tip.scale,
                        0.92
                    );
                }

                const vertCount = floatOffset / FLOATS_PER_VERTEX;
                gl.viewport(0, 0, glCanvas.width, glCanvas.height);
                gl.clearColor(0, 0, 0, 0);
                gl.clear(gl.COLOR_BUFFER_BIT);

                if (vertCount > 0) {
                    gl.enable(gl.BLEND);
                    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

                    // Bind each strand's silk texture into units 0, 1, 2
                    for (let k = 0; k < 3; k++) {
                        const sId = state.displaySilkIds[k] || WEAVE_SILKS[k].id;
                        const glTex = glTextures[sId];
                        if (glTex) {
                            gl.activeTexture(gl.TEXTURE0 + k);
                            gl.bindTexture(gl.TEXTURE_2D, glTex);
                        }
                    }

                    gl.uniform2f(locs.u_resolution, width, height);
                    gl.uniform1i(locs.u_tex0, 0);
                    gl.uniform1i(locs.u_tex1, 1);
                    gl.uniform1i(locs.u_tex2, 2);

                    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
                    gl.bufferData(
                        gl.ARRAY_BUFFER,
                        vertexData.subarray(0, floatOffset),
                        gl.DYNAMIC_DRAW
                    );

                    const stride = FLOATS_PER_VERTEX * 4;
                    gl.enableVertexAttribArray(locs.a_pos);
                    gl.vertexAttribPointer(locs.a_pos, 2, gl.FLOAT, false, stride, 0);

                    gl.enableVertexAttribArray(locs.a_uv);
                    gl.vertexAttribPointer(locs.a_uv, 2, gl.FLOAT, false, stride, 8);

                    gl.enableVertexAttribArray(locs.a_props);
                    gl.vertexAttribPointer(locs.a_props, 4, gl.FLOAT, false, stride, 16);

                    gl.drawArrays(gl.TRIANGLES, 0, vertCount);
                }
            } else if (hCtx) {
                // Canvas2D fallback if WebGL is unavailable
                const fallbackSlices = [];
                for (let k = 0; k < 3; k++) {
                    const silkId = state.displaySilkIds[k];
                    const reveal = state.reveal[k];
                    const alpha = state.opacity[k];
                    const silk = silkId ? SILK_BY_ID[silkId] : null;
                    if (!silk || reveal <= 0.005 || alpha <= 0.01) continue;

                    const maxSeg = Math.min(90, Math.ceil(reveal * 90));
                    let prev = null;
                    for (let i = 0; i <= maxSeg; i++) {
                        const u = Math.min(i / 90, reveal);
                        const cur = evaluateRibbonSliceSample(
                            k,
                            u,
                            timeSec,
                            width,
                            height,
                            globalWeave,
                            baseHalfW
                        );
                        if (prev) {
                            fallbackSlices.push({
                                p0: prev,
                                p1: cur,
                                z: (prev.z + cur.z) * 0.5,
                                color: silk.palette.base,
                                alpha,
                            });
                        }
                        prev = cur;
                    }
                }
                fallbackSlices.sort((a, b) => a.z - b.z);
                for (const sl of fallbackSlices) {
                    hCtx.save();
                    hCtx.globalAlpha = sl.alpha * clamp(sl.p0.shade, 0.38, 1);
                    hCtx.fillStyle = sl.color;
                    hCtx.beginPath();
                    hCtx.moveTo(sl.p0.topX, sl.p0.topY);
                    hCtx.lineTo(sl.p1.topX, sl.p1.topY);
                    hCtx.lineTo(sl.p1.botX, sl.p1.botY);
                    hCtx.lineTo(sl.p0.botX, sl.p0.botY);
                    hCtx.closePath();
                    hCtx.fill();
                    hCtx.restore();
                }
            }

            rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);

        return () => {
            cancelAnimationFrame(rafId);
            resizeObserver?.disconnect();
            window.removeEventListener("resize", resizeCanvases);
            if (gl) {
                Object.values(glTextures).forEach((t) => gl.deleteTexture(t));
                if (vbo) gl.deleteBuffer(vbo);
                if (glProgram) gl.deleteProgram(glProgram);
            }
        };
    }, []);

    // Select or toggle a silk swatch
    const handleSelectSilk = (silkId) => {
        setSlots((prev) => {
            const existingIdx = prev.indexOf(silkId);
            if (existingIdx !== -1) {
                const next = [...prev];
                next[existingIdx] = null;
                return next;
            }
            const emptyIdx = prev.indexOf(null);
            if (emptyIdx !== -1) {
                const next = [...prev];
                next[emptyIdx] = silkId;
                return next;
            }
            return [prev[0], prev[1], silkId];
        });
    };

    const handleClearSlot = (slotIdx) => {
        setSlots((prev) => {
            const next = [...prev];
            next[slotIdx] = null;
            return next;
        });
    };

    const weaveBagKey = useMemo(() => {
        if (selectedCount < 3) return null;
        return `weave:${slots.join("+")}`;
    }, [selectedCount, slots]);

    const isWeaveInBag = weaveBagKey ? Boolean(bagItems[weaveBagKey]) : false;

    const handleToggleWeaveBag = () => {
        if (!weaveBagKey) return;
        const nextInBag = !isWeaveInBag;
        animStateRef.current.weaveActiveUntil = nextInBag ? performance.now() + 5000 : 0;
        setBagItems((prev) => ({
            ...prev,
            [weaveBagKey]: !prev[weaveBagKey],
        }));
    };

    const hoveredSilk = hoveredSilkId ? SILK_BY_ID[hoveredSilkId] : null;

    return (
        <section
            id="oneWeave"
            className="relative w-full overflow-hidden bg-[#faf7f2] pt-14 pb-12 text-[#1f1a17] md:pt-20 md:pb-16 select-none"
        >
            {/* Header */}
            <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
                <h2 className="font-[sans-serif] text-4xl font-semibold tracking-tight text-[#1f1a17] md:text-5xl lg:text-6xl">
                    Three silks,{" "}
                    <span className="inline-block bg-gradient-to-r from-[#4b212e] via-[#8f1d41] to-[#b55a4c] bg-clip-text text-5xl tracking-tight text-transparent md:text-6xl">
                        one weave.
                    </span>
                </h2>
            </div>

            {/* Edge-to-Edge Interactive Silk Ribbon & 3D Braid Stage */}
            <div
                ref={stageRef}
                aria-hidden="true"
                className="relative -mt-2 w-full h-[240px] sm:h-[300px] md:h-[340px] lg:h-[380px]"
            >
                <canvas
                    ref={hairlineCanvasRef}
                    className="pointer-events-none absolute inset-0 block h-full w-full"
                />
                <canvas
                    ref={glCanvasRef}
                    className="pointer-events-none absolute inset-0 block h-full w-full"
                />
            </div>

            {/* Bottom Control Dock: Legend (Left) • Swatches (Center) • Pricing & CTA (Right) */}
            <div className="relative z-10 mx-auto mt-2 max-w-[1440px] px-5 sm:px-8 md:px-12">
                <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[240px_1fr_240px] md:items-end lg:grid-cols-[270px_1fr_270px]">
                    {/* Bottom-Left: Strand Legend (I, II, III) */}
                    <div className="order-2 mx-auto w-full max-w-[280px] md:order-1 md:mx-0 md:max-w-none">
                        {ROMAN_SLOTS.map((roman, idx) => {
                            const silk = selectedSilks[idx];
                            return (
                                <div
                                    key={roman}
                                    className="flex items-center justify-between gap-3 border-b border-[#1f1a17]/10 py-2 first:pt-0 last:border-b-0 last:pb-0"
                                >
                                    <div className="flex min-w-0 items-center gap-3.5">
                                        <span
                                            className={`w-5 shrink-0 text-[11px] font-medium tracking-wider transition-colors duration-200 ${
                                                silk ? "text-[#1f1a17]/80" : "text-[#1f1a17]/35"
                                            }`}
                                        >
                                            {roman}
                                        </span>
                                        <span
                                            className={`truncate text-xs transition-colors duration-200 ${
                                                silk
                                                    ? "font-medium text-[#1f1a17]/90"
                                                    : "font-normal text-[#1f1a17]/35"
                                            }`}
                                        >
                                            {silk ? silk.name : "A thread, waiting"}
                                        </span>
                                    </div>

                                    {silk && (
                                        <button
                                            type="button"
                                            onClick={() => handleClearSlot(idx)}
                                            aria-label={`Remove ${silk.name} from strand ${roman}`}
                                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[#1f1a17]/40 transition-colors hover:bg-[#1f1a17]/10 hover:text-[#8f1d41]"
                                        >
                                            <X className="h-3 w-3" strokeWidth={2.2} />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    {/* Bottom-Center: Prompt / Hovered Silk Title & 9 Swatch Buttons */}
                    <div className="order-1 flex flex-col items-center text-center md:order-2">
                        <div className="flex min-h-[34px] items-baseline justify-center gap-2.5 px-2">
                            {hoveredSilk ? (
                                <p className="flex flex-wrap items-baseline justify-center gap-2 transition-opacity duration-200">
                                    <span className="text-lg font-normal tracking-tight text-[#1f1a17] sm:text-xl md:text-[22px]">
                                        {hoveredSilk.name}
                                    </span>
                                    <span className="text-xs font-normal tracking-wide text-[#1f1a17]/45 tabular-nums">
                                        {formatINR(hoveredSilk.price)}
                                    </span>
                                </p>
                            ) : selectedCount === 3 ? (
                                <p className="text-lg italic font-normal tracking-tight text-[#1f1a17]/85 sm:text-xl md:text-[22px]">
                                    Woven as one
                                </p>
                            ) : (
                                <p className="text-lg italic font-normal tracking-tight text-[#1f1a17]/80 sm:text-xl md:text-[22px]">
                                    Choose a silk to weave it in
                                </p>
                            )}
                        </div>

                        <div
                            role="group"
                            aria-label="Silk threads palette"
                            className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3"
                        >
                            {WEAVE_SILKS.map((silk) => {
                                const assignedSlot = slots.indexOf(silk.id);
                                const isAssigned = assignedSlot !== -1;
                                const isDimmed = selectedCount === 3 && !isAssigned;

                                return (
                                    <button
                                        key={silk.id}
                                        type="button"
                                        onClick={() => handleSelectSilk(silk.id)}
                                        onMouseEnter={() => setHoveredSilkId(silk.id)}
                                        onMouseLeave={() =>
                                            setHoveredSilkId((prev) =>
                                                prev === silk.id ? null : prev
                                            )
                                        }
                                        onFocus={() => setHoveredSilkId(silk.id)}
                                        onBlur={() =>
                                            setHoveredSilkId((prev) =>
                                                prev === silk.id ? null : prev
                                            )
                                        }
                                        aria-pressed={isAssigned}
                                        aria-label={
                                            isAssigned
                                                ? `${silk.name} woven in strand ${ROMAN_SLOTS[assignedSlot]}. Click to remove.`
                                                : `Weave ${silk.name} (${formatINR(silk.price)})`
                                        }
                                        className={`group relative h-10 w-10 rounded-full transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8f1d41] sm:h-11 sm:w-11 md:h-12 md:w-12 ${
                                            isAssigned
                                                ? "scale-100 ring-1 ring-[#1f1a17]/55 ring-offset-[3px] ring-offset-[#faf7f2] shadow-[0_6px_16px_rgba(31,26,23,0.2)]"
                                                : isDimmed
                                                ? "scale-95 opacity-35 grayscale-[60%] hover:scale-110 hover:opacity-80 hover:grayscale-0"
                                                : "shadow-[0_6px_14px_rgba(31,26,23,0.18)] hover:z-10 hover:-translate-y-0.5 hover:scale-[1.18] hover:shadow-[0_12px_22px_rgba(31,26,23,0.24)]"
                                        }`}
                                    >
                                        <span className="block h-full w-full overflow-hidden rounded-full">
                                            {swatchThumbnails[silk.id] && (
                                                <img
                                                    src={swatchThumbnails[silk.id]}
                                                    alt=""
                                                    draggable={false}
                                                    className="h-full w-full object-cover"
                                                />
                                            )}
                                        </span>

                                        {isAssigned && (
                                            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-[11px] font-semibold tracking-wider text-white backdrop-blur-[0.5px]">
                                                {ROMAN_SLOTS[assignedSlot]}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Bottom-Right: Live Price + Golden Weave CTA */}
                    <div className="order-3 flex flex-col items-center md:items-end">
                        <div className="flex items-baseline justify-end gap-2.5">
                            {rawTotal > 0 && (
                                <span className="text-xs font-normal text-[#1f1a17]/40 line-through tabular-nums sm:text-sm">
                                    {formatINR(rawTotal)}
                                </span>
                            )}
                            <span className="text-3xl font-normal leading-none tracking-tight text-[#1f1a17] tabular-nums md:text-[36px]">
                                {formatINR(animatedPrice)}
                            </span>
                        </div>

                        <div className="mt-2.5 flex min-h-[36px] items-center justify-end">
                            {selectedCount === 3 ? (
                                <button
                                    type="button"
                                    onClick={handleToggleWeaveBag}
                                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-semibold tracking-wide transition-all duration-300 active:scale-[0.98] ${
                                        isWeaveInBag
                                            ? "bg-[#1f1a17] text-[#faf7f2] shadow-[0_8px_20px_rgba(31,26,23,0.22)] hover:bg-[#332b26]"
                                            : "bg-gradient-to-b from-[#f0b429] via-[#e2a012] to-[#c98806] text-[#1f1a17] shadow-[0_8px_22px_rgba(201,136,6,0.34)] hover:brightness-105 hover:shadow-[0_12px_26px_rgba(201,136,6,0.44)]"
                                    }`}
                                >
                                    {isWeaveInBag ? (
                                        <>
                                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                                            <span>Added weave to bag</span>
                                        </>
                                    ) : (
                                        <>
                                            <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2.2} />
                                            <span>Add weave to bag</span>
                                        </>
                                    )}
                                </button>
                            ) : (
                                <p className="text-[11px] tracking-wide text-[#1f1a17]/40">
                                    {selectedCount === 0
                                        ? "3 silks to complete · 10% off"
                                        : `${3 - selectedCount} more silk${
                                              3 - selectedCount === 1 ? "" : "s"
                                          } to weave · 10% off`}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

export default OneWeave;
