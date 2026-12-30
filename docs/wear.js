// What to wear and do: ring, thread, bottu, dress, rudraksha, flower, lamp, direction, and what to avoid.
{
const{$,E,fill,table,S,save,views,RX,reasons,SHOOL,clock}=App,CAP=s=>s[0].toUpperCase()+s.slice(1);
// thread, bottu, rudraksha faces, flower, lamp, seat or study facing, smell
const W={
Su:['Saffron or red cotton','Red sandalwood paste (rakta chandan)','12','red hibiscus','ghee','east'],
Mo:['White cotton','White sandalwood paste','2','white jasmine','ghee','north-west'],
Ma:['Red cotton (mauli)','Red kumkum','3','red rose or hibiscus','sesame oil or ghee','south'],
Me:['Green cotton','Sandalwood with a little tulsi water','4','tulsi or durva leaves','ghee','north'],
Ju:['Yellow cotton dipped in turmeric','Turmeric or saffron (kesar)','5','marigold or any yellow flower','ghee','north-east'],
Ve:['White or cream silk','White sandalwood with rose water','6','white rose or lotus','ghee','south-east'],
Sa:['Black or dark blue cotton','Vibhuti (sacred ash)','7','blue aparajita','sesame oil','west'],
Ra:['Dark blue cotton','Vibhuti or sandalwood','8','any blue flower','mustard oil','south-west'],
Ke:['Grey or many-coloured cotton','Vibhuti','9','mixed flowers with durva','sesame oil','any calm corner']};
const AIM=[['Job and career','Sa'],['Money and savings','Ju'],['Marriage and love','Ve'],['Peace of mind','Mo'],['Studies and memory','Me'],['Courage, disputes','Ma'],['Respect, government work','Su'],['Fear, confusion','Ra']];
let aim=0;
const tile=(l,v,k,x)=>E('div','rx '+(k||'g'),E('span','',l),E('b','',v),x?E('span','',x):null);
function pick(){App.views.hard();const h=App.hardCtx;return{H:h.H1,C:h.C2,v:h.r.v}}
views.wear=()=>{
  const c=App.C(),n=new Date(),unk=c.b.unk,{H,C}=pick(),w=W[H],r=RX[H],pn=D.pn,foe=J.P.slice(0,7).filter(p=>p!==H&&(J.nat(H,p)<0||J.nat(p,H)<0));
  fill('w-set',E('p','lead-p',`Your helper planet is ${pn[H]}. Tradition suggests using its things to feel supported.`),E('div','rxs',
    tile('Ring stone',r[0],'g',unk?'Do not buy yet: birth time unknown':`Low-cost option: ${r[1]}`),tile('Ring metal and finger',CAP(r[2]),'g',CAP(r[3])),tile('Thread on the wrist',w[0]),tile('Bottu on the forehead',w[1]),tile('Dress colour',CAP(r[4])),tile('Rudraksha',w[2]+' mukhi','g','5 mukhi suits everyone and costs little'),tile('Flower to offer',CAP(w[3])),tile('Lamp',CAP(w[4])),tile('Sit facing for work or study',CAP(w[5])),tile('Day to begin',D.rem[H][0],'g',D.rem[H][1])));
  fill('w-no',E('div','rxs',...C.filter(p=>p!==H).flatMap(p=>[tile(`Stone of ${pn[p]}`,RX[p][0],'r','Tradition says it strengthens the pressure'),tile('Wear less of',CAP(RX[p][4]),'r','Mainly on important days'),tile('Behaviour to stop',CAP(RX[p][7]),'r')]),foe.length?tile(`Do not mix with ${r[0].toLowerCase()}`,foe.map(p=>RX[p][0]).join(', '),'r','Stones of planets treated as rivals'):null),
    E('div','gb',E('div','r',E('h3','','Avoid in daily life'),E('ul','',...['Starting big work in Rahu Kaal or when you are angry','Black clothes for weddings and first meetings, by custom','Broken idols, stopped clocks and heaps of unused things at home','Sleeping with the head to the north','Taking or giving loans in haste','Lying, gossip, and harsh words to parents, spouse or workers','Alcohol, gambling and late nights during a hard period','Wearing many stones, threads and beads together'].map(t=>E('li','',t)))),
      E('div','g',E('h3','','✓ Do instead'),E('ul','',...['Begin in Abhijit Muhurta, about noon, except Wednesday','Clean, pressed clothes in light or lucky colours','Clear one shelf a day and light the entrance at dusk','Sleep with the head to the south or east','Write down every loan, with a date','Speak softly and pay people on time','Early dinner, early sleep, a morning walk','One ring or one thread, worn with care'].map(t=>E('li','',t))))));
  const wd=J.panchang(n.getFullYear(),n.getMonth()+1,n.getDate(),S.place.lat,S.place.lon,S.place.tz),d=wd?wd.wd:n.getDay();
  table('w-week',['Day','Bottu','Dress colour','Thread, if you change it','Offer','Trip direction to avoid'],J.WL.map((p,i)=>[(i===d?'Today, ':'')+D.wd[i].match(/\((\w+)/)[1],W[p][1],CAP(RX[p][4]),W[p][0],CAP(W[p][3]),SHOOL[i]]));
  aims(c);
};
function aims(){fill('w-aim',AIM.map(([t],i)=>{const b=E('button','btn',t);b.setAttribute('aria-pressed',i===aim);b.onclick=()=>{aim=i;aims()};return b}));const p=AIM[aim][1],w=W[p],r=RX[p],{C,H}=pick(),bad=C.includes(p)&&p!==H;
  fill('w-aimout',E('div','rxs',tile('Bottu',w[1]),bad?tile('Thread',W[H][0],'g',`From your helper, ${D.pn[H]}`):tile('Thread',w[0]),bad?tile('Dress colour',CAP(RX[H][4]),'g',`${D.pn[p]} colours are better reduced now`):tile('Dress colour',CAP(r[4])),tile('Offer',CAP(w[3])),tile('Lamp',CAP(w[4])),tile('Day',D.rem[p][0]),tile('Mantra',D.rem[p][1]),tile('Give',D.rem[p][2]),bad?tile('Ring stone','Not advised now','r',`${D.pn[p]} is a pressure planet in this chart`):tile('Ring stone',r[0],p===H?'g':'n',p===H?'Belongs to your helper planet':'Ask an astrologer first; colours and thread are enough')))}
// menu of all sections
const nav=$('nav'),mb=E('button','menub','☰ Menu'),mp=E('div');mp.id='menup';mp.hidden=true;mb.type='button';mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-controls','menup');
const GR=[['Your reading',['chart','detail','past','future','reading','timing','strength']],['Help and remedies',['hard','wear','solutions']],['More ways to read',['unknown','palm','face','match']],['Every day',['today','muhurta','sources']]];
mp.append(...GR.map(([t,k])=>E('div','',E('h3','',t),...k.map(x=>{const a=E('a','',[...nav.querySelectorAll('a')].find(z=>z.hash==='#'+x).textContent);a.href='#'+x;return a}))));
const tog=o=>{mp.hidden=!o;mb.setAttribute('aria-expanded',String(o))};mb.onclick=()=>tog(mp.hidden);mp.addEventListener('click',e=>e.target.closest('a')&&tog(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&!mp.hidden){tog(false);mb.focus()}});
const bar=E('div');bar.id='bar';nav.replaceWith(bar);bar.append(mb,nav,mp);
}
