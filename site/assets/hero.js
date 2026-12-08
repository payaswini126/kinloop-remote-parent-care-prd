// Interactive masthead: a "care thread" between Bengaluru and Udupi (401 km).
// Cursor bends the thread, drag/click sends bursts of "I'm OK" pings home,
// scroll stretches the thread and speeds the pings. Pills drift and dodge the cursor.
(() => {
  const cv = document.getElementById('hero-canvas');
  if (!cv) return;
  const ctx = cv.getContext('2d');
  const readout = document.getElementById('ping-count');
  const coords = document.getElementById('hud-xy');
  const reduce = window.KL && KL.reduce;
  const COLORS = ['#FF7A5C', '#FFC24B', '#A99BF0', '#F7A8D8', '#1F6F66', '#BDEFD5'];
  let W, H, dpr, A, B, ctrl = { x: 0, y: 0 }, target = { x: 0, y: 0 }, mouse = { x: -999, y: -999, down: false };
  let pings = [], pills = [], sent = 0, scrollP = 0, t = 0, visible = true;

  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mob = W < 760;
    A = { x: W * (mob ? 0.17 : 0.6), y: mob ? H - 120 : H * 0.76, label: 'UDUPI', sub: '13.34°N 74.74°E' };
    B = { x: W * (mob ? 0.8 : 0.9), y: mob ? H - 190 : H * 0.4, label: 'BENGALURU', sub: '12.97°N 77.59°E' };
    target = { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y) - H * (mob ? 0.1 : 0.16) }; ctrl = { ...target };
    const n = Math.round(Math.min(46, W / 30));
    pills = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25,
      r: 5 + Math.random() * 7, a: Math.random() * Math.PI, c: COLORS[(Math.random() * COLORS.length) | 0] }));
  };
  const bez = (p, q, c, s) => ({ x: (1 - s) ** 2 * p.x + 2 * (1 - s) * s * c.x + s * s * q.x, y: (1 - s) ** 2 * p.y + 2 * (1 - s) * s * c.y + s * s * q.y });

  const spawn = (k = 1, fromChild = false) => {
    for (let i = 0; i < k; i++) pings.push({ s: 0, v: .0035 + Math.random() * .004, c: COLORS[(Math.random() * 4) | 0], dir: fromChild ? -1 : 1, wob: Math.random() * 6.28 });
  };
  const home = (p, lbl, colour) => {
    ctx.save(); ctx.translate(p.x, p.y);
    const pulse = reduce ? 0 : Math.sin(t * 2) * 4;
    ctx.fillStyle = colour + '33'; ctx.beginPath(); ctx.arc(0, 0, 34 + pulse, 0, 7); ctx.fill();
    ctx.fillStyle = colour; ctx.strokeStyle = '#17131F'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-15, 4); ctx.lineTo(0, -12); ctx.lineTo(15, 4); ctx.lineTo(15, 16); ctx.lineTo(-15, 16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#17131F'; ctx.fillRect(-4, 6, 8, 10);
    ctx.font = '600 11px "JetBrains Mono",monospace'; ctx.textAlign = 'center';
    ctx.fillText(lbl.label, 0, 40); ctx.fillStyle = '#4A4358'; ctx.fillText(lbl.sub, 0, 55);
    ctx.restore();
  };
  const heart = (x, y, s, c) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = c; ctx.strokeStyle = '#17131F'; ctx.lineWidth = 1.5 / s;
    ctx.beginPath(); ctx.moveTo(0, 3); ctx.bezierCurveTo(-7, -3, -4, -9, 0, -5); ctx.bezierCurveTo(4, -9, 7, -3, 0, 3); ctx.fill(); ctx.stroke(); ctx.restore();
  };

  const frame = () => {
    if (!visible) { requestAnimationFrame(frame); return; }
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    // pills dodge the cursor
    for (const p of pills) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 140 * 140) { const f = (1 - Math.sqrt(d2) / 140) * .6; p.vx += dx / Math.sqrt(d2 + 1) * f; p.vy += dy / Math.sqrt(d2 + 1) * f; }
      p.vx *= .96; p.vy *= .96; p.x += p.vx + (reduce ? 0 : Math.sin(t + p.a) * .12); p.y += p.vy - (reduce ? 0 : .08);
      if (p.y < -20) p.y = H + 20; if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20; if (p.y > H + 20) p.y = -20;
      p.a += .004;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.globalAlpha = .55;
      ctx.beginPath(); ctx.roundRect(-p.r, -p.r / 2.2, p.r * 2, p.r / 1.1, p.r / 2.2); ctx.fill(); ctx.restore();
    }
    // thread
    const near = mouse.x > 0 ? 1 : 0;
    const tx = near ? (target.x * .45 + mouse.x * .55) : target.x;
    const ty = (near ? (target.y * .45 + mouse.y * .55) : target.y) - scrollP * H * .25;
    ctrl.x += (tx - ctrl.x) * .07; ctrl.y += (ty - ctrl.y) * .07;
    ctx.save(); ctx.setLineDash([2, 10]); ctx.lineCap = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = '#17131F';
    ctx.lineDashOffset = reduce ? 0 : -t * 30;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(ctrl.x, ctrl.y, B.x, B.y); ctx.stroke(); ctx.restore();
    // pings
    const speed = 1 + scrollP * 2.5;
    if (!reduce && Math.random() < .03) spawn(1, Math.random() < .5);
    pings = pings.filter(p => p.s <= 1);
    for (const p of pings) {
      p.s += p.v * speed;
      const s = p.dir > 0 ? p.s : 1 - p.s;
      const pt = bez(A, B, ctrl, s), w = Math.sin(p.s * 12 + p.wob) * 6;
      heart(pt.x, pt.y + w, 1.4 + Math.sin(p.s * Math.PI) * .9, p.c);
    }
    home(A, A, '#BDEFD5'); home(B, B, '#A99BF0');
    // km label at the arc top
    const mid = bez(A, B, ctrl, .5);
    ctx.font = '600 11px "JetBrains Mono",monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#17131F';
    ctx.fillText('401 KM · CARE THREAD', mid.x, mid.y - 18);
    requestAnimationFrame(frame);
  };

  const pos = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  cv.addEventListener('pointermove', e => {
    Object.assign(mouse, pos(e));
    if (coords) coords.textContent = `X ${String(Math.round(mouse.x)).padStart(4, '0')} · Y ${String(Math.round(mouse.y)).padStart(4, '0')}`;
    if (mouse.down && Math.random() < .35) { spawn(1); bump(1); }
  });
  cv.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; mouse.down = false; });
  cv.addEventListener('pointerdown', e => { Object.assign(mouse, pos(e)); mouse.down = true; spawn(6); bump(6); });
  addEventListener('pointerup', () => { mouse.down = false; });
  const bump = k => { sent += k; if (readout) readout.textContent = sent; };
  addEventListener('scroll', () => { scrollP = Math.min(1, scrollY / (H || 1)); }, { passive: true });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cv);
  addEventListener('resize', resize);
  resize(); spawn(4); requestAnimationFrame(frame);
})();
