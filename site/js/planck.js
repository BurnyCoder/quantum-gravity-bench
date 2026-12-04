// Planck-gap section: energy dot plot, collider-size calculator and size comparison chart.
// Global context: shows why Planck-scale physics is out of reach of direct collider tests. All energies and
// reference lengths are read from the static HTML (#machines table rows, .ref-size spans), which cite their sources;
// this module only holds physical constants and the two textbook formulas below.

import { el, makeSvg, logScale, logAxis, onResize } from './svg.js';

// ---- Constants (exact SI definitions) ----
// Speed of light, exact: 299 792 458 m/s (NIST CODATA, https://physics.nist.gov/cgi-bin/cuu/Value?c).
export const C = 299792458;
// Light-year = c × one Julian year of 365.25 days (IAU usage) = 9 460 730 472 580 800 m.
export const LIGHT_YEAR_M = C * 365.25 * 86400;
// Magnetic rigidity coefficient: p[GeV/c] = 0.299 792 458 · B[T] · ρ[m]. PDG 2025 "Accelerator physics of colliders",
// Eq. 31.1 writes E_b[GeV] = 0.3 Z (Bρ)[T m] with E ≈ pc; for Z = 1 the exact factor is c × 10⁻⁹ (from p = eBρ with p
// in GeV/c).
export const RIGIDITY = C * 1e-9;

// ---- Formulas ----
/** Bending radius (m) for a beam of momentum ≈ energy `beamGeV` (ultra-relativistic, pc ≈ E) in a dipole field `tesla`. */
export function ringRadiusM(beamGeV, tesla) {
  return beamGeV / (RIGIDITY * tesla);
}
/** Total active length (m) of two linacs giving centre-of-mass energy `ecmGeV` (each beam ecm/2) at gradient `gevPerM`. */
export function linacLengthM(ecmGeV, gevPerM) {
  return 2 * (ecmGeV / 2) / gevPerM;          // two linacs, each accelerating one beam to ecm/2
}

// ---- Formatting ----
const sig = (x, digits = 3) => Number(x.toPrecision(digits)).toLocaleString('en-US');
/** Human-readable length: metres, kilometres, astronomical units or light-years. */
export function formatLength(m) {
  if (m < 1e4) return `${sig(m)} m`;
  if (m < 1e10) return `${sig(m / 1e3)} km`;
  if (m < 0.05 * LIGHT_YEAR_M) return `${sig(m / 149597870700)} au`;       // 1 au, IAU 2012 Resolution B2
  return `${sig(m / LIGHT_YEAR_M)} light-years`;
}
/** "9.0 × 10^14" as DOM nodes (text + <sup>) for an <output>. */
function setPowerOfTen(output, x) {
  const k = Math.floor(Math.log10(x));
  const mantissa = (x / 10 ** k).toFixed(1);
  const sup = document.createElement('sup');
  sup.textContent = String(k);
  output.replaceChildren(`${mantissa} × 10`, sup);
}

// ---- Data from the HTML ----
function readMachines() {
  return [...document.querySelectorAll('#machines tbody tr[data-gev]')].map((tr) => ({
    key: tr.dataset.key, label: tr.dataset.label, gev: Number(tr.dataset.gev),
  }));
}
function readReferenceSizes() {
  return [...document.querySelectorAll('#collider-calculator .ref-size')].map((s) => ({
    label: s.dataset.label,
    m: s.dataset.m ? Number(s.dataset.m) : Number(s.dataset.ly) * LIGHT_YEAR_M,   // light-year entries converted to m
  }));
}

// ---- Charts ----
/** Dot plot of collision energies on a log axis, with the LHC→Planck gap marked. */
function drawEnergyChart(box, machines) {
  const lo = 3, hi = 20;                                  // axis: 10^3 … 10^20 GeV
  const rowH = 34, top = 14, height = top + machines.length * rowH + 48;
  const { svg, width } = makeSvg(box, height, 'Collision energies on a logarithmic axis from 10^3 to 10^20 GeV; data in the table above.');
  const labelW = Math.min(150, width * 0.36);
  const x = logScale(lo, hi, labelW, width - 16);
  const axisY = top + machines.length * rowH + 6;
  logAxis(svg, x, lo, hi, axisY, top - 6, width < 520 ? 2 : 1);
  machines.forEach((m, i) => {
    const y = top + i * rowH + rowH / 2;
    el('text', { x: labelW - 10, y: y + 4, 'text-anchor': 'end', class: 'lbl' }, svg, m.label);
    const dot = el('circle', { cx: x(m.gev), cy: y, r: 7, class: `dot ${m.key === 'planck' ? 'dot-planck' : 'dot-machine'}` }, svg);
    el('title', {}, dot, `${m.label}: ${m.gev.toExponential(3)} GeV`);
  });
  const lhc = machines.find((m) => m.key === 'lhc'), planck = machines.find((m) => m.key === 'planck');
  if (lhc && planck) {
    const y = top + machines.indexOf(planck) * rowH + rowH / 2;
    el('line', { x1: x(lhc.gev), x2: x(planck.gev) - 10, y1: y, y2: y, class: 'gap' }, svg);   // dashed gap marker
  }
  el('text', { x: width - 16, y: axisY + 32, 'text-anchor': 'end' }, svg, 'GeV, log scale');   // unit on its own line below the ticks
}

