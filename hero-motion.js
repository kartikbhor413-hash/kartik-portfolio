(() => {
  const hero = document.querySelector('.hero');
  const canvas = hero?.querySelector('.hero-dust');
  const ctx = canvas?.getContext('2d');
  if (!hero || !ctx) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(pointer: coarse)');
  let width = 0, height = 0, particles = [], frame = 0, visible = true;
  let tx = 0, ty = 0, x = 0, y = 0;
  function resize() {
    const rect = hero.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    particles = Array.from({length: width < 701 ? 12 : 34}, () => ({
      x: Math.random(), y: Math.random(), phase: Math.random() * 6.28,
      depth: .3 + Math.random() * .7, size: .6 + Math.random() * 1.3
    }));
  }
  function render(time) {
    frame = 0;
    if (!visible || document.hidden || motion.matches) return;
    x += (tx - x) * .045; y += (ty - y) * .045;
    const set = (name, value) => hero.style.setProperty(name, value);
    set('--portrait-x', x * 8 + 'px'); set('--portrait-y', y * 6 + 'px');
    set('--ring-x', x * 11 + 'px'); set('--ring-y', y * 9 + 'px');
    set('--wave-x', x * 5 + 'px'); set('--wave-y', y * 4 + 'px');
    set('--light-x', 28 + x * 12 + '%'); set('--light-y', 55 + y * 10 + '%');
    ctx.clearRect(0, 0, width, height);
    const t = time / 1000;
    particles.forEach(p => {
      const px = p.x * width + Math.sin(t * .18 + p.phase) * 9 + x * 18 * p.depth;
      const py = p.y * height + Math.cos(t * .15 + p.phase) * 10 + y * 18 * p.depth;
      ctx.globalAlpha = .12 + .42 * (1 + Math.sin(t * .8 + p.phase)) / 2;
      ctx.fillStyle = '#ffc857';
      ctx.beginPath(); ctx.arc(px, py, p.size * p.depth, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    frame = requestAnimationFrame(render);
  }
  function sync() {
    const paused = !visible || document.hidden || motion.matches;
    hero.classList.toggle('motion-off', paused);
    if (paused) { cancelAnimationFrame(frame); frame = 0; }
    else if (!frame) frame = requestAnimationFrame(render);
  }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || touch.matches || motion.matches) return;
    const rect = hero.getBoundingClientRect();
    tx = (event.clientX - rect.left) / rect.width * 2 - 1;
    ty = (event.clientY - rect.top) / rect.height * 2 - 1;
  }, {passive:true});
  hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(hero);
  else window.addEventListener('resize', resize);
  if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting; sync();
  }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  resize(); sync();
})();
