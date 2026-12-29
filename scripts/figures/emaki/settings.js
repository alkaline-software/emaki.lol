import { Cam, fit, lerp, proj, rad } from "hairline/core/iso.ts";
import { spring, stepS } from "hairline/core/motion.ts";
import { disposer, mk, pointer, register } from "hairline/core/stage.ts";
import { MARKS, aim, draw, element, pen } from "./window.js";
import { ICONS } from "./icons.js";
import { inside, keep, shift } from "./layout.js";
import { icon, value } from "./composer.js";
import { style } from "./write.js";

/**
 * One section of Emaki's settings window, on its own (Settings): the
 * section's groups as the app lays them out (`workbench/settings.rs`), a
 * card of rows each, a name at the left and its control at the right, on
 * the pane's ground, with no window round it. Ten figures: General, Fonts'
 * two pages, Fonts and Size, Writing, Files, Conversation, Agents,
 * Terminal, Devices and Shortcuts; About is not drawn.
 *
 * A click or a tap works a control as the app's does, and nothing else
 * changes: a switch's knob slides and its track fills with the accent, a
 * choice's plate slides to the segment, an accent's ring moves to its
 * disc and its name under Accent, a face's tile is chosen, its arrow gone
 * once it is here, a size steps a point (under Custom only, as the app's), a
 * dropdown turns to its next value, a button flashes, a side's choice
 * moves the picture's pieces to their sides, and a shortcut
 * pressed waits for new keys until a click elsewhere. A control under
 * the pointer darkens; what hangs on a switch (the check's language) dims
 * while it is off and takes no click.
 * Leaving keeps what was set. The pointer turns the pane a little, as
 * every figure on the docs pages (window.js, SLIGHT).
 *
 * A section of several pages (Shortcuts: the window's commands, a file's
 * and a PDF's, and the raw editor's) draws them on one pane, each tagged
 * with its page, and shows the one its control at the head chooses.
 *
 * Its frame is the composer's (260 across there, 280 here; v up), laid
 * out from the top down: a row at y is drawn at v = -y.
 */

export const W = 280;
const SLAB = 4, S = 1.4, REST_AZ = 0, REST_K = 0.05;
/** The card's edges, a row's name's start, the controls' right edge and the widest control's start. */
export const M = 12, L = 20, R = W - 20;
const C0 = 107;
/** A row's height, one with a line under its name, and the sizes of a name, a group's head, a line and a choice. */
const RH = 22, RH2 = 28;
export const TS = 6.2, HS = 5.6, SS = 5.2, CS = 5.6;

export const box = (u0, y0, u1, y1) => [u0, -y1, u1, -y0];
export const ring = (p, u0, y0, u1, y1, r, cls, w = 1.2) => p.ring(u0, -y1, u1, -y0, r, cls, w);
export const text = (p, u, y, str, s, cls, w = 1.4) => p.text(u, -y, str, s, cls, w);
export const hl = (p, u0, u1, y, cls = "nf lo", w = 0.8) => p.h(u0, u1, -y, cls, w);
export const line = (p, pts, cls, w = 1.4) => p.line(pts.map(([u, y]) => [u, -y]), cls, w);
/** An agent's mark, the app's own icon (MARKS, window.js), `s` across about (u, y), in the agent's color; in a choice, or `rest`, quiet until it is the one chosen, as the app's are. */
export const mark = (p, agent, u, y, s, w = 1, rest = false) => p.mark(u, -y, MARKS[agent], s, "emk-mark emk-" + agent + (rest ? " emk-rest" : ""), w);

/** One of the app's icons (ICONS) about (u, y), `s` across, in the controls' quiet ink. */
export const glyph = (p, name, u, y, s = 6, w = 1.6, cls = "nf emk-ico emk-icon") => p.mark(u, -y, ICONS[name], s, cls, w);
/** Words' widths in the wordmark's face, semibold, per unit of size (measured at 100 in Optima), for what stands beside one. */
const WIDE = {
  System: 3.06, Light: 2.17, Dark: 2.17, "Match window": 6.53, "Built-in": 3.22, "The System’s": 5.57, Rendered: 4.17, Raw: 1.87,
  "Claude Code": 5.61, Codex: 2.78, Antigravity: 4.79, "Antigravity CLI": 6.57, Handles: 3.56, Buttons: 3.33, Hidden: 3.22, Files: 1.93, Terminal: 3.79, Outline: 3.33, Layout: 2.9,
  Connect: 3.9, Disconnect: 5.35, Window: 3.69, Editor: 2.61, Model: 2.78, "Choose…": 4.05, "Download All": 6.05, Aptos: 2.5, "Stand-ins": 4, "Open Fonts": 5.1, "13 pt": 2.4,
  "Default (Haiku 4.5)": 8.48, "Default (GPT-6-Luna)": 9.5, "Default (Gemini Helium)": 10.6, "Open Sharing Settings": 9.9, shfmt: 2.75, StyLua: 3.1, Prettier: 3.4,
  R: 0.61, Python: 3.06, Rust: 1.89, Go: 1.33, "C and C++": 4.71, Shell: 2.11, Lua: 1.56, TypeScript: 4.59, JavaScript: 4.32, JSON: 2.44, Markdown: 4.71, TOML: 2.74, "CSS and SCSS": 6, "HTML and Vue": 6.58, YAML: 2.61, GraphQL: 4.1,
};
export const wide = (word, s = CS) => (WIDE[word] ?? word.length * 0.5) * s;
/** An icon's room beside a word, and the gap between them. */
const IS = 6, IG = 2;
/** A word with what stands before it, the two about (u, y): an icon by its name, or an agent's mark. */
const led = (p, u, y, word, name, cls = "emk-text emk-mid", w = 1.6) => {
  const x = u - (IS + IG + wide(word)) / 2;
  if (MARKS[name]) mark(p, name, x + IS / 2, y, 5, w); else glyph(p, name, x + IS / 2, y, IS, w);
  text(p, x + IS + IG + wide(word) / 2, y, word, CS, cls, w);
};
/** A choice's segment: its word after its icon, as the app draws a choice of a few. */
const seg = (word, name) => [word, (p, u, y) => led(p, u, y, word, name)];

/**
 * A control: its own group, its prims, the springs that move it, and the
 * places a click finds it. `frame` puts its moving parts where its springs
 * are; `live` says whether it takes a click now, and `look` that it only
 * answers the pointer over it.
 */
export function control(parent, build) {
  const g = mk("g", { class: "emk-ctl" }, parent);
  const c = { g, prims: [], springs: [], hits: [], frame: () => {}, live: () => true };
  const add = (p) => p.out.map((q) => { element(q, g); c.prims.push(q); return q; });
  build(c, add);
  return c;
}
export const press = () => spring(0, { k: 90, c: 16, eps: 0.004 });
export const flash = (sp) => { sp.x = 1; sp.t = 0; };

/** A switch, its right end at `u1`: the track fills with the accent and the knob slides. */
function toggle(parent, yc, on, set, u1 = R) {
  return control(parent, (c, add) => {
    const p = pen();
    ring(p, u1 - 17, yc - 4.8, u1, yc + 4.8, 4.8, "emk-track");
    ring(p, u1 - 17, yc - 4.8, u1, yc + 4.8, 4.8, "emk-fill-accent");
    p.dot(0, -yc, 3.3, "dot emk-knob", 1.5);
    const [, fill, knob] = add(p);
    const amt = spring(on ? 1 : 0, { k: 220, c: 26, eps: 0.002 });
    c.springs.push(amt);
    c.frame = () => { style(fill.el, "opacity", amt.x); knob.u = lerp(u1 - 12.2, u1 - 4.8, amt.x); };
    c.hits.push({ r: box(u1 - 19, yc - 6.5, u1 + 1, yc + 6.5), act: () => { on = !on; amt.t = on ? 1 : 0; set?.(on); return on ? "on" : "off"; } });
  });
}

/**
 * A choice of a few, its plate sliding to the one picked. A segment is a
 * word, or a drawing: `[name, (p, u, yc) => …]`, as a word after its icon
 * is (`seg`).
 */
export function choice(parent, u0, u1, yc, words, idx, set, h = 12) {
  return control(parent, (c, add) => {
    const p = pen(), n = words.length, sw = (u1 - u0 - 2) / n;
    ring(p, u0, yc - h / 2, u1, yc + h / 2, 3.2, "emk-track");
    ring(p, 0, 0, 1, 1, 2.6, "emk-segplate", 1.3);
    const [, plate] = add(p);
    const labels = words.map((word, i) => {
      const lp = pen(), u = u0 + 1 + (i + 0.5) * sw;
      if (typeof word === "string") text(lp, u, yc, word, CS, "emk-text emk-mid", 1.6);
      else word[1](lp, u, yc);
      return add(lp);
    });
    const pos = spring(idx, { k: 200, c: 24, eps: 0.002 });
    c.springs.push(pos);
    c.frame = () => {
      plate.r = box(u0 + 1 + pos.x * sw, yc - h / 2 + 1, u0 + 1 + (pos.x + 1) * sw, yc + h / 2 - 1);
      labels.forEach((qs, i) => qs.forEach((q) => { if (q.t === "text") q.el.classList.toggle("emk-lit", i === idx); else if (q.t === "path") { if (q.cls.includes("emk-icon")) q.el.classList.toggle("emk-lit-ico", i === idx); else q.el.classList.toggle("emk-rest", i !== idx); } }));
    };
    words.forEach((word, i) => c.hits.push({ r: box(u0 + 1 + i * sw, yc - h / 2, u0 + 1 + (i + 1) * sw, yc + h / 2), act: () => { idx = i; pos.t = i; set?.(i); return typeof word === "string" ? word : word[0]; } }));
  });
}

