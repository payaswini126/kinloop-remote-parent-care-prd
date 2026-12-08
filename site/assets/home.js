(async () => {
  // facts bento from sources.json
  const colours = ['c-mari', 'c-peri', 'c-mint', 'c-pink', 'c-sky', 'c-cream'];
  const spans = ['span-4', 'span-4', 'span-4', 'span-5', 'span-4', 'span-3'];
  const icons = ['👵🏽', '📈', '🏠', '✈️', '🩺', '💊'];
  try {
    const src = await KL.json('sources');
    const box = document.getElementById('facts');
    box.innerHTML = src.facts.map((f, i) => {
      const m = f.stat.match(/^([\d.]+)(.*)$/);
      const num = m ? `<span data-count="${m[1]}" data-suf="${KL.esc(m[2])}">${KL.esc(f.stat)}</span>` : KL.esc(f.stat);
      return `<article class="card ${colours[i]} ${spans[i]} lift reveal" style="--d:${i * .06}s">
        <div class="icon-bubble" aria-hidden="true">${icons[i]}</div>
        <div class="big-num">${num}</div><p style="margin:8px 0 0">${KL.esc(f.label)}</p>
        <span class="src">Source: <a href="${f.url}">${KL.esc(f.source)}</a></span></article>`;
    }).join('');
    KL.observe(box); KL.counts(box);
  } catch (e) { console.warn('facts', e); }

  // sticky story scenes
  const steps = [...document.querySelectorAll('.story-step')], scenes = [...document.querySelectorAll('.scene')];
  const sio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const k = e.target.dataset.step;
    steps.forEach(s => s.classList.toggle('on', s === e.target));
    scenes.forEach(s => s.classList.toggle('on', s.dataset.scene === k));
  }), { rootMargin: '-45% 0px -45% 0px' });
  steps.forEach(s => sio.observe(s));
})();

// scroll-linked parallax on the hero copy
(() => {
  if (KL.reduce) return;
  const c = document.querySelector('.hero__content'); let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { const y = Math.min(scrollY, innerHeight);
      c.style.transform = `translateY(${y * 0.22}px)`; c.style.opacity = String(1 - y / innerHeight * 0.9); ticking = false; });
  }, { passive: true });
})();
