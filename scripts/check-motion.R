# Whether anything that moves on the site makes the browser do work for
# nothing (AGENTS.md, Motion). Opens each rendered page in Chrome, leaves it
# at rest, then goes over everything that answers a pointer or a press, and
# says what breaks a rule:
#
#   kept    a layer is kept inside the page (`will-change`, something fixed
#           to the window, or a motion ended that holds its last frame), which
#           in Safari lifts the whole page into another
#   jumps   a rule sets `opacity` or `transform` itself on what fades or moves by
#           a number (`--fade`, `--shift`, `--turn`), so it changes at once
#   rest    a frame is asked for, or an attribute written, with nothing moving
#   same    an attribute is written with the value it has
#   made    an element is made while a thing moves
#   moved   more than one element changes place at a time
#   layers  a layer is made as a motion begins and dropped at its end (a menu
#           pressed open is one of its own while it is open)
#
#   quarto render && Rscript scripts/check-motion.R            # every page
#   Rscript scripts/check-motion.R docs/index.html index.html  # some
#   Rscript scripts/check-motion.R --site=https://emaki.lol/ index.html
#
# Needs Chrome, and the packages chromote and httpuv. Chrome's layers are not
# Safari's, so a new motion is looked at in Safari too.

suppressPackageStartupMessages({ library(chromote); library(httpuv) })

args <- commandArgs(TRUE)
site <- sub("^--site=", "", grep("^--site=", args, value = TRUE))
pages <- grep("^--", args, value = TRUE, invert = TRUE)
if (!length(pages)) pages <- list.files("_site", "\\.html$", recursive = TRUE)
if (!length(pages)) stop("Nothing in _site: run `quarto render` first.")
if (!length(site)) {
  port <- randomPort()
  server <- startServer("127.0.0.1", port, list(staticPaths = list("/" = staticPath("_site", indexhtml = TRUE))))
  site <- sprintf("http://127.0.0.1:%d/", port)
}

# Counts, from before the page's own scripts run.
WATCH <- "(() => {
  const M = window.__m = { raf: 0, writes: 0, same: {}, made: {}, moved: 0 };
  const name = (e) => e.tagName.toLowerCase() + (e.getAttribute('class') ? '.' + e.getAttribute('class').split(' ').join('.') : '');
  const raf = window.requestAnimationFrame;
  window.requestAnimationFrame = (f) => { M.raf++; return raf.call(window, f); };
  const set = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (k, v) {
    M.writes++;
    if (this.getAttribute(k) === String(v)) { const n = name(this) + ' ' + k; M.same[n] = (M.same[n] || 0) + 1; }
    return set.call(this, k, v);
  };
  const seen = new WeakSet();
  new MutationObserver((list) => {
    const places = new Set();
    for (const m of list) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (seen.has(n)) places.add(n); else M.made[name(n)] = (M.made[name(n)] || 0) + 1;
      seen.add(n); n.querySelectorAll('*').forEach((e) => seen.add(e));
    }
    M.moved = Math.max(M.moved, places.size);
  }).observe(document, { childList: true, subtree: true });
  window.__clear = () => { M.raf = M.writes = M.moved = 0; M.same = {}; M.made = {}; };
})()"

# What keeps a layer inside the page, its marks before and after it too, and
# a motion that has ended and still holds its last frame (a fill forwards).
KEPT <- "[...new Set([...[...document.querySelectorAll('#quarto-content main, #quarto-content main *')].flatMap((e) => ['', '::before', '::after'].filter((p) => {
  const s = getComputedStyle(e, p || null);
  return s.willChange !== 'auto' || (!p && s.position === 'fixed');
}).map((p) => e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + [...e.classList].map((c) => '.' + c).join('') + p)),
  ...document.getAnimations().filter((a) => a.playState === 'finished').map((a) => (a.animationName || a.transitionProperty) + ' held on ' + (a.effect.target.id ? '#' + a.effect.target.id : a.effect.target.tagName.toLowerCase()))])].join(', ')"

# A thing that moves by a number, and a rule elsewhere that sets the property
# the number is read by, a state's most often.
JUMPS <- "(() => {
  const rules = [], out = new Set();
  const walk = (list) => { for (const r of list) { if (r.selectorText) rules.push(r); else if (r.cssRules) walk(r.cssRules); } };
  for (const s of document.styleSheets) try { walk(s.cssRules); } catch (e) {}
  const mark = (s) => (s.match(/::?(before|after)/) || [''])[0].replace(/^:+/, '');
  const bare = (s) => s.replace(/::?(before|after)/g, '').replace(/:(hover|active|focus-visible|focus-within|focus|visited)/g, '') || '*';
  const all = (s) => { try { return document.querySelectorAll(s); } catch (e) { return []; } };
  const is = (e, s) => { try { return e.matches(s); } catch (x) { return false; } };
  for (const r of rules) {
    const by = r.style.transitionProperty + ' ' + r.style.transition;
    const reads = [['opacity', /--fade/], ['transform', /--shift|--turn/]].filter(([, n]) => n.test(by));
    if (reads.length) for (const e of all(bare(r.selectorText))) for (const q of rules) for (const [p] of reads) {
      const v = q.style[p];
      if (v && !v.includes('var(--') && mark(q.selectorText) === mark(r.selectorText) && is(e, bare(q.selectorText))) out.add(q.selectorText + ' { ' + p + ' }');
    }
  }
  return [...out].join(', ');
})()"