/** A segment showing a pair in the order its choice sets it: each its icon and its name. */
const pair = (a, b) => (p, u, y) => {
  const w = ([word]) => IS + IG + wide(word), all = w(a) + w(b) + 9;
  led(p, u - all / 2 + w(a) / 2, y, ...a);
  p.dot(u - all / 2 + w(a) + 4.5, -y, 0.55, "dot m", 1.6);
  led(p, u + all / 2 - w(b) / 2, y, ...b);
};

/**
 * A key on its cap, as the app draws a shortcut: a small plate, the sign
 * or letter in its middle, `w` wide. A shortcut's caps stand in a row, a
 * chord's strokes parted.
 */
const CAP = 7.2, CAP_GAP = 1.2;
function cap(p, u, yc, sign, w = CAP) {
  ring(p, u, yc - CAP / 2, u + w, yc + CAP / 2, 1.6, "emk-cap", 1.2);
  text(p, u + w / 2, yc + 0.2, sign, 4.6, "emk-text emk-mid emk-cap-t", 1.6);
}
/** The caps of a shortcut, written as the Mac has it, right-aligned to `u1`; a space parts a chord's strokes. */
function caps(p, u1, yc, keys) {
  // F5 and the like are one cap: a key named by letters.
  const list = keys.split(" ").map((k) => (/^F\d+$/.test(k) ? [[k, 9.5]] : [...k].map((sg) => [sg, CAP])));
  let total = 0;
  list.forEach((st, i) => { st.forEach(([, w]) => { total += w + CAP_GAP; }); if (i) total += 3; });
  let u = u1 - total + CAP_GAP;
  list.forEach((st, i) => {
    if (i) u += 3;
    st.forEach(([sg, w]) => { cap(p, u, yc, sg, w); u += w + CAP_GAP; });
  });
  return [u1 - total + CAP_GAP, u1];
}

/** A button, a pill with its word, after its icon where it has one: it flashes when pressed. */
function button(parent, u0, u1, yc, word, cls = "", name = null) {
  return control(parent, (c, add) => {
    const p = pen();
    ring(p, u0, yc - 6, u1, yc + 6, 6, "emk-press");
    ring(p, u0, yc - 6, u1, yc + 6, 6, "nf emk-btnline" + (cls ? " " + cls : ""));
    const said = "emk-text emk-lit emk-mid" + (cls ? " " + cls + "-t" : "");
    if (name) led(p, (u0 + u1) / 2, yc, word, name, said); else text(p, (u0 + u1) / 2, yc, word, CS, said, 1.6);
    const [wash] = add(p);
    const fl = press();
    c.springs.push(fl);
    c.frame = () => { style(wash.el, "opacity", fl.x); };
    c.hits.push({ r: box(u0, yc - 6, u1, yc + 6), act: () => { flash(fl); return word; } });
  });
}

/** The same, as wide as its word, its right end at `u1`. */
const pill = (parent, u1, yc, word, name) => button(parent, u1 - (IS + IG + wide(word) + 15), u1, yc, word, "", name);

/** The button a card is for, filled with the accent, its word on it: it flashes when pressed. */
export function primary(parent, u0, u1, yc, word, name = null) {
  return control(parent, (c, add) => {
    const p = pen();
    ring(p, u0, yc - 6, u1, yc + 6, 6, "emk-fill-accent");
    ring(p, u0, yc - 6, u1, yc + 6, 6, "emk-press");
    text(p, (u0 + u1) / 2 + (name ? (IS + IG) / 2 : 0), yc, word, CS, "emk-text emk-mid emk-on-accent", 1.6);
    if (name) glyph(p, name, (u0 + u1) / 2 - (IG + wide(word)) / 2, yc, IS, 1.6, "nf emk-icon emk-on-accent-ico");
    const [, wash] = add(p);
    const fl = press();
    c.springs.push(fl);
    c.frame = () => { style(wash.el, "opacity", fl.x); };
    c.hits.push({ r: box(u0, yc - 6, u1, yc + 6), act: () => { flash(fl); return word; } });
  });
}

/** A value to read and type on another computer, in the code face at the row's right, and the copy button after it. */
function copyable(parent, base, yc, value) {
  text(base, R - 13, yc, value, SS, "emk-text emk-aa-mono emk-end", 1.4);
  return control(parent, (c, add) => {
    const p = pen(), u = R - 4.5;
    ring(p, u - 5, yc - 5, u + 5, yc + 5, 2, "emk-press");
    glyph(p, "copy", u, yc, 6.2, 1.3);
    const [wash] = add(p);
    const fl = press();
    c.springs.push(fl);
    c.frame = () => { style(wash.el, "opacity", fl.x); };
    c.hits.push({ r: box(u - 6, yc - 6, u + 6, yc + 6), act: () => { flash(fl); return "Copied " + value; } });
  });
}

/**
 * A computer's Credentials, as the app draws them in its row: a pill, the
 * key and an arrow, which slides a drawer out to its right and turns the
 * arrow round; the drawer holds three agents' marks and GitHub's (Pi signs in nowhere from here),
 * each on a round plate with a badge at its top right, a tick while it
 * is signed in there and a warning's mark while not, and one not
 * installed pale. A mark that can be signed in from here is a button,
 * which flashes when pressed; the Antigravity CLI is signed in on that
 * computer's own screen and presses nothing. Shut, the pill wears a
 * warning's dot while one waits to be signed in. `marks` is a list of
 * [key, name, state]: "in", "out" or "none".
 */
function credentials(parent, u, yc, marks, open0) {
  const made = [];
  const sp = spring(open0 ? 1 : 0, { k: 160, c: 22, eps: 0.002 });
  const waits = marks.some(([, , st]) => st === "out");
  made.push(control(parent, (c, add) => {
    const p = pen(), u1 = u + 17;
    ring(p, u, yc - 5.5, u1, yc + 5.5, 5.5, "emk-press");
    ring(p, u, yc - 5.5, u1, yc + 5.5, 5.5, "nf emk-btnline");
    glyph(p, "key", u + 5.5, yc, 5.4);
    line(p, [[u + 11, yc - 2], [u + 13, yc], [u + 11, yc + 2]], "nf emk-ico", 1.6);
    line(p, [[u + 13, yc - 2], [u + 11, yc], [u + 13, yc + 2]], "nf emk-ico", 1.6);
    p.dot(u1 - 2, -(yc - 4), 1.5, "dot emk-fill-ochre", 1.8);
    const [wash, , , shut, opened, dot] = add(p);
    const fl = press();
    c.springs.push(fl, sp);
    c.frame = () => {
      style(wash.el, "opacity", fl.x);
      style(shut.el, "opacity", 1 - sp.x);
      style(opened.el, "opacity", sp.x);
      style(dot.el, "opacity", waits ? 1 - sp.x : 0);
    };
    c.hits.push({ r: box(u, yc - 5.5, u1, yc + 5.5), act: () => { flash(fl); sp.t = sp.t > 0.5 ? 0 : 1; return sp.t ? "Credentials" : ""; } });
  }));
  marks.forEach(([k, name, st], i) => made.push(control(parent, (c, add) => {
    const p = pen(), mu = u + 26 + i * 12;
    ring(p, mu - 5, yc - 5, mu + 5, yc + 5, 5, "emk-press");
    if (st === "out" && k !== "antigravity") ring(p, mu - 5, yc - 5, mu + 5, yc + 5, 5, "nf emk-btnline");
    mark(p, k, mu, yc, 5, 1.6);
    if (st !== "none") p.dot(mu + 3.6, -(yc - 3.6), 1.5, "dot emk-fill-" + (st === "in" ? "sage" : "ochre"), 1.8);
    const [wash] = add(p);
    const fl = press();
    c.springs.push(fl);
    c.frame = () => {
      style(wash.el, "opacity", fl.x);
      style(c.g, "opacity", sp.x * (st === "none" ? 0.3 : 1));
      style(c.g, "transform", `translateX(${((1 - sp.x) * -8).toFixed(2)}px)`);
    };
    c.live = () => sp.x > 0.5;
    if (st === "out" && k !== "antigravity") c.hits.push({ r: box(mu - 5, yc - 5, mu + 5, yc + 5), act: () => { flash(fl); return "Signing in to " + name; } });
  })));
  return made;
}

