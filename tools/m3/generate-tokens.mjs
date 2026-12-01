// Generates uxa/web/m3-tokens.css: the Material 3 Expressive design tokens the UI is built on.
//
//   cd tools/m3 && npm install && npm run tokens            (seed from SEED below)
//   node generate-tokens.mjs '#8a4fff'                       (try another seed color)
//
// Color: Material Color Utilities, dynamic color spec 2025 (the M3 Expressive color spec),
//        tonal-spot scheme, light and dark, plus harmonized custom colors for success and warning.
// Motion: the M3 Expressive spring tokens (spatial and effects, fast/default/slow) turned into
//        CSS linear() easings with matching durations, so CSS transitions follow the real springs.
// Shape, type, elevation and state layers: the M3 token tables, written out as custom properties.
// The output is committed, so running the app never needs Node.

import { writeFileSync } from "node:fs";
import { register } from "node:module";
import { fileURLToPath } from "node:url";

// material-color-utilities 0.4.0 ships a few ESM imports without the ".js" extension, which Node
// refuses. This resolve hook retries such imports with ".js" added.
register("data:text/javascript," + encodeURIComponent(`
  export async function resolve(spec, ctx, next) {
    try { return await next(spec, ctx); }
    catch (e) { if (spec.startsWith(".") && !spec.endsWith(".js")) return next(spec + ".js", ctx); throw e; }
  }`));
const {
  argbFromHex, hexFromArgb, Hct, SchemeTonalSpot, MaterialDynamicColors, TonalPalette, Blend,
} = await import("@material/material-color-utilities");

const SEED = process.argv[2] || "#1b5e86"; // the product's existing accent blue
const OUT = fileURLToPath(new URL("../../uxa/web/m3-tokens.css", import.meta.url));

// ---------------------------------------------------------------- color
const ROLES = [
  "primary", "onPrimary", "primaryContainer", "onPrimaryContainer", "inversePrimary",
  "primaryFixed", "primaryFixedDim", "onPrimaryFixed", "onPrimaryFixedVariant",
  "secondary", "onSecondary", "secondaryContainer", "onSecondaryContainer",
  "secondaryFixed", "secondaryFixedDim", "onSecondaryFixed", "onSecondaryFixedVariant",
  "tertiary", "onTertiary", "tertiaryContainer", "onTertiaryContainer",
  "tertiaryFixed", "tertiaryFixedDim", "onTertiaryFixed", "onTertiaryFixedVariant",
  "error", "onError", "errorContainer", "onErrorContainer",
  "background", "onBackground", "surface", "onSurface", "surfaceVariant", "onSurfaceVariant",
  "surfaceDim", "surfaceBright", "surfaceContainerLowest", "surfaceContainerLow", "surfaceContainer",
  "surfaceContainerHigh", "surfaceContainerHighest", "inverseSurface", "inverseOnSurface",
  "outline", "outlineVariant", "shadow", "scrim", "surfaceTint",
];
const kebab = (s) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const mdc = typeof MaterialDynamicColors.primary === "object" ? MaterialDynamicColors : new MaterialDynamicColors();

function scheme(isDark, contrast = 0) {
  const s = new SchemeTonalSpot(Hct.fromInt(argbFromHex(SEED)), isDark, contrast, "2025");
  const out = {};
  for (const r of ROLES) {
    const dc = mdc[r];
    if (!dc) throw new Error(`missing color role ${r}`);
    out[`--md-sys-color-${kebab(r)}`] = hexFromArgb(dc.getArgb(s));
  }
  // Custom colors (M3 "custom color groups"), harmonized toward the seed so they sit in the scheme.
  for (const [name, hex] of [["success", "#1e8e3e"], ["warning", "#b26a00"]]) {
    const pal = TonalPalette.fromInt(Blend.harmonize(argbFromHex(hex), argbFromHex(SEED)));
    const t = isDark ? [80, 20, 30, 90] : [40, 100, 90, 10];
    out[`--md-sys-color-${name}`] = hexFromArgb(pal.tone(t[0]));
    out[`--md-sys-color-on-${name}`] = hexFromArgb(pal.tone(t[1]));
    out[`--md-sys-color-${name}-container`] = hexFromArgb(pal.tone(t[2]));
    out[`--md-sys-color-on-${name}-container`] = hexFromArgb(pal.tone(t[3]));
  }
  return out;
}

