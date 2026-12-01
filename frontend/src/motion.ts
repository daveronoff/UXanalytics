// Material 3 motion patterns the views share.
//  - Fade through between top-level sections (CSS: .m3-fade-through, set by the dashboard's render()).
//  - Container transform from a list item into the detail it opens, with the View Transitions API.
//    Browsers without it, and people who prefer reduced motion, get the plain update.

type VT = { finished: Promise<void> };
type DocVT = Document & { startViewTransition?: (cb: () => Promise<void> | void) => VT };

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Morph `from` into the element matching `to` once `update` has drawn the next state. */
export function containerTransform(from: Element | null | undefined, update: () => void, to: string) {
  const doc = document as DocVT;
  if (!(from instanceof HTMLElement) || !doc.startViewTransition || reduced()) { update(); return; }
  const root = document.documentElement;
  const target = () => document.querySelector<HTMLElement>(to);
  from.style.viewTransitionName = "uxa-container";
  root.dataset.vt = "";
  const t = doc.startViewTransition(async () => {
    from.style.viewTransitionName = "";
    update();
    await (document.querySelector("#app > *") as unknown as { updateComplete?: Promise<unknown> } | null)?.updateComplete;
    const el = target();
    if (el) el.style.viewTransitionName = "uxa-container";
  });
  t.finished.finally(() => { delete root.dataset.vt; const el = target(); if (el) el.style.viewTransitionName = ""; });
}
