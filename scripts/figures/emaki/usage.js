import { CS, M, SS, TS, W, box, choice, control, glyph, hl, mark, ring, text } from "./settings.js";
import { pen } from "./window.js";

/**
 * The Usage page (docs/usage.qmd), laid out on the settings' pane by the
 * settings' engine (settings.js, `lay`), as the app draws it
 * (`workbench/usage_page.rs`): the tokens, what they would cost and the
 * sessions, a bar a day, the four things a token is priced as, then the
 * projects and the models, each with its share. The time chosen at the
 * head changes all of it, a page of the pane each; a bar under the pointer
 * says its day, its tokens and its dollars over the chart. The projects
 * and the numbers are made up, and add up: the days, the projects and the
 * models each come to the sum over them.
 */

/** Tokens in three figures and dollars with cents until a thousand, as the app writes them (format.rs). */
const tokens = (n) => { const [v, u] = n >= 999.5e6 ? [n / 1e9, "B"] : n >= 999.5e3 ? [n / 1e6, "M"] : [n / 1e3, "k"]; return v.toFixed(v < 9.995 ? 2 : v < 99.95 ? 1 : 0) + u; };
const dollars = (v) => (v >= 999.995 ? "$" + Math.round(v).toLocaleString("en-US") : "$" + v.toFixed(2));

/** How wide such a figure is in the wordmark's face, semibold, per unit of size. */
const across = (n) => [...n].reduce((w, c) => w + (c === "." ? 0.28 : c === "M" ? 0.91 : c === "B" || c === "k" ? 0.6 : 0.56), 0);

/** What was used each day, in thousands of tokens: thirty days, then the eleven weeks and months before in one bar each. */
const DAYS = [320, 410, 0, 90, 640, 720, 510, 380, 450, 120, 0, 860, 930, 700, 540, 610, 180, 60, 790, 1040, 880, 660, 720, 240, 0, 970, 1180, 830, 900, 460];
const WEEKS = [610, 1450, 1980, 1240, 2350, 2900, 2480, 3120, 2760, 3540, 3310, 4050];
const NAMES = ["Nov 30", ...Array.from({ length: 29 }, (_, i) => "Dec " + (i + 1))];
/** Each project's share, and each model's with its price for a thousand tokens. */
const PROJECTS = [["emaki", 0.46], ["website", 0.29], ["paper-review", 0.17], ["notes", 0.08]];
const MODELS = [["claude", "Opus 5.6", 0.58, 0.0131], ["codex", "GPT-6.2-Sol", 0.27, 0.0088], ["antigravity", "Gemini 4 Neon", 0.15, 0.0042]];
const RATE = MODELS.reduce((n, [, , share, rate]) => n + share * rate, 0);
/** The four kinds: input, output and what is written to the cache are the sum; what the cache gives again stands beside them. */
const KINDS = [["Input", 0.22, 0.13], ["Output", 0.31, 0.46], ["Cache write", 0.47, 0.27], ["Cache read", 14.2, 0.14]];

/** The three times: each its bars as [name, thousands of tokens], what is named under them, and its sessions. */
const TIMES = [
  { bars: DAYS.slice(-7).map((n, i) => [NAMES[23 + i], n]), every: 1, sessions: 23 },
  { bars: DAYS.map((n, i) => [NAMES[i], n]), every: 7, sessions: 96 },
  { bars: [...WEEKS, ...[0, 7, 14, 21].map((d) => DAYS.slice(d + 2, d + 9).reduce((a, b) => a + b, 0))].map((n, i) => [["Sep 8", "Sep 15", "Sep 22", "Sep 29", "Oct 6", "Oct 13", "Oct 20", "Oct 27", "Nov 3", "Nov 10", "Nov 17", "Nov 24", "Dec 1", "Dec 8", "Dec 15", "Dec 22"][i], n]), every: 3, sessions: 371 },
];

