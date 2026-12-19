(() => {
  const main = document.querySelector('main');
  const home = document.querySelector('.hero');
  const replay = document.querySelector('.replay-intro');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktopEffects = window.matchMedia('(min-width: 901px) and (pointer: fine)');
  const compact = window.matchMedia('(max-width: 900px), (pointer: coarse)');
  let running = false;

  function play(triggered = false) {
    if (running || !main || !home || (motion.matches && !triggered)) return;
    running = true;
    const duration = compact.matches ? 4.2 : 5.5;

    if (triggered) window.scrollTo({ top: 0, behavior: 'instant' });

    const portrait = home.querySelector('.portrait');
    const photo = portrait.querySelector('.portrait-art');
    const silhouette = photo.cloneNode();
    silhouette.className = 'intro-silhouette';
    silhouette.alt = '';
    silhouette.setAttribute('aria-hidden', 'true');
    silhouette.removeAttribute('fetchpriority');
    portrait.insertBefore(silhouette, photo);

    const end = document.createElement('span');
    end.className = 'intro-end';
    end.setAttribute('aria-hidden', 'true');
    home.append(end);

    const stats = [...home.querySelectorAll('.stat strong')];
    const original = stats.map(node => node.firstChild.textContent);
    stats.forEach((node, index) => { node.firstChild.textContent = index === 0 ? '0K' : '0'; });
    const effects = [];
    let paint = null;
    if (desktopEffects.matches && window.createPortfolioEffects) {
      try {
        for (const kind of ['bg', 'fg']) {
          const canvas = document.createElement('canvas');
          canvas.className = `intro-effects intro-${kind}`;
          canvas.width = 800;
          canvas.height = 450;
          canvas.setAttribute('aria-hidden', 'true');
          home.prepend(canvas);
          effects.push(canvas);
        }
        paint = window.createPortfolioEffects(effects[0], effects[1], () => false);
      } catch (error) {
        effects.forEach(node => node.remove());
      }
    }

    let frame = 0;
    let timer = 0;
    let start = null;
    let lastPaint = -100;
    let slowFrames = 0;
    let countsRestored = false;

    function finish() {
      if (!running) return;
      running = false;
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      end.removeEventListener('animationend', onEnd);
      motion.removeEventListener('change', onMotion);
      effects.forEach(node => node.remove());
      silhouette.remove();
      end.remove();
      home.classList.remove('is-introducing');
      stats.forEach((node, index) => { node.firstChild.textContent = original[index]; });
      main.inert = false;
      document.documentElement.classList.remove('intro-playing');
      if (triggered) home.querySelector('h1')?.focus({ preventScroll: true });
    }

    function onEnd(event) {
      if (event.animationName === 'intro-finished') finish();
    }
    function onMotion() { if (motion.matches) finish(); }

    function tick(now) {
      if (!running) return;
      if (start === null) start = now;
      const seconds = (now - start) / 1000;

      if (paint && desktopEffects.matches && !document.hidden && now - lastPaint >= 34) {
        const before = performance.now();
        try { paint(Math.min(12, seconds / duration * 12)); }
        catch (error) { slowFrames = 3; }
        if (performance.now() - before > 22) slowFrames++;
        lastPaint = now;
        if (slowFrames >= 3) {
          paint = null;
          effects.forEach(node => node.remove());
        }
      }

      const countStart = duration === 4.2 ? 2.85 : 4.35;
      const countLength = duration === 4.2 ? .65 : .8;
      const count = Math.max(0, Math.min(1, (seconds - countStart) / countLength));
      const eased = 1 - Math.pow(1 - count, 3);
      if (count > 0 && count < 1 && stats.length === 3) {
        const values = [`${Math.round(50 * eased)}K`, String(Math.round(10 * eased)), String(Math.round(eased))];
        stats.forEach((node, index) => { node.firstChild.textContent = values[index]; });
      }
      if (count === 1 && !countsRestored) {
        stats.forEach((node, index) => { node.firstChild.textContent = original[index]; });
        countsRestored = true;
      }
      if (seconds < duration) frame = requestAnimationFrame(tick);
    }

    end.addEventListener('animationend', onEnd);
    motion.addEventListener('change', onMotion);
    main.inert = true;
    document.documentElement.classList.add('intro-playing');
    home.classList.add('is-introducing');
    frame = requestAnimationFrame(tick);
    timer = window.setTimeout(finish, duration * 1000 + 300);
  }

  replay?.addEventListener('click', () => play(true));
  if (!location.hash || location.hash === '#home') play();
})();
