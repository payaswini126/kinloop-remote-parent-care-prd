# KinLoop PRD: a daily "I'm OK" for parents far away

| Field | Value |
|---|---|
| Owner | Payaswini N (PM) |
| Status | v1.0, ready for review (08 Dec 2026) |
| Team | 2 engineers, 1 designer, 1 data analyst |
| Pilot | 300 families, Bengaluru ↔ coastal and south Karnataka |
| North Star | Covered parent-days per week |

Idea source: [Razorpay Fix My Itch](https://razorpay.com/m/fix-my-itch/), Top 10 (Healthcare): *"Why is caring for aging parents for sole earners across cities still fragmented & stressful?"*

> **Data honesty:** public statistics are cited. The survey (n=240), personas, interview snippets and 8-week pilot are **SYNTHETIC**. They are seeded simulations that show how the research and the pilot would be analysed, not real findings.

## 1. Problem framing

Adult children who live in another city - often the sole earner - have no reliable, low-effort way to know their ageing parents are OK each day, to make sure medicines are taken, or to get local help fast when something goes wrong. Care runs on phone calls, WhatsApp groups and goodwill, so it is fragmented, stressful and fails exactly when it matters.

**How might we:** How might we give a far-away child daily peace of mind - without making their parents feel watched or adding another app they can't use?

**5 whys**
1. Why is the child stressed? → They don't know if their parents are OK today.
2. Why don't they know? → The only signal is a phone call, which parents miss or skip.
3. Why is a call the only signal? → No lightweight 'I'm fine' channel exists that parents will actually use.
4. Why won't parents use apps? → Apps are text-heavy, English-first and feel like surveillance.
5. Why does it fail in emergencies? → Local helpers have no clear trigger or protocol, so every crisis starts from zero.

**Non-goals:** Not a medical device or diagnosis tool; Not 24x7 nursing or home-care staffing (Later: partner attendants only); Not CCTV / location tracking of parents

### Why it matters (real data)
- **149M** Indians aged 60+ in 2022 (10.5% of the population) ([UNFPA India Ageing Report 2023](https://india.unfpa.org/sites/default/files/pub-pdf/20230926_india_ageing_report_2023_web_version_.pdf))
- **347M** projected 60+ population by 2050 (20.8%) ([UNFPA India Ageing Report 2023](https://india.unfpa.org/sites/default/files/pub-pdf/20230926_india_ageing_report_2023_web_version_.pdf))
- **22%** of older adults lived alone or only with a spouse in 2021, up from 9% in 1992 ([UNFPA India, UHC for the Silver Dividend (2025)](https://india.unfpa.org/sites/default/files/pub-pdf/2025-07/UHC%20for%20the%20Silver%20Dividend.pdf))
- **36%** of older parents have at least one migrant child; 35% are empty nesters ([LASI 2017-18 analysis, PMC10523011](https://pmc.ncbi.nlm.nih.gov/articles/PMC10523011/))
- **32.8%** of adults 60+ report hypertension; ~14% diabetes; 24% have multimorbidity ([LASI multimorbidity study, BMJ Open (PMC8961109)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8961109/))
- **800** elderly patients studied: number of medications was the top predictor of antihypertensive non-adherence ([Determinants of Adherence to Antihypertensives Among Elderly (PMC9741836)](https://pmc.ncbi.nlm.nih.gov/articles/PMC9741836/))

## 2. User research

**Method:** Desk research (UNFPA India Ageing Report 2023, LASI 2017-18 papers, Fix My Itch problem statement) → Survey (simulated) (n=240 adult children 200+ km from a parent 60+; seeded simulation shows the analysis plan) → Interview guide (8 x 30-min calls planned: 5 children, 3 parents; script in docs/PRD.md) → Affinity map (Notes clustered into 6 pain themes → 4 jobs-to-be-done)

### Survey readout (SYNTHETIC, n=240, seed 20261208)
Screener: Adult children aged 22-40 living 200+ km from at least one parent aged 60+.

- 62.5% worry most days (4-5 on a 5-point scale)
- Sole earners spend 4.7 h a week coordinating care (all respondents: 4.2 h)
- 63.3% knew of a missed or run-out medicine in the last 3 months
- 60.4% would pay ₹200+ a month

| Top pain | % |
|---|---|
| Not knowing if they are OK today | 30.4 |
| Medicines missed or run out | 20.4 |
| No one local in an emergency | 18.8 |
| Parents hide problems to not worry me | 12.5 |
| Hospital reports scattered | 10.8 |
| Siblings not sharing the load | 7.1 |

### Interview guide (planned: 5 children, 3 parents, 30 min)
1. Walk me through the last time you worried about your parents. What did you do first?
2. How do you know they're OK on a normal day? What tells you?
3. Tell me about the last time a medicine was missed or ran out. How did you find out?
4. Who is the nearest person you could ask to go to their door? How would you ask them?
5. (Parents) How do you feel when your children call to check on you?
6. (Parents) What would make telling them 'I'm fine' easy and not annoying?

### Personas (SYNTHETIC composites)
- **Ananya, 27**, Primary user · the far-away child. Product analyst in Koramangala, Bengaluru. Only child and sole earner for her parents in Udupi (401 km away). Dad, 64, is diabetic; Mum, 59, has high BP. *"I check the family group between every meeting. It's not care, it's anxiety."*
- **Rahul, 34**, Primary user · sole earner, sibling abroad. Plant engineer in Pune. Widowed mother, 71, lives alone in Mysuru with arthritis. Sister in Dubai sends money but can't help on the ground. *"When Amma fell, it took me 3 hours of calls just to get someone to her door."*
- **Shanta, 68**, Secondary user · the parent. Retired school teacher in Udupi. Uses a basic Android for WhatsApp and YouTube bhajans. Reads Kannada comfortably, English slowly. *"Tell me one button. I will press one button. Not ten."*
- **Prakash, 45**, Supporting user · local helper. Neighbour who runs a medical shop two lanes away. Happy to help but busy from 9 am to 9 pm. *"Give me a clear message and I'll be there in 10 minutes."*

## 3. Jobs to be done
- **Reassurance:** When it's 10 am and I haven't heard from my parents, I want a calm signal that they're OK, so I can focus on work without spiralling.
- **Adherence:** When a dose is due and I'm 400 km away, I want to know it was taken (or nudge someone), so a skipped BP tablet doesn't become a hospital visit.
- **Escalation:** When something seems wrong and nobody answers, I want the right local person to go to the door, fast, so help starts in minutes, not hours of calls.
- **Dignity:** When I'm the parent and my child keeps calling to check, I want one easy way to say 'I'm fine' in my language, so I feel respected, not watched.

## 4. Solution and MVP scope
MVP = KL-1 one-tap check-in, KL-2 escalation ladder, KL-3 dose confirmation, KL-4 Kannada/Hindi voice prompts.

**Acceptance criteria, KL-2 ladder**
- Given no check-in by the parent's cut-off, when 0 min pass, then the parent gets a voice re-prompt.
- When 15 min pass unresolved, then the child gets a push notification and an automatic call.
- When 30 min pass unresolved, then the first local circle member gets an SMS with the address.
- When anyone marks "OK", then the ladder stops and everyone sees who resolved it and when.
- The ladder fires at most once a day, and the parent can snooze it for travel.

## 5. Prioritisation (RICE + MoSCoW)
Reach = families/quarter (10,000 sign-up funnel) · Impact 0.25-3 · Confidence · Effort = person-weeks. Live-formula version: `docs/kinloop-rice-prioritisation.xlsx`; Jira import: `docs/jira-backlog.csv`.

| # | Key | Feature | R | I | C | E | RICE | MoSCoW |
|---|---|---|---|---|---|---|---|---|
| 1 | KL-1 | One-tap 'I'm OK' daily check-in | 9000 | 3 | 90% | 3 | 8100 | Must |
| 2 | KL-7 | Weekly care digest on WhatsApp | 7800 | 1 | 90% | 1.5 | 4680 | Should |
| 3 | KL-2 | Missed check-in escalation ladder | 8200 | 3 | 80% | 5 | 3936 | Must |
| 4 | KL-3 | Medicine schedule + dose confirm | 7400 | 2 | 80% | 4 | 2960 | Must |
| 5 | KL-5 | Refill predictor + pharmacy reorder | 6200 | 2 | 70% | 3 | 2893 | Should |
| 6 | KL-4 | Kannada / Hindi voice prompts | 6500 | 2 | 70% | 4 | 2275 | Must |
| 7 | KL-6 | Care circle with shared tasks | 5200 | 1 | 80% | 3 | 1387 | Should |
| 8 | KL-8 | Report & appointment vault | 4100 | 1 | 70% | 3 | 957 | Could |
| 9 | KL-9 | BP / sugar log with trends | 3800 | 1 | 60% | 3 | 760 | Could |
| 10 | KL-10 | Verified local attendant visits | 2600 | 2 | 50% | 8 | 325 | Could |
| 11 | KL-11 | Sibling expense split | 2100 | 0.5 | 60% | 2 | 315 | Won't (now) |
| 12 | KL-13 | In-app teleconsult | 1800 | 1 | 40% | 8 | 90 | Won't (now) |
| 13 | KL-12 | Smartwatch fall detection | 900 | 3 | 30% | 10 | 81 | Won't (now) |

**Override, on purpose:** KL-7 (weekly digest) ranks #2 on RICE but summarises data from KL-1 and KL-3, so it ships in Next. KL-4 (voice) ranks #6 but is a Must: parents who aren't comfortable with English text won't check in otherwise.

## 6. Success metrics
**North Star: Covered parent-days per week**: Parent-days where the parent checked in (or a missed check-in was resolved by the circle within 2 hours) AND every scheduled dose was confirmed. It counts the outcome the child actually wants - a day they did not need to worry about - instead of app opens.

| Input metric | Target | Formula |
|---|---|---|
| Check-in completion | ≥ 75% | check-ins ÷ parent-days |
| Missed check-in resolved < 2 h | ≥ 90% | resolved escalations ÷ escalations |
| Dose confirmation rate | ≥ 80% | confirmed doses ÷ scheduled doses |
| Active care circles (2+ members) | ≥ 40% | circles with 2+ weekly active ÷ circles |

Guardrails: Parent opt-out rate < 5% / month; False-alarm escalations < 1 per family / week; Notifications per parent ≤ 3 / day. Business: W8 family retention ≥ 55%; Free → paid (Later phase) ≥ 8%.

### Pilot readout (SYNTHETIC, `analysis/run_sql.py` + `analysis/sql/north_star.sql`)
| Week | Covered % | Check-in % | Dose % | Resolved <2h % |
|---|---|---|---|---|
| W1 | 42.8 | 68.8 | 72.7 | 86.7 |
| W2 | 48.0 | 70.9 | 75.7 | 86.3 |
| W3 | 54.9 | 76.3 | 79.3 | 91.6 |
| W4 | 63.2 | 79.0 | 84.1 | 89.3 |
| W5 | 67.2 | 82.3 | 86.1 | 91.9 |
| W6 | 70.8 | 82.5 | 87.7 | 92.1 |
| W7 | 70.4 | 83.2 | 87.1 | 94.6 |
| W8 | 70.6 | 83.6 | 87.4 | 92.4 |

Cohorts: voice 82.1% check-ins / 85.6% doses; tap_only 74.5% check-ins / 79.3% doses.

## 7. Roadmap
| Phase | Window | Theme | Items | Exit criteria |
|---|---|---|---|---|
| Now | Dec 2026 - Feb 2027 | Know they're OK today | KL-1, KL-2, KL-3, KL-4 | ≥70% check-in completion for 4 straight weeks |
| Next | Mar - May 2027 | Share the load | KL-5, KL-6, KL-7 | ≥40% circles with 2+ active members |
| Later | Jun - Sep 2027 | Help on the ground | KL-8, KL-9, KL-10 | ₹299/mo plan: ≥8% free→paid conversion |
| Explore | Parked | Bets we're not making yet | KL-11, KL-12, KL-13 | Evidence from 2 user-research rounds |

## 8. Risks
| Risk | Type | Mitigation | Lesson |
|---|---|---|---|
| Parents feel surveilled and stop checking in | Value | Parent controls what is shared; one-tap 'I'm fine'; framed as 'saying good morning' | Building for the buyer, not the user |
| Neighbours burn out from alerts | Usability | Ladder calls the neighbour only after parent + child steps fail; ≤1 false alarm/week guardrail | Ignoring the supply side |
| Willingness to pay is low for 'reassurance' | Viability | Free core; charge for attendant visits (Later) where money already changes hands | Monetising too early |
| Health data privacy (DPDP Act 2023) | Feasibility | Consent per data type, data minimisation, no diagnosis claims | Compliance as an afterthought |

I read [Loot Drop's startup failure framework](https://www.loot-drop.io/why-they-fail) while writing this; the lessons above are my own wording.

## 9. Launch and experiment plan
- **Hypothesis:** voice prompts in the parent's language will lift daily check-in completion by at least 5 points over tap-only.
- **Design:** 300 families, randomised 50/50, 8 weeks. Primary metric: check-in rate. Secondary: dose rate and opt-outs.
- **Decision rule:** scale to Next if covered parent-days ≥ 65% by week 6 and opt-outs stay under 5% a month.
- **Sprints (2 weeks each):** S1 KL-1 · S2 KL-3 · S3 KL-2 + SMS · S4 KL-4 + pilot onboarding.
