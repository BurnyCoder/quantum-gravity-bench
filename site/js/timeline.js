// Timeline of the reference programmes: one row per approach, a line from its first listed paper to the
// "last checked" date, and a dot for each paper cited in the recognition matrix.
// Global context: data come from the #approaches table rows (data-name, data-events="year|label;year|label"), so the
// chart can never disagree with the cited table. Colours come from the row's ap-* class (style.css custom properties).

import { el, makeSvg, onResize } from './svg.js';

/** Parse data-events "1987|Label;2019|Label" into [{year, label}], sorted by year. */
function parseEvents(attr) {
  return attr.split(';').map((s) => {
    const [year, ...rest] = s.split('|');
    return { year: Number(year), label: rest.join('|').trim() };
  }).sort((a, b) => a.year - b.year);
}

function readApproaches() {
  return [...document.querySelectorAll('#approaches tbody tr.ap')].map((tr) => ({
    name: tr.dataset.name,
    cls: [...tr.classList].find((c) => c.startsWith('ap-')),   // e.g. "ap-lqg" → --accent colour
    events: parseEvents(tr.dataset.events),
  }));
}

/** Year of the page's "last checked" date (the first <time> in #status), so lines end where the data were checked. */
function checkedYear() {
  const t = document.querySelector('#status time[datetime]');
  return t ? new Date(t.dateTime).getFullYear() : new Date().getFullYear();
}

function draw(box, rows, endYear) {
  const startYear = 1960, stopYear = Math.ceil((endYear + 1) / 10) * 10;   // axis 1960 … next decade
  const narrow = box.clientWidth < 520;                                     // phones: labels go above the lines
  const rowH = narrow ? 42 : 30, top = 10, height = top + rows.length * rowH + 30;
  const { svg, width } = makeSvg(box, height, 'Timeline of reference quantum gravity programmes from their first listed paper to today; data in the table above.');
  const labelW = narrow ? 10 : Math.min(200, width * 0.36);
  const x = (year) => labelW + ((year - startYear) / (stopYear - startYear)) * (width - labelW - 14);
  const axisY = top + rows.length * rowH + 4;
  el('line', { x1: x(startYear), x2: x(stopYear), y1: axisY, y2: axisY, class: 'axis' }, svg);
  const step = width < 520 ? 20 : 10;
  for (let year = startYear; year <= stopYear; year += step) {
    el('line', { x1: x(year), x2: x(year), y1: top - 4, y2: axisY, class: 'grid' }, svg);
    el('text', { x: x(year), y: axisY + 16, 'text-anchor': 'middle' }, svg, String(year));
  }
  el('line', { x1: x(endYear), x2: x(endYear), y1: top - 4, y2: axisY, class: 'tl-now' }, svg);   // "last checked" marker
  rows.forEach((row, i) => {
    const y = top + i * rowH + rowH / 2 + (narrow ? 7 : 0);               // narrow: shift the line below its label
    const g = el('g', { class: row.cls }, svg);                          // class sets --accent for its children
    if (narrow) el('text', { x: labelW, y: y - 11, 'text-anchor': 'start', class: 'lbl' }, g, row.name);
    else el('text', { x: labelW - 10, y: y + 4, 'text-anchor': 'end', class: 'lbl' }, g, row.name);
    const first = row.events[0].year;
    const line = el('line', { x1: x(first), x2: x(endYear), y1: y, y2: y, class: 'tl-line' }, g);
    el('title', {}, line, `${row.name}: ${endYear - first} years since ${first}`);
    for (const ev of row.events) {
      const dot = el('circle', { cx: x(ev.year), cy: y, r: 5.5, class: 'tl-dot' }, g);
      el('title', {}, dot, `${ev.year}: ${ev.label}`);                  // native tooltip with the cited event
    }
  });
}

export function init() {
  const box = document.getElementById('timeline-chart');
  const rows = readApproaches();
  const endYear = checkedYear();
  const render = () => draw(box, rows, endYear);
  render();
  onResize(box, render);
}
