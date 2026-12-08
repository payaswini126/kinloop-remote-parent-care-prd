# KinLoop: caring for ageing parents from another city (Product Manager case study)

> A daily "I'm OK", medicine nudges and a local escalation ladder for India's sole earners whose parents live in another city.
> PRD, user research, JTBD, RICE/MoSCoW, North Star metrics, roadmap and a **working clickable prototype**, shipped as a static site.

![KinLoop showcase, desktop](docs/screenshots/desktop.png)

## Live demo
**https://kinloop-remote-parent-care-prd.vercel.app** (set up as a Vercel import of this repo)

- `/` is the story: an interactive hero (bend the Bengaluru ↔ Udupi "care thread", click or drag to send check-ins), the problem, and the PM process
- `/prd/` is the full PRD
- `/prototype/` is the clickable app (child and parent views, live escalation ladder)

## The problem
Razorpay's **Fix My Itch** list ([razorpay.com/m/fix-my-itch](https://razorpay.com/m/fix-my-itch/)) puts this in its Top 10 (Healthcare):
*"Why is caring for aging parents for sole earners across cities still fragmented & stressful?"*

Adult children, often the only earner, move to Bengaluru, Pune or abroad while their parents age at home. Most days, the only way to know a parent is OK is a phone call, and calls get missed. Medicines get skipped or run out. When something goes wrong, every emergency starts from zero, with hours spent calling people.

