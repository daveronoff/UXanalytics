// Generates uxa/web/m3-tokens.css: the Material 3 Expressive design tokens the UI is built on.
//
//   cd tools/m3 && npm install && npm run tokens
//
// Color: Material Color Utilities, dynamic color spec 2025 (the M3 Expressive color spec), the same
//        engine as the Material Theme Builder. One color scheme per theme in THEMES below, each in light
//        and dark and in three contrast levels, plus harmonized custom colors for success and warning.
//        The themes come from the brand colors: "brand" sets primary, secondary and tertiary key colors
//        the way the Theme Builder's custom colors do; the others are tonal-spot schemes from one seed.
//        Data colors (persona groups, chart series, persona lines) are the brand colors at a tone that
//        keeps 3:1 contrast against the cards in light and dark; they do not change with the theme.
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
  argbFromHex, hexFromArgb, Hct, SchemeTonalSpot, MaterialDynamicColors, TonalPalette, Blend, DynamicScheme, Variant,
} = await import("@material/material-color-utilities");

const BRAND = { violet: "#3c1192", orange: "#ff7d00", blue: "#4A96D2", teal: "#4BBECF", lime: "#C8D400",
  magenta: "#DB5197", amber: "#F7A600", yellow: "#FFDD00" };
// Color rule (David, 2026-12-01): clickable elements are the brand violet in every theme; decorative
// elements (icons, badges, markers) take the theme's own color. So each theme is the violet scheme with
// its accent color as tertiary key color, and surfaces tinted by the accent (Brand: by the violet).
// name: [label, accent color]; the first one is the default
const THEMES = {
  brand: ["Brand", BRAND.orange],
  blue: ["Blue", BRAND.blue], teal: ["Teal", BRAND.teal], magenta: ["Magenta", BRAND.magenta],
  amber: ["Amber", BRAND.amber], lime: ["Lime", BRAND.lime],
};
const SEED = BRAND.violet;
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

