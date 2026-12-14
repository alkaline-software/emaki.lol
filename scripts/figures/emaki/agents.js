import { MARKS, pen } from "./window.js";
import { ACCENTS, CS, L, M, R, SS, TS, W, box, choice, control, flash, hl, line, mark, press, primary, ring, swatches, text } from "./settings.js";
import { style } from "./write.js";

/**
 * The Agents page (docs/agents.qmd), laid out on the settings' pane by the
 * settings' engine (settings.js, `lay`): `cards`, the page itself, and
 * `build`, the page that builds an agent of the person's own, both as the
 * app draws them (`agents_page.rs`, `harness_page.rs`).
 */

/** A card's width, three to a row, and the room between two. */
const GAP = 6, CW = (W - 2 * M - 2 * GAP) / 3, CH = 60;

/** The mark on its tile, `s` across, at (u, yc) from its left; `own` is an agent of the person's, Pi's mark in their accent. */
function tile(p, k, u, yc, s) {
  ring(p, u, yc - s / 2, u + s, yc + s / 2, s * 0.26, "emk-agtile", 1);
  if (k === "own") p.mark(u + s / 2, -yc, MARKS.pi, s * 0.5, "emk-mark emk-fill-accent", 1.4);
  else mark(p, k, u + s / 2, yc, s * 0.52, 1.4);
}

/** A fact on a card: its disc, with a tick in the agent's color where it is so, and at the line's end a count, or "Set up" (true) where that is what is next. */
function fact(p, u0, u1, yc, so, word, end) {
  p.dot(u0 + 3, -yc, 3.2, "dot " + (so ? "emk-agdisc" : "emk-agno"), 1.2);
  if (so) line(p, [[u0 + 1.5, yc + 0.1], [u0 + 2.6, yc + 1.2], [u0 + 4.6, yc - 1.2]], "nf emk-agtick", 1.4);
  text(p, u0 + 9, yc, word, SS, "emk-text" + (so ? " emk-row" : ""), 1.4);
  if (end) text(p, u1, yc, end === true ? "Set up" : end, SS, "emk-text emk-end" + (end === true ? " emk-agset" : ""), 1.4);
}

/** A card: its ground, what `make` draws on it, and the agent's color on its edge under the pointer; a press washes it. */
function card(parent, k, u0, y0, u1, y1, name, make) {
  const c = control(parent, (c, add) => {
    const p = pen();
    ring(p, u0, y0, u1, y1, 5, "emk-agcard", 0.8);
    ring(p, u0, y0, u1, y1, 5, "emk-press", 0.8);
    make(p);
    const [, wash] = add(p);
    const fl = press();
    c.springs.push(fl);
    c.frame = () => { style(wash.el, "opacity", fl.x * 0.5); };
    c.hits.push({ r: box(u0, y0, u1, y1), act: () => { flash(fl); return name; } });
  });
  c.g.classList.add("emk-ag-" + k);
  return c;
}

/** An agent's card: its mark, its name over its maker, and where it stands. */
const agent = (parent, i, y0, k, name, maker, facts) => {
  const u0 = M + i * (CW + GAP), u1 = u0 + CW;
  return card(parent, k, u0, y0, u1, y0 + CH, name, (p) => {
    tile(p, k, u0 + 6, y0 + 14, 14);
    text(p, u0 + 24, y0 + 10.6, name, TS + 0.5, "emk-text emk-row emk-agname", 1.4);
    text(p, u0 + 24, y0 + 18.4, maker, SS - 0.4, "emk-text", 1.4);
    hl(p, u0 + 6, u1 - 6, y0 + 27, "nf lo", 1);
    facts.forEach(([so, word, end], j) => fact(p, u0 + 6, u1 - 7, y0 + 34.5 + j * 9, so, word, end));
  });
};

/**
 * The page: the popular agents, the person's Pi family with the place to
 * add one, and GitHub, each card wearing what is found on the computer.
 */