// ---------------------------------------------------------------- motion (springs -> CSS)
// Damped harmonic oscillator from 0 to 1, unit mass. Returns a CSS linear() easing and the
// time it takes to settle within 0.1% of the target.
function spring(damping, stiffness) {
  const w0 = Math.sqrt(stiffness);
  const x = (t) => {
    if (damping < 1) {
      const wd = w0 * Math.sqrt(1 - damping * damping);
      return 1 - Math.exp(-damping * w0 * t) * (Math.cos(wd * t) + (damping * w0 / wd) * Math.sin(wd * t));
    }
    return 1 - Math.exp(-w0 * t) * (1 + w0 * t); // critically damped
  };
  let settle = 0;
  for (let t = 0; t < 5; t += 0.001) if (Math.abs(1 - x(t)) > 0.001) settle = t;
  const n = damping < 1 ? 40 : 16;
  const pts = Array.from({ length: n + 1 }, (_, i) => +x((settle * i) / n).toFixed(4));
  pts[n] = 1;
  return { easing: `linear(${pts.join(", ")})`, ms: Math.round(settle * 1000) };
}
// M3 Expressive motion scheme (m3.material.io/styles/motion/overview/specs)
const SPRINGS = {
  "spatial-fast": [0.6, 800], "spatial-default": [0.8, 380], "spatial-slow": [0.8, 200],
  "effects-fast": [1, 3800], "effects-default": [1, 1600], "effects-slow": [1, 800],
};
const motion = {};
for (const [name, [d, k]] of Object.entries(SPRINGS)) {
  const s = spring(d, k);
  motion[`--md-sys-motion-spring-${name}`] = s.easing;
  motion[`--md-sys-motion-spring-${name}-duration`] = `${s.ms}ms`;
}
Object.assign(motion, {
  // classic easing tokens, for the few places a spring doesn't fit (looping indicators)
  "--md-sys-motion-easing-emphasized": "cubic-bezier(0.2, 0, 0, 1)",
  "--md-sys-motion-easing-emphasized-decelerate": "cubic-bezier(0.05, 0.7, 0.1, 1)",
  "--md-sys-motion-easing-emphasized-accelerate": "cubic-bezier(0.3, 0, 0.8, 0.15)",
  "--md-sys-motion-easing-standard": "cubic-bezier(0.2, 0, 0, 1)",
});

// ---------------------------------------------------------------- shape (M3 Expressive corner scale)
const shape = {
  "--md-sys-shape-corner-none": "0px", "--md-sys-shape-corner-extra-small": "4px",
  "--md-sys-shape-corner-small": "8px", "--md-sys-shape-corner-medium": "12px",
  "--md-sys-shape-corner-large": "16px", "--md-sys-shape-corner-large-increased": "20px",
  "--md-sys-shape-corner-extra-large": "28px", "--md-sys-shape-corner-extra-large-increased": "32px",
  "--md-sys-shape-corner-extra-extra-large": "48px", "--md-sys-shape-corner-full": "9999px",
};

// ---------------------------------------------------------------- typography (M3 type scale + emphasized)
const TYPE = { // size/line-height px, weight, tracking px; emphasized = same metrics, heavier weight
  "display-large": [57, 64, 400, -0.25], "display-medium": [45, 52, 400, 0], "display-small": [36, 44, 400, 0],
  "headline-large": [32, 40, 400, 0], "headline-medium": [28, 36, 400, 0], "headline-small": [24, 32, 400, 0],
  "title-large": [22, 28, 400, 0], "title-medium": [16, 24, 500, 0.15], "title-small": [14, 20, 500, 0.1],
  "body-large": [16, 24, 400, 0.5], "body-medium": [14, 20, 400, 0.25], "body-small": [12, 16, 400, 0.4],
  "label-large": [14, 20, 500, 0.1], "label-medium": [12, 16, 500, 0.5], "label-small": [11, 16, 500, 0.5],
};
const type = {
  "--md-ref-typeface-brand": '"Roboto Flex", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
  "--md-ref-typeface-plain": '"Roboto Flex", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
};
for (const [n, [size, lh, w, tr]] of Object.entries(TYPE)) {
  const fam = n.startsWith("display") || n.startsWith("headline") ? "brand" : "plain";
  type[`--md-sys-typescale-${n}-font`] = `var(--md-ref-typeface-${fam})`;
  type[`--md-sys-typescale-${n}-size`] = `${size}px`;
  type[`--md-sys-typescale-${n}-line-height`] = `${lh}px`;
  type[`--md-sys-typescale-${n}-weight`] = `${w}`;
  type[`--md-sys-typescale-${n}-tracking`] = `${tr}px`;
  type[`--md-sys-typescale-emphasized-${n}-weight`] = `${w + 200}`;
}

// ---------------------------------------------------------------- elevation and state layers
const elevation = {
  "--md-sys-elevation-level0": "none",
  "--md-sys-elevation-level1": "0 1px 2px 0 rgb(0 0 0 / .3), 0 1px 3px 1px rgb(0 0 0 / .15)",
  "--md-sys-elevation-level2": "0 1px 2px 0 rgb(0 0 0 / .3), 0 2px 6px 2px rgb(0 0 0 / .15)",
  "--md-sys-elevation-level3": "0 1px 3px 0 rgb(0 0 0 / .3), 0 4px 8px 3px rgb(0 0 0 / .15)",
  "--md-sys-elevation-level4": "0 2px 3px 0 rgb(0 0 0 / .3), 0 6px 10px 4px rgb(0 0 0 / .15)",
  "--md-sys-elevation-level5": "0 4px 4px 0 rgb(0 0 0 / .3), 0 8px 12px 6px rgb(0 0 0 / .15)",
  "--md-sys-state-hover-state-layer-opacity": "8%", "--md-sys-state-focus-state-layer-opacity": "10%",
  "--md-sys-state-pressed-state-layer-opacity": "10%", "--md-sys-state-dragged-state-layer-opacity": "16%",
};

