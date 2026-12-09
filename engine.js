{
/* ======================= APPatrullando la Ziudad · motor v0.7 (app instalable) =======================
   El motor no contiene contenido legal: lo carga del DLC (dlc/lopsc.json).
   Los lugares (mobiliario fijo, huecos) son del motor; las viñetas, del DLC. */
const PASA=6;
/* v0.19 (paso 0, decisión 23): varios DLC, uno por ley (dlc/index.json). Cada DLC trae su expediente (DLC.expediente):
   la vía y, por vía, los pasos con sus opciones. El motor ya no tiene ninguna opción legal escrita. */
let DLCS={},VIN=[],LEYES=[],VBY={};
const dlcDe=v=>DLCS[v.ley];
const multiLey=()=>leyesActivas().size>1;
const sinTxt=v=>multiLey()?'Sin infracción':(v&&dlcDe(v)?dlcDe(v).expediente.sin:(LEYES[0]?DLCS[LEYES[0]].expediente.sin:'Sin infracción'));

/* ---------- utilidades ---------- */
const TW=32,TH=16,OX=560,OY=250,W0=1120,H0=780;
const P=(x,y,z=0)=>[OX+(x-y)*TW,OY+(x+y)*TH-z];
const f1=n=>Math.round(n*10)/10;
const pts=a=>a.map(p=>f1(p[0])+','+f1(p[1])).join(' ');
const poly=(a,fill)=>`<polygon points="${pts(a)}" fill="${fill}"/>`;
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(arr,r)=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(_){return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}};
const line=(a,b,st='')=>`<path class="ln" ${st?`style="${st}"`:''} d="M${pts([a,b])}"/>`;

/* ---------- kit de dibujo ---------- */
function box(x,y,w,d,h,z=0,fl=['#fff','#e4dfd3','#fff']){
 return poly([P(x,y+d,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x,y+d,z+h)],fl[0])
 +poly([P(x+w,y,z),P(x+w,y+d,z),P(x+w,y+d,z+h),P(x+w,y,z+h)],fl[1])
 +poly([P(x,y,z+h),P(x+w,y,z+h),P(x+w,y+d,z+h),P(x,y+d,z+h)],fl[2])}
function person(sx,sy,o={}){
 const s=o.kid?0.72:1,dk=o.uni?'#2b303b':o.bombero?'#5a4a3a':o.hood?'#3b3b3b':'#fff';let g='';
 const lift=o.sit?6:0;
 if(o.sit)g+=`<path class="ln" d="M-4,-12 L-10,-11 L-10,0 M3,-12 L-4,-11 L-4,0"/>`;
 else g+=`<path class="ln" d="M-3,-14 L-4,0 M3,-14 L4,0"/>`;
 g+=`<rect x="-6" y="${-29+lift}" width="12" height="16" rx="4" fill="${dk}"/>`;
 if(o.chaleco)g+=`<rect x="-6.5" y="${-28+lift}" width="13" height="13" rx="2" fill="#efe3b0"/><path class="ln" style="stroke:#7d776b;stroke-width:1.4" d="M-6,${-20+lift} h12"/><text x="-5.6" y="${-23+lift}" font-size="3.6" font-weight="800">POLICÍA</text>`;
 if(o.gabardina)g+=o.abre?`<path d="M-6,${-28+lift} L-19,${-24+lift} L-17,${-5+lift} L-5,${-9+lift} Z" fill="#7d776b"/><path d="M6,${-28+lift} L19,${-24+lift} L17,${-5+lift} L5,${-9+lift} Z" fill="#7d776b"/>`:`<path d="M-7,${-28+lift} L7,${-28+lift} L8,${-5+lift} L-8,${-5+lift} Z" fill="#7d776b"/>`;
 if(o.tunica)g+=`<path d="M-7,${-28+lift} L7,${-28+lift} L9,0 L-9,0 Z" fill="#2b303b"/>`;
 if(o.tec)g+=`<path class="ln" style="stroke-width:1.4" d="M-5,${-22+lift} h10"/>`;
 const sh=-26+lift;
 const arms={none:`M-6,${sh} L-8,${sh+11} M6,${sh} L8,${sh+11}`,up:`M-6,${sh} L-8,${sh+11} M6,${sh} L12,${sh-11}`,aim:`M-6,${sh} L-8,${sh+11} M6,${sh} L15,${sh-3}`,
  punch:`M-6,${sh} L-9,${sh+9} M6,${sh+1} L19,${sh}`,cross:`M-6,${sh+2} L5,${sh+6} M6,${sh+2} L-5,${sh+6}`,
  phone:`M-6,${sh} L-2,${sh+6} M6,${sh} L2,${sh+6}`,hold:`M-6,${sh} L-8,${sh+11} M6,${sh} L13,${sh+3}`};
 g+=`<path class="ln" d="${arms[o.arm||'none']}"/>`;
 const hand={none:[8,sh+11],up:[12,sh-11],aim:[15,sh-3],hold:[13,sh+3],phone:[0,sh+6],cross:[0,sh+6],punch:[19,sh]}[o.arm||'none'];
 const it=o.item;
 if(it==='bottle')g+=`<rect x="${hand[0]-1.5}" y="${hand[1]-7}" width="3.5" height="9" rx="1" fill="#161616"/>`;
 if(it==='navaja')g+=`<path d="M${hand[0]},${hand[1]} l9,-5" style="stroke-width:2.2"/><path d="M${hand[0]-2},${hand[1]+1} l4,-2" style="stroke-width:3.5"/>`;
 if(it==='carabina')g+=`<path d="M-2,${sh+2} L26,${sh-5}" style="stroke-width:3"/><path d="M-4,${sh+3} l-3,5" style="stroke-width:4"/>`;
 if(it==='bate')g+=`<path d="M${hand[0]},${hand[1]+2} L${hand[0]+4},${hand[1]-18}" style="stroke-width:4;stroke-linecap:round"/>`;
 if(it==='cadena')g+=`<path class="ln" style="stroke-width:1.6;stroke-dasharray:2 1.5" d="M${hand[0]},${hand[1]} q6,8 0,14 q-5,4 -2,8"/>`;
 if(it==='boletin')g+=`<rect x="${hand[0]-1}" y="${hand[1]-6}" width="6" height="8" fill="#fff"/>`;
 if(it==='bolsabate')g+=`<rect x="-12" y="-12" width="22" height="9" rx="3" fill="#fff"/><path d="M6,-12 L12,-24" style="stroke-width:4;stroke-linecap:round"/>`;
 if(it==='correa')g+=`<path class="ln" d="M${hand[0]},${hand[1]} q8,6 14,14"/>`;
 if(it==='cafe')g+=`<rect x="${hand[0]-1}" y="${hand[1]-4}" width="4" height="4" fill="#fff"/>`;
 if(it==='laser')g+=`<rect x="${hand[0]-2}" y="${hand[1]-1.5}" width="7" height="2.6" rx="1" fill="#161616"/>`;
 if(it==='linterna')g+=`<rect x="${hand[0]-3}" y="${hand[1]-2.5}" width="10" height="5" rx="1.5" fill="#161616"/>`;
 if(it==='espray')g+=`<rect x="${hand[0]-1.5}" y="${hand[1]-8}" width="4" height="9" rx="1" fill="#c8102e" style="stroke:#161616"/>`;
 if(it==='lata')g+=`<rect x="${hand[0]-1.5}" y="${hand[1]-6}" width="3.5" height="6" fill="#fff"/>`;
 if(it==='liar')g+=`<rect x="${hand[0]-4}" y="${hand[1]-2}" width="8" height="2.6" fill="#fff"/>`;
 if(it==='porro')g+=`<path class="ln" style="stroke-width:1.8" d="M${hand[0]},${hand[1]} l5,-2"/><circle cx="${hand[0]+5.5}" cy="${hand[1]-2.2}" r="1.2" fill="#c8102e" style="stroke:none"/>`;
 if(it==='bengala')g+=`<path class="ln" style="stroke-width:2.4" d="M${hand[0]},${hand[1]+2} l2,-9"/><circle cx="${hand[0]+2}" cy="${hand[1]-8}" r="4.5" fill="#c8102e" style="stroke:none"/><circle cx="${hand[0]+2}" cy="${hand[1]-8}" r="2" fill="#fff" style="stroke:none"/>`;
 if(it==='tambor')g+=`<ellipse cx="0" cy="${-16+lift}" rx="9" ry="3.5" fill="#fff"/><path d="M-9,${-16+lift} v7 a9,3.5 0 0 0 18,0 v-7" fill="#c8102e"/><path class="ln" d="M${hand[0]},${hand[1]} l-6,-6"/>`;
 if(it==='megafono')g+=`<path d="M${hand[0]},${hand[1]-1} l9,-4 v10 z" fill="#fff"/>`;
 if(it==='camara')g+=`<rect x="${hand[0]-3}" y="${hand[1]-4}" width="9" height="7" rx="1" fill="#161616"/>`;
 if(it==='cirio')g+=`<path class="ln" style="stroke:#fff;stroke-width:2.4" d="M${hand[0]},${hand[1]+3} v-14"/><circle cx="${hand[0]}" cy="${hand[1]-12}" r="1.8" fill="#c8102e" style="stroke:none"/>`;
 if(o.arm==='phone')g+=`<rect x="-2" y="${sh+3}" width="5" height="7" fill="#161616"/>`;
 const hy=-34+lift;
 if(o.hood)g+=`<circle cx="0" cy="${hy}" r="6.5" fill="#3b3b3b"/><ellipse cx="1.5" cy="${hy+0.5}" rx="2.6" ry="3" fill="#fff"/>`;
 else g+=`<circle cx="0" cy="${hy}" r="5" fill="#fff"/>`;
 if(o.cap)g+=`<path d="M-5,${hy-1} A5,5 0 0 1 5,${hy-1} Z" fill="#161616"/><path class="ln" style="stroke-width:2" d="M3,${hy-1} L9,${hy}"/>`;
 if(o.uni)g+=`<path d="M-5.5,${hy-2} L5.5,${hy-2} L5,${hy-7} L-5,${hy-7} Z" fill="#2b303b"/><path class="ln" style="stroke-width:2" d="M3,${hy-2} L8,${hy-1.5}"/><path class="ln" style="stroke:#fff;stroke-width:1.4" d="M-5,${-21+lift} h10"/>`;
 if(o.bombero)g+=`<path d="M-6,${hy-1} q6,-10 12,0 z" fill="#161616"/><path class="ln" style="stroke:#fff;stroke-width:1.4" d="M-5,${-19+lift} h10"/>`;
 if(o.bowler)g+=`<path d="M-4.5,${hy-2} q0,-8 4.5,-8 q4.5,0 4.5,8 z" fill="#161616"/><path class="ln" style="stroke-width:2" d="M-8,${hy-2} h16"/>`;
 if(o.hair)g+=`<path d="M-5,${hy} q0,-7 5,-6 q5,-1 5,6 q-2,-3 -5,-3 q-3,0 -5,3 z" fill="#161616"/>`;
 return `<g transform="translate(${f1(sx)},${f1(sy)}) scale(${o.flip?-s:s},${s})${o.caida?' rotate(-82)':''}">${g}</g>`;
}
function bubble(x,y,txt){const w=Math.round(txt.length*5.3+18),bx=x-10,by=y-30;
 return `<g class="bub"><path d="M${bx},${by} h${w} v20 h-${w-22} l-6,8 l0,-8 h-16 z" fill="#fff" style="stroke:#161616"/><text x="${bx+9}" y="${by+14}" font-size="11" font-weight="700" style="fill:#161616">${esc(txt)}</text></g>`}
function wheels(list){return list.map(([a,b])=>{const w=P(a,b);return `<ellipse cx="${f1(w[0])}" cy="${f1(w[1])}" rx="5" ry="4" fill="#161616"/>`}).join('')}
function car(x,y,o={}){const bd=o.gris?['#bfb7a5','#a9a293','#cfc8b8']:['#fff','#e4dfd3','#fff'];let s=box(x,y,2.3,1,11,3,bd)+box(x+0.55,y+0.1,1.15,0.8,9,14,['#f0ece2','#d9d3c6','#fff'])+wheels([[x+0.4,y+1],[x+1.9,y+1]]);
 if(o.pita){const t=P(x+2.3,y+0.2,22);s+=`<path class="ln" style="stroke-width:1.6" d="M${f1(t[0]+4)},${f1(t[1]-2)} l7,-5 M${f1(t[0]+5)},${f1(t[1]+3)} l9,-1 M${f1(t[0]+2)},${f1(t[1]-7)} l3,-7"/>`}
 if(o.taxi){const t=P(x+1.1,y+0.5,25);s+=`<rect x="${f1(t[0]-7)}" y="${f1(t[1]-5)}" width="14" height="6" fill="#fff"/><text x="${f1(t[0]-6)}" y="${f1(t[1])}" font-size="5.5" font-weight="800">TAXI</text>`}
 if(o.fuego)s+=flames(P(x+0.4,y+1,10),0.7);return s}
