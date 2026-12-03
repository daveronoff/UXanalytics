// Generates uxa/web/icons.js from Material Symbols (Rounded, weight 400, outlined and filled).
//
//   cd tools/m3 && npm install && npm run icons
//
// The app and the server refer to icons by the short names below (the keys), so data such as
// personas.yaml keeps working; the values are Material Symbols names (fonts.google.com/icons).
// Only the icons listed here are written out, as inline SVG paths: no icon font to download.

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ICONS = {
  "users": "group",
  "user": "person",
  "flask-conical": "science",
  "circle-dot": "adjust",
  "circle-dashed": "radio_button_unchecked",
  tag: "sell",
  close: "close",
  heart: "favorite",
  "circle-alert": "error",
  "cloud-sync": "cloud_sync",
  undo: "undo",
  "filter-x": "filter_alt_off",
  "microscope": "biotech",
  "test-tube": "labs",
  "pipette": "colorize",
  "shopping-cart": "shopping_cart",
  "shield-check": "verified_user",
  "factory": "factory",
  "stethoscope": "stethoscope",
  "briefcase": "work",
  "graduation-cap": "school",
  "trending-up": "trending_up",
  "trending-down": "trending_down",
  "triangle-alert": "warning",
  "search": "search",
  "search-x": "search_off",
  "target": "target",
  "hash": "numbers",
  "route": "route",
  "clock": "schedule",
  "calendar": "calendar_today",
  "monitor": "desktop_windows",
  "smartphone": "mobile",
  "tablet": "tablet",
  "globe": "language",
  "mail": "mail",
  "share-2": "share",
  "link": "link",
  "bot": "smart_toy",
  "megaphone": "campaign",
  "compass": "explore",
  "map": "map",
  "flag": "flag",
  "circle-check": "check_circle",
  "circle-x": "cancel",
  "mouse-pointer-click": "ads_click",
  "undo-2": "undo",
  "file-x": "scan_delete",
  "bug": "bug_report",
  "lightbulb": "lightbulb",
  "sparkles": "stars_2",
  "building-2": "apartment",
  "landmark": "account_balance",
  "receipt": "receipt_long",
  "file-text": "description",
  "book-open": "menu_book",
  "life-buoy": "support",
  "wrench": "build",
  "award": "workspace_premium",
  "activity": "vital_signs",
  "gauge": "speed",
  "layers": "layers",
  "smile": "sentiment_satisfied",
  "meh": "sentiment_neutral",
  "frown": "sentiment_dissatisfied",
  "arrow-up-right": "north_east",
  "arrow-down-right": "south_east",
  "arrow-right": "arrow_forward",
  "minus": "remove",
  "eye": "visibility",
  "door-open": "door_open",
  "log-out": "logout",
  "rocket": "rocket_launch",
  "info": "info",
  "lock": "lock",
  "dna": "genetics",
  "hospital": "local_hospital",
  "code": "code",
  "content-copy": "content_copy",
  "bell": "notifications",
  "play": "play_circle",
  "send": "send",
  "construction": "construction",
  "task-alt": "task_alt",
  "build": "build",
  "monitor-smartphone": "devices",
  "user-check": "how_to_reg",
  "arrow-drop-up": "arrow_drop_up",
  "open-in-new": "open_in_new",
  "refresh": "refresh",
  "history": "history",
  "palette": "palette",
  "chart-line": "show_chart",
  "chart-column": "bar_chart",
  "filter": "filter_alt",
  "list-checks": "checklist",
  "hand-helping": "volunteer_activism",
  "message-circle-question": "contact_support",
  "package": "package_2",
  "presentation": "co_present",
  "id-card": "id_card",
  "badge-check": "verified",
  "user-round-search": "person_search",
  "notebook-pen": "edit_note",
  "syringe": "syringe",
  "beaker": "experiment",
  "scan-eye": "frame_inspect",
  "workflow": "account_tree",
  "server": "dns",
  "upload": "upload",
  "file-check": "task",
  "database": "database",
  "ban": "block",
  "badge": "badge",
  "circle": "circle",
  "dot": "fiber_manual_record",
  "download": "download",
  "group": "category",
  "pill": "pill",
  "quote": "format_quote",
  "repeat": "repeat",
  "share": "ios_share",
  "x": "close",
  "file": "draft",
  "type": "title",
  // app shell
  "menu": "menu", "menu-open": "menu_open", "check": "check", "theme-auto": "brightness_auto",
  "light-mode": "light_mode", "dark-mode": "dark_mode", "contrast": "contrast", "arrow-drop-down": "arrow_drop_down",
  "settings": "settings", "arrow-back": "arrow_back",
  // reporting, marketing and accounts
  "star": "star", "printer": "print", "account": "account_circle", "user-plus": "person_add", "user-cog": "manage_accounts",
  "key": "key", "login": "login", "web": "web", "table": "table_view", "pencil": "edit", "delete": "delete", "event-note": "event_note", "chevron-down": "keyboard_arrow_down", "chevron-up": "keyboard_arrow_up", "add": "add"
};

// Filled variants, for icons that can show a selected state (the section tabs).
const FILLED = ["gauge", "users", "route", "target", "triangle-alert", "trending-up", "lightbulb", "building-2", "link", "shield-check"];

const require = createRequire(import.meta.url);
const root = join(dirname(require.resolve("@material-symbols/svg-400/package.json")), "rounded");
const path = (file) => {
  const f = join(root, `${file}.svg`);
  if (!existsSync(f)) throw new Error(`no Material Symbol "${file}"`);
  const d = readFileSync(f, "utf8").match(/<path d="([^"]+)"/);
  if (!d) throw new Error(`no path in ${file}`);
  return d[1];
};
const out = {}, fill = {};
for (const [k, v] of Object.entries(ICONS)) out[k] = path(v);
for (const k of FILLED) fill[k] = path(`${ICONS[k]}-fill`);
const { version } = JSON.parse(readFileSync(join(root, "..", "package.json"), "utf8"));

const js = `/* Icons: Material Symbols Rounded (https://fonts.google.com/icons), Apache License 2.0, Copyright Google LLC.
   GENERATED by tools/m3/generate-icons.mjs from @material-symbols/svg-400 ${version}, do not edit by hand.
   ICON(name, cls, filled) returns an inline SVG; filled uses the filled style (selected states, M3). */
const ICON_PATHS = ${JSON.stringify(out, null, 0).replace(/","/g, '",\n"')};
const ICON_PATHS_FILL = ${JSON.stringify(fill, null, 0).replace(/","/g, '",\n"')};
function ICON(name, cls = "", filled = false) {
  const d = (filled && ICON_PATHS_FILL[name]) || ICON_PATHS[name] || ICON_PATHS.info;
  return \`<svg class="ico \${cls}" viewBox="0 -960 960 960" fill="currentColor" aria-hidden="true"><path d="\${d}"/></svg>\`;
}
`;
writeFileSync(fileURLToPath(new URL("../../uxa/web/icons.js", import.meta.url)), js);
console.log(`wrote uxa/web/icons.js: ${Object.keys(ICONS).length} icons from Material Symbols ${version}`);
