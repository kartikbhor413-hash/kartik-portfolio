const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const root = process.cwd();
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://localhost').pathname === '/' ? '/index.html' : new URL(req.url, 'http://localhost').pathname));
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream'); res.end(data);
  });
});
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kartik-toolkit-test-'));
  const edge = spawn('C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    ['--headless=new','--disable-gpu','--no-first-run','--remote-debugging-port=9227','--user-data-dir='+profile,'about:blank'],
    { windowsHide:true, stdio:'ignore' });
  try {
    let targets;
    for (let i=0;i<40;i++) {
      try { targets = await (await fetch('http://127.0.0.1:9227/json/list')).json(); break; } catch { await sleep(250); }
    }
    if (!targets) throw Error('Edge debugging endpoint unavailable');
    const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve,reject) => { ws.onopen=resolve; ws.onerror=reject; });
    let seq=0;
    const pending = new Map(), errors=[];
    ws.onmessage = ({data}) => {
      const msg=JSON.parse(data);
      if (msg.id) { const p=pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(msg.error) : p.resolve(msg.result); }
      else if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.text);
    };
    const send=(method,params={}) => new Promise((resolve,reject) => { const id=++seq; pending.set(id,{resolve,reject}); ws.send(JSON.stringify({id,method,params})); });
    const evaluate=async expression => (await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
    await send('Page.enable'); await send('Runtime.enable');
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await send('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
    for (let i=0;i<100;i++) {
      if (await evaluate("!!document.querySelector('.toolkit-trace') && [...document.querySelectorAll('.toolkit img')].every(i=>i.complete && i.naturalWidth)")) break;
      await sleep(200);
    }
    for (const width of [360,390,768,1024,1440,1920]) {
      await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
      await sleep(250);
      const result=await evaluate(`(() => {
        const s=document.querySelector('.toolkit'); if(!s) return null;
        const cards=[...s.querySelectorAll('.toolkit-card')];
        const broken=[...s.querySelectorAll('img')].filter(i=>!i.complete || !i.naturalWidth).map(i=>i.src);
        const overflow=cards.filter(c=>c.scrollWidth>c.clientWidth+1).map(c=>c.dataset.tool);
        const pageOverflow=document.documentElement.scrollWidth>innerWidth;
        cards[0].click(); const dialog=s.querySelector('dialog'); const opened=dialog.open; dialog.close();
        return {cards:cards.length,groups:s.querySelectorAll('.toolkit-group').length,broken,overflow,pageOverflow,dialog:opened};
      })()`);
      console.log(width, JSON.stringify(result));
    }
    await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
    await evaluate("document.querySelector('.toolkit').scrollIntoView({behavior:'instant'})");
    await sleep(300);
    const mobileShot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(os.tmpdir(),'kartik-toolkit-mobile.png'),Buffer.from(mobileShot.data,'base64'));
    await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
    await evaluate("document.querySelector('.toolkit').scrollIntoView({behavior:'instant'})");
    await sleep(3500);
    console.log('Motion', JSON.stringify(await evaluate(`(async () => {
      const section=document.querySelector('.toolkit');
      const card=section.querySelector('[data-tool="rag"]');
      card.focus(); card.click();
      const dialog=section.querySelector('dialog');
      const steps=dialog.querySelectorAll('.toolkit-flow span').length;
      dialog.close();
      await new Promise(resolve=>setTimeout(resolve,100));
      return {entered:section.classList.contains('tk-entered'), paused:section.classList.contains('tk-paused'), steps, focusRestored:document.activeElement===card};
    })()`)));
    const shot=await send('Page.captureScreenshot',{format:'png'});
    fs.writeFileSync(path.join(os.tmpdir(),'kartik-toolkit-preview.png'),Buffer.from(shot.data,'base64'));
    console.log('Runtime errors',JSON.stringify(errors));
    ws.close();
  } finally { edge.kill(); server.close(); }
})().catch(err => { console.error(err); server.close(); process.exitCode=1; });