function flames(c,k=1){return `<path d="M${f1(c[0]-8*k)},${f1(c[1])} q2,${-14*k} ${6*k},${-18*k} q1,${8*k} ${4*k},${6*k} q2,${-10*k} ${6*k},${-14*k} q4,${12*k} ${0},${26*k} z" fill="#161616"/>`}
function tree(x,y){const c=P(x,y);return `<path class="ln" d="M${c[0]},${c[1]} v-34"/><circle cx="${c[0]-9}" cy="${c[1]-44}" r="13" fill="#fff"/><circle cx="${c[0]+9}" cy="${c[1]-46}" r="14" fill="#fff"/><circle cx="${c[0]}" cy="${c[1]-58}" r="15" fill="#fff"/>`}
function farola(x,y){const c=P(x,y);return `<path class="ln" d="M${c[0]},${c[1]} v-74 h8"/><path d="M${c[0]+4},${c[1]-74} h10 l-3,7 h-4 z" fill="#fff"/>`}
function banco(x,y){return box(x,y,1.3,0.45,2,7)+box(x,y-0.05,1.3,0.1,9,9)}
function mesa(x,y){return box(x-0.15,y-0.15,0.55,0.55,1.5,12)+`<path class="ln" d="M${pts([P(x+0.12,y+0.12),P(x+0.12,y+0.12,12)])}"/>`}
function columpio(x,y){const a=P(x,y),b=P(x+1.2,y);return `<path class="ln" d="M${f1(a[0])},${f1(a[1])} l6,-44 l6,44 M${f1(b[0])},${f1(b[1])} l6,-44 l6,44 M${f1(a[0]+6)},${f1(a[1]-44)} L${f1(b[0]+6)},${f1(b[1]-44)} M${f1(a[0]+20)},${f1(a[1]-38)} v24 M${f1(a[0]+28)},${f1(a[1]-34)} v24"/><rect x="${f1(a[0]+18)}" y="${f1(a[1]-14)}" width="12" height="3" fill="#161616"/>`}
function marquesina(x,y,len=2.4){return [[x-0.5,y-0.4],[x+len-0.6,y-0.4]].map(([a,b])=>{const c=P(a,b);return `<path class="ln" d="M${f1(c[0])},${f1(c[1])} v-46"/>`}).join('')+poly([P(x-0.7,y-0.6,46),P(x+len-0.4,y-0.6,46),P(x+len-0.4,y+0.2,46),P(x-0.7,y+0.2,46)],'#fff')}
const KIT={
 latas:(x,y)=>{let s=box(x-0.3,y-0.2,1.1,0.4,2,6);[[0,0],[0.3,0],[0.6,0]].forEach(([a,b])=>{const c=P(x+a,y+b,8);s+=`<rect x="${f1(c[0]-2)}" y="${f1(c[1]-7)}" width="4" height="7" fill="#fff"/>`});return s},
 coche:(x,y,o)=>car(x,y,o),
 ambu:(x,y,o)=>{let s=box(x,y,2.6,1.05,22,3,['#fff','#e4dfd3','#fff']);const c=P(x+1.3,y+1.05,14);s+=`<path d="M${f1(c[0]-5)},${f1(c[1])} h10 M${f1(c[0])},${f1(c[1]-5)} v10" style="stroke-width:3"/>`+wheels([[x+0.4,y+1.05],[x+2.2,y+1.05]]);
  if(o.luces){const t=P(x+0.3,y+0.5,26);s+=`<path class="ln" style="stroke-width:1.4" d="M${f1(t[0]-4)},${f1(t[1]-4)} l-5,-5 M${f1(t[0]+4)},${f1(t[1]-4)} l5,-5 M${f1(t[0])},${f1(t[1]-6)} v-6"/>`}
  return s+box(x+0.15,y+0.35,0.35,0.35,3,25,['#161616','#161616','#161616'])},
 bomberos:(x,y)=>box(x,y,3.2,1.1,24,3,['#fff','#d9d3c6','#fff'])+line(P(x+0.2,y+0.5,30),P(x+3,y+0.5,30),'stroke-width:1.5')+[0.4,1.2,2].map(d=>line(P(x+d,y+0.5,27),P(x+d,y+0.5,31))).join('')+wheels([[x+0.5,y+1.1],[x+2.7,y+1.1]]),
 cont:(x,y,o)=>box(x,y,0.9,0.7,22,0,['#fff','#d9d3c6','#f0ece2'])+(o.fuego?flames(P(x+0.45,y+0.35,22),1.1):''),
 humo:(x,y)=>{const c=P(x,y,30);return `<path class="ln" style="stroke:#7d776b;stroke-width:2" d="M${f1(c[0])},${f1(c[1])} q-10,-14 0,-24 q10,-10 -2,-24 q-10,-12 4,-22"/><path class="ln" style="stroke:#7d776b;stroke-width:2" d="M${f1(c[0]+8)},${f1(c[1]-4)} q8,-14 -2,-26"/>`},
 cinta:(x,y)=>line(P(x-0.6,y,12),P(x+1.2,y,12),'stroke-dasharray:6 4;stroke-width:2'),
 camilla:(x,y)=>box(x,y,1.1,0.4,2,10,['#fff','#e4dfd3','#fff'])+line(P(x+0.1,y+0.4),P(x+0.1,y+0.4,10))+line(P(x+1,y+0.4),P(x+1,y+0.4,10)),
 perro:(x,y,o)=>{const c=P(x,y),k=o.g?1.4:1;return `<g transform="translate(${f1(c[0])},${f1(c[1])}) scale(${o.flip?-k:k},${k})"><ellipse cx="0" cy="-8" rx="9" ry="5" fill="${o.g?'#161616':'#fff'}"/><circle cx="9" cy="-13" r="4.5" fill="${o.g?'#161616':'#fff'}"/><path class="ln" d="M-6,-5 v6 M6,-5 v6 M-9,-9 l-4,-4"/></g>`},
 cartel:(x,y,o)=>{const c=P(x,y);return `<path class="ln" d="M${f1(c[0])},${f1(c[1])} v-40"/><rect x="${f1(c[0]-26)}" y="${f1(c[1]-58)}" width="52" height="18" fill="#fff"/><text x="${f1(c[0]-22)}" y="${f1(c[1]-45)}" font-size="8.5" font-weight="700">${esc(o.t||'')}</text>`},
 valla:(x,y)=>[0,0.6,1.2,1.8].map(d=>line(P(x+d,y),P(x+d,y,14))).join('')+line(P(x,y,12),P(x+1.8,y,12))+line(P(x,y,5),P(x+1.8,y,5)),
 /* --- kit v0.9 (lote 3) --- */
 pancarta:(x,y,o)=>{const w=o.w||1.6;if(o.caida)return poly([P(x,y),P(x+w,y+0.2),P(x+w,y+0.6),P(x,y+0.4)],'#fff')+sign(x+0.2,y+0.3,0,esc(o.t||''),6);
  return line(P(x,y),P(x,y,36),'stroke-width:2')+line(P(x+w,y),P(x+w,y,36),'stroke-width:2')+poly([P(x,y,20),P(x+w,y,20),P(x+w,y,35),P(x,y,35)],'#fff')+sign(x+0.15,y,24,esc(o.t||''),7)},
 estallido:(x,y,o)=>{const c=P(x,y,o.z||14),k=o.s||1;let d='';for(let i=0;i<10;i++){const a=i*Math.PI/5,r1=4*k,r2=(i%2?11:16)*k;d+=`M${f1(c[0]+Math.cos(a)*r1)},${f1(c[1]+Math.sin(a)*r1)} L${f1(c[0]+Math.cos(a)*r2)},${f1(c[1]+Math.sin(a)*r2)} `}
  return `<path class="ln" style="stroke:#c8102e;stroke-width:2.2" d="${d}"/><circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(3.5*k)}" fill="#fff" style="stroke:#c8102e"/>`},
 humorojo:(x,y,o)=>{const c=P(x,y,o.z||30);return `<path class="ln" style="stroke:#d6697a;stroke-width:3" d="M${f1(c[0])},${f1(c[1])} q-12,-12 -2,-22 q12,-10 0,-24 q-8,-10 6,-18"/><path class="ln" style="stroke:#d6697a;stroke-width:2" d="M${f1(c[0]+10)},${f1(c[1]-6)} q10,-12 0,-26"/>`},
 vallacaida:(x,y,o)=>{let s=poly([P(x,y),P(x+1.8,y),P(x+1.8,y+0.35),P(x,y+0.35)],'none')+[0,0.6,1.2,1.8].map(d=>line(P(x+d,y),P(x+d,y+0.35))).join('');
  if(o.obra)s+=line(P(x+0.3,y+0.17),P(x+1.5,y+0.17),'stroke:#c8102e;stroke-width:3');return s},
 manta:(x,y)=>{let s=poly([P(x,y),P(x+1.6,y),P(x+1.6,y+1.0),P(x,y+1.0)],'#e7e2d6');[[0.3,0.25],[0.8,0.3],[1.2,0.6],[0.5,0.7]].forEach(([a,b],i)=>{const c=P(x+a,y+b);s+=i%2?`<rect x="${f1(c[0]-5)}" y="${f1(c[1]-6)}" width="10" height="7" rx="1" fill="#fff"/>`:`<path class="ln" style="stroke-width:2" d="M${f1(c[0]-6)},${f1(c[1]-1)} h4 m3,0 h4"/>`});return s},
 mesaplegable:(x,y)=>{let s=box(x,y,1.4,0.7,1,12,['#fff','#e4dfd3','#f0ece2'])+line(P(x+0.1,y+0.7),P(x+0.1,y+0.7,12))+line(P(x+1.3,y+0.7),P(x+1.3,y+0.7,12));
  [[0.2,0.2],[0.6,0.3],[1.0,0.2]].forEach(([a,b])=>{const c=P(x+a,y+b,13);s+=`<rect x="${f1(c[0]-4)}" y="${f1(c[1]-6)}" width="8" height="6" fill="#d9d3c6"/>`});return s},
 macetas:(x,y,o)=>{const z=o.z||10;let s=poly([P(x-0.1,y,z),P(x+1.2,y,z),P(x+1.2,y,z+2),P(x-0.1,y,z+2)],'#e4dfd3');
  [0.15,0.55,0.95].forEach(d=>{const c=P(x+d,y,z+2);s+=`<path d="M${f1(c[0]-3.5)},${f1(c[1])} h7 l-1,-6 h-5 z" fill="#c8a882"/><path class="ln" style="stroke:#5f7a4e;stroke-width:1.6" d="M${f1(c[0])},${f1(c[1]-6)} l-6,-12 M${f1(c[0])},${f1(c[1]-6)} l1,-15 M${f1(c[0])},${f1(c[1]-6)} l7,-11 M${f1(c[0])},${f1(c[1]-6)} l-9,-5 M${f1(c[0])},${f1(c[1]-6)} l9,-4"/>`});return s},
 carro:(x,y)=>{const c=P(x,y);return `<path d="M${f1(c[0]-4)},${f1(c[1]-18)} h9 l-1,15 h-7 z" fill="#c8102e"/><path class="ln" d="M${f1(c[0]+5)},${f1(c[1]-18)} l3,-6"/><circle cx="${f1(c[0])}" cy="${f1(c[1]-1)}" r="2.5" fill="#161616"/>`},
 ruido:(x,y,o)=>{const c=P(x,y,o.z||40);return `<path class="ln" style="stroke-width:1.8" d="M${f1(c[0]-14)},${f1(c[1])} l4,-6 l4,6 l4,-6 l4,6 l4,-6 l4,6 M${f1(c[0]-10)},${f1(c[1]-10)} l4,-6 l4,6 l4,-6 l4,6"/>`},
 rotulo:(x,y,o)=>{const z=o.z||60;return poly([P(x,y,z),P(x+1.6,y,z),P(x+1.6,y,z+12),P(x,y,z+12)],'#efe3b0')+sign(x+0.15,y,z+3,esc(o.t||'BAR'),8)},
 /* --- kit v0.6 (lote 2) --- */
 bus:(x,y,o)=>{let s=box(x,y,3.8,1.1,26,3,['#fff','#e4dfd3','#fff']);
  for(let d=0.25;d<3.2;d+=0.62)s+=poly([P(x+d,y+1.1,15),P(x+d+0.45,y+1.1,15),P(x+d+0.45,y+1.1,24),P(x+d,y+1.1,24)],'#f0ece2');
  s+=poly([P(x+3.8,y+0.12,13),P(x+3.8,y+0.98,13),P(x+3.8,y+0.98,25),P(x+3.8,y+0.12,25)],'#d9d3c6');
  const t=P(x+3.25,y+1.1,8);s+=`<text x="${f1(t[0]-4)}" y="${f1(t[1])}" font-size="7" font-weight="800">24</text>`;
  s+=wheels([[x+0.6,y+1.1],[x+3.1,y+1.1]]);
  if(o.frena)[0.25,0.85].forEach(d=>{s+=line(P(x-1.4,y+d),P(x-0.15,y+d),'stroke-width:2;stroke-dasharray:5 3')});return s},
 heli:(x,y,o)=>{const c=P(x,y,o.z||170),k=o.s||1;return `<g transform="translate(${f1(c[0])},${f1(c[1])}) rotate(${o.rot||0}) scale(${k})"><path class="ln" style="stroke-width:2.2" d="M-26,-13 L28,-15"/><path class="ln" d="M0,-8 v-6"/><ellipse cx="0" cy="0" rx="16" ry="8" fill="#fff"/><path class="ln" d="M14,-2 L40,-6 M40,-13 v13"/><path class="ln" style="stroke:#c8102e;stroke-width:2.4" d="M-5,0 h10 M0,-5 v10"/><path class="ln" d="M-9,7 l-3,6 h24 M7,7 l3,6"/></g>`},
 haz:(x,y,o)=>{const hp=c=>[c[0]+(o.flip?-15:15),c[1]-29];const a=o.s?P(x+o.s[0],y+o.s[1],o.s[2]):hp(P(x,y));
  const b=o.face?(c=>[c[0],c[1]-34])(P(x+o.face[0],y+o.face[1])):P(x+o.e[0],y+o.e[1],o.e[2]);
  if(o.c==='luz'){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
   return `<polygon class="nos" points="${pts([[a[0]+nx*2,a[1]+ny*2],[b[0]+nx*10,b[1]+ny*10],[b[0]-nx*10,b[1]-ny*10],[a[0]-nx*2,a[1]-ny*2]])}" fill="#f5df6a" fill-opacity="0.7" style="stroke:none"/>`}
  const col=o.c==='verde'?'#1fa84a':'#e0242f';
  return `<path class="ln" style="stroke:${col};stroke-width:1.5" d="M${pts([a,b])}"/><circle cx="${f1(b[0])}" cy="${f1(b[1])}" r="3.2" fill="${col}" style="stroke:none"/>`},
 neum:(x,y)=>{let s='';[[0,0,0],[0,0,6],[0.55,0.15,0],[0.25,0.5,0]].forEach(([a,b,z])=>{const c=P(x+a,y+b,z);s+=`<ellipse cx="${f1(c[0])}" cy="${f1(c[1]-3)}" rx="10" ry="5" fill="#161616"/><ellipse cx="${f1(c[0])}" cy="${f1(c[1]-4)}" rx="4" ry="1.8" fill="#3b3b3b"/>`});return s},
 vallaobra:(x,y)=>{let s=line(P(x+0.1,y),P(x+0.1,y,16))+line(P(x+1.5,y),P(x+1.5,y,16))+poly([P(x,y,7),P(x+1.6,y,7),P(x+1.6,y,16),P(x,y,16)],'#fff');
  for(let d=0.15;d<1.6;d+=0.4)s+=line(P(x+d,y,7.5),P(x+Math.min(d+0.25,1.6),y,15.5),'stroke:#c8102e;stroke-width:3');return s},
 altavoz:(x,y,o)=>{let s=box(x,y,0.45,0.4,11,0,['#2b303b','#161616','#3b3b3b']);const c=P(x+0.2,y+0.4,6);s+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="3" fill="#fff"/>`;
  if(o.notas){const t=P(x+0.3,y,26);s+=`<text x="${f1(t[0])}" y="${f1(t[1])}" font-size="13" font-weight="800">♪</text><text x="${f1(t[0]+11)}" y="${f1(t[1]-9)}" font-size="11" font-weight="800">♫</text>`}return s},
 mesavolcada:(x,y)=>poly([P(x,y,0),P(x+0.6,y,0),P(x+0.6,y,9),P(x,y,9)],'#fff')+line(P(x+0.3,y,4.5),P(x+0.3,y+0.75,4.5)),
 silla:(x,y)=>line(P(x,y),P(x+0.5,y+0.1))+line(P(x+0.5,y+0.1),P(x+0.5,y+0.1,5))+line(P(x,y),P(x,y+0.4)),
 camion:(x,y,o={})=>{let s=box(x,y,2.8,1.15,32,3,['#fff','#e4dfd3','#fff'])+box(x+2.8,y+0.1,0.9,1.0,20,3,['#fff','#d9d3c6','#fff']);const t=P(x+0.4,y+1.15,16);
  s+=`<text x="${f1(t[0])}" y="${f1(t[1])}" font-size="7" font-weight="800" transform="rotate(26.6 ${f1(t[0])} ${f1(t[1])})">${esc(o.t??'MUDANZAS')}</text>`;return s+wheels([[x+0.5,y+1.15],[x+3.2,y+1.1]])},
 sofa:(x,y)=>box(x,y,1.2,0.5,7,0,['#e4dfd3','#d9d3c6','#ece7dc'])+box(x,y,1.2,0.14,14,0,['#e4dfd3','#d9d3c6','#ece7dc']),
 nevera:(x,y)=>box(x,y,0.5,0.5,30,0,['#fff','#e4dfd3','#fff'])+line(P(x+0.1,y+0.5,18),P(x+0.1,y+0.5,26),'stroke-width:1.6'),
 pintada:(x,y,o)=>{const c=P(x+0.6,y,o.z||24);return `<path class="ln" style="stroke:#c8102e;stroke-width:2.6" d="M${f1(c[0]-20)},${f1(c[1]+4)} q5,-16 10,-2 q4,10 8,-6 q3,-8 6,4 q4,10 8,-10 l6,8"/>`},
 carteles:(x,y,o)=>{let s='';for(let i=0;i<(o.n||1);i++){const c=P(x,y,(o.z||30)-i*11);s+=`<rect x="${f1(c[0]-5+i*2)}" y="${f1(c[1]-9)}" width="9" height="11" fill="#fff"/><path class="ln" d="M${f1(c[0]-3+i*2)},${f1(c[1]-5)} h5 M${f1(c[0]-3+i*2)},${f1(c[1]-2)} h4"/>`}return s},
 cubo:(x,y)=>{const c=P(x,y);return `<path d="M${f1(c[0]-5)},${f1(c[1]-9)} h10 l-1.5,9 h-7 z" fill="#fff"/><path class="ln" d="M${f1(c[0]+1)},${f1(c[1]-8)} l5,-9"/>`},
 latasuelo:(x,y)=>[[0,0],[0.3,0.15],[-0.2,0.25],[0.5,-0.1]].map(([a,b],i)=>{const c=P(x+a,y+b);return i%2?`<rect x="${f1(c[0]-3)}" y="${f1(c[1]-3)}" width="6" height="3" fill="#fff"/>`:`<rect x="${f1(c[0]-1.5)}" y="${f1(c[1]-6)}" width="3" height="6" fill="#fff"/>`}).join(''),
 bolsita:(x,y,o)=>{const c=P(x,y,o.z||0);return `<rect x="${f1(c[0]-3)}" y="${f1(c[1]-3)}" width="${o.g?8:5}" height="${o.g?5:3.5}" rx="1" fill="${o.g?'#fff':'#161616'}"/>`},
 humillo:(x,y)=>{const c=P(x,y);return `<path class="ln" style="stroke:#7d776b" d="M${f1(c[0]+20)},${f1(c[1]-26)} q-4,-6 1,-10 q5,-4 0,-10"/>`},
 vecino:(x,y,o)=>{const c=o.abs?P(o.abs[0],o.abs[1],o.z||28):P(x,y,o.z||28);return `<rect x="${f1(c[0]-5)}" y="${f1(c[1]-4)}" width="10" height="6" rx="2" fill="#2b303b"/><circle cx="${f1(c[0])}" cy="${f1(c[1]-8)}" r="4" fill="#fff"/>`},
 buzon:(x,y)=>box(x,y,0.45,0.4,17,0,['#efe3b0','#d9c77a','#efe3b0'])+line(P(x+0.1,y+0.4,13),P(x+0.35,y+0.4,13),'stroke-width:2'),
 panel:(x,y)=>line(P(x,y),P(x,y,20),'stroke-width:2')+poly([P(x-0.5,y,20),P(x+0.5,y,20),P(x+0.5,y,40),P(x-0.5,y,40)],'#fff')+sign(x-0.35,y,27,'INFO',7),
 bici:(x,y,o)=>{const c=P(x,y);const f=o.flip?-1:1;return `<g transform="translate(${f1(c[0])},${f1(c[1])}) scale(${f},1)"><circle cx="-9" cy="-5" r="6" fill="none"/><circle cx="9" cy="-5" r="6" fill="none"/><path class="ln" d="M-9,-5 L-2,-14 L7,-14 L9,-5 M-2,-14 L0,-5"/></g>`+person(c[0],c[1]-4,{arm:'aim',flip:o.flip,cap:1})},
 /* --- kit v0.20 (DLC de ordenanzas) --- */
 arbol:(x,y)=>{const c=P(x,y);return line(c,P(x,y,26),'stroke-width:3.5')+`<circle cx="${f1(c[0])}" cy="${f1(c[1]-36)}" r="13" fill="#cfe3c0"/><circle cx="${f1(c[0]-8)}" cy="${f1(c[1]-30)}" r="8" fill="#b9d6a6"/><circle cx="${f1(c[0]+8)}" cy="${f1(c[1]-31)}" r="8" fill="#b9d6a6"/>`},
 barbacoa:(x,y)=>{const c=P(x,y);return `<path class="ln" d="M${f1(c[0]-7)},${f1(c[1])} l4,-10 M${f1(c[0]+7)},${f1(c[1])} l-4,-10"/><path d="M${f1(c[0]-10)},${f1(c[1]-11)} h20 l-3,-5 h-14 z" fill="#161616"/><path class="ln" style="stroke:#c8102e;stroke-width:1.6" d="M${f1(c[0]-5)},${f1(c[1]-17)} q2,-4 0,-7 M${f1(c[0]+3)},${f1(c[1]-17)} q2,-4 0,-7"/><path class="ln" style="stroke:#7d776b" d="M${f1(c[0])},${f1(c[1]-26)} q-4,-6 1,-10 q5,-4 0,-10"/>`},
 fuente:(x,y)=>{const c=P(x,y);return box(x,y,0.35,0.35,22,0,['#d9d3c6','#c9c2b3','#e4dfd3'])+`<path class="ln" style="stroke:#5a8fc0;stroke-width:1.6" d="M${f1(c[0]+2)},${f1(c[1]-22)} q8,-4 10,8"/>`},
 tienda:(x,y)=>{const a=P(x,y),b=P(x+1.4,y),d=P(x,y+1),e=P(x+1.4,y+1),t1=P(x+0.7,y,20),t2=P(x+0.7,y+1,20);
  return poly([a,t1,t2,d],'#e4dfd3')+poly([d,t2,e],'#f0ece2')+poly([t1,b,e,t2],'#efe3b0')},
 monopatin:(x,y,o)=>{const c=P(x,y);return `<path d="M${f1(c[0]-11)},${f1(c[1]-4)} h22 q3,0 3,-3" fill="none" class="ln" style="stroke-width:3"/><circle cx="${f1(c[0]-7)}" cy="${f1(c[1]-1)}" r="2.2" fill="#161616"/><circle cx="${f1(c[0]+7)}" cy="${f1(c[1]-1)}" r="2.2" fill="#161616"/>`+person(c[0],c[1]-6,{flip:o.flip,arm:'up'})},
 moto:(x,y,o)=>{const c=P(x,y),f=o.flip?-1:1;return `<g transform="translate(${f1(c[0])},${f1(c[1])}) scale(${f},1)"><circle cx="-11" cy="-6" r="6" fill="#161616"/><circle cx="11" cy="-6" r="6" fill="#161616"/><path d="M-12,-10 L-4,-16 L8,-16 L12,-8 L-8,-8 z" fill="#c8102e"/><path class="ln" d="M8,-16 l3,-7 h4"/><path class="ln" style="stroke:#7d776b" d="M-17,-8 q-5,-2 -8,-7 M-17,-5 q-7,0 -11,-3"/></g>`},
 globos:(x,y)=>{const c=P(x,y);return ['#c8102e','#efe3b0','#5a8fc0','#1fa84a','#fff'].map((col,i)=>{const gx=c[0]-12+i*6,gy=c[1]-62+(i%2)*8;return line([c[0],c[1]-30],[gx,gy+8],'stroke-width:0.8')+`<ellipse cx="${f1(gx)}" cy="${f1(gy)}" rx="5" ry="6.5" fill="${col}"/>`}).join('')},
 tele:(x,y)=>{const c=P(x,y,28);return line(P(x,y),P(x,y,28),'stroke-width:2')+`<rect x="${f1(c[0]-14)}" y="${f1(c[1]-18)}" width="28" height="18" fill="#161616"/><rect x="${f1(c[0]-12)}" y="${f1(c[1]-16)}" width="24" height="14" fill="#5a8fc0"/><circle cx="${f1(c[0])}" cy="${f1(c[1]-9)}" r="3" fill="#fff"/>`},
 estufa:(x,y)=>{const c=P(x,y);return line(c,P(x,y,34),'stroke-width:2.5')+`<path d="M${f1(c[0]-10)},${f1(c[1]-34)} h20 l-4,-6 h-12 z" fill="#3b3b3b"/><path class="ln" style="stroke:#c8102e;stroke-width:1.6" d="M${f1(c[0]-6)},${f1(c[1]-30)} q6,5 12,0"/><path d="M${f1(c[0]-6)},${f1(c[1])} h12 l-2,-3 h-8 z" fill="#3b3b3b"/>`},
};
const NOANCH=new Set(['pancarta','estallido','humorojo','vallacaida','manta','mesaplegable','macetas','carro','ruido','rotulo','humo','cinta','cartel','valla','latas','cont','camilla','haz','heli','neum','vallaobra','altavoz','mesavolcada','silla','sofa','nevera','pintada','carteles','cubo','latasuelo','bolsita','humillo','vecino','buzon','panel']);
function anchorPts(el,x,y){const c=P(x,y);if(el==='coche'||el==='ambu')return [c,P(x+2.3,y+1)];if(el==='bomberos')return [c,P(x+3,y+1)];if(el==='bus')return [c,P(x+3.8,y+1.1)];if(el==='camion')return [c,P(x+3.7,y+1.1)];if(NOANCH.has(el))return [];return [c]}

/* ---------- lugares ---------- */
function winFront(x0,x1,y,h,lit){let s='';for(let x=x0+0.35;x<x1-0.5;x+=1)for(let z=24;z<h-14;z+=26){const on=lit&&((x*7+z)%3<1.1);s+=poly([P(x,y,z),P(x+0.5,y,z),P(x+0.5,y,z+15),P(x,y,z+15)],on?'#efe3b0':'#fff')}return s}
function winSide(y0,y1,x,h,lit){let s='';for(let y=y0+0.35;y<y1-0.5;y+=1)for(let z=24;z<h-14;z+=26){const on=lit&&((y*5+z)%3<1.1);s+=poly([P(x,y,z),P(x,y+0.5,z),P(x,y+0.5,z+15),P(x,y,z+15)],on?'#efe3b0':'#fff')}return s}
const sign=(x,y,z,t,fs=10)=>{const c=P(x,y,z);return `<text x="${f1(c[0])}" y="${f1(c[1])}" font-size="${fs}" font-weight="800" transform="rotate(26.6 ${f1(c[0])} ${f1(c[1])})">${t}</text>`};
const road=()=>poly([P(-2.5,12),P(16,12),P(16,15.5),P(-2.5,15.5)],'#d9d3c6')+line(P(-2.5,13.75),P(16,13.75),'stroke-dasharray:10 8')+poly([P(-2.5,15.5),P(16,15.5),P(16,16.6),P(-2.5,16.6)],'#ebe6da');
/* ---------- kit de los lugares en obras (v0.13, 01-12-2026) ---------- */
const rect=(x0,y0,x1,y1,fill)=>poly([P(x0,y0),P(x1,y0),P(x1,y1),P(x0,y1)],fill);
const signX=(x,y,z,t,fs=10)=>{const c=P(x,y,z);return `<text x="${f1(c[0])}" y="${f1(c[1])}" font-size="${fs}" font-weight="800" transform="rotate(-26.6 ${f1(c[0])} ${f1(c[1])})">${t}</text>`};
function elipse(cx,cy,r,fill,n=56){const a=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;a.push(P(cx+r*Math.cos(t),cy+r*Math.sin(t)))}return poly(a,fill)}
function anillo(cx,cy,r,st,n=72){const a=[];for(let i=0;i<=n;i++){const t=i/n*Math.PI*2;a.push(P(cx+r*Math.cos(t),cy+r*Math.sin(t)))}return `<path class="ln" style="${st}" d="M${pts(a)}"/>`}
/* paso de cebra: franjas perpendiculares al eje ('x' = la calle corre en x; 'y' = corre en y) */
function cebra(x,y,eje,ancho,n=6){let s='';for(let k=0;k<n;k++){const d=k*ancho/n;s+=eje==='x'?rect(x,y+d,x+1.2,y+d+ancho/n*0.55,'#fff'):rect(x+d,y,x+d+ancho/n*0.55,y+1.2,'#fff')}return s}
/* valla de malla o barrotes entre dos puntos */
function valla(x0,y0,x1,y1,h=18,paso=0.6){const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round(L/paso));let s='';
 for(let i=0;i<=n;i++){const t=i/n;s+=line(P(x0+(x1-x0)*t,y0+(y1-y0)*t),P(x0+(x1-x0)*t,y0+(y1-y0)*t,h))}
 return s+line(P(x0,y0,h),P(x1,y1,h))+line(P(x0,y0,h*0.45),P(x1,y1,h*0.45))}
/* señal vertical: 'stop', 'ceda', 'circ' (prohibición), 'cuad' (información) */
function senal(x,y,t='circ'){const b=P(x,y),c=[b[0],b[1]-46];let s=`<path class="ln" d="M${f1(b[0])},${f1(b[1])} v-40"/>`;
 if(t==='ceda')s+=`<path d="M${c[0]-8},${c[1]-6} h16 l-8,13 z" fill="#fff" style="stroke:#c8102e;stroke-width:2.5"/>`;
 else if(t==='stop')s+=`<path d="M${c[0]-3.5},${c[1]-8} h7 l4.5,4.5 v7 l-4.5,4.5 h-7 l-4.5,-4.5 v-7 z" fill="#c8102e"/>`;
 else if(t==='cuad')s+=`<rect x="${c[0]-7}" y="${c[1]-7}" width="14" height="14" fill="#dfe6ea"/>`;
 else s+=`<circle cx="${c[0]}" cy="${c[1]}" r="7.5" fill="#fff" style="stroke:#c8102e;stroke-width:2.5"/>`;return s}
function semaforo(x,y){const b=P(x,y);return `<path class="ln" style="stroke-width:2" d="M${f1(b[0])},${f1(b[1])} v-52"/><rect x="${f1(b[0]-4)}" y="${f1(b[1]-72)}" width="8" height="20" rx="2" fill="#2b303b"/>`+[0,1,2].map(i=>`<circle cx="${f1(b[0])}" cy="${f1(b[1]-67+i*6)}" r="2" fill="#fff" style="stroke:none"/>`).join('')}
/* puesto de mercadillo: mesa con toldo a rayas */
function puesto(x,y,w=2){let s=box(x,y,w,0.9,10,0,['#fff','#e4dfd3','#f0ece2']);
 [[0,0],[w,0],[0,0.9],[w,0.9]].forEach(([a,b])=>s+=line(P(x+a,y+b,10),P(x+a,y+b,34)));
 s+=poly([P(x-0.1,y-0.1,34),P(x+w+0.1,y-0.1,34),P(x+w+0.1,y+1.0,30),P(x-0.1,y+1.0,30)],'#fff');
 for(let d=0.25;d<w;d+=0.5)s+=poly([P(x+d-0.1,y-0.1,34),P(x+d+0.12,y-0.1,34),P(x+d+0.12,y+1.0,30),P(x+d-0.1,y+1.0,30)],'#e4dfd3');return s}
function furgo(x,y,eje='x'){return eje==='x'?box(x,y,2.8,1.1,20,3,['#fff','#e4dfd3','#fff'])+wheels([[x+0.5,y+1.1],[x+2.3,y+1.1]]):box(x,y,1.1,2.8,20,3,['#fff','#e4dfd3','#fff'])+wheels([[x+1.1,y+0.5],[x+1.1,y+2.3]])}
function cocheY(x,y){return box(x,y,1,2.3,11,3)+box(x+0.1,y+0.55,0.8,1.15,9,14,['#f0ece2','#d9d3c6','#fff'])+wheels([[x+1,y+0.4],[x+1,y+1.9]])}
/* plazas de aparcamiento: n plazas de ancho a, fondo f, en fila a lo largo de x (o de y) */
function plazas(x,y,n,a,f,eje='x'){let s='';for(let i=0;i<=n;i++)s+=eje==='x'?line(P(x+i*a,y),P(x+i*a,y+f),'stroke:#fff;stroke-width:2.5'):line(P(x,y+i*a),P(x+f,y+i*a),'stroke:#fff;stroke-width:2.5');return s}
function fachadaPuertas(x0,x1,y,cada,h=26){let s='';for(let x=x0;x<x1-0.6;x+=cada)s+=poly([P(x,y,0),P(x+0.8,y,0),P(x+0.8,y,h),P(x,y,h)],'#e4dfd3');return s}
function fachadaPuertasX(y0,y1,x,cada,h=26){let s='';for(let y=y0;y<y1-0.6;y+=cada)s+=poly([P(x,y,0),P(x,y+0.8,0),P(x,y+0.8,h),P(x,y,h)],'#e4dfd3');return s}
function toldo(x0,x1,y,z=30){return poly([P(x0,y,z+8),P(x1,y,z+8),P(x1,y+0.7,z),P(x0,y+0.7,z)],'#fff')}
function contenedor(x,y){return box(x,y,0.9,0.7,22,0,['#fff','#d9d3c6','#f0ece2'])}
function arbusto(x,y){const c=P(x,y);return `<ellipse cx="${f1(c[0])}" cy="${f1(c[1]-6)}" rx="12" ry="7" fill="#fff"/>`}
function bolardos(x0,y0,x1,y1,n){let s='';for(let i=0;i<=n;i++){const t=i/n,c=P(x0+(x1-x0)*t,y0+(y1-y0)*t);s+=`<rect x="${f1(c[0]-2)}" y="${f1(c[1]-12)}" width="4" height="12" fill="#fff"/>`}return s}
function via(x0,x1,y){let s=rect(x0,y-0.15,x1,y+1.15,'#e4dfd3');for(let x=x0;x<x1;x+=0.5)s+=line(P(x,y-0.1),P(x,y+1.1),'stroke:#a9a293;stroke-width:3');return s+line(P(x0,y+0.15),P(x1,y+0.15),'stroke-width:2.2')+line(P(x0,y+0.85),P(x1,y+0.85),'stroke-width:2.2')}
function torreta(x,y,h=150){const b=[P(x-0.7,y-0.7),P(x+0.7,y-0.7),P(x+0.7,y+0.7),P(x-0.7,y+0.7)],t=P(x,y,h);let s='';b.forEach(p=>s+=`<path class="ln" d="M${f1(p[0])},${f1(p[1])} L${f1(t[0])},${f1(t[1])}"/>`);
 return s+`<path class="ln" d="M${f1(t[0]-26)},${f1(t[1]+16)} h52 M${f1(t[0]-18)},${f1(t[1]+40)} h36"/>`}
function nave(x,y,w,d,h,dientes=true){let s=box(x,y,w,d,h,0,['#fff','#e4dfd3','#f0ece2']);if(dientes)for(let k=0;k<w;k+=1.6)s+=poly([P(x+k,y,h),P(x+k+1.6,y,h),P(x+k+1.6,y,h+14),P(x+k,y,h)],'#e4dfd3');return s}
function persiana(x,y,w,h=30){let s=poly([P(x,y,0),P(x+w,y,0),P(x+w,y,h),P(x,y,h)],'#e7e2d6');for(let z=4;z<h;z+=4)s+=line(P(x,y,z),P(x+w,y,z),'stroke:#bfb7a5');return s}
function persianaX(x,y,w,h=30){let s=poly([P(x,y,0),P(x,y+w,0),P(x,y+w,h),P(x,y,h)],'#e7e2d6');for(let z=4;z<h;z+=4)s+=line(P(x,y,z),P(x,y+w,z),'stroke:#bfb7a5');return s}
/* ---------- kit de la ciudad (v0.14, 02-12-2026) ---------- */
function noria(x,y,r,zc){let s='';const n=12,pts2=[];for(let i=0;i<=48;i++){const t=i/48*Math.PI*2;pts2.push(P(x+r*Math.cos(t),y,zc+r*16*Math.sin(t)))}
 s+=`<path class="ln" style="stroke-width:2.5" d="M${pts(pts2)}"/>`;const c=P(x,y,zc);
 for(let i=0;i<n;i++){const t=i/n*Math.PI*2,e=P(x+r*Math.cos(t),y,zc+r*16*Math.sin(t));s+=`<path class="ln" d="M${f1(c[0])},${f1(c[1])} L${f1(e[0])},${f1(e[1])}"/><rect x="${f1(e[0]-4)}" y="${f1(e[1]-2)}" width="8" height="8" fill="#fff"/>`}
 const b1=P(x-r*0.6,y),b2=P(x+r*0.6,y);return s+`<path class="ln" style="stroke-width:3" d="M${f1(b1[0])},${f1(b1[1])} L${f1(c[0])},${f1(c[1])} L${f1(b2[0])},${f1(b2[1])}"/>`}
function grua(x,y,h=230){const b=P(x,y),t=P(x,y,h);let s=`<path class="ln" style="stroke-width:3" d="M${f1(b[0])},${f1(b[1])} V${f1(t[1])}"/>`;
 for(let z=12;z<h;z+=14)s+=`<path class="ln" d="M${f1(b[0]-4)},${f1(b[1]-z)} l8,-7"/>`;
 const j1=P(x-3,y,h),j2=P(x+7,y,h);return s+line(j1,j2,'stroke-width:3')+line(P(x+5,y,h),P(x+5,y,h-60))+box(x-3.2,y-0.3,0.8,0.6,10,h-10,['#fff','#e4dfd3','#f0ece2'])}
function piscina(x0,y0,x1,y1,carriles=0){let s=rect(x0-0.3,y0-0.3,x1+0.3,y1+0.3,'#ebe6da')+rect(x0,y0,x1,y1,'#dfe6ea');
 for(let k=1;k<carriles;k++){const y=y0+(y1-y0)*k/carriles;s+=line(P(x0+0.2,y),P(x1-0.2,y),'stroke:#9fb3bd;stroke-dasharray:6 5')}return s}
function arbol2(x,y){return tree(x,y)}
function caseta(x,y,w=2.2,d=1.6,h=28){return box(x,y,w,d,h,0,['#fff','#e4dfd3','#f0ece2'])+poly([P(x-0.1,y-0.1,h+8),P(x+w+0.1,y-0.1,h+8),P(x+w+0.1,y+d+0.1,h),P(x-0.1,y+d+0.1,h)],'#fff')}
function zanja(x0,y0,x1,y1){return rect(x0,y0,x1,y1,'#c9c1ae')+line(P(x0,y0),P(x1,y0),'stroke-width:2')+line(P(x0,y1),P(x1,y1),'stroke-width:2')}
function andamio(x0,x1,y,h){let s='';for(let x=x0;x<=x1;x+=1.2)s+=line(P(x,y+0.5),P(x,y+0.5,h));for(let z=20;z<=h;z+=20)s+=line(P(x0,y+0.5,z),P(x1,y+0.5,z))+poly([P(x0,y,z),P(x1,y,z),P(x1,y+0.5,z),P(x0,y+0.5,z)],'#e4dfd3');return s}
function camion(x,y){return box(x,y,3.6,1.3,30,4,['#fff','#e4dfd3','#f0ece2'])+box(x+3.6,y,1.2,1.3,22,4,['#fff','#e4dfd3','#f0ece2'])+wheels([[x+0.6,y+1.3],[x+2.8,y+1.3],[x+4.2,y+1.3]])}
function contGrande(x,y){return box(x,y,2.4,1.4,20,0,['#e4dfd3','#d9d3c6','#ece7dc'])}
function canasta(x,y){const b=P(x,y);return `<path class="ln" style="stroke-width:2" d="M${f1(b[0])},${f1(b[1])} v-46"/><rect x="${f1(b[0]-8)}" y="${f1(b[1]-60)}" width="16" height="12" fill="#fff"/>`}
const LUGARES={
 /* ===== v0.13 (01-12-2026): diez lugares nuevos, en obras (sin casos todavía). Topología propia cada uno (requisito 11).
    Convención de huecos: 'calzada' = coche a lo largo de x (car); 'calzada_y' y 'aparcamiento' = coche a lo largo de y (cocheY);
    'portal_x' = puerta en fachada que mira a +x. Los edificios solo van en los bordes del fondo, para que nadie quede detrás. ===== */
 bares:{obras:true,fondo:'fondos/bares.jpg',color:true,barrio:'casco',nombre:'Calle de bares',noche:true,turno:'madrugada',horas:['02:40','02:50','03:00'],
  huecos:{portal_local:[[1.4,0.5],[3.8,0.5],[6.2,0.5],[8.6,0.5],[11.4,-1.5],[14,-1.5]],plaza:[[3.2,3.4],[6.8,3.6],[1.6,6.2],[9.4,7.8],[11.8,4.6],[10.4,2.6]],
   plazoleta:[[2.4,10.6],[5.8,11.8],[3.6,13.8],[7.6,13.4]],terraza:[[11.6,0.8]],calzada_y:[[14.3,6.2],[14.3,11.6]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   for(let x=-2;x<13.4;x+=0.8)s+=line(P(x,0),P(x,16.6),'stroke:#e4dfd3');
   s+=rect(0.6,9.2,8.6,15.4,'#f3efe6');for(let k=0;k<7;k++)s+=line(P(0.6+k*1.15,9.2),P(0.6+k*1.15,15.4),'stroke:#e4dfd3');
   s+=rect(13.4,3,16,16.6,'#d9d3c6')+line(P(13.4,3),P(13.4,16.6),'stroke:#bfb7a5;stroke-width:2');
   const a=P(14.7,10.5);s+=`<path d="M${f1(a[0])},${f1(a[1])} l-10,-5 l2,6 z" fill="#fff"/>`;
   return s},
  edificios(){let s=box(-2.6,0,2.6,9,108,0,['#fff','#ece7dc','#fff'])+winSide(0,9,0,108,false);
   s+=box(0,-3,9.6,3,100)+winFront(0,9.6,0,100,false)+fachadaPuertas(1.0,9.6,0,2.4,26);
   [[0.8,2.2],[3.2,4.6],[5.6,7.0],[8.0,9.4]].forEach(([a,b])=>s+=toldo(a,b,0,30));
   s+=winSide(-2,0,9.6,100,false)+box(9.6,-5,6.4,3,96)+winFront(9.6,16,-2,96,false);
   s+=poly([P(11,-2,0),P(11.8,-2,0),P(11.8,-2,26),P(11,-2,26)],'#e4dfd3')+poly([P(13.6,-2,0),P(14.4,-2,0),P(14.4,-2,26),P(13.6,-2,26)],'#e4dfd3')+toldo(10.4,15,-2,30);
   s+=sign(1.0,0,44,'BAR',9)+sign(5.8,0,44,'PUB',9)+sign(11.2,-2,42,'CERVECERÍA',8);
   return s},
  mobiliario(){const L=[];
   L.push({z:4.6+12.4,s:elipse(4.6,12.4,0.9,'#e4dfd3')+box(4.4,12.2,0.4,0.4,14,0,['#fff','#e4dfd3','#fff'])});
   [[1.4,13.6],[7.6,10.6]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[1.2,9.8],[8.0,14.8],[2.0,15.0]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[10.6,0.2],[12.0,1.4],[12.8,0.0]].forEach(([x,y])=>L.push({z:x+y,s:mesa(x,y)}));
   [[0.4,4.4],[9.8,0.4],[12.9,8.4],[12.9,14.2]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:13.3+3+0.1,s:bolardos(13.3,3.4,13.3,16.4,12)});
   L.push({z:7.6+2.0,s:contenedor(7.0,1.4)+contenedor(8.0,1.4)});
   return L},
  fig:[[3.6,3.0],[7.6,4.2],[2.6,7.4],[10.6,6.4],[4.4,10.8],[11.4,2.2]],bombin:[[12.4,9.8],[0.8,8.0],[6.0,15.6]],gato:[4.4,-1.6,100]},

 mercadillo:{obras:true,fondo:'fondos/mercadillo.jpg',color:true,barrio:'ribera',nombre:'Mercadillo en la calle comercial',noche:false,turno:'mañana',manana:true,horas:['10:20','10:30','10:40'],
  huecos:{puesto:[[2.4,5.0],[5.0,5.2],[7.4,5.0],[9.6,5.2],[12.0,5.0],[14.2,5.2],[3.0,10.4],[6.8,10.6],[10.6,10.2]],plaza:[[8.2,6.8],[12.6,6.8],[9.6,13.6],[14.6,13.4],[3.6,14.8]],
   portal_local:[[2.0,0.5],[5.6,0.5],[9.2,0.5],[12.8,0.5]],calzada_y:[[-1.9,5.6],[-1.9,11.8]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#f3efe6');
   s+=rect(-2.5,0,0.4,16.6,'#d9d3c6')+line(P(0.4,0),P(0.4,16.6),'stroke:#bfb7a5;stroke-width:2');
   s+=rect(0.4,0,16,2.6,'#ebe6da');
   for(let x=1;x<16;x+=1.2)s+=line(P(x,2.6),P(x,16.6),'stroke:#ebe6da');
   s+=elipse(12.2,13.6,1.4,'#e4dfd3')+elipse(12.2,13.6,0.9,'#dfe6ea');
   return s},
  edificios(){let s=box(-4.6,0,2.1,11,104,0,['#fff','#ece7dc','#fff'])+winSide(0,11,-2.5,104,false)+persianaX(-2.5,3,2,30)+persianaX(-2.5,8,2,30);
   s+=box(0.4,-3,15.6,3,96)+winFront(0.4,16,0,96,false);
   [1.4,5.0,8.6,12.2].forEach(x=>s+=poly([P(x,0,0),P(x+1.4,0,0),P(x+1.4,0,30),P(x,0,30)],'#dfe6ea')+toldo(x-0.2,x+1.6,0,32));
   return s},
  mobiliario(){const L=[];
   [1.4,3.7,6.0,8.3,10.6,12.9].forEach(x=>L.push({z:x+3.4+1.2,s:puesto(x,3.4)}));
   [1.4,3.7,6.0,8.3,10.6,12.9].forEach(x=>L.push({z:x+8.0+1.2,s:puesto(x,8.0)}));
   [1.4,3.7,6.0].forEach(x=>L.push({z:x+11.8+1.2,s:puesto(x,11.8)}));
   L.push({z:12.2+13.6,s:box(12.0,13.4,0.4,0.4,18,0,['#fff','#e4dfd3','#fff'])});
   [[10.2,15.8],[14.8,11.4]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[9.0,12.6],[15.2,15.4],[8.6,16.0]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[0.8,2.8],[8.0,2.8],[15.4,2.8],[0.8,13.0]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:-0.2+15.2,s:contenedor(-0.6,14.8)});
   L.push({z:-2.2+2.0+2.8,s:furgo(-2.2,2.0,'y')});L.push({z:-2.2+8.6+2.8,s:furgo(-2.2,8.6,'y')});
   return L},
  fig:[[3.4,6.4],[8.6,6.6],[13.4,6.4],[4.6,10.2],[9.6,13.6],[14.0,15.2]],bombin:[[15.0,4.8],[2.8,15.2],[11.2,11.2]],gato:[6.2,-1.6,96]},

 patio:{obras:true,fondo:'fondos/patio.jpg',color:true,barrio:'casco',nombre:'Patio de manzana',noche:false,turno:'tarde',horas:['17:10','17:20','17:30'],
  huecos:{portal_local:[[1.6,0.5],[4.2,0.5],[7.6,0.5],[10.4,0.5]],portal_x:[[0.5,4.6],[0.5,8.8]],patio:[[3.0,5.2],[6.4,4.6],[8.8,7.8],[3.6,9.8],[6.8,10.8],[10.2,4.6]],
   calzada_y:[[13.6,3.6],[13.6,9.0],[13.6,13.4]],plaza:[[4.2,14.4],[9.0,14.6],[12.0,1.2]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(0,0,12.2,2.2,'#e4dfd3');
   s+=rect(0,2.2,12.2,12.6,'#f3efe6');
   s+=rect(1.2,6.4,5.4,8.6,'#eef0e6')+rect(7.6,9.2,11.0,11.8,'#eef0e6');
   s+=rect(12.6,-2,16,16.6,'#d9d3c6')+line(P(12.6,-2),P(12.6,16.6),'stroke:#bfb7a5;stroke-width:2');
   return s},
  edificios(){let s=box(-2.6,0,2.6,12.6,120,0,['#fff','#ece7dc','#fff'])+winSide(0,12.6,0,120,false);
   s+=poly([P(0,4.2,0),P(0,5.0,0),P(0,5.0,26),P(0,4.2,26)],'#e4dfd3')+poly([P(0,8.4,0),P(0,9.2,0),P(0,9.2,26),P(0,8.4,26)],'#e4dfd3');
   s+=box(0.2,4.0,0.6,1.2,4,0,['#fff','#e4dfd3','#fff'])+box(0.2,8.2,0.6,1.2,4,0,['#fff','#e4dfd3','#fff']);
   s+=box(0,-3,12.2,3,112)+winFront(0,12.2,0,112,false);
   s+=poly([P(1.2,0,0),P(2.0,0,0),P(2.0,0,26),P(1.2,0,26)],'#e4dfd3')+poly([P(3.8,0,0),P(4.6,0,0),P(4.6,0,26),P(3.8,0,26)],'#e4dfd3');
   s+=poly([P(6.8,0,0),P(8.6,0,0),P(8.6,0,28),P(6.8,0,28)],'#dfe6ea')+poly([P(9.6,0,0),P(11.4,0,0),P(11.4,0,28),P(9.6,0,28)],'#dfe6ea');
   s+=sign(6.9,0,38,'HOSTAL',9)+sign(9.6,0,38,'COMPRO ORO',8);
   return s},
  mobiliario(){const L=[];
   L.push({z:2.2+0.3,s:valla(0,2.2,5.2,2.2,14)});L.push({z:2.2+8+0.3,s:valla(6.8,2.2,12.2,2.2,14)});
   L.push({z:12.2+2.2+0.3,s:valla(12.2,2.2,12.2,12.6,14)});
   L.push({z:12.6+6+0.3,s:valla(0,12.6,5.4,12.6,14)});L.push({z:12.6+9+0.3,s:valla(7.0,12.6,12.2,12.6,14)});
   [[2.4,7.4],[9.2,10.4]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[1.8,6.8],[4.8,8.2],[8.0,9.6],[10.6,11.4]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   L.push({z:5.2+4.0,s:columpio(4.6,3.4)});
   [[0.6,3.0],[12.0,6.0],[11.8,13.2]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:11.4+1.6,s:contenedor(11.0,1.1)});
   return L},
  fig:[[3.4,4.6],[7.6,6.4],[5.4,10.4],[2.6,1.2],[9.0,1.4],[8.0,14.2]],bombin:[[11.4,8.4],[1.6,11.4],[12.0,15.0]],gato:[5.0,-1.6,112]},

 cortes:{obras:true,fondo:'fondos/cortes.jpg',color:true,barrio:'barrio_nuevo',nombre:'Explanada de las Cortes',noche:false,turno:'tarde',pal:'piedra',horas:['18:30','18:40','18:50'],
  huecos:{explanada:[[4.0,4.4],[7.0,4.6],[10.0,4.4],[3.6,7.8],[6.6,8.0],[9.6,7.8],[5.0,11.0],[8.4,11.2],[11.0,10.4]],parque:[[-0.4,6.6],[0.2,10.2]],
   portal_local:[[6.8,2.9]],calzada_y:[[14.0,3.2],[14.0,11.2]],parada:[[12.0,13.6]],plaza:[[4.0,14.6],[8.6,15.0]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-0.6,-1.2,13.2,2.4,'#eef0e6')+line(P(-0.6,2.4),P(13.2,2.4),'stroke:#bfb7a5;stroke-width:2');
   s+=rect(6.2,-1.2,7.8,2.4,'#e4dfd3');
   for(let x=-0.6;x<12.8;x+=1.2)s+=line(P(x,2.6),P(x,12.6),'stroke:#e4dfd3');
   for(let y=3.6;y<12.6;y+=1.2)s+=line(P(-0.6,y),P(12.8,y),'stroke:#e4dfd3');
   s+=rect(-2.5,4,1.6,12.6,'#eef0e6');
   s+=rect(12.8,-2,16,16.6,'#d9d3c6')+line(P(14.4,-2),P(14.4,16.6),'stroke-dasharray:10 8');
   s+=cebra(12.8,7.4,'y',3.2);
   return s},
  edificios(){let s=box(0,-5.6,12.6,4.2,92,0,['#fff','#e7e2d6','#fff']);
   for(let x=0.6;x<12;x+=1.4)s+=poly([P(x,-1.4,46),P(x+0.5,-1.4,46),P(x+0.5,-1.4,62),P(x,-1.4,62)],'#e4dfd3');
   [[-0.6,-6.2],[11.6,-6.2],[-0.6,-2.2],[11.6,-2.2],[5.6,-2.2]].forEach(([x,y],i)=>s+=box(x,y,i===4?1.8:1.6,i===4?1.2:1.6,i===4?118:110,0,['#fff','#e7e2d6','#fff']));
   for(let x=0;x<12.6;x+=0.6)s+=poly([P(x,-1.4,92),P(x+0.3,-1.4,92),P(x+0.3,-1.4,98),P(x,-1.4,98)],'#fff');
   s+=poly([P(6.2,-1.0,0),P(7.4,-1.0,0),P(7.4,-1.0,34),P(6.8,-1.0,42),P(6.2,-1.0,34)],'#d9d3c6');
   s+=sign(4.4,-1.4,74,'CORTES DE ARAGÓN',11);
   return s},
  mobiliario(){const L=[];
   [[-1.6,5.0],[-0.4,8.4],[-1.8,11.6],[1.6,14.2],[6.2,15.4],[10.4,14.6]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[2.0,13.6],[8.0,13.8]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[2.4,3.0],[11.0,3.0],[12.4,7.0],[12.4,12.0]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:12.4+12.8+0.6,s:marquesina(11.6,12.8,2.2)});
   L.push({z:12.6+6.6,s:semaforo(12.6,7.0)});
   return L},
  fig:[[3.0,5.6],[8.4,6.0],[11.0,8.6],[4.6,9.6],[7.4,12.0],[0.6,12.4]],bombin:[[12.2,10.2],[1.2,3.2],[9.6,15.6]],gato:[3.0,-2.4,92]},

 discoteca:{obras:true,fondo:'fondos/discoteca.jpg',color:true,barrio:'casco',nombre:'Interior de una discoteca',noche:true,turno:'madrugada',horas:['03:30','03:40','03:50'],
  huecos:{barra:[[2.4,2.6],[4.8,2.6],[7.2,2.6]],pista:[[5.4,5.6],[8.4,5.6],[6.8,7.6],[5.2,8.8],[9.4,8.6]],reservado:[[1.9,6.4],[1.9,9.8]],aseos:[[0.9,2.8]],
   salida:[[1.0,12.6]],entrada:[[14.2,12.8]],dj:[[12.6,3.6]],plaza:[[11.6,7.6],[12.4,10.4],[7.4,12.0]]},
  suelo(){let s=rect(0,0,16,14,'#e7e2d6');
   for(let x=4.4;x<10.4;x+=1)for(let y=4.4;y<9.4;y+=1)if(((x-4.4)+(y-4.4))%2<1)s+=rect(x,y,x+1,y+1,'#d9d3c6');
   s+=line(P(4.4,4.4),P(10.4,4.4),'stroke-width:2')+line(P(10.4,4.4),P(10.4,9.4),'stroke-width:2')+line(P(10.4,9.4),P(4.4,9.4),'stroke-width:2')+line(P(4.4,9.4),P(4.4,4.4),'stroke-width:2');
   s+=rect(15.2,11.6,16,14,'#d9d3c6');
   s+=poly([P(0,14),P(16,14),P(16,14,-8),P(0,14,-8)],'#d9d3c6')+poly([P(16,0),P(16,14),P(16,14,-8),P(16,0,-8)],'#e4dfd3');
   return s},
  edificios(){let s=box(-0.4,-0.4,16.4,0.4,84,0,['#fff','#e4dfd3','#f0ece2'])+box(-0.4,0,0.4,14,84,0,['#fff','#ece7dc','#f0ece2']);
   for(let z=30;z<70;z+=14)s+=line(P(1.2,0,z),P(8.8,0,z),'stroke-width:2');
   for(let x=1.6;x<8.6;x+=0.7)s+=`<rect x="${f1(P(x,0,52)[0]-2)}" y="${f1(P(x,0,52)[1]-8)}" width="4" height="8" fill="#fff"/>`;
   s+=poly([P(0,1.6,0),P(0,2.4,0),P(0,2.4,36),P(0,1.6,36)],'#e4dfd3')+poly([P(0,2.8,0),P(0,3.6,0),P(0,3.6,36),P(0,2.8,36)],'#e4dfd3');
   s+=poly([P(0,12.0,0),P(0,13.2,0),P(0,13.2,38),P(0,12.0,38)],'#eef0e6');
   s+=signX(0,1.7,44,'ASEOS',8)+signX(0,12.1,46,'SALIDA',8);
   s+=poly([P(10.6,0,40),P(15.6,0,40),P(15.6,0,74),P(10.6,0,74)],'#2b303b');
   return s},
  mobiliario(){const L=[];
   L.push({z:1.2+1.9,s:box(1.2,1.0,7.6,0.9,16,0,['#fff','#e4dfd3','#f0ece2'])+box(1.1,0.9,7.8,1.1,1.5,16,['#e4dfd3','#d9d3c6','#fff'])});
   [2.0,3.4,4.8,6.2,7.6].forEach(x=>L.push({z:x+2.6,s:box(x,2.3,0.35,0.35,1.2,10)+line(P(x+0.17,2.47),P(x+0.17,2.47,10))}));
   L.push({z:11+2.8,s:box(11,0.6,3.6,2.2,10,0,['#e4dfd3','#d9d3c6','#f0ece2'])+box(11.6,1.0,2.4,0.8,10,10,['#2b303b','#1b1d24','#3b3b3b'])});
   [[0.1,5.0],[0.1,8.4]].forEach(([x,y])=>L.push({z:x+y+2,s:box(x,y,1.1,2.0,8,0,['#fff','#e4dfd3','#f0ece2'])+box(x,y,0.35,2.0,12,8,['#fff','#e4dfd3','#f0ece2'])+box(x+1.5,y+0.6,0.7,0.8,1.5,10)}));
   L.push({z:13+11.8,s:box(13,11,2.6,0.8,16,0,['#fff','#e4dfd3','#f0ece2'])});
   [[3.6,4.0],[11.0,9.6]].forEach(([x,y])=>L.push({z:x+y+0.4,s:box(x,y,0.4,0.4,84,0,['#fff','#e4dfd3','#f0ece2'])}));
   return L},
  fig:[[3.2,3.4],[6.0,6.4],[8.8,7.2],[7.0,9.0],[12.4,8.6],[9.6,12.4]],bombin:[[13.6,6.0],[2.8,11.4],[6.4,12.8]],gato:[14.6,0.6,10]},

 rotonda:{obras:true,fondo:'fondos/rotonda.jpg',color:true,barrio:'ensanche',nombre:'Gran rotonda',noche:false,turno:'mañana',manana:true,horas:['08:40','08:50','09:00'],
  huecos:{rotonda:[[9.8,6.6],[6.6,9.6],[3.4,6.8],[6.2,3.6],[9.0,4.0],[4.0,9.0]],calzada:[[-2.4,7.3],[-2.4,5.6],[14.0,5.6],[14.0,7.3]],calzada_y:[[5.7,14.4],[7.3,14.4]],
   cruce:[[0.6,6.4],[13.6,7.6],[7.2,14.0]],gasolinera:[[11.4,2.2],[13.4,2.2]],parada:[[1.6,10.6]],aparcamiento:[[10.55,10.0],[12.75,10.0],[14.95,10.0]],plaza:[[2.6,13.8],[12.6,15.2],[2.4,2.4]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,5.4,16,8.6,'#d9d3c6')+rect(5.4,-2,8.6,16.6,'#d9d3c6');
   s+=elipse(7,7,5.2,'#d9d3c6')+anillo(7,7,5.2,'stroke:#bfb7a5;stroke-width:2')+anillo(7,7,3.75,'stroke-dasharray:10 8');
   s+=elipse(7,7,2.3,'#eef0e6')+anillo(7,7,2.3,'stroke-width:2');
   [[-2.5,1.8],[12.2,16]].forEach(([a,b])=>s+=line(P(a,7),P(b,7),'stroke-dasharray:10 8'));
   [[-2,1.8],[12.2,16.6]].forEach(([a,b])=>s+=line(P(7,a),P(7,b),'stroke-dasharray:10 8'));
   s+=cebra(0,5.4,'x',3.2)+cebra(13,5.4,'x',3.2)+cebra(5.4,13.4,'y',3.2)+cebra(5.4,-0.2,'y',3.2);
   s+=rect(-2.5,8.6,1.8,9.4,'#e3eadf')+rect(12.2,8.6,16,9.4,'#e3eadf');
   s+=rect(9.6,1.0,15.2,4.2,'#e4dfd3');
   s+=rect(9.2,9.8,16,12.6,'#e4dfd3')+plazas(9.4,9.9,6,1.1,2.4,'x');
   return s},
  edificios(){let s=box(-2.6,-3.4,7.6,2.6,96)+winFront(-2.6,5,-0.8,96,false);
   s+=box(10,-3,5.2,1.8,40,0,['#fff','#e4dfd3','#f0ece2'])+poly([P(11.4,-1.2,0),P(12.6,-1.2,0),P(12.6,-1.2,28),P(11.4,-1.2,28)],'#dfe6ea')+sign(10.4,-1.2,34,'GASOLINERA',8);
   return s},
  mobiliario(){const L=[];
   L.push({z:7+7,s:box(6.6,6.6,0.8,0.8,26,0,['#e4dfd3','#d9d3c6','#ece7dc'])});
   [[10.6,1.4],[14.2,1.4],[10.6,3.6],[14.2,3.6]].forEach(([x,y])=>L.push({z:x+y,s:line(P(x,y),P(x,y,44),'stroke-width:3')}));
   L.push({z:14.4+3.8,s:poly([P(10.2,1.0,44),P(14.6,1.0,44),P(14.6,4.0,44),P(10.2,4.0,44)],'#fff')});
   [[11.6,2.4],[13.2,2.4]].forEach(([x,y])=>L.push({z:x+y,s:box(x,y,0.5,0.4,16,0,['#fff','#e4dfd3','#f0ece2'])}));
   L.push({z:1.6+10.2,s:marquesina(0.4,10.2,2.4)});
   [[1.4,8.9],[12.6,5.1],[5.1,1.4],[8.9,12.6]].forEach(([x,y])=>L.push({z:x+y,s:senal(x,y,'ceda')}));
   L.push({z:12.4+9.6,s:senal(15.6,9.6,'circ')});L.push({z:4.6+14.6,s:senal(4.9,14.6,'cuad')});
   [[0.6,5.0],[13.6,9.0],[4.9,13.4],[9.0,0.4]].forEach(([x,y])=>L.push({z:x+y,s:semaforo(x,y)}));
   [[-1.6,11.6],[3.4,15.0],[-0.4,14.6]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[-2.0,4.6],[4.6,4.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [9.45,13.85].forEach(x=>L.push({z:x+10+2.4,s:cocheY(x,10.0)}));
   return L},
  fig:[[2.4,3.4],[-1.0,9.8],[3.0,12.0],[15.0,8.8],[12.0,13.6],[9.6,0.4]],bombin:[[4.0,15.8],[15.4,12.8],[-1.8,3.0]],gato:[1.0,-2.2,96]},

 subestacion:{obras:true,fondo:'fondos/subestacion.jpg',color:true,barrio:'extrarradio',nombre:'Subestación y paso a nivel',noche:true,turno:'noche',horas:['23:20','23:30','23:40'],
  huecos:{vias:[[1.6,5.4],[6.0,7.0],[14.0,5.4]],valla:[[3.0,4.1],[7.0,4.2]],paso:[[11.0,4.4],[11.4,7.8]],calzada_y:[[10.3,9.8],[11.6,13.0],[10.3,0.0]],
   descampado:[[1.6,11.0],[5.0,12.6],[3.0,15.0],[7.6,14.8]],anden:[[14.2,3.4]],plaza:[[14.0,12.2]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,-2,8,3.6,'#e4dfd3');for(let i=0;i<40;i++){const c=P(-2+((i*37)%95)/10,-1.6+((i*53)%50)/10);s+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1" fill="#bfb7a5" style="stroke:none"/>`}
   s+=rect(-2.5,4.8,16,8.4,'#e4dfd3');
   s+=rect(10,-2,12.6,16.6,'#d9d3c6');
   s+=via(-2.5,16,5.1)+via(-2.5,16,6.9);
   s+=rect(-2.5,9,9.6,16.6,'#e7e2d6');
   for(let i=0;i<24;i++){const c=P(-2+((i*41)%110)/10,9.4+((i*29)%70)/10);s+=`<path class="ln" style="stroke:#a9ad98" d="M${f1(c[0])},${f1(c[1])} l2,-4 l2,4"/>`}
   s+=rect(13,2.8,16,4.6,'#f3efe6');
   return s},
  edificios(){let s=box(-2.6,-3.6,3.4,2.0,46,0,['#fff','#e4dfd3','#f0ece2'])+poly([P(-1.6,-1.6,0),P(-0.8,-1.6,0),P(-0.8,-1.6,26),P(-1.6,-1.6,26)],'#e4dfd3');
   s+=torreta(2.4,-1.0,160)+torreta(6.6,-1.0,150);
   return s},
  mobiliario(){const L=[];
   [[1.2,0.6],[3.6,0.6],[1.2,2.2],[3.6,2.2]].forEach(([x,y])=>L.push({z:x+y+1,s:box(x,y,1.4,1.0,26,0,['#fff','#d9d3c6','#e4dfd3'])+[0.3,0.7,1.1].map(d=>line(P(x+d,y,26),P(x+d,y,36))).join('')}));
   L.push({z:6+1,s:box(5.6,0.2,1.2,2.6,14,0,['#fff','#e4dfd3','#f0ece2'])});
   L.push({z:3.6+3+0.3,s:valla(-2.5,3.6,8,3.6,24,0.5)});L.push({z:8+1.6,s:valla(8,-2,8,3.6,24,0.5)});
   L.push({z:4.6+4+0.2,s:valla(-2.5,4.6,9.6,4.6,12,0.8)});L.push({z:4.6+14+0.2,s:valla(13,4.6,16,4.6,12,0.8)});
   L.push({z:8.6+4+0.2,s:valla(-2.5,8.6,9.6,8.6,12,0.8)});L.push({z:8.6+14+0.2,s:valla(13,8.6,16,8.6,12,0.8)});
   L.push({z:9.6+4.4,s:line(P(9.6,4.4),P(9.6,4.4,18),'stroke-width:3')+line(P(9.6,4.4,16),P(12.4,4.4,16),'stroke:#c8102e;stroke-width:3;stroke-dasharray:8 6')+semaforo(9.4,4.2)});
   L.push({z:13+8.8,s:line(P(13,8.8),P(13,8.8,18),'stroke-width:3')+line(P(13,8.8,16),P(10.2,8.8,16),'stroke:#c8102e;stroke-width:3;stroke-dasharray:8 6')+semaforo(13.2,9.0)});
   L.push({z:14.6+3.6+0.6,s:marquesina(13.6,3.6,2.2)});
   [[1.2,10.6],[6.2,13.6],[2.4,15.6],[8.6,11.0]].forEach(([x,y])=>L.push({z:x+y,s:arbusto(x,y)}));
   [[13.4,12.6],[15.2,15.2]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[9.6,10.4],[13.0,1.8],[9.6,15.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   return L},
  fig:[[13.6,3.8],[14.6,11.0],[3.4,11.8],[6.6,15.6],[9.4,12.6],[15.2,6.4]],bombin:[[0.4,14.0],[13.4,15.6],[9.2,2.0]],gato:[-1.4,-2.6,46]},

 colegio:{obras:true,fondo:'fondos/colegio.jpg',color:true,barrio:'ensanche',nombre:'Salida del colegio',noche:false,turno:'mediodía',horas:['13:50','14:00','14:10'],
  huecos:{puerta_colegio:[[6.6,4.2]],plaza:[[2.4,4.4],[10.6,4.4],[13.6,4.4],[3.0,9.2],[11.4,9.2]],calzada:[[0.2,5.5],[4.0,7.1],[9.6,5.5],[12.6,7.1],[-2.2,7.1]],
   parque:[[1.0,12.0],[4.4,13.6],[2.0,15.0]],patio:[[3.0,1.6],[10.6,1.8]],terraza:[[11.2,12.4]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,0,16,3.6,'#e7e2d6')+rect(1,0.6,5.6,3.0,'#e4dfd3')+line(P(3.3,0.6),P(3.3,3.0),'stroke:#fff;stroke-width:2');
   s+=rect(-2.5,5.2,16,8.6,'#d9d3c6')+line(P(-2.5,6.9),P(16,6.9),'stroke-dasharray:10 8');
   for(let x=-2;x<16;x+=0.8)s+=line(P(x,5.25),P(x+0.4,5.6),'stroke:#efe3b0;stroke-width:3');
   s+=rect(5.8,5.2,7.6,8.6,'#e4dfd3')+cebra(6.1,5.2,'x',3.4,6);
   s+=rect(-2.5,10,7.4,16.6,'#eef0e6')+rect(8.2,10,16,16.6,'#f3efe6');
   const t=P(2,6.2);s+=`<text x="${f1(t[0])}" y="${f1(t[1])}" font-size="11" font-weight="800" fill="#fff" transform="rotate(26.6 ${f1(t[0])} ${f1(t[1])})">COLEGIO</text>`;
   return s},
  edificios(){let s=box(0,-4,14,4,92,0,['#fff','#ece7dc','#fff'])+winFront(0,14,0,92,false);
   s+=poly([P(6,0,0),P(7.6,0,0),P(7.6,0,30),P(6,0,30)],'#dfe6ea')+toldo(5.6,8,0,34);
   s+=sign(4.8,0,62,'COLEGIO PÚBLICO',11);
   return s},
  mobiliario(){const L=[];
   L.push({z:3.6+2+0.3,s:valla(-2.5,3.6,5.6,3.6,20,0.4)});L.push({z:3.6+12+0.3,s:valla(8,3.6,16,3.6,20,0.4)});
   [[5.4,3.6],[8.2,3.6]].forEach(([x,y])=>L.push({z:x+y+0.4,s:box(x-0.2,y-0.2,0.4,0.4,24)}));
   L.push({z:4.6+4.8,s:senal(4.8,4.8,'cuad')});L.push({z:10.2+4.8,s:senal(10.2,4.8,'circ')});
   L.push({z:2+12.4,s:columpio(1.4,12.0)});
   L.push({z:5.4+13.6,s:box(4.6,13.2,0.6,0.6,26)+poly([P(5.2,13.2,26),P(6.8,13.2,2),P(6.8,13.8,2),P(5.2,13.8,26)],'#fff')});
   [[3.2,15.4],[6.4,11.6]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[-1.6,11.0],[6.8,15.6],[-0.4,15.8],[14.6,11.6],[15.0,15.4]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   L.push({z:11.6+12.6,s:box(10.6,11.6,1.6,1.2,28,0,['#fff','#e4dfd3','#f0ece2'])+toldo(10.5,12.3,12.8,24)});
   [[-2.0,4.8],[13.2,4.8],[0.6,9.6],[8.6,9.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   return L},
  fig:[[3.0,4.4],[11.0,4.6],[2.6,9.4],[10.4,9.4],[3.2,13.0],[13.0,14.0]],bombin:[[15.4,9.2],[-1.6,9.4],[9.6,15.6]],gato:[10.4,-2.6,92]},

 aparcamiento:{obras:true,fondo:'fondos/aparcamiento.jpg',color:true,barrio:'extrarradio',nombre:'Aparcamiento del centro comercial',noche:false,turno:'tarde',horas:['19:10','19:20','19:30'],
  huecos:{aparcamiento:[[1.3,3.7],[4.9,3.7],[6.1,3.7],[10.9,3.7],[13.3,3.7],[1.3,8.5],[6.1,8.5],[12.1,8.5],[1.3,10.9],[7.3,10.9],[10.9,10.9]],
   calzada:[[0.4,6.3],[9.0,6.3],[3.6,13.5],[11.0,13.5],[2.0,2.1]],portal_local:[[7.6,0.5],[8.8,0.5]],carga:[[0.5,1.0]],plaza:[[12.4,1.0],[3.4,1.0],[14.6,12.8]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#d9d3c6');
   s+=rect(-2.5,0,16,2,'#ebe6da');
   const bloque=(y,n0,n1)=>{let t='';t+=plazas(n0,y,Math.round((n1-n0)/1.2),1.2,2.4,'x');return t};
   s+=bloque(3.6,0.0,15.6)+bloque(8.4,0.0,14.4)+bloque(10.8,0.0,14.4)+bloque(15.6,0.0,15.6);
   s+=line(P(0,10.8),P(14.4,10.8),'stroke:#fff;stroke-width:2.5');
   [4.8,6.0,8.4].forEach(x=>s+=rect(x+0.08,3.65,x+1.12,5.95,'#dfe6ea'));
   s+=cebra(7.2,2.0,'y',1.2,3)+rect(7.2,3.6,8.4,6.0,'#ebe6da')+cebra(7.2,6.0,'y',1.2,3);
   s+=rect(14.4,8.4,16,13.2,'#ebe6da');
   for(let y=4;y<16;y+=3)s+=`<path d="M${pts([P(0.4,y+2.6),P(0.9,y+2.4),P(0.9,y+2.8)])}Z" fill="#fff"/>`;
   return s},
  edificios(){let s=box(0,-5,16,5,80,0,['#fff','#e7e2d6','#fff']);
   s+=poly([P(6.2,0,0),P(10.2,0,0),P(10.2,0,40),P(6.2,0,40)],'#dfe6ea')+poly([P(5.8,0,46),P(10.6,0,46),P(10.6,1.4,40),P(5.8,1.4,40)],'#fff');
   s+=sign(1.2,0,62,'CENTRO COMERCIAL',14);
   s+=box(-2.6,0,2.6,6,60,0,['#fff','#ece7dc','#fff'])+persianaX(0,0.8,1.8,34)+persianaX(0,3.4,1.8,34);
   return s},
  mobiliario(){const L=[];
   L.push({z:15.2+10.6,s:box(14.6,8.8,1.2,3.6,24,0,['#fff','#e4dfd3','#f0ece2'])});
   [[0.4,8.4],[14.4,13.2],[0.4,15.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[3.2,1.0],[12.8,1.0]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[2.5,3.7],[14.5,3.7],[9.7,8.5],[3.7,10.9],[12.1,10.9]].forEach(([x,y])=>L.push({z:x+y+2.4,s:cocheY(x,y)}));
   L.push({z:-1.2+1.4+2.8,s:furgo(-1.2,1.4,'y')});
   return L},
  fig:[[8.4,1.2],[4.6,6.8],[11.6,6.8],[8.4,7.4],[6.0,13.8],[13.0,14.2]],bombin:[[15.2,14.4],[0.6,7.0],[11.2,1.2]],gato:[4.0,-3.0,80]},

 poligono:{obras:true,fondo:'fondos/poligono.jpg',color:true,barrio:'extrarradio',nombre:'Polígono industrial',noche:true,turno:'noche',horas:['01:10','01:20','01:30'],
  huecos:{calzada:[[0.0,1.85],[6.0,1.85],[11.0,1.85],[2.0,3.35],[8.4,3.35],[13.0,4.85],[3.4,4.85],[-2.0,6.35],[9.0,6.35]],portal_local:[[2.4,0.4],[6.0,0.4],[10.4,0.4],[13.6,0.4]],
   solar:[[1.4,11.0],[4.0,14.2],[6.8,10.8],[1.6,15.0]],chatarreria:[[11.0,11.0],[13.6,13.4]],plaza:[[4.0,8.2],[12.0,8.2]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,1.6,16,7.6,'#d9d3c6');
   s+=line(P(-2.5,3.1),P(16,3.1),'stroke-dasharray:10 8')+line(P(-2.5,4.55),P(16,4.55),'stroke-width:2')+line(P(-2.5,4.65),P(16,4.65),'stroke-width:2')+line(P(-2.5,6.1),P(16,6.1),'stroke-dasharray:10 8');
   s+=rect(-2.5,9.2,9.0,16.6,'#e7e2d6');
   [[1.6,12.6,1.4],[4.6,15.6,1.0],[7.2,13.0,0.8]].forEach(([x,y,r])=>s+=elipse(x,y,r,'#e4dfd3'));
   s+=rect(9.4,9.2,16,16.6,'#e4dfd3');
   return s},
  edificios(){let s=nave(0,-5,8,5,70)+persiana(1.6,0,2.2,34)+persiana(5.2,0,2.0,34);
   s+=nave(8.6,-5,7.4,5,62)+persiana(9.8,0,2.0,34)+persiana(13.0,0,2.0,34);
   s+=sign(9.6,0,46,'TALLER',10);
   return s},
  mobiliario(){const L=[];
   L.push({z:9.2+2+0.3,s:valla(-2.5,9.2,3.4,9.2,22,0.5)});L.push({z:9.2+6+0.3,s:valla(5.2,9.2,9.0,9.2,22,0.5)});
   L.push({z:9.4+9.2+0.3,s:valla(9.4,9.2,16,9.2,22,0.5)});L.push({z:9.4+12+0.3,s:valla(9.4,9.2,9.4,16.6,22,0.5)});
   L.push({z:5.4+13.8,s:box(4.6,12.8,2.4,1.2,16,0,['#fff','#d9d3c6','#e4dfd3'])});
   [[11.4,13.0],[13.8,10.4],[14.4,15.0]].forEach(([x,y])=>L.push({z:x+y+0.6,s:box(x,y,1.4,1.0,10+((x*3)%8),0,['#e4dfd3','#d9d3c6','#ece7dc'])}));
   L.push({z:15.2+11.4,s:box(14.8,11.0,1.0,1.2,30,0,['#fff','#e4dfd3','#f0ece2'])});
   [[-1.0,1.2],[4.0,1.2],[9.0,1.2],[14.0,1.2],[2.0,8.4],[11.0,8.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[0.4,13.4],[3.2,10.4],[7.8,15.4]].forEach(([x,y])=>L.push({z:x+y,s:arbusto(x,y)}));
   L.push({z:12.2+14.6+1,s:car(11.8,14.4,{gris:1})});
   return L},
  fig:[[3.0,8.4],[12.6,8.6],[2.4,12.0],[6.0,11.0],[12.4,12.0],[0.8,0.6]],bombin:[[15.4,8.4],[-1.6,8.4],[7.6,0.6]],gato:[3.0,-3.0,70]},
 /* ===== v0.14 (02-12-2026): once lugares más para la ciudad de seis barrios (decisión 20). En obras, sin casos. ===== */
 puente:{obras:true,fondo:'fondos/puente.jpg',color:true,barrio:'ribera',nombre:'Puente de la avenida',noche:false,turno:'tarde',horas:['18:10','18:20','18:30'],
  huecos:{calzada:[[-2.2,6.4],[11.0,6.4],[-1.4,8.0],[11.6,8.0],[5.0,6.4]],plaza:[[1.4,5.4],[3.6,9.6],[11.4,5.2],[13.6,9.8],[6.6,5.4],[7.4,9.6]],
   embarcadero:[[8.0,12.6],[9.0,13.0]],skate:[[0.6,12.0],[3.0,13.6],[1.2,15.0]],parque:[[12.4,2.0],[14.4,3.2]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(4.6,-2,9.8,16.6,'#dfe6ea');for(let y=-1.4;y<16;y+=1.6)s+=`<path class="ln" style="stroke:#9fb3bd" d="M${pts([P(5.4,y),P(6.4,y+0.3),P(7.4,y),P(8.4,y+0.3)])}"/>`;
   s+=line(P(4.6,-2),P(4.6,16.6),'stroke-width:2')+line(P(9.8,-2),P(9.8,16.6),'stroke-width:2');
   s+=rect(-2.5,6,16,9.4,'#d9d3c6')+line(P(-2.5,7.7),P(16,7.7),'stroke-dasharray:10 8')+rect(-2.5,5.2,16,6,'#ebe6da')+rect(-2.5,9.4,16,10.2,'#ebe6da');
   s+=rect(-2.5,10.8,3.6,16.6,'#e4dfd3')+elipse(1.2,13.4,1.2,'#d9d3c6');
   s+=rect(7.0,12.2,9.8,13.4,'#e4dfd3');for(let x=7.2;x<9.8;x+=0.4)s+=line(P(x,12.2),P(x,13.4),'stroke:#bfb7a5');
   s+=rect(10.6,-2,16,4.6,'#eef0e6');
   return s},
  edificios(){let s=box(-2.6,-3,7.0,2.4,104)+winFront(-2.6,4.4,-0.6,104,false);
   s+=box(-4.6,-0.6,2.1,5.4,96,0,['#fff','#ece7dc','#fff'])+winSide(-0.6,4.8,-2.5,96,false);
   return s},
  mobiliario(){const L=[];
   L.push({z:4.6+5.2+0.2,s:valla(4.6,5.2,9.8,5.2,16,0.4)});L.push({z:4.6+10.2+0.2,s:valla(4.6,10.2,9.8,10.2,16,0.4)});
   [[4.6,5.2],[9.8,5.2],[4.6,10.2],[9.8,10.2]].forEach(([x,y])=>L.push({z:x+y+0.3,s:box(x-0.3,y-0.3,0.6,0.6,30,0,['#fff','#e4dfd3','#f0ece2'])}));
   [[1.6,5.0],[12.6,5.0],[1.6,10.4],[12.6,10.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:7+13.4+0.2,s:valla(7.0,13.4,9.8,13.4,10,0.5)});
   [[2.2,11.6],[0.2,14.6]].forEach(([x,y])=>L.push({z:x+y+0.5,s:poly([P(x,y,0),P(x+1.2,y,0),P(x+1.2,y,14),P(x,y,0)],'#e4dfd3')}));
   [[11.4,0.6],[13.6,1.6],[15.0,3.8],[-1.6,12.6],[3.4,15.8]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[12.8,3.4]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   L.push({z:7.2+12.8,s:box(7.1,12.4,0.4,0.4,8,0,['#fff','#e4dfd3','#f0ece2'])});
   return L},
  fig:[[2.4,5.6],[12.2,5.6],[7.0,9.8],[2.0,13.0],[12.6,12.8],[13.4,2.6]],bombin:[[15.4,9.8],[-1.8,9.8],[3.6,15.0]],gato:[1.0,-1.6,104]},

 residuos:{obras:true,fondo:'fondos/residuos.jpg',color:true,barrio:'extrarradio',nombre:'Punto limpio',noche:false,turno:'mañana',manana:true,horas:['09:40','09:50','10:00'],
  huecos:{calzada:[[-2.2,12.6],[6.0,12.6],[10.6,14.2],[2.6,14.2]],plaza:[[12.2,10.8],[14.4,11.2],[-1.0,10.8]],recinto:[[3.0,5.0],[6.0,5.4],[9.0,5.0],[4.4,8.4],[8.4,8.6]],
   bascula:[[11.6,8.6]],carga:[[1.6,1.6],[5.0,1.6],[8.4,1.6]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,-2,13.2,10.2,'#e4dfd3');
   s+=rect(0.4,0.2,10.8,2.8,'#d9d3c6')+line(P(0.4,2.8),P(10.8,2.8),'stroke-width:2');
   s+=rect(10.6,7.6,13.2,10.0,'#d9d3c6')+rect(10.9,7.9,12.9,9.7,'#c9c1ae');
   s+=rect(-2.5,12.2,16,15.6,'#d9d3c6')+line(P(-2.5,13.9),P(16,13.9),'stroke-dasharray:10 8');
   s+=rect(10.6,10.2,13.2,12.2,'#d9d3c6');
   return s},
  edificios(){let s=nave(0,-5,10.8,3,58,false)+persiana(1.0,-2,2.2,30)+persiana(4.4,-2,2.2,30)+persiana(7.8,-2,2.2,30);
   s+=box(11.6,-3,4.4,2.4,40,0,['#fff','#e4dfd3','#f0ece2'])+winFront(11.6,16,-0.6,40,false);
   return s},
  mobiliario(){const L=[];
   [0.8,4.2,7.6].forEach(x=>L.push({z:x+0.4+2,s:contGrande(x,0.4)}));
   L.push({z:13.2+10+0.3,s:valla(-2.5,10.2,10.6,10.2,26,0.5)});L.push({z:13.2+4+0.3,s:valla(13.2,-2,13.2,7.6,26,0.5)});
   L.push({z:13.6+8.6,s:box(13.4,8.0,1.4,1.2,28,0,['#fff','#e4dfd3','#f0ece2'])});
   L.push({z:10.6+10.4,s:line(P(10.6,10.2),P(10.6,10.2,20),'stroke-width:3')+line(P(10.6,10.2,18),P(13.2,10.2,18),'stroke:#efe3b0;stroke-width:3;stroke-dasharray:8 6')});
   [[2.0,6.4],[6.4,6.8],[9.4,7.4]].forEach(([x,y])=>L.push({z:x+y+0.6,s:box(x,y,1.2,1.0,14,0,['#fff','#e4dfd3','#f0ece2'])}));
   [[-1.4,11.4],[6,11.6],[14.8,11.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[15.2,4.6],[15.0,8.4],[-1.4,15.8]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   L.push({z:3.0+4.6+4,s:camion(2.4,3.4)});
   return L},
  fig:[[3.4,4.0],[7.6,4.4],[12.0,11.0],[-0.6,11.4],[5.4,8.6],[14.2,10.8]],bombin:[[15.4,13.0],[0.4,16.0],[8.6,16.0]],gato:[13.0,-1.6,40]},

 estadio:{obras:true,fondo:'fondos/estadio.jpg',color:true,barrio:'parque_norte',nombre:'Estadio en día de partido',noche:true,turno:'noche',horas:['20:20','20:30','20:40'],
  huecos:{explanada:[[2.0,4.6],[5.4,4.2],[8.8,4.6],[3.6,7.6],[7.2,7.8],[10.4,7.4],[5.6,10.6]],portal_local:[[2.4,0.6],[6.6,0.6],[10.8,0.6]],
   taquilla:[[13.6,2.8]],plaza:[[2.2,13.4],[8.0,14.0]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');for(let x=-2;x<12.8;x+=1.6)s+=line(P(x,0),P(x,12),'stroke:#e4dfd3');
   s+=rect(12.8,-2,16,16.6,'#d9d3c6')+line(P(12.8,-2),P(12.8,16.6),'stroke:#bfb7a5;stroke-width:2');
   s+=rect(-2.5,12,12.8,16.6,'#e4dfd3');
   return s},
  edificios(){let s=box(-1,-6,13.6,6,120,0,['#fff','#e7e2d6','#fff']);
   for(let x=-0.4;x<12.4;x+=1.4)s+=poly([P(x,0,30),P(x+0.9,0,30),P(x+0.9,0,96),P(x,0,96)],'#e4dfd3');
   [1.8,6.0,10.2].forEach(x=>s+=poly([P(x,0,0),P(x+1.4,0,0),P(x+1.4,0,26),P(x,0,26)],'#dfe6ea'));
   s+=poly([P(-1,-6,120),P(12.6,-6,120),P(12.6,-6,150),P(-1,-6,150)],'#fff');
   [[-1,-6],[12.6,-6],[-1,0],[12.6,0]].forEach(([x,y])=>s+=line(P(x,y,120),P(x,y,210),'stroke-width:3'));
   s+=box(-4.6,0,2.1,10,80,0,['#fff','#ece7dc','#fff'])+winSide(0,10,-2.5,80,false);
   return s},
  mobiliario(){const L=[];
   [[1.0,1.4],[5.2,1.4],[9.4,1.4]].forEach(([x,y])=>{for(let k=0;k<4;k++)L.push({z:x+k*0.5+y+0.2,s:line(P(x+k*0.5,y),P(x+k*0.5,y,14),'stroke-width:3')})});
   L.push({z:13.2+3.2,s:caseta(13.0,1.8,1.6,1.4,30)});
   [[-1.4,8.4],[12.95,13.6]].forEach(([x,y])=>L.push({z:x+y+1,s:box(x,y,1.0,2.4,24,2,['#fff','#e4dfd3','#f0ece2'])+wheels([[x+1,y+0.4],[x+1,y+2]])}));
   L.push({z:12.4+9+0.3,s:valla(12.6,3.6,12.6,16.4,14,0.6)});
   [[0.4,11.6],[6.4,11.6],[11.6,11.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[-1.6,14.0],[4.4,15.8],[10.6,15.2]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   return L},
  fig:[[3.0,5.6],[8.0,5.8],[4.6,9.0],[9.2,9.4],[2.6,14.4],[13.6,4.6]],bombin:[[-1.6,6.4],[8.8,15.6],[15.4,14.6]],gato:[4.0,-3.2,120]},

 feria:{obras:true,fondo:'fondos/feria.jpg',color:true,barrio:'parque_norte',nombre:'Recinto ferial',noche:true,turno:'madrugada',horas:['00:40','00:50','01:00'],
  huecos:{plaza:[[3.4,6.2],[7.0,6.6],[10.6,6.0],[2.4,9.8],[6.0,10.4],[9.8,10.0],[12.8,12.6]],caseta:[[1.4,3.2],[4.6,3.2],[7.8,3.2]],atraccion:[[12.6,4.8],[2.6,13.6]],
   entrada:[[14.2,14.6]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#e7e2d6');
   s+=rect(-2.5,4.6,16,12,'#ebe6da');
   s+=rect(10.6,1.0,15.6,4.2,'#d9d3c6');
   s+=rect(-0.6,12.4,6.0,16.0,'#d9d3c6');
   return s},
  edificios(){let s=noria(6.0,-3.0,4.0,90);[0,3.2,6.4].forEach(x=>s+=caseta(x,0.2,2.8,2.4,34));
   return s},
  mobiliario(){const L=[];
   L.push({z:13+4,s:box(10.8,1.2,4.6,2.8,26,0,['#fff','#e4dfd3','#f0ece2'])+box(10.6,1.0,5.0,3.2,4,26,['#fff','#e4dfd3','#f0ece2'])});
   L.push({z:2.6+14+2,s:elipse(2.6,14.2,1.8,'#e4dfd3')+line(P(2.6,14.2),P(2.6,14.2,60),'stroke-width:3')+elipse(2.6,14.2,1.9,'#fff')});
   [[-1.4,6.0],[-1.4,10.6],[13.6,8.4]].forEach(([x,y])=>L.push({z:x+y+1,s:caseta(x,y,1.6,1.4,26)}));
   [[1.0,4.6],[5.0,4.6],[9.0,4.6],[13.0,4.6],[1.0,12.0],[9.0,12.0]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:14+13.4+0.3,s:line(P(13.2,13.6),P(13.2,13.6,50),'stroke-width:3')+line(P(15.6,13.6),P(15.6,13.6,50),'stroke-width:3')+line(P(13.2,13.6,48),P(15.6,13.6,48),'stroke-width:4')});
   return L},
  fig:[[4.4,7.2],[8.2,7.6],[3.2,10.6],[11.0,9.6],[7.4,11.4],[12.2,13.6]],bombin:[[15.2,10.0],[-1.8,13.6],[8.0,15.8]],gato:[1.2,1.2,34]},

 parque:{obras:true,fondo:'fondos/parque.jpg',color:true,barrio:'parque_norte',nombre:'Parque grande',noche:false,turno:'mañana',manana:true,horas:['11:10','11:20','11:30'],
  huecos:{parque:[[1.4,5.0],[4.6,3.6],[2.4,12.6],[12.6,13.0],[9.6,2.6]],plaza:[[6.6,7.6],[9.0,10.4],[4.4,10.6],[11.6,6.6]],canina:[[11.8,1.6],[14.0,2.8]],
   pista:[[2.6,15.0],[5.0,15.6]],estanque:[[7.8,13.8]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#eef0e6');
   s+=`<path d="M${pts([P(-2.5,8.4),P(3,8.6),P(6,7.2),P(9,8.8),P(12,7.6),P(16,8.2),P(16,9.4),P(12,8.8),P(9,10),P(6,8.4),P(3,9.8),P(-2.5,9.6)])}Z" fill="#e7e2d6"/>`;
   s+=`<path d="M${pts([P(7.2,-2),P(7.8,3),P(6.6,7.4),P(7.6,7.6),P(8.8,3),P(8.4,-2)])}Z" fill="#e7e2d6"/>`;
   s+=elipse(8.4,13.2,2.4,'#dfe6ea')+elipse(8.4,13.2,2.4,'none');
   s+=rect(10.6,-2,16,4.6,'#e7e2d6');
   s+=rect(0.4,14.0,7.0,16.6,'#d9d3c6')+line(P(3.7,14.0),P(3.7,16.6),'stroke:#fff;stroke-width:2');
   return s},
  edificios(){return box(-2.6,-3.4,6.6,1.6,92)+winFront(-2.6,4.0,-1.8,92,false)},
  mobiliario(){const L=[];
   L.push({z:10.6+4.6+0.3,s:valla(10.6,4.6,16,4.6,14,0.4)});L.push({z:10.6+1+0.3,s:valla(10.6,-2,10.6,4.6,14,0.4)});
   [[0.8,15.3],[6.6,15.3]].forEach(([x,y])=>L.push({z:x+y,s:canasta(x,y)}));
   L.push({z:4.6+7.6,s:box(4.2,6.2,1.4,1.2,26,0,['#fff','#e4dfd3','#f0ece2'])+toldo(4.1,5.7,7.4,24)});
   [[0.2,2.4],[3.0,1.4],[-1.4,6.2],[5.4,4.8],[11.4,8.6],[14.6,10.6],[13.6,14.6],[-1.6,12.4],[2.0,10.8],[10.6,12.6],[15.2,6.6]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[3.0,7.2],[10.0,7.2],[5.8,11.8]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[6.6,6.0],[9.8,9.8],[2.6,9.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   return L},
  fig:[[2.4,4.4],[6.0,8.2],[10.6,9.6],[3.6,13.0],[12.4,2.4],[9.6,15.2]],bombin:[[15.6,8.4],[-2.0,10.4],[12.4,16.0]],gato:[1.0,-2.6,92]},

 piscina:{obras:true,fondo:'fondos/piscina.jpg',color:true,barrio:'parque_norte',nombre:'Piscina municipal',noche:false,turno:'mediodía',horas:['13:20','13:30','13:40'],
  huecos:{cesped:[[1.4,4.4],[3.4,6.8],[1.0,10.6],[12.6,4.4],[13.4,8.4]],borde:[[5.4,3.8],[10.4,3.6],[5.2,9.4],[10.6,9.6],[3.6,10.3]],entrada:[[14.2,13.8]],
   vestuario:[[3.0,0.6],[7.4,0.6]],plaza:[[9.6,13.8],[12.0,15.0]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#eef0e6');
   s+=rect(4.4,2.6,11.6,10.6,'#ebe6da')+piscina(5.2,3.4,10.8,9.0,6);
   s+=rect(2.0,10.6,6.2,12.8,'#ebe6da')+piscina(2.6,11.0,5.6,12.4);
   s+=rect(-2.5,0,16,1.6,'#ebe6da');
   s+=rect(6.6,13.2,16,16.6,'#ebe6da');
   return s},
  edificios(){let s=box(-0.4,-3,11.2,3,46,0,['#fff','#e4dfd3','#f0ece2'])+winFront(-0.4,10.8,0,46,false);
   s+=poly([P(2.6,0,0),P(3.6,0,0),P(3.6,0,26),P(2.6,0,26)],'#e4dfd3')+poly([P(7.0,0,0),P(8.0,0,0),P(8.0,0,26),P(7.0,0,26)],'#e4dfd3');
   return s},
  mobiliario(){const L=[];
   L.push({z:6.6+13.2+0.3,s:valla(-2.5,13.2,13.2,13.2,24,0.4)});L.push({z:13.2+7+0.3,s:valla(13.2,1.6,13.2,13.2,24,0.4)});
   L.push({z:14.2+13+0.6,s:caseta(13.6,11.4,1.8,1.6,28)});
   L.push({z:11.4+6.2,s:box(11.4,6.0,0.4,0.4,30,0)+box(11.2,5.8,0.8,0.8,4,30)});
   [[0.2,6.0],[2.6,9.2],[12.0,2.0],[14.6,6.2],[-1.2,12.8],[12.0,10.8]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[5.2,10.0],[10.8,10.0]].forEach(([x,y])=>L.push({z:x+y,s:box(x,y,0.3,0.3,10)+line(P(x,y+0.3,10),P(x+0.3,y+0.3,18))}));
   return L},
  fig:[[2.6,5.4],[6.0,10.0],[11.4,3.0],[1.8,11.8],[12.6,6.4],[10.0,14.6]],bombin:[[15.4,15.0],[-1.8,15.4],[0.0,2.6]],gato:[5.0,-1.6,46]},

 obras_calle:{obras:true,fondo:'fondos/obras_calle.jpg',color:true,barrio:'barrio_nuevo',nombre:'Calle en obras',noche:false,turno:'mañana',manana:true,horas:['08:20','08:30','08:40'],
  huecos:{calzada:[[4.0,7.8],[10.6,7.8],[0.6,6.2],[6.4,6.2]],obra:[[3.0,5.0],[7.0,5.0],[10.2,4.8]],plaza:[[1.6,1.6],[5.4,1.8],[9.4,1.6],[2.6,10.6],[8.8,10.8]],
   portal_local:[[2.6,0.4],[7.0,0.4],[11.6,0.4]],plazoleta:[[4.4,13.6],[10.4,13.8]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,4.2,16,9.4,'#d9d3c6')+line(P(-2.5,7.6),P(16,7.6),'stroke-dasharray:10 8');
   s+=zanja(1.6,4.6,12.6,5.8);
   s+=rect(-2.5,9.4,16,11.4,'#ebe6da');
   s+=rect(1.4,11.8,13.6,16.2,'#f3efe6');
   return s},
  edificios(){let s=box(-2.6,-3,16,3,112)+winFront(-2.6,13.4,0,112,false)+andamio(5.0,11.0,0,100);
   [2.2,6.6,11.2].forEach(x=>s+=poly([P(x,0,0),P(x+0.8,0,0),P(x+0.8,0,26),P(x,0,26)],'#e4dfd3'));
   s+=grua(14.6,-1.0,250);
   return s},
  mobiliario(){const L=[];
   L.push({z:1.6+4.4+0.3,s:valla(1.4,4.4,12.8,4.4,14,0.5)});L.push({z:1.6+6+0.3,s:valla(1.4,6.0,12.8,6.0,14,0.5)});
   L.push({z:13.4+3.2+1,s:contGrande(13.2,2.2)});
   [[0.6,6.6],[13.6,6.6]].forEach(([x,y])=>L.push({z:x+y,s:senal(x,y,'ceda')}));
   L.push({z:0.4+3.6,s:senal(0.4,3.6,'cuad')});
   [[0.4,10.6],[6.4,10.6],[12.4,10.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[2.0,12.4],[12.8,12.6],[7.4,15.6]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[5.4,14.2],[9.2,14.6]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   L.push({z:-2.0+7.9+2.4,s:camion(-2.2,7.9)});
   return L},
  fig:[[2.4,2.2],[8.4,2.6],[4.2,10.4],[10.4,10.6],[6.4,13.4],[12.0,15.6]],bombin:[[15.0,10.6],[-1.6,10.8],[3.0,15.4]],gato:[4.0,-1.6,112]},

 garaje:{obras:true,fondo:'fondos/garaje.jpg',color:true,barrio:'barrio_nuevo',nombre:'Bloque con garaje',noche:true,turno:'noche',horas:['02:10','02:20','02:30'],
  huecos:{portal_local:[[2.4,0.4],[11.2,0.4]],rampa:[[6.4,1.2],[6.4,3.2]],aparcamiento:[[0.95,8.5],[2.05,8.5],[8.65,8.5],[10.85,8.5]],plaza:[[2.0,4.4],[10.6,4.6],[4.8,6.4],[13.4,5.2]],
   calzada:[[-2.2,11.6],[6.0,11.6],[10.6,13.2]],trastero:[[-1.0,3.4]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=`<path d="M${pts([P(5.4,0),P(8.0,0),P(8.0,4.6),P(5.4,4.6)])}Z" fill="#bfb7a5"/>`;for(let y=0.6;y<4.6;y+=0.6)s+=line(P(5.4,y),P(8.0,y),'stroke:#a9a293');
   s+=rect(-2.5,8.2,16,11,'#d9d3c6')+plazas(-0.2,8.4,13,1.1,2.4,'x');
   s+=rect(-2.5,11,16,14.6,'#d9d3c6')+line(P(-2.5,12.8),P(16,12.8),'stroke-dasharray:10 8');
   s+=rect(-2.5,14.6,16,16.6,'#ebe6da');
   return s},
  edificios(){let s=box(-2.6,-3,16,3,124)+winFront(-2.6,13.4,0,124,false);
   s+=poly([P(5.4,0,0),P(8.0,0,0),P(8.0,0,30),P(5.4,0,30)],'#2b303b');
   [2.0,10.8].forEach(x=>s+=poly([P(x,0,0),P(x+0.8,0,0),P(x+0.8,0,26),P(x,0,26)],'#e4dfd3'));
   s+=box(-4.6,0,2.1,7.6,40,0,['#fff','#ece7dc','#fff'])+persianaX(-2.5,1.0,1.4,28)+persianaX(-2.5,4.0,1.4,28);
   return s},
  mobiliario(){const L=[];
   L.push({z:5.4+4.6+0.3,s:valla(5.4,0.2,5.4,4.6,10,0.6)});L.push({z:8+4.6+0.3,s:valla(8.0,0.2,8.0,4.6,10,0.6)});
   L.push({z:8.6+6,s:contenedor(8.6,5.2)+contenedor(9.6,5.2)});
   [[0.0,7.8],[7.0,7.8],[14.0,7.8]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[4.25,8.5],[6.45,8.5],[13.05,8.5]].forEach(x=>L.push({z:x[0]+x[1]+2.4,s:cocheY(x[0],x[1])}));
   [[2.4,15.4],[9.6,15.8]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   return L},
  fig:[[3.0,5.0],[10.0,5.6],[1.4,6.6],[12.4,6.8],[4.4,15.4],[12.6,15.6]],bombin:[[15.4,6.4],[-1.8,6.8],[7.4,16.2]],gato:[3.0,-1.6,124]},

 esquina:{obras:true,fondo:'fondos/esquina.jpg',color:true,barrio:'barrio_nuevo',nombre:'Esquina comercial',noche:false,turno:'tarde',horas:['19:40','19:50','20:00'],
  huecos:{portal_local:[[1.6,0.4],[4.4,0.4],[7.4,0.4],[10.4,0.4]],portal_x:[[0.4,3.6],[0.4,7.0]],plaza:[[2.4,2.6],[6.0,2.4],[9.6,2.6],[2.6,5.6],[2.4,9.4]],
   calzada:[[4.0,5.6],[9.6,5.6],[10.6,7.2]],calzada_y:[[5.6,10.4],[7.2,12.8]],terraza:[[11.8,2.2]],plazoleta:[[11.6,12.0],[13.6,14.0]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(3.6,4.2,16,8.6,'#d9d3c6')+rect(3.6,4.2,8.6,16.6,'#d9d3c6');
   s+=line(P(8.6,6.4),P(16,6.4),'stroke-dasharray:10 8')+line(P(6.1,8.6),P(6.1,16.6),'stroke-dasharray:10 8');
   s+=cebra(9.0,4.2,'x',4.4,6)+cebra(3.6,9.0,'y',5.0,6);
   s+=rect(9.6,9.6,16,16.6,'#f3efe6');
   return s},
  edificios(){let s=box(0,-3,16,3,108)+winFront(0,16,0,108,false);
   s+=box(-3,0,3,12,108,0,['#fff','#ece7dc','#fff'])+winSide(0,12,0,108,false);
   s+=poly([P(0,0,0),P(0.9,0,0),P(0,0.9,0)],'#fff');
   [[1.0,'#dfe6ea'],[3.8,'#dfe6ea'],[6.8,'#dfe6ea'],[9.8,'#dfe6ea']].forEach(([x,c])=>s+=poly([P(x,0,0),P(x+1.6,0,0),P(x+1.6,0,30),P(x,0,30)],c)+toldo(x-0.1,x+1.7,0,32));
   [3.0,6.4].forEach(y=>s+=poly([P(0,y,0),P(0,y+1.4,0),P(0,y+1.4,30),P(0,y,30)],'#dfe6ea'));
   return s},
  mobiliario(){const L=[];
   [[11.2,1.6],[12.6,2.6],[13.8,1.4]].forEach(([x,y])=>L.push({z:x+y,s:mesa(x,y)}));
   [[3.2,4.0],[8.8,4.0],[3.2,9.0],[15.4,4.0]].forEach(([x,y])=>L.push({z:x+y,s:semaforo(x,y)}));
   [[2.2,11.4],[14.0,9.2]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[12.0,13.6],[14.8,11.8],[1.4,14.4]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[12.6,15.8]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   return L},
  fig:[[2.0,2.0],[7.6,2.8],[1.6,6.4],[2.4,12.6],[12.4,10.8],[14.6,15.0]],bombin:[[15.4,2.6],[1.8,15.8],[10.4,15.8]],gato:[6.0,-1.6,108]},

 avenida:{obras:true,fondo:'fondos/avenida.jpg',color:true,barrio:'ribera',nombre:'Avenida con carril bus',noche:false,turno:'mañana',manana:true,horas:['09:00','09:10','09:20'],
  huecos:{calzada:[[-2.2,3.6],[5.0,3.6],[11.0,3.6],[1.6,5.2],[9.0,5.2],[-1.0,9.4],[6.6,9.4],[12.0,11.0],[3.6,11.0]],carril_bici:[[2.0,13.0],[9.0,13.0]],
   parada:[[3.6,1.8],[5.4,1.8]],plaza:[[10.6,1.6],[13.6,1.8],[1.8,14.6],[8.6,15.0],[13.4,14.8]],mediana:[[4.6,7.2],[11.0,7.4]],cruce:[[7.8,4.6],[7.8,10.4]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');
   s+=rect(-2.5,3.2,16,6.6,'#d9d3c6')+rect(-2.5,8.4,16,12.4,'#d9d3c6');
   s+=line(P(-2.5,4.9),P(16,4.9),'stroke-width:3')+line(P(-2.5,10.6),P(16,10.6),'stroke-dasharray:10 8');
   s+=rect(-2.5,6.6,16,8.4,'#eef0e6');
   s+=cebra(7.2,3.2,'x',3.4,6)+cebra(7.2,8.4,'x',4.0,6)+rect(7.2,6.6,8.4,8.4,'#ebe6da');
   s+=rect(-2.5,12.6,16,13.6,'#e3eadf');
   return s},
  edificios(){let s=box(-2.6,-3,18.6,3,132)+winFront(-2.6,16,0,132,false);
   for(let x=-2;x<16;x+=2.6)s+=poly([P(x,0,0),P(x+1.8,0,0),P(x+1.8,0,30),P(x,0,30)],'#dfe6ea');
   return s},
  mobiliario(){const L=[];
   L.push({z:4.6+2.4+0.6,s:marquesina(3.4,2.4,3.0)});
   [[0.6,7.4],[3.6,7.6],[10.6,7.4],[13.6,7.6],[-1.6,7.2]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[6.8,3.0],[8.8,6.4],[6.8,8.2],[8.8,12.6]].forEach(([x,y])=>L.push({z:x+y,s:semaforo(x,y)}));
   [[1.4,2.8],[12.4,2.8],[4.4,14.2],[12.0,14.2]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:14.4+14.4,s:senal(14.4,14.0,'cuad')});
   return L},
  fig:[[2.0,1.6],[9.6,2.2],[5.6,7.4],[12.2,7.6],[3.0,15.0],[10.4,15.4]],bombin:[[15.4,1.6],[-1.8,14.6],[6.6,16.2]],gato:[8.0,-1.6,132]},

 comisaria:{obras:true,fondo:'fondos/comisaria.jpg',color:true,comisaria:true,nombre:'Comisaría',noche:false,turno:'mañana',manana:true,horas:['08:00','08:10','08:20'],
  huecos:{plaza:[[3.6,4.6],[7.2,4.4],[10.6,4.8],[5.0,8.6],[9.0,8.8]],portal_local:[[6.8,0.4]]},
  suelo(){let s=rect(-2.5,-2,16,16.6,'#ebe6da');for(let x=-2;x<12;x+=1.2)s+=line(P(x,0),P(x,11),'stroke:#e4dfd3');
   s+=rect(11.6,-2,16,11,'#d9d3c6')+plazas(11.8,0.4,6,1.1,2.6,'y');
   s+=rect(-2.5,11,16,14.6,'#d9d3c6')+line(P(-2.5,12.8),P(16,12.8),'stroke-dasharray:10 8');
   s+=rect(1.2,5.6,4.4,8.4,'#eef0e6')+rect(8.4,5.6,11.2,8.4,'#eef0e6');
   return s},
  edificios(){let s=box(-2.6,-4,14.2,4,104)+winFront(-2.6,11.6,0,104,false);
   s+=poly([P(5.6,0,0),P(8.2,0,0),P(8.2,0,34),P(5.6,0,34)],'#dfe6ea')+poly([P(5.2,0,40),P(8.6,0,40),P(8.6,1.4,34),P(5.2,1.4,34)],'#fff');
   s+=box(11.6,-4,4.4,2.6,52,0,['#fff','#e4dfd3','#f0ece2'])+persiana(12.2,-1.4,1.6,30)+persiana(14.2,-1.4,1.6,30);
   s+=sign(3.6,0,72,'POLICÍA LOCAL',14);
   return s},
  mobiliario(){const L=[];
   [[4.6,1.2],[5.2,1.2],[5.8,1.2]].forEach(([x,y])=>L.push({z:x+y,s:line(P(x,y),P(x,y,90),'stroke-width:2')}));
   [[2.0,6.2],[3.6,7.6],[9.4,6.4],[10.4,7.6]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[6.2,9.6]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[0.4,10.6],[11.0,10.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   [[11.9,0.5],[11.9,3.8],[11.9,6.0]].forEach(([x,y])=>L.push({z:x+y+2.4,s:car(x,y,{})}));
   return L},
  fig:[[4.4,5.0],[8.0,4.6],[6.6,8.6],[2.4,10.2],[10.6,9.6],[0.6,3.2]],bombin:[[15.4,15.4],[-1.8,15.0],[6.6,15.6]],gato:[2.0,-2.6,104]},
 estacion:{barrio:'ensanche',nombre:'Estación de autobuses',fondo:'fondos/estacion.jpg',color:true,noche:true,turno:'noche',horas:['23:50','00:00','00:10'],
  huecos:{parada:[[1.6,7.4],[6.6,7.4],[11.6,7.4],[10.2,8.2]],calzada:[[0.4,13.1],[4.4,13.1],[8.4,13.1],[12.4,13.1],[-2.1,13.1]],portal_local:[[3.4,0.5],[9.4,0.5],[6.4,0.5],[0.8,0.5]],terraza:[[13.2,1.9]],plaza:[[5,10.2],[10,10.4],[2.4,10.0],[7.6,10.2]],parque:[[14.6,9.6]]},
  suelo(){let s=poly([P(-2.5,0),P(0,0),P(0,12),P(-2.5,12)],'#ebe6da')+poly([P(0,0),P(16,0),P(16,12),P(0,12)],'#f3efe6');
   for(let k=0;k<3;k++){const y0=5.6,x0=0.6+k*5;s+=poly([P(x0,y0),P(x0+4,y0),P(x0+4,y0+3.4),P(x0,y0+3.4)],'#e7e2d6');[0,1,2,3].forEach(d=>{s+=line(P(x0+d+0.5,y0),P(x0+d+0.5,y0+3.4),'stroke:#bfb7a5')})}
   s+=poly([P(13.6,8.6),P(16,8.6),P(16,11.4),P(13.6,11.4)],'#eef0e6');
   return s+road()},
  edificios(){let s=box(-2.6,0,2.6,12,140,0,['#fff','#ece7dc','#fff'])+winSide(0,12,0,140,true);
   s+=box(0,-3.2,16,3.2,70)+winFront(0,16,0,70,true);
   s+=poly([P(3,0,0),P(4.2,0,0),P(4.2,0,30),P(3,0,30)],'#e4dfd3')+poly([P(9,0,0),P(10.2,0,0),P(10.2,0,24),P(9,0,24)],'#e4dfd3');
   s+=sign(1.2,0,58,'ESTACIÓN DE AUTOBUSES',13)+sign(9.2,0,30,'CAFETERÍA',9);return s},
  mobiliario(){const L=[];[[1.6,7.4],[6.6,7.4],[11.6,7.4]].forEach(([x,y],i)=>{L.push({z:x+y-1,s:marquesina(x-0.6,y-1.2,3.6)});const c=P(x+2.9,y-1.4,52);L.push({z:x+y-1,s:`<text x="${f1(c[0])}" y="${f1(c[1])}" font-size="9" font-weight="800">DÁRSENA ${i+1}</text>`})});
   L.push({z:29.1,s:car(12.9,13.9,{taxi:1})});L.push({z:18.6,s:box(11.6,6,3.4,1.2,26,3,['#fff','#e4dfd3','#fff'])+wheels([[12,7.2],[14.6,7.2]])+[0.5,1.3,2.1,2.9].map(d=>poly([P(11.6+d,7.2,14),P(11.6+d+0.5,7.2,14),P(11.6+d+0.5,7.2,22),P(11.6+d,7.2,22)],'#f0ece2')).join('')});
   [[13,1.4],[14.2,1.9]].forEach(([x,y])=>L.push({z:x+y,s:mesa(x,y)}));
   [[0.8,11.6],[15.2,11.4]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:24.8,s:tree(15,10)});
   return L},

  fig:[[8.5,3.4],[12.6,4],[6,10.8],[2.2,10.6],[11,9.8],[14.6,3.6]],bombin:[[15.2,0.8],[0.6,10.4],[8,9.9]],gato:[4,-2.6,70]},
 rio:{barrio:'ribera',nombre:'Paseo del río',fondo:'fondos/rio.jpg',color:true,noche:false,turno:'tarde',horas:['18:10','18:20','18:30'],
  huecos:{parque:[[2.4,2.2],[6.6,2.4],[9.6,1.6],[4.2,3.0],[11.2,2.4]],plaza:[[4.4,8.6],[13,9],[1.8,9.4],[6.4,10.6],[11.6,8.6]],calzada:[[0.6,13.1],[5.4,13.1],[10.4,13.1],[-2.0,13.1],[8.0,13.1],[13.0,13.1]],terraza:[[8.6,8.8]],parada:[[14.2,11]],portal_local:[[12.2,0.5],[14.6,0.5],[13.4,0.6]]},
  suelo(){let s=poly([P(-2.5,0),P(0,0),P(0,12),P(-2.5,12)],'#ebe6da');
   s+=poly([P(0,0),P(16,0),P(16,4.3),P(0,4.3)],'#eef0e6');
   for(let i=0;i<50;i++){const x=0.6+((i*37)%150)/10,y=0.4+((i*53)%37)/10;const c=P(x,y);s+=`<path class="ln" style="stroke:#a9ad98" d="M${f1(c[0])},${f1(c[1])} l2,-4 l2,4"/>`}
   s+=poly([P(0,4.3),P(16,4.3),P(16,6.6),P(0,6.6)],'#dfe6ea');
   for(let i=0;i<14;i++){const c=P(0.8+i*1.1,5+(i%3)*0.45);s+=`<path class="ln" style="stroke:#9fb0ba" d="M${f1(c[0])},${f1(c[1])} q4,-3 8,0 q4,3 8,0"/>`}
   s+=poly([P(0,6.6),P(16,6.6),P(16,12),P(0,12)],'#f6f2ea');
   for(let x=1;x<16;x+=1.5)s+=line(P(x,7.4),P(x,11.6),'stroke:#ded7c7');
   s+=line(P(0,6.75),P(16,6.75),'stroke-width:2');
   return s+road()},
  edificios(){let s=box(-2.6,0,2.6,8,120,0,['#fff','#ece7dc','#fff'])+winSide(0,8,0,120,false);
   s+=box(11.6,-2.8,4.4,2.8,96)+winFront(11.6,16,0,96,false);
   s+=poly([P(12.1,0,0),P(12.9,0,0),P(12.9,0,22),P(12.1,0,22)],'#e4dfd3')+poly([P(14.6,0,0),P(15.4,0,0),P(15.4,0,22),P(14.6,0,22)],'#e4dfd3');
   return s},
  mobiliario(){const L=[];
   L.push({z:14.6,s:box(9,3.9,2.4,3.1,6,8,['#fff','#e4dfd3','#f0ece2'])+[0,1,2,3].map(d=>line(P(9+d*0.8,7,14),P(9+d*0.8,7,24))).join('')+line(P(9,7,24),P(11.4,7,24),'stroke-width:2')+line(P(9,3.9,24),P(11.4,3.9,24),'stroke-width:2')});
   for(let x=0.5;x<16;x+=0.8){if(x>8.9&&x<11.5)continue;L.push({z:x+6.7,s:line(P(x,6.7),P(x,6.7,12))+line(P(x,6.7,12),P(Math.min(x+0.8,16),6.7,12))})}
   L.push({z:15.9,s:box(8.2,8.4,1.6,1.2,30,0,['#fff','#e4dfd3','#fff'])+poly([P(8,9.6,32),P(10,9.6,32),P(10,10.1,26),P(8,10.1,26)],'#fff')+sign(8.3,10,36,'QUIOSCO',8)});
   [[9.2,9.1],[10.3,9.5]].forEach(([x,y])=>L.push({z:x+y,s:mesa(x,y)}));
   [[4.6,1.2],[1.2,3.6],[8.4,3.4],[15.2,3.6]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[5.6,0.9]].forEach(([x,y])=>L.push({z:x+y,s:columpio(x,y)}));
   [[14.4,7.8]].forEach(([x,y])=>L.push({z:x+y,s:columpio(x,y)}));
   [[2.4,1.4],[6.8,1.6],[9.8,0.9],[4.6,8],[12.8,8.2]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[6.8,7.4],[11.8,11.6],[2,11.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   L.push({z:24.3,s:marquesina(13.6,10.6,2.4)});
   return L},
  fig:[[6.4,10.4],[11.4,10.2],[2.8,9.6],[15.2,8.4],[9.6,1.6],[3.6,3.4]],bombin:[[11.2,3.6],[15.4,9.6],[7.4,11]],gato:[12.4,-2.2,96]},
 /* v0.9: cuarto lugar. Día de procesión en el casco viejo. Topología propia (requisito 11):
    sin calle con tráfico delante; un recorrido peatonal cruza a media profundidad entre vallas policiales,
    fachadas pegadas a la calle e iglesia al fondo, placita con estatua delante a la derecha y calle lateral a la izquierda.
    El paso avanza entre pases: es AMBIENTE del lugar (no seleccionable), no mobiliario. */
 procesion:{barrio:'casco',fondo:'fondos/procesion.jpg',color:true,nombre:'Día de procesión en el casco viejo',noche:false,turno:'mediodía',pal:'piedra',horas:['12:40','12:50','13:00'],
  huecos:{recorrido:[[-1.8,8.7],[0.6,8.7],[3.0,8.7],[5.4,8.7],[7.8,8.7],[10.2,8.7],[12.6,8.7]],monumento:[[12.2,12.4]],plaza:[[9.8,13.6],[14.6,14.4],[1.2,11.8],[6.0,12.2]]},
  suelo(){let s=poly([P(-2.5,-2),P(16,-2),P(16,16.6),P(-2.5,16.6)],'#ebe6da');
   s+=poly([P(-2.5,4.2),P(16,4.2),P(16,7.8),P(-2.5,7.8)],'#e4dfd3');
   for(let x=-2;x<16;x+=0.9)s+=line(P(x,4.3),P(x,7.7),'stroke:#d9d3c6');
   for(let y=4.6;y<7.8;y+=0.9)s+=line(P(-2.4,y),P(15.9,y),'stroke:#d9d3c6');
   s+=poly([P(10.4,10.6),P(16,10.6),P(16,16.6),P(10.4,16.6)],'#f3efe6');
   for(let k=0;k<5;k++)s+=line(P(10.6+k*1.1,10.8),P(10.6+k*1.1,16.4),'stroke:#e4dfd3');
   s+=poly([P(3.2,9.6),P(5.4,9.6),P(5.4,16.6),P(3.2,16.6)],'#e4dfd3');
   return s},
  edificios(){let s='';
   [[-2.5,2.4,110],[0.2,3.0,96],[3.4,2.4,128]].forEach(([x,w,h])=>{s+=box(x,-1.6,w,4,h,0,['#fff','#ece7dc','#fff'])+winFront(x,x+w,2.4,h,false);
    for(let d=0.4;d<w-0.3;d+=1.1)s+=line(P(x+d,2.4,46),P(x+d+0.7,2.4,46),'stroke-width:2')+line(P(x+d,2.4,46),P(x+d,2.4,52))+line(P(x+d+0.7,2.4,46),P(x+d+0.7,2.4,52))});
   s+=box(6,-3.4,4.4,5.8,118,0,['#fff','#e7e2d6','#fff'])+box(6.6,-3,1.6,1.6,236,0,['#fff','#e7e2d6','#fff']);
   const ro=P(8.2,2.4,82);s+=`<circle cx="${f1(ro[0])}" cy="${f1(ro[1])}" r="13" fill="#e4dfd3"/><circle cx="${f1(ro[0])}" cy="${f1(ro[1])}" r="5" fill="#fff"/>`;
   s+=poly([P(7.6,2.4,0),P(8.8,2.4,0),P(8.8,2.4,34),P(7.6,2.4,34)],'#d9d3c6');
   const cp=P(7.4,-2.2,236);s+=`<path class="ln" d="M${f1(cp[0])},${f1(cp[1])} v-22 M${f1(cp[0]-6)},${f1(cp[1]-15)} h12"/>`;
   [[10.6,2.6,104],[13.4,2.6,120]].forEach(([x,w,h])=>{s+=box(x,-1.6,w,4,h,0,['#fff','#ece7dc','#fff'])+winFront(x,x+w,2.4,h,false);
    for(let d=0.4;d<w-0.3;d+=1.1)s+=line(P(x+d,2.4,46),P(x+d+0.7,2.4,46),'stroke-width:2')+line(P(x+d,2.4,46),P(x+d,2.4,52))+line(P(x+d+0.7,2.4,46),P(x+d+0.7,2.4,52))});
   return s},
  mobiliario(){const L=[];
   const cordon=y=>{let t='';for(let x=-2.4;x<15.9;x+=0.6)t+=line(P(x,y),P(x,y,13));return t+line(P(-2.4,y,12),P(15.9,y,12))+line(P(-2.4,y,5),P(15.9,y,5))};
   L.push({z:-2.4+4.2+6,s:cordon(4.2)});
   for(let x=-2.4;x<15.9;x+=3.6){const xe=Math.min(x+3.6,15.9);let t='';for(let xx=x;xx<xe;xx+=0.6)t+=line(P(xx,7.8),P(xx,7.8,13));t+=line(P(x,7.8,12),P(xe,7.8,12))+line(P(x,7.8,5),P(xe,7.8,5));L.push({z:x+7.8+0.3,s:t})}
   const e=[12.8,12.0];L.push({z:e[0]+e[1]-0.4,s:box(e[0],e[1],1.2,1.2,30,0,['#e4dfd3','#d9d3c6','#ece7dc'])+(c=>`<path d="M${f1(c[0]-14)},${f1(c[1])} q4,-26 16,-30 q10,-2 12,10 l-4,2 q-2,-6 -8,-4 l2,22 z" fill="#5a4a3a"/><circle cx="${f1(c[0]+2)}" cy="${f1(c[1]-34)}" r="5" fill="#5a4a3a"/>`)(P(e[0]+0.6,e[1]+0.6,30))});
   [[11,14.8],[15,11.6]].forEach(([x,y])=>L.push({z:x+y-0.5,s:banco(x-0.6,y-0.8)}));
   [[1.6,14.2],[7.0,14.6]].forEach(([x,y])=>L.push({z:x+y,s:box(x-0.7,y-0.6,1.4,1.2,12,0,['#e4dfd3','#d9d3c6','#eef0e6'])+tree(x,y)}));
   [[-1.6,9.8],[9.6,9.8],[15.4,9.8]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   return L},
  ambiente(m){const x=1.2+m*4.6,y=5.4,L=[];
   L.push({z:x+y+1.6,s:box(x,y,2.6,1.4,14,6,['#2b303b','#1b1d24','#3b3b3b'])+box(x+0.2,y+0.2,2.2,1.0,4,20,['#efe3b0','#d9c77a','#f6eccb'])
    +[[0.3,0.3],[2.3,0.3],[0.3,1.1],[2.3,1.1]].map(([a,b])=>line(P(x+a,y+b,24),P(x+a,y+b,56))).join('')
    +poly([P(x+0.2,y+0.2,56),P(x+2.4,y+0.2,56),P(x+2.4,y+1.2,56),P(x+0.2,y+1.2,56)],'#c8102e')
    +[0.6,1.0,1.4,1.8].map(d=>line(P(x+d,y+0.7,24),P(x+d,y+0.7,32),'stroke:#fff;stroke-width:2')).join('')});
   [[3.2,0.3],[3.8,1.1],[4.4,0.4]].forEach(([a,b],i)=>{const c=P(x+a,y+b);L.push({z:x+a+y+b,s:person(c[0],c[1],{tunica:1,hood:1,arm:'hold',item:i===1?'':'cirio'})+(i===1?line(P(x+a+0.2,y+b),P(x+a+0.2,y+b,60),'stroke-width:2')+poly([P(x+a+0.2,y+b,44),P(x+a+0.9,y+b,44),P(x+a+0.9,y+b,58),P(x+a+0.2,y+b,58)],'#c8102e'):'')})});
   return L},
  fig:[[1.6,3.2],[12.4,3.3],[4.2,9.0],[9.8,9.0],[6.4,12.6],[14.8,12.8]],bombin:[[15.4,3.1],[1.4,9.1],[8.6,14.4]],gato:[1.2,-0.4,96]},
 /* v0.6: tercer lugar. Glorieta del hospital, turno de mañana. */
 hospital:{barrio:'ensanche',nombre:'Glorieta del hospital',fondo:'fondos/hospital.jpg',color:true,noche:false,turno:'mañana',manana:true,horas:['11:10','11:20','11:30'],
  huecos:{portal_local:[[1.2,0.5],[3.2,0.5],[5.0,0.5]],parque:[[1.6,5.4],[3.8,7.6],[4.6,6.2]],plaza:[[7.6,5.6],[10.4,8.4]],terraza:[[13.4,7.0]],parada:[[6.0,11.0],[8.2,11.0],[10.4,11.0]],calzada:[[0.2,13.1],[4.4,13.1],[8.6,13.1],[12.2,13.1],[-2.2,13.1]]},
  suelo(){let s=poly([P(-2.5,0),P(0,0),P(0,12),P(-2.5,12)],'#ebe6da')+poly([P(0,0),P(16,0),P(16,12),P(0,12)],'#f3efe6');
   s+=poly([P(0.4,3.6),P(5.6,3.6),P(5.6,9.4),P(0.4,9.4)],'#eef0e6');
   for(let i=0;i<34;i++){const x=0.8+((i*37)%48)/10,y=3.9+((i*53)%52)/10;const c=P(x,y);s+=`<path class="ln" style="stroke:#a9ad98" d="M${f1(c[0])},${f1(c[1])} l2,-4 l2,4"/>`}
   s+=line(P(0.4,3.6),P(5.6,3.6),'stroke:#bfb7a5')+line(P(5.6,3.6),P(5.6,9.4),'stroke:#bfb7a5');
   for(let x=6.4;x<13;x+=1.2)s+=line(P(x,4.2),P(x,10),'stroke:#ded7c7');
   s+=poly([P(12.6,5.8),P(16,5.8),P(16,8.6),P(12.6,8.6)],'#e7e2d6');
   s+=road();for(let k=0;k<6;k++){const y=12.25+k*0.55;s+=poly([P(6.9,y),P(8.3,y),P(8.3,y+0.3),P(6.9,y+0.3)],'#fff')}
   return s},
  edificios(){let s=box(-2.6,0,2.6,12,110,0,['#fff','#ece7dc','#fff'])+winSide(0,12,0,110,false);
   s+=box(0,-3,5.8,3,90)+winFront(0,5.8,0,90,false);
   s+=poly([P(0.8,0,0),P(1.6,0,0),P(1.6,0,22),P(0.8,0,22)],'#e4dfd3')+poly([P(2.8,0,0),P(3.6,0,0),P(3.6,0,22),P(2.8,0,22)],'#e4dfd3')+poly([P(4.6,0,0),P(5.4,0,0),P(5.4,0,22),P(4.6,0,22)],'#e4dfd3');
   s+=box(6,-4,10,4,124)+winFront(6,16,0,124,false);
   s+=poly([P(8.6,0,0),P(11.4,0,0),P(11.4,0,26),P(8.6,0,26)],'#d9d3c6');
   s+=sign(8.4,0,40,'HOSPITAL',15);
   const cr=P(13.6,0,40);s+=`<path class="ln" style="stroke:#c8102e;stroke-width:5" d="M${f1(cr[0]-9)},${f1(cr[1])} h18 M${f1(cr[0])},${f1(cr[1]-9)} v18"/>`;
   const hp=P(10.2,-2,124);s+=`<ellipse cx="${f1(hp[0])}" cy="${f1(hp[1])}" rx="34" ry="17" fill="#e7e2d6"/><text x="${f1(hp[0]-6)}" y="${f1(hp[1]+6)}" font-size="16" font-weight="800">H</text>`;
   s+=box(13.2,3.6,2.6,1.8,32,0,['#fff','#e4dfd3','#f0ece2'])+sign(13.3,5.4,24,'CAFETERÍA',8);
   return s},
  mobiliario(){const L=[];
   L.push({z:16.6,s:marquesina(5.6,10.6,5.8)+poly([P(5.0,10.1,8),P(11.2,10.1,8),P(11.2,10.1,38),P(5.0,10.1,38)],'#f0ece2')});
   [[13.0,6.4],[14.6,6.6],[15.3,7.6]].forEach(([x,y])=>L.push({z:x+y,s:mesa(x,y)}));
   [[1.6,5.4],[3.8,7.6]].forEach(([x,y])=>L.push({z:x+y-1.3,s:banco(x-0.6,y-0.8)}));
   [[0.9,8.8],[4.9,4.2],[2.7,9.0]].forEach(([x,y])=>L.push({z:x+y,s:tree(x,y)}));
   [[7.6,5.6],[10.4,8.4]].forEach(([x,y])=>{L.push({z:x+y+0.6,s:farola(x+1.0,y-0.4)});L.push({z:x+y+1.7,s:KIT.buzon(x+1.4,y+0.1)});L.push({z:x+y-0.8,s:KIT.panel(x+0.2,y-1.0)})});
   [[0.6,11.6],[15.4,11.6]].forEach(([x,y])=>L.push({z:x+y,s:farola(x,y)}));
   return L},
  fig:[[6.4,3.0],[11.8,4.8],[9.0,7.0],[2.4,10.4],[12.2,9.6],[6.8,8.8]],bombin:[[15.4,2.6],[0.6,10.8],[11.6,6.2]],gato:[1.0,-1.6,90]}
};
const FALLBACK={plaza:['parque','plazoleta','explanada','patio'],parque:['plaza'],parada:['plaza'],terraza:['plaza'],recorrido:['plaza'],monumento:['plaza'],
 plazoleta:['plaza'],explanada:['plaza'],patio:['plaza'],puesto:['plaza'],descampado:['solar','plaza'],solar:['descampado','plaza'],pista:['plaza'],barra:['plaza'],reservado:['plaza'],cruce:['plaza'],gasolinera:['plaza'],anden:['plaza'],chatarreria:['solar'],calzada_y:['aparcamiento'],aparcamiento:['calzada_y'],portal_x:['portal_local'],portal_local:['portal_x'],canina:['parque'],estanque:['parque'],obra:['calzada'],caseta:['plaza'],entrada:['plaza'],skate:['plaza']};
let DISTRITOS=[
 {id:'estacion',lugar:'estacion',ids:['36.10-B','37.2-A','37.2-B','36.6-A','37.4-B','36.5-A','36.5-B','37.17-A','37.17-B','36.8-B','36.11-B','37.14-A','37.7-B','S-37.2','S-36.5','S-37.6','S-36.14'],seed:5101},
 {id:'rio',lugar:'rio',ids:['36.10-A','36.6-B','37.4-A','36.5-C','37.16-A','37.16-B','37.6-A','36.3-A','36.8-A','36.11-A','37.5-B','36.18-B','S-37.4','S-37.16','S-37.17','S-36.8','S-37.15'],seed:7203},
 {id:'hospital',lugar:'hospital',ids:['35.4-A','35.4-B','37.6-B','36.3-B','36.16-A','36.16-B','37.13-A','37.13-B','36.18-A','37.5-A','S-36.3','S-36.16','S-36.11','S-36.18'],seed:9307},
 {id:'procesion',lugar:'procesion',ids:['36.1-A','36.1-B','36.1-C','36.14-A','37.15-A','37.7-A','S-36.1','S-37.14','S-37.7'],seed:4411}
];

/* ---------- composición ---------- */
function place(items,seed,lug){const r=rng(seed),free={};for(const k in lug.huecos)free[k]=lug.huecos[k].map(p=>p.slice());const out=[];
 for(const v of items){let slot=null;for(const t of [v.hueco,...(FALLBACK[v.hueco]||[])]){if(free[t]&&free[t].length){slot=free[t].splice(Math.floor(r()*free[t].length),1)[0];break}}
  if(!slot)continue;const k=v.beats.length;const s=v.inicio!=null?v.inicio:k>=3?0:k===2?(out.filter(o=>o.v.beats.length===2).length%2):[0,1,2][out.length%3];out.push({v,slot,s})}
 return out}
const FIG=[{c:'Vuelve a casa con la compra.',i:'—Buenas. Vengo del mercado.'},{c:'Hace footing.',i:'—Perdón, que llevo prisa.'},{c:'Lee el periódico de pie.',i:'—Aquí, mirando cómo está todo.'},{c:'Empuja un carro con paquetes.',i:'—Me quedan veinte entregas.'},{c:'Pasean de la mano.',i:'—Vamos al cine.'}];
function figuracion(seed,lug){const r=rng(seed+7),out=[];
 FIG.forEach((f,i)=>{const sp=lug.fig[i%lug.fig.length];out.push({id:'fig'+i,f,ms:[0,1,2].filter(()=>r()>0.25),pos:[0,1,2].map(m=>[sp[0]+(r()-0.5)*1.2,sp[1]+(r()-0.5)*0.8]),o:{hair:r()>0.5,flip:r()>0.5,arm:['none','hold','phone'][Math.floor(r()*3)]}})});
 out.push({id:'bombin',f:{c:'Con bombín y paraguas. Parece que te mira.',i:'—Buenas, agente. Yo no estoy aquí. Nunca estoy aquí.'},ms:[0,1,2],pos:lug.bombin,o:{bowler:1}});
 return out}
/* v0.16: cada viñeta declara las leyes que hacen falta para resolverla (campo «leyes»). Solo sale si están todas
   activas. Hoy solo hay una ley; el botón «DLC» para activarlas llegará con la segunda. */
const KLEY='inv.leyes';
const leyesActivas=()=>{const g=load(KLEY,null);const A=new Set((g||LEYES).filter(l=>DLCS[l]));return A.size?A:new Set(LEYES)};
const vActiva=(v,A=leyesActivas())=>(v.leyes||['lopsc']).every(l=>A.has(l));
function buildMission(tipo,did){
 const A=leyesActivas(),all=VIN.filter(v=>vActiva(v,A)),byId=Object.fromEntries(all.map(v=>[v.id,v]));
 if(tipo==='distrito'){const D=DISTRITOS.find(d=>d.id===did),lug=LUGARES[D.lugar];
  /* v0.16 (decisión 21): lo cerrado en servicios anteriores, bien o mal, ya no sale. Se coloca todo y luego se quita,
     para que lo que queda no cambie de sitio entre patrullas. */
  const p=progs[did],cerr=new Set([...p.res,...p.quem]);
  return {tipo,did,lug,nombre:lug.nombre,seed:D.seed,items:place(D.ids.map(i=>byId[i]).filter(Boolean),D.seed,lug).filter(pl=>!cerr.has(pl.v.id))}}
 /* v0.17 (decisión 21): repaso. Casos ya cerrados (bien o mal) en una lámina nueva: otro lugar y otra colocación,
    para no responder de memoria. No da estrellas ni saca nada de la cola; los fallos sí van a la cola. */
 if(tipo==='repaso'){const seed=Date.now()%100000,r=rng(seed),cerr=cerrados(),pool=all.filter(v=>cerr.has(v.id));
  const cabeR=(v,lid)=>(!v.lugares||v.lugares.includes(lid))&&[v.hueco,...(FALLBACK[v.hueco]||[])].some(t=>LUGARES[lid].huecos[t]&&LUGARES[lid].huecos[t].length);
  const lids=shuffle(Object.keys(LUGARES).filter(l=>!LUGARES[l].comisaria),r);
  const cuenta=lid=>place(pool.filter(v=>cabeR(v,lid)),seed,LUGARES[lid]).length;
  /* Lámina nueva: se evitan los lugares de donde vienen los casos, salvo que ningún otro aloje al menos tres. */
  const casa=new Set(DISTRITOS.filter(d=>d.ids.some(i=>cerr.has(i))).map(d=>d.lugar));
  const otros=lids.filter(l=>!casa.has(l)),mejor=L=>L.reduce((b,l)=>cuenta(l)>cuenta(b)?l:b,L[0]);
  let lid=otros.length?mejor(otros):null;if(!lid||cuenta(lid)<Math.min(3,pool.length))lid=mejor(lids);const lug=LUGARES[lid];
  const elegidos=shuffle(pool.filter(v=>cabeR(v,lid)),r).slice(0,REPASO_MAX);
  return {tipo,lug,nombre:'Repaso · '+lug.nombre,seed,items:place(elegidos,seed,lug)}}
 const cola=load(KC,[]);const seed=Date.now()%100000,r=rng(seed);const used=new Set(),items=[];
 const grupos={};cola.forEach(c=>{(grupos[c.regla+'|'+c.tipo]=grupos[c.regla+'|'+c.tipo]||[]).push(c.vid)});
 /* v0.6: algunas viñetas están atadas a un lugar (campo «lugares»). Se elige el lugar que puede alojar más rescates. */
 const cabe=(v,lid)=>(!v.lugares||v.lugares.includes(lid))&&[v.hueco,...(FALLBACK[v.hueco]||[])].some(t=>LUGARES[lid].huecos[t]&&LUGARES[lid].huecos[t].length);
 const lids=shuffle(Object.keys(LUGARES).filter(l=>!LUGARES[l].comisaria),r);const cubre=lid=>Object.keys(grupos).filter(key=>{const [rg,tp]=key.split('|');return all.some(v=>v.regla===rg&&v.tipo===tp&&cabe(v,lid))}).length;
 const lid=lids.reduce((b,l)=>cubre(l)>cubre(b)?l:b,lids[0]);const lug=LUGARES[lid];
 for(const key in grupos){const [rg,tp]=key.split('|');const fall=grupos[key];
  const ok=all.filter(v=>v.regla===rg&&v.tipo===tp&&cabe(v,lid));
  let cands=ok.filter(v=>!fall.includes(v.id));if(!cands.length)cands=ok;
  const v=cands[Math.floor(r()*cands.length)];if(v&&!used.has(v.id)){used.add(v.id);items.push(v)}}
 const hall=all.filter(v=>v.tipo==='hallazgo'&&cabe(v,lid)),sen=all.filter(v=>v.tipo==='senuelo'&&cabe(v,lid));
 shuffle(sen.filter(v=>!used.has(v.id)),r).slice(0,2).forEach(v=>{used.add(v.id);items.push(v)});
 shuffle(hall.filter(v=>!used.has(v.id)&&!cola.some(c=>c.regla===v.regla)),r).slice(0,2).forEach(v=>items.push(v));
 return {tipo:'rescate',lug,nombre:'Rescate · '+lug.nombre,seed,items:place(shuffle(items,r),seed,lug)}}

const REPASO_MAX=10;
const cerrados=()=>{const c=new Set();DISTRITOS.forEach(d=>{const p=progs[d.id];[...p.res,...p.quem].forEach(i=>c.add(i))});return c};
/* ---------- estado ---------- */
const KC='inv5.cola',KP=did=>'inv5.distrito.'+did;
let st=null,progs={};DISTRITOS.forEach(d=>progs[d.id]=load(KP(d.id),{res:[],quem:[],sup:false}));
const svg=document.getElementById('scene'),panel=document.getElementById('panel');
const prog=()=>st.mis.tipo==='distrito'?progs[st.mis.did]:null;
const plOf=id=>st.mis.items.find(p=>p.v.id===id);
function visibleBeat(pl,m){const v=pl.v,b=m-pl.s,k=v.beats.length;if(b<0)return -1;if(b<k)return b;return v.duracion==='continuo'?k-1:-1}
const actM=pl=>pl.v.duracion==='instantaneo'?pl.s+(pl.v.acto??(pl.v.beats.length-1)):null;
function isActAt(pl,m){if(pl.v.duracion==='instantaneo')return m===actM(pl);return visibleBeat(pl,m)>=0}
const isFig=k=>k.startsWith('fig')||k==='bombin';
const figOf=k=>st.figs.find(f=>f.id===k);
const prevOf=k=>{const p=prog();if(!p||isFig(k))return null;return p.res.includes(k)?'res':p.quem.includes(k)?'quem':null};
const H=m=>st.mis.lug.horas[m];

/* ---------- render ---------- */
const NOCHE=[['#f3efe6','#1b1d24'],['#f6f2ea','#1b1d24'],['#ebe6da','#15171d'],['#e7e2d6','#23262f'],['#eef0e6','#1a2320'],['#dfe6ea','#172029'],['#d9d3c6','#2b2e38'],['#e4dfd3','#2e313b'],['#ece7dc','#262933'],['#f0ece2','#2a2d36'],['#fff','#20232b'],['#161616','#e9e4d8'],['#efe3b0','#d9c77a'],['#3b3b3b','#9a9a9a'],['#2b303b','#8fa3c8'],['#bfb7a5','#3a3d47'],['#ded7c7','#30333c'],['#a9ad98','#3d4a42']];
const MANANA=[['#f3efe6','#fbf6e4'],['#f6f2ea','#fdf9ec'],['#ebe6da','#f4ecd5'],['#e7e2d6','#f1e7cd'],['#eef0e6','#e2edcf'],['#a9ad98','#93a77c'],['#ded7c7','#e9dcc0'],['#e4dfd3','#efe4c9'],['#ece7dc','#f6eed9']];
const PIEDRA=[['#ebe6da','#e8dcc4'],['#e4dfd3','#ddcfb2'],['#d9d3c6','#cdbd9c'],['#f3efe6','#f1e6cf'],['#ece7dc','#ece0c7'],['#e7e2d6','#e6d8bd']];
function night(s){const pal=st.mis.lug.noche?NOCHE:st.mis.lug.manana?MANANA:st.mis.lug.pal==='piedra'?PIEDRA:null;if(!pal)return s;return s.replace(/#[0-9a-f]{3,6}\b/gi,c=>{const r=pal.find(p=>p[0]===c.toLowerCase());return r?r[1]:c})}
function stampSVG(c,fill,txt,fs){return `<circle r="12" fill="${fill}" style="stroke:${c};stroke-width:2.2"/><text y="${fs>9?4:3}" text-anchor="middle" font-size="${fs}" font-weight="800" style="fill:${c}">${txt}</text>`}
function stamp(k,b){const e=st.exp[k],pv=prevOf(k);let g='';
 if(pv==='res')g=stampSVG('#1f6f4a','rgba(31,111,74,.2)','✓',11);
 else if(pv==='quem')g=stampSVG('#8a8478','rgba(0,0,0,.08)','COLA',7);
 else if(e){if(e.locked)g=stampSVG('#1f6f4a','rgba(31,111,74,.2)','✓',11);else if(e.tipo==='sin')g=stampSVG(st.mis.lug.noche?'#e9e4d8':'#161616','rgba(127,127,127,.12)','SIN',8);else g=stampSVG('#c8102e','rgba(200,16,46,.12)',H(e.m),7.5)}
 return g?`<g transform="translate(${f1(b[0]+b[2]-4)},${f1(b[1]+6)}) rotate(-14)" pointer-events="none">${g}</g>`:''}
function hitbox(pp){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pp.forEach(p=>{x0=Math.min(x0,p[0]);y0=Math.min(y0,p[1]);x1=Math.max(x1,p[0]);y1=Math.max(y1,p[1])});return [x0-15,y0-48,x1-x0+30,y1-y0+54]}
function drawEl(el,ax,ay,over){const [t,dx,dy,o]=el;const x=ax+dx,y=ay+dy;
 if(t==='p'){const c=P(x,y,(o&&o.z)||0);return {s:person(c[0],c[1],o||{}),pp:[c]}}
 if(t==='bocadillo'){const c=P(x,y);if(over)over.push(bubble(c[0]+4,c[1]-44,o.t));return {s:'',pp:[]}}
 return {s:KIT[t]?KIT[t](x,y,o||{}):'',pp:anchorPts(t,x,y)}}
function drawPl(pl,m,over){const bi=visibleBeat(pl,m);if(bi<0)return null;let s='',pp=[];
 pl.v.dibujo[bi].forEach(el=>{const r=drawEl(el,pl.slot[0],pl.slot[1],over);s+=r.s;pp=pp.concat(r.pp)});
 if(!pp.length)pp=[P(pl.slot[0],pl.slot[1])];return {s,pp}}
function figPos(f,m){return f.pos[m]}
function ghosts(){const k=st.sel;if(!k)return '';let g='',marks=[];
 for(let m=0;m<3;m++){if(m===st.m)continue;
  if(isFig(k)){const f=figOf(k);if(!f.ms.includes(m))continue;const p=figPos(f,m),c=P(p[0],p[1]);g+=person(c[0],c[1],f.o);marks.push([m,c])}
  else{const pl=plOf(k);const r=drawPl(pl,m,null);if(!r)continue;g+=r.s;marks.push([m,r.pp[0]])}}
 if(!marks.length)return '';
 let cur=null;if(isFig(k)){const f=figOf(k);if(f.ms.includes(st.m)){const p=figPos(f,st.m);cur=P(p[0],p[1])}}else{const r=drawPl(plOf(k),st.m,null);if(r)cur=r.pp[0]}
 const all=[...marks,...(cur?[[st.m,cur]]:[])].sort((a,b)=>a[0]-b[0]);
 const path=all.length>1?`<path d="M${all.map(a=>f1(a[1][0])+','+f1(a[1][1]-14)).join(' L')}" style="fill:none;stroke:#c8102e;stroke-width:1.6;stroke-dasharray:4 4"/>`:'';
 const labs=marks.map(([m,c])=>`<g transform="translate(${f1(c[0]-16)},${f1(c[1]+4)})"><rect width="32" height="14" rx="2" fill="#c8102e"/><text x="16" y="10.5" text-anchor="middle" font-size="9" font-weight="800" style="fill:#fff">${H(m)}</text></g>`).join('');
 return `<g pointer-events="none"><g opacity="0.22">${night(g)}</g>${path}${labs}</g>`}
function render(){
 const m=st.m,lug=st.mis.lug;const L=lug.fondo?[]:lug.mobiliario().slice();if(lug.ambiente)L.push(...lug.ambiente(m));const over=[];let body='',stamps='';
 st.mis.items.forEach(pl=>{const r=drawPl(pl,m,over);if(pl.v.fijo)L.push({z:pl.slot[0]+pl.slot[1]-0.6,s:pl.v.fijo.map(el=>drawEl(el,pl.slot[0],pl.slot[1],null).s).join('')});
  if(!r)return;L.push({z:pl.slot[0]+pl.slot[1]+0.5,s:r.s,k:pl.v.id,pp:r.pp})});
 st.figs.forEach(f=>{if(!f.ms.includes(m))return;const p=figPos(f,m);const c=P(p[0],p[1]);L.push({z:p[0]+p[1],s:person(c[0],c[1],f.o),k:f.id,pp:[c]})});
 L.sort((a,b)=>a.z-b.z);
 L.forEach(it=>{if(it.k){const b=hitbox(it.pp);body+=`<g class="hit${st.sel===it.k?' sel':''}" data-k="${it.k}">${it.s}<rect class="hb" x="${f1(b[0])}" y="${f1(b[1])}" width="${f1(b[2])}" height="${f1(b[3])}" rx="4"/></g>`;stamps+=stamp(it.k,b)}else body+=it.s});
 const g=lug.gato,cat=P(g[0]+m*0.8,g[1]+m*0.3,g[2]);
 const catS=`<g transform="translate(${f1(cat[0])},${f1(cat[1])})"><ellipse cx="0" cy="-5" rx="8" ry="5" fill="#161616"/><circle cx="7" cy="-11" r="4.5" fill="#161616"/><path d="M4.5,-14 l1,-4 l2,3 M8.5,-14 l2,-4 l1,4" fill="#161616"/></g>`;
 svg.classList.toggle('night',!!lug.noche);document.getElementById('stage').classList.toggle('night',!!lug.noche);document.getElementById('stage').classList.toggle('manana',!!lug.manana);
 svg.innerHTML=night(st.STATIC+body+catS)+ghosts()+over.join('')+stamps;
 document.getElementById('mlabel').textContent=st.mis.nombre+' · '+H(m);
 document.getElementById('t').value=m;
 document.getElementById('tlab').innerHTML=[0,1,2].map(i=>{const n=Object.values(st.exp).filter(e=>e.m===i).length;return `<button data-m="${i}" class="${i===m?'on':''}">${H(i)}<span class="dots">${'●'.repeat(n)}</span></button>`}).join('');
 const n=Object.keys(st.exp).length;const p=prog();
 document.getElementById('seals').textContent=(p&&p.sup?'Distrito superado · ':'')+(n?`Sellos: ${n}`:'');
 document.getElementById('ttl').textContent=st.mis.nombre;
}

/* ---------- expediente ---------- */
const ramaDe=e=>{const D=e&&DLCS[e.ley];return D&&e.via?(D.expediente.ramas[e.via]||[]).filter(p=>!p.banco||(D[p.banco]&&D[p.banco].length)):[]};
const opsDe=(p,v)=>p.ops==='vineta'?((v.opciones&&v.opciones[p.id])||[]):p.ops;
const acepta=(sol,x)=>sol==null?true:Array.isArray(sol)?sol.includes(x):sol===x;
function complete(k){const e=st.exp[k];if(!e)return false;if(e.tipo==='sin')return true;if(!e.ley||!e.via)return false;return ramaDe(e).every(p=>e.r[p.id]!=null)}
function verdict(k){const e=st.exp[k];if(!e)return null;if(isFig(k))return e.tipo==='inf'?'improcedente':'neutro';
 const pl=plOf(k),v=pl.v;
 if(e.tipo==='sin')return v.tipo==='senuelo'?'ok':'habia';
 if(v.tipo==='senuelo')return 'senuelo';
 if(!isActAt(pl,e.m))return 'momento';
 if(!complete(k))return 'incompleto';
 if(e.ley!==v.ley||e.via!==v.sol.via)return 'mal';
 return ramaDe(e).every(p=>p.banco?e.r[p.id]===e.bk[p.id].ok:acepta(v.sol[p.id],e.r[p.id]))?'ok':'mal'}
let tt;function toast(t){const el=document.getElementById('toast');el.textContent=t;el.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),2400)}
function optBtns(set,val,key,dis){return `<div class="opts">${set.map(o=>`<button class="opt${o===val?' on':''}" data-f="${key}" data-v="${o}"${dis?' disabled':''}>${o}</button>`).join('')}</div>`}
const LUG={recorrido:'Junto al recorrido',monumento:'En el monumento',parque:'En el parque',plaza:'En la explanada',terraza:'En la terraza',portal_local:'Junto a los portales',parada:'En la parada',calzada:'En la calle'};
function panelHTML(){
 const k=st.sel,m=st.m;
 if(!k)return `<h2>Ficha</h2><p class="empty">Toca a cualquier persona de la lámina. Si mueves el deslizador con alguien seleccionado, verás en rojo su <strong>rastro</strong> por los otros pases.</p><p class="empty">Sellos puestos: <strong>${Object.keys(st.exp).length}</strong>.</p>`;
 let name,cap,info,vis;
 if(isFig(k)){const f=figOf(k);vis=f.ms.includes(m);name='Transeúnte';cap=vis?f.f.c:null;info=['voz',f.f.i]}
 else{const pl=plOf(k);const bi=visibleBeat(pl,m);vis=bi>=0;const ht=Object.keys(st.mis.lug.huecos).find(t=>st.mis.lug.huecos[t].some(p=>p===pl.slot||(p[0]===pl.slot[0]&&p[1]===pl.slot[1])));name=LUG[ht]||'En la calle';cap=vis?pl.v.beats[bi]:null;info=[pl.v.info.tipo,pl.v.info.texto]}
 if(isFig(k))name=LUG.plaza;
 const inf=st.rev[k]?info:null,pv=prevOf(k),e=st.exp[k];
 let s=`<div class="ph"><h2>${esc(name)}</h2><button class="opt" id="hide">Ocultar</button></div><p class="cap">${vis?esc(cap):`<em>A las ${H(m)} no está a la vista. Mira su rastro en rojo.</em>`}</p>`;
 if(inf){const lab={voz:'Dice',radio:'Radio · central',doc:'Documentación'}[inf[0]];s+=`<div class="info ${inf[0]}"><div class="k">${lab}</div>${esc(inf[1])}</div>`}
 const can=!st.closed&&!pv&&vis&&!e;
 s+=`<div class="row">${inf?'':`<button class="btn ghost" id="inv"${st.closed?' disabled':''}>Investigar</button>`}${can?`<button class="btn" id="seal">Sello: infracción</button><button class="btn ghost" id="sealSin">Sello: ${esc(sinTxt().replace(/^Sin/,'sin'))}</button>`:''}</div>`;
 if(pv==='res')s+=`<p class="lock">✓ Resuelto en un servicio anterior.</p>`;
 if(pv==='quem')s+=`<p class="hint">Fallado en un servicio anterior. Está en la cola: vuelve en un rescate, con otra escena.</p>`;
 if(e&&e.tipo==='sin')s+=`<div class="exp"><h3>${esc(sinTxt())} · sellado a las ${H(e.m)} ${e.locked?'<span class="lock">✓ Confirmado</span>':`<button class="opt" id="unseal">Retirar sello</button>`}</h3><p class="hint">Has decidido que aquí no hay infracción${multiLey()?' de ninguna de las leyes activas':' de esta ley'}.</p></div>`;
 else if(e){const Lk=e.locked;s+=`<div class="exp"><h3>Expediente · sellado a las ${H(e.m)} ${Lk?'<span class="lock">✓ Confirmado</span>':`<button class="opt" id="unseal">Retirar sello</button>`}</h3>`;
  /* v0.19: los pasos salen del expediente del DLC. Con varias leyes activas, el primero es la norma (decisión 9). */
  let n=1;const paso=(q,html)=>{s+=`<div class="step"><div class="q">${n++} · ${esc(q)}</div>${html}</div>`};
  if(multiLey())paso('¿Qué norma?',`<div class="opts">${[...leyesActivas()].map(l=>`<button class="opt${e.ley===l?' on':''}" data-f="ley" data-v="${l}"${Lk?' disabled':''}>${esc(DLCS[l].ley.nombre)}</button>`).join('')}</div>`);
  if(e.ley){const X=DLCS[e.ley].expediente;
   paso(X.via.q,`<div class="opts">${Object.entries(X.via.ops).map(([key,lab])=>`<button class="opt${e.via===key?' on':''}" data-f="via" data-v="${key}"${Lk?' disabled':''}>${esc(lab)}</button>`).join('')}</div>`);
   if(e.via)for(const p of ramaDe(e)){
    if(p.banco){const B=e.bk[p.id];paso(B.q,`<div class="opts">${B.ops.map((o,i)=>`<button class="opt${o===e.r[p.id]?' on':''}" data-f="${p.id}" data-i="${i}"${Lk?' disabled':''}>${esc(o)}</button>`).join('')}</div>`)}
    else paso(p.q,`<div class="opts">${opsDe(p,plOf(k).v).map(o=>`<button class="opt${o===e.r[p.id]?' on':''}" data-f="${p.id}" data-v="${esc(o)}"${Lk?' disabled':''}>${esc(o)}</button>`).join('')}</div>`);
    if(e.r[p.id]==null)break}}
  if(!Lk&&!st.closed)s+=`<p class="hint">${complete(k)?'Expediente completo. Se corrige al cerrar el servicio.':'Rellena el expediente hasta el final.'}</p>`;
  s+='</div>'}
 return s}
function showPanel(){panel.innerHTML=panelHTML();panel.classList.toggle('open',!!st.sel)}
panel.addEventListener('click',ev=>{const k=st.sel;const b=ev.target.closest('button');if(!b||!k)return;
 if(b.id==='hide')st.sel=null;
 else if(b.id==='inv'){st.rev[k]=1}
 else if(b.id==='seal'){const A=[...leyesActivas()];st.exp[k]={tipo:'inf',ley:A.length===1?A[0]:null,via:null,r:{},bk:{},m:st.m,t:Date.now()}}
 else if(b.id==='sealSin')st.exp[k]={tipo:'sin',m:st.m,t:Date.now()};
 else if(b.id==='unseal')delete st.exp[k];
 else if(b.dataset.f){const e=st.exp[k];if(!e||e.locked)return;const f=b.dataset.f,v=b.dataset.v;
  if(f==='ley'){if(e.ley!==v){e.ley=v;e.via=null;e.r={};e.bk={}}}
  else if(f==='via'){if(e.via!==v){e.via=v;e.r={};e.bk={};
    /* Pasos de «banco»: se sortea una pregunta del banco del DLC (p. ej., el art. 45 tras la vía penal), distinta cada
       vez, para que no se conteste de memoria. Sale al elegir la vía, se acierte o no: no es una pista. */
    const D=DLCS[e.ley],art=plOf(k).v.regla.split('.')[0];
    ramaDe(e).filter(p=>p.banco&&D[p.banco]&&D[p.banco].length).forEach(p=>{const q=D[p.banco][Math.floor(Math.random()*D[p.banco].length)];
     e.bk[p.id]={id:q.id,q:q.q.replace('{art}',art),ok:q.ok,cita:q.cita,ops:shuffle([q.ok,...q.mal],Math.random)}})}}
  else if(b.dataset.i!=null&&e.bk[f])e.r[f]=e.bk[f].ops[+b.dataset.i];
  else{e.r[f]=v;const R=ramaDe(e),i=R.findIndex(p=>p.id===f);R.slice(i+1).forEach(p=>{delete e.r[p.id]})}}
 else return;
 render();showPanel()});

/* ---------- lienzo ---------- */
let vb={x:0,y:0,w:W0,h:H0};
/* En pantallas estrechas hay dos encuadres: «lectura» (franja central, figuras legibles) y «entera» (toda la lámina).
   El botón ⤢ alterna entre los dos. En pantallas anchas siempre se ve entera. */
let vistaEntera=false;
function fitVB(){const r=svg.getBoundingClientRect();if(!r.width)return;const asp=r.height/r.width;const narrow=r.width<700&&!vistaEntera;
 const w=narrow?540:Math.max(W0,H0/asp);const cx=narrow?P(7.5,7)[0]:W0/2,cy=narrow?P(7.5,7)[1]-30:H0/2;vb={x:cx-w/2,w,h:w*asp,y:0};vb.y=cy-vb.h/2;apply()}
function apply(){svg.setAttribute('viewBox',`${f1(vb.x)} ${f1(vb.y)} ${f1(vb.w)} ${f1(vb.h)}`)}
function toSvg(cx,cy){const r=svg.getBoundingClientRect();const s=r.width/vb.w;return {x:vb.x+(cx-r.left)/s,y:vb.y+(cy-r.top)/s}}
function zoomAt(cx,cy,f){const p=toSvg(cx,cy);const nw=Math.min(1600,Math.max(240,vb.w/f));const k=nw/vb.w;vb.x=p.x-(p.x-vb.x)*k;vb.y=p.y-(p.y-vb.y)*k;vb.w=nw;vb.h*=k;apply()}
const ptr=new Map();let moved=false,pinch=null,last=null;
svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size===1){moved=false;last=[e.clientX,e.clientY]}if(ptr.size===2){const [a,b]=[...ptr.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])};moved=true}});
svg.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size===2&&pinch){const [a,b]=[...ptr.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);zoomAt((a[0]+b[0])/2,(a[1]+b[1])/2,d/pinch.d);pinch.d=d;return}
 if(ptr.size===1&&last){const dx=e.clientX-last[0],dy=e.clientY-last[1];if(Math.abs(dx)+Math.abs(dy)>4||moved){moved=true;svg.classList.add('grab');const s=svg.getBoundingClientRect().width/vb.w;vb.x-=dx/s;vb.y-=dy/s;apply();last=[e.clientX,e.clientY]}}});
function endPtr(e){if(!ptr.has(e.pointerId))return;ptr.delete(e.pointerId);svg.classList.remove('grab');if(ptr.size<2)pinch=null;
 if(ptr.size===0&&!moved&&e.type==='pointerup'){st.sel=elegir(e.clientX,e.clientY);render();showPanel()}
 if(ptr.size===1)last=[...ptr.values()][0]}
/* v0.9: el toque se resuelve por cercanía, no por lo que esté dibujado encima.
   Entre todas las zonas que contienen el punto gana la de centro más cercano; tocar otra vez
   en el mismo sitio pasa a la siguiente candidata. Así ningún caso queda tapado por otro o por un árbol. */
let ultimoToque=null;
function elegir(cx,cy){const pt=svg.createSVGPoint();pt.x=cx;pt.y=cy;const q=pt.matrixTransform(svg.getScreenCTM().inverse());
 const c=[...svg.querySelectorAll('.hit')].map(g=>{const r=g.querySelector('rect.hb');const x=+r.getAttribute('x'),y=+r.getAttribute('y'),w=+r.getAttribute('width'),h=+r.getAttribute('height');
  return {k:g.dataset.k,dentro:q.x>=x&&q.x<=x+w&&q.y>=y&&q.y<=y+h,d:Math.hypot(q.x-(x+w/2),q.y-(y+h/2))}}).filter(o=>o.dentro).sort((a,b)=>a.d-b.d).map(o=>o.k);
 const mismo=ultimoToque&&Math.hypot(cx-ultimoToque[0],cy-ultimoToque[1])<10;ultimoToque=[cx,cy];
 if(!c.length)return null;const i=c.indexOf(st.sel);return mismo&&i>=0&&c.length>1?c[(i+1)%c.length]:c[0]}
svg.addEventListener('pointerup',endPtr);svg.addEventListener('pointercancel',endPtr);
svg.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey)zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*0.01));else{const s=svg.getBoundingClientRect().width/vb.w;vb.x+=e.deltaX/s;vb.y+=e.deltaY/s;apply()}},{passive:false});
const stg=document.getElementById('stage');
document.getElementById('zin').onclick=()=>{const r=stg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1.3)};
document.getElementById('zout').onclick=()=>{const r=stg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,1/1.3)};
document.getElementById('zfit').onclick=()=>{const estrecha=svg.getBoundingClientRect().width<700;vistaEntera=estrecha?!vistaEntera:false;fitVB();
 if(estrecha)toast(vistaEntera?'Lámina entera':'Vista de lectura')};
new ResizeObserver(()=>{const r=svg.getBoundingClientRect();if(!r.width)return;const c=vb.y+vb.h/2;vb.h=vb.w*r.height/r.width;vb.y=c-vb.h/2;apply()}).observe(svg);

/* ---------- tiempo y menú ---------- */
function setM(m){st.m=m;render();showPanel()}   /* la selección se mantiene entre pases */
document.getElementById('t').addEventListener('input',e=>setM(+e.target.value));
document.getElementById('tlab').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setM(+b.dataset.m)});
document.addEventListener('keydown',e=>{if(document.querySelector('.ov.show'))return;if(e.key==='ArrowRight'&&st.m<2)setM(st.m+1);if(e.key==='ArrowLeft'&&st.m>0)setM(st.m-1);if(e.key==='Escape'){st.sel=null;render();showPanel()}});
/* v0.20: solo cuentan los casos de los DLC activos. */
const idsAct=D=>{const A=leyesActivas();return D.ids.filter(i=>{const v=VBY[i];return v&&vActiva(v,A)})};
function pendientes(did){const D=DISTRITOS.find(d=>d.id===did),p=progs[did],c=new Set([...p.res,...p.quem]);return idsAct(D).filter(i=>!c.has(i)).length}
/* v0.20: un escenario con menos de PASA infracciones activas se supera resolviéndolas todas. */
const pasaDe=did=>{const D=DISTRITOS.find(d=>d.id===did);return Math.max(1,Math.min(PASA,idsAct(D).filter(i=>!i.startsWith('S-')).length))};
const hallRes=did=>progs[did].res.filter(id=>!id.startsWith('S-')).length;
/* v0.13 (decisión 18): lugares ya dibujados que aún no tienen casos. Se ven en la Comisaría y no se pueden patrullar. */
/* v0.14-0.15 (decisión 20): seis barrios de cuatro escenarios y la comisaría, en el mapa de la ciudad. */
const BARRIOS=[
 {id:'casco',nombre:'Casco Viejo',z:[5,10,9,12],desc:'Calles estrechas, bares hasta tarde y procesiones. Ocio nocturno y vida de vecindario.'},
 {id:'ribera',nombre:'La Ribera',z:[0,12,3.4,5.4],desc:'El paseo del río, el mercadillo y los puentes. Espacio público, venta ambulante y tráfico de avenida.'},
 {id:'ensanche',nombre:'El Ensanche',z:[0,4.6,5.8,12],desc:'Estación, hospital, colegio y la gran rotonda. Tráfico, servicios públicos y menores.'},
 {id:'extrarradio',nombre:'Extrarradio',z:[6.2,12,0,3],desc:'Polígono, subestación, aparcamientos y punto limpio. Naves, infraestructuras y lo que pasa cuando no mira nadie.'},
 {id:'parque_norte',nombre:'Parque Norte',z:[0,5.8,0,3],desc:'Estadio, feria, parque grande y piscina. Ocio de masas, espectáculos y animales.'},
 {id:'barrio_nuevo',nombre:'Barrio Nuevo',z:[5,12,5.8,8.6],desc:'Obras, vados, comercios de esquina y la explanada de las Cortes, donde se convocan concentraciones.'}];
const COMISARIA={id:'comisaria',nombre:'Comisaría',z:[10.4,12,9,12],desc:'Tu base. Desde aquí sales al rescate de tu compañero, sincronizas el progreso y consultas los avisos.'};
/* v0.15 (decisión 20): estrellas por hitos, calculadas a partir del progreso (no se guardan aparte, así que la
   sincronización ya las lleva). Por escenario: una al superarlo y otra al completarlo (nada pendiente y ningún fallo
   suyo en la cola). Por barrio: una más al vencer al jefe (todavía no existe). */
const distOf=lid=>DISTRITOS.find(d=>d.lugar===lid&&idsAct(d).length);
function estrellasLugar(lid){const D=distOf(lid);if(!D)return 0;const p=progs[D.id],cola=load(KC,[]);
 return (p.sup?1:0)+(pendientes(D.id)===0&&!cola.some(c=>c.o!=='rep'&&idsAct(D).includes(c.vid))?1:0)/* v0.17: un fallo del repaso va a la cola pero no quita estrellas */}
const lugaresDe=bid=>Object.keys(LUGARES).filter(k=>LUGARES[k].barrio===bid).sort((a,b)=>!distOf(a)-!distOf(b));/* primero los que tienen casos */
function estrellasBarrio(bid){const L=lugaresDe(bid);return {n:L.reduce((a,l)=>a+estrellasLugar(l),0),max:L.length*2+1}}
const casosBarrio=bid=>lugaresDe(bid).reduce((a,l)=>{const D=distOf(l);return a+(D?idsAct(D).length:0)},0);
const estrellasTxt=(n,max)=>`<span class="stars" aria-label="${n} de ${max} estrellas">${'★'.repeat(n)}<span class="e">${'☆'.repeat(max-n)}</span></span>`;
/* ---------- v0.15: mapa de la ciudad ---------- */
/* La imagen del mapa sigue el plano de zonas de herramientas/mapa (rejilla u,v de 0 a 12). Cada barrio es una capa
   recortada con su máscara (fondos/mapa/<barrio>.png): solo sus manzanas y lo que se alza sobre ellas, nunca las calles.
   Las máscaras salen de herramientas/mapa/corte.py y cortes.json (calles por color + correcciones a mano). La zona de la
   rejilla queda solo como área de toque. */
const MS=1264/2400,MP=(u,v)=>[(1200+(u-v)*96)*MS,(230+(u+v)*48)*MS];
function huella(z){const [u0,u1,v0,v1]=z;return [MP(u0,v1),MP(u1,v1),MP(u1,v0),MP(u0,v0)]}/* izquierda, abajo, derecha, arriba */
let selB=null;
/* v0.18.1: el mapa son capas ya recortadas (herramientas/mapa/capas.py): base en gris y, por barrio, su recorte en gris y
   a color y su sombra. El color por estrellas es la opacidad del recorte a color, y elevar es mover la capa: nada de
   filtros ni máscaras al animar, que era lo que daba lag. El toque va en una capa SVG transparente encima, con la huella
   de cada zona. La capa elegida pasa delante con z-index, sin mover nodos (moverlos hacía perder el clic). */
const MV=[10,96,1245,676];
const MAPA_CAJAS={"parque_norte":[484,112,442,232],"extrarradio":[805,278,442,229],"ribera":[364,194,698,368],"ensanche":[17,260,546,287],"barrio_nuevo":[463,365,482,284],"casco":[281,466,391,218],"comisaria":[553,611,227,124]};/* fondos/mapa/capas.json *//* recorte visible del mapa, en píxeles de la imagen */
const pc=(v,t)=>f1(v/t*100*1000)/1000+'%';
function mapa(){if(!load(KAV,false))return aviso(mapa);
 document.getElementById('menu').classList.remove('show');
 const Z=[...BARRIOS,COMISARIA];
 const sat=b=>{if(b===COMISARIA)return 1;const e=estrellasBarrio(b.id);return e.n/e.max};
 const orden=Z.slice().sort((a,b)=>(a.z[0]+a.z[2])-(b.z[0]+b.z[2]));/* de atrás adelante */
 const caja=k=>{const [x,y,w,h]=MAPA_CAJAS[k];return `left:${pc(x-MV[0],MV[2])};top:${pc(y-MV[1],MV[3])};width:${pc(w,MV[2])};height:${pc(h,MV[3])}`};
 let capas='',rot='',hits='';
 orden.forEach((b,i)=>{const f='fondos/mapa/'+b.id;
  capas+=`<div class="mb" data-b="${b.id}" style="${caja(b.id)};z-index:${i+1}"><img class="sh" src="${f}_s.webp" alt=""><div class="lift"><img src="${f}_g.webp" alt=""><img class="cl" src="${f}_c.webp" alt="" style="opacity:${f1(sat(b)*100)/100}"></div></div>`;
  hits+=`<polygon class="hitz" data-b="${b.id}" points="${pts(huella(b.z))}"/>`;
  const [u0,u1,v0,v1]=b.z,c=MP((u0+u1)/2,(v0+v1)/2);
  rot+=`<div class="ml" data-b="${b.id}" style="left:${pc(c[0]-MV[0],MV[2])};top:${pc(c[1]-MV[1],MV[3])}"><span class="mlin">${esc(b.nombre)}</span></div>`});
 const c=document.getElementById('city'),m=document.getElementById('cmap');
 m.innerHTML=`<img class="base" src="fondos/mapa/base.jpg" alt="" style="left:${pc(-MV[0],MV[2])};top:${pc(-MV[1],MV[3])};width:${pc(1264,MV[2])};height:${pc(848,MV[3])}">${capas}<div class="mlabs">${rot}</div><svg class="hits" viewBox="${MV.join(' ')}" preserveAspectRatio="none">${hits}</svg>`;
 c.classList.add('show');
 m.querySelectorAll('.hitz').forEach(g=>{const id=g.dataset.b;
  g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')marcar(id,'hov',true)});
  g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')marcar(id,'hov',false)});
  g.addEventListener('click',e=>{e.stopPropagation();elegirB(id)})});
 m.querySelector('.hits').onclick=()=>elegirB(null);
 elegirB(selB);fitMapa();requestAnimationFrame(fitMapa)}
function fitMapa(){const box=document.getElementById('cmapbox'),m=document.getElementById('cmap');if(!box||!m)return;
 const r=box.getBoundingClientRect();let w=r.width,h=w*MV[3]/MV[2];if(h>r.height&&r.height>0){h=r.height;w=h*MV[2]/MV[3]}
 m.style.width=w+'px';m.style.height=h+'px';m.style.setProperty('--lift',(-18*w/MV[2]).toFixed(2)+'px')}
addEventListener('resize',()=>{if(document.getElementById('city').classList.contains('show'))fitMapa()});
if(self.ResizeObserver)new ResizeObserver(()=>{if(document.getElementById('city').classList.contains('show'))fitMapa()}).observe(document.getElementById('cmapbox'));
function marcar(id,cl,on){document.querySelectorAll(`#cmap [data-b="${id}"]`).forEach(el=>el.classList.toggle(cl,on))}
function elegirB(id){selB=id;document.querySelectorAll('#cmap .up').forEach(el=>el.classList.remove('up'));if(id)marcar(id,'up',true);
 const card=document.getElementById('ccard');
 if(!id){const tot=BARRIOS.reduce((a,b)=>{const e=estrellasBarrio(b.id);return [a[0]+e.n,a[1]+e.max]},[0,0]);
  card.innerHTML=`<h3>La ciudad</h3><p>Toca un barrio para ver su ficha. Todo se puede patrullar desde el principio: las estrellas marcan lo que ya has hecho, no lo bien que lo has hecho.</p><p><strong>${tot[0]}</strong> de ${tot[1]} estrellas en la ciudad.</p><p class="hint">Los barrios ganan color con cada estrella.</p>`;return}
 if(id==='comisaria'){const cola=load(KC,[]);
  card.innerHTML=`<h3>Comisaría</h3><p>${esc(COMISARIA.desc)}</p><p>${cola.length?`Tu compañero está retenido por <strong>${cola.length} ${cola.length===1?'fallo':'fallos'}</strong>.`:'Cola de rescate vacía.'}</p><div class="row"><button class="btn" id="cGo">Entrar en la comisaría</button><button class="btn ghost" id="cAca">Academia</button></div>`;
  document.getElementById('cGo').onclick=comisaria;document.getElementById('cAca').onclick=academia;return}
 const b=BARRIOS.find(x=>x.id===id),e=estrellasBarrio(id),n=casosBarrio(id),L=lugaresDe(id),act=L.filter(distOf).length;
 card.innerHTML=`<h3>${esc(b.nombre)}</h3><p>${esc(b.desc)}</p><p>${estrellasTxt(e.n,e.max)}</p><p class="hint">${L.length} escenarios · ${n?`${n} casos en ${act} ${act===1?'escenario':'escenarios'}`:'todavía sin casos: en obras'}</p><button class="btn" id="cGo">Patrullar barrio</button>`;
 document.getElementById('cGo').onclick=()=>barrio(id)}
function barrio(bid){const b=BARRIOS.find(x=>x.id===bid),e=estrellasBarrio(bid);document.getElementById('city').classList.remove('show');
 const tarj=lid=>{const l=LUGARES[lid],D=distOf(lid);
  const img=`<img src="${l.fondo}" alt="" loading="lazy"${l.noche?` style="filter:${FILTRO_NOCHE}"`:''}>`;
  if(!D)return `<figure class="obra">${img}<figcaption>${esc(l.nombre)}<span>Turno de ${esc(l.turno)}</span></figcaption></figure>`;
  const p=progs[D.id],pend=pendientes(D.id);
  return `<figure>${img}<figcaption>${esc(l.nombre)}<span>Turno de ${esc(l.turno)}</span>${estrellasTxt(estrellasLugar(lid),2)}<span>${p.sup?'<b>Superado.</b> ':`Para superarlo: ${pasaDe(D.id)} infracciones bien resueltas (llevas ${hallRes(D.id)}). `}${pend>0?`Quedan ${pend} pendientes.`:'Nada pendiente.'}</span><button class="btn" data-go="${D.id}">Patrullar</button></figcaption></figure>`};
 const sup=lugaresDe(bid).filter(l=>{const D=distOf(l);return D&&progs[D.id].sup}).length,nl=lugaresDe(bid).length;
 document.getElementById('menuBody').innerHTML=`<div class="bar"><button class="opt" id="toMap">← Mapa</button></div><h2>${esc(b.nombre)}</h2><p>${esc(b.desc)}</p><p>${estrellasTxt(e.n,e.max)}</p>
 <div class="esc">${lugaresDe(bid).map(tarj).join('')}</div>
 <div class="mis jefe"><h3>🔒 Jefe de barrio</h3><p>${sup<nl?`Se desbloquea al superar los ${nl} escenarios del barrio (llevas ${sup}).`:'En preparación: llegará con una actualización.'}</p><p class="hint">Un supuesto largo, con el formato del examen: muchas cuestiones a la vez, señuelos y ninguna pista.</p></div>`;
 document.getElementById('menu').classList.add('show');document.getElementById('menuBody').scrollTop=0;
 document.getElementById('toMap').onclick=mapa;
 document.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>start('distrito',x.dataset.go))}
/* ---------- v0.17: Academia (decisión 21) ---------- */
function academia(){if(!load(KAV,false))return aviso(academia);document.getElementById('city').classList.remove('show');
 const n=[...cerrados()].filter(id=>VIN.some(v=>v.id===id&&vActiva(v))).length;
 document.getElementById('menuBody').innerHTML=`<div class="bar"><button class="opt" id="toMap">← Mapa</button></div><h2>Academia</h2><p>Aquí no se ganan estrellas: se entrena. Lo que falles va a la cola de rescate, como en la calle.</p>
 <div class="mis"><h3>Repaso</h3><p>${n?`Casos ya cerrados en tus patrullas (${n}), mezclados en una lámina nueva: otro lugar, otra colocación. Hasta ${REPASO_MAX} por servicio.`:'Todavía no has cerrado ningún caso. Patrulla un escenario y vuelve.'}</p><button class="btn${n?'':' ghost'}" id="goRep"${n?'':' disabled'}>Repasar</button></div>
 ${persecucionHTML()}
 <div class="mis jefe"><h3>Estreno de ley</h3><p>Casos nuevos de una sola ley, para estrenarla antes de mezclarla. Llegará con la segunda ley.</p></div>`;
 document.getElementById('menu').classList.add('show');document.getElementById('menuBody').scrollTop=0;
 document.getElementById('toMap').onclick=mapa;if(n)document.getElementById('goRep').onclick=()=>start('repaso');
 persecucionInit()}

/* ---------- v0.18: Persecución (decisión 22) ----------
   Modo de memorización de la Academia. Se monta la tipificación de casos ya cerrados, tramo a tramo, con la plantilla
   del DLC (DLC.tipificacion): en cada hueco todas las opciones encajan igual en la frase, para que no se resuelva por la
   gramática (§3.3). Cada acierto acorta distancia; cada fallo se la da al sospechoso, que además corre solo. Aquí sí hay
   reloj: lo que se entrena es la soltura. Sin porcentajes: al final, detenido o escapado, y lo fallado con su cita.
   No toca estrellas ni cola: lo que se memoriza aquí no es el juicio del caso. */
const PER={casos:5,salida:25,vel:0.5,paso:4.5,castigo:4};
let per=null;
function persecucionHTML(){const n=perPool().length;
 return `<div class="mis"><h3>Persecución</h3><p>${n?'Monta la tipificación de casos que ya has cerrado (calificación, multa, quién sanciona, actuación, art. 45) antes de que el sospechoso se escape. Aquí hay prisa.':'Hace falta haber cerrado algún caso de infracción.'}</p><button class="btn${n?'':' ghost'}" id="goPer"${n?'':' disabled'}>Empezar la persecución</button></div>`}
function persecucionInit(){const b=document.getElementById('goPer');if(b&&!b.disabled)b.onclick=persecucion}
function perPool(){const c=cerrados();return VIN.filter(v=>v.tipo==='hallazgo'&&c.has(v.id)&&vActiva(v)&&v.sol&&v.sol.via&&dlcDe(v).tipificacion&&dlcDe(v).tipificacion[v.sol.via])}
function perFrase(v,r){const D=dlcDe(v),T=D.tipificacion,pl=T[v.sol.via],H=T.huecos,art=v.regla.split('.')[0];
 const trozos=[],huecos=[];let resto=pl.replace('{art}',art);
 resto.split(/(\{\w+\})/).forEach(t=>{const m=t.match(/^\{(\w+)\}$/);if(!m){trozos.push(t);return}
  const h=H[m[1]];let ok,malas;
  if(h.por==='grav'){ok=h.valores[v.sol.grav];malas=[...new Set([...Object.values(h.valores),...(h.extra||[])])].filter(x=>x!==ok)}
  else if(h.por==='paso'){const P=(D.expediente.ramas[v.sol.via]||[]).find(p=>p.id===h.paso),sol=[].concat(v.sol[h.paso]);ok=sol[0];malas=opsDe(P,v).filter(x=>!sol.includes(x))}
  else{ok=h.valor;malas=h.extra||[]}
  const nota=h.nota&&h.nota[v.sol.grav];
  huecos.push({id:m[1],ok,ops:shuffle([ok,...shuffle(malas,r).slice(0,3)],r),cita:h.cita,nota,r:null});trozos.push(huecos.length-1)});
 return {v,trozos,huecos}}
function persecucion(){const r=rng(Date.now()%100000),pool=shuffle(perPool(),r).slice(0,PER.casos);
 per={frases:pool.map(v=>perFrase(v,r)),f:0,h:0,P:0,S:PER.salida,fin:null,t0:performance.now(),last:performance.now()};
 per.total=per.frases.reduce((a,f)=>a+f.huecos.length,0);
 perRender();requestAnimationFrame(perTick)}
function perTick(now){if(!per||per.fin)return;const dt=(now-per.last)/1000;per.last=now;
 if(document.getElementById('perPista')){per.S=Math.min(100,per.S+PER.vel*dt);if(per.S>=100)return perFin('escapa');perPista()}
 requestAnimationFrame(perTick)}
function perPista(){const el=document.getElementById('perPista');if(!el)return;
 const P=Math.min(per.P,per.S-3);el.querySelector('.pp').style.left=P+'%';el.querySelector('.ps').style.left=per.S+'%'}
function perRender(){const F=per.frases[per.f],v=F.v;
 const frase=F.trozos.map(t=>typeof t==='string'?esc(t):(()=>{const h=F.huecos[t];if(h.r!=null)return `<b class="${h.r===h.ok?'pok':'pko'}">${esc(h.r===h.ok?h.r:h.ok)}</b>`;return t===per.h?'<b class="phole on">¿…?</b>':'<b class="phole">…</b>'})()).join('');
 const h=F.huecos[per.h];
 document.getElementById('menuBody').innerHTML=`<div class="bar"><button class="opt" id="perSalir">← Academia</button></div><h2>Persecución</h2>
 <div class="pista" id="perPista"><span class="meta">Fin de la calle</span><span class="pp" title="Patrulla">🚓</span><span class="ps" title="Sospechoso">🏃</span></div>
 <p class="hint">Caso ${per.f+1} de ${per.frases.length}</p>
 <div class="rc"><p class="cap">${esc(v.beats.join(' '))}</p>${v.info?`<p class="hint">${esc(v.info.texto)}</p>`:''}</div>
 <p class="frase">${frase}</p>
 <div class="opts">${h.ops.map((o,i)=>`<button class="opt" data-po="${i}">${esc(o)}</button>`).join('')}</div>`;
 document.getElementById('menu').classList.add('show');perPista();
 document.getElementById('perSalir').onclick=()=>{per.fin='abandono';academia()};
 document.querySelectorAll('[data-po]').forEach(b=>b.onclick=()=>perResponde(h.ops[+b.dataset.po]))}
function perResponde(o){const F=per.frases[per.f],h=F.huecos[per.h];h.r=o;
 if(o===h.ok)per.P+=PER.paso;else{per.S=Math.min(100,per.S+PER.castigo);toast('No. Era: '+h.ok)}
 if(per.S>=100)return perFin('escapa');
 per.h++;if(per.h>=F.huecos.length){per.h=0;per.f++}
 if(per.f>=per.frases.length)return perFin(per.P>=per.S?'detenido':'escapa');
 perRender()}
function perFin(res){if(per.fin)return;per.fin=res;
 const fallos=[];per.frases.forEach(F=>F.huecos.forEach(h=>{if(h.r!=null&&h.r!==h.ok)fallos.push({F,h})}));
 const sin=per.frases.reduce((a,F)=>a+F.huecos.filter(h=>h.r==null).length,0);
 document.getElementById('menuBody').innerHTML=`<h2>${res==='detenido'?'Detenido':'Se ha escapado'}</h2>
 <p>${res==='detenido'?'Lo alcanzas al final de la calle.':sin?`Se te escapa con ${sin} ${sin===1?'tramo':'tramos'} sin montar.`:'Te ha sacado demasiada ventaja.'}</p>
 ${fallos.length?`<div class="sec">Lo que has fallado</div>`+fallos.map(({F,h})=>`<div class="rc"><p class="hint">Art. ${esc(F.v.regla)} · ${esc(h.id==='calif'?'calificación':h.id)}</p><p>Pusiste <s>${esc(h.r)}</s>; era <b>${esc(h.ok)}</b>.</p>${h.nota?`<p class="hint">${esc(h.nota)}</p>`:''}${h.cita&&dlcDe(F.v).citas[h.cita]?cite(h.cita,dlcDe(F.v)):''}</div>`).join(''):'<p>No has fallado ningún tramo.</p>'}
 <p class="hint">La persecución no toca estrellas ni la cola de rescate.</p>
 <div class="row"><button class="btn" id="perOtra">Otra persecución</button><button class="btn ghost" id="perVolver">Volver a la academia</button></div>`;
 document.getElementById('perOtra').onclick=persecucion;document.getElementById('perVolver').onclick=academia}
/* Volver de una patrulla: al barrio del escenario; de un rescate, a la comisaría. */
const volver=()=>st&&st.mis.tipo==='distrito'?barrio(st.mis.lug.barrio):st&&st.mis.tipo==='repaso'?academia():comisaria();
function comisaria(){if(!load(KAV,false))return aviso(comisaria);const cola=load(KC,[]);document.getElementById('city').classList.remove('show');
 document.getElementById('menuBody').innerHTML=`<div class="bar"><button class="opt" id="toMap">← Mapa</button></div><h2>Comisaría</h2><p>${esc(COMISARIA.desc)}</p><div class="mis"><h3>Misión de rescate</h3><p>${cola.length?`Tu compañero está retenido por <strong>${cola.length} ${cola.length===1?'fallo':'fallos'}</strong>: ${cola.map(c=>esc(c.t)).join(' · ')}. Vuelven con otra escena.`:'Cola vacía: no hay nadie a quien rescatar.'}</p><button class="btn${cola.length?'':' ghost'}" id="goR"${cola.length?'':' disabled'}>Salir al rescate</button></div><div class="mis"><h3>DLC</h3><p>Marca las normas que quieres repasar. Solo salen los casos de las activas.</p><div class="dlcs">${LEYES.map(l=>`<label class="dlc"><input type="checkbox" data-ley="${l}"${leyesActivas().has(l)?' checked':''}> ${esc(DLCS[l].ley.nombre)} <span class="hint">(${VIN.filter(v=>v.ley===l).length})</span></label>`).join('')}</div></div><div class="mis"><h3>Academia</h3><p>Repaso de lo ya visto, en láminas nuevas. Sin estrellas.</p><button class="btn ghost" id="goAca">Ir a la academia</button></div>
 <details><summary>Cómo se juega</summary><ul><li>Tres pases: muévete entre ellos con el deslizador. Si seleccionas a alguien y cambias de pase, su rastro aparece en rojo.</li><li>Investiga a quien quieras, sin límite: la ficha te da lo que se oye, se ve o dice la central.</li><li>Sello de infracción → expediente. Sello «sin infracción» → para lo que parece y no es.</li><li>Un hecho instantáneo se sella en el pase en que ocurre.</li><li>Puedes cerrar el servicio cuando quieras, con un solo caso: la corrección llega al cerrar. Para superar un escenario hacen falta ${PASA} infracciones bien resueltas (o todas, si tiene menos), sumando patrullas; los señuelos no cuentan.</li><li>En la Comisaría eliges qué DLC están activos: solo salen sus casos. Con más de uno, el expediente empieza por «¿Qué norma?».</li><li>«← Volver» abandona la patrulla sin corregir nada.</li></ul></details>
 <div class="foot"><button class="opt" id="goSync">Sincronizar con otro dispositivo</button><button class="opt" id="goAviso">Aviso</button><button class="opt" id="wipe">Borrar todo el progreso</button><button class="opt" id="goUpd">Buscar actualizaciones</button><span class="ver">${esc(self.APP_NAME||'')} <span class="vnum">${self.APP_VER?'v'+esc(self.APP_VER):''}</span> · © 2026 ${esc(self.APP_AUTHOR||'')} · CC BY-NC 4.0</span></div>`;
 document.getElementById('toMap').onclick=mapa;document.getElementById('goAca').onclick=academia;document.getElementById('goSync').onclick=syncView;document.getElementById('goUpd').onclick=buscarUpd;document.getElementById('goAviso').onclick=()=>aviso(comisaria);
 document.getElementById('menu').classList.add('show');document.getElementById('menuBody').scrollTop=0;
 if(cola.length)document.getElementById('goR').onclick=()=>start('rescate');
 document.querySelectorAll('.dlc input').forEach(cb=>cb.onchange=()=>{const A=[...document.querySelectorAll('.dlc input:checked')].map(x=>x.dataset.ley);
  if(!A.length){cb.checked=true;toast('Deja al menos un DLC activo');return}save(KLEY,A);toast(A.length+' DLC activos')});
 document.getElementById('wipe').onclick=()=>{DISTRITOS.forEach(d=>{progs[d.id]={res:[],quem:[],sup:false};save(KP(d.id),progs[d.id])});save(KC,[]);comisaria();toast('Progreso y cola borrados')}}
/* v0.10: fondos ilustrados (decisión 16). Si el lugar tiene `fondo`, la imagen sustituye al suelo, los edificios y el
   mobiliario, que ya vienen dibujados en ella. Encima solo se conservan los rótulos de texto del lugar (las IA de imagen
   escriben mal los textos), en su posición exacta. La imagen es PNG con transparencia: línea opaca, blanco transparente. */
const TEXTOS=(s,fuera=[])=>(s.match(/<text[\s\S]*?<\/text>/g)||[]).filter(t=>!fuera.includes(t.replace(/<[^>]+>/g,''))).join('');
/* v0.13 (decisión 19): fondo a color. JPG opaco que ya trae sus letreros, vehículos fijos y attrezzo: el motor no pone
   rótulos encima. De noche se oscurece con un filtro (los figurantes ya cambian de paleta por su cuenta). */
const FILTRO_NOCHE='brightness(.38) saturate(.75) hue-rotate(-12deg)';
function estatico(lug){if(!lug.fondo)return lug.suelo()+lug.edificios();
 if(lug.color)return `<image href="${lug.fondo}" x="0" y="0" width="1120" height="780" preserveAspectRatio="none"${lug.noche?` style="filter:${FILTRO_NOCHE}"`:''}/>`;
 return `<image href="${lug.fondo}" x="0" y="0" width="1120" height="780" preserveAspectRatio="none"/>`+TEXTOS(lug.suelo()+lug.edificios()+lug.mobiliario().map(o=>o.s).join(''),lug.enFondo)}
function start(tipo,did){const mis=buildMission(tipo,did);st={mis,m:0,rev:{},exp:{},sel:null,closed:false,STATIC:estatico(mis.lug)};st.figs=figuracion(mis.seed,mis.lug);
 document.getElementById('menu').classList.remove('show');document.getElementById('city').classList.remove('show');render();showPanel();fitVB()}
document.getElementById('close').onclick=()=>document.getElementById('cfm').classList.add('show');
document.getElementById('back').onclick=()=>{if(st.closed||!Object.keys(st.exp).length)return volver();document.getElementById('abn').classList.add('show')};
document.getElementById('abnNo').onclick=()=>document.getElementById('abn').classList.remove('show');
document.getElementById('abnYes').onclick=()=>{document.getElementById('abn').classList.remove('show');volver()};
document.getElementById('cfmNo').onclick=()=>document.getElementById('cfm').classList.remove('show');
document.getElementById('cfmYes').onclick=()=>{document.getElementById('cfm').classList.remove('show');closeService()};

/* ---------- resolución ---------- */
/* v0.20: una cita puede ser de otra norma («bebidas:7», «potestad:10»): se nombra esa norma. */
const NORMAS={potestad:'Ordenanza de Potestad Sancionadora',miau:'Ordenanza de Intervención Urbanística',cp:'Código Penal'};
const cite=(c,D)=>{const m=c.match(/^([a-z]+):(.*)$/),art=(m?m[2]:c).replace(/#.*/,''),nom=m?(DLCS[m[1]]?DLCS[m[1]].ley.nombre:NORMAS[m[1]]||m[1]):(D&&D.ley&&LEYES.length>1?D.ley.nombre:'');
 return `<blockquote><b>Art. ${esc(art)}${c.includes('#')?' (párrafo '+c.split('#')[1]+')':''}${nom?' '+esc(nom):''}</b>${esc(D.citas[c])}</blockquote>`};
function rowsFor(v,e){const r=[];const ya=x=>x==null?'—':x,D=dlcDe(v),X=D.expediente;
 if(multiLey())r.push(['Norma',ya(e.ley&&DLCS[e.ley].ley.nombre),D.ley.nombre,e.ley===v.ley]);
 const XE=e.ley&&DLCS[e.ley]?DLCS[e.ley].expediente:X;
 r.push([X.via.q.replace(/^¿|\?$/g,'').replace(/^Por qué vía$/,'Vía'),ya(e.via&&XE.via.ops[e.via]),X.via.ops[v.sol.via],e.ley===v.ley&&e.via===v.sol.via]);
 /* Pasos de la vía correcta: lo que pusiste (si fuiste por esa vía) frente a lo correcto. */
 const R=(X.ramas[v.sol.via]||[]).filter(p=>!p.banco||(D[p.banco]&&D[p.banco].length));
 const misma=e.ley===v.ley&&e.via===v.sol.via;
 R.forEach(p=>{if(p.banco){if(misma&&e.bk[p.id]){const B=e.bk[p.id];r.push([B.q,ya(e.r[p.id]),B.ok,e.r[p.id]===B.ok])}return}
  const sol=v.sol[p.id];if(sol==null)return;r.push([p.etq||p.q,ya(misma?e.r[p.id]:null),Array.isArray(sol)?sol.join(' / '):sol,misma&&acepta(sol,e.r[p.id])])});
 /* Quién sanciona (DLC.autoridad) y, en los pasos de banco, la cita del apartado preguntado. */
 const A=D.autoridad,aut=A&&v.sol[A.por]!=null&&A.valores[v.sol[A.por]];
 let extra=aut?`<p class="hint">Sanciona ${esc(aut)} (${esc(A.ref)}).</p>`:'';
 if(misma)R.filter(p=>p.banco&&e.bk[p.id]&&D.citas[e.bk[p.id].cita]).forEach(p=>{extra+=cite(e.bk[p.id].cita,D)});
 return `<table><thead><tr><th>Paso</th><th>Tu respuesta</th><th>Correcto</th></tr></thead><tbody>${r.map(x=>`<tr><td>${esc(x[0])}</td><td class="${x[3]?'':'bad'}">${esc(x[1])}</td><td>${esc(x[2])}</td></tr>`).join('')}</tbody></table>`+extra}
function closeService(){
 st.closed=true;const sel=st.sel;st.sel=null;render();showPanel();
 const ok=[],ko=[],imp=[];
 Object.keys(st.exp).forEach(k=>{const vd=verdict(k);if(vd==='neutro')return;if(vd==='improcedente'){imp.push(k);return}(vd==='ok'?ok:ko).push(k)});
 const card=k=>{const e=st.exp[k],pl=plOf(k),v=pl.v,vd=verdict(k);let chip,body='';
  const CH={ok:e.locked?'Confirmado en servicio':(v.tipo==='senuelo'?'Bien visto: '+sinTxt(v).replace(/^Sin/,'sin'):'Correcto'),senuelo:'Le pusiste sello de infracción y no la había',habia:'Lo marcaste sin infracción y sí la había',momento:'Sellado en un pase en el que no ocurría el hecho',mal:'Con errores',incompleto:'Expediente incompleto'};
  chip=`<span class="chip ${vd==='ok'?'ok':'ko'}">${CH[vd]}</span>`;
  if(vd==='momento')body=`<p class="why"><b>Lo sellaste a las ${H(e.m)}, pero el hecho ocurre a las ${H(actM(pl))}.</b> Un hecho instantáneo se sella en el pase en que sucede.</p>`;
  else if(v.tipo==='hallazgo'&&e.tipo==='inf')body=rowsFor(v,e);
  const tt=v.beats[v.acto??0];
  return `<div class="rc"><h4>${esc(tt.length>80?tt.slice(0,78)+'…':tt)} ${chip}</h4><p class="hint">Art. ${v.regla} · sellado a las ${H(e.m)}</p>${body}<p class="why">${esc(v.why)}</p>${(v._c||[]).map(c=>cite(c,dlcDe(v))).join('')}</div>`};
 let cola=load(KC,[]);const limpiados=[];const p=prog();
 if(p){ok.forEach(k=>{if(!p.res.includes(k))p.res.push(k)});ko.forEach(k=>{if(!p.quem.includes(k))p.quem.push(k)});if(hallRes(st.mis.did)>=pasaDe(st.mis.did))p.sup=true;save(KP(st.mis.did),p)}
 else if(st.mis.tipo==='rescate')ok.forEach(k=>{const v=plOf(k).v;const antes=cola.length;cola=cola.filter(c=>!(c.regla===v.regla&&c.tipo===v.tipo));if(cola.length<antes)limpiados.push('art. '+v.regla+(v.tipo==='senuelo'?' (señuelo)':''))});
 ko.forEach(k=>{const v=plOf(k).v;if(!cola.some(c=>c.vid===v.id))cola.push({regla:v.regla,tipo:v.tipo,vid:v.id,t:'Art. '+v.regla+(v.tipo==='senuelo'?' (señuelo)':''),...(st.mis.tipo==='repaso'?{o:'rep'}:{})})});
 save(KC,cola);
 let s=`<h2>Servicio cerrado · ${esc(st.mis.nombre)}</h2>`;
 if(p){const pend=pendientes(st.mis.did);s+=p.sup?`<p><strong>Distrito superado.</strong> ${pend?`Quedan <strong>${pend} pendientes</strong>.`:'No queda nada por descubrir.'}</p>`:`<p>Distrito <strong>no superado</strong>: llevas ${hallRes(st.mis.did)} de las ${pasaDe(st.mis.did)} infracciones bien resueltas que hacen falta. Quedan <strong>${pend} pendientes</strong>.</p>`}
 else if(st.mis.tipo==='repaso')s+=`<p><strong>Repaso.</strong> No da estrellas ni saca nada de la cola; ${ko.length?'lo fallado ha ido a la cola de rescate.':'no has fallado nada.'}</p>`;
 else s+=limpiados.length?`<p><strong>Rescate:</strong> sale de la cola ${limpiados.join(', ')}.</p>`:`<p>Rescate sin éxito: la cola sigue igual o crece.</p>`;
 if(ok.length)s+=`<div class="sec">Aciertos de este servicio</div>`+ok.map(card).join('');
 if(ko.length)s+=`<div class="sec">Errores de este servicio</div>`+ko.map(card).join('');
 if(imp.length)s+=`<div class="sec">Denuncias improcedentes</div><div class="rc"><p class="why">${imp.length} ${imp.length===1?'sello':'sellos'} de infracción sobre transeúntes sin nada que denunciar.</p></div>`;
 if(!ok.length&&!ko.length&&!imp.length)s+=`<p>No tomaste ninguna decisión en este servicio.</p>`;
 s+=`<div class="sec">Cola de fallos</div><p>${cola.length?cola.map(c=>esc(c.t)).join(' · '):'Vacía.'}</p><p class="hint">Cada fallo sale de la cola cuando lo resuelves bien en un rescate, con otra escena.</p>`;
 s+=`<div class="row"><button class="btn" id="toMenu">${st.mis.tipo==='distrito'?'Volver al barrio':st.mis.tipo==='repaso'?'Volver a la academia':'Volver a la comisaría'}</button><button class="btn ghost" id="look">Mirar la lámina</button></div>`;
 document.getElementById('resBody').innerHTML=s;document.getElementById('res').classList.add('show');
 document.getElementById('toMenu').onclick=()=>{document.getElementById('res').classList.remove('show');volver()};
 document.getElementById('look').onclick=()=>document.getElementById('res').classList.remove('show');
}

/* ---------- arranque ---------- */

/* ---------- v0.7: aviso y sincronización por código ---------- */
const KAV='inv.aviso.v2';
function buscarUpd(){const reg=self.SWREG;if(!reg){toast('Sin conexión o en modo navegador: no se puede comprobar.');return}
 toast('Buscando…');reg.update().then(()=>{if(reg.installing||reg.waiting)toast('Versión nueva encontrada: pulsa «Actualizar» abajo.');else toast('Tienes la última versión'+(self.APP_VER?' (v'+self.APP_VER+')':'')+'.')}).catch(()=>toast('No se ha podido comprobar. ¿Hay conexión?'))}
function aviso(sig=mapa){
 document.getElementById('menuBody').innerHTML=`<h2>Antes de empezar</h2>
 <p><strong>Herramienta no oficial.</strong> La ha hecho un opositor para entrenar el supuesto práctico de Policía Local. No tiene relación con ningún tribunal, ayuntamiento ni administración.</p>
 <p><strong>Textos legales.</strong> Las citas de cada resolución son literales de la Ley Orgánica 4/2015, de 30 de marzo, de protección de la seguridad ciudadana, según el texto consolidado del BOE (última actualización publicada el 23-02-2021; comprobado el 25-11-2026). El texto consolidado es informativo; para fines jurídicos vale el BOE.</p>
 <p><strong>Criterio de los casos.</strong> La vía, la gravedad y la actuación de cada escena son el criterio del autor sobre la ley, no doctrina oficial. Si ves un error, avisa.</p>
 <p><strong>No sustituye</strong> al estudio del texto legal ni a la jurisprudencia.</p>
 <p><strong>Licencia.</strong> © 2026 ${esc(self.APP_AUTHOR||'')}. Puedes usar, copiar, compartir y adaptar esta app siempre que cites al autor y no la uses con fines comerciales (licencia Creative Commons CC BY-NC 4.0). Los textos de la ley son de dominio público.</p>
 <p><strong>Tus datos.</strong> El progreso se guarda solo en este dispositivo y no se envía a ningún sitio. Para llevarlo a otro, usa «Sincronizar».</p>
 <button class="btn" id="avOk">Entendido</button>`;
 document.getElementById('menu').classList.add('show');
 document.getElementById('avOk').onclick=()=>{save(KAV,true);sig()};
}
const B64=s=>{const b=new TextEncoder().encode(s);let t='';b.forEach(x=>t+=String.fromCharCode(x));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const UNB64=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');const t=atob(s);return new TextDecoder().decode(Uint8Array.from(t,c=>c.charCodeAt(0)))};
function exportCode(){const p={};DISTRITOS.forEach(d=>p[d.id]=progs[d.id]);return 'INV1.'+B64(JSON.stringify({c:load(KC,[]),p}))}
function importCode(code){
 code=(code||'').trim().replace(/\s+/g,'');if(!code.startsWith('INV1.'))throw new Error('El código no es de esta app.');
 let d;try{d=JSON.parse(UNB64(code.slice(5)))}catch(_){throw new Error('El código está incompleto o dañado. Cópialo entero.')}
 if(!d||!Array.isArray(d.c)||typeof d.p!=='object')throw new Error('El código está incompleto o dañado.');
 const ok=x=>typeof x==='string'&&x.length<40;let nc=0,nr=0;
 const cola=load(KC,[]),key=c=>c.regla+'|'+c.tipo+'|'+c.vid,have=new Set(cola.map(key));
 d.c.forEach(c=>{if(c&&ok(c.regla)&&ok(c.tipo)&&ok(c.vid)&&!have.has(key(c))){cola.push({regla:c.regla,tipo:c.tipo,vid:c.vid,t:String(c.t||'').slice(0,80),...(c.o==='rep'?{o:'rep'}:{})});have.add(key(c));nc++}});
 save(KC,cola);
 DISTRITOS.forEach(D=>{const o=d.p[D.id];if(!o)return;const p=progs[D.id];
  (Array.isArray(o.res)?o.res:[]).forEach(k=>{if(ok(k)&&!p.res.includes(k)){p.res.push(k);nr++}});
  (Array.isArray(o.quem)?o.quem:[]).forEach(k=>{if(ok(k)&&!p.quem.includes(k))p.quem.push(k)});
  if(o.sup===true)p.sup=true;save(KP(D.id),p)});
 return {nc,nr};
}
function syncView(){
 const code=exportCode();
 document.getElementById('menuBody').innerHTML=`<div class="sync"><h2>Sincronizar</h2>
 <p>Para llevar tu progreso y tu cola de rescate a otro dispositivo: copia aquí tu código y pégalo en el otro, en «Traer progreso». Se <strong>suman</strong> los dos: no se pierde nada. Un caso que ya resolviste en un dispositivo puede volver a salir una vez en el otro.</p>
 <h3>Mi código</h3><textarea id="syOut" readonly>${esc(code)}</textarea>
 <div class="row"><button class="btn" id="syCopy">Copiar código</button></div>
 <h3>Traer progreso de otro dispositivo</h3><textarea id="syIn" placeholder="Pega aquí el código (empieza por INV1.)"></textarea>
 <div class="row"><button class="btn" id="syGo">Traer progreso</button><button class="opt" id="syBack">Volver</button></div>
 <p class="hint" id="syMsg" role="status"></p></div>`;
 const msg=t=>document.getElementById('syMsg').textContent=t;
 document.getElementById('syCopy').onclick=()=>{const ta=document.getElementById('syOut');
  const fall=()=>{ta.focus();ta.select();try{document.execCommand('copy');msg('Copiado.')}catch(_){msg('Selecciona el texto y cópialo a mano.')}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(code).then(()=>msg('Copiado.'),fall);else fall()};
 document.getElementById('syGo').onclick=()=>{try{const r=importCode(document.getElementById('syIn').value);msg(`Hecho: ${r.nr} ${r.nr===1?'caso resuelto nuevo':'casos resueltos nuevos'} y ${r.nc} ${r.nc===1?'fallo nuevo':'fallos nuevos'} en la cola.`);document.getElementById('syIn').value='';document.getElementById('syOut').value=exportCode()}catch(e){msg(e.message)}};
 document.getElementById('syBack').onclick=comisaria;
}
/* v0.19: se cargan todos los paquetes de dlc/index.json. Cada viñeta queda marcada con su ley (v.ley) y sus leyes
   necesarias (v.leyes, por defecto la suya). Un id repetido entre paquetes se descarta con aviso. */
const cargaJSON=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+': '+r.status);return r.json()});
cargaJSON('dlc/index.json').then(ix=>Promise.all(ix.paquetes.map(f=>cargaJSON('dlc/'+f)))).then(ps=>{
 const ids=new Set();
 ps.forEach(d=>{const l=d.ley.id;DLCS[l]=d;LEYES.push(l);
  d.vinetas.forEach(v=>{if(ids.has(v.id)){console.warn('Viñeta repetida entre paquetes:',v.id);return}ids.add(v.id);v.ley=l;if(!v.leyes)v.leyes=[l];VIN.push(v);VBY[v.id]=v})});
 /* v0.20: los escenarios que no estaban en DISTRITOS se abren con los casos que traen los DLC (campo «distrito»). */
 VIN.forEach(v=>{const lid=v.distrito;if(!lid||!LUGARES[lid])return;let D=DISTRITOS.find(d=>d.lugar===lid);
  if(!D){D={id:lid,lugar:lid,ids:[],seed:1000+[...lid].reduce((a,ch)=>a*31+ch.charCodeAt(0)&0xffff,7)};DISTRITOS.push(D)}
  if(!DISTRITOS.some(d=>d.ids.includes(v.id)))D.ids.push(v.id)});
 DISTRITOS.forEach(d=>{if(!progs[d.id])progs[d.id]=load(KP(d.id),{res:[],quem:[],sup:false})});
 document.getElementById('dlcInfo').textContent=`${ps.length} DLC · ${VIN.length} viñetas (actívalos en la Comisaría)`;
 start('distrito','estacion');
 document.getElementById('tAut').textContent=self.APP_AUTHOR||'sdruste-dot';const go=document.getElementById('goStart');go.disabled=false;go.onclick=()=>{document.getElementById('title').classList.add('off');mapa()}})
 .catch(err=>{document.getElementById('title').classList.add('off');document.getElementById('menuBody').innerHTML='<h2>No se pudo cargar el paquete</h2><p>'+esc(err.message)+'</p>';document.getElementById('menu').classList.add('show')});
}