/** Dot plot of reference lengths plus the two computed collider sizes, on a log axis in metres. */
function drawSizeChart(box, refs, ringM, linacM) {
  const items = [
    ...refs.map((r) => ({ ...r, cls: 'dot-ref' })),
    { label: 'Ring radius', m: ringM, cls: 'dot-ring' },
    { label: 'Linear collider', m: linacM, cls: 'dot-linac' },
  ].sort((a, b) => a.m - b.m);
  const lo = 3, hi = 23;                                  // axis: 1 km … 10^23 m (beyond the Milky Way)
  const rowH = 26, top = 12, height = top + items.length * rowH + 48;
  const { svg, width } = makeSvg(box, height, 'Collider sizes compared with reference lengths on a logarithmic axis in metres.');
  const labelW = Math.min(150, width * 0.36);
  const x = logScale(lo, hi, labelW, width - 16);
  const axisY = top + items.length * rowH + 6;
  logAxis(svg, x, lo, hi, axisY, top - 6, width < 520 ? 4 : 2);
  items.forEach((it, i) => {
    const y = top + i * rowH + rowH / 2;
    el('text', { x: labelW - 10, y: y + 4, 'text-anchor': 'end', class: 'lbl' }, svg, it.label);
    const cx = Math.min(Math.max(x(it.m), labelW), width - 16);   // keep dots inside the plot if a slider goes extreme
    const dot = el('circle', { cx, cy: y, r: 6, class: `dot ${it.cls}` }, svg);
    el('title', {}, dot, `${it.label}: ${formatLength(it.m)}`);
  });
  el('text', { x: width - 16, y: axisY + 32, 'text-anchor': 'end' }, svg, 'metres, log scale');   // unit on its own line below the ticks
}

// ---- Wiring ----
export function init() {
  const machines = readMachines();
  const refs = readReferenceSizes();
  const planck = machines.find((m) => m.key === 'planck');
  const lhc = machines.find((m) => m.key === 'lhc');
  const bInput = document.getElementById('b-field');
  const gInput = document.getElementById('gradient');
  const ringOut = document.getElementById('ring-out');
  const linacOut = document.getElementById('linac-out');
  const energyBox = document.getElementById('energy-chart');
  const sizeBox = document.getElementById('size-chart');
  const milkyWay = refs.find((r) => r.label === 'Milky Way');

  setPowerOfTen(document.getElementById('energy-gap'), planck.gev / lhc.gev);   // E_P / E_LHC ≈ 9.0 × 10^14
  const renderEnergy = () => drawEnergyChart(energyBox, machines);
  renderEnergy();
  onResize(energyBox, renderEnergy);

  function update() {
    const tesla = Number(bInput.value);
    const mvPerM = 10 ** Number(gInput.value);                          // slider holds log10(MV/m)
    const ringM = ringRadiusM(planck.gev / 2, tesla);                   // each beam carries E_P / 2
    const linacM = linacLengthM(planck.gev, mvPerM / 1000);             // MV/m → GeV/m
    bInput.setAttribute('aria-valuetext', `${tesla.toFixed(2)} tesla`);
    gInput.setAttribute('aria-valuetext', `${sig(mvPerM)} megavolts per metre`);
    ringOut.textContent = `≈ ${formatLength(ringM)} (at ${tesla.toFixed(2)} T)`;
    const frac = milkyWay ? ` ≈ ${sig(linacM / milkyWay.m, 2)} × the Milky Way's diameter` : '';
    linacOut.textContent = `≈ ${formatLength(linacM)} (at ${sig(mvPerM)} MV/m)${frac}`;
    drawSizeChart(sizeBox, refs, ringM, linacM);
  }
  bInput.addEventListener('input', update);
  gInput.addEventListener('input', update);
  update();
  onResize(sizeBox, update);
}
