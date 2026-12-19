"""Generate the original vector illustration used by the Journey section."""
import math
import random
from pathlib import Path

random.seed(42)
parts = ['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 540">
<defs>
<style>
.orbit{transform-origin:260px 235px;animation:orbit 24s linear infinite}
.spark{animation:twinkle 3s ease-in-out infinite alternate}
.platform{animation:pulse 4s ease-in-out infinite alternate}
@keyframes orbit{to{transform:rotate(360deg)}}
@keyframes twinkle{from{opacity:.18}to{opacity:1}}
@keyframes pulse{from{opacity:.55}to{opacity:1}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<radialGradient id="glow"><stop stop-color="#b56a0d" stop-opacity=".4"/><stop offset="1" stop-color="#140b02" stop-opacity="0"/></radialGradient>
<linearGradient id="gold" x2="0" y2="1"><stop stop-color="#fff1a1"/><stop offset=".4" stop-color="#f5ad25"/><stop offset="1" stop-color="#79410c"/></linearGradient>
<filter id="light" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs><ellipse cx="260" cy="275" rx="260" ry="265" fill="url(#glow)"/>
<g fill="none" stroke="#d99120"><circle cx="260" cy="235" r="211" opacity=".5"/><circle cx="260" cy="235" r="200" opacity=".3"/><circle cx="260" cy="235" r="222" stroke-dasharray="2 9" opacity=".6"/></g>
<g fill="none" stroke="#ffc454" filter="url(#light)"><path class="orbit" d="M103 96 A211 211 0 0 1 323 33 M437 122 A211 211 0 0 1 467 279" stroke-width="2"/>
<g class="platform"><ellipse cx="260" cy="466" rx="235" ry="36"/><ellipse cx="260" cy="466" rx="211" ry="29"/></g></g>''']
for _ in range(85):
    x, y = random.randrange(35, 485), random.randrange(35, 480)
    parts.append(f'<circle class="spark" style="animation-delay:-{random.uniform(0,5):.2f}s" cx="{x}" cy="{y}" r="{random.choice([.7, 1, 1.6])}" fill="#ffc454" opacity=".6"/>')
for y, label in [(417, "Deep Learning"), (377, "Computer Science"), (337, "AI / ML")]:
    parts.append(f'''<g stroke="#d99a3b" stroke-width="1.5">
    <path d="M92 {y} l292 -8 40 13 -291 12Z" fill="#4d3012"/>
    <path d="M92 {y} q-10 18 0 35 l297 -7 v-35Z" fill="#161008"/>
    <path d="M389 {y-7} l35 -12 v34 l-35 13Z" fill="url(#gold)"/>
    <text x="240" y="{y+20}" text-anchor="middle" fill="#ffe3a0" stroke="none" font-family="Arial,sans-serif" font-size="19">{label}</text></g>''')
parts.append('''<g stroke="#ffc354" stroke-linejoin="round">
<path d="M156 208 L260 238 360 205 354 268 259 300 161 269Z" fill="#38200c" stroke-width="2"/>
<path d="M55 178 L259 103 466 176 260 248Z" fill="#38220c" stroke-width="3"/>
<path d="M55 178 L260 248 466 176 M260 248 v51" fill="none" stroke-width="3" filter="url(#light)"/>
<path d="M260 173 L413 190 v89" fill="none" stroke-width="3" filter="url(#light)"/>
<ellipse cx="413" cy="283" rx="7" ry="10" fill="url(#gold)"/><path d="m409 290 -6 34 20 0 -7 -34Z" fill="url(#gold)"/>
</g>''')
for region in [0, 1]:
    pts = []
    for _ in range(65):
        if region == 0:
            u, v = random.random(), random.random()
            x, y = 55 + 204*u + 205*v, 178 - 75*u - 2*v + 75*u*v
            # Bilinear interpolation across the four cap corners.
            x = (1-u)*(1-v)*55 + u*(1-v)*259 + u*v*466 + (1-u)*v*260
            y = (1-u)*(1-v)*178 + u*(1-v)*103 + u*v*176 + (1-u)*v*248
        else:
            x = random.uniform(165, 350)
            y = random.uniform(244, 267)
        pts.append((x,y))
    for i,(x,y) in enumerate(pts):
        for xx,yy in pts[i+1:]:
            if math.hypot(x-xx,y-yy) < 34:
                parts.append(f'<path d="M{x:.1f} {y:.1f}L{xx:.1f} {yy:.1f}" stroke="#f6b64b" stroke-width=".65" opacity=".65"/>')
        parts.append(f'<circle class="spark" style="animation-delay:-{random.uniform(0,4):.2f}s" cx="{x:.1f}" cy="{y:.1f}" r="1.5" fill="#ffe9a2"/>')
parts.append('<ellipse cx="260" cy="173" rx="13" ry="6" fill="#6b3d10" stroke="#ffda72"/></svg>')
Path("assets/journey-education.svg").write_text("".join(parts), encoding="utf-8")