function scheme(theme, isDark, contrast = 0) {
  const ACCENT = THEMES[theme][1];
  const base = new SchemeTonalSpot(Hct.fromInt(argbFromHex(SEED)), isDark, contrast, "2025");
  const tint = theme === "brand" ? base : new SchemeTonalSpot(Hct.fromInt(argbFromHex(ACCENT)), isDark, contrast, "2025");
  const s = new DynamicScheme({
    sourceColorHct: Hct.fromInt(argbFromHex(SEED)), variant: Variant.TONAL_SPOT, contrastLevel: contrast, isDark, specVersion: "2025",
    primaryPalette: TonalPalette.fromInt(argbFromHex(SEED)),
    // a violet secondary with more chroma than tonal spot gives, so filled tonal elements read as violet
    secondaryPalette: TonalPalette.fromHueAndChroma(Hct.fromInt(argbFromHex(SEED)).hue, 36),
    tertiaryPalette: TonalPalette.fromInt(argbFromHex(ACCENT)), neutralPalette: tint.neutralPalette,
    neutralVariantPalette: tint.neutralVariantPalette, errorPalette: base.errorPalette,
  });
  const out = {};
  for (const r of ROLES) {
    const dc = mdc[r];
    if (!dc) throw new Error(`missing color role ${r}`);
    out[`--md-sys-color-${kebab(r)}`] = hexFromArgb(dc.getArgb(s));
  }
  // Fidelity: the brand violet itself wherever the scheme puts a dark violet fill. Light primary
  // (standard and medium contrast; high contrast stays darker), and any secondary container dark enough
  // to carry white text (light medium/high contrast, and dark mode). #3c1192 has 13:1 against white.
  {
    if (!isDark && contrast < 1) { out["--md-sys-color-primary"] = SEED; out["--md-sys-color-on-primary"] = "#ffffff"; }
    const sc = Hct.fromInt(argbFromHex(out["--md-sys-color-secondary-container"]));
    if (sc.tone < 50) { out["--md-sys-color-secondary-container"] = SEED; out["--md-sys-color-on-secondary-container"] = "#ffffff"; }
  }
  // Accent for decorative elements: the theme color itself where it stands out from the cards
  // (2:1, raised to 3:1 and 4.5:1 with the contrast setting), a "strong" variant at 3:1 or more for
  // icons that carry meaning, a container tint, and a fill (the raw color) with legible text on it.
  const card = out[isDark ? "--md-sys-color-surface-container" : "--md-sys-color-surface-container-lowest"];
  const ah = Hct.fromInt(argbFromHex(ACCENT));
  out["--uxa-accent"] = onCard(ACCENT, card, isDark, contrast >= 1 ? 4.5 : contrast > 0 ? 3 : 2);
  out["--uxa-accent-strong"] = onCard(ACCENT, card, isDark, contrast >= 1 ? 4.5 : 3);
  out["--uxa-accent-container"] = hexFromArgb(Hct.from(ah.hue, Math.min(ah.chroma, 40), isDark ? 28 : 92).toInt());
  out["--uxa-on-accent-container"] = hexFromArgb(Hct.from(ah.hue, Math.min(ah.chroma, 40), isDark ? 90 : 20).toInt());
  out["--uxa-accent-fill"] = ACCENT;
  out["--uxa-on-accent-fill"] = ratio(argbFromHex(ACCENT), 0xff000000) >= ratio(argbFromHex(ACCENT), 0xffffffff) ? "#1d1b20" : "#ffffff";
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

// ---------------------------------------------------------------- data colors
// WCAG contrast of two colors; a brand color is moved in HCT tone (hue and chroma kept) until it
// reaches 3:1 against the card surface, the minimum for graphics.
const lum = (argb) => { const c = [16, 8, 0].map((sh) => { const v = ((argb >> sh) & 255) / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function onCard(hex, card, dark, min = 3) {
  const h = Hct.fromInt(argbFromHex(hex));
  let tone = h.tone;
  for (let i = 0; i < 100 && ratio(Hct.from(h.hue, h.chroma, tone).toInt(), argbFromHex(card)) < min; i++) tone += dark ? 1 : -1;
  return hexFromArgb(Hct.from(h.hue, h.chroma, tone).toInt());
}
const B = BRAND;
const DATA = { // persona groups, a second chart series, and the persona lines of the emotion curve
  g1: B.violet, g2: B.orange, g3: B.teal, g4: B.magenta, "series-2": B.orange,
  "emo-1": B.violet, "emo-2": B.blue, "emo-3": B.lime, "emo-4": B.orange, "emo-5": B.magenta,
  "emo-6": B.amber, "emo-7": B.teal, "emo-8": "#6f7a85", "emo-9": "#9c5a1c", "emo-10": "#2b3a9e",
};
function dataColors(dark) {
  const card = scheme("brand", dark)[dark ? "--md-sys-color-surface-container" : "--md-sys-color-surface-container-lowest"];
  return Object.fromEntries(Object.entries(DATA).map(([k, hex]) => [`--${k}`, onCard(hex, card, dark)]));
}

// ---------------------------------------------------------------- write
const block = (sel, obj) => `${sel} {\n${Object.entries(obj).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
const light = scheme("brand", false), dark = scheme("brand", true);
// M3 contrast levels: standard (0), medium (0.5), high (1). Chosen in the app's theme settings
// (data-contrast on <html>); data-theme forces light or dark, otherwise the system setting applies;
// data-palette picks one of THEMES (none = the first). Each theme repeats the full cascade with one
// more attribute in its selectors, so it wins over the default at every step.
const LEVELS = { medium: 0.5, high: 1 };
const diff = (a, b) => Object.fromEntries(Object.entries(a).filter(([k, v]) => b[k] !== v));
const indent = (t) => t.replace(/^(?=.)/gm, "  ").trimEnd();
function themeCss(name, first) {
  const r = first ? ":root" : `:root[data-palette="${name}"]`;
  const L = scheme(name, false), D = scheme(name, true);
  const lightC = Object.entries(LEVELS).map(([n, c]) => block(`${r}[data-contrast="${n}"]`, diff(scheme(name, false, c), L))).join("\n");
  const darkC = (sel) => Object.entries(LEVELS).map(([n, c]) => block(`${sel}[data-contrast="${n}"]`, diff(scheme(name, true, c), D))).join("\n");
  return `/* theme "${name}": ${[SEED, THEMES[name][1]].join(", ")} */
${block(r, first ? { "color-scheme": "light", ...L } : L)}
${lightC}
@media (prefers-color-scheme: dark) {
${indent(block(`${r}:not([data-theme="light"])`, first ? { "color-scheme": "dark", ...D } : D))}
${indent(darkC(`${r}:not([data-theme="light"])`))}
}
${block(`${r}[data-theme="dark"]`, first ? { "color-scheme": "dark", ...D } : D)}
${darkC(`${r}[data-theme="dark"]`)}`;
}
const names = Object.keys(THEMES);
const themesJs = `/* The color themes in m3-tokens.css, for the theme menu. GENERATED by tools/m3/generate-tokens.mjs. */
export const THEMES = ${JSON.stringify(names.map((n) => ({ id: n, label: THEMES[n][0], colors: [SEED, THEMES[n][1]] })), null, 2)};
`;
const css = `/* Material 3 Expressive design tokens. GENERATED by tools/m3/generate-tokens.mjs, do not edit by hand.
   Color themes from the brand colors (${names.join(", ")}), dynamic color spec 2025, light and dark,
   standard, medium and high contrast. */

${block(":root", { ...shape, ...type, ...motion, ...elevation })}
/* data colors: brand colors at 3:1 or more against the cards */
${block(":root", dataColors(false))}
@media (prefers-color-scheme: dark) {
${indent(block(':root:not([data-theme="light"])', dataColors(true)))}
}
${block(':root[data-theme="dark"]', dataColors(true))}
${names.map((n, i) => themeCss(n, i === 0)).join("\n")}
${block(":root", shapeVars)}
${loadingKeyframes}`;
writeFileSync(OUT, css);
writeFileSync(fileURLToPath(new URL("../../uxa/web/m3-shapes.js", import.meta.url)), shapesJs);
writeFileSync(fileURLToPath(new URL("../../frontend/src/themes.gen.ts", import.meta.url)), themesJs);
console.log(`wrote ${OUT}, m3-shapes.js and frontend/src/themes.gen.ts (themes: ${names.join(", ")})`);