export function usage(pn, g) {
  const top = pn.y;
  text(pn.base, M + 2, top + 9, "Usage", 13, "emk-text emk-row emk-agname", 1);
  pn.gap(27);
  const y0 = pn.y, X0 = M + 2, X1 = W - M - 2, ends = [];
  pn.current = 2;
  TIMES.forEach(({ bars, every, sessions }, page) => {
    pn.page = page;
    pn.y = y0;
    const from = pn.base.out.length, sum = bars.reduce((n, [, v]) => n + v, 0) * 1000, p = pn.base;
    // The three figures.
    [[tokens(sum), "tokens", 0], [dollars((sum / 1000) * RATE), "at API prices", 62], [String(sessions), "sessions", 134]].forEach(([n, word, u]) => {
      text(p, X0 + u, pn.y + 6, n, 11.5, "emk-text emk-lit", 1);
      text(p, X0 + u, pn.y + 15.5, word, SS, "emk-text", 1);
    });
    pn.gap(33);
    // The chart: a line over it with the most, one under it, a bar a day between them and the days named under.
    const CH = 46, y1 = pn.y + CH, most = Math.max(...bars.map(([, v]) => v)), step = (X1 - X0) / bars.length, bw = Math.min(step - 1.6, 12);
    hl(p, X0, X1, pn.y, "nf lo", 0.8);
    hl(p, X0, X1, y1, "nf lo", 0.8);
    text(p, X1, pn.y - 4.6, tokens(most * 1000), SS - 0.4, "emk-text emk-end", 1);
    bars.forEach(([name, v], i) => {
      const u = X0 + (i + 0.5) * step, back = bars.length - 1 - i, y = pn.y;
      if (back % every === 0) text(p, back ? u : Math.min(u, X1 - 6), y1 + 6, back || page === 2 ? name : "Today", SS - 0.4, "emk-text emk-mid", 1);
      pn.rows.push({ page, make: () => {
        const c = control(g, (c, add) => {
          const q = pen(), h = v ? Math.max(1, (v / most) * (CH - 1)) : 0;
          if (h) ring(q, u - bw / 2, y1 - h, u + bw / 2, y1, Math.min(1.4, h / 2), "emk-usebar", 1);
          text(q, X0, y - 4.6, [name, ...(v ? [tokens(v * 1000), dollars(v * RATE)] : [])].join(" · "), SS - 0.4, "emk-text emk-row emk-said", 1);
          add(q);
          c.hits.push({ r: box(X0 + i * step, y, X0 + (i + 1) * step, y1), act: () => null });
        });
        c.look = true;
        return c;
      } });
    });
    pn.gap(CH + 19);
    // The four kinds, side by side.
    KINDS.forEach(([name, share, cost], i) => {
      const u = X0 + i * ((X1 - X0) / 4), n = tokens(sum * share);
      text(p, u, pn.y, name, SS, "emk-text", 1);
      text(p, u, pn.y + 9, n, TS, "emk-text emk-lit", 1);
      text(p, u + across(n) * TS + 3.4, pn.y + 9.2, dollars((sum / 1000) * RATE * cost), SS - 0.2, "emk-text", 1);
    });
    pn.gap(28);
    // The projects, then the models: what leads a row, its name, its share, its tokens and its dollars.
    const rows = (head, list) => {
      text(p, X0, pn.y, head, 8.4, "emk-text emk-row emk-agname", 1);
      pn.gap(12);
      list.forEach(([lead, name, share, cost]) => {
        const y = pn.y + 2;
        lead(p, X0 + 3, y);
        text(p, X0 + 11, y, name, TS, "emk-text emk-row", 1);
        ring(p, X1 - 122, y - 1, X1 - 70, y + 1, 1, "emk-track", 1);
        ring(p, X1 - 122, y - 1, X1 - 122 + 52 * share, y + 1, 1, "emk-share", 1.1);
        text(p, X1 - 34, y, tokens(sum * share), CS + 0.2, "emk-text emk-row emk-end", 1);
        text(p, X1, y, dollars(cost), CS + 0.2, "emk-text emk-end", 1);
        pn.gap(14);
      });
      pn.gap(7);
    };
    rows("Projects", PROJECTS.map(([name, share]) => [(q, u, y) => glyph(q, "folder", u, y, 6.6, 1), name, share, (sum / 1000) * RATE * share]));
    rows("Models", MODELS.map(([k, name, share, rate]) => [(q, u, y) => mark(q, k, u, y, 5.4, 1), name, share, (sum / 1000) * share * rate]));
    pn.tag(from);
    ends.push(pn.y);
  });
  pn.page = null;
  pn.y = Math.max(...ends) - 4;
  pn.rows.push({ make: () => choice(g, X1 - 104, X1, top + 9, ["7 days", "30 days", "All time"], 2, (i) => { pn.current = i; }) });
}
