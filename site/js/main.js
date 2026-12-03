// Entry point: loads only the enhancement modules whose target elements exist on the page.
// Global context: index.html is complete without JavaScript; each module below adds one interactive layer and
// reads its data from the static HTML (tables, data-* attributes), so content is never duplicated in JS.
// Dynamic import() keeps the modules independent: one failing module cannot break the others.
// (MDN, import(): https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/import)

const modules = [
  ['#causal-set', './causal-set.js'],          // hero animation
  ['#collider-calculator', './planck.js'],     // energy chart + collider-size calculator
  ['#timeline-chart', './timeline.js'],        // reference-programme timeline
  ['[data-inspire-recid]', './inspire.js'],    // live INSPIRE-HEP citation counts
];

for (const [selector, path] of modules) {
  if (!document.querySelector(selector)) continue;            // element absent: skip the download entirely
  import(path)
    .then((mod) => mod.init())
    .catch((err) => console.error(`[qgb] ${path} failed:`, err));  // log and keep the static content
}
