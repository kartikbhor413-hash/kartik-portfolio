(() => {
  const form = document.querySelector('.connect-form');
  if (!form) return;
  const note = form.querySelector('.verification-note');
  const status = form.querySelector('.connect-status');
  let configured = false, widget, token = '', loading = true;
  const ready = fetch('./api/turnstile-config').then(response => {
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) return null;
    return response.json();
  }).catch(() => null).then(config => {
    if (!config?.siteKey) return;
    configured = true;
    note.textContent = 'Loading Cloudflare verification…';
    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = () => {
      widget = window.turnstile.render('#turnstile-widget', {
        sitekey: config.siteKey, theme: 'dark', size: 'flexible',
        callback: value => { token = value; note.hidden = true; },
        'expired-callback': () => { token = ''; note.hidden = false; note.textContent = 'Please verify again.'; },
        'error-callback': () => { token = ''; note.hidden = false; note.textContent = 'Verification could not load. Refresh to retry.'; }
      });
      note.hidden = true;
    };
    script.onerror = () => { note.textContent = 'Verification could not load. Refresh to retry.'; };
    document.head.append(script);
  }).finally(() => { loading = false; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (loading) await ready;
    const button = form.querySelector('[type=submit]');
    if (configured) {
      if (!token) { status.textContent = 'Complete the verification first.'; return; }
      button.disabled = true;
      try {
        const response = await fetch('./api/verify-turnstile', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token })
        });
        if (!response.ok) throw new Error('Verification failed');
      } catch {
        status.textContent = 'Verification failed. Please try again.';
        return;
      } finally {
        button.disabled = false;
        token = '';
        if (widget !== undefined) window.turnstile.reset(widget);
      }
    }
    const data = new FormData(form);
    const body = 'Name: ' + data.get('name') + '\nEmail: ' + data.get('email') + '\n\n' + data.get('message');
    status.textContent = 'Your email app should open with your message. Please send it there.';
    window.location.href = 'mailto:kartikbhor413@gmail.com?subject=' + encodeURIComponent(data.get('subject')) + '&body=' + encodeURIComponent(body);
  });
})();
