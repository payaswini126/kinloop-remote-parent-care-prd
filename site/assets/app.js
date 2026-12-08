// Shared motion layer: Lenis smooth scroll, appear-on-scroll, split headlines,
// count-ups, frosted nav shrink, magnetic buttons, draggable stickers, pill toggles.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.KL = window.KL || {};
  KL.reduce = reduce;

  // smooth scroll
  if (!reduce && window.Lenis) {
    const lenis = new Lenis({ duration: 1.15, easing: t => 1 - Math.pow(1 - t, 4), anchors: { offset: -80 } });
    KL.lenis = lenis;
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  // split headlines into words
  document.querySelectorAll('[data-split]').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = part; frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains('w')) walk(n);
      });
    };
    walk(el);
    el.classList.add('split');
    el.querySelectorAll('.w').forEach((w, i) => w.style.setProperty('--i', i));
  });

  // appear on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  KL.observe = root => (root || document).querySelectorAll('.reveal,.wipe,.split,[data-count],.bar__fill,[data-draw]').forEach(el => io.observe(el));
  KL.observe();

  // count-up
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    countIO.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    if (reduce) { el.textContent = pre + to.toFixed(dec) + suf; return; }
    const t0 = performance.now(), dur = 1500;
    const tick = t => { const p = Math.min(1, (t - t0) / dur), v = to * (1 - Math.pow(1 - p, 3));
      el.textContent = pre + v.toFixed(dec) + suf; if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), { threshold: 0.5 });
  KL.counts = root => (root || document).querySelectorAll('[data-count]').forEach(el => countIO.observe(el));
  KL.counts();

  // bars fill
  const barIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + '%'; barIO.unobserve(e.target); }
  }), { threshold: 0.3 });
  KL.bars = root => (root || document).querySelectorAll('.bar__fill').forEach(el => barIO.observe(el));

  // nav shrink
  const nav = document.querySelector('.nav');
  const onScroll = () => nav && nav.classList.toggle('is-small', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // magnetic buttons
  if (!reduce && matchMedia('(hover:hover)').matches) {
    document.querySelectorAll('[data-magnet]').forEach(b => {
      b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .3}px)`; });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
    // card tilt
    document.querySelectorAll('[data-tilt]').forEach(c => {
      c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 6}deg) translateY(-4px)`; });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; });
    });
  }

  // draggable stickers
  document.querySelectorAll('.sticker').forEach(s => {
    let sx, sy, ox = 0, oy = 0, drag = false;
    s.addEventListener('pointerdown', e => { drag = true; sx = e.clientX - ox; sy = e.clientY - oy; s.setPointerCapture(e.pointerId); s.style.animationPlayState = 'paused'; });
    s.addEventListener('pointermove', e => { if (!drag) return; ox = e.clientX - sx; oy = e.clientY - sy; s.style.transform = `translate(${ox}px,${oy}px) rotate(${s.dataset.rot || 0}deg)`; });
    const end = () => { drag = false; s.style.animationPlayState = ''; };
    s.addEventListener('pointerup', end); s.addEventListener('pointercancel', end);
  });

  // segmented pill toggles
  KL.seg = (seg, onChange) => {
    const ind = document.createElement('span'); ind.className = 'seg__ind'; ind.setAttribute('aria-hidden', 'true'); seg.prepend(ind);
    const btns = [...seg.querySelectorAll('button')];
    const place = b => { ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft - 5}px)`; };
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b)); place(b); onChange && onChange(b.dataset.v);
    }));
    const cur = btns.find(b => b.getAttribute('aria-pressed') === 'true') || btns[0];
    requestAnimationFrame(() => place(cur));
    addEventListener('resize', () => place(btns.find(b => b.getAttribute('aria-pressed') === 'true')));
  };

  // View Transitions helper: falls back to a plain update and swallows aborted-transition rejections
  KL.vt = fn => {
    if (!document.startViewTransition || reduce || document.hidden) { fn(); return; }
    try { const t = document.startViewTransition(fn); [t.ready, t.finished, t.updateCallbackDone].forEach(p => p && p.catch(() => {})); }
    catch (_) { fn(); }
  };
  KL.json = async name => { const r = await fetch(`/data/${name}.json`); if (!r.ok) throw new Error(name + ' ' + r.status); return r.json(); };
  KL.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
})();