## Why it matters (real, cited data)
| Fact | Source |
|---|---|
| 149 M Indians aged 60+ in 2022 (10.5%), projected to reach **347 M (20.8%) by 2050** | [UNFPA India Ageing Report 2023](https://india.unfpa.org/sites/default/files/pub-pdf/20230926_india_ageing_report_2023_web_version_.pdf) |
| **22%** of older adults lived alone or only with a spouse in 2021, up from 9% in 1992 | [UNFPA India, *UHC for the Silver Dividend* (2025)](https://india.unfpa.org/sites/default/files/pub-pdf/2025-07/UHC%20for%20the%20Silver%20Dividend.pdf) |
| **36%** of older parents have at least one migrant child; 35% are empty nesters | [LASI 2017-18 analysis (PMC10523011)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10523011/) |
| **32.8%** of adults 60+ report hypertension, ~14% diabetes, 24% multimorbidity | [LASI multimorbidity study (PMC8961109)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8961109/) |
| Among 800 elderly patients, the **number of medications** was the top predictor of non-adherence to antihypertensives | [PMC9741836](https://pmc.ncbi.nlm.nih.gov/articles/PMC9741836/) |

## Approach (the PM work)
| Step | Output | Where |
|---|---|---|
| Discover | Desk research + a **synthetic** n=240 survey and interview guide | `analysis/generate_data.py`, `docs/PRD.md` §2 |
| Define | Problem statement, HMW, 5 whys, non-goals, 4 **synthetic** personas | `/prd/#problem`, `/prd/#research` |
| Jobs to be done | 4 job stories (reassurance, adherence, escalation, dignity) | `/prd/#jtbd` |
| Scope | MVP user stories + Given/When/Then acceptance criteria | `/prd/#scope` |
| Prioritise | **RICE** for 13 backlog items + **MoSCoW** board + a documented override | `docs/kinloop-rice-prioritisation.xlsx`, `/prd/#prioritise` |
| Measure | **North Star: covered parent-days / week**, 4 input metrics, 3 guardrails, computed with SQL | `analysis/sql/north_star.sql`, `/prd/#metrics` |
| Plan | Now / Next / Later roadmap with exit criteria, risks, experiment design, Jira backlog | `docs/jira-backlog.csv`, `/prd/#roadmap` |
| Prototype | Clickable app: one-tap check-in, dose ticks, refill warnings, escalation ladder, visits | `/prototype/` |

I read **Loot Drop**'s failure framework ([loot-drop.io/why-they-fail](https://www.loot-drop.io/why-they-fail)) while writing the risk register.

## Results / impact
- **RICE winner:** KL-1 one-tap check-in (score 8,100). Two deliberate overrides: the weekly digest (#2) waits for its data sources, and Kannada voice (#6) is a Must for parent adoption.
- **Synthetic pilot readout** (300 families, 8 weeks, seeded): covered parent-days go from **42.8% → 70.6%**. The voice cohort checks in 82.1% of days vs 74.5% for tap-only. This shows how a real pilot would be read and judged against the exit criteria. It is not a real outcome.
- A PRD that engineering, design and data can pick up directly: acceptance criteria, metric definitions with formulas, and a Jira-importable backlog.

> **Data honesty:** every public statistic is linked. The survey, personas, quotes and pilot are **SYNTHETIC** (seeded, reproducible) and labelled that way on every chart.

## Tech stack
- **Product:** PRD, JTBD, RICE, MoSCoW, North Star metric tree, Jira/Agile backlog (CSV import), Figma-style clickable prototype
- **Data:** Python (seeded simulation, RICE scoring, exports), SQL (ANSI/MySQL-compatible queries, run locally on Python's built-in sqlite3), Excel (`openpyxl`, live RICE formulas)
- **Site:** plain HTML, CSS and JavaScript, no build step. Data is pre-exported to `site/data/*.json`. Lenis smooth scroll (vendored, MIT), View Transitions API, IntersectionObserver reveals, a canvas hero, and a Power BI-style SVG dashboard
- **Design:** "Marigold & Plum" candy palette, Space Grotesk + Instrument Serif + JetBrains Mono, bento cards, stickers, pill toggles, hairline grid, frosted shrinking nav, marquee, clip-path wipes, `prefers-reduced-motion` support

## How to run
```bash
# 1. regenerate the data (optional; the JSON is committed)
pip install -r analysis/requirements.txt
python analysis/generate_data.py   # survey, RICE, roadmap, metrics, Excel, Jira CSV
python analysis/run_sql.py         # synthetic pilot -> SQL North Star -> site/data/pilot.json
python analysis/check_data.py      # sanity checks

# 2. view the site (any static server)
python -m http.server 8080 -d site   # then open http://localhost:8080
```

### Deploy on Vercel
Import the repo. Use the **Other** framework preset, leave the root directory empty, and add no environment variables. `vercel.json` sets no build or install command and `outputDirectory: "site"`.

## Repo layout
```
site/            static showcase (index, prd/, prototype/, assets/, data/*.json, vendor/lenis)
analysis/        generate_data.py, run_sql.py, check_data.py, sql/*.sql
docs/            PRD.md, RICE workbook (.xlsx), Jira backlog CSV, synthetic survey CSV, screenshots
vercel.json      static deploy config
```

## Screenshots
| Desktop | Mobile |
|---|---|
| ![desktop](docs/screenshots/desktop.png) | ![mobile](docs/screenshots/mobile.png) |

## Sources
- Idea: Razorpay, *Fix My Itch*, Top 10 problems: https://razorpay.com/m/fix-my-itch/ (accessed 8 Dec 2026)
- Loot Drop, *Startup Learning Framework*: https://www.loot-drop.io/why-they-fail (accessed 8 Dec 2026)
- UNFPA India, *India Ageing Report 2023*: https://india.unfpa.org/sites/default/files/pub-pdf/20230926_india_ageing_report_2023_web_version_.pdf
- UNFPA India, *UHC for the Silver Dividend* (2025): https://india.unfpa.org/sites/default/files/pub-pdf/2025-07/UHC%20for%20the%20Silver%20Dividend.pdf
- Physical and mental health among older parents: offspring migration and living arrangement (LASI 2017-18): https://pmc.ncbi.nlm.nih.gov/articles/PMC10523011/
- Chronic disease multimorbidity among older adults in India (LASI): https://pmc.ncbi.nlm.nih.gov/articles/PMC8961109/
- Determinants of adherence to antihypertensives among elderly: https://pmc.ncbi.nlm.nih.gov/articles/PMC9741836/

---
KinLoop is a portfolio concept by **Payaswini N** (Bengaluru), not a live service. Portfolio: https://payaswini-portfolio-seven.vercel.app/
