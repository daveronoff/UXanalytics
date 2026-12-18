// The tooltip on every [data-tip] element (evidence markers, bars, chart points), shown on hover and focus.
const tip = document.getElementById("tip") as HTMLElement;
let el: HTMLElement | null = null, w = 0, h = 0, x = 0, y = 0, raf = 0;

function place(px: number, py: number) {
  tip.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, px + 12))}px`;
  tip.style.top = `${py - h - 10 < 8 ? py + 18 : py - h - 10}px`;
}
function show(target: HTMLElement, px: number, py: number) {
  if (el !== target || tip.hidden) {
    el = target;
    tip.textContent = target.dataset.tip ?? "";
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    w = r.width;
    h = r.height;
  }
  place(px, py);
}
function hide() {
  el = null;
  if (raf) { cancelAnimationFrame(raf); raf = 0; }
  tip.hidden = true;
}
const tipTarget = (t: EventTarget | null) => (t as Element | null)?.closest?.<HTMLElement>("[data-tip]") ?? null;

export function initTooltip() {
  document.addEventListener("pointerover", (e) => {
    const t = tipTarget(e.target);
    if (t) show(t, e.clientX, e.clientY);
    else if (el) hide();
  });
  document.addEventListener("pointermove", (e) => {
    if (!el) return;
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (el) place(x, y); });
  });
  document.addEventListener("pointerout", (e) => { if (el && !tipTarget((e as PointerEvent).relatedTarget)) hide(); });
  document.addEventListener("focusin", (e) => {
    const t = tipTarget(e.target);
    if (t) { const r = t.getBoundingClientRect(); show(t, r.left, r.bottom + 4); }
  });
  document.addEventListener("focusout", hide);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide(); });
}