export function cards(pn, g) {
  const row = (head, h, make) => {
    pn.head(head);
    const y0 = pn.y;
    pn.rows.push({ make: () => make(y0) });
    pn.gap(h + 11);
  };
  const ready = (n) => [[true, "Installed"], [true, "Signed in"], [true, "Sessions kept", String(n)]];
  row("Popular agents", CH, (y0) => [
    agent(g, 0, y0, "claude", "Claude Code", "Anthropic", ready(128)),
    agent(g, 1, y0, "codex", "Codex", "OpenAI", ready(64)),
    agent(g, 2, y0, "antigravity", "Antigravity CLI", "Google", [[true, "Installed"], [false, "No sign-in seen", true], [false, "No sessions yet"]]),
  ]);
  row("Pi family", CH, (y0) => {
    const u0 = M + 2 * (CW + GAP), u1 = W - M, u = (u0 + u1) / 2, yc = y0 + CH / 2;
    const add = control(g, (c, put) => {
      const p = pen();
      ring(p, u0, y0, u1, y0 + CH, 5, "emk-press", 0.8);
      ring(p, u0, y0, u1, y0 + CH, 5, "nf emk-btnline", 0.8);
      hl(p, u - 4, u + 4, yc - 5, "nf emk-ico", 1.4);
      line(p, [[u, yc - 9], [u, yc - 1]], "nf emk-ico", 1.4);
      text(p, u, yc + 7, "Add Agent", CS, "emk-text emk-mid", 1.4);
      const [wash] = put(p), fl = press();
      c.springs.push(fl);
      c.frame = () => { style(wash.el, "opacity", fl.x * 0.5); };
      c.hits.push({ r: box(u0, y0, u1, y0 + CH), act: () => { flash(fl); return "Add Agent"; } });
    });
    return [
      agent(g, 0, y0, "pi", "Pi", "Earendil", ready(32)),
      agent(g, 1, y0, "own", "Paper Reviewer", "Built on Pi", ready(9)),
      add,
    ];
  });
  row("Version control", 28, (y0) => [card(g, "github", M, y0, W - M, y0 + 28, "GitHub", (p) => {
    tile(p, "github", M + 6, y0 + 14, 14);
    text(p, M + 24, y0 + 10.6, "GitHub", TS + 0.5, "emk-text emk-row emk-agname", 1.4);
    text(p, M + 24, y0 + 18.4, "Recommended", SS - 0.4, "emk-text", 1.4);
    const u = M + 2 * (CW + GAP);
    line(p, [[u, y0 + 6], [u, y0 + 22]], "nf lo", 1);
    fact(p, u + 7, W - M - 7, y0 + 9.5, true, "Git installed");
    fact(p, u + 7, W - M - 7, y0 + 18.5, true, "GitHub signed in");
  })]);
}

/** The agents one can be built with, and half the width each name takes in its segment. */
const BUILDERS = [["claude", "Claude Code", 15], ["codex", "Codex", 7], ["antigravity", "Antigravity CLI", 16.5], ["pi", "Pi", 1.6]];

/**
 * Building one: its name and mark at the head, the mark in the color
 * chosen under it, then what it should do and how it is told that it is
 * done, its color, who builds it, and Start Building.
 */
export function build(pn, g) {
  let color = 0;
  const top = pn.y;
  pn.rows.push({ make: () => control(g, (c, add) => {
    const p = pen(), yc = top + 10;
    ring(p, M, yc - 10, M + 20, yc + 10, 5, "emk-agtile", 1);
    ACCENTS.forEach(([, tint]) => p.mark(M + 10, -yc, MARKS.pi, 10, "emk-mark emk-fill-" + tint, 1.4));
    text(p, M + 27, yc, "Paper Reviewer", 10.5, "emk-text emk-row emk-agname", 1.4);
    const marks = add(p).slice(1, 1 + ACCENTS.length);
    c.frame = () => marks.forEach((q, i) => { style(q.el, "display", i === color ? "" : "none"); });
  }) });
  pn.gap(28);
  const y0 = pn.y, field = (y, label, words, h) => {
    text(pn.base, L, y, label, SS, "emk-text", 1);
    ring(pn.base, L, y + 5.5, R, y + 5.5 + h, 3.2, "emk-field", 1);
    text(pn.base, L + 6, y + 5.5 + 7, words, TS - 0.3, "emk-text emk-row", 1.4);
    return y + 5.5 + h + 10;
  };
  // The card under its fields, so its ground never covers them.
  ring(pn.base, M, y0, W - M, y0 + 171, 5, "nf emk-cardg", 0.6);
  let y = field(y0 + 10, "Name", "Paper Reviewer", 14);
  y = field(y, "What should it do?", "Check a draft against its journal’s rules.", 22);
  y = field(y, "How can you tell it is done?", "Every rule is marked met or broken.", 22);
  text(pn.base, L, y, "Color", SS, "emk-text", 1);
  const yColor = y + 12;
  text(pn.base, L, y + 27, "Build it with", SS, "emk-text", 1);
  const yWith = y + 39.5;
  pn.y = y0 + 171;
  const yGo = pn.y + 14;
  pn.gap(28);
  pn.rows.push({ make: () => [
    swatches(g, L, 17, yColor, (i) => { color = i; }),
    choice(g, L, R, yWith, BUILDERS.map(([k, name, w]) => [name, (p, u, yc) => {
      mark(p, k, u - w - 1.5, yc, 5, 1.6);
      text(p, u + 3.5, yc, name, CS - 0.4, "emk-text emk-mid", 1.6);
    }]), 0, undefined, 14),
    primary(g, R - 46 + 8, R + 8, yGo, "Start Building"),
  ] });
}
