(() => {
  const section = document.querySelector('.toolkit');
  if (!section) return;

  const tools = {
    python: ['Python', 'A general-purpose language used for backend development, data analysis and machine learning.', ['Write code', 'Run', 'Inspect output']],
    cpp: ['C++', 'A compiled language suited to systems programming and performance-sensitive applications.', ['Source', 'Compile', 'Execute']],
    java: ['Java', 'An object-oriented language used to build applications on the Java virtual machine.', ['Source', 'Bytecode', 'JVM']],
    react: ['React', 'A library for building interactive interfaces from reusable components.', ['State', 'Components', 'Interface']],
    ml: ['Machine Learning', 'Exploring how models learn patterns from examples and use them to make predictions.', ['Data', 'Train', 'Evaluate', 'Predict']],
    deep: ['Deep Learning', 'Exploring neural networks, including convolutional, recurrent and transformer architectures.', ['Input', 'Layers', 'Output']],
    data: ['Data Science', 'Exploring ways to clean, analyze and visualize data to find useful insights.', ['Collect', 'Clean', 'Analyze', 'Visualize']],
    mlops: ['MLOps', 'An area I’m exploring that connects model training, deployment and monitoring.', ['Train', 'Deploy', 'Monitor', 'Improve']],
    llm: ['LLM', 'Exploring large language models and how they generate text from tokens. GPT, Llama and Gemini are examples of model families.', ['Prompt', 'Tokens', 'Model', 'Response']],
    rag: ['RAG', 'Exploring how retrieval can supply relevant context to a language model before it answers.', ['Query', 'Retrieve', 'Context', 'LLM', 'Answer']],
    mcp: ['MCP', 'Exploring the Model Context Protocol, which lets AI applications connect to tools and resources.', ['AI host', 'MCP client', 'MCP server', 'Tools & resources']],
    agents: ['AI Agents', 'Exploring systems that plan steps, use tools and observe results to work toward a goal.', ['Goal', 'Plan', 'Use tools', 'Observe', 'Result']]
  };
  const dialog = section.querySelector('.toolkit-dialog');
  const flow = dialog.querySelector('.toolkit-flow');
  const traces = {
    python: '<path d="m4 8 4 4-4 4m7 0h8"/>',
    cpp: '<path d="M4 5h16v14H4zM8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3"/>',
    java: '<path d="M8 20c-4-5 5-6 1-12m5 12c-4-5 5-6 1-12"/>',
    react: '<ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/>',
    ml: '<path d="m3 19 6-7 4 3 8-11" stroke-dasharray="30" stroke-dashoffset="30" class="tk-trace-draw"/>',
    deep: '<path d="m3 5 9 7 9-7M3 19l9-7 9 7"/><circle cx="12" cy="12" r="3"/>',
    data: '<path d="M3 20h18M6 16v-5m6 5V7m6 9V3"/>',
    mlops: '<path d="M3 12c0-8 6-8 9 0s9 8 9 0-6-8-9 0-9 8-9 0Z" stroke-dasharray="45" class="tk-trace-pulse"/>',
    llm: '<path d="M3 6h6m3 0h9M3 12h10m3 0h5M3 18h4m3 0h11"/>',
    rag: '<path d="M4 3h11v13H4z"/><circle cx="16" cy="16" r="4"/><path d="m19 19 3 3"/>',
    mcp: '<path d="M5 12h14M12 5v14"/><circle cx="5" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
    agents: '<path d="M5 7a8 8 0 1 1-1 9m1-9V3m0 4h4"/>'
  };
  let opener;
  section.querySelectorAll('.toolkit-card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', (event.clientX - box.left) + 'px');
      card.style.setProperty('--spot-y', (event.clientY - box.top) + 'px');
    }, { passive: true });
    const trace = traces[card.dataset.tool];
    if (trace) {
      const overlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      overlay.setAttribute('viewBox', '0 0 24 24');
      overlay.setAttribute('class', 'toolkit-trace');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = trace;
      card.querySelector('.toolkit-icon').append(overlay);
    }
    card.setAttribute('aria-haspopup', 'dialog');
    card.addEventListener('click', () => {
      const tool = tools[card.dataset.tool];
      if (!tool) return;
      opener = card;
      dialog.querySelector('h3').textContent = tool[0];
      dialog.querySelector('.toolkit-detail-description').textContent = tool[1];
      flow.replaceChildren();
      tool[2].forEach((step, index) => {
        if (index) {
          const arrow = document.createElement('b');
          arrow.textContent = '→';
          arrow.setAttribute('aria-hidden', 'true');
          flow.append(arrow);
        }
        const node = document.createElement('span');
        node.textContent = step;
        node.style.setProperty('--step', index);
        flow.append(node);
      });
      dialog.showModal();
    });
  });
  dialog.querySelector('.toolkit-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, frame = 0, visible = false, last = 0, pointer = 0, tilt = 0;
  let seed = 42;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  const points = Array.from({ length: 115 }, () => {
    const y = random() * 2 - 1;
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(1 - y * y);
    return [r * Math.cos(a), y, r * Math.sin(a)];
  });
  const edges = [];
  points.forEach((p, i) => {
    for (let j = i + 1; j < points.length; j++) {
      const q = points[j];
      if (Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < .34) edges.push([i, j]);
    }
  });
  const code = ['const model = train(data);', 'import numpy as np', 'for epoch in range(n):', '  loss.backward()', 'tensor = encode(input)', 'return predictions', 'async function build()', '  await pipeline.run()'];
  function resize() {
    if (!ctx) return;
    const box = canvas.getBoundingClientRect();
    width = box.width; height = box.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw(0);
  }
  function draw(time) {
    if (!ctx || !width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const compact = height < width * .8;
    const cx = width * (compact ? .5 : .24);
    const cy = height * .52;
    const radius = Math.min(compact ? height * .57 : width * .86, height * .43);
    const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius * 1.5);
    glow.addColorStop(0, '#007ea33b'); glow.addColorStop(.6, '#00496d22'); glow.addColorStop(1, '#00111b00');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    tilt += (pointer - tilt) * .06;
    const angle = time * .00013 + tilt;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const projected = points.map(([x, y, z]) => {
      const xx = x * cos + z * sin, zz = -x * sin + z * cos;
      return [cx + xx * radius, cy + y * radius, zz];
    });
    edges.forEach(([a, b]) => {
      const p = projected[a], q = projected[b];
      if (p[2] < -.45 || q[2] < -.45) return;
      ctx.strokeStyle = 'rgba(30,202,255,' + (.13 + .16 * (p[2] + 1) / 2) + ')';
      ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    });
    projected.forEach((p, i) => {
      if (p[2] < -.35) return;
      ctx.fillStyle = i % 9 === 0 ? '#ff9d4c' : '#52dcff';
      ctx.globalAlpha = .45 + .35 * Math.sin(time * .0015 + i);
      ctx.beginPath(); ctx.arc(p[0], p[1], i % 9 === 0 ? 2 : 1.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    ctx.font = (compact ? '11px' : '10px') + ' monospace';
    const lineHeight = compact ? 16 : 17;
    const count = Math.min(32, Math.ceil(height / lineHeight) + 2);
    for (let i = 0; i < count; i++) {
      const y = ((i * lineHeight - time * .009) % (count * lineHeight) + count * lineHeight) % (count * lineHeight);
      const text = code[i % code.length];
      const x = compact
        ? Math.max(8, width * .5 - ctx.measureText(text).width / 2 + ((i % 3) - 1) * 9)
        : -14 + (i % 4) * 10;
      ctx.fillStyle = ['#fd7358', '#ffc45c', '#33cfff', '#67a5ff'][i % 4];
      const edgeFade = compact ? Math.min(1, y / 24, (height - y) / 24) : 1;
      ctx.globalAlpha = Math.max(0, edgeFade) * ((compact ? .58 : .35) + .3 * Math.sin(i * 1.7) ** 2);
      ctx.fillText(text, x, y);
    }
    ctx.globalAlpha = 1;
  }
  function tick(time) {
    if (!visible || document.hidden || reduced.matches) { frame = 0; return; }
    if (time - last >= 32) { draw(time); last = time; }
    frame = requestAnimationFrame(tick);
  }
  function updateMotion() {
    const paused = !visible || document.hidden || reduced.matches;
    section.classList.toggle('tk-paused', paused);
    if (paused) {
      cancelAnimationFrame(frame); frame = 0;
      if (reduced.matches) draw(0);
    } else if (!frame) frame = requestAnimationFrame(tick);
  }
  function activateEntrance() {
    if (!visible || reduced.matches || section.classList.contains('tk-entered')) return;
    section.classList.add('tk-entered', 'tk-ready');
    section.addEventListener('animationend', event => {
      if (event.target === section.querySelector('.toolkit-group:last-child .toolkit-card:last-child')) section.classList.remove('tk-ready');
    });
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize);
  resize();
  section.addEventListener('pointermove', event => {
    if (!reduced.matches && event.pointerType === 'mouse') pointer = (event.clientX / window.innerWidth - .5) * .65;
  }, { passive: true });
  section.addEventListener('pointerleave', () => { pointer = 0; });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      activateEntrance();
      updateMotion();
    }, { threshold: 0 }).observe(section);
  } else { visible = true; updateMotion(); }
  document.addEventListener('visibilitychange', updateMotion);
  reduced.addEventListener('change', () => { activateEntrance(); updateMotion(); });
})();
