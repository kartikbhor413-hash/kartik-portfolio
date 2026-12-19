// Canvas effects adapted from the supplied portfolio animation.
window.createPortfolioEffects = function(background, foreground, isMobile) {
const bg=background.getContext('2d'), fg=foreground.getContext('2d');
const W = 1920, H = 1080;
const clamp = (x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const seg = (t,a,b)=>clamp((t-a)/(b-a));
const eo3 = x=>1-Math.pow(1-x,3);
const eio = x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const lerp = (a,b,x)=>a+(b-a)*x;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd = mulberry(7);

// particles
const P = [];
for (let i=0;i<95;i++) P.push({x:rnd()*W,y:rnd()*H,vy:6+rnd()*16,sz:.8+rnd()*1.9,ph:rnd()*6.28,dl:rnd()*2.6,sw:8+rnd()*22});

function ringAlpha(t){ return eio(seg(t,2,3.4))*(1-0.40*eio(seg(t,4.6,10.5))); }

function drawBG(t){
  const c=bg; c.globalCompositeOperation='source-over'; c.globalAlpha=1;
  c.fillStyle='#070707'; c.fillRect(0,0,W,H);
  const g0=c.createRadialGradient(520,520,50,520,520,1100);
  g0.addColorStop(0,'#111010'); g0.addColorStop(1,'#050505'); c.fillStyle=g0; c.fillRect(0,0,W,H);

  // warm corner glow
  const wg=eio(seg(t,2.4,4.4))*(1+0.06*Math.sin(t*1.3));
  const gw=c.createRadialGradient(0,850,10,0,850,620);
  gw.addColorStop(0,`rgba(226,150,36,${.34*wg})`); gw.addColorStop(.5,`rgba(170,105,20,${.12*wg})`); gw.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=gw; c.fillRect(0,0,W,H);

  // halo behind ring
  const ra=ringAlpha(t);
  const cx=489, cy=533, R=360;
  const hg=c.createRadialGradient(cx,cy,R*.55,cx,cy,R*1.55);
  hg.addColorStop(0,'rgba(0,0,0,0)'); hg.addColorStop(.55,`rgba(210,150,40,${.10*ra})`); hg.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=hg; c.fillRect(0,0,W,H);

  // waveform (scene 1)
  const wa=eio(seg(t,.25,.9))*(1-eio(seg(t,2.3,3.2)));
  if(wa>0.01){
    const lx=lightX(t);
    for(let k=0;k<3;k++){
      c.beginPath();
      for(let x=0;x<=W;x+=5){
        const env=Math.exp(-Math.pow((x-lx)/300,2));
        const a=(40*env+3)*(1-k*.3);
        const y=540+a*Math.sin(x*.026-t*8+k*1.3)*Math.sin(x*.011+t*2+k);
        x===0?c.moveTo(x,y):c.lineTo(x,y);
      }
      c.strokeStyle=`rgba(232,184,74,${wa*(k===0?.5:.2)})`; c.lineWidth=k===0?1.6:1;
      c.shadowColor='rgba(232,184,74,.7)'; c.shadowBlur=k===0?10:0; c.stroke(); c.shadowBlur=0;
    }
  }

  // ring
  if(ra>0.005 && !isMobile()){
    const rot=t*.28;
    const form=eio(seg(t,2,3.9));
    c.save(); c.globalCompositeOperation='lighter';
    const cg=c.createConicGradient ? c.createConicGradient(rot,cx,cy) : c.createRadialGradient(cx,cy,R*.8,cx,cy,R*1.2);
    const stops=[[0,'#6b4a14'],[.1,'#f7d98a'],[.22,'#b8862b'],[.38,'#3d2a0c'],[.52,'#e8b84a'],[.64,'#fff1c4'],[.78,'#9a6f1f'],[.9,'#3d2a0c'],[1,'#6b4a14']];
    stops.forEach(s=>cg.addColorStop(s[0],s[1]));
    // main
    const a0=rot-Math.PI/2, a1=a0+Math.PI*2*form;
    c.globalAlpha=ra; c.strokeStyle=cg; c.lineWidth=7; c.shadowColor='rgba(240,180,60,.9)'; c.shadowBlur=34;
    c.beginPath(); c.arc(cx,cy,R,a0,a1); c.stroke(); c.shadowBlur=0;
    // soft wide glow
    c.globalAlpha=ra*.35; c.lineWidth=26; c.strokeStyle=cg; c.filter='blur(14px)';
    c.beginPath(); c.arc(cx,cy,R,a0,a1); c.stroke(); c.filter='none';
    // inner thin
    c.globalAlpha=ra*.55; c.lineWidth=1.5; c.beginPath(); c.arc(cx,cy,R-22,a0+.6,a0+.6+Math.PI*2*form*.97); c.stroke();
    // outer dashed
    c.globalAlpha=ra*.5; c.setLineDash([2,16]); c.lineDashOffset=-t*14; c.lineWidth=1.8; c.strokeStyle='#f1d089';
    c.beginPath(); c.arc(cx,cy,R+30,-a0,-a0+Math.PI*2*form); c.stroke(); c.setLineDash([]);
    // leading spark
    if(form<1){
      const ex=cx+Math.cos(a1)*R, ey=cy+Math.sin(a1)*R;
      const sg=c.createRadialGradient(ex,ey,0,ex,ey,60);
      sg.addColorStop(0,'rgba(255,240,200,.95)'); sg.addColorStop(.25,'rgba(240,190,80,.5)'); sg.addColorStop(1,'rgba(0,0,0,0)');
      c.globalAlpha=1; c.fillStyle=sg; c.fillRect(ex-60,ey-60,120,120);
    }
    // orbit sparks
    if(form>.9){
      for(let i=0;i<16;i++){
        const an=rot*1.7+i*Math.PI*2/16+Math.sin(i*3.1)*.2, rr=R+Math.sin(t*1.2+i)*10;
        const x=cx+Math.cos(an)*rr, y=cy+Math.sin(an)*rr;
        c.globalAlpha=ra*(.35+.4*Math.sin(t*2.3+i*1.7)**2); c.fillStyle='#ffe7a8';
        c.beginPath(); c.arc(x,y,1.6,0,6.3); c.fill();
      }
    }
    c.restore();
  }

  // smoke
  const sa=eio(seg(t,1.8,3.6));
  if(sa>0.01){
    for(let i=0;i<7;i++){
      const x=140+i*290+Math.sin(t*.22+i*1.7)*90, y=985+Math.sin(t*.17+i*2.3)*34, r=380+(i%3)*70;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      const a=.085*sa*(.7+.3*Math.sin(t*.5+i));
      g.addColorStop(0,`rgba(208,160,80,${a})`); g.addColorStop(.55,`rgba(150,110,50,${a*.4})`); g.addColorStop(1,'rgba(0,0,0,0)');
      c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
    }
  }

  // particles
  c.save(); c.globalCompositeOperation='lighter';
  const pscale = t<6?1:lerp(1,.55,seg(t,6,8));
  for(const p of P){
    const a=eio(seg(t,p.dl,p.dl+1.4))*pscale; if(a<=.01) continue;
    let y=(p.y - p.vy*t)%H; if(y<0) y+=H;
    const x=p.x+Math.sin(t*.45+p.ph)*p.sw;
    const tw=.45+.4*Math.sin(t*1.9+p.ph);
    c.globalAlpha=a*tw*.2; c.fillStyle='#e8b84a'; c.beginPath(); c.arc(x,y,p.sz*3.2,0,6.3); c.fill();
    c.globalAlpha=a*tw; c.fillStyle='#ffe9b8'; c.beginPath(); c.arc(x,y,p.sz,0,6.3); c.fill();
  }
  c.restore();
}

function lightX(t){ return lerp(-80,1180,eio(seg(t,.45,2.6))); }

function drawFG(t){
  const c=fg; c.clearRect(0,0,W,H); c.globalAlpha=1;
  // travelling light
  const la=eio(seg(t,.3,.7))*(1-eio(seg(t,2.35,2.8)));
  if(la>.01){
    const lx=lightX(t);
    const bandG=c.createLinearGradient(lx-200,0,lx+40,0);
    bandG.addColorStop(0,'rgba(232,184,74,0)'); bandG.addColorStop(1,`rgba(232,184,74,${.16*la})`);
    c.fillStyle=bandG; c.fillRect(lx-200,0,240,H);
    const lg=c.createLinearGradient(0,0,0,H);
    lg.addColorStop(0,'rgba(255,233,176,0)'); lg.addColorStop(.5,`rgba(255,238,190,${.95*la})`); lg.addColorStop(1,'rgba(255,233,176,0)');
    c.save(); c.shadowColor='rgba(240,185,70,.9)'; c.shadowBlur=26; c.fillStyle=lg; c.fillRect(lx-1,0,2.4,H); c.restore();
  }
  // final settle glow (scene 6)
  const fgl=eio(seg(t,10.2,11.6))*(1+.05*Math.sin(t*1.6));
  if(fgl>.01){
    const g=c.createRadialGradient(489,533,300,489,533,520);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.6,`rgba(232,184,74,${.06*fgl})`); g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g; c.fillRect(0,0,W,H);
  }
  // name light sweep flare
  const sf=seg(t,6.9,7.9);
  if(sf>0&&sf<1){
    const x=lerp(990,1880,eio(sf)), a=Math.sin(sf*Math.PI);
    const g=c.createRadialGradient(x,430,0,x,430,200);
    g.addColorStop(0,`rgba(255,240,200,${.28*a})`); g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g; c.fillRect(x-200,230,400,400);
  }
}


return function paint(t) {
  for (const ctx of [bg,fg]) ctx.setTransform(background.width/W,0,0,background.height/H,0,0);
  drawBG(t);
  if (!isMobile()) drawFG(t);
};
};
