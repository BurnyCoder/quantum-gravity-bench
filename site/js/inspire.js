// Live citation counts from the INSPIRE-HEP literature API.
// Global context: the page never hard-codes citation numbers. Every element with data-inspire-recid="<INSPIRE record
// id>" already links to its INSPIRE record (static fallback); this module adds the live counts — all citations and
// citations excluding self-citations — with ONE batched request per page load and a 24-hour localStorage cache.
// Counts are context only and never used for scoring (see #milestones).
// API: https://github.com/inspirehep/rest-api-doc (search endpoint /api/literature, `q`, `size`, `fields`; rate limit
// 15 requests / 5 s per IP). CORS is not documented there, but the API was observed (2026-12-03) to send
// `Access-Control-Allow-Origin: *`, so a plain GET works from the browser.
// Self-citations, per INSPIRE: citations from papers by the cited paper's authors or their co-authors on any paper;
// for papers with more than 20 authors the collaboration name is used. https://help.inspirehep.net/knowledge-base/citation-metrics/

const API = 'https://inspirehep.net/api/literature';
const CACHE_KEY = 'qgb-inspire-v1';
const CACHE_MS = 24 * 60 * 60 * 1000;   // 24 h
const TIMEOUT_MS = 8000;

/** Read the cache if it is fresh and covers every requested record id. */
function readCache(recids) {
  try {
    const cached = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (cached && Date.now() - cached.time < CACHE_MS && recids.every((id) => id in cached.counts)) return cached;
  } catch { /* storage disabled or corrupt entry: fall through to a fetch */ }
  return null;
}

/** One GET for all record ids: q = "recid:a or recid:b …", returning only the fields we need. */
async function fetchCounts(recids) {
  const params = new URLSearchParams({
    q: recids.map((id) => `recid:${id}`).join(' or '),
    size: String(recids.length),                       // default page size is 10, so ask for all of them
    fields: 'control_number,citation_count,citation_count_without_self_citations',
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);   // give up after 8 s; the static links remain
  try {
    const res = await fetch(`${API}?${params}`, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const counts = {};
    for (const hit of json.hits.hits) {
      const m = hit.metadata;
      counts[String(m.control_number)] = { all: m.citation_count, noSelf: m.citation_count_without_self_citations };
    }
    const result = { time: Date.now(), counts };
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(result)); } catch { /* quota or privacy mode: skip caching */ }
    return result;
  } finally {
    clearTimeout(timer);
  }
}

/** Prepend "N (M excl. self) · " before the element's existing INSPIRE link. */
function render(span, count) {
  const strong = document.createElement('span');
  strong.className = 'inspire-count';
  strong.textContent = count.all.toLocaleString('en-US');
  const rest = document.createTextNode(` (${count.noSelf.toLocaleString('en-US')} excl. self-citations) · `);
  span.replaceChildren(strong, rest, ...[...span.querySelectorAll('a')]);   // keep the record link(s)
}

function setStatus(text) {
  const status = document.getElementById('inspire-status');
  if (status) status.textContent = text;
}

export async function init() {
  const spans = [...document.querySelectorAll('[data-inspire-recid]')];
  const recids = [...new Set(spans.map((s) => s.dataset.inspireRecid))];
  let data = readCache(recids);
  try {
    if (!data) data = await fetchCounts(recids);
  } catch (err) {
    console.warn('[qgb] INSPIRE fetch failed:', err);
    for (const s of spans) s.append(' · live count unavailable');
    setStatus('Live citation counts are unavailable right now; each INSPIRE link still works.');
    return;
  }
  for (const s of spans) {
    const count = data.counts[s.dataset.inspireRecid];
    if (count) render(s, count); else s.append(' · count not returned');
  }
  const when = new Date(data.time).toISOString().slice(0, 16).replace('T', ' ');
  setStatus(`Citation counts fetched live from INSPIRE-HEP at ${when} UTC (cached for 24 h).`);
}