/** A round button with its icon alone, as the app's bin, pencil and cross: it flashes when pressed; `off`, pale and pressing nothing. */
function round(parent, u, yc, name, word, off = false) {
  return control(parent, (c, add) => {
    const p = pen();
    ring(p, u - 5, yc - 5, u + 5, yc + 5, 5, "emk-press");
    ring(p, u - 5, yc - 5, u + 5, yc + 5, 5, "nf emk-btnline");
    glyph(p, name, u, yc, name === "close" ? 4 : 5.4);
    const [wash] = add(p);
    const fl = press();
    c.springs.push(fl);
    c.live = () => !off;
    c.frame = () => { style(wash.el, "opacity", fl.x); };
    c.hits.push({ r: box(u - 5.5, yc - 5.5, u + 5.5, yc + 5.5), act: () => { if (off) return null; flash(fl); return word; } });
  });
}
/** A computer, as its row marks it: the app's desktop, and a dot of how its link stands. */
function computer(p, u, yc, tint) {
  glyph(p, "desktop", u, yc + 0.6, 9.4, 1.3);
  p.dot(u + 4.4, -(yc + 3.2), 1.7, "dot emk-fill-" + tint, 1.4);
}

/**
 * The seven accents as discs from `u0`, `gap` apart, the one chosen with a
 * ring in it that moves to the disc pressed; `set` is told which.
 */
export function swatches(parent, u0, gap, yc, set) {
  return control(parent, (c, add) => {
    let at = 0;
    const p = pen();
    ACCENTS.forEach(([, tint], i) => p.dot(u0 + 5.5 + i * gap, -yc, 5.4, "dot emk-fill-" + tint, 1.4));
    ACCENTS.forEach(([, , pale]) => ring(p, 0, 0, 1, 1, 1, "nf emk-swring" + (pale ? " emk-pale" : ""), 1.6));
    const rings = add(p).slice(ACCENTS.length);
    const amts = ACCENTS.map((_, i) => spring(i === at ? 1 : 0, { k: 200, c: 22, eps: 0.002 }));
    c.springs.push(...amts);
    c.frame = () => ACCENTS.forEach((_, i) => {
      const u = u0 + 5.5 + i * gap, r = 3.4 * amts[i].x;
      rings[i].r = box(u - r, yc - r, u + r, yc + r); rings[i].rad = r;
      style(rings[i].el, "display", amts[i].x > 0.03 ? "" : "none");
    });
    ACCENTS.forEach(([name], i) => c.hits.push({ r: box(u0 + i * gap, yc - 6.5, u0 + 11 + i * gap, yc + 6.5), act: () => { at = i; amts.forEach((a, j) => { a.t = j === i ? 1 : 0; }); set(i); return name; } }));
  });
}

/** A size: a step down, the number on its plate with "pt" after it, a step up; the steps only under Custom. */
function stepper(parent, yc, get, set, live) {
  return control(parent, (c, add) => {
    const p = pen(), u0 = R - 66;
    ring(p, u0, yc - 6, R, yc + 6, 3.2, "emk-track");
    ring(p, u0 + 2, yc - 4.6, u0 + 14, yc + 4.6, 2, "emk-press");
    ring(p, R - 14, yc - 4.6, R - 2, yc + 4.6, 2, "emk-press");
    ring(p, u0 + 21, yc - 4.6, u0 + 39, yc + 4.6, 2, "emk-segplate", 1.3);
    hl(p, u0 + 5.5, u0 + 10.5, yc, "nf emk-step", 1.6);
    hl(p, R - 10.5, R - 5.5, yc, "nf emk-step", 1.6);
    line(p, [[R - 8, yc - 2.5], [R - 8, yc + 2.5]], "nf emk-step", 1.6);
    text(p, u0 + 30, yc, String(get()), CS, "emk-text emk-lit emk-mid", 1.8);
    text(p, u0 + 42, yc, "pt", SS, "emk-text", 1.6);
    const [, down, up, plate, s0, s1, s2, num] = add(p);
    const fd = press(), fu = press();
    c.springs.push(fd, fu);
    c.frame = () => {
      style(down.el, "opacity", fd.x); style(up.el, "opacity", fu.x);
      const on = live();
      style(plate.el, "opacity", on ? 1 : 0);
      [s0, s1, s2].forEach((q) => q.el.classList.toggle("emk-quiet", !on));
      if (num.el.textContent !== String(get())) num.el.textContent = String(get());
    };
    const step = (d, fl) => () => { if (!live()) return null; set(get() + d); flash(fl); return get() + " pt"; };
    c.hits.push({ r: box(u0, yc - 6, u0 + 16, yc + 6), act: step(-1, fd) }, { r: box(R - 16, yc - 6, R, yc + 6), act: step(1, fu) });
  });
}

/** A dropdown the width of a control: its icon, its value, the chevrons; a click turns it to the next value, which slides in. */
function dropdown(parent, yc, kind, lists, which, live) {
  return control(parent, (c, add) => {
    const p = pen();
    ring(p, C0, yc - 6, R, yc + 6, 3.2, "emk-field");
    icon(p, kind, C0 + 8, -yc);
    line(p, [[R - 9, yc - 1.2], [R - 7, yc - 3], [R - 5, yc - 1.2]], "nf emk-ico", 1.6);
    line(p, [[R - 9, yc + 1.2], [R - 7, yc + 3], [R - 5, yc + 1.2]], "nf emk-ico", 1.6);
    add(p);
    // every list's every value, each shown only while it is the one
    const vals = {};
    for (const k in lists) vals[k] = lists[k].map(([word, tint]) => { const vp = pen(); value(vp, C0 + 15, -yc, word, tint, CS, 1.6); return add(vp); });
    const idx = Object.fromEntries(Object.keys(lists).map((k) => [k, 0]));
    const slide = spring(0, { k: 160, c: 22, eps: 0.004 });
    c.springs.push(slide);
    if (live) c.live = live;
    c.frame = () => {
      const k = which();
      for (const kk in vals) vals[kk].forEach((qs, i) => qs.forEach((q) => {
        const on = kk === k && i === idx[kk];
        style(q.el, "display", on ? "" : "none");
        if (on) { q.v = -yc + slide.x * 3; style(q.el, "opacity", 1 - slide.x); }
      }));
    };
    c.hits.push({ r: box(C0, yc - 6, R, yc + 6), act: () => { const k = which(); idx[k] = (idx[k] + 1) % lists[k].length; slide.x = 1; slide.t = 0; return lists[k][idx[k]][0]; } });
  });
}

/**
 * A face's tile: its sample over its name, both about its middle; the one
 * chosen washed, its edge in the accent. `own` is the custom tile, which
 * opens the system's faces in the app: up and down chevrons at its right.
 * A face not carried has an arrow at its corner until it is chosen, which
 * brings it.
 */
function faceTile(parent, u0, y0, u1, y1, sample, cls, name, i, pick, own = false, here = true) {
  return control(parent, (c, add) => {
    const p = pen(), yc = (y0 + y1) / 2;
    ring(p, u0, y0, u1, y1, 3, "emk-tilewash");
    ring(p, u0, y0, u1, y1, 3, "nf emk-tileline");
    ring(p, u0, y0, u1, y1, 3, "nf emk-acc", 1.3);
    text(p, u0 + 5, yc - 4.5, sample, cls === "emk-aa-mono" ? 5 : cls.includes("cjk") ? 7.2 : 9, "emk-text " + cls.replace(" cjk", ""), 1.6);
    text(p, u0 + 5, yc + 8.5, name, SS, "emk-text", 1.6);
    if (own) {
      line(p, [[u1 - 7, yc + 7.5], [u1 - 5.5, yc + 6], [u1 - 4, yc + 7.5]], "nf emk-ico", 1.6);
      line(p, [[u1 - 7, yc + 9.5], [u1 - 5.5, yc + 11], [u1 - 4, yc + 9.5]], "nf emk-ico", 1.6);
    }
    if (!here) glyph(p, "download", u1 - 5.6, y0 + 6, 4.8);
    const made = add(p), [wash, , edge, , label] = made, arrow = here ? null : made[made.length - 1];
    const amt = spring(pick.at === i ? 1 : 0, { k: 200, c: 24, eps: 0.002 }), away = spring(0, { k: 200, c: 24, eps: 0.002 });
    c.springs.push(amt, away);
    c.frame = () => {
      if (arrow) { if (pick.at === i || pick.all) away.t = 1; style(arrow.el, "opacity", 1 - away.x); }
      amt.t = pick.at === i ? 1 : 0;
      style(wash.el, "opacity", amt.x); style(edge.el, "opacity", amt.x);
      label.el.classList.toggle("emk-lit", pick.at === i);
    };
    c.hits.push({ r: box(u0, y0, u1, y1), act: () => { pick.at = i; return name; } });
  });
}

/**
 * The page a section draws on: its groups' heads and cards down the pane,
 * the rules between a card's rows, and the controls in them.
 */
