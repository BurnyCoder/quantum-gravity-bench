// Tiny SVG helpers shared by the charts (planck.js, timeline.js).
// Global context: charts are hand-built SVG (no chart library) and styled only through CSS classes in style.css,
// which keeps colours in one place and stays compatible with the page's CSP (no inline style attributes).
// SVG elements must be created in the SVG namespace:
// https://developer.mozilla.org/en-US/docs/Web/API/Document/createElementNS

const NS = 'http://www.w3.org/2000/svg';

/** Create an SVG element with attributes and optional text, append it to `parent` if given, and return it. */
export function el(tag, attrs = {}, parent = null, text = null) {
  const node = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);   // attributes like x, y, class (not style)
  if (text !== null) node.textContent = text;                             // textContent avoids HTML injection
  if (parent) parent.appendChild(node);
  return node;
}

/** Fresh <svg> sized to the container's current pixel width, replacing any previous chart in it. */
export function makeSvg(container, height, label) {
  const width = Math.max(300, Math.round(container.clientWidth || 600));   // px width; 300 px floor for tiny screens
  const svg = el('svg', { viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': label });
  container.replaceChildren(svg);                                          // drop the old render on resize
  return { svg, width };
}

/** Linear map of log10(value) from [lo, hi] (in log10 units) onto pixel range [x0, x1]. */
export function logScale(lo, hi, x0, x1) {
  return (value) => x0 + ((Math.log10(value) - lo) / (hi - lo)) * (x1 - x0);
}

/** Draw a horizontal log10 axis with decade ticks every `step` decades and "10^k" labels. */
export function logAxis(svg, scale, lo, hi, y, top, step = 1) {
  el('line', { x1: scale(10 ** lo), x2: scale(10 ** hi), y1: y, y2: y, class: 'axis' }, svg);
  for (let k = lo; k <= hi; k += step) {
    const x = scale(10 ** k);
    el('line', { x1: x, x2: x, y1: top, y2: y, class: 'grid' }, svg);      // dashed vertical gridline per decade
    const t = el('text', { x, y: y + 16, 'text-anchor': 'middle' }, svg, '10');
    el('tspan', { dy: -6, 'font-size': 9 }, t, String(k));                  // superscript exponent
  }
}

/** Re-run `render` whenever the container's width changes (ResizeObserver, MDN). */
export function onResize(container, render) {
  let lastWidth = 0;
  const ro = new ResizeObserver(() => {
    const w = Math.round(container.clientWidth);
    if (w !== lastWidth) { lastWidth = w; render(); }                       // ignore height-only changes
  });
  ro.observe(container);
}
