(async () => {
  const $ = s => document.querySelector(s), E = KL.esc;
  const seed = await KL.json('prototype');
  const app = $('#app'), toastEl = $('#toast'), logEl = $('#log'), device = $('#device'), tabbar = $('#tabbar');
  let S, timer, toastT;
  const fresh = () => ({
    mode: 'child', tab: 'home', clock: '09:12',
    checkin: { appa: '07:48', amma: null },
    taken: { m1: '08:34', m2: '08:34', m3: null, m4: null, m5: null },
    ladder: { active: false, step: 0, resolvedBy: null, at: null }, ordered: {}, visits: seed.visits.slice()
  });
  const P = id => seed.parents.find(p => p.id === id);
  const log = msg => { const li = document.createElement('li'); li.textContent = `${S.clock}  ${msg}`; logEl.prepend(li); };
  const toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  const swap = fn => KL.vt(fn);
  const statusOf = id => {
    if (S.checkin[id]) return `<span class="status st-ok">✓ OK · ${S.checkin[id]}</span>`;
    if (S.ladder.active && id === 'amma') return `<span class="status st-esc">● Escalating</span>`;
    return `<span class="status st-wait">… Waiting · by ${P(id).cutoff}</span>`;
  };
  const dosesDone = () => Object.values(S.taken).filter(Boolean).length;
  const dueNow = m => m.time <= S.clock;

  const views = {
    home() {
      const total = seed.meds.length, done = dosesDone();
      const low = seed.meds.filter(m => Math.floor(m.left / m.perDay) <= 5 && !S.ordered[m.name]);
      const uniq = [...new Map(low.map(m => [m.name, m])).values()];
      return `<p class="hud muted" style="margin:4px 0 2px">Tuesday · 8 Dec</p><h3 style="font-size:1.5rem;margin:0 0 14px">Morning, ${E(seed.child)} ☀️</h3>
        ${seed.parents.map(p => `<div class="a-card ${S.checkin[p.id] ? 'c-mint' : (S.ladder.active && p.id === 'amma' ? 'c-coral' : 'c-cream')}"><div class="a-row"><div class="a-ava" aria-hidden="true">${p.emoji}</div><div style="flex:1"><b>${E(p.name)}</b> <span class="muted" style="font-size:.8rem">${p.age} · ${E(p.city)}</span><br>${statusOf(p.id)}</div>
          ${!S.checkin[p.id] ? `<button class="a-btn ghost" data-act="nudge" data-id="${p.id}">Nudge</button>` : ''}</div></div>`).join('')}
        <div class="a-card"><div class="a-row" style="justify-content:space-between"><b>Today's doses</b><span class="mono">${done}/${total}</span></div><div class="meter"><i style="width:${done / total * 100}%"></i></div></div>
        ${uniq.map(m => `<div class="a-card c-mari"><b>⚠️ ${E(m.name)} runs out in ${Math.floor(m.left / m.perDay)} days</b><p style="margin:4px 0 10px;font-size:.85rem">for ${E(P(m.who).name)} · KL-5 refill predictor</p><button class="a-btn" data-act="reorder" data-name="${E(m.name)}">Reorder from local pharmacy</button></div>`).join('')}
        <div class="a-card"><b>This week</b><div class="weekdots" style="margin-top:8px">${seed.week.map((w, i) => `<span>${w.d}<i style="background:${i === 1 ? (S.checkin.amma ? '#BDEFD5' : '#fff') : ({ ok: '#BDEFD5', late: '#FFC24B', esc: '#FF7A5C' }[w.s])}" title="${w.s}"></i></span>`).join('')}</div>
          <p class="label-note" style="margin-bottom:0">Green = on time · yellow = late · coral = ladder used</p></div>
        <div class="a-card c-peri"><b>🗓️ Next: ${E(S.visits[0].what)}</b><p style="margin:2px 0 0;font-size:.85rem">${E(S.visits[0].date)} · ${E(P(S.visits[0].who).name)}</p></div>`;
    },
    meds() {
      return `<h3 style="font-size:1.4rem;margin:4px 0 12px">Meds today</h3>` + seed.meds.map(m => {
        const t = S.taken[m.id], due = dueNow(m);
        return `<div class="a-card ${t ? 'c-mint' : due ? 'c-cream' : ''}"><div class="a-row"><div class="a-ava" aria-hidden="true">${P(m.who).emoji}</div><div style="flex:1"><b>${E(m.name)}</b><br><span class="muted" style="font-size:.82rem">${E(P(m.who).name)} · ${m.time} · ${m.left} left</span></div>
        ${t ? `<span class="status st-ok">✓ ${t}</span>` : due ? `<button class="a-btn ghost" data-act="nudge-dose" data-id="${m.id}">Nudge</button>` : `<span class="status">Later</span>`}</div></div>`;
      }).join('') + `<p class="label-note">Parents confirm doses on their own phone (switch to Amma). KL-3</p>`;
    },
    circle() {
      const L = S.ladder;
      return `<h3 style="font-size:1.4rem;margin:4px 0 4px">Care circle</h3><p class="muted" style="font-size:.88rem;margin:0 0 10px">If Amma hasn't checked in by 10:00, this runs on its own. KL-2</p>
        ${L.resolvedBy ? `<div class="a-card c-mint"><b>✓ Resolved by ${E(L.resolvedBy)} at ${L.at}</b><p style="margin:4px 0 0;font-size:.85rem">The day still counts as covered.</p></div>` : L.active ? `<div class="a-card c-coral"><b>● Ladder running · step ${L.step}/4</b></div>` : `<div class="a-card"><b>All quiet.</b> <span class="muted">Ladder is armed for 10:00.</span></div>`}
        <ol class="ladder">${seed.circle.map(c => {
          const cls = L.resolvedBy ? (c.step <= L.step ? 'done' : '') : L.active ? (c.step < L.step ? 'done' : c.step === L.step ? 'live' : '') : '';
          return `<li class="${cls}" style="opacity:${!L.active && !L.resolvedBy ? 1 : (c.step <= L.step || cls ? 1 : .45)}"><div class="a-ava" aria-hidden="true">${c.emoji}</div><div><b>${c.step}. ${E(c.who)}</b><br><span class="muted" style="font-size:.84rem">${E(c.how)} · after ${c.after}</span>
            ${L.active && !L.resolvedBy && c.step === 3 && L.step === 3 ? `<br><button class="a-btn" style="margin-top:8px" data-act="neighbour">Prakash: "She's fine" ✓</button>` : ''}
            ${L.active && !L.resolvedBy && c.step === 2 && L.step >= 2 ? `<br><button class="a-btn ghost" style="margin-top:8px" data-act="child-ok">I reached her</button>` : ''}</div></li>`;
        }).join('')}</ol>`;
    },
    visits() {
      return `<h3 style="font-size:1.4rem;margin:4px 0 12px">Visits &amp; tests</h3>` + S.visits.map(v => `<div class="a-card c-peri"><b>${E(v.what)}</b><br><span style="font-size:.85rem">${E(v.date)} · ${E(P(v.who).name)}</span>${v.note ? `<p class="muted" style="margin:6px 0 0;font-size:.82rem">📝 ${E(v.note)}</p>` : ''}</div>`).join('') +
        `<form class="a-card" id="visit-form"><b>Add a visit</b><label class="sr-only" for="v-what">What</label><input id="v-what" required placeholder="e.g. Eye check-up" style="width:100%;margin:10px 0 8px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--ink);font:inherit">
        <div class="a-row"><label class="sr-only" for="v-who">For</label><select id="v-who" style="flex:1;padding:9px;border-radius:12px;border:1.5px solid var(--ink);font:inherit"><option value="amma">Amma</option><option value="appa">Appa</option></select><button class="a-btn" type="submit">Add</button></div></form>`;
    },
    parent() {
      const me = P('amma'), mine = seed.meds.filter(m => m.who === 'amma');
      return `<p class="hud muted" style="margin:6px 0 2px">ನಮಸ್ಕಾರ · Namaskara</p><p class="p-big" style="margin:0 0 14px">Good morning, Amma 🌼</p>
        ${S.checkin.amma ? `<div class="a-card c-mint" style="text-align:center;padding:26px"><div style="font-size:3rem" aria-hidden="true">💚</div><p class="p-big" style="margin:6px 0 0">Sent to Ananya at ${S.checkin.amma}</p></div>`
          : `<button class="a-btn big" data-act="checkin">ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ<br>I'm OK 👋</button>`}
        <button class="a-btn ghost" style="width:100%;box-sizing:border-box;margin:12px 0 16px" data-act="speak">🔊 Play prompt (${E(me.lang)})</button>
        <p class="p-big" style="font-size:1.15rem;margin:0 0 8px">My medicines</p>
        ${mine.map(m => `<div class="a-card ${S.taken[m.id] ? 'c-mint' : ''}"><div class="a-row"><div style="flex:1"><b style="font-size:1.1rem">${E(m.name)}</b><br><span style="font-size:.95rem">${m.time}</span></div>
          ${S.taken[m.id] ? `<span class="status st-ok">✓ Taken</span>` : `<button class="a-btn" style="padding:14px 18px;font-size:1rem" data-act="take" data-id="${m.id}">Taken ✓</button>`}</div></div>`).join('')}
        <p class="label-note">Big type, two buttons, voice first. No feed, no tracking. KL-1 · KL-3 · KL-4</p>`;
    }
  };

  const render = () => {
    const parent = S.mode === 'parent';
    device.classList.toggle('parent-mode', parent);
    tabbar.hidden = parent;
    app.innerHTML = parent ? views.parent() : views[S.tab]();
    tabbar.querySelectorAll('button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === S.tab));
    $('#clock').textContent = S.clock;
  };

  const addMin = (hhmm, m) => { const [h, mm] = hhmm.split(':').map(Number), t = h * 60 + mm + m; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };
  const resolve = who => {
    clearInterval(timer); S.ladder.resolvedBy = who; S.ladder.at = S.clock; S.ladder.active = false;
    if (!S.checkin.amma) S.checkin.amma = S.clock + ' (via circle)';
    log(`ladder resolved by ${who}`); toast(`✓ Amma is OK · resolved by ${who}`); swap(render);
  };
  const runLadder = () => {
    S.ladder = { active: true, step: 1, resolvedBy: null, at: null };
    S.clock = '10:00'; log('10:00 cut-off · no check-in from Amma'); log('step 1 · Kannada voice re-prompt to Amma');
    toast('⏰ No check-in from Amma. Ladder started.');
    if (S.mode === 'child') S.tab = 'circle';
    swap(render);
    const times = ['10:15', '10:30', '10:31'];
    let k = 0;
    clearInterval(timer);
    timer = setInterval(() => {
      if (!S.ladder.active) return clearInterval(timer);
      S.clock = times[k];
      if (k === 0) { S.ladder.step = 2; log('step 2 · push + auto-call to Ananya'); toast('📱 KinLoop is calling you about Amma'); }
      if (k === 1) { S.ladder.step = 3; log('step 3 · SMS to Prakash (neighbour) with address'); toast('🏃🏾 Prakash has been asked to visit'); }
      if (k === 2) { S.ladder.step = 3; return resolve('Prakash (neighbour)'); }
      k++; swap(render);
    }, KL.reduce ? 3200 : 2600);
  };

  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const act = b.dataset.act;
    if (act === 'nudge') { log(`nudge sent to ${P(b.dataset.id).name}`); toast(`🔔 Gentle voice nudge sent to ${P(b.dataset.id).name}`); }
    if (act === 'nudge-dose') { const m = seed.meds.find(x => x.id === b.dataset.id); log(`dose nudge · ${m.name}`); toast(`🔔 Reminder played for ${m.name}`); }
    if (act === 'reorder') { S.ordered[b.dataset.name] = true; log(`refill ordered · ${b.dataset.name}`); toast('🧾 Reorder sent to the local pharmacy (demo)'); swap(render); }
    if (act === 'neighbour') resolve('Prakash (neighbour)');
    if (act === 'child-ok') resolve('Ananya (call)');
    if (act === 'checkin') {
      if (S.ladder.active) { S.checkin.amma = S.clock; resolve('Amma (check-in)'); return; }
      S.checkin.amma = S.clock; log('Amma checked in ✓'); toast('💚 Ananya can see you are OK'); swap(render);
    }
    if (act === 'take') { S.taken[b.dataset.id] = S.clock; log(`dose confirmed · ${seed.meds.find(m => m.id === b.dataset.id).name}`); swap(render); }
    if (act === 'speak') {
      try { const u = new SpeechSynthesisUtterance('Namaskara Amma. Please press the green button to tell Ananya you are OK.'); u.lang = 'en-IN'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (_) { /* optional */ }
      toast('🔊 "ನಮಸ್ಕಾರ ಅಮ್ಮ, ಹಸಿರು ಬಟನ್ ಒತ್ತಿ" (prompt)');
    }
  });
  app.addEventListener('submit', e => {
    if (e.target.id !== 'visit-form') return; e.preventDefault();
    const what = $('#v-what').value.trim(); if (!what) return;
    S.visits.push({ date: 'Fri 8 Jan', what, who: $('#v-who').value, note: 'Added in demo' });
    log(`visit added · ${what}`); toast('🗓️ Visit added and shared with the circle'); swap(render);
  });
  tabbar.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; S.tab = b.dataset.tab; swap(render); app.focus({ preventScroll: true }); });
  $('#skip').addEventListener('click', () => { if (S.checkin.amma) { toast('Amma already checked in. Reset the demo to try the ladder.'); return; } if (!S.ladder.active && !S.ladder.resolvedBy) runLadder(); });
  $('#reset').addEventListener('click', () => { clearInterval(timer); S = fresh(); logEl.innerHTML = ''; log('demo reset'); syncSeg(); swap(render); });
  let syncSeg = () => {};
  KL.seg($('#mode-seg'), v => { S.mode = v; log(`switched to ${v === 'child' ? "Ananya's" : "Amma's"} phone`); swap(render); });
  syncSeg = () => { const btn = document.querySelector('#mode-seg button[data-v="child"]'); if (btn.getAttribute('aria-pressed') !== 'true') btn.click(); };
  S = fresh(); log('demo ready · Appa checked in 07:48'); render();
})().catch(e => console.warn('prototype failed', e));
