// Your past: every planetary period from birth to today, turning points, and a check against real events.
{
const{$,E,fill,dt,ask,why,SAFE,S,save,views,arr,str,MON,DAY,split,PH}=App,YR=365.25*DAY;
const HS=[
['your nature and confidence','family, food and speech','brothers, sisters and neighbours','home, mother or a house move','play, talent and early learning','school discipline and rivals','close friends','sudden changes at home','father, faith and family trips','praise, prizes or early duties','friends and wishes coming true','time alone or away from family'],
['finding your identity','family money and self-worth','hobbies, skills and siblings','home life and schooling','studies, exams and first romance','competition and hard study','friendships and attraction','a change of direction','higher studies, teachers and travel','first goals, job or public role','friend groups and first income','hostel, another city or being alone'],
['health habits, confidence and a fresh start','income, savings and family','new skills, short travel and siblings','home, property, vehicle or mother','children, creativity, learning or romance','hard work, debts, rivals or a new job','marriage, partner or business deals','change, tax, insurance or shared money','fortune, father, higher learning or long travel','career, promotion or public name','gains, friends and goals reached','expenses, foreign places, rest or endings']];
const stage=a=>a<13?0:a<22?1:2,SN=['Childhood','Youth','Adult life'];
const ord=n=>'1st 2nd 3rd 4th 5th 6th 7th 8th 9th 10th 11th 12th'.split(' ')[n-1];
const LT={Su:['recognition, confidence and dealings with authority','ego clashes and trouble with seniors'],Mo:['closeness, care and popularity','mood swings and restlessness'],Ma:['courage, drive and quick results','quarrels, haste and impatience'],Me:['learning, friends, trade and good communication','worry, indecision and paper problems'],Ju:['guidance, growth, study and helpful elders','over-promising and overspending'],Ve:['affection, comfort, art and enjoyment','indulgence and relationship strain'],Sa:['discipline, solid work and maturity','delay, pressure and loneliness'],Ra:['bold change, new places and ambition','confusion, risk and wrong company'],Ke:['insight, skill and letting go','detachment, breaks and loss of interest']};
// support score of a planet as period ruler
const tone=(c,p)=>{const x=c.g[p];let s=0;if(['Exalted','Own sign','Mooltrikona'].includes(x.dignity))s+=2;else if(x.dignity==='Friendly sign')s+=1;else if(x.dignity==='Debilitated')s-=2;else if(x.dignity==='Enemy sign')s-=1;if(x.combust)s-=1;if([1,4,5,7,9,10,11].includes(x.house))s+=1;if([8,12].includes(x.house))s-=1;const f=c.fun[p]||'';if(/^Helpful|^Yoga/.test(f))s+=1;if(/^Diff/.test(f))s-=1;return s};
Object.assign(App,{tone,LT,HS,stage});
const EV=[['Started or changed a job',[10,6],'Sa'],['Got married or committed',[7,2],'Ve'],['Became a parent',[5,9],'Ju'],['Bought or moved home',[4,11],'Ma'],['Finished a course or big exam',[5,4],'Me'],['Started a business',[7,10],'Me'],['Big rise in income',[11,2],'Ju'],['Moved to another city or country',[12,9],'Ra']];
const link=(c,H,K,p)=>p===K||H.some(h=>c.houses[h-1].lord===p||c.g[p].house===h);
let cache={};
function periods(c){const k=JSON.stringify(c.b);if(cache.k===k)return cache.v;const n=new Date(),ss=J.sadesati(c),v=[];
  for(const M of J.vim(c)){if(M.s>n)break;const A=J.under(M).filter(o=>o.e>c.t&&o.s<n).map(o=>{const s=new Date(Math.max(o.s,c.t)),e=o.e,m=new Date((+s+Math.min(+e,+n))/2),a0=(s-c.t)/YR,a1=(e-c.t)/YR,st=stage((m-c.t)/YR),x=c.g[o.lord],H=[...new Set([x.house,...x.rules])],t=tone(c,o.lord)+tone(c,M.lord)*.5,sade=ss.sade.some(q=>q.s<m&&m<q.e),dh=ss.dhaiya.some(q=>q.s<m&&m<q.e);return{o,s,e,a0,a1,st,H,sade,dh,t:t-(sade?1:0)-(dh?.5:0),id:M.lord+o.lord+Math.round(a0)}});if(A.length)v.push({M,A})}
  cache={k,v,ss};return v}
views.past=()=>{
  const c=App.C(),n=new Date(),unk=c.b.unk,Y=d=>unk?'about '+d.getFullYear():`${MON[d.getMonth()]} ${d.getFullYear()}`,P=periods(c),ss=cache.ss,R=(S.pastR=S.pastR||{})[c.b.id]=(S.pastR[c.b.id]||{}),ag=x=>Math.max(0,Math.floor(x));
  // turning points
  const T=[];P.forEach((p,i)=>{if(i)T.push([p.M.s,`${D.pn[p.M.lord]} chapter began`,`A new main period. Focus moved to ${LT[p.M.lord][0]}.`,1])});
  ss.sade.filter(q=>q.s<n).forEach(q=>{T.push([q.s<c.t?c.t:q.s,q.s<=c.t?'Born during Sade Sati':'Sade Sati began','Saturn came near your Moon. Tradition reads more duty, pressure and lessons in patience.',0]);if(q.e<n)T.push([q.e,'Sade Sati ended','Tradition reads relief and firmer ground.',1])});
  const ret=(p,yrs,t,x)=>{for(let k=1;k*yrs<(n-c.t)/YR;k++){const d=new Date(+c.t+k*yrs*YR);T.push([d,t(k),x,1,1])}};
  ret('Sa',29.457,k=>'Saturn returned to its birth place','Around this age people often settle their real priorities in work and family.');
  T.sort((a,b)=>a[0]-b[0]);
  fill('turn',...T.map(t=>E('div',t[3]?'tg':'tr',E('b','',`${t[4]?'around ':''}${t[4]||unk?t[0].getFullYear():Y(t[0])}, age ${ag((t[0]-c.t)/YR)}`),E('strong','',t[1]),E('span','',t[2]))));
  $('past-note').hidden=!unk;$('past-note').textContent=unk?`Birth time unknown: the order of these periods is right for the assumed Moon position, but every year below can shift by up to ${App.offBy(c)}. Sade Sati years are reliable if the Moon sign is right.`:'';
  // chapters
  const box=P.map((p,i)=>{const M=p.M.lord,x=c.g[M],[g,b]=split(PH[M][x.house-1]),d=E('details','chap'),a0=p.A[0].a0,a1=Math.min(p.A[p.A.length-1].a1,(n-c.t)/YR),sv=((S.pastAI||{})[c.b.id]||{})[M],out=E('div'),msg=E('p'),go=E('button','btn main ai',sv?'Write this chapter again':'Write this chapter in full detail');
    d.open=i>=P.length-2;msg.setAttribute('role','status');const im=E('i','dot');im.style.backgroundImage=`url(img/gem_${M}.webp)`;
    d.append(E('summary','',im,E('b','',`${D.pn[M]} chapter`),E('span','',` age ${ag(a0)} to ${ag(a1)}, ${Y(p.A[0].s)} to ${p.M.e>n?'now':Y(p.M.e)}`)),
      E('p','',`Main background of these years: ${D.pn[M]} in your ${ord(x.house)} house (${D.hs[x.house-1].toLowerCase()})${x.dignity?', '+x.dignity.toLowerCase():''}. `,g.join(' ')),
      ...p.A.map(q=>{const L=q.o.lord,y=c.g[L],[g2,b2]=split(PH[L][y.house-1]),lab=q.t>=2?['Mostly good','g']:q.t<=-1?['Testing time','r']:['Mixed',''],sub=q.H.slice(0,3).map(h=>HS[q.st][h-1]),w=E('div','per '+lab[1]);
        const adult=q.st===2;w.append(E('div','ph',E('b','',`${Y(q.s)} to ${q.e>n?'now':Y(q.e)}`),E('span','',`Age ${ag(q.a0)} to ${ag(Math.min(q.a1,(n-c.t)/YR))}, ${SN[q.st].toLowerCase()}`),E('span','chip '+lab[1],lab[0])),
          E('p','',E('b','','Likely subjects: '),sub.join('; ')+'.'),
          E('div','gline',E('b','','Good: '),LT[L][0]+'. '+(adult?g2.join(' '):'')),
          E('div','rline',E('b','','Hard: '),LT[L][1]+'. '+(adult?b2.join(' '):'')+(q.sade?' Sade Sati was also running, adding pressure.':q.dh?' A Saturn Dhaiya was also running, slowing things.':'')),
          E('span','basis',`Read from: ${D.pn[M]} main period, ${D.pn[L]} sub-period; ${D.pn[L]} sits in house ${y.house}${y.rules.length?' and rules '+y.rules.join(' and '):''}`));
        const r=E('div','rate',E('span','','Was this true?'));for(const[t,v]of[['Yes',1],['Partly',.5],['No',0]]){const k=E('button','btn',t);k.setAttribute('aria-pressed',R[q.id]===v);k.onclick=()=>{R[q.id]===v?delete R[q.id]:R[q.id]=v;save();r.querySelectorAll('button').forEach((z,j)=>z.setAttribute('aria-pressed',R[q.id]===[1,.5,0][j]));score(R)};r.append(k)}
        w.append(r);return w}),E('div','pair',go),msg,out);
    if(sv)showAI(out,sv);go.onclick=()=>write(c,p,go,msg,out,Y);return d});
  fill('chaps',...box);score(R);events()};
function score(R){const v=Object.values(R);$('pscore').textContent=v.length?`${v.length} ${v.length===1?'period':'periods'} checked. ${Math.round(v.reduce((a,b)=>a+b,0)/v.length*100)}% matched your memory. General statements often feel true, so the event check above is the fairer test.`:'Mark each period as you read. Your score appears here.'}
function events(){
  const c=App.C(),n=new Date(),X=(S.ev=S.ev||{})[c.b.id]=(S.ev[c.b.id]||[]),all=[];for(const M of J.vim(c))for(const o of J.under(M))if(o.e>+c.t+16*YR&&o.s<n)all.push([M.lord,o]);
  const act=(e,L)=>link(c,e[1],e[2],L),span=o=>Math.max(0,Math.min(+o.e,+n)-Math.max(+o.s,+c.t+16*YR)),tot=all.reduce((a,x)=>a+span(x[1]),0)||1;let hit=0,exp=0;
  const rows=X.map((q,i)=>{const e=EV[q.t],d=new Date(q.y,q.m-1,15),A=J.at(c,d),a=A[1],ok=!!a&&act(e,a.lord),base=all.filter(x=>act(e,x[1].lord)).reduce((s,x)=>s+span(x[1]),0)/tot;hit+=ok;exp+=base;const k=E('button','btn','Remove');k.onclick=()=>{X.splice(i,1);save();events()};
    return E('div','per '+(ok?'g':'r'),E('div','ph',E('b','',`${e[0]}, ${MON[q.m-1]} ${q.y}`),E('span','chip '+(ok?'g':'r'),ok?'Period matches':'No match')),E('p','',a?`You were in ${D.pn[A[0].lord]}, ${D.pn[a.lord]}. By chance alone, a match would happen ${Math.round(base*100)}% of the time.`:'Outside the calculated periods.'),k)});
  fill('evs',...rows,X.length?E('p','lead-p',`${hit} of ${X.length} events match. Chance alone would give about ${exp.toFixed(1)}. ${X.length<8?'Add at least eight events before you trust the result.':hit>exp+2?'That is better than chance here, though one person is still a small test.':'That is about what chance gives.'}`):E('p','','No events added yet.'))}
$('evform').onsubmit=e=>{e.preventDefault();const c=App.C(),[y,m]=$('ev-d').value.split('-').map(Number);if(!y)return;const now=new Date();if(y<c.b.y+16||new Date(y,m-1)>now)return $('ev-msg').textContent='Choose a month after age 16 and not in the future.';$('ev-msg').textContent='';S.ev[c.b.id].push({t:+$('ev-t').value,y,m});save();events()};
fill('ev-t',EV.map((e,i)=>{const o=E('option','',e[0]);o.value=i;return o}));
function showAI(out,v){out.replaceChildren(E('p','lead-p',str(v.overview)),E('div','time',...arr(v.parts).flatMap(x=>[E('b','',str(x.when)),E('div','',E('strong','',str(x.title)),E('p','',str(x.story)),str(x.good)?E('div','gline',E('b','','Good: '),str(x.good)):null,str(x.hard)?E('div','rline',E('b','','Hard: '),str(x.hard)):null,E('span','basis','Read from: '+str(x.basis)))])),E('div','psec',E('h3','','What these years taught, as tradition reads it'),E('p','',str(v.lesson))),E('div','psec',E('h3','','Questions to check it honestly'),E('ul','',...arr(v.ask).map(q=>E('li','',str(q))))))}
async function write(c,p,go,msg,out,Y){
  if(!S.list.length)return msg.textContent='Add your own birth chart first with New chart above.';const F=App.facts();if(F.age<18)return msg.textContent='Written readings are for people aged 18 or over.';
  go.disabled=true;msg.textContent='Writing this chapter. This can take a minute or two…';const n=new Date(),id=c.b.id,M=p.M.lord;
  const parts=p.A.map(q=>{const e=q.e>n?n:q.e,I=['Ju','Sa'].map(b=>D.pn[b]+' through houses '+[...new Set(J.ingress(b,q.s,e,12).map(x=>J.mod(x[1]-c.L.sign,12)+1))].join(','));return`${Y(q.s)} to ${q.e>n?'now':Y(q.e)}, age ${Math.floor(q.a0)}-${Math.floor((e-c.t)/YR)}: ${D.pn[q.o.lord]} sub-period${q.sade?', Sade Sati':''}${q.dh?', Dhaiya':''}; transits ${I.join('; ')}`});
  try{const s=await ask(),v=await s.json(`You are an honest Jyotish practitioner describing a person's PAST for one main period (${D.pn[M]} mahadasha). They will compare it with what really happened.
Use ONLY these calculated facts. Never add positions or dates.
Chart: ${JSON.stringify(F)}
Parts of this chapter: ${JSON.stringify(parts)}
${c.b.unk?`Birth time unknown: houses are from the Moon and years may shift by up to ${Math.ceil(c.err)} years. Say this in the overview.`:''}
Write specifically: kinds of situation, people involved, mood, study, work, home, money and relationships that fit the age at that time. For ages under 13 speak only of home, school, friends and temperament. For ages under 18 no romance beyond friendship. Give both good and hard sides. Word it as what tradition would expect ("tradition would expect..."), never as known fact, and never claim to know what happened. Avoid lines that fit everyone. Never suggest abuse, trauma, death, illness, affairs or crime in the past. ${SAFE} No verses or chapter numbers.
Reply with only JSON in ${$('past-lang').value}: {"overview":"3-4 sentences","parts":[{"when":"copy years and age","title":"short","story":"60-90 words","good":"1 sentence","hard":"1 sentence","basis":"period and transit"}],"lesson":"2 sentences","ask":["4 yes-or-no questions with years that could clearly show this reading is wrong"]}
One entry in parts for each part listed.`);
    S.pastAI=S.pastAI||{};(S.pastAI[id]=S.pastAI[id]||{})[M]=v;save();showAI(out,v);msg.textContent='';go.textContent='Write this chapter again'}
  catch(e){msg.textContent=why(e)}finally{go.disabled=false}}
$('past-lang').replaceChildren(...[...$('p-lang').options].map(o=>E('option','',o.textContent)));
}
