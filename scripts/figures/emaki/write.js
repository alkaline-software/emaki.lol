/**
 * How a frame writes to the page. A frame draws the whole figure, but most
 * of it stands where it stood: a write that changes nothing still costs the
 * browser a layout and a repaint of the element, so each of these keeps
 * what it last wrote and writes again only when it differs. Everything a
 * frame touches goes through them.
 */

const LAST = Symbol("last");
/** Whether `v` is new for `k` on `el`, kept as the last. */
const fresh = (el, k, v) => {
  const was = (el[LAST] ??= Object.create(null));
  if (was[k] === v) return false;
  was[k] = v;
  return true;
};

/** An attribute. */
export const attr = (el, k, v) => { if (fresh(el, k, v)) el.setAttribute(k, v); };
/** A style; a number, an opacity mostly, to a thousandth, past which nobody sees. */
export const style = (el, k, v) => {
  const s = typeof v === "number" ? String(+v.toFixed(3)) : v;
  if (fresh(el, "style." + k, s)) el.style[k] = s;
};
/**
 * Brings `el` over the others in its parent that show, and leaves it where
 * it is when none stands over it: a node moved is a node made again, its
 * shapes with it and its transitions from the start, unless the browser can
 * move it whole (`moveBefore`).
 */
export const raise = (el) => {
  let n = el.nextElementSibling;
  while (n && n.style.display === "none") n = n.nextElementSibling;
  if (!n) return;
  const p = el.parentNode;
  if (p.moveBefore) p.moveBefore(el, null); else p.appendChild(el);
};