function pane() {
  let y = 8;
  const base = pen(), rows = [];
  const api = {
    get y() { return y; },
    set y(v) { y = v; },
    /** The page being laid out, tagged on what it draws (`tag`), and the page showing; null for a section of one. */
    page: null,
    current: null,
    tag: (from) => base.out.slice(from).forEach((q) => { q.page = api.page; }),
    /** What a click on nothing, and the pointer leaving, tell the section. */
    miss: [],
    gone: [],
    gap: (n) => { y += n; },
    head: (word) => { text(base, L - 1.5, y + 5, word, HS, "emk-text emk-head", 0.8); y += 12; },
    /** A card of rows: each `[height, name, line or null, (yc) => control(s)]`. */
    card: (list, pad = 0) => {
      const top = y;
      // the card under its rows, so its ground never covers their words
      ring(base, M, top, W - M, top + 2 * pad + list.reduce((n, r) => n + r[0], 0), 5, "nf emk-cardg", 0.6);
      let at = y + pad;
      list.forEach(([h, name, sub, make], i) => {
        const yc = at + h / 2;
        if (i) hl(base, M, W - M, at);
        if (name && sub) { text(base, L, yc - 3.4, name, TS, "emk-text emk-row", 1); if (typeof sub === "string") text(base, L, yc + 4.4, sub, SS, "emk-text", 1); }
        else if (name) text(base, L, yc, name, TS, "emk-text emk-row", 1);
        if (make) rows.push({ yc, make, sub, page: api.page });
        at += h;
      });
      y = at + pad + 10;
    },
    base, rows,
  };
  return api;
}

/** The commands Settings, Shortcuts lists, a page each: the window's, a file's and a PDF's, and the raw editor's, with their keys as the app writes them (shortcuts.rs, file-view's shortcuts.rs). */
const SHORTCUTS = [
  [
    ["Sessions", [["Home", "⌘⇧H"], ["Search", "⌘K"], ["Open a Project", "⌘O"], ["New Session Here", "⌘T"], ["New Branch…", "⌘⇧N"], ["All Sessions", "⌘L"], ["Agents", "⌘E"], ["Usage", "⌘⇧U"], ["Reopen Tab", "⌘⇧T"], ["Refresh", "⌘R"]]],
    ["Panels", [["Sidebar", "⌘⇧B"], ["Files", "⌘⇧F"], ["Shell Terminal", "⌘⇧S"], ["Outline", "⌘⇧O"], ["Layout Switch", "⌘⇧L"], ["Git Changes", "⌘⇧G"], ["Editor Switch", "⌘⌥S"]]],
  ],
  [
    ["File", [["Save As…", "⌘⌥⇧S"], ["Export…", "⌘⇧E"], ["Print…", "⌘P"], ["Navigation", "⌘⌥N"], ["Wrap Lines", "⌥Z"], ["Zoom In", "⌘="], ["Zoom Out", "⌘-"], ["Reset Zoom", "⌘0"]]],
    ["PDF", [["Next Page", "⌥↓"], ["Previous Page", "⌥↑"], ["Back", "⌘["], ["Forward", "⌘]"], ["Go to Page", "⌘⌥G"], ["Whole Page", "⌘⌥0"], ["Rotate Left", "⌘⌥L"], ["Rotate Right", "⌘⌥R"], ["Two Pages", "⌘⌥2"], ["Bookmark This Page", "⌘D"], ["Dark Pages", "⌘⌥I"], ["Mark Up", "⌘⇧A"], ["Highlight", "⌘⇧Y"], ["Underline", "⌘⌥U"], ["Strikethrough", "⌘⌥X"]]],
  ],
  [
    ["Lines", [["Delete Line", "⌃⇧K"], ["Duplicate Line", "⌘⇧D"], ["Move Line Up", "⌘⌃↑"], ["Move Line Down", "⌘⌃↓"], ["Insert Line After", "⌘↩"], ["Insert Line Before", "⌘⇧↩"], ["Join Lines", "⌘⇧J"], ["Sort Lines", "F5"], ["Expand to Line", "⌘L"]]],
    ["Text", [["Toggle Comment", "⌘/"], ["Block Comment", "⌘⌥/"], ["Upper Case", "⌘K ⌘U"], ["Lower Case", "⌘K ⌘L"], ["Select Next Match", "⌘D"], ["Select All Matches", "⌘⇧L"], ["Add Caret Above", "⌘⌥↑"], ["Add Caret Below", "⌘⌥↓"], ["Use Selection for Find", "⌘E"], ["Go to Line", "⌃G"], ["Jump to Bracket", "⌃M"], ["Fold", "⌘⌥["], ["Unfold", "⌘⌥]"]]],
  ],
];
/** Model calls: what each agent's sessions are asked of, Default first, named with the agent's fast model as the app's pill names it, then the agent's own list; the names follow the agents' releases. */
const HELPERS = {
  claude: [["Default (Haiku 4.5)", ""], ["Haiku 5.5", ""], ["Sonnet 5.6", ""], ["Opus 5.6", ""], ["Fable 5.2", ""]],
  codex: [["Default (GPT-6-Luna)", ""]],
  antigravity: [["Default (Gemini Helium)", ""], ["Gemini 4 Neon", ""]],
};

/** Text Size's presets, as the app's (`TextSizes`): conversation, composer, rendered editor, raw editor, terminal. */
const PRESETS = [[15, 13, 14, 12, 12], [16, 15, 15, 13, 13], [18, 16, 17, 15, 15]];
const PLACES = ["Conversation", "Composer", "Rendered editor", "Raw editor", "Terminal"];
/** The seven accents, Emaki's own first, each its name, its color (css/theme.scss, `--ac-*`) and whether that is pale, so what is on it is dark. */
export const ACCENTS = [["Periwinkle", "accent"], ["Leaf", "ac-leaf"], ["Rose", "ac-rose"], ["Gold", "ac-gold", true], ["Teal", "ac-teal"], ["Orchid", "ac-orchid"], ["Peach", "ac-peach", true]];
/** The agents, in the app's order, with their names. */
const AGENT_NAMES = [["claude", "Claude Code"], ["codex", "Codex"], ["antigravity", "Antigravity CLI"], ["pi", "Pi"]];
/** New sessions: each agent's lists, the first the value shown at rest: its automatic mode, and the agent's default model and effort. Pi has no modes. */
const AGENT_LISTS = {
  mode: { claude: [["Auto", "ochre"], ["Manual", "muted"], ["Accept edits", "mauve"], ["Plan", "slate"]], codex: [["Approve for Me", "sage"], ["Ask for Approval", ""], ["Read Only", ""], ["Plan", ""], ["Full Access", ""]], antigravity: [["Auto", "mauve"], ["Default", ""], ["Accept edits", ""], ["Plan", ""]], pi: [["None", ""]] },
  model: { claude: [["Default", ""], ["Fable 5.2", ""], ["Opus 5.6", ""], ["Sonnet 5.6", ""], ["Haiku 5.5", ""]], codex: [["Default", ""]], antigravity: [["Default", ""], ["Gemini 4 Neon", ""], ["Gemini 4 Carbon", ""], ["Gemini 4 Hydrogen", ""]], pi: [["Default", ""]] },
  effort: { claude: [["Default", ""], ["Low", "ochre"], ["Medium", "sage"], ["High", "accent"], ["Extra high", "mauve"], ["Max", "max"]], codex: [["Default", ""]], antigravity: [["Default", ""], ["Low", ""], ["Medium", ""], ["High", ""]], pi: [["Default", ""], ["Off", ""], ["Minimal", ""], ["Low", ""], ["Medium", ""], ["High", ""]] },
};
/** The languages Format on save covers, in the app's order, each with its formatter and, for one a computer may lack, how its button brings it: fetched here, or had from its own page. */
const FORMATTERS = [
  ["R", "Air"], ["Python", "Ruff"], ["Rust", "rustfmt"], ["Go", "gofmt"], ["C and C++", "clang-format"], ["Shell", "shfmt", "download"], ["Lua", "StyLua", "download"], ["TypeScript", "dprint"],
  ["JavaScript", "dprint"], ["JSON", "dprint"], ["Markdown", "dprint"], ["TOML", "dprint"], ["CSS and SCSS", "Prettier", "external"], ["HTML and Vue", "Prettier", "external"], ["YAML", "Prettier", "external"], ["GraphQL", "Prettier", "external"],
];

/** A field at a row's right, what it asks for in it while it is empty. */
function field(pn, g, yc, hint) {
  const p = pen();
  ring(p, C0, yc - 6, R, yc + 6, 3.2, "emk-field");
  text(p, C0 + 7, yc, hint, CS, "emk-text", 1.4);
  p.out.forEach((q) => { element(q, g); pn.base.out.push(q); });
  return [];
}

