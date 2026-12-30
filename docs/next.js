// The years ahead: coming turning points and every future period, in the same form as the past.
{
const{$,E,fill,dt,ask,why,SAFE,S,save,views,arr,str,MON,DAY,split,PH,tone,LT,HS,stage,reasons}=App,YR=365.25*DAY,SPAN=25;
const ord=n=>'1st 2nd 3rd 4th 5th 6th 7th 8th 9th 10th 11th 12th'.split(' ')[n-1];
const DO={Su:'Take responsibility in the open, and stay humble with seniors',Mo:'Keep steady routines and people who calm you',Ma:'Start the bold thing, and exercise daily',Me:'Learn, write, trade, and read every paper before signing',Ju:'Study, teach, seek good advice and save a fixed share',Ve:'Invest in relationships, home and craft, within a budget',Sa:'Do the slow, solid work and clear old dues',Ra:'Try new fields after checking facts twice',Ke:'Finish old matters and make time for quiet'};
// one entry per visit to a sign, joining the retrograde returns
const visits=(p,a,b,step)=>{const I=J.ingress(p,a,b,step),V=[];I.forEach((x,i)=>{const e=I[i+1]?I[i+1][0]:b,l=V.find(v=>v.k===x[1]&&x[0]-v.e<500*DAY);if(l){l.e=e;l.d+=e-x[0]}else V.push({k:x[1],s:x[0],e,d:e-x[0],first:i===0})});return V.filter(v=>!v.first&&v.d>120*DAY)};
const old=views.future;
views.future=()=>{old();
  const c=App.C(),n=new Date(),unk=c.b.unk,Y=(d,real)=>unk&&!real?'about '+d.getFullYear():`${MON[d.getMonth()]} ${d.getFullYear()}`,ag=d=>Math.floor((d-c.t)/YR),end=new Date(+n+SPAN*YR),T=[],ss=J.sadesati(c);
  for(const M of J.vim(c))if(M.s>n&&M.s<end){const t=tone(c,M.lord);T.push([M.s,`${D.pn[M.lord]} chapter begins`,`A new main period, lasting until ${Y(M.e)}. Focus moves to ${LT[M.lord][0]}.`,t>=0?1:0])}
  for(const q of ss.sade){if(q.s>n&&q.s<end)T.push([q.s,'Sade Sati begins','Saturn comes near your Moon. Tradition reads more duty and pressure. Save money and simplify beforehand.',0,1]);if(q.e>n&&q.e<end)T.push([q.e,'Sade Sati ends','Tradition reads relief, clearer thinking and firmer ground.',1,1])}
  const M0=c.g.Mo.sign;visits('Sa',n,end,10).forEach(q=>{const x=[q.s,q.k],k=J.mod(q.k-M0,12)+1;if(k===1)T.push([x[0],'Saturn reaches your Moon sign','The middle of Sade Sati. Protect sleep, keep promises small, avoid hurried decisions.',0,1]);if(k===11)T.push([x[0],'Saturn enters its best place','11th from your Moon. Tradition reads rewards for past work.',1,1]);if(k===3||k===6)T.push([x[0],'Saturn supports effort',`${ord(k)} from your Moon. Good for hard work that beats competition.`,1,1])});
  visits('Ju',n,new Date(+n+12*YR),8).forEach(q=>{const x=[q.s,q.k],k=J.mod(q.k-M0,12)+1;const W={2:'money and family',5:'learning, children and creativity',7:'marriage and partners',9:'fortune, teachers and travel',11:'income and goals'}[k];if(W)T.push([x[0],`Jupiter supports ${W.split(/,| and /)[0]}`,`${ord(k)} from your Moon, for about a year. Helpful for ${W}.`,1,1])});
  for(let k=1;k<4;k++){const d=new Date(+c.t+k*29.457*YR);if(d>n&&d<end)T.push([d,'Saturn returns to its birth place','People often review work and family priorities around this age.',1,1,1])}
  T.sort((a,b)=>a[0]-b[0]);
  fill('nturn',...T.map(t=>E('div',t[3]?'tg':'tr',E('b','',`${t[5]?'around '+t[0].getFullYear():Y(t[0],t[4])}, age ${ag(t[0])}`),E('strong','',t[1]),E('span','',t[2]))));
  // periods ahead, grouped by main period
  const G=[];for(const M of J.vim(c)){if(M.e<n||M.s>end)continue;const A=J.under(M).filter(o=>o.e>n&&o.s<end);if(A.length)G.push({M,A})}
  fill('nchaps',...G.map((p,i)=>{const M=p.M.lord,x=c.g[M],[g]=split(PH[M][x.house-1]),d=E('details','chap'),im=E('i','dot'),sv=((S.nextAI||{})[c.b.id]||{})[M],go=E('button','btn main ai',sv?'Write this future chapter again':'Write this future chapter in full detail'),msg=E('p'),out=E('div');im.style.backgroundImage=`url(img/gem_${M}.webp)`;d.open=i===0;msg.setAttribute('role','status');
    d.append(E('summary','',im,E('b','',`${D.pn[M]} chapter`),E('span','',` ${p.M.s<n?'now':Y(p.M.s)} to ${Y(p.M.e)}, age ${ag(p.M.s<n?n:p.M.s)} to ${ag(p.M.e)}`)),E('p','',`Main background: ${D.pn[M]} in your ${ord(x.house)} house (${D.hs[x.house-1].toLowerCase()})${x.dignity?', '+x.dignity.toLowerCase():''}. `,g.join(' ')),
      ...p.A.map(o=>{const L=o.lord,y=c.g[L],s=o.s<n?n:o.s,m=new Date((+s+ +o.e)/2),R=reasons(c,m),a=(m-c.t)/YR,st=stage(a),H=[...new Set([y.house,...y.rules])].slice(0,3),[g2,b2]=split(PH[L][y.house-1]),lab={g:['Mostly good','g'],m:['Mixed',''],r:['Testing time','r']}[R.v],sd=ss.sade.some(q=>q.s<m&&m<q.e),w=E('div','per '+lab[1]),
        jp=J.ingress('Ju',s,o.e,10).filter(q=>[2,5,7,9,11].includes(J.mod(q[1]-M0,12)+1)).map(q=>q[0]<=+s+DAY?'at the start':'from '+Y(q[0],1));
        const dy=E('button','btn','Add to prediction diary');dy.onclick=()=>{(S.log=S.log||[]).unshift({t:`${Y(o.s<n?n:o.s)} to ${Y(o.e)}: ${lab[0].toLowerCase()}, mainly about ${HS[st][H[0]-1]}`,d:`${o.e.getFullYear()}-${App.p2(o.e.getMonth()+1)}-${App.p2(o.e.getDate())}`,w:'This page',r:null});save();dy.textContent='Added';dy.disabled=true;App.diary()};
        w.append(E('div','ph',E('b','',`${o.s<n?'Now':Y(o.s)} to ${Y(o.e)}`),E('span','',`Age ${ag(s)} to ${ag(o.e)}`),E('span','chip '+lab[1],lab[0])),E('p','',E('b','','Likely subjects: '),H.map(h=>HS[st][h-1]).join('; ')+'.'),
          E('div','gline',E('b','','Good: '),LT[L][0]+'. '+(st===2?g2.join(' '):'')+(jp.length?` Jupiter gives extra support ${jp.slice(0,2).join(' and ')}.`:'')),E('div','rline',E('b','','Hard: '),LT[L][1]+'. '+(st===2?b2.join(' '):'')+(sd?' Sade Sati is also running, so go slowly.':'')),E('p','',E('b','','What to do: '),DO[L]+'.'),
          E('span','basis',`Read from: ${D.pn[M]} main period, ${D.pn[L]} sub-period; ${D.pn[L]} sits in house ${y.house}${y.rules.length?' and rules '+y.rules.join(' and '):''}`),E('div','rate',dy));return w}),E('div','pair',go),msg,out);
    if(sv)show(out,sv);go.onclick=()=>write(c,p,go,msg,out,Y,ag,n,end);return d}))};
function show(out,v){out.replaceChildren(E('p','lead-p',str(v.overview)),E('div','time',...arr(v.parts).flatMap(x=>[E('b','',str(x.when)),E('div','',E('strong','',str(x.title)),E('p','',str(x.story)),str(x.good)?E('div','gline',E('b','','Good: '),str(x.good)):null,str(x.hard)?E('div','rline',E('b','','Hard: '),str(x.hard)):null,str(x.do)?E('p','',E('b','','What to do: '),str(x.do)):null,E('span','basis','Read from: '+str(x.basis)))])),E('div','psec',E('h3','','Statements you can check later'),E('ul','',...arr(v.check).map(q=>E('li','',str(q))))),E('p','small','Tradition’s reading, not a fixed future.'))}
async function write(c,p,go,msg,out,Y,ag,n,end){
  if(!S.list.length)return msg.textContent='Add your own birth chart first with New chart above.';const F=App.facts();if(F.age<18)return msg.textContent='Written readings are for people aged 18 or over.';
  go.disabled=true;msg.textContent='Writing your future chapter. This can take a minute or two…';const id=c.b.id,M=p.M.lord;
  const parts=p.A.slice(0,9).map(o=>{const s=o.s<n?n:o.s,m=new Date((+s+ +o.e)/2),R=reasons(c,m),I=['Ju','Sa'].map(b=>D.pn[b]+' through houses '+[...new Set(J.ingress(b,s,o.e,12).map(x=>J.mod(x[1]-c.L.sign,12)+1))].join(','));return`${o.s<n?'now':Y(o.s)} to ${Y(o.e)}, age ${ag(s)}-${ag(o.e)}: ${D.pn[o.lord]} sub-period, overall ${{g:'supportive',m:'mixed',r:'testing'}[R.v]}; ${R.L.filter(q=>!q.dasha).map(q=>q.t).join(', ')}; transits ${I.join('; ')}`});
  try{const s=await ask(),v=await s.json(`You are an honest Jyotish practitioner describing the YEARS AHEAD for one main period (${D.pn[M]} mahadasha). Use ONLY these calculated facts. Never add positions or dates.
Chart: ${JSON.stringify(F)}
Parts: ${JSON.stringify(parts)}
${c.b.unk?`Birth time unknown: houses are from the Moon and years may shift by up to ${Math.ceil(c.err)} years. Say this in the overview.`:''}
For each part cover, where the facts support it: work, money, relationships and family, home or travel, learning and inner life. Be specific to this chart and to the age at that time. Give good and hard sides and one practical step. Word it as what tradition expects, never as certain. Never frighten. ${SAFE} No verses or chapter numbers.
Reply with only JSON in ${$('p-lang').value}: {"overview":"3-4 sentences","parts":[{"when":"copy years and age","title":"short","story":"70-100 words","good":"1 sentence","hard":"1 sentence","do":"1 step","basis":"period and transit"}],"check":["3 statements with dates that can clearly come true or fail"]}
One entry in parts for each part listed.`);
    S.nextAI=S.nextAI||{};(S.nextAI[id]=S.nextAI[id]||{})[M]=v;save();show(out,v);msg.textContent='';go.textContent='Write this future chapter again'}
  catch(e){msg.textContent=why(e)}finally{go.disabled=false}}
}
