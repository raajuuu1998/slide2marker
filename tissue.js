{
const svg = document.getElementById('tissue');
if (svg) {
  let seed = 11;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const W = 720, H = 560, f = n => n.toFixed(1);
  let o = '<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7c9d8"/><stop offset="1" stop-color="#eea4bf"/></linearGradient>'
    + '<radialGradient id="hot"><stop offset="0" stop-color="#ffd23f" stop-opacity=".75"/><stop offset=".45" stop-color="#ff5a5f" stop-opacity=".45"/><stop offset="1" stop-color="#d23a6d" stop-opacity="0"/></radialGradient>'
    + '<radialGradient id="warm"><stop offset="0" stop-color="#ff7a59" stop-opacity=".5"/><stop offset="1" stop-color="#d23a6d" stop-opacity="0"/></radialGradient>'
    + '<clipPath id="c"><rect width="720" height="560"/></clipPath></defs><g clip-path="url(#c)">';
  o += `<rect width="${W}" height="${H}" fill="url(#bg)"/>`;
  // collagen fibres
  for (let i = 0; i < 34; i++) {
    const y = r() * H, a = r() * 70 - 35;
    o += `<path d="M-30 ${f(y)} C ${W*.3} ${f(y+a)}, ${W*.65} ${f(y-a)}, ${W+30} ${f(y+a*.5)}" stroke="${r()<.5?'#e48fb0':'#f3b6cb'}" stroke-width="${f(1+r()*3.5)}" fill="none" opacity=".7"/>`;
  }
  // vessel with red cells
  o += '<path d="M480 -20 C 520 120, 610 170, 740 210" stroke="#f9d9e4" stroke-width="34" fill="none" stroke-linecap="round"/>';
  for (let i = 0; i < 26; i++) { const t = i / 26, x = 480 + (740-480)*t + (r()*14-7), y = -20 + 230*Math.pow(t,.8) + (r()*12-6); o += `<circle cx="${f(x)}" cy="${f(y)}" r="5" fill="#e0506f" opacity=".85"/>`; }
  // glands
  const glands = [[150,150,70],[360,120,52],[250,360,82],[560,390,60],[90,470,46],[640,560,60]];
  const inG = (x, y, k=1.35) => glands.some(([cx, cy, R]) => ((x-cx)/(R*k*1.2))**2 + ((y-cy)/(R*k))**2 < 1);
  for (const [cx, cy, R] of glands) {
    o += `<ellipse cx="${cx}" cy="${cy}" rx="${f(R*1.32)}" ry="${f(R*1.08)}" fill="#f9d3e1"/>`;
    o += `<ellipse cx="${cx}" cy="${cy}" rx="${f(R*1.2)}" ry="${f(R*.96)}" fill="#f6bfd2"/>`;
    o += `<ellipse cx="${cx}" cy="${cy}" rx="${f(R*.7)}" ry="${f(R*.52)}" fill="#fff6f9"/>`;
    const n = Math.round(R / 2.2);
    for (let k = 0; k < n; k++) {
      const t = k / n * Math.PI * 2, x = cx + Math.cos(t) * R * .98, y = cy + Math.sin(t) * R * .78;
      o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="7" ry="3.8" transform="rotate(${f(t*57.3+90)} ${f(x)} ${f(y)})" fill="${r()<.2?'#2a1866':'#3b2a8a'}"/>`;
    }
  }
  // tumour nest: large irregular nuclei
  for (let i = 0; i < 26; i++) {
    const x = 470 + r()*120, y = 240 + r()*90; if (inG(x,y,1.1)) continue;
    o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(7+r()*5)}" ry="${f(5+r()*4)}" transform="rotate(${f(r()*180)} ${f(x)} ${f(y)})" fill="#4b2f9e" opacity=".9"/><circle cx="${f(x+1.5)}" cy="${f(y-1)}" r="1.6" fill="#1b1140"/>`;
  }
  // lymphocyte clusters (the signal)
  const clusters = [[420,300,70,120],[330,250,40,50],[150,300,46,40]];
  for (const [cx, cy, R, n] of clusters) for (let i = 0; i < n; i++) {
    const a = r()*Math.PI*2, d = Math.sqrt(r())*R, x = cx + Math.cos(a)*d*1.3, y = cy + Math.sin(a)*d;
    if (inG(x,y,1.05)) continue;
    o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2.6+r()*1.4)}" fill="#22155a"/>`;
  }
  // scattered stromal cells
  for (let i = 0; i < 190; i++) {
    const x = r()*W, y = r()*H; if (inG(x,y)) continue;
    o += r() < .5 ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2+r()*1.4)}" fill="#2e1d6a" opacity=".85"/>`
      : `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(5+r()*4)}" ry="${f(1.5+r()*1.2)}" transform="rotate(${f(r()*40-20)} ${f(x)} ${f(y)})" fill="#6a4fc0" opacity=".8"/>`;
  }
  // attention heatmap
  o += '<ellipse cx="420" cy="300" rx="150" ry="120" fill="url(#hot)"/><ellipse cx="330" cy="250" rx="80" ry="70" fill="url(#warm)"/><ellipse cx="150" cy="300" rx="80" ry="70" fill="url(#warm)" opacity=".7"/>';
  // patch grid
  const cw = 80, ch = 80;
  for (let x = cw; x < W; x += cw) o += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="#fff" stroke-opacity=".28"/>`;
  for (let y = ch; y < H; y += ch) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="#fff" stroke-opacity=".28"/>`;
  o += `<rect x="400" y="240" width="80" height="80" fill="none" stroke="#fff" stroke-width="4" rx="4"/>`;
  o += '</g>';
  const lab = (x1, y1, x2, y2, t, end) => {
    const w = t.length * 8.4 + 22, bx = end ? x2 - w : x2;
    return `<path d="M${x1} ${y1} L${x2 + (end ? -4 : 4)} ${y2}" stroke="#fff" stroke-width="2"/><circle cx="${x1}" cy="${y1}" r="4.5" fill="#fff"/>`
      + `<rect x="${bx}" y="${y2-15}" width="${w}" height="30" rx="15" fill="#1b1140"/><text x="${bx + w/2}" y="${y2+5}" fill="#fff" font-family="Inter, system-ui, sans-serif" font-size="15" font-weight="600" text-anchor="middle">${t}</text>`;
  };
  o += lab(440, 280, 520, 190, 'highest attention', false);
  o += lab(150, 150, 30, 46, 'gland', false);
  o += lab(330, 250, 250, 196, 'lymphocytes', true);
  o += lab(640, 100, 700, 40, 'stroma', true);
  svg.innerHTML = o;
}
}
