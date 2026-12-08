(async () => {
  const $ = s => document.querySelector(s), E = KL.esc;
  const [research, survey, rice, metrics, pilot, road, sources] = await Promise.all(
    ['research', 'survey', 'rice', 'metrics', 'pilot', 'roadmap', 'sources'].map(KL.json));
  const colour = { peri: 'c-peri', marigold: 'c-mari', mint: 'c-mint', pink: 'c-pink' };

  // 01 problem
  $('#problem-statement').textContent = research.problem.statement;
  $('#hmw').textContent = research.problem.hmw;
  $('#non-goals').innerHTML = research.problem.non_goals.map(g => `<li>${E(g)}</li>`).join('');
  $('#whys').innerHTML = research.problem.five_whys.map((w, i) => `<li class="reveal" style="--d:${i * .06}s">${E(w)}</li>`).join('');

  // 02 research
  $('#method').innerHTML = research.method.map((m, i) => `<div class="reveal" style="--d:${i * .06}s"><span class="mono muted">${String(i + 1).padStart(2, '0')}</span><h3 style="font-size:1.1rem;margin:6px 0">${E(m.step)}</h3><p class="muted" style="margin:0;font-size:.92rem">${E(m.detail)}</p></div>`).join('');
  const h = survey.headline;
  const kpis = [
    [h.worried_daily_pct, '%', 'worry most days (4-5 on a 5-point scale)', 'c-coral', '😟'],
    [h.avg_hours_sole_earner, ' h', 'a week sole earners spend coordinating care', 'c-mari', '⏱️'],
    [h.had_missed_med_pct, '%', 'knew of a missed or run-out medicine in the last 3 months', 'c-mint', '💊'],
    [h.would_pay_200_plus_pct, '%', 'would pay ₹200+ a month', 'c-peri', '💸']];
  $('#survey-kpis').innerHTML = kpis.map(([v, s, l, c, ic], i) => `<div class="card ${c} span-3 lift reveal" style="--d:${i * .06}s"><div class="icon-bubble" aria-hidden="true">${ic}</div><div class="big-num" data-count="${v}" data-suf="${s}">${v}${s}</div><p style="margin:6px 0 0;font-size:.95rem">${E(l)}</p><span class="src">SYNTHETIC · n=${survey.n}</span></div>`).join('');
  const barCols = ['var(--coral)', 'var(--marigold)', 'var(--peri)', 'var(--mint)', 'var(--pink)', 'var(--sky)', 'var(--lime)'];
  const drawBars = key => {
    const el = $('#survey-bars'), data = survey[key], max = Math.max(...data.map(d => d.pct));
    const paint = () => {
      el.innerHTML = data.map((d, i) => `<div class="bar"><span>${E(d.label)}</span><span class="bar__track"><span class="bar__fill" style="--c:${barCols[i % 7]}" data-w="${(d.pct / max * 100).toFixed(1)}"></span></span><b>${d.pct}%</b></div>`).join('');
      requestAnimationFrame(() => el.querySelectorAll('.bar__fill').forEach(b => { b.style.width = b.dataset.w + '%'; }));
    };
    if (el.children.length) KL.vt(paint); else paint();
  };
  drawBars('top_pain'); KL.seg($('#survey-seg'), drawBars);
  $('#personas').innerHTML = research.personas.map((p, i) => `<article class="card ${colour[p.colour]} span-6 persona lift reveal" style="--d:${i % 2 * .08}s">
    <div style="display:flex;gap:14px;align-items:center"><div class="face" aria-hidden="true">${p.emoji}</div><div><h3 style="margin:0">${E(p.name)}</h3><span class="mono">${E(p.role)}</span></div></div>
    <p style="margin:0">${E(p.bio)}</p>
    <div><b>Goals</b><ul>${p.goals.map(g => `<li>${E(g)}</li>`).join('')}</ul></div>
    <div><b>Pains</b><ul>${p.pains.map(g => `<li>${E(g)}</li>`).join('')}</ul></div>
    <p class="quote" style="margin:4px 0 0">"${E(p.quote)}"</p><span class="src">SYNTHETIC composite persona</span></article>`).join('');

  // 03 JTBD
  const jc = ['c-lime', 'c-cream', 'c-coral', 'c-mint'];
  $('#jobs').innerHTML = research.jtbd.map((j, i) => `<article class="card ${jc[i]} span-6 lift reveal" style="--d:${i % 2 * .08}s"><span class="pill">${E(j.theme)}</span><p class="jtbd" style="margin-top:14px"><b>When</b> ${E(j.when)}, <b>I want</b> ${E(j.want)}, <b>so</b> ${E(j.so)}.</p></article>`).join('');

  // 05 RICE
  let sortK = 'score', dir = -1;
  const mcls = m => 'm-' + m.split(/[ ']/)[0];
  const tbody = $('#rice tbody');
  const renderRice = () => {
    const rows = [...rice].sort((a, b) => (a[sortK] > b[sortK] ? 1 : a[sortK] < b[sortK] ? -1 : 0) * dir);
    tbody.innerHTML = rows.map(r => `<tr><td class="num">${r.rank}</td><td><b>${E(r.key)} · ${E(r.name)}</b><br><span class="muted" style="font-size:.86rem">${E(r.desc)}</span></td>
      <td class="num">${r.reach.toLocaleString('en-IN')}</td><td class="num">${r.impact}</td><td class="num">${Math.round(r.confidence * 100)}%</td><td class="num">${r.effort}</td>
      <td class="num"><span class="score-pill c-lime">${r.score.toLocaleString('en-IN')}</span></td><td><span class="score-pill ${mcls(r.moscow)}">${E(r.moscow)}</span></td></tr>`).join('');
    document.querySelectorAll('#rice th button').forEach(b => {
      const th = b.parentElement; th.setAttribute('aria-sort', b.dataset.k === sortK ? (dir > 0 ? 'ascending' : 'descending') : 'none');
      b.textContent = b.textContent.replace(/ [↑↓]$/, '') + (b.dataset.k === sortK ? (dir > 0 ? ' ↑' : ' ↓') : '');
    });
  };
  document.querySelectorAll('#rice th button').forEach(b => b.addEventListener('click', () => {
    dir = sortK === b.dataset.k ? -dir : (b.dataset.k === 'name' || b.dataset.k === 'rank' || b.dataset.k === 'moscow' ? 1 : -1); sortK = b.dataset.k;
    KL.vt(renderRice);
  }));
  renderRice();
  const groups = [['Must', 'c-coral'], ['Should', 'c-mari'], ['Could', 'c-mint'], ["Won't (now)", 'c-cream']];
  $('#moscow').innerHTML = groups.map(([g, c], i) => `<div class="col ${c} reveal" style="--d:${i * .06}s"><b>${E(g)}</b>${rice.filter(r => r.moscow === g).sort((a, b) => a.key.localeCompare(b.key, undefined, { numeric: true })).map(r => `<span class="chip">${E(r.key)} · ${E(r.name)}</span>`).join('')}</div>`).join('');

  // 06 metrics
  $('#nsm-name').textContent = metrics.north_star.name;
  $('#nsm-def').textContent = metrics.north_star.definition;
  $('#nsm-why').textContent = metrics.north_star.why;
  const ic = ['c-mint', 'c-peri', 'c-mari', 'c-sky'];
  $('#inputs').innerHTML = metrics.inputs.map((m, i) => `<div class="kpi ${ic[i]} reveal" style="--d:${i * .06}s"><span class="mono">Input ${i + 1}</span><p style="margin:6px 0;font-weight:600">${E(m.name)}</p><div class="t">${E(m.target)}</div><span class="label-note" style="color:var(--ink)">${E(m.formula)}</span></div>`).join('');
  $('#guards').innerHTML = metrics.guardrails.map(g => `<li>${E(g.name)}: <b>${E(g.target)}</b></li>`).join('');
  $('#biz').innerHTML = metrics.business.map(g => `<li>${E(g.name)}: <b>${E(g.target)}</b></li>`).join('');

  const svg = $('#chart'), W = 720, H = 280, P = { l: 44, r: 20, t: 24, b: 36 };
  const targets = { covered_pct: 65, checkin_rate_pct: 75, dose_rate_pct: 80, resolved_2h_pct: 90 };
  const drawChart = key => {
    const pts = pilot.weekly.map(w => w[key]); const lo = 30, hi = 100;
    const x = i => P.l + i * (W - P.l - P.r) / (pts.length - 1), y = v => P.t + (hi - v) / (hi - lo) * (H - P.t - P.b);
    const d = pts.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    const grid = [40, 60, 80, 100].map(v => `<line x1="${P.l}" x2="${W - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="rgba(23,19,31,.1)"/><text x="${P.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`).join('');
    const tgt = targets[key];
    svg.innerHTML = `<defs><linearGradient id="g1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#A99BF0" stop-opacity=".55"/><stop offset="1" stop-color="#A99BF0" stop-opacity="0"/></linearGradient></defs>${grid}
      <line x1="${P.l}" x2="${W - P.r}" y1="${y(tgt)}" y2="${y(tgt)}" stroke="#FF7A5C" stroke-width="2" stroke-dasharray="6 6"/><text x="${W - P.r}" y="${y(tgt) - 8}" text-anchor="end" style="fill:#B23A1F">target ${tgt}%</text>
      <path class="area" d="${d} L${x(pts.length - 1)},${H - P.b} L${P.l},${H - P.b} Z"/><path class="ln" d="${d}" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset 1.4s cubic-bezier(.22,1,.36,1)"/>
      ${pts.map((v, i) => `<circle class="dot" cx="${x(i)}" cy="${y(v)}" r="6"><title>Week ${i + 1}: ${v}%</title></circle><text x="${x(i)}" y="${H - 12}" text-anchor="middle">W${i + 1}</text>`).join('')}
      <text x="${x(pts.length - 1)}" y="${y(pts[pts.length - 1]) - 14}" text-anchor="end" style="font-size:13px;font-weight:600;fill:#17131F">${pts[pts.length - 1]}%</text>`;
    const ln = svg.querySelector('.ln');
    requestAnimationFrame(() => requestAnimationFrame(() => { ln.style.strokeDashoffset = 0; }));
  };
  const cio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { drawChart('covered_pct'); cio.disconnect(); } }, { threshold: .3 });
  cio.observe(svg); KL.seg($('#metric-seg'), drawChart);
  $('#cohorts').innerHTML = pilot.cohorts.map((c, i) => `<div class="kpi ${i ? 'c-cream' : 'c-lime'} span-6"><span class="mono">Cohort · ${c.cohort === 'voice' ? 'Kannada voice (KL-4)' : 'Tap only'}</span><div class="t">${c.checkin_rate_pct}% check-ins</div><span class="label-note" style="color:var(--ink)">${c.dose_rate_pct}% doses · ${c.families} families</span></div>`).join('');

  // 07 roadmap
  const rc = ['c-coral', 'c-mari', 'c-mint', 'c-cream'], name = Object.fromEntries(rice.map(r => [r.key, r.name]));
  $('#road').innerHTML = road.map((p, i) => `<div class="phase ${rc[i]} reveal" style="--d:${i * .08}s"><span class="mono">${E(p.window)}</span><h3>${E(p.phase)}</h3><b>${E(p.theme)}</b>
    <ul>${p.items.map(k => `<li>${E(k)} · ${E(name[k])}</li>`).join('')}</ul><p style="margin:0;font-size:.9rem">${E(p.goal)}</p><span class="pill">Exit: ${E(p.exit)}</span></div>`).join('');

  // 08 risks
  $('#risk-rows').innerHTML = research.risks.map(r => `<tr><td><b>${E(r.risk)}</b></td><td><span class="pill">${E(r.type)}</span></td><td>${E(r.mitigation)}</td><td class="muted">${E(r.lesson)}</td></tr>`).join('');

  // sources
  const all = [{ source: 'Idea', label: sources.idea_source.title, url: sources.idea_source.url }, { source: 'Also browsed', label: sources.also_browsed.title, url: sources.also_browsed.url }, ...sources.facts];
  $('#src-list').innerHTML = all.map(s => `<li><span class="mono muted">${E(s.source)}</span><br>${s.stat ? `<b>${E(s.stat)}</b> ${E(s.label)}` : E(s.label)}<br><a href="${s.url}">${E(s.url)}</a></li>`).join('');

  // TOC active state
  const links = [...document.querySelectorAll('.toc a')];
  const tio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-40% 0px -55% 0px' });
  document.querySelectorAll('.prd-sec').forEach(s => tio.observe(s));

  KL.observe(document.querySelector('.prd-layout')); KL.counts(document.querySelector('.prd-layout'));
})().catch(e => console.warn('PRD data failed to load', e));
