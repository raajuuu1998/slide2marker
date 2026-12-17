{
/* hero tissue illustration */
const svg=document.getElementById('tissue');
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const W=640,H=470;let o='';
o+=`<defs><linearGradient id="st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7c3d4"/><stop offset="1" stop-color="#ee9fbb"/></linearGradient><clipPath id="cl"><rect width="${W}" height="${H}"/></clipPath></defs>`;
o+=`<g clip-path="url(#cl)"><rect width="${W}" height="${H}" fill="url(#st)"/>`;
for(let i=0;i<26;i++){const y=rnd()*H,a=rnd()*60-30;o+=`<path d="M-20 ${y} C ${W*.3} ${y+a}, ${W*.6} ${y-a}, ${W+20} ${y+a*.6}" stroke="#e58aab" stroke-width="${1+rnd()*3}" fill="none" opacity=".55"/>`}
const glands=[[150,140,62],[420,110,54],[300,320,70],[540,330,48],[110,370,44]];
for(const [cx,cy,r] of glands){
 o+=`<ellipse cx="${cx}" cy="${cy}" rx="${r*1.25}" ry="${r}" fill="#f9dbe6"/><ellipse cx="${cx}" cy="${cy}" rx="${r*.72}" ry="${r*.55}" fill="#fff4f8"/>`;
 const n=Math.round(r/2.6);
 for(let k=0;k<n;k++){const t=k/n*Math.PI*2,x=cx+Math.cos(t)*r*1.02,y=cy+Math.sin(t)*r*.82;o+=`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5.6" ry="3.6" transform="rotate(${(t*57.3+90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#3b2a7a"/>`}
}
for(let i=0;i<170;i++){const x=rnd()*W,y=rnd()*H;if(glands.some(([cx,cy,r])=>((x-cx)/(r*1.4))**2+((y-cy)/(r*1.15))**2<1))continue;const s=rnd();o+=s<.55?`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2+rnd()*1.6).toFixed(1)}" fill="#2a1d5c"/>`:`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(4+rnd()*3).toFixed(1)}" ry="${(1.6+rnd()*1.4).toFixed(1)}" transform="rotate(${(rnd()*180).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#5a3fa8" opacity=".85"/>`}
const cols=8,rows=6,cw=W/cols,ch=H/rows;
const hot={"4,4":.9,"3,4":.7,"4,3":.55,"5,4":.5,"1,1":.45,"2,1":.3};
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const a=hot[c+','+r];o+=`<rect x="${c*cw}" y="${r*ch}" width="${cw}" height="${ch}" fill="${a?'#d81b60':'none'}" fill-opacity="${a?a*.45:0}" stroke="#fff" stroke-opacity=".45" stroke-width="1"/>`}
o+=`<rect x="${4*cw}" y="${4*ch}" width="${cw}" height="${ch}" fill="none" stroke="#fff" stroke-width="4"/>`;
o+='</g>';
const lab=(x1,y1,x2,y2,txt,anchor)=>`<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#fff" stroke-width="2"/><circle cx="${x1}" cy="${y1}" r="4" fill="#fff"/><g font-family="Source Sans 3, sans-serif" font-size="17" font-weight="600"><rect x="${anchor==='end'?x2-txt.length*8.6-14:x2-2}" y="${y2-15}" width="${txt.length*8.6+16}" height="26" rx="13" fill="#1d1442"/><text x="${anchor==='end'?x2-6:x2+6}" y="${y2+3}" fill="#fff" text-anchor="${anchor==='end'?'end':'start'}">${txt}</text></g>`;
o+=lab(4.5*cw,4.5*ch,4.5*cw+60,H-26,'highest-attention patch','start');
o+=lab(150,140,40,40,'gland','start');
o+=lab(560,220,610,40,'stroma','end');
o+=lab(1.5*cw,1.5*ch,1.5*cw+170,ch*2.9,'region the model flags','start');
svg.innerHTML=o;
}
