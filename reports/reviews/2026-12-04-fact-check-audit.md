# Independent fact-check audit — 2026-12-03/04

Scope: every factual claim in `site/index.html`, `README.md` and the source comments in `site/js/*.js`, checked
against primary sources. Earlier audits were ignored. Nothing was removed; corrections were made in place and new
citations added.

## Method

| Check | How | Result |
|---|---|---|
| Bibliographic metadata | Crossref API for every DOI (title, authors, journal, volume, pages, year) | 49/49 match; 9 new DOIs added, all resolve |
| arXiv ids | INSPIRE API (`arxiv:` queries) and the arXiv export API | 37/37 match title and authors; 5 new ids added |
| INSPIRE record ids | INSPIRE API `recid:` query | 11/11 point at the stated papers (3233777 = arXiv:2611.34924) |
| Calculator physics | Recomputed in Python from CODATA 2022 and the PDG 2025 formulas | All page figures reproduce (below) |
| News, conference, review and benchmark claims | Primary pages read in full (publisher, arXiv HTML, conference programme, PDG PDF) | See tables |
| Internal consistency | Script: every `href="#ref-…"` resolves and every reference is cited; README count = `<li>` count | 108/108, no orphans |

## Calculator recomputation (no change needed)

| Quantity | Page | Recomputed |
|---|---|---|
| E_P / E_LHC (1.220890×10¹⁹ GeV / 13.6 TeV) | ≈ 9.0 × 10¹⁴ | 8.977 × 10¹⁴ |
| Ring bending radius, E_P/2 per beam, 8.33 T | ≈ 258 ly | 258.4 ly (153.7 ly at 14 T) |
| Linac length, 100 MV/m | ≈ 12,900 ly, ≈ 1/8 Milky Way | 12,905 ly = 0.129 × 10⁵ ly |
| Linac length, 31.5 MV/m (ILC) | "tens of thousands of ly" | 40,970 ly |
| 1 light-year (Julian year) | c × 365.25 d | 9,460,730,472,580,800 m |
| Proton synchrotron loss per turn at that radius | "would dominate completely" | U₀ ≈ 4.4×10⁴⁸ eV ≈ 7×10²⁰ × beam energy |
| Cosmic ray √s, 10²⁰ eV proton on nucleon at rest (new row) | ≈ 430 TeV | √(2Em_pc²) = 433 TeV; PDG: "factor of approximately 30" above LHC |

PDG 2025 "Accelerator physics of colliders" (Shiltsev & Zimmermann, ch. 31): Eq. 31.1 (E_b[GeV] = 0.3 Z (Bρ)[T m]),
Eq. 31.14 (ΔE_SR ∝ γ⁴/ρ), ILC 31.5 MV/m, CLIC up to 100 MV/m and the plasma-luminosity statement (§31.5.4) all verified.

## Corrections made

