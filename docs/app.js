{
const $=i=>document.getElementById(i),arr=x=>Array.isArray(x)?x:[],str=x=>x==null?'':String(x);
const E=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;e.append(...k.filter(x=>x!=null&&x!==false).map(x=>x instanceof Node?x:String(x)));return e};
const esc=s=>str(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const TABS=[['today','Today'],['chart','Birth chart'],['detail','Detailed predictions'],['past','Your past'],['hard','Bad time help'],['wear','What to wear'],['future','Your future'],['unknown','No birth details'],['timing','Timing'],['strength','Yogas and strength'],['solutions','Problems and solutions'],['match','Matching'],['muhurta','Good days'],['palm','Palm'],['face','Face'],['reading','Full reading'],['sources','Sources and features']];
const KEY='jyotish-v1',DAY=864e5,MON='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const DELHI={n:'New Delhi, Delhi, India',lat:28.621,lon:77.215,tz:'Asia/Kolkata'};
const SAMPLE={id:'sample',name:'Sample: Indian independence, 1947',sex:'any',y:1947,m:8,d:15,h:0,mi:0,lat:28.621,lon:77.215,tz:'Asia/Kolkata',place:DELHI.n};
const PC={Su:'#c8324a',Mo:'#ece7de',Ma:'#dc6f55',Me:'#3f9a62',Ju:'#e0b24d',Ve:'#d9dde0',Sa:'#4468b8',Ra:'#cf7f3d',Ke:'#b3a760'},PT={La:'#3f0b37',Su:'#b84300',Mo:'#475569',Ma:'#c81e1e',Me:'#14713a',Ju:'#8a5a00',Ve:'#be185d',Sa:'#1d4ed8',Ra:'#4c1d95',Ke:'#7c4a21'};
const dot=p=>{const i=E('i','dot');i.style.backgroundImage=`url(img/gem_${p}.webp)`;return E('span','',i,`${D.pn[p]} ${D.ph[p]}`)};
const BAN={wear:['What to wear and what to avoid','Ring, thread, bottu, dress, rudraksha, lamp and direction, chosen for your chart.'],hard:['Is a bad time running?','Why it feels hard, when it eases, and what you can do about it.'],past:['Your past','Every period from birth to today, with ages, good and hard sides, and a way to check it.'],detail:['Detailed predictions','Eleven areas of life: what the chart shows, past periods to check, and dates ahead.'],face:['Face reading','What tradition says, what science says, and a gentle reading of your own face.'],future:['Your future','The next days, months and years as tradition reads them, and what to do with them.','#8fe0e6'],unknown:['No birth details?','You can still get a reading. Start with what you do know.','#ffc24a'],chart:['Birth chart','Your kundli, drawn from the real sky at the moment of birth.','#8fe0e6'],timing:['Timing','Dashas, Saturn periods and transits, with dates.','#ffc24a'],strength:['Yogas and strength','What stands out in the chart, and what supports it.','#ffb3cf'],solutions:['Problems and solutions','Practical help first, then what tradition says.','#ffa183'],match:['Marriage matching','Two charts side by side, scored out of 36.','#ffd84a'],muhurta:['Find a good day','Days that meet the traditional rules for your plan.','#8fe0e6'],palm:['Read a palm','Photograph a hand and see its lines traced and read.','#ff9cc4'],reading:['Full life reading','Past, present and future in your own language.','#ffc24a'],sources:['Sources and features','Where each rule comes from, and everything you can do here.','#ffb3cf']};
let S={list:[],cur:'sample',place:DELHI,style:'n',read:{}},C=null,cities=[],editing=null;
try{const x=JSON.parse(localStorage.getItem(KEY));if(x)S={...S,...x}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const all=()=>S.list.length?S.list:[SAMPLE],prof=()=>all().find(p=>p.id===S.cur)||all()[0];
const p2=n=>String(n).padStart(2,'0');
const clock=(d,tz,ref)=>{if(!d)return'none';const l=J.local(d,tz),h=l.h%12||12;return`${h}:${p2(l.mi)} ${l.h<12?'am':'pm'}${ref&&(l.d!==ref)?` (${l.d} ${MON[l.m-1]})`:''}`};
const dt=(d,tz='Asia/Kolkata')=>{const l=J.local(d,tz);return`${l.d} ${MON[l.m-1]} ${l.y}`};
const dms=x=>{const m=Math.floor(x*60+1e-6);return`${Math.floor(m/60)}° ${p2(m%60)}′`};
const names=a=>a.length?a.map(p=>D.pn[p]).join(', '):'none',rs=i=>`${D.rashi[i]} (${D.en[i]})`;
const tithi=i=>i===14?'Purnima':i===29?'Amavasya':(i<15?'Shukla ':'Krishna ')+D.tithi[i%15];
const fact=(b,s,x)=>{const d=E('div','',E('span','',s),E('b','',b));if(x)d.append(E('span','',x));return d};
const fill=(id,...k)=>$(id).replaceChildren(...k.flat().filter(Boolean));
const rows=(id,list)=>fill(id,list.flatMap(([a,b,bad])=>[E('div','',a),E('div',bad?'bad':'',b)]));
const table=(id,h,b)=>fill(id,E('thead','',E('tr','',...h.map(x=>E('th','',x)))),E('tbody','',...b.map(r=>E('tr','',...r.map(x=>E('td','',x))))));
const today=()=>{const n=new Date();return[n.getFullYear(),n.getMonth()+1,n.getDate()]},iso=a=>`${a[0]}-${p2(a[1])}-${p2(a[2])}`;

// Unknown birth time: houses are counted from the Moon (Chandra lagna), and the dasha error is worked out
const make=p=>{if(!p.unk)return J.chart(p);const b={...p,h:12,mi:0},t=J.toUTC(p.y,p.m,p.d,12,0,p.tz),mo=x=>J.sid('Mo',new Date(+t+x*DAY/2)),Y={Ke:7,Ve:20,Su:6,Mo:10,Ma:7,Ra:18,Ju:16,Sa:19,Me:17},c=J.chart({...b,lagna:mo(0)});
  const run=(from,to)=>{let s=0,x=from;for(let i=0;i<40;i++){const q=Math.min(.5,J.mod(to-x,360));if(q<1e-6)break;s+=q/(40/3)*Y[J.DL[Math.floor(x/(40/3))%9]];x=J.mod(x+q,360)}return s};
  c.err=Math.max(run(mo(-1),mo(0)),run(mo(0),mo(1)));const s0=Math.floor(mo(-1)/30),s1=Math.floor(mo(1)/30);if(s0!==s1)c.two=[s0,s1,Math.floor(mo(0)/30)];return c};
const offBy=c=>c.err<1?'about a year':`about ${Math.ceil(c.err)} years`;
// ---------- charts drawn as SVG
const NP=[[200,100],[100,48],[46,100],[100,200],[46,300],[100,352],[200,300],[300,352],[354,300],[300,200],[354,100],[300,48]];
function kundli(L,put,label,style=S.style){ // L: lagna sign, put: {sign:[text]}
  const line='stroke="#8a6420" stroke-width="2" fill="none"',list=(a,x,y,w)=>{const per=w||2,o=[];for(let i=0;i<a.length;i+=per)o.push(a.slice(i,i+per).map(q=>`<tspan fill="${PT[q.slice(0,2)]}">${q}</tspan>`).join(' '));return o.map((t,i)=>`<text x="${x}" y="${y+(i-(o.length-1)/2)*18}" text-anchor="middle" font-size="16" font-weight="700">${t}</text>`).join('')};
  let s='';
  if(style==='n'){s=`<path d="M200 4L396 200L200 396L4 200Z" fill="#faf4e6"/><path d="M200 4L298 102L200 200L102 102Z" fill="#f0dfb8"/><path ${line} d="M4 4H396V396H4ZM4 4L396 396M396 4L4 396M200 4L396 200L200 396L4 200Z"/>`;
    const T=[[200,172],[100,86],[84,104],[172,204],[84,304],[100,326],[200,238],[300,326],[316,304],[228,204],[316,104],[300,86]];
    for(let h=0;h<12;h++){const g=(L+h)%12,[x,y]=NP[h];s+=`<text x="${T[h][0]}" y="${T[h][1]}" text-anchor="middle" font-size="14" style="fill:#8a6420">${g+1}</text>`+list([...(h?[]:['La']),...(put[g]||[])],[1,3,4,5,9,11].includes(h)?x:x,y-([1,11].includes(h)?6:[5,7].includes(h)?-8:0),[2,4,8,10].includes(h)?1:3)}}
  else{const pos=[[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1],[0,0]];s=`<rect x="102" y="102" width="196" height="196" fill="#faf4e6"/><path ${line} d="M4 4H396V396H4ZM102 4V396M298 4V396M4 102H396M4 298H396M200 4V102M200 298V396M4 200H102M298 200H396"/>`;
    pos.forEach(([a,b],g)=>{const x=4+a*98,y=4+b*98;s+=`<text x="${x+7}" y="${y+18}" font-size="13" style="fill:#8a6420">${D.hi[g]}</text>`+list([...(g===L?['La']:[]),...(put[g]||[])],x+49,y+58,3)});s+=`<text x="200" y="206" text-anchor="middle" font-size="19">${esc(label)}</text>`}
  const d=E('div');d.innerHTML=`<svg class="kun" viewBox="0 0 400 400" role="img" aria-label="${esc(label)} chart, lagna in ${D.rashi[L]}. ${Object.entries(put).map(([g,a])=>D.rashi[g]+': '+a.join(' ')).join('; ')}">${s}</svg>`;return d}
const putBy=(g,f)=>{const o={};for(const p of J.P){const s=f(g[p]);(o[s]=o[s]||[]).push(p+(g[p].retro?'℞':''))}return o};

// ---------- sky wheel
function wheel(){
  const off=+$('scrub').value,d=new Date(Date.now()+off*DAY),g=J.sky(d),l=J.limbs(d),R=(r,a)=>{const t=(180+a)*Math.PI/180;return[300+r*Math.cos(t),300+r*Math.sin(t)].map(n=>n.toFixed(1))};
  let s='<image href="img/disc.webp" width="600" height="600"/>';
  {const[u,v]=R(190,l.m),[x,y]=R(214,l.m);s+=`<path d="M${u} ${v}L${x} ${y}" stroke="#9c1233" stroke-width="4"/>`}
  const o=[...J.P].sort((a,b)=>g[a].lon-g[b].lon),lv={};o.forEach((p,i)=>{const used=o.slice(0,i).filter(q=>Math.abs(J.diff(g[p].lon,g[q].lon))<17).map(q=>lv[q]);let k=0;while(used.includes(k))k++;lv[p]=k});
  for(const p of o){const r=162-lv[p]*46,[x,y]=R(r,g[p].lon).map(Number),[u,v]=R(190,g[p].lon);s+=`<path d="M${u} ${v}L${x} ${y}" stroke="#5a3a10" stroke-width="1.5"/><ellipse cx="${x+4}" cy="${y+6}" rx="20" ry="18" fill="#3a240a" opacity=".28"/><image href="img/gem_${p}.webp" x="${x-22}" y="${y-22}" width="44" height="44"/><text x="${x}" y="${y+34}" text-anchor="middle" stroke="#d9bd8a" stroke-width="4" paint-order="stroke">${D.pn[p]}</text>`}
  $('wheel').innerHTML=`<svg viewBox="0 0 600 600" role="img" aria-label="Zodiac wheel. ${J.P.map(p=>D.pn[p]+' in '+D.rashi[g[p].sign]).join(', ')}">${s}</svg>`;
  $('skyline').textContent=`${dt(d,S.place.tz)}, ${clock(d,S.place.tz)}. Moon in ${D.rashi[l.moon]}, ${D.nak[l.nak]} nakshatra. ${tithi(l.tithi)}.`;
}
// ---------- today
function pday(){return($('pdate').value||iso(today())).split('-').map(Number)}
function renderToday(){
  const[y,m,d]=pday(),L=S.place,z=L.tz,p=J.panchang(y,m,d,L.lat,L.lon,z);
  if(!p){fill('limbs',E('p','','The Sun does not rise and set on this day at this place, so a panchang cannot be made.'));return}
  const T=x=>clock(x,z,d),span=a=>`${T(a[0])} to ${T(a[1])}`,l=p.l;
  fill('limbs',fact(tithi(l.tithi),'Tithi','until '+T(p.e.tithi)),fact(D.nak[l.nak],'Nakshatra',`pada ${l.pada}, until ${T(p.e.nak)}`),fact(D.yoga[l.yoga],'Yoga','until '+T(p.e.yoga)),fact(D.kar[p.kar[0][0]],'Karana',`until ${T(p.kar[0][2])}${p.kar[1]?', then '+D.kar[p.kar[1][0]]:''}`),fact(D.wd[p.wd],'Vara','ruled by '+D.pn[J.WL[p.wd]]));
  rows('hours',[['Brahma Muhurta',span(p.brahma)],['Abhijit Muhurta'+(p.wd===3?' (avoided on Wednesday)':''),span(p.abhijit)],['Vijaya Muhurta',span(p.vijaya)],['Nishita Muhurta',span(p.nishita)],['Rahu Kaal, avoid',span(p.rahu),1],['Yamaganda, avoid',span(p.yama),1],['Gulika Kaal',span(p.guli),1],...p.dur.map(x=>['Dur Muhurta, avoid',span(x),1]),...(p.bhadra.length?p.bhadra.map(x=>['Bhadra, avoid',`${T(x[1])} to ${T(x[2])}`,1]):[['Bhadra','none']])]);
  const mo=p.month,ho=C&&!S.list.length?null:C;
  const cal=[['Sunrise',T(p.sr)],['Sunset',T(p.ss)],['Moonrise',T(p.moonrise)],['Moonset',T(p.moonset)],['Month (amanta)',(mo.adhika?'Adhika ':'')+D.month[mo.i]],['Month (purnimanta)',(mo.adhika?'Adhika ':'')+D.month[mo.pur]],['Paksha',l.tithi<15?'Shukla (waxing)':'Krishna (waning)'],['Vikram Samvat',p.vikram],['Shaka',p.shaka],['Samvatsara',D.sam[p.samvatsara]],['Ritu',D.ritu[p.ritu]],['Ayana',p.uttar?'Uttarayana':'Dakshinayana'],['Sun and Moon signs',`${D.rashi[l.sun]}, ${D.rashi[l.moon]}`],['Panchaka',p.panchaka?'yes':'no',p.panchaka]];
  if(ho){const t=J.mod(l.nak-ho.g.Mo.nak,27)%9,c=J.mod(l.moon-ho.g.Mo.sign,12)+1;cal.push([`Tara bala, ${prof().name}`,D.tara[t],[2,4,6].includes(t)],['Chandra bala',`Moon is ${c} from your Moon sign, ${[1,3,6,7,10,11].includes(c)?'supportive':'neutral or weak'}`])}else cal.push(['Tara and Chandra bala','add your birth chart']);
  rows('cal',cal);
  const now=new Date(),tile=(n,a,ok,x)=>E('div',(ok?'ok':'')+(a[0]<=now&&now<a[1]?' now':''),E('b','',n),E('br'),span(a),x?E('br'):null,x||'');
  fill('chog',p.chog.map(c=>tile(c[0],[c[1],c[2]],['Amrit','Shubh','Labh','Char'].includes(c[0]))));
  fill('hora',p.hora.map(h=>tile(D.pn[h[0]],[h[1],h[2]],['Ju','Ve','Me','Mo'].includes(h[0]))));
  rows('vrata',J.vrata(y,m,d,45,L.lat,L.lon,z).map(v=>[`${v[1]}, ${v[2]}`,`${v[0].getUTCDate()} ${MON[v[0].getUTCMonth()]}`]));
  rows('ecl',J.eclipses(p.sr).map(e=>[`${e[1]}, ${e[2]}`,`${dt(e[0],z)}, ${clock(e[0],z)}`]));
}
// ---------- birth chart
function renderChart(){
  const c=C,g=c.g,z=c.b.tz,n=+$('varga').value||1,v=J.VARGA.find(x=>x[0]===n);
  const ch=J.varga(c.L.lon,n);fill('kundli',kundli(ch,putBy(g,x=>J.varga(x.lon,n)),`${v[1]} D${n}`),E('p','small',`${v[1]}: ${v[2]}. Numbers in the North Indian chart are signs, 1 for Mesha. ℞ marks a retrograde planet.`));
  const m=g.Mo,l=c.pan,bw=c.sr?c.wd:J.local(c.t,z).wd,nd=['Adi','Madhya','Antya'][[0,1,2,2,1,0][m.nak%6]],fun=k=>names(Object.keys(c.fun).filter(p=>c.fun[p].startsWith(k)));
  const only=x=>c.b.unk?null:x;
  fill('glance',c.b.unk?null:fact(rs(c.L.sign),'Lagna',`${dms(c.L.deg)}. Traditionally ${D.trait[c.L.sign]}.`),fact(rs(m.sign),'Moon sign',`Traditionally ${D.trait[m.sign]}.`),fact(rs(g.Su.sign),'Sun sign (sidereal)',`Traditionally ${D.trait[g.Su.sign]}.`),fact(`${D.nak[m.nak]}, pada ${m.pada}`,'Birth star','ruled by '+D.pn[m.nakLord]),fact(fun('Helpful'),'Helpful planets',`Yogakaraka: ${fun('Yoga')}`),fact(fun('Difficult'),'Difficult planets',`Mixed: ${fun('Mixed')}`));
  table('tplan',['Planet','Sign','Nakshatra','House','Condition','Aspects','Sub lord'],J.P.map(p=>{const x=g[p];return[dot(p),`${D.rashi[x.sign]} ${dms(x.deg)}`,`${D.nak[x.nak]} ${x.pada} (${D.pn[x.nakLord]})`,`${x.house}${x.chalit!==x.house?`, chalit ${x.chalit}`:''}`,E('span','',...[x.dignity,x.varg&&'Vargottama',x.combust&&'Combust',x.retro&&'Retrograde',x.age+' state'].filter(Boolean).map(t=>E('span','chip'+(/^(Exalted|Mool|Own|Friendly|Varg)/.test(t)?' g':/^(Debil|Enemy|Combust)/.test(t)?' r':''),t))),(p==='Ra'||p==='Ke')?'not used':x.aspects.join(', '),D.pn[x.sub]]}));
  table('thouse',['House','Sign','Lord','Lord sits in','Planets here','Aspected by'],c.houses.map(h=>[`${h.n}. ${D.hs[h.n-1]}`,D.rashi[h.sign],D.pn[h.lord],`house ${h.lordHouse}`,names(h.in),names(h.asp)]));
  if(window.App&&App.simple)App.simple(c);
  const an=J.GANA[m.nak],syl=D.syl[m.nak].split(' ');
  fill('star',fact(D.deity[m.nak],'Deity of the star'),fact(D.sym[m.nak],'Symbol'),fact(syl[m.pada-1],'Name syllable for this pada','All four: '+syl.join(', ')),fact({D:'Deva',M:'Manushya',R:'Rakshasa'}[an],'Gana'),fact(J.YN[J.YONI[m.nak]],'Yoni'),fact(nd,'Nadi'),fact(tithi(l.tithi),'Birth tithi'),fact(D.yoga[l.yoga],'Birth yoga'),fact(D.kar[l.karana],'Birth karana'),fact(D.wd[bw],'Vedic weekday','counted from sunrise'));
  const kr={Atma:'soul',Amatya:'career',Bhratri:'siblings',Matri:'mother',Putra:'children',Gnati:'rivals',Dara:'partner'};
  fill('spec',c.b.unk?E('p','','Arudha, Upapada and the time-based lagnas need a birth time, so they are left out.'):null,only(fact(D.rashi[c.arud[0].sign],'Arudha lagna',`how others see you, house ${c.arud[0].house}`)),only(fact(D.rashi[c.arud[11].sign],'Upapada lagna',`marriage, house ${c.arud[11].house}`)),(c.b.unk?[]:c.sp).map(s=>fact(`${D.rashi[s.sign]} ${dms(s.deg)}`,s.n)),fact(D.rashi[c.karakamsa],'Karakamsha','Atmakaraka’s navamsha sign'),fact(D.ishta[c.ishta],'Ishta devata',`by ${D.pn[c.ishta]}, 12th from Karakamsha`),J.P.filter(p=>g[p].karaka).map(p=>fact(D.pn[p],g[p].karaka+'karaka',kr[g[p].karaka])),only(fact(c.arud.map(a=>a.house).join(', '),'All twelve arudha padas','houses, for A1 to A12')),fact(dms(c.ayan),'Lahiri ayanamsa'));
  const s7=J.P.slice(0,7);table('trel',['Planet',...s7.map(p=>D.pn[p])],s7.map(p=>[D.pn[p],...s7.map(q=>q===p?'':g[p].rel[q])]));
}
// ---------- timing
function dash(list,box,lv){box.replaceChildren(...list.map(o=>{const w=E('div'),b=E('button',o.s<=new Date()&&new Date()<o.e?'on':'',E('span','',D.pn[o.lord]),E('span','',`${o.s<C.t?'birth':dt(o.s)} to ${dt(o.e)}`)),k=E('div','in');b.setAttribute('aria-expanded','false');b.onclick=()=>{if(lv>=3)return;const open=k.childNodes.length;b.setAttribute('aria-expanded',String(!open));open?k.replaceChildren():dash(J.under(o).filter(x=>x.e>C.t),k,lv+1)};if(lv>=3){b.disabled=true;b.style.cursor='default';b.removeAttribute('aria-expanded')}w.append(b,k);return w}))}
let slow=null;
function renderTiming(){
  const c=C,n=new Date(),A=J.at(c,n),bal=J.vim(c)[0],rem=(bal.e-c.t)/DAY/365.25;
  fill('tnow',['Mahadasha','Antardasha','Pratyantar','Sukshma'].map((t,i)=>A[i]&&fact(D.pn[A[i].lord],t,`until ${dt(A[i].e)}. Themes: ${D.pm[A[i].lord]}.`)),!A.length&&E('p','','Today is outside this chart’s 120-year cycle.'),fact(`${D.pn[bal.lord]}, ${rem.toFixed(1)} years`,'Dasha balance at birth'));
  dash(J.vim(c),$('vim'),1);
  rows('yog8',J.yogini(c).filter(y=>y.e>c.t).slice(0,18).map(y=>[`${y.n} (${D.pn[y.lord]})${y.s<=n&&n<y.e?', now':''}`,`${dt(y.s<c.t?c.t:y.s)} to ${dt(y.e)}`,y.s<=n&&n<y.e]));
  const ss=J.sadesati(c),f=x=>`${dt(x.s)} to ${dt(x.e)}`,st=x=>x.s<=n&&n<x.e;
  rows('sade',ss.sade.map((x,i)=>[`Round ${i+1}${st(x)?', now':''}`,f(x),st(x)]));rows('dhai',ss.dhaiya.map(x=>[`${x.k===3?'4th':'8th'} from Moon${st(x)?', now':''}`,f(x),st(x)]));
  const g=J.sky(n);table('tgo',['Planet','Sign now','From Moon','From lagna','Points in that sign'],J.P.map(p=>[D.pn[p]+(g[p].retro?' (retrograde)':''),`${D.rashi[g[p].sign]} ${dms(g[p].deg)}`,String(J.mod(g[p].sign-c.g.Mo.sign,12)+1),String(J.mod(g[p].sign-c.L.sign,12)+1),c.bav[p]?`${c.bav[p][g[p].sign]} of 8`:'not used']));
  slow=slow||['Ju','Sa','Ra'].flatMap(p=>J.ingress(p,n,new Date(+n+1100*DAY),4).slice(1).map(x=>[x[0],p,x[1]])).sort((a,b)=>a[0]-b[0]);
  rows('ing',slow.map(x=>[`${D.pn[x[1]]} enters ${D.rashi[x[2]]}, house ${J.mod(x[2]-c.L.sign,12)+1} for this chart`,dt(x[0])]));
  const y0=c.b.y,yn=n.getFullYear(),sel=$('vyear');if(sel.dataset.k!==c.b.id+y0){sel.dataset.k=c.b.id+y0;fill('vyear',Array.from({length:110},(_,i)=>E('option','',y0+i)));sel.value=Math.min(y0+109,Math.max(y0,yn))}
  const v=J.solar(c,+sel.value);fill('varsh',kundli(v.L.sign,putBy(v.g,x=>x.sign),'Varsha '+sel.value));fill('vtext',fact(`${dt(v.t,c.b.tz)}, ${clock(v.t,c.b.tz)}`,'Year begins','Sun returns to its birth position'),fact(rs(v.L.sign),'Year lagna',D.trait[v.L.sign]),fact(rs(v.muntha),'Muntha',`house ${J.mod(v.muntha-v.L.sign,12)+1} of the year: ${D.hs[J.mod(v.muntha-v.L.sign,12)].toLowerCase()}`),fact(String(v.age),'Age completed'));
}
function renderStrength(){
  const c=C;fill('yogas',c.yogas.length?c.yogas.map(y=>E('div','card',E('h3','',y.n),E('div','',y.m+'.'),E('span','basis',y.why+'.'))):E('p','','None of the checked yogas are present. That is common and not a bad sign.'));
  table('tdosh',['Dosha','Result','Why'],c.doshas.map(d=>[d[0],d[1]?'Present':'Not present',d[2]]));
  fill('sav',c.houses.map(h=>{const i=E('i',h.sav>=28?'':'hi');i.style.width=h.sav/56*100+'%';return E('div','strip',`House ${h.n}`,E('div','',i),h.sav)}),E('p','small',`Total ${c.sav.reduce((a,b)=>a+b)} points. Red bars are below average.`));
  table('bav',['',...D.rashi.map(x=>x.slice(0,4)),'Sum'],Object.keys(c.bav).map(p=>[D.pn[p],...c.bav[p],c.bav[p].reduce((a,b)=>a+b)]));
  table('tpow',['Planet','Exaltation','Direction','Natural','Total of 180'],J.P.slice(0,7).sort((a,b)=>c.g[b].power-c.g[a].power).map(p=>{const x=c.g[p];return[D.pn[p],x.uchcha.toFixed(0),x.dig.toFixed(0),x.nais.toFixed(0),x.power.toFixed(0)]}));
}
// ---------- matching
function renderMatch(){
  const L=S.list;for(const k of['m-a','m-b']){const o=$(k).value;fill(k,L.map(p=>{const e=E('option','',p.name);e.value=p.id;return e}));if(L.some(p=>p.id===o))$(k).value=o}
  if(L.length<2){fill('mout',E('p','','Save two birth charts first. Use New chart above to add each person.'));return}
  if($('m-a').value===$('m-b').value)$('m-b').value=L.find(p=>p.id!==$('m-a').value).id;
  const f=id=>make(L.find(p=>p.id===id)),a=f($('m-a').value),b=f($('m-b').value),m=J.match(a,b),nm=x=>D.pn[x]||x,t=E('table','stack');t.id='tm-match';
  const mg=x=>x.hit.length?`Present from ${x.hit.join(', ')}${x.can.length?', reduced':''}`:'Not present';
  fill('mout',E('div','two',E('div','',E('div','big',`${m.total} / 36`),E('p','',m.total>=18?'At or above the customary mark of 18.':'Below the customary mark of 18.'),...m.notes.map(x=>E('p','',x)),E('p','','This score compares two Moon positions. It cannot measure love, respect or safety, so let the two people decide.')),E('div','facts',fact(mg(m.ma),`Mangal, ${a.b.name}`),fact(mg(m.mb),`Mangal, ${b.b.name}`),fact(m.rajju[0]===m.rajju[1]?'Same group, not advised':'Different groups, accepted','Rajju',m.rajju.join(' and ')),fact(m.vedha?'Clash':'No clash','Vedha'))),t);
  table('tm-match',['Koota','About',a.b.name,b.b.name,'Points'],m.rows.map(r=>[r[0],r[1],nm(r[2]),nm(r[3]),`${r[4]} of ${r[5]}`]));
}
// ---------- muhurta
$('u-go').onclick=()=>{const b=$('u-go'),[y,m,d]=($('u-from').value||iso(today())).split('-').map(Number);b.disabled=true;b.textContent='Checking days…';setTimeout(()=>{try{
  const L=S.place,mine=S.list.length?C.g.Mo.nak:null,r=J.muhurta($('u-kind').value,y,m,d,+$('u-n').value,L.lat,L.lon,L.tz,mine),ok=r.filter(x=>x.core&&x.score>=.7).slice(0,10),t=E('table','stack');t.id='tmu';
  fill('uout',E('h3','',ok.length?`Best days near ${L.n}`:'No day passes the main rules in this range. Try a longer range or a later start.'),ok.length?t:null);
  if(ok.length)table('tmu',['Day','Nakshatra at sunrise','Tithi','Abhijit window','Rules met','Not met'],ok.map(x=>[`${dt(x.p.sr,L.tz)}, ${D.wd[x.p.wd].match(/\((\w+)/)[1]}`,D.nak[x.p.l.nak],tithi(x.p.l.tithi),`${clock(x.p.abhijit[0],L.tz)} to ${clock(x.p.abhijit[1],L.tz)}`,`${x.T.filter(q=>q[1]).length} of ${x.T.length}`,x.T.filter(q=>!q[1]).map(q=>q[0]).join(', ')||'none']));
  $('uout').append(E('p','small','Based on the star and tithi at sunrise. For a wedding, confirm the exact hour and lagna with your family priest, since regional rules differ.'));
}finally{b.disabled=false;b.textContent='Find days'}},30)};
// ---------- problems
let prob=0;
function factors(q){ // chart factors tied to the houses of a problem
  const c=C,n=new Date(),L=q.h.map(h=>c.houses[h-1].lord),k=[...new Set([...L,q.p])],hit=p=>k.includes(p)||q.h.includes(c.g[p].house),A=J.at(c,n),next=[];
  for(const M of J.vim(c))for(const a of J.under(M))if(a.e>n&&next.length<3&&hit(a.lord)&&c.g[a.lord].dignity!=='Debilitated')next.push([M.lord,a]);
  return{A,next,hit,lines:[...q.h.map((h,i)=>`House ${h} (${D.hs[h-1].toLowerCase()}) is ruled by ${D.pn[L[i]]}, which sits in house ${c.g[L[i]].house}${c.g[L[i]].dignity?', '+c.g[L[i]].dignity.toLowerCase():''}. It has ${c.houses[h-1].sav} ashtakavarga points; 28 is average.`),`${D.pn[q.p]}, the natural significator, is in house ${c.g[q.p].house}${c.g[q.p].dignity?', '+c.g[q.p].dignity.toLowerCase():''}${c.g[q.p].combust?', combust':''}.`,A.length>1?`The running period is ${D.pn[A[0].lord]} and ${D.pn[A[1].lord]}, which ${hit(A[0].lord)||hit(A[1].lord)?'touches':'does not directly touch'} these houses.`:'']}}
function renderProb(){
  fill('probs',D.prob.map((q,i)=>{const b=E('button','btn',q.n);b.setAttribute('aria-pressed',i===prob);b.onclick=()=>{prob=i;renderProb();$('pout').scrollIntoView({block:'nearest'})};return b}));
  const q=D.prob[prob],f=factors(q),r=D.rem[q.p];
  fill('pout',E('h2','',q.n),E('div','two',E('div','card',E('h3','','What helps in real life'),E('ol','',...q.do.map(x=>E('li','',x))),E('p','',E('b','','Who can help: '),q.who)),E('div','card',E('h3','',`What tradition reads in ${S.list.length?prof().name:'the sample chart'}`),E('ul','',...f.lines.filter(Boolean).map(x=>E('li','',x))),f.next.length?E('p','',E('b','','Periods linked to this area: '),f.next.map(([M,a])=>`${D.pn[M]}-${D.pn[a.lord]}, ${dt(a.s)} to ${dt(a.e)}`).join('; ')+'. Do not wait for them to act.'):null,E('p','',E('b','','Traditional practice: '),`on ${r[0]}, chant “${r[1]}”, give ${r[2].toLowerCase()}. ${r[3]}.`))));
  table('trem',['Planet','Day','Name mantra','Give','Daily practice'],J.P.map(p=>[D.pn[p],...D.rem[p]]));
}
// ---------- Claude
const SAFE='Never state or hint at length of life, death, illness, diagnosis, pregnancy, infertility, accidents, crime, or certain divorce. Do not infer religion, caste, sexuality or any medical condition. Give no medical, legal or investment advice. Never frighten the reader, never advise buying gems or paid rituals, never blame them or anyone else on account of a chart.';
const ERR={not_granted:'You chose not to send your details. Press the button again if you change your mind.',sampling_disabled:'Written readings are not available right now. Everything else on the site still works.',rate_limited:'The limit for today has been reached. Please try again tomorrow.',session_expired:'Please reload the page.',refused:'This request could not be answered. Try wording it differently.',invalid_json:'The answer came back incomplete. Please try again.',cancelled:'Stopped.'};
const why=e=>ERR[e&&e.code]||'Something went wrong. Please try again.';
let smp=null;const ask=async()=>{smp=smp||(window.claude&&await claude.use('sample'));if(!smp)throw{code:'sampling_disabled'};return smp};
function facts(){const c=C,g=c.g,n=new Date(),t=J.sky(n),l=J.local(n,c.b.tz),age=l.y-c.b.y-((l.m*100+l.d)<(c.b.m*100+c.b.d)?1:0);return{age,born:c.b.y,birth_time_known:!c.b.unk,houses_counted_from:c.b.unk?'the Moon sign, because the birth time is unknown':'lagna',period_dates_uncertain_by_years:c.b.unk?Math.ceil(c.err):0,[c.b.unk?'moon_sign_as_lagna':'lagna']:D.rashi[c.L.sign],planets:Object.fromEntries(J.P.map(p=>[D.pn[p],`${D.rashi[g[p].sign]}, house ${g[p].house}, ${D.nak[g[p].nak]}, ${[g[p].dignity,g[p].retro&&'retrograde',g[p].combust&&'combust',g[p].varg&&'vargottama'].filter(Boolean).join(', ')}, navamsha ${D.rashi[J.varga(g[p].lon,9)]}, dashamsha ${D.rashi[J.varga(g[p].lon,10)]}`])),house_lords:c.houses.map(h=>`${h.n}: ${D.pn[h.lord]} in ${h.lordHouse}, ${h.sav} points`),yogas:c.yogas.map(y=>y.n+': '+y.why),doshas:c.doshas.filter(d=>d[1]).map(d=>d[0]),dashas:J.vim(c).filter(o=>o.s-c.t<95*365.25*DAY).map(o=>`${D.pn[o.lord]} age ${Math.max(0,(o.s-c.t)/DAY/365.25).toFixed(0)}-${((o.e-c.t)/DAY/365.25).toFixed(0)}`),running:J.at(c,n).slice(0,3).map(o=>`${D.pn[o.lord]} until ${dt(o.e)}`),transits_from_moon:Object.fromEntries(['Ju','Sa','Ra'].map(p=>[D.pn[p],J.mod(t[p].sign-g.Mo.sign,12)+1]))}}
const pal=()=>{const s=$('r-palm').checked&&window.Palm&&Palm.get();return s&&s.see?arr(s.see.hands).map(h=>({side:h.side,seen:h.seen})):null};
const base=()=>`You are writing a traditional Jyotish (Indian sidereal astrology, Lahiri, whole-sign houses) reading. Use ONLY these calculated facts; never recalculate or add positions:\n${JSON.stringify(facts())}\n${pal()?'Palm marks seen in a photo of the same person: '+JSON.stringify(pal())+'\nSay where chart and palm agree or differ.\n':''}Rules: tie every point to a named factor. Balance strengths with difficulties. Word it as what the tradition reads, never as certain fact. Do not quote verses or cite chapter numbers. If birth_time_known is false, read houses from the Moon (Chandra lagna), say so once, and give years instead of exact dates because the period dates are uncertain. ${SAFE} Write text values in ${$('r-lang').value}.`;
const adult=()=>facts().age>=18;
let ctl=null;
$('r-go').onclick=async()=>{
  if(!S.list.length)return $('r-msg').textContent='Add a birth chart first with New chart above.';
  if(!adult())return $('r-msg').textContent='Written readings are for people aged 18 or over.';
  if($('r-palm').checked&&!pal())return $('r-msg').textContent='There is no palm reading yet. Make one on the Palm page, or untick the box.';
  $('r-go').disabled=true;$('r-stop').hidden=false;$('r-msg').textContent='Writing the reading. This can take a minute or two…';ctl=new AbortController();const id=prof().id,got={},signal=ctl.signal;
  const A=base()+`\nMain interest: ${$('r-focus').value}.\nReply with only JSON: {"summary":"3 sentences","points":[{"title":"","text":"3-4 sentences","basis":"chart factor"}],"advice":["practical step"]}\nGive 10 points: temperament, strengths, difficulties, work, money, love and marriage, family, learning, energy and habits, inner life. Put the main interest first. 4 advice items.`;
  const B=base()+`\nReply with only JSON: {"past":[{"ages":"","text":"","basis":""}],"present":[{"ages":"","text":"","basis":""}],"future":[{"ages":"","text":"","basis":""}]}\nUse the dasha age ranges. past: up to 4 periods before the present age. present: 1-2 entries using running periods and transits. future: next 4 periods as tendencies and choices, not events. 2-3 sentences each.`;
  try{const s=await ask(),r=await Promise.allSettled([s.json(A,{signal}).then(v=>{got.a=v;show(got)}),s.json(B,{signal}).then(v=>{got.b=v;show(got)})]),bad=r.find(x=>x.status==='rejected');if(got.a||got.b){S.read[id]=got;save()}$('r-msg').textContent=bad?(got.a||got.b?'Part of the reading is missing. ':'')+why(bad.reason):'Your reading is ready.'}
  catch(e){$('r-msg').textContent=why(e)}finally{$('r-go').disabled=false;$('r-stop').hidden=true}};
$('r-stop').onclick=()=>ctl&&ctl.abort();
const pts=x=>E('div','card',E('h3','',str(x.title)),E('div','',str(x.text)),x.basis?E('span','basis','Read from: '+str(x.basis)):null);
function show(r){$('r-asks').hidden=!S.list.length;if(!r)return fill('rout');const o=[];if(r.a)o.push(E('p','lead-p',str(r.a.summary)),E('div','cards',...arr(r.a.points).map(pts)),E('h3','era','Practical advice'),E('ul','',...arr(r.a.advice).map(x=>E('li','',str(x)))));
  if(r.b){const t=E('div','time');for(const[k,n]of[['past','Past'],['present','Present'],['future','Future']]){if(!arr(r.b[k]).length)continue;t.append(E('h3','era',n));for(const x of r.b[k]){const c=k==='present'?'now':'';t.append(E('b',c,str(x.ages)),E('div',c,str(x.text),x.basis?E('span','basis','Read from: '+str(x.basis)):null))}}o.push(t)}
  fill('rout',o)}
$('r-askf').onsubmit=async e=>{e.preventDefault();const q=$('r-ask').value.trim();if(!q)return;if(!adult())return $('r-ans').textContent='Written readings are for people aged 18 or over.';$('r-askb').disabled=true;$('r-ans').textContent='Thinking…';
  try{const s=await ask();await s(base()+`\nAnswer in under 170 words of plain text, no markdown. If the chart cannot answer it, say so. For a serious decision, health or safety, say astrology cannot settle it and name who can help.\nQuestion: ${q}`,{cache:false,onText:({text})=>$('r-ans').textContent=text})}catch(x){$('r-ans').textContent=x&&x.code==='refused'?why(x):(x&&x.text?x.text+'\n\n':'')+why(x)}finally{$('r-askb').disabled=false}};
$('r-copy').onclick=async()=>{const r=S.read[prof().id]||{},o=[`Jyotish reading for ${prof().name} (tradition, not proven fact)`,''];if(r.a){o.push(str(r.a.summary),'');arr(r.a.points).forEach(x=>o.push(str(x.title),str(x.text),''));o.push(...arr(r.a.advice).map(str),'')}if(r.b)for(const k of['past','present','future'])arr(r.b[k]).forEach(x=>o.push(`${k}, age ${str(x.ages)}: ${str(x.text)}`));try{await navigator.clipboard.writeText(o.join('\n'));$('r-copy').textContent='Copied'}catch{$('r-copy').textContent='Copy not allowed here'}setTimeout(()=>$('r-copy').textContent='Copy reading',2000)};
$('planf').onsubmit=async e=>{e.preventDefault();const q=$('plan-q').value.trim();if(!q)return;$('plan-go').disabled=true;$('plan-msg').textContent='Working on your plan…';fill('plan');
  try{const s=await ask(),use=S.list.length&&adult(),v=await s.json(`A person describes a problem. Help them the way a sensible, kind adviser would. Reality first; astrology is only tradition and must never be the reason to delay real help.\n${use?'Calculated chart facts, use only these for the traditional part: '+JSON.stringify(facts()):'No chart is available; set tradition to an empty string.'}\n${SAFE}\nIf the message suggests suicide, self-harm, abuse, violence, a medical emergency or a child at risk: set urgent to a short warm message that puts safety first and names help (India: emergency 112, Tele-MANAS 14416, women's helpline 181, Childline 1098), leave tradition empty, and do not name or describe any method. For health, money or law, point to the right professional. Do not promise results.\nReply with only JSON in the language the person used: {"urgent":"","understanding":"1-2 sentences","today":["step"],"weeks":["step"],"signs":"how to tell it is working, and when to change course","help":"who to contact","tradition":"2-3 sentences naming the chart factors, worded as tradition"}\nGive 2-3 steps for today and 3-4 for the next four weeks, specific to what they wrote.\nProblem: ${q}`,{cache:false});
    const u=str(v.urgent),L=(t,a)=>arr(a).length?E('div','card',E('h3','',t),E('ol','',...a.map(x=>E('li','',str(x))))):null,T=(t,x)=>str(x)?E('div','card',E('h3','',t),E('div','',str(x))):null;
    fill('plan',u?E('p','lead-p bad',u):null,E('p','lead-p',str(v.understanding)),E('div','cards',...[L('Today',v.today),L('Next four weeks',v.weeks),T('How to tell it is working',v.signs),T('Who can help',v.help),u?null:T('What tradition says',v.tradition)].filter(Boolean)));$('plan-msg').textContent=''}
  catch(x){$('plan-msg').textContent=why(x)}finally{$('plan-go').disabled=false}};
// ---------- place search
const ALIAS={bangalore:'bengaluru',bombay:'mumbai',calcutta:'kolkata',madras:'chennai',poona:'pune',baroda:'vadodara',trivandrum:'thiruvananthapuram',mysore:'mysuru',vizag:'visakhapatnam',cochin:'kochi',calicut:'kozhikode',allahabad:'prayagraj',banaras:'varanasi',gurgaon:'gurugram',mangalore:'mangaluru',pondicherry:'puducherry'};
let cityJob=null;const needCities=()=>cityJob=cityJob||fetch('cities.json').then(r=>r.json()).then(x=>{cities=x;const i=document.activeElement;if(i&&i.dataset.place&&i.value.trim().length>1)i.dispatchEvent(new Event('input'))}).catch(()=>{cityJob=null});
function place(inp,pick){inp.dataset.place='1';inp.addEventListener('focus',needCities);const box=E('div','sug');box.hidden=true;inp.parentNode.append(box);const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  inp.addEventListener('input',()=>{pick(null);const q=norm(inp.value.trim());if(q.length<2){box.hidden=true;return}const hit=Object.keys(ALIAS).filter(k=>k.startsWith(q)).map(k=>ALIAS[k]),r=[];for(const c of cities){const n=c.k||(c.k=norm(c[0]+', '+c[1]));if(n.startsWith(q)||hit.some(h=>n.startsWith(h)))r.push(c);if(r.length>7)break}
    box.replaceChildren(...(r.length?r.map(c=>{const b=E('button','',`${c[0]}, ${c[1]}`);b.type='button';b.onclick=()=>{inp.value=b.textContent;box.hidden=true;pick({n:b.textContent,lat:c[2],lon:c[3],tz:c[4]});inp.focus()};return b}):[E('div','small',cities.length?'No match. Try a nearby larger town.':'City list is still loading.')]));box.hidden=false});
  inp.addEventListener('keydown',e=>{if(e.key==='Escape')box.hidden=true;if(e.key==='ArrowDown'&&!box.hidden){e.preventDefault();const b=box.querySelector('button');b&&b.focus()}});
  box.addEventListener('keydown',e=>{const n={ArrowDown:'nextSibling',ArrowUp:'previousSibling'}[e.key];if(n){e.preventDefault();(document.activeElement[n]||inp).focus()}if(e.key==='Escape'){box.hidden=true;inp.focus()}});
  document.addEventListener('pointerdown',e=>{if(!inp.parentNode.contains(e.target))box.hidden=true})}
let bp=null;place($('b-place'),v=>bp=v);place($('pplace'),v=>{if(v){S.place=v;save();draw()}});
// ---------- profiles
function openForm(p){editing=p;const f=$('birth');f.hidden=false;$('b-msg').textContent='';$('b-name').value=p?p.name:'';$('b-sex').value=p?p.sex:'any';$('b-date').value=p?`${String(p.y).padStart(4,'0')}-${p2(p.m)}-${p2(p.d)}`:'';$('b-time').value=p?`${p2(p.h)}:${p2(p.mi)}`:'';$('b-place').value=p?p.place:'';$('b-unk').checked=!!(p&&p.unk);$('b-time').disabled=$('b-unk').checked;bp=p?{n:p.place,lat:p.lat,lon:p.lon,tz:p.tz}:null;for(const i of['b-lat','b-lon','b-tz'])$(i).value='';$('b-name').focus()}
$('newc').onclick=()=>openForm(null);$('editc').onclick=()=>S.list.length?openForm(prof()):openForm(null);$('b-x').onclick=()=>$('birth').hidden=true;
$('b-unk').onchange=()=>{const u=$('b-unk').checked;$('b-time').disabled=u;if(u)$('b-time').value='12:00'};
let sure=0;$('delc').onclick=()=>{const b=$('delc');if(!S.list.length)return;if(!sure){sure=1;b.textContent='Tap again to delete';setTimeout(()=>{sure=0;b.textContent='Delete'},3000);return}sure=0;b.textContent='Delete';const id=prof().id;S.list=S.list.filter(p=>p.id!==id);delete S.read[id];for(const k of['deep','pastR','pastAI','ev','plan40','nextAI'])if(S[k])delete S[k][id];S.cur=(S.list[0]||SAMPLE).id;save();load()};
$('prof').onchange=()=>{S.cur=$('prof').value;save();$('birth').hidden=true;load()};
$('b-place').required=false;
$('birth').onsubmit=e=>{e.preventDefault();const la=$('b-lat').value.trim(),lo=$('b-lon').value.trim();let q=bp;
  if(la||lo){q={n:$('b-place').value.trim()||`${la}, ${lo}`,lat:+la,lon:+lo,tz:$('b-tz').value.trim()||'Asia/Kolkata'};let ok=la!==''&&lo!==''&&Math.abs(q.lat)<=66&&Math.abs(q.lon)<=180;try{new Intl.DateTimeFormat('en',{timeZone:q.tz})}catch{ok=false}if(!ok)return $('b-msg').textContent='Check the coordinates (latitude up to 66 degrees) and the time zone name.'}
  if(!q)return $('b-msg').textContent='Pick the birth place from the list, or enter coordinates.';
  const[y,m,d]=$('b-date').value.split('-').map(Number),u=$('b-unk').checked,[h,mi]=(u?'12:00':$('b-time').value).split(':').map(Number);
  const p={id:editing&&editing.id!=='sample'?editing.id:'c'+Date.now(),name:$('b-name').value.trim(),sex:$('b-sex').value,y,m,d,h,mi,lat:q.lat,lon:q.lon,tz:q.tz,place:q.n,unk:u};
  const i=S.list.findIndex(x=>x.id===p.id);i<0?S.list.push(p):S.list[i]=p;delete S.read[p.id];for(const k of['deep','pastR','pastAI'])if(S[k])delete S[k][p.id];S.cur=p.id;save();$('birth').hidden=true;load()};
// ---------- shell
const views={today:renderToday,chart:renderChart,timing:renderTiming,strength:renderStrength,match:renderMatch,solutions:renderProb,reading:()=>{show(S.read[prof().id]);$('r-msg').textContent=''},sources:feats};
const tab=()=>{const h=location.hash.slice(1);return TABS.some(t=>t[0]===h)?h:'today'};
let ready=false;
function draw(){if(!ready)return;const t=tab(),bn=BAN[t];$('ban').hidden=!bn;if(bn&&$('ban').dataset.t!==t){$('ban').dataset.t=t;const im=E('img');im.src=`img/${t}.webp`;im.alt='';im.width=1400;im.height=700;fill('ban',im,E('div','over',E('h2','',bn[0]),E('p','',bn[1])))}document.querySelectorAll('[data-tab]').forEach(e=>e.hidden=e.dataset.tab!==t);$('who').hidden=['today','palm','muhurta','sources','unknown','face'].includes(t);[...$('nav').querySelectorAll('a')].forEach(a=>{if(a.hash==='#'+t){a.setAttribute('aria-current','page');$('nav').scrollLeft=a.offsetLeft-$('nav').clientWidth/2+a.offsetWidth/2}else a.removeAttribute('aria-current')});if(views[t])views[t]()}
function load(){const p=prof();C=make(p);fill('prof',all().map(x=>{const o=E('option','',x.name);o.value=x.id;return o}));$('prof').value=p.id;$('delc').hidden=!S.list.length;$('editc').hidden=!S.list.length;
  $('wholine').textContent=(S.list.length?'':'You are looking at a sample. Add your own with New chart. ')+`${p.d} ${MON[p.m-1]} ${p.y}, ${p.unk?'time unknown':clock(C.t,p.tz)}, ${p.place}.`+(p.unk?` Houses are counted from the Moon, the traditional method when the time is not known. Period dates can be off by up to ${offBy(C)} either way.`+(C.two?` The Moon changed sign that day (${D.rashi[C.two[0]]} to ${D.rashi[C.two[1]]}); this reading uses ${D.rashi[C.two[2]]}.`:''):'');draw()}
function feats(){$('fcount').textContent=`All ${D.feat.length} features`;const q=$('fq').value.trim().toLowerCase(),L=D.feat.filter(f=>f[0].toLowerCase().includes(q)),g=TABS.map(([k,n])=>[k,n,L.filter(f=>f[1]===k)]).filter(x=>x[2].length);fill('feat',g.length?g.map(([k,n,a])=>{const l=E('a','',n);l.href='#'+k;return E('div','card',E('h3','',l,` (${a.length})`),E('div','',a.map(f=>f[0]).join('. ')+'.'))}):E('p','','Nothing matches that search.'))}
fill('nav',TABS.map(([k,n])=>{const a=E('a','',n);a.href='#'+k;return a}));
fill('varga',J.VARGA.map(v=>{const o=E('option','',`D${v[0]} ${v[1]}`);o.value=v[0];return o}));fill('r-lang',['English','Hindi','Telugu','Tamil','Kannada','Malayalam','Marathi','Bengali','Gujarati','Punjabi','Urdu'].map(x=>E('option','',x)));
$('style').value=S.style;$('style').onchange=()=>{S.style=$('style').value;save();renderChart()};$('varga').onchange=renderChart;$('vyear').onchange=renderTiming;$('m-a').onchange=$('m-b').onchange=renderMatch;$('fq').oninput=feats;
$('pdate').value=$('u-from').value=iso(today());$('pdate').onchange=renderToday;$('pplace').value=S.place.n;let wf=0;$('scrub').oninput=()=>{if(!wf)wf=requestAnimationFrame(()=>{wf=0;wheel()})};$('now').onclick=()=>{$('scrub').value=0;wheel()};
addEventListener('hashchange',()=>{draw();scrollTo(0,0)});
window.App={$,E,fill,rows,table,fact,kundli,putBy,dt,clock,dot,place,ask,why,SAFE,S,save,views,p2,rs,dms,MON,DAY,arr,str,today,iso,PC,draw,start:()=>{if(ready)return;ready=true;draw()},load,facts,offBy,C:()=>C};
if(!window.Astronomy)$('skyline').textContent='The astronomy library did not load. Check your connection and reload the page.';
else{wheel();load();window.addEventListener('load',()=>setTimeout(needCities,2500))}
}
