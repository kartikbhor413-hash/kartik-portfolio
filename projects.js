(() => {
  const section = document.querySelector('.project-section');
  if (!section) return;
  const art = section.querySelector('.robot-art');
  const finePointer = matchMedia('(pointer: fine) and (hover: hover)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let frame = 0;
  let yaw = 0, pitch = 0, targetYaw = 0, targetPitch = 0;

  function move() {
    frame = 0;
    if (!visible || reduced.matches) return;
    yaw += (targetYaw - yaw) * .12;
    pitch += (targetPitch - pitch) * .12;
    art.style.setProperty('--yaw', `${yaw.toFixed(2)}deg`);
    art.style.setProperty('--pitch', `${pitch.toFixed(2)}deg`);
    if (Math.abs(targetYaw - yaw) + Math.abs(targetPitch - pitch) > .04) frame = requestAnimationFrame(move);
  }
  function schedule() { if (!frame && visible && !reduced.matches) frame = requestAnimationFrame(move); }
  function reset() { targetYaw = 0; targetPitch = 0; schedule(); }
  function activate(card) {
    if (card) {
      section.dataset.active = card.dataset.category;
      targetYaw = card.dataset.category === 'ai' ? -6 : -9;
      targetPitch = 2;
      schedule();
    } else {
      delete section.dataset.active;
      reset();
    }
  }

  section.querySelectorAll('.category-card').forEach(card => {
    card.addEventListener('pointerenter', () => activate(card));
    card.addEventListener('pointerleave', () => activate(section.querySelector('.category-card:focus-visible')));
    card.addEventListener('focus', () => activate(card));
    card.addEventListener('blur', () => activate(section.querySelector('.category-card:hover')));
  });
  section.addEventListener('pointermove', event => {
    if (!finePointer.matches || reduced.matches || section.dataset.active) return;
    const bounds = section.querySelector('.project-stage').getBoundingClientRect();
    targetYaw = Math.max(-10, Math.min(10, ((event.clientX - bounds.left) / bounds.width - .5) * 20));
    targetPitch = Math.max(-6, Math.min(6, -((event.clientY - bounds.top) / bounds.height - .5) * 12));
    schedule();
  });
  section.addEventListener('pointerleave', () => activate(null));

  function syncVisibility() {
    const paused = !visible || document.hidden;
    section.classList.toggle('is-paused', paused);
    if (paused) {
      cancelAnimationFrame(frame);
      frame = 0;
      yaw = pitch = targetYaw = targetPitch = 0;
      art.style.removeProperty('--yaw');
      art.style.removeProperty('--pitch');
    }
  }
  if ('IntersectionObserver' in window) {
    section.classList.add('projects-ready');
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) section.classList.add('is-awake');
      syncVisibility();
    }, { threshold: .08 });
    observer.observe(section.querySelector('.project-stage'));
  } else {
    visible = true;
  }
  document.addEventListener('visibilitychange', syncVisibility);

  const panels = [...section.querySelectorAll('.project-results')];
  function route(scroll) {
    const selected = panels.find(panel => `#${panel.id}` === location.hash);
    panels.forEach(panel => { panel.hidden = panel !== selected; });
    if (selected && scroll) {
      selected.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
      const heading = selected.querySelector('h3');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  window.addEventListener('hashchange', () => route(true));
  route(Boolean(location.hash));
})();