| # | Claim as published | Problem | Correction | Source |
|---|---|---|---|---|
| 1 | Musk "predicted Grok might discover new physics within a year" | Paraphrase too strong/short | Quote: "might discover new physics next year, and within two years, I'd say almost certainly"; reference title fixed (was the URL slug) | [Rolling Stone, 10 Jul 2025](https://www.rollingstone.com/culture/culture-news/elon-musk-grok-4-ai-chatbot-claims-new-technologies-1235382228/) |
| 2 | GRB 221009A: E_QG,1 > 10 E_P | Abstract rounding; summary gives 1.0×10²⁰ GeV (sub-) / 1.1×10²⁰ GeV (superluminal) ≈ 8 / 9 E_P | Precise values stated, abstract wording noted | [arXiv:2402.06009v3](https://arxiv.org/html/2402.06009v3) |
| 3 | Zimmermann: "only" near the Schwinger field could ~10¹⁰ m suffice | "Only" is not in the text | "estimates that at the Schwinger critical field (~10¹² MV/m) … about 10¹⁰ m could reach the Planck scale" | [arXiv:1801.03170](https://arxiv.org/abs/1801.03170) |
| 4 | Small positive Λ cited to Carlip §10.1 | Carlip says "nearly vanishing" | Attributed separately (Smolin: small positive; Carlip: nearly vanishing) | [gr-qc/0108040](https://arxiv.org/abs/gr-qc/0108040), [hep-th/0303185](https://arxiv.org/abs/hep-th/0303185) |
| 5 | Unification cited to Smolin §2.2–2.4 | §2.2 is cosmology, §2.4 foundations | §2.3 | [hep-th/0303185](https://arxiv.org/abs/hep-th/0303185) |
| 6 | Visions §2.2: unitarity, causality, stability | Same section records disagreement on unitarity in QG | Caveat added | [SciPost CommRep 11](https://scipost.org/SciPostPhysCommRep.11) |
| 7 | "Slow signal": cited reviews span 1 yr → 3 decades | Twistor review as cited was 50 yr (1967 → 2017) | Added Penrose & MacCallum 1973 (Phys. Rep.) to table and timeline; range now true as "earliest major review cited"; caveat on earlier lecture notes (Sorkin 2003/2005) | [doi:10.1016/0370-1573(73)90008-2](https://doi.org/10.1016/0370-1573(73)90008-2), [gr-qc/0309009](https://arxiv.org/abs/gr-qc/0309009) |
| 8 | Timeline dots "Baez" (1998) and "De Pietri, Freidel, Krasnov & Rovelli" (2000) | Caption says dots are papers cited in the table, but neither was cited | Both added to references and table | [doi:10.1088/0264-9381/15/7/004](https://doi.org/10.1088/0264-9381/15/7/004), [doi:10.1016/S0550-3213(00)00005-5](https://doi.org/10.1016/S0550-3213(00)00005-5) |
| 9 | Panel: blind journal-style review "as in First Proof" (batch 1 cited) | Blind refereeing (~30 referees, double-blind) was introduced in batch 2; batch 1 had none | Cite batch 2; reference split in two | [arXiv:2606.18119](https://arxiv.org/abs/2606.18119), [arXiv:2602.05192](https://arxiv.org/abs/2602.05192) |
| 10 | Attribution classes "adapted from" the Erdős AI wiki | Wiki categories are 1(a)–(d) / 2(a)–(d); no "undisclosed" class | "Our own scheme, inspired by…"; class U marked as ours | [Erdős AI wiki](https://github.com/teorth/erdosproblems/wiki/AI-contributions-to-Erd%C5%91s-problems) |
| 11 | INSPIRE self-citations = "any shared author" | INSPIRE also excludes co-authors' citing papers; collaboration name above 20 authors | INSPIRE wording used (site and `inspire.js`) | [INSPIRE help](https://help.inspirehep.net/knowledge-base/citation-metrics/) |
| 12 | TheoPhysEval: "a 2026 model scored 98% … authors flag possible memorization" | 98% was an agent (GPT-6 Astra in Codex) with tools; authors infer "significant memorization of the literature" from small drops without web search | Reworded | [arXiv:2610.16733](https://arxiv.org/abs/2610.16733) |
| 13 | CritPt best base model 5.7% | v1–v2 reported 4.0%; 5.7% from v3 | Cite v3 | [arXiv:2509.26574v3](https://arxiv.org/abs/2509.26574v3) |
| 14 | Yang–Mills "affirmed by a committee led by David Gross" | OpenAI selected Gross, who picked the committee | "OpenAI-convened committee" | [Scientific American, 11 Nov 2026](https://www.scientificamerican.com/article/openais-shepherds-affirm-blockbuster-physics-result/) |
| 15 | Navier–Stokes: "Lab claim" | Blow-up uses a smooth external force (Clay statements C/D); experts call it a loophole; Lean–proof mismatch argued | Status updated with both sources | [OpenAI](https://openai.com/index/navier-stokes-solution/), [Scientific American, 20 Nov 2026](https://www.scientificamerican.com/article/ai-just-solved-the-real-navier-stokes-problem/), [arXiv:2610.08144](https://arxiv.org/abs/2610.08144) |
| 16 | arXiv "added … year-long suspensions" | Article calls it "a matter of enforcement, rather than a new rule" | Reworded and put in chronological order | [CERN Courier, 23 Jul 2026](https://cerncourier.com/a/arxivs-one-strike-rule-on-ai/) |
| 17 | Watchlist: "(sole author, Stanford)", "No matter fields" | Affiliation is Leinweber ITP, Stanford; acknowledgements thank "my OpenAI colleagues"; §2 toy model has a scalar | All three stated | [arXiv:2611.34924v2](https://arxiv.org/html/2611.34924v2) |
| 18 | "Most energetic collider … 13.6 TeV" | Ambiguous (Pb–Pb totals are higher; cosmic rays exceed it) | "proton–proton centre-of-mass"; cosmic-ray row added to table and chart | [PDG 2025 Cosmic rays](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-cosmic-rays.pdf), [Bird 1995](https://doi.org/10.1086/175344) |
| 19 | Context lede "AI systems now solve many well-posed research problems" | Overclaim given the table's disputed/unverified statuses | "credited with contributions to a growing number … several still disputed or unverified" | Context table |
| 20 | README "problem-solving benchmarks are saturating" | CritPt best base model was 5.7% | Replaced with the sourced numbers | CritPt v3, TheoPhysEval |
| 21 | Kiefer "518 (15)" | 15 is the series volume; issue is 1–2 | "518 (1–2)" | [Crossref](https://doi.org/10.1002/andp.200651801-210) |
| 22 | Zimmermann 2018, TPBench cited as preprints | Both published | NIM A 909, 33–37; Mach. Learn.: Sci. Technol. 6, 030505 | [doi:10.1016/j.nima.2018.01.034](https://doi.org/10.1016/j.nima.2018.01.034), [doi:10.1088/2632-2153/adfcb0](https://doi.org/10.1088/2632-2153/adfcb0) |
| 23 | Surya 2019 §2 for sprinkling (`causal-set.js`) | Defined in §3 | §3; hero caption now cites it | [arXiv:1903.11544](https://arxiv.org/abs/1903.11544) |
| 24 | `causal-set.js`: Knuth sampler "fine for λ < ~700" | exp(−λ) underflows near 745; counts are clamped anyway | Comment corrected; clamp documented | — |

## Citations added for previously unsourced claims

- How physicists judge QG proposals → Carlip 2001 §10, Visions 2025.
- No reference programme experimentally confirmed → Addazi et al. 2022.
- Community bias toward established, well-connected authors → Merton 1968 (Matthew effect); Tomkins et al. 2017
  (controlled single- vs double-blind experiment, computer science).
- Light-year definition → IAU (archived page; the live URL now returns 404).
- Causal-set sprinkling → Surya 2019 §3.

## Verified, unchanged

All 2026 items exist and match: Chandrasekaran arXiv:2611.34924 (abstract, hep-th + gr-qc + math-ph, v1 25 Nov,
v2 30 Nov, ~400M-token acknowledgement, no journal publication), Mogni arXiv:2611.40520, the Oppenheim Substack quote,
The Rundown (Woit, Carroll), LHC LS3 since 29 Jun 2026, Loops'26 Hangzhou 24–29 May 2026, 404 Media rate limits,
GPT-5.2 Pro gluon conjecture and author order (arXiv:2602.12176). Also verified: Hsu PLB 872 (2026) and "originated
de novo from GPT-5"; Oppenheim and Diósi critiques; the Hossenfelder "AI slop period" comment; Gizmodo "vibe physics";
DeepMind unstable singularities; arXiv CS review policy; Clay rules wording; FCC-hh 85 TeV / 90.7 km / 14 T / early
2070s; GR24 sessions D1 (LQG and spin foams), D2 (string theory), D3 (causal sets, CDT, NCG, AS, other approaches);
Strings 2025, Loops'22, COST CA18108 and CA23130; Handbook of Quantum Gravity (2024, one section per approach); Oriti
2009 Part assignments (five Parts); Abdo 2009 (1.19 → "1.2") and Vasileiou 2013 (7.6) limits; Loeb's 10,000 ly;
Hossenfelder's "size of our galaxy"; CODATA 2022 E_P and l_P; NASA Earth radius and Milky Way diameter; GitHub Action
versions and deploy-pages issue #451.

## Open caveats (not errors)

- The leaderboard rests on literature searches; a missed class-A candidate is possible.
- GR24 session D3 includes "other approaches", so the dashes for GFT, Hořava–Lifshitz and twistors mean "not named",
  as the table legend already says ("not verified").
- INSPIRE citation counts change daily; the site fetches them live and never scores on them.
- An earlier causal-set overview (Sorkin, 1990 Latin American Symposium) may predate Sorkin 2003; its proceedings
  details could not be confirmed, so it was not cited.