# One of each kind of thing that answers the pointer, by its classes; the
# frame's, the same on every page, once.
FIND <- "((done) => {
  const seen = new Set(); window.__els = [];
  for (const e of document.querySelectorAll('#hero-fig, .fig, a, button, [role=button], .card, .layout-part')) {
    const r = e.getBoundingClientRect();
    if (r.width < 5 || !e.checkVisibility({ visibilityProperty: true }) || e.closest('.dl-menu, .gh-dropdown')) continue;
    const at = e.closest('#quarto-sidebar') ? 'menu ' : e.closest('.navbar') ? 'navbar ' : e.closest('footer') ? 'footer ' : e.closest('#TOC') ? 'contents ' : '';
    const k = at + (e.id === 'hero-fig' ? 'the handscroll' : e.matches('.fig') ? 'figure ' + e.dataset.figure : e.tagName.toLowerCase() + [...e.classList].map((c) => '.' + c).join(''));
    if (seen.has(k) || done.includes(k)) continue;
    seen.add(k); __els.push([e, k, e.matches('.fig, #hero-fig'), e.matches('.dl-more, .gh-widget-trigger'), !!at, e.matches('.settings-fig')]);
  }
  return __els.length;
})(%s)"

b <- ChromoteSession$new(width = 1280, height = 900)
js <- function(x) b$Runtime$evaluate(x, returnByValue = TRUE)$result$value
json <- function(x) jsonlite::fromJSON(js(sprintf("JSON.stringify(%s)", x)))
layers <- integer()
invisible(b$LayerTree$layerTreeDidChange(callback_ = function(m) if (length(m$layers)) layers <<- c(layers, length(m$layers))))
# Time passes in the page, so the events of its frames are heard meanwhile.
pass <- function(ms) invisible(b$Runtime$evaluate(sprintf("new Promise((r) => setTimeout(r, %d))", ms), awaitPromise = TRUE))
point <- function(x, y) invisible(b$Input$dispatchMouseEvent("mouseMoved", x = x, y = y))
invisible(b$Page$addScriptToEvaluateOnNewDocument(WATCH))

press <- function(x, y) for (type in c("mousePressed", "mouseReleased")) b$Input$dispatchMouseEvent(type, x = x, y = y, button = "left", clickCount = 1)

done <- character()
found <- 0
say <- function(page, what, rule, detail) {
  found <<- found + 1
  cat(sprintf("%-22s %-36s %-7s %s\n", page, what, rule, detail))
}
top <- function(l) paste(sprintf("%s (%s)", names(l), unlist(l)), collapse = ", ")

for (page in pages) {
  loaded <- b$Page$loadEventFired(wait_ = FALSE)
  b$Page$navigate(paste0(site, sub("index\\.html$", "", page)))
  b$wait_for(loaded)
  # Chrome stops telling of its layers when the page changes, until asked again.
  b$LayerTree$disable()
  b$LayerTree$enable()
  pass(800)
  # Down the page and back, so what rises as it comes into view has risen.
  for (y in seq(0, js("document.documentElement.scrollHeight"), 500)) {
    js(sprintf("scrollTo({ top: %d, behavior: 'instant' })", as.integer(y)))
    pass(80)
  }
  js("scrollTo({ top: 0, behavior: 'instant' })")
  point(2, 450)
  pass(1500)
  js("__clear()")
  pass(800)
  m <- json("__m")
  kept <- js(KEPT)
  if (nzchar(kept)) say(page, "at rest", "kept", kept)
  jumps <- js(JUMPS)
  if (nzchar(jumps)) say(page, "in the sheet", "jumps", jumps)
  if (m$raf || m$writes) say(page, "at rest", "rest", sprintf("%d frames, %d writes", m$raf, m$writes))

  for (i in seq_len(js(sprintf(FIND, jsonlite::toJSON(done)))) - 1) {
    js(sprintf("__els[%d][0].scrollIntoView({ block: 'center', behavior: 'instant' })", i))
    point(2, 450)
    pass(900)
    e <- json(sprintf("(([e, k, fig, press, frame, works]) => { const r = e.getBoundingClientRect(); return { k, fig, press, frame, works, x: r.x, y: r.y, w: r.width, h: r.height }; })(__els[%d])", i))
    js("__clear()")
    rest <- tail(layers, 1)
    layers <- integer()
    if (e$frame) done <- c(done, e$k)
    # A figure is crossed, its controls worked where it has some; anything
    # else is pointed at; then left.
    if (e$fig) for (t in 0:20) {
      x <- e$x + e$w * (0.08 + 0.84 * t / 20)
      y <- e$y + e$h * (0.5 + 0.4 * sin(t))
      point(x, y)
      if (e$works) press(x, y)
      pass(20)
    }
    else point(e$x + e$w / 2, e$y + e$h / 2)
    pass(500)
    if (e$press) for (n in 1:2) { js(sprintf("__els[%d][0].click()", i)); pass(400) }
    point(2, 450)
    pass(500)
    m <- json("__m")
    if (length(m$same)) say(page, e$k, "same", top(head(m$same[order(-unlist(m$same))], 3)))
    if (length(m$made)) say(page, e$k, "made", top(head(m$made, 3)))
    if (m$moved > 1) say(page, e$k, "moved", sprintf("%d at a time", m$moved))
    if (length(layers) && length(rest) && (min(layers) < rest || max(layers) > rest + e$press)) say(page, e$k, "layers", sprintf("%d at rest, %d to %d moving", rest, min(layers), max(layers)))
    if (!length(layers)) layers <- rest
  }
}
invisible(b$close())
cat(if (found) sprintf("%d to look at\n", found) else sprintf("%d pages: nothing made, moved or written for nothing\n", length(pages)))
quit(status = as.integer(found > 0))