/** Each section's groups, laid out on `pn`, its controls made into `g`. */
const SECTIONS = {
  general(pn, g) {
    let accent = 0;
    pn.head("You");
    pn.card([
      [RH, "Picture", null, (yc) => {
        const p = pen();
        p.dot(C0 + 6.6, -yc, 6.4, "dot emk-avatar", 1.4);
        p.dot(C0 + 6.6, -(yc - 1.8), 2.1, "dot emk-fill-plate", 1.6);
        ring(p, C0 + 2.4, yc + 1.4, C0 + 10.8, yc + 5.8, 3, "emk-fill-plate", 1.6);
        p.out.forEach((q) => { element(q, g); pn.base.out.push(q); });
        return button(g, C0 + 18, C0 + 64, yc, "Choose…", "", "image");
      }],
      [RH, "Name", null, (yc) => field(pn, g, yc, "Your name")],
    ]);
    pn.gap(4);
    pn.head("Appearance");
    pn.card([
      [RH, "Theme", null, (yc) => choice(g, C0, R, yc, [seg("System", "desktop"), seg("Light", "sun"), seg("Dark", "moon")], 0)],
      [RH2, "Accent", true, (yc) => {
        const names = control(g, (c, add) => {
          const p = pen();
          ACCENTS.forEach(([name]) => text(p, L, yc + 4.4, name, SS, "emk-text", 1));
          const words = add(p), amts = ACCENTS.map((_, i) => spring(i === accent ? 1 : 0, { k: 200, c: 22, eps: 0.002 }));
          c.springs.push(...amts);
          c.frame = () => words.forEach((q, i) => { amts[i].t = i === accent ? 1 : 0; style(q.el, "opacity", amts[i].x); });
        });
        return [names, swatches(g, C0, (R - C0 - 11) / 6, yc, (i) => { accent = i; })];
      }],
    ]);
    pn.gap(4);
    pn.head("App");
    pn.card([
      // The round button puts the panel's pinned folders back, pale while none is pinned.
      [RH, "File browser", null, (yc) => { const c = round(g, C0 - 9, yc, "rotate", "Reset Pinned Folders", true); return [c, choice(g, C0, R, yc, [seg("Built-in", "folderOpen"), seg("The System’s", "desktop")], 0)]; }],
      [RH, "Keep the display on while a session works", null, (yc) => toggle(g, yc, false)],
      [RH, "Notify me when a session is done or needs me", null, (yc) => toggle(g, yc, false)],
      [RH, "Number on the Dock icon", null, (yc) => toggle(g, yc, true)],
    ]);
  },
  /**
   * Fonts: three groups, the chat's, the CJK font behind it and the
   * monospace font, each in columns of five with Custom the fifth: the
   * chat's two rows, serif and sans serif, beside one tall custom tile. A
   * CJK tile's sample is its name in Chinese, Auto's 汉字. Under them the
   * row of Office's fonts.
   */
  fonts(pn, g) {
    const chat = { at: 0 }, cjk = { at: 0 }, mono = { at: 0 }, tw = (W - 2 * M - 14 - 16) / 5;
    const col = (i) => M + 7 + i * (tw + 4);
    const HERE = ["Source Serif", "Auto", "JetBrains Mono", "Monaco"];
    // A face is its name, or [name, sample, class] where those are its own.
    const tiles = (y0, faces, cls, sample, pick, from = 0) => faces.map((face, i) => {
      const [name, own = sample, oc = cls] = Array.isArray(face) ? face : [face];
      return faceTile(g, col(i), y0, col(i) + tw, y0 + 29, own, oc, name, from + i, pick, false, HERE.includes(name));
    });
    const custom = (y0, y1, cls, sample, pick) => faceTile(g, col(4), y0, col(4) + tw, y1, sample, cls, "Custom", 9, pick, true);
    const all = pn.y + 5;
    pn.head("Chat font");
    pn.gap(2);
    const top = pn.y;
    pn.card([[93, null, null, null]]);
    text(pn.base, L, top + 8, "Serif", SS, "emk-text", 1);
    text(pn.base, L, top + 53, "Sans serif", SS, "emk-text", 1);
    pn.gap(4);
    pn.head("CJK font");
    const ctop = pn.y;
    pn.card([[43, null, null, null]]);
    pn.gap(4);
    pn.head("Monospace font");
    const mtop = pn.y;
    pn.card([[43, null, null, null]]);
    pn.card([[RH, "Office fonts", null, (yc) => [pill(g, R - 49, yc, "Aptos", "download"), pill(g, R, yc, "Stand-ins", "download")]]]);
    const every = pill(g, R, all, "Download All", "download"), fetch = every.hits[0].act;
    every.hits[0].act = () => { chat.all = cjk.all = mono.all = true; return fetch(); };
    pn.rows.push({ make: () => [every,
      ...tiles(top + 14, ["Source Serif", "Literata", "Newsreader", "Lora"], "emk-aa", "Ag", chat),
      ...tiles(top + 59, ["Source Sans", "Inter", "IBM Plex Sans", "Geist"], "emk-aa-sans", "Ag", chat, 4),
      custom(top + 14, top + 88, "emk-aa", "Ag", chat),
      ...tiles(ctop + 7, [["Auto", "汉字"], ["Noto Serif SC", "思源宋体"], ["Noto Sans SC", "思源黑体", "emk-aa-sans cjk"], ["LXGW WenKai", "霞鹜文楷"]], "emk-aa cjk", "", cjk),
      custom(ctop + 7, ctop + 36, "emk-aa cjk", "汉字", cjk),
      ...tiles(mtop + 7, ["JetBrains Mono", "Geist Mono", "Monaco", "Maple Mono"], "emk-aa-mono", "fn(0) -> 1", mono),
      custom(mtop + 7, mtop + 36, "emk-aa-mono", "fn(0) -> 1", mono),
    ] });
  },
  size(pn, g) {
    let preset = 3;
    const custom = [...PRESETS[1]];
    pn.card([[RH, "Size", null, (yc) => choice(g, C0, R, yc, ["Small", "Medium", "Large", "Custom"], preset, (i) => { preset = i; })]]);
    pn.gap(-2);
    pn.card(PLACES.map((name, i) => [RH, name, null, (yc) => stepper(g, yc, () => (preset === 3 ? custom[i] : PRESETS[preset][i]), (n) => { custom[i] = Math.min(32, Math.max(9, n)); }, () => preset === 3)]));
  },
  conversation(pn, g) {
    let enter = false;
    pn.card([
      [RH2, "Fold runs of tool calls", "Three or more in a row show as one row that opens.", (yc) => toggle(g, yc, true)],
      [RH2, "Send with", true, (yc) => {
        const p = pen();
        text(p, L, yc + 4.4, "↩ or ⇧↩ for a new line", SS, "emk-text", 1);
        text(p, L, yc + 4.4, "⇧↩ for a new line", SS, "emk-text", 1);
        const [a, b] = p.out.map((q) => element(q, g));
        pn.base.out.push(a, b);
        const note = control(g, (c) => { c.frame = () => { style(a.el, "display", enter ? "none" : ""); style(b.el, "display", enter ? "" : "none"); }; });
        return [note, choice(g, C0, R, yc, ["⌘↩", "↩"], 0, (i) => { enter = i === 1; })];
      }],
    ]);
    pn.gap(4);
    SECTIONS.panels(pn, g);
  },
  /**
   * Conversation's second group: the app's picture of the window, whether
   * there is an outline, and the three choices. The picture is the app's
   * own, scaled to the card: the strip with the two panels' icons at its
   * ends, a side panel at either side of the chat, each with its icon and
   * name, the band of the path over the chat's bars and composer, and what
   * opens the outline and the layout: the two handles in the margins, each
   * named under its knob, or two buttons at the band's ends, or neither. A
   * choice moves its pair to the other sides, the pieces sliding.
   */
  panels(pn, g) {
    pn.head("Panels");
    const top = pn.y, PW = W - 2 * M - 20, s = PW / 568, PH = 150 * s;
    const x0 = M + 10, y0 = top + 10;
    const STRIP = 20 * s, BAND = 15 * s, SIDE = 96 * s, COL = 168 * s, SEAM_OUT = 26 * s;
    const colL = SIDE + (PW - 2 * SIDE - COL) / 2, colR = colL + COL, seamL = colL - SEAM_OUT, seamR = colR + SEAM_OUT;
    const X = (x) => x0 + x, Y = (y) => y0 + y;
    const kf = spring(0, { k: 120, c: 20, eps: 0.002 }), ko = spring(0, { k: 120, c: 20, eps: 0.002 });
    const how = [1, 0].map((v) => spring(v, { k: 160, c: 22, eps: 0.002 }));
    const picture = control(g, (c, add) => {
      // the frame, the strip, the band, and the chat, which stay
      const p = pen();
      ring(p, X(0), Y(0), X(PW), Y(PH), 4, "emk-pic", 0.8);
      hl(p, X(0), X(PW), Y(STRIP), "nf lo", 0.8);
      ring(p, X(PW / 2 - 40 * s), Y(5 * s), X(PW / 2 + 40 * s), Y(15 * s), 1.6, "emk-bar", 1);
      hl(p, X(SIDE), X(PW - SIDE), Y(STRIP + BAND), "nf lo", 0.8);
      ring(p, X(PW / 2 - 30 * s), Y(STRIP + BAND / 2 - 1.5 * s), X(PW / 2 + 30 * s), Y(STRIP + BAND / 2 + 1.5 * s), 0.6, "emk-bar", 1);
      ring(p, X(colR - 78 * s), Y(STRIP + 21 * s), X(colR - 14 * s), Y(STRIP + 33 * s), 2.6, "emk-bar", 1);
      [[40, 126], [48.5, 110], [57, 80]].forEach(([y, w]) => ring(p, X(colL + 14 * s), Y(STRIP + y * s), X(colL + (14 + w) * s), Y(STRIP + (y + 4) * s), 0.8, "emk-bar", 1));
      ring(p, X(colR - 62 * s), Y(STRIP + 69 * s), X(colR - 14 * s), Y(STRIP + 81 * s), 2.6, "emk-bar", 1);
      ring(p, X(colL), Y(PH - 32 * s), X(colL + COL), Y(PH - 10 * s), 3.4, "nf lo", 1);
      add(p);
      const drawn = (q) => { const prims = add(q); keep(prims); return prims; };
      // a side panel: its ground from the strip down, its icon over its name; and its icon in the strip, drawn at the picture's left edge and moved to its end
      const side = (icon, word, cls) => {
        const q = pen(), sq = pen(), mid = (STRIP + PH) / 2;
        line(q, [[X(0), Y(STRIP)], [X(0), Y(STRIP)]], cls, 0.9);
        glyph(q, icon, X(SIDE / 2), Y(mid - 5), 7, 1.4);
        text(q, X(SIDE / 2), Y(mid + 4.5), word, 4.6, "emk-text emk-mid", 1.4);
        glyph(sq, icon, X(0), Y(10 * s), 4.6, 1.4);
        const [ground, ...panel] = drawn(q);
        return { ground, panel, strip: drawn(sq) };
      };
      // A side panel's ground, `at` its left edge and `k` how far it has gone to the right: the picture's own round corner at whichever foot meets it.
      const grounded = (ground, at, k) => {
        const [x0, x1, y0, y1] = [Math.max(at, 0.4), Math.min(at + SIDE, PW - 0.4), STRIP + 0.4, PH - 0.4], rl = 3.6 * (1 - k), rr = 3.6 * k;
        const arc = (cx, cy, r, from) => Array.from({ length: 7 }, (_, i) => { const t = ((from + i * 15) * Math.PI) / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
        ground.pts = [[x0, y0], [x1, y0], ...arc(x1 - rr, y1 - rr, rr, 0), ...arc(x0 + rl, y1 - rl, rl, 90)].map(([x, y]) => [X(x), -Y(y)]);
      };
      const files = side("files", "Files", "emk-pic-side"), term = side("terminal", "Terminal", "emk-pic-term");
      const acc = "nf emk-acc emk-icon";
      const put = (q, icon, u, y, size) => { if (icon) glyph(q, icon, u, y, size, 1.6, acc); else mark(q, "claude", u, y, size, 1.6); };
      // a handle: the line parted for its knob, the knob with its icon, and its name under it
      const handle = (icon, word) => {
        const q = pen(), topV = STRIP + BAND + 7 * s, foot = PH - 42 * s, mid = (topV + foot) / 2 - 8 * s;
        line(q, [[X(0), Y(topV)], [X(0), Y(mid - 9 * s)]], "nf emk-acc", 1.2);
        line(q, [[X(0), Y(mid + 30 * s)], [X(0), Y(foot)]], "nf emk-acc", 1.2);
        ring(q, X(-9 * s), Y(mid - 9 * s), X(9 * s), Y(mid + 9 * s), 9 * s, "nf emk-acc emk-knob", 1.4);
        put(q, icon, X(0), Y(mid), 4.6);
        text(q, X(0), Y(mid + 20 * s), word, 4.4, "emk-text emk-mid", 1.4);
        return drawn(q);
      };
      const press = (icon) => { const q = pen(); put(q, icon, X(0), Y(STRIP + BAND / 2), 4.6); return drawn(q); };
      const outline = handle("list", "Outline"), layout = handle(null, "Layout"), oBtn = press("list"), lBtn = press(null);
      c.springs.push(kf, ko, ...how);
      c.frame = () => {
        grounded(files.ground, lerp(0, PW - SIDE, kf.x), kf.x);
        grounded(term.ground, lerp(PW - SIDE, 0, kf.x), 1 - kf.x);
        shift(files.panel, lerp(0, PW - SIDE, kf.x));
        shift(term.panel, lerp(PW - SIDE, 0, kf.x));
        // the strip's icons stand at its ends, each over its panel
        shift(files.strip, lerp(13 * s, PW - 15 * s, kf.x));
        shift(term.strip, lerp(PW - 15 * s, 13 * s, kf.x));
        shift(outline, lerp(seamL, seamR, ko.x));
        shift(layout, lerp(seamR, seamL, ko.x));
        shift(oBtn, lerp(SIDE + 11 * s, PW - SIDE - 11 * s, ko.x));
        shift(lBtn, lerp(PW - SIDE - 11 * s, SIDE + 11 * s, ko.x));
        [outline, layout].forEach((qs) => qs.forEach((q) => style(q.el, "opacity", how[0].x)));
        [oBtn, lBtn].forEach((qs) => qs.forEach((q) => style(q.el, "opacity", how[1].x)));
      };
    });
    pn.rows.push({ make: () => [picture] });
    const U = 86, F = ["Files", "files"], T = ["Terminal", "terminal"], O = ["Outline", "list"], Y2 = ["Layout", "claude"];
    pn.card([
      [PH + 20, null, null, null],
      [RH, "Outline panel", null, (yc) => toggle(g, yc, true)],
      [RH, "Side panels", null, (yc) => choice(g, U, R, yc, [["Files at the left", pair(F, T)], ["Files at the right", pair(T, F)]], 0, (i) => { kf.t = i; })],
      [RH, "Margins", null, (yc) => choice(g, U, R, yc, [["Outline at the left", pair(O, Y2)], ["Outline at the right", pair(Y2, O)]], 0, (i) => { ko.t = i; })],
      [RH, "Outline and layout", null, (yc) => choice(g, U, R, yc, [seg("Handles", "handles"), seg("Buttons", "pointer"), seg("Hidden", "eyeOff")], 0, (i) => how.forEach((sp, j) => { sp.t = i === j ? 1 : 0; }))],
    ]);
  },
  /**
   * Shortcuts: the window's commands, a file's and a PDF's, and the raw
   * editor's, three pages chosen at the head's right, each in two groups, a card of rows, two
   * commands to a row parted by a hairline, the name at the left and the
   * keys at the right on caps. A click on a command's keys waits for new
   * ones: its keys become a field in the accent that says to press a
   * shortcut, until a click anywhere else or the pointer leaving.
   */
  shortcuts(pn, g) {
    // The window's page has the fewest commands, and rows as much taller, so the three pages fill one pane.
    let page = 0, waiting = null;
    pn.current = 0;
    const top = pn.y;
    pn.gap(16);
    const y0 = pn.y, ends = [], half = (W - 2 * M) / 2;
    SHORTCUTS.forEach((groups, pi) => {
      const ROW = pi ? 18.5 : 24;
      pn.y = y0;
      pn.page = pi;
      const from = pn.base.out.length;
      groups.forEach(([name, cmds]) => {
        pn.head(name);
        const rows = [];
        for (let i = 0; i < cmds.length; i += 2) rows.push(cmds.slice(i, i + 2));
        const t = pn.y;
        pn.card(rows.map(() => [ROW, null, null, null]));
        line(pn.base, [[W / 2, t], [W / 2, t + rows.length * ROW]], "nf lo", 0.8);
        rows.forEach((row, i) => row.forEach(([cmd, keys], j) => {
          const yc = t + i * ROW + ROW / 2, u0 = M + j * half, id = pi + ":" + cmd;
          text(pn.base, u0 + 8, yc, cmd, TS - 0.6, "emk-text emk-row", 1);
          pn.rows.push({ page: pi, make: () => control(g, (c, add) => {
            const kp = pen(), [ku0] = caps(kp, u0 + half - 6, yc, keys);
            const shown = add(kp);
            const fp = pen();
            ring(fp, u0 + half - 6 - 46, yc - 5.2, u0 + half - 6, yc + 5.2, 3, "emk-wait", 1.2);
            text(fp, u0 + half - 6 - 23, yc + 0.2, "Press a shortcut", 4.6, "emk-text emk-mid emk-wait-t", 1.6);
            const field = add(fp);
            c.frame = () => {
              const on = waiting === id;
              shown.forEach((q) => { style(q.el, "display", on ? "none" : ""); });
              field.forEach((q) => { style(q.el, "display", on ? "" : "none"); });
            };
            c.hits.push({ r: box(Math.min(ku0, u0 + half - 52) - 3, yc - 6, u0 + half - 3, yc + 6), act: () => { waiting = waiting === id ? null : id; return waiting ? "waiting" : "kept"; } });
          }) });
        }));
        pn.gap(4);
      });
      pn.tag(from);
      ends.push(pn.y);
    });
    pn.page = null;
    pn.y = Math.max(...ends);
    pn.miss.push(() => { waiting = null; });
    pn.gone.push(() => { waiting = null; });
    pn.rows.push({ make: () => choice(g, R - 114, R, top + 6, [seg("Window", "appWindow"), seg("Files", "fileText"), seg("Editor", "pencil")], page, (i) => { page = i; pn.current = i; waiting = null; }) });
  },
  writing(pn, g) {
    let check = true, by = 0;
    const MAKERS = ["Anthropic", "OpenAI", "Google"], AGENTS = ["claude", "codex", "antigravity"];
    pn.card([
      [RH, "Check spelling and grammar", null, (yc) => toggle(g, yc, true, (on) => { check = on; })],
      [RH, "Language", null, (yc) => dropdown(g, yc, "language", { all: [["Automatic", ""], ["English (US)", ""], ["English (UK)", ""], ["Spanish", ""], ["French", ""], ["German", ""]] }, () => "all", () => check)],
      [RH, "Auto-capitalization", null, (yc) => toggle(g, yc, true)],
      [RH, "Live markdown", null, (yc) => toggle(g, yc, true)],
    ]);
    pn.gap(4);
    pn.head("Suggestions");
    /** One of several drawings, by the agent chosen: each made once, the others hidden. */
    const one = (make) => control(g, (c, add) => {
      const sets = AGENTS.map((a, i) => { const p = pen(); make(p, a, i); return add(p); });
      c.frame = () => sets.forEach((qs, i) => qs.forEach((q) => { style(q.el, "display", i === by ? "" : "none"); }));
    });
    pn.card([
      [RH2, "Suggest what comes next", true, (yc) => [one((p, a, i) => text(p, L, yc + 4.4, `The words around the caret are sent to ${MAKERS[i]}.`, SS, "emk-text", 1)), toggle(g, yc, false)]],
      [RH, "Written by", null, (yc) => choice(g, C0, R, yc, [seg("Claude Code", "claude"), seg("Codex", "codex"), seg("Antigravity", "antigravity")], 0, (i) => { by = i; })],
      // Its model is the agent's, set in Agents: a button that goes there.
      [RH, "Model", null, (yc) => {
        const c = one((p, a) => {
          const word = HELPERS[a][0][0], u0 = R - (IS + IG + wide(word) + 15);
          ring(p, u0, yc - 6, R, yc + 6, 6, "nf emk-btnline");
          led(p, (u0 + R) / 2, yc, word, "cube", "emk-text emk-lit emk-mid");
        });
        c.hits.push({ r: box(R - 60, yc - 6, R, yc + 6), act: () => "Agents" });
        return c;
      }],
    ]);
  },
  /**
   * Agents: what a new session begins with, the agent chosen at the head's
   * right and named after the group, its own three under it, Pi's mode pale
   * since it has none; then what Emaki asks a small model for, and which
   * model of each agent's it asks.
   */
  agents(pn, g) {
    let agent = "claude";
    const top = pn.y;
    pn.gap(16);
    const who = () => agent;
    pn.card([
      [RH, "Permission mode", null, (yc) => dropdown(g, yc, "mode", AGENT_LISTS.mode, who, () => agent !== "pi")],
      [RH, "Model", null, (yc) => dropdown(g, yc, "model", AGENT_LISTS.model, who)],
      [RH, "Effort", null, (yc) => dropdown(g, yc, "effort", AGENT_LISTS.effort, who)],
    ]);
    pn.gap(4);
    pn.head("Model calls");
    const model = (k, name) => [RH, "Model", null, (yc) => {
      const p = pen();
      mark(p, k, L + 24, yc, 5.2, 1, true);
      text(p, L + 30, yc, name, SS + 0.2, "emk-text", 1);
      p.out.forEach((q) => { element(q, g); pn.base.out.push(q); });
      return dropdown(g, yc, "model", { [k]: HELPERS[k] }, () => k);
    }];
    pn.card([
      [RH, "Explain tool calls", null, (yc) => toggle(g, yc, true)],
      [RH, "Outline summaries", null, (yc) => toggle(g, yc, true)],
      ...AGENT_NAMES.filter(([k]) => HELPERS[k]).map(([k, name]) => model(k, name)),
    ]);
    pn.rows.push({ make: () => {
      const yc = top + 6;
      const head = control(g, (c, add) => {
        const qs = AGENT_NAMES.map(([k, name]) => { const p = pen(); text(p, L - 1.5, yc, "New sessions · " + name, HS, "emk-text emk-head", 1); return [k, add(p)]; });
        c.frame = () => qs.forEach(([k, q]) => q.forEach((e) => { style(e.el, "display", agent === k ? "" : "none"); }));
      });
      const pick = choice(g, R - 2 - AGENT_NAMES.length * 14, R, yc, AGENT_NAMES.map(([k, name]) => [name, (p, u, y) => mark(p, k, u, y, 5, 1.6)]), 0, (i) => { agent = AGENT_NAMES[i][0]; });
      return [head, pick];
    } });
  },
  terminal(pn, g) {
    pn.head("Look");
    pn.card([
      [RH, "Theme", null, (yc) => choice(g, C0, R, yc, [seg("Match window", "desktop"), seg("Dark", "moon"), seg("Light", "sun")], 0)],
      [RH, "Cursor", null, (yc) => choice(g, C0, R, yc, ["Bar", "Block", "Underline"], 0)],
      [RH, "Blinking cursor", null, (yc) => toggle(g, yc, true)],
      [RH, "Font", null, (yc) => {
        const p = pen();
        text(p, W / 2 + 8, yc, "Size", TS, "emk-text emk-row", 1);
        line(p, [[W / 2, yc - RH / 2], [W / 2, yc + RH / 2]], "nf lo", 0.8);
        p.out.forEach((q) => { element(q, g); pn.base.out.push(q); });
        return [pill(g, W / 2 - 8, yc, "Open Fonts", "typography"), pill(g, R, yc, "13 pt", "aLargeSmall")];
      }],
    ]);
    pn.gap(4);
    pn.head("Behavior");
    pn.card([
      [RH2, "Ligatures", "Joins -> and != into one mark.", (yc) => toggle(g, yc, false)],
      [RH, "Copy on select", null, (yc) => toggle(g, yc, true)],
    ]);
    text(pn.base, L - 1.5, pn.y, "The styling and UI design are from Kaku, made by tw93.", SS, "emk-text", 0.8);
    pn.gap(13);
  },
  /**
   * Devices, in two sections, one a way: This computer → Target
   * computer, its New connection the target's address and password with
   * Connect at the group's head, and its Saved computers, an entry a
   * computer in two levels as the app lists them: the computer's own row,
   * its name with its Credentials, a drawer of the agents' marks and
   * GitHub's, each wearing whether it is signed in there (`credentials`),
   * open on the connected computer, and the round pencil and bin; under it a row a way to it, the
   * network it goes over, its address, how the one in use stands with
   * Disconnect, the others' Connect pale until it is disconnected, and a
   * round cross each. Other computer → This computer: Remote Login with
   * the way to the system's switch, and the address to give the
   * controlling computer, with its copy button.
   */
  devices(pn, g) {
    // A section's name, a step larger and in the ink, over its groups.
    const sect = (word) => { text(pn.base, L - 6, pn.y + 6, word, TS + 0.6, "emk-text emk-row emk-head", 1); pn.gap(16); };
    sect("This computer → Target computer");
    const top = pn.y;
    pn.head("New connection");
    pn.gap(2);
    pn.card([
      [RH, "Target address", null, (yc) => field(pn, g, yc, "Type address here")],
      [RH, "Target password", null, (yc) => field(pn, g, yc, "Type password if there is one")],
    ]);
    pn.rows.push({ make: () => primary(g, R - 46, R, top + 5, "Connect", "link") });
    pn.gap(4);
    pn.head("Saved computers");
    // An entry: the computer's row, then a row a way, at its name's indent.
    const HEAD = 26, WAY = 20, IN = L + 16;
    const entry = (name, nameW, agents, ways) => [HEAD + WAY * ways.length, null, null, (yc0) => {
      const top = yc0 - (HEAD + WAY * ways.length) / 2, yh = top + HEAD / 2;
      const p = pen(), on = ways.some((w) => w.state === "on"), busy = ways.some((w) => w.state);
      ring(p, L - 4, yh - 6.5, L + 9, yh + 6.5, 2.6, "emk-track");
      computer(p, L + 2.5, yh - 0.6, on ? "sage" : "plate");
      text(p, IN, yh, name, TS, "emk-text emk-row", 1);
      const made = [round(g, R - 17, yh, "rename", "Rename"), round(g, R - 5, yh, "trash", "Remove Computer")];
      made.push(...credentials(g, IN + 4 + nameW, yh, agents, on));
      ways.forEach((w, k) => {
        const yc = top + HEAD + WAY * k + WAY / 2;
        hl(p, IN, R, yc - WAY / 2);
        glyph(p, w.local ? "network" : "globe", IN + 3, yc, 6.4, 1.2);
        text(p, IN + 9, yc, w.local ? "Local network" : "Remote", SS + 0.4, "emk-text emk-row", 1);
        text(p, IN + (w.local ? 49 : 33), yc, w.address, SS, "emk-text emk-aa-mono", 1);
        if (w.state === "on") text(p, R - 72, yc, "✓ Connected", SS, "emk-text emk-end emk-on", 1.4);
        const b = button(g, R - 67, R - 14, yc, w.state ? "Disconnect" : "Connect", "", w.state ? "unlink" : "link");
        // Another way in use: pale, and no press, until it is disconnected.
        if (busy && !w.state) b.live = () => false;
        made.push(b, round(g, R - 5, yc, "close", "Remove Connection", !!w.state));
      });
      p.out.forEach((q) => { element(q, g); pn.base.out.push(q); });
      return made;
    }];
    pn.card([
      entry("MacBook Air", 36, [["claude", "Claude Code", "in"], ["codex", "Codex", "out"], ["antigravity", "Antigravity CLI", "out"], ["github", "GitHub", "in"]], [
        { local: true, address: "me@MacBook-Air.local" },
        { local: false, address: "me@macbook-air", state: "on" },
      ]),
      entry("Linux box", 28, [["claude", "Claude Code", "in"], ["codex", "Codex", "none"], ["antigravity", "Antigravity CLI", "none"], ["github", "GitHub", "out"]], [{ local: true, address: "me@192.168.1.30" }]),
    ]);
    pn.gap(10);
    sect("Other computer → This computer");
    pn.card([
      [RH2, "Remote Login", "Turn on to let this computer be controlled", (yc) => { text(pn.base, R - 84, yc, "On", CS, "emk-text emk-on emk-end", 1.4); return pill(g, R, yc, "Open Sharing Settings", "external"); }],
      [RH2, "Address", "Provide to your controlling computer", (yc) => copyable(g, pn.base, yc, "me@Studio.local")],
    ]);
  },
  files(pn, g) {
    let format = true;
    pn.card([[RH, "Open files as", null, (yc) => choice(g, C0, R, yc, [seg("Rendered", "eye"), seg("Raw", "fileCode")], 0)]]);
    pn.gap(2);
    const all = pn.y + 5;
    pn.head("Format on save");
    pn.gap(2);
    const ROW = 18.5, top = pn.y, half = (W - 2 * M) / 2, rows = FORMATTERS.length / 2;
    pn.card(Array.from({ length: rows }, () => [ROW, null, null, null]));
    line(pn.base, [[W / 2, top], [W / 2, top + rows * ROW]], "nf lo", 0.8);
    pn.rows.push({ make: () => [toggle(g, all, true, (on) => { format = on; }), ...FORMATTERS.flatMap(([name, by, how], i) => {
      const u0 = M + (i % 2) * half, yc = top + Math.floor(i / 2) * ROW + ROW / 2, end = u0 + half - 8;
      const words = control(g, (c, add) => {
        const p = pen();
        text(p, u0 + 8, yc, name, TS - 0.4, "emk-text emk-row", 1.4);
        if (!how) text(p, u0 + 8 + wide(name, TS - 0.4) + 4, yc, by, SS, "emk-text", 1.4);
        add(p);
      });
      // One whose formatter is not here has the button that brings it, and its switch waits for it.
      const sw = toggle(g, yc, !how, undefined, end);
      if (how) sw.live = () => false;
      const made = [words, sw, ...(how ? [pill(g, end - 21, yc, by, how)] : [])];
      // Off, the languages are a little paler and may be set all the same.
      made.forEach((c) => { const own = c.frame; c.frame = () => { own(); c.g.classList.toggle("emk-soft", !format); }; });
      return made;
    })] });
  },
};

/** One section's figure: one of SECTIONS by its name, or `lay`, another page's groups laid out the same way (agents.js). */
export function settings({ section = "general", lay = SECTIONS[section] } = {}) {
  return ({ stage, svg, read }) => {
    const bag = disposer();
    const C = Cam(REST_AZ, REST_K, S);
    let P = proj(C);
    const P2 = (u, v, w) => P(u, w, v);
    const az = spring(REST_AZ, { k: 60, c: 14, eps: 0.01 }), kk = spring(REST_K, { k: 60, c: 14, eps: 0.0005 });
    const g = mk("g", {}, svg);

    // The pane: its ground, then the section's heads, cards and rules, then the controls.
    const pn = pane();
    const groundG = mk("g", {}, g), baseG = mk("g", {}, g), ctlG = mk("g", {}, g);
    lay(pn, ctlG);
    const H = pn.y - 2;
    const ground = element({ t: "tile", r: [0, -H, W, 0], rad: 8, h: SLAB, cls: "", w: -SLAB }, groundG);
    const ctls = pn.rows.flatMap((r) => [].concat(r.make(r.yc)).map((c) => { c.page = r.page; return c; }));
    const fixed = pn.base.out;
    fixed.forEach((q) => { if (!q.el) element(q, baseG); });
    /** Whether something is on the page showing: everything, in a section of one page. */
    const onPage = (q) => q.page == null || q.page === pn.current;

    let hov = null;
    function frame() {
      C.az = rad(az.x); C.k = kk.x;
      const W3 = (u, v, w) => [u, w, v];
      fit(C, [W3(0, -H, -SLAB), W3(W, -H, -SLAB), W3(0, 0, -SLAB), W3(W, 0, -SLAB), W3(0, -H, 0), W3(W, 0, 0)], 200, 160);
      P = proj(C);
      const s = Math.sin(C.az), t = C.k / Math.sqrt(1 - C.k * C.k), front = (q) => q.nu * s + q.nv * t > 0;
      draw(ground, 0, front, P2);
      fixed.forEach((q) => { style(q.el, "display", onPage(q) ? "" : "none"); if (q.cr) style(q.cr, "display", onPage(q) ? "" : "none"); draw(q, 0, front, P2); });
      for (const c of ctls) {
        style(c.g, "display", onPage(c) ? "" : "none");
        c.frame();
        c.g.classList.toggle("emk-off", !c.live());
        c.g.classList.toggle("emk-hov", c === hov);
        c.prims.forEach((q) => draw(q, 0, front, P2));
      }
    }

    const B = register(stage, (dt) => {
      const m = [stepS(az, dt), stepS(kk, dt), ...ctls.flatMap((c) => c.springs.map((sp) => stepS(sp, dt)))].some(Boolean);
      frame();
      return m;
    });
    bag.add(B.unregister);

    // The box: the pane and a margin, the stage given its proportions.
    let vb;
    {
      frame();
      const pts = [[0, -H], [W, -H], [0, 0], [W, 0]].map(([u, v]) => P2(u, v, 0));
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      const x0 = Math.min(...xs) - 8, x1 = Math.max(...xs) + 8, y0 = Math.min(...ys) - 8, y1 = Math.max(...ys) + 12;
      svg.setAttribute("viewBox", [x0, y0, x1 - x0, y1 - y0].map((n) => n.toFixed(1)).join(" "));
      svg.style.overflow = "hidden";
      stage.style.aspectRatio = `${(x1 - x0).toFixed(1)} / ${(y1 - y0).toFixed(1)}`;
      vb = [x0, y0, x1 - x0, y1 - y0];
    }

    /** The control and the place on it under a point of the box, among those that take a click now. */
    const under = (pt) => {
      for (const c of ctls) {
        if (!c.live() || !onPage(c)) continue;
        const h = c.hits.find((hh) => inside(pt, P2, hh.r, 1.2));
        if (h) return { c, h };
      }
      return null;
    };
    const at = (p) => [vb[0] + (p[0] / 400) * vb[2], vb[1] + (p[1] / 320) * vb[3]];
    bag.add(pointer(stage, {
      move: (p) => {
        const pt = at(p);
        aim(az, kk, pt[0], pt[1], vb);
        const u = under(pt);
        hov = u ? u.c : null;
        style(stage, "cursor", u && !u.c.look ? "pointer" : "");
        B.wake();
      },
      down: (p) => {
        const u = under(at(p));
        if (u) { const said = u.h.act(); if (said) read.textContent = said; }
        else pn.miss.forEach((fn) => fn());
        hov = u ? u.c : null;
        B.wake();
      },
      leave: () => {
        az.t = REST_AZ; kk.t = REST_K;
        hov = null;
        pn.gone.forEach((fn) => fn());
        style(stage, "cursor", "");
        B.wake();
      },
    }));
    bag.add(() => { svg.replaceChildren(); stage.style.aspectRatio = ""; stage.style.cursor = ""; });
    return { set: () => B.wake(), destroy: bag.dispose };
  };
}