// ---------------------------------------------------------------- expressive shapes
// Polar approximations of shapes from the M3 Expressive shape library: r(t) = R (1 + a cos(n t)),
// first lobe pointing up. Used as CSS masks (--md-shape-*), as SVG clip paths for persona avatars
// (m3-shapes.js), and as clip-path polygons for the morphing loading indicator.
const SHAPES = { // name: [lobes, amplitude]
  "circle": [0, 0], "cookie-12": [12, 0.05], "cookie-9": [9, 0.08], "clover-4": [4, 0.2],
  "triangle": [3, 0.14], "pentagon": [5, 0.1], "soft-burst": [10, 0.1], "cookie-4": [4, 0.1],
  "pill": [2, 0.22], "sunny": [8, 0.07], "oval": [2, 0.12],
};
const polar = ([n, a], steps, map) => Array.from({ length: steps }, (_, i) => {
  const t = (2 * Math.PI * i) / steps - Math.PI / 2;
  const r = (1 + a * Math.cos(n * (t + Math.PI / 2))) / (1 + a);
  return map(Math.cos(t) * r, Math.sin(t) * r);
});
const svgPath = (s) => `M${polar(s, 96, (x, y) => `${(32 + 32 * x).toFixed(1)} ${(32 + 32 * y).toFixed(1)}`).join("L")}Z`;
const shapeVars = {};
for (const [name, s] of Object.entries(SHAPES)) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><path d='${svgPath(s)}'/></svg>`;
  shapeVars[`--md-shape-${name}`] = `url("data:image/svg+xml,${svg.replace(/</g, "%3C").replace(/>/g, "%3E")}")`;
}
// Loading indicator: the seven-shape morph sequence of the M3 Expressive loading indicator.
const LOADING = ["soft-burst", "cookie-9", "pentagon", "pill", "sunny", "cookie-4", "oval"];
const poly = (s) => `polygon(${polar(SHAPES[s], 48, (x, y) => `${(50 + 50 * x).toFixed(1)}% ${(50 + 50 * y).toFixed(1)}%`).join(", ")})`;
const ease = spring(...SPRINGS["spatial-fast"]).easing;
const loadingKeyframes = `@keyframes md-loading-morph {
${[...LOADING, LOADING[0]].map((s, i) =>
  `  ${((100 * i) / LOADING.length).toFixed(2)}% { clip-path: ${poly(s)}; transform: rotate(${i * 140}deg);${i < LOADING.length ? ` animation-timing-function: ${ease};` : ""} }`).join("\n")}
}
`;
const shapesJs = `/* Material 3 Expressive shapes (polar approximations) for SVG clip paths, viewBox 0 0 64 64.
   GENERATED by tools/m3/generate-tokens.mjs, do not edit by hand. */
const M3_SHAPES = ${JSON.stringify(Object.fromEntries(Object.entries(SHAPES).map(([k, s]) => [k, svgPath(s)])), null, 0).replace(/","/g, '",\n  "').replace("{", "{\n  ").replace(/}$/, "\n}")};
`;

// ---------------------------------------------------------------- write
const block = (sel, obj) => `${sel} {\n${Object.entries(obj).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
const light = scheme(false), dark = scheme(true);
// M3 contrast levels: standard (0), medium (0.5), high (1). Chosen in the app's theme settings
// (data-contrast on <html>); data-theme forces light or dark, otherwise the system setting applies.
const LEVELS = { medium: 0.5, high: 1 };
const diff = (a, b) => Object.fromEntries(Object.entries(a).filter(([k, v]) => b[k] !== v));
const lightC = Object.entries(LEVELS).map(([n, c]) => block(`:root[data-contrast="${n}"]`, diff(scheme(false, c), light))).join("\n");
const darkC = (sel) => Object.entries(LEVELS).map(([n, c]) => block(`${sel}[data-contrast="${n}"]`, diff(scheme(true, c), dark))).join("\n");
const indent = (t) => t.replace(/^(?=.)/gm, "  ").trimEnd();
const css = `/* Material 3 Expressive design tokens. GENERATED by tools/m3/generate-tokens.mjs, do not edit by hand.
   Seed color ${SEED}, tonal-spot scheme, dynamic color spec 2025, standard, medium and high contrast. */

${block(":root", { ...shape, ...type, ...motion, ...elevation })}
${block(":root", { "color-scheme": "light", ...light })}
${lightC}
@media (prefers-color-scheme: dark) {
${indent(block(':root:not([data-theme="light"])', { "color-scheme": "dark", ...dark }))}
${indent(darkC(':root:not([data-theme="light"])'))}
}
${block(':root[data-theme="dark"]', { "color-scheme": "dark", ...dark })}
${darkC(':root[data-theme="dark"]')}
${block(":root", shapeVars)}
${loadingKeyframes}`;
writeFileSync(OUT, css);
writeFileSync(fileURLToPath(new URL("../../uxa/web/m3-shapes.js", import.meta.url)), shapesJs);
console.log(`wrote ${OUT} and m3-shapes.js (seed ${SEED})`);
