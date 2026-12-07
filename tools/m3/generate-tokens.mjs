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
// Two intentional themes:
//   brand ("Lumina"): Warm editorial corporate branding (Primary Violet #3C1192 + Orange #FF7D00 for chrome;
//                     corporate colors exclusively for persona groups and persona data lines).
//   wireframe ("Wireframe"): Low-fi neutral greyscale theme for discussing features with stakeholders
//                            without design/color distraction (supports Light and Dark modes).
const THEMES = {
  brand: ["Lumina", BRAND.violet, BRAND.orange],
  wireframe: ["Wireframe", "#57606a", "#8c959f"],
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
  const KEY = THEMES[theme][1];
  const base = new SchemeTonalSpot(Hct.fromInt(argbFromHex(KEY)), isDark, contrast, "2025");
  const hue = Hct.fromInt(argbFromHex(SEED)).hue;
  const brand = theme === "brand";
  const wire = theme === "wireframe";
  const s = wire ? new DynamicScheme({
    sourceColorHct: Hct.fromInt(argbFromHex(KEY)), variant: Variant.TONAL_SPOT, contrastLevel: contrast, isDark, specVersion: "2025",
    primaryPalette: TonalPalette.fromHueAndChroma(220, 4),
    secondaryPalette: TonalPalette.fromHueAndChroma(220, 3),
    tertiaryPalette: TonalPalette.fromHueAndChroma(220, 3),
    neutralPalette: TonalPalette.fromHueAndChroma(220, 2),
    neutralVariantPalette: TonalPalette.fromHueAndChroma(220, 3),
    errorPalette: TonalPalette.fromHueAndChroma(220, 6),
  }) : !brand ? base : new DynamicScheme({
    sourceColorHct: Hct.fromInt(argbFromHex(SEED)), variant: Variant.TONAL_SPOT, contrastLevel: contrast, isDark, specVersion: "2025",
    primaryPalette: TonalPalette.fromInt(argbFromHex(SEED)),       // clickable: the brand violet
    secondaryPalette: TonalPalette.fromInt(argbFromHex(SEED)),     // selection is clickable too
    tertiaryPalette: TonalPalette.fromInt(argbFromHex(BRAND.orange)), // brand highlight accent
    neutralPalette: TonalPalette.fromHueAndChroma(hue, 3),         // warm-plum tinted neutrals
    neutralVariantPalette: TonalPalette.fromHueAndChroma(hue, 5), errorPalette: base.errorPalette,
  });
  const out = {};
  for (const r of ROLES) {
    const dc = mdc[r];
    if (!dc) throw new Error(`missing color role ${r}`);
    out[`--md-sys-color-${kebab(r)}`] = hexFromArgb(dc.getArgb(s));
  }
  // #3c1192 itself for clickable fills: buttons and links in light mode (high contrast keeps its darker
  // tone), and selection (navigation indicator, selected chips and list items, tonal buttons) in every
  // mode, with white on it (13:1). In dark mode text buttons and links use the light violet primary,
  // because #3c1192 is too dark to read on a dark surface.
  if (brand) {
    if (!isDark && contrast < 1) { out["--md-sys-color-primary"] = SEED; out["--md-sys-color-on-primary"] = "#ffffff"; }
    out["--md-sys-color-secondary-container"] = SEED; out["--md-sys-color-on-secondary-container"] = "#ffffff";
  }
  if (wire) {
    if (!isDark && contrast < 1) {
      out["--md-sys-color-primary"] = "#2d333b"; out["--md-sys-color-on-primary"] = "#ffffff";
      out["--md-sys-color-secondary-container"] = "#2d333b"; out["--md-sys-color-on-secondary-container"] = "#ffffff";
    } else if (isDark && contrast < 1) {
      out["--md-sys-color-primary"] = "#d0d7de"; out["--md-sys-color-on-primary"] = "#14171c";
      out["--md-sys-color-secondary-container"] = "#d0d7de"; out["--md-sys-color-on-secondary-container"] = "#14171c";
    }
  }
  // Custom colors (M3 "custom color groups"), harmonized toward the seed so they sit in the scheme.
  // In wireframe mode these stay monochrome greyscale so no color distracts from feature discussions.
  for (const [name, hex] of [["success", wire ? "#57606a" : "#1e8e3e"], ["warning", wire ? "#6e7781" : "#b26a00"]]) {
    const pal = wire ? TonalPalette.fromHueAndChroma(220, 4) : TonalPalette.fromInt(Blend.harmonize(argbFromHex(hex), argbFromHex(KEY)));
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
const DATA = { // Persona groups use the corporate palette exclusively (Primary Violet & Orange stay for brand chrome).
  g1: B.blue, g2: B.magenta, g3: B.teal, g4: B.amber, g5: B.lime, g6: B.yellow,
  "series-1": B.violet, "series-2": B.orange,
  "emo-1": B.blue, "emo-2": B.magenta, "emo-3": B.teal, "emo-4": B.amber, "emo-5": B.lime,
  "emo-6": B.orange, "emo-7": "#6f7a85", "emo-8": "#9c5a1c", "emo-9": "#2b3a9e", "emo-10": B.yellow,
};
const WIRE_DATA_LIGHT = {
  g1: "#2d333b", g2: "#57606a", g3: "#6e7781", g4: "#424a53", g5: "#3b434b", g6: "#768390",
  "series-1": "#2d333b", "series-2": "#6e7781",
  "emo-1": "#24292f", "emo-2": "#424a53", "emo-3": "#57606a", "emo-4": "#6e7781", "emo-5": "#32383f",
  "emo-6": "#4b5563", "emo-7": "#64748b", "emo-8": "#374151", "emo-9": "#1f2937", "emo-10": "#52525b",
};
const WIRE_DATA_DARK = {
  g1: "#e6edf3", g2: "#b1bac4", g3: "#8b949e", g4: "#cdd9e5", g5: "#adbac7", g6: "#9ca3af",
  "series-1": "#e6edf3", "series-2": "#9ca3af",
  "emo-1": "#f0f6fc", "emo-2": "#c9d1d9", "emo-3": "#b1bac4", "emo-4": "#8b949e", "emo-5": "#d0d7de",
  "emo-6": "#adbac7", "emo-7": "#9ca3af", "emo-8": "#e5e7eb", "emo-9": "#cbd5e1", "emo-10": "#a1a1aa",
};
function dataColors(dark) {
  const card = scheme("brand", dark)[dark ? "--md-sys-color-surface-container" : "--md-sys-color-surface-container-lowest"];
  return Object.fromEntries(Object.entries(DATA).map(([k, hex]) => [`--${k}`, onCard(hex, card, dark)]));
}
function wireDataColors(dark) {
  const src = dark ? WIRE_DATA_DARK : WIRE_DATA_LIGHT;
  return Object.fromEntries(Object.entries(src).map(([k, hex]) => [`--${k}`, hex]));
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
  return `/* theme "${name}": ${THEMES[name][1]} */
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
export const THEMES = ${JSON.stringify(names.map((n) => ({ id: n, label: THEMES[n][0], colors: THEMES[n].slice(1) })), null, 2)};
`;
const css = `/* Material 3 Expressive design tokens. GENERATED by tools/m3/generate-tokens.mjs, do not edit by hand.
   Color themes from the brand colors (${names.join(", ")}), dynamic color spec 2025, light and dark,
   standard, medium and high contrast. */

${block(":root", { ...shape, ...type, ...motion, ...elevation })}
/* data colors: corporate persona group colors at 3:1 or more against the cards */
${block(":root", dataColors(false))}
@media (prefers-color-scheme: dark) {
${indent(block(':root:not([data-theme="light"])', dataColors(true)))}
}
${block(':root[data-theme="dark"]', dataColors(true))}
/* wireframe data colors: monochrome greyscale so feature discussions stay distraction-free */
${block(':root[data-palette="wireframe"]', wireDataColors(false))}
@media (prefers-color-scheme: dark) {
${indent(block(':root[data-palette="wireframe"]:not([data-theme="light"])', wireDataColors(true)))}
}
${block(':root[data-palette="wireframe"][data-theme="dark"]', wireDataColors(true))}
${names.map((n, i) => themeCss(n, i === 0)).join("\n")}
${block(":root", shapeVars)}
${loadingKeyframes}`;
writeFileSync(OUT, css);
writeFileSync(fileURLToPath(new URL("../../uxa/web/m3-shapes.js", import.meta.url)), shapesJs);
writeFileSync(fileURLToPath(new URL("../../frontend/src/themes.gen.ts", import.meta.url)), themesJs);
console.log(`wrote ${OUT}, m3-shapes.js and frontend/src/themes.gen.ts (themes: ${names.join(", ")})`);
