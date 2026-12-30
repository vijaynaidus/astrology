// Full reading, shown at once from the calculated chart. Reuses the other pages so nothing contradicts.
{
const{$,E,fill,fact,dt,S,views,split,PH,study,AREA,LH}=App,old=views.reading,ord=n=>'1st 2nd 3rd 4th 5th 6th 7th 8th 9th 10th 11th 12th'.split(' ')[n-1];
const copyOf=(id,sel,a,b)=>[...$(id).querySelectorAll(sel)].slice(a,b).map(x=>{const y=x.cloneNode(true);y.removeAttribute('id');return y});
views.reading=()=>{old();
  const c=App.C(),g=c.g,unk=c.b.unk,n=new Date(),Y=d=>unk?'about '+d.getFullYear():dt(d),m=g.Mo,L=c.L.sign;
  views.hard();views.past();views.future();views.wear();
  const by=J.P.map(p=>({p,x:g[p],s:split(PH[p][g[p].house-1])})),st=by.filter(q=>['Exalted','Own sign','Mooltrikona'].includes(q.x.dignity)||q.x.varg),wk=by.filter(q=>['Debilitated','Enemy sign'].includes(q.x.dignity)||q.x.combust);
  const A=AREA.map(a=>({a,r:study(c,a)})),best=[...A].sort((x,y)=>y.r.n-x.r.n),sec=(t,...k)=>E('section','psec',E('h3','',t),...k),nm=q=>D.pn[q.p];
  const low=t=>t[0].toLowerCase()+t.slice(1);
  fill('r-full',
    E('p','lead-p',`${S.list.length?'':'This is the sample chart. '}${unk?`Moon sign ${D.rashi[m.sign]}, used in place of the lagna`:`Lagna ${D.rashi[L]}, Moon sign ${D.rashi[m.sign]}`}, birth star ${D.nak[m.nak]}. Tradition sees most support in ${low(best[0].a[1])} and ${low(best[1].a[1])}, while ${low(best[best.length-1].a[1])} needs the most patience.`),
    sec('Your nature',E('p','',`${unk?'':`The ${D.rashi[L]} lagna is read as ${D.trait[L]}. `}The Moon in ${D.rashi[m.sign]} makes the inner self ${D.trait[m.sign]}. The Sun in ${D.rashi[g.Su.sign]} gives a ${D.trait[g.Su.sign]} way of standing in the world. The birth star ${D.nak[m.nak]} belongs to ${D.deity[m.nak]} and is ruled by ${D.pn[m.nakLord]}: ${D.pm[m.nakLord]}.`),E('p','',PH.Mo[m.house-1])),
    E('div','gb',E('div','g',E('h3','','✓ Your strengths'),E('ul','',...(st.length?st:by.filter(q=>q.s[0].length).slice(0,3)).map(q=>E('li','',E('b','',`${nm(q)}${q.x.dignity?', '+q.x.dignity.toLowerCase():''}`),E('span','',q.s[0].join(' ')||`Gives steady ${D.pm[q.p]}.`))),...c.yogas.slice(0,4).map(y=>E('li','',E('b','',y.n+' yoga'),E('span','',y.m+'.'))))),
      E('div','r',E('h3','','! Be careful'),E('ul','',...[...wk.map(q=>E('li','',E('b','',`${nm(q)}${q.x.combust?', too close to the Sun':', '+q.x.dignity.toLowerCase()}`),E('span','',q.s[1].join(' ')||`${D.pm[q.p][0].toUpperCase()+D.pm[q.p].slice(1)} may need extra effort.`))),...by.filter(q=>!wk.includes(q)&&q.s[1].length).slice(0,Math.max(0,5-wk.length)).map(q=>E('li','',E('b','',nm(q)),E('span','',q.s[1].join(' '))))].slice(0,7)))),
    sec('Every area of your life',E('div','cards',...A.map(({a,r})=>{const v=r.n>=5?['Strong','g']:r.n>=3?['Moderate','']:['Needs effort','r'],[ok,ca]=split(PH[r.l][r.x.house-1]),now=r.now.slice(0,2).some(o=>r.link(o.lord)),nx=r.next.find(p=>p.o.s>n);
      return E('div','card',E('h3','',a[1]+' ',E('span','chip '+v[1],v[0])),E('p','',`${D.pn[r.l]}, its lord, is in the ${ord(r.x.house)} house. Results tend to come ${LH[r.x.house-1]}. ${ok.join(' ')}`),ca.length?E('p','',E('b','','Care: '),ca.join(' ')):null,E('p','',E('b','','Now: '),now?`active until ${r.now[1]?Y(r.now[1].e):''}. `:'quiet, slow progress. ',nx?E('b','','Next: '):'',nx?`${Y(nx.o.s)} to ${Y(nx.o.e)}.`:''),E('p','',E('b','','Do: '),a[6]))}))),
    sec('Your time now',...copyOf('h-now',':scope > *',0,2)),
    sec('Recent turning points',E('div','turns',...copyOf('turn',':scope > *',-4))),
    sec('Coming turning points',E('div','turns',...copyOf('nturn',':scope > *',0,8))),
    sec('What to wear and do',...copyOf('w-set','.rxs',0,1)),
    E('div','pair',...[['detail','Detailed predictions'],['past','Your past'],['future','Your future'],['hard','Bad time help']].map(([k,t])=>{const l=E('a','btn',t);l.href='#'+k;l.style.textDecoration='none';l.style.color='inherit';return l})));
};
$('r-copy').onclick=async()=>{const t=`Jyotish reading for ${App.C().b.name} (tradition, not proven fact)\n\n${$('r-full').innerText}\n\n${$('rout').innerText}`;try{await navigator.clipboard.writeText(t);$('r-copy').textContent='Copied'}catch{$('r-copy').textContent='Copy not allowed here'}setTimeout(()=>$('r-copy').textContent='Copy reading',2000)};
}
