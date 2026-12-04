// Hero background: a causal set obtained by Poisson "sprinkling" into a region of 1+1-dimensional Minkowski spacetime.
// Global context: causal set theory models spacetime as a locally finite partial order; a standard way to get one that
// approximates flat spacetime is to sprinkle points uniformly at random (a Poisson process with density proportional
// to spacetime volume) and order them by the causal relation (Bombelli, Lee, Meyer & Sorkin, PRL 59, 521 (1987);
// review: Surya, Living Rev. Relativ. 22, 5 (2019), §3, where Poisson sprinkling is defined). We draw only the *links*
// (covering relations, the Hasse diagram), and animate light cones: a random event lights up its causal future and
// past in turn. For performance the point count is clamped to [MIN_POINTS, MAX_POINTS], so the density is exactly
// proportional to area only inside that range; conditional on the count, the points are i.i.d. uniform, which is
// exactly a Poisson sprinkling conditioned on N.
// Accessibility: the canvas is aria-hidden (decorative); the animation pauses via a button, stops off-screen or in a
// hidden tab, and is a single static frame under prefers-reduced-motion (WCAG 2.2 SC 2.2.2 Pause, Stop, Hide).

const DPR_CAP = 2;            // cap devicePixelRatio: sharper on HiDPI without 9x pixel cost on 3x phones
const AREA_PER_POINT = 4200;  // mean CSS px² per sprinkled point (density of the Poisson process)
const MIN_POINTS = 70, MAX_POINTS = 260;
const CONE_SPEED = 0.09;      // light-cone growth in px per ms (purely visual)
const HOLD_MS = 1400;         // pause after a cone has swept the canvas

/**
 * Poisson-distributed integer with mean `lambda` (Knuth's multiplication method). exp(-lambda) underflows to 0 near
 * lambda ≈ 745, after which the result is no longer Poisson; harmless here because any count above MAX_POINTS is clamped.
 */
function poisson(lambda) {
  const limit = Math.exp(-lambda);
  let k = 0, p = 1;
  do { k += 1; p *= Math.random(); } while (p > limit);
  return k - 1;
}

/**
 * Sprinkle points into the w×h rectangle (x right, time t upward) and compute links.
 * With c = 1 px/px, light rays run at 45° on screen. Light-cone coordinates u = t − x, v = t + x make the causal
 * relation a product order: p ≺ q  ⇔  u_p < u_q and v_p < v_q (q lies in the open future light cone of p).
 */
function sprinkle(w, h) {
  const n = Math.min(MAX_POINTS, Math.max(MIN_POINTS, poisson((w * h) / AREA_PER_POINT)));
  const pts = Array.from({ length: n }, () => {
    const x = Math.random() * w, t = Math.random() * h;          // uniform in the region = uniform in spacetime volume
    return { x, t, u: t - x, v: t + x };
  });
  pts.sort((a, b) => a.u - b.u);                                 // ascending u for the link scan below
  const links = [];
  for (let i = 0; i < n; i += 1) {
    // q (later in u) is a link from p iff q ≻ p and no r with p ≺ r ≺ q. Scanning the future of p in ascending u, every
    // candidate r with u_r < u_q has been seen, so q is a link iff v_q is below the minimum v of the future seen so far.
    let minV = Infinity;
    for (let j = i + 1; j < n; j += 1) {
      const p = pts[i], q = pts[j];
      if (q.u > p.u && q.v > p.v) {                              // q in the future of p
        if (q.v < minV) links.push([i, j]);                     // nothing strictly between: covering relation
        minV = Math.min(minV, q.v);
      }
    }
  }
  return { pts, links };
}

/** Read a colour token from style.css so the canvas uses the same palette as the rest of the page. */
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

export function init() {
  const canvas = document.getElementById('causal-set');
  const button = document.getElementById('causal-set-toggle');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const colors = { point: cssVar('--muted'), link: cssVar('--line'), future: cssVar('--cyan'), past: cssVar('--violet'), event: cssVar('--amber') };

  let w = 0, h = 0, set = null;
  let event = 0, radius = 0, holdUntil = 0, last = 0;          // current event index, cone "radius" in px of time, timers
  let paused = false, visible = true, raf = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);                     // draw in CSS pixels
    set = sprinkle(w, h);
    pickEvent();
  }

  function pickEvent() {
    event = Math.floor(Math.random() * set.pts.length);
    radius = 0;
  }

  /** Is point q inside the cone of the current event within "light travel distance" r (future or past)? */
  function coneSide(q, r) {
    const p = set.pts[event];
    const dt = q.t - p.t;
    if (Math.abs(dt) > r) return 0;                             // cone has not reached q yet
    if (q.u > p.u && q.v > p.v) return 1;                       // causal future
    if (q.u < p.u && q.v < p.v) return -1;                      // causal past
    return 0;                                                   // spacelike-separated: never related
  }

  function draw(r) {
    ctx.clearRect(0, 0, w, h);
    const { pts, links } = set;
    // Screen y grows downward, time t grows upward: y = h − t.
    ctx.lineWidth = 1;
    for (const [i, j] of links) {
      const a = pts[i], b = pts[j];
      const sa = coneSide(a, r), sb = coneSide(b, r);
      const side = sa && sa === sb ? sa : 0;                    // highlight a link only if both ends are in the same cone
      ctx.strokeStyle = side === 1 ? colors.future : side === -1 ? colors.past : colors.link;
      ctx.globalAlpha = side ? 0.9 : 0.55;
      ctx.beginPath(); ctx.moveTo(a.x, h - a.t); ctx.lineTo(b.x, h - b.t); ctx.stroke();
    }
    for (let k = 0; k < pts.length; k += 1) {
      const q = pts[k], side = k === event ? 2 : coneSide(q, r);
      ctx.fillStyle = side === 2 ? colors.event : side === 1 ? colors.future : side === -1 ? colors.past : colors.point;
      ctx.globalAlpha = side ? 1 : 0.7;
      ctx.beginPath(); ctx.arc(q.x, h - q.t, side === 2 ? 4 : 2.2, 0, 2 * Math.PI); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    raf = 0;
    const dt = last ? Math.min(now - last, 64) : 16;            // clamp long gaps (tab switches) to one step
    last = now;
    if (radius <= h) radius += CONE_SPEED * dt;                 // cone still sweeping across the canvas
    else if (!holdUntil) holdUntil = now + HOLD_MS;             // swept: hold the full cones briefly
    else if (now >= holdUntil) { pickEvent(); holdUntil = 0; }  // then start again from a new random event
    draw(radius);
    schedule();
  }

  function schedule() {
    if (!raf && !paused && visible && !reduceMotion.matches && !document.hidden) raf = requestAnimationFrame(frame);
  }

  function staticFrame() { draw(h); }                           // full cones of one event: the reduced-motion view

  resize();
  if (reduceMotion.matches) staticFrame(); else schedule();

  // Pause/resume button (shown only when JS runs).
  button.hidden = false;
  button.addEventListener('click', () => {
    paused = !paused;
    button.setAttribute('aria-pressed', String(paused));
    button.textContent = paused ? 'Resume animation' : 'Pause animation';
    last = 0;
    schedule();
  });
  // Stop when the hero scrolls out of view or the tab is hidden; resume when back.
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; schedule(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { last = 0; schedule(); });
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) staticFrame(); else schedule(); });
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); if (reduceMotion.matches || paused) staticFrame(); }, 200);  // debounce
  });
}
