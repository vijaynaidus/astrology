// Jyotish calculations. Positions: Astronomy Engine. Zodiac: sidereal, Lahiri (Chitrapaksha). Houses: whole sign.
(function(root){
const A=root.Astronomy||require('astronomy-engine'), DAY=864e5, R=Math.PI/180;
const mod=(x,n)=>((x%n)+n)%n, diff=(a,b)=>mod(a-b+180,360)-180;
const P=['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'];
const BODY={Su:'Sun',Mo:'Moon',Ma:'Mars',Me:'Mercury',Ju:'Jupiter',Ve:'Venus',Sa:'Saturn'};
const LORD=['Ma','Ve','Me','Mo','Su','Me','Ve','Ma','Ju','Sa','Sa','Ju'];
const DL=['Ke','Ve','Su','Mo','Ma','Ra','Ju','Sa','Me'], DY={Ke:7,Ve:20,Su:6,Mo:10,Ma:7,Ra:18,Ju:16,Sa:19,Me:17};
const WL=['Su','Mo','Ma','Me','Ju','Ve','Sa'];
const cent=d=>(d.getTime()/DAY-10957.5+69/86400)/36525;
const ayan=d=>{const T=cent(d);return 23.857092+(5028.796195*T+1.1054348*T*T)/3600};
const tilt=d=>A.e_tilt(A.MakeTime(d));
function trop(p,d){
  if(p==='Su')return A.SunPosition(d).elon;
  if(p==='Mo')return A.EclipticGeoMoon(d).lon;
  if(p==='Ra'||p==='Ke'){const T=cent(d);return mod(125.0445479-1934.1362891*T+.0020754*T*T+tilt(d).dpsi/3600+(p==='Ke'?180:0),360)}
  return A.Ecliptic(A.GeoVector(BODY[p],d,true)).elon}
const sid=(p,d)=>mod(trop(p,d)-ayan(d)-tilt(d).dpsi/3600,360);
function asc(d,lat,lon){const e=tilt(d),ob=e.tobl*R,r=mod(A.SiderealTime(d)*15+lon,360)*R,f=lat*R;
  const x=mod(Math.atan2(Math.cos(r),-(Math.sin(r)*Math.cos(ob)+Math.tan(f)*Math.sin(ob)))/R,360),m=mod(Math.atan2(Math.sin(r),Math.cos(r)*Math.cos(ob))/R,360),o=ayan(d)+e.dpsi/3600;
  return{asc:mod(x-o,360),mc:mod(m-o,360)}}
const sub=l=>{let x=mod(l,40/3)/(40/3)*120,i=Math.floor(mod(l,360)/(40/3))%9;for(let k=0;k<9;k++){const q=DL[(i+k)%9];if(x<DY[q])return q;x-=DY[q]}return DL[i]};
const pt=l=>({lon:l,sign:Math.floor(l/30),deg:l%30,nak:Math.floor(l/(40/3)),pada:Math.floor(mod(l,40/3)/(10/3))+1,sub:sub(l)});
function sky(d){const o={};for(const p of P){const l=sid(p,d),v=diff(sid(p,new Date(+d+DAY/4)),sid(p,new Date(+d-DAY/4)))*2;o[p]={id:p,...pt(l),speed:v,retro:v<0&&p!=='Ra'&&p!=='Ke'}}return o}
// time zones, including historic offsets, from the browser's own database
function offset(t,tz){const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'});const q={};f.formatToParts(new Date(t)).forEach(x=>q[x.type]=+x.value);return Date.UTC(q.year,q.month-1,q.day,q.hour,q.minute,q.second)-Math.floor(t/1000)*1000}
function toUTC(y,m,d,h,mi,tz){const w=Date.UTC(y,m-1,d,h,mi);let t=w;for(let i=0;i<3;i++)t=w-offset(t,tz);return new Date(t)}
const local=(d,tz)=>{const x=new Date(+d+offset(+d,tz));return{y:x.getUTCFullYear(),m:x.getUTCMonth()+1,d:x.getUTCDate(),h:x.getUTCHours(),mi:x.getUTCMinutes(),wd:x.getUTCDay()}};
const dig=(l,n)=>Math.floor(mod(l,30)/(30/n)+1e-9);
const VARGA=[[1,'Rashi','Whole life, body'],[2,'Hora','Wealth'],[3,'Drekkana','Siblings, courage'],[4,'Chaturthamsha','Home, property'],[7,'Saptamsha','Children'],[9,'Navamsha','Marriage, inner strength'],[10,'Dashamsha','Career'],[12,'Dwadashamsha','Parents'],[16,'Shodashamsha','Vehicles, comforts'],[20,'Vimshamsha','Spiritual practice'],[24,'Siddhamsha','Learning'],[27,'Bhamsha','Strengths, weaknesses'],[30,'Trimshamsha','Difficulties'],[40,'Khavedamsha','Maternal legacy'],[45,'Akshavedamsha','Paternal legacy, conduct'],[60,'Shashtiamsha','Finest detail']];
function varga(l,n){const s=Math.floor(l/30),g=l%30,k=dig(l,n),odd=s%2===0,md=s%3;
  switch(n){case 1:return s;case 2:return odd===(k===0)?4:3;case 3:return(s+4*k)%12;case 4:return(s+3*k)%12;case 7:return(s+(odd?0:6)+k)%12;
  case 9:return(s*9+k)%12;case 10:return(s+(odd?0:8)+k)%12;case 12:case 60:return(s+k)%12;case 16:case 45:return([0,4,8][md]+k)%12;case 20:return([0,8,4][md]+k)%12;
  case 24:return((odd?4:3)+k)%12;case 27:return(s*27+k)%12;case 40:return((odd?0:6)+k)%12;
  case 30:{for(const[e,q]of odd?[[5,0],[10,10],[18,8],[25,2],[30,6]]:[[5,1],[12,5],[20,11],[25,9],[30,7]])if(g<e)return q}}}
const FR={Su:['Mo Ma Ju','Ve Sa'],Mo:['Su Me',''],Ma:['Su Mo Ju','Me'],Me:['Su Ve','Mo'],Ju:['Su Mo Ma','Me Ve'],Ve:['Me Sa','Su Mo'],Sa:['Me Ve','Su Mo Ma'],Ra:['Me Ve Sa','Su Mo Ma'],Ke:['Ma Ve Sa','Su Mo']};
const nat=(a,b)=>a===b?1:FR[a][0].includes(b)?1:FR[a][1].includes(b)?-1:0;
const EX={Su:10,Mo:33,Ma:298,Me:165,Ju:95,Ve:357,Sa:200},MT={Su:[4,0,20],Mo:[1,3,30],Ma:[0,0,12],Me:[5,15,20],Ju:[8,0,10],Ve:[6,0,15],Sa:[10,0,20]};
function dignity(p,x){if(!EX[p])return'';const e=Math.floor(EX[p]/30),m=MT[p];
  if(m[0]===x.sign&&x.deg>=m[1]&&x.deg<m[2])return p==='Me'||p!=='Mo'||x.deg>=3?'Mooltrikona':'Exalted';if(x.sign===e)return'Exalted';if(x.sign===(e+6)%12)return'Debilitated';
  if(LORD[x.sign]===p)return'Own sign';return['Enemy sign','Neutral sign','Friendly sign'][nat(p,LORD[x.sign])+1]}
const BAV={Su:{Su:'1,2,4,7,8,9,10,11',Mo:'3,6,10,11',Ma:'1,2,4,7,8,9,10,11',Me:'3,5,6,9,10,11,12',Ju:'5,6,9,11',Ve:'6,7,12',Sa:'1,2,4,7,8,9,10,11',La:'3,4,6,10,11,12'},
Mo:{Su:'3,6,7,8,10,11',Mo:'1,3,6,7,10,11',Ma:'2,3,5,6,9,10,11',Me:'1,3,4,5,7,8,10,11',Ju:'1,4,7,8,10,11,12',Ve:'3,4,5,7,9,10,11',Sa:'3,5,6,11',La:'3,6,10,11'},
Ma:{Su:'3,5,6,10,11',Mo:'3,6,11',Ma:'1,2,4,7,8,10,11',Me:'3,5,6,11',Ju:'6,10,11,12',Ve:'6,8,11,12',Sa:'1,4,7,8,9,10,11',La:'1,3,6,10,11'},
Me:{Su:'5,6,9,11,12',Mo:'2,4,6,8,10,11',Ma:'1,2,4,7,8,9,10,11',Me:'1,3,5,6,9,10,11,12',Ju:'6,8,11,12',Ve:'1,2,3,4,5,8,9,11',Sa:'1,2,4,7,8,9,10,11',La:'1,2,4,6,8,10,11'},
Ju:{Su:'1,2,3,4,7,8,9,10,11',Mo:'2,5,7,9,11',Ma:'1,2,4,7,8,10,11',Me:'1,2,4,5,6,9,10,11',Ju:'1,2,3,4,7,8,10,11',Ve:'2,5,6,9,10,11',Sa:'3,5,6,12',La:'1,2,4,5,6,7,9,10,11'},
Ve:{Su:'8,11,12',Mo:'1,2,3,4,5,8,9,11,12',Ma:'3,5,6,9,11,12',Me:'3,5,6,9,11',Ju:'5,8,9,10,11',Ve:'1,2,3,4,5,8,9,10,11',Sa:'3,4,5,8,9,10,11',La:'1,2,3,4,5,8,9,11'},
Sa:{Su:'1,2,4,7,8,10,11',Mo:'3,6,11',Ma:'3,5,6,10,11,12',Me:'6,8,9,10,11,12',Ju:'5,6,11,12',Ve:'6,11,12',Sa:'3,5,6,11',La:'1,3,4,6,10,11'}};
const ASP={Ma:[4,7,8],Ju:[5,7,9],Sa:[3,7,10]};
const rise=(d,lat,lon,dir,body='Sun')=>{const r=A.SearchRiseSet(body,new A.Observer(lat,lon,0),dir,d,2);return r&&r.date};

function chart(b){ // b:{y,m,d,h,mi,lat,lon,tz}
  const t=toUTC(b.y,b.m,b.d,b.h,b.mi,b.tz),g=sky(t),a=asc(t,b.lat,b.lon),L=pt(b.lagna!=null?mod(b.lagna,360):a.asc),H=s=>mod(s-L.sign,12)+1;
  for(const p of P){const x=g[p];x.house=H(x.sign);x.chalit=Math.floor(mod(x.lon-(L.lon-15),360)/30)+1;x.dignity=dignity(p,x);x.nakLord=DL[x.nak%9];
    x.gap=p==='Su'?null:Math.abs(diff(x.lon,g.Su.lon));const o={Mo:12,Ma:17,Me:x.retro?12:14,Ju:11,Ve:x.retro?8:10,Sa:15}[p];x.combust=!!o&&x.gap<o;
    const k=Math.floor(x.deg/6);x.age=['Infant','Young','Adult','Old','Dormant'][x.sign%2?4-k:k];x.rules=P.length&&LORD.map((q,i)=>q===p?H(i):0).filter(Boolean).sort((m,n)=>m-n);
    x.aspects=(ASP[p]||[7]).map(n=>mod(x.house+n-2,12)+1);x.varg=x.sign===varga(x.lon,9)}
  const seven=P.slice(0,7),kar=[...seven].sort((m,n)=>g[n].deg-g[m].deg);['Atma','Amatya','Bhratri','Matri','Putra','Gnati','Dara'].forEach((n,i)=>g[kar[i]].karaka=n);
  for(const p of seven){const x=g[p],hi=mod({Su:270,Ma:270,Mo:90,Ve:90,Me:0,Ju:0,Sa:180}[p]+L.lon,360);x.uchcha=60-Math.abs(diff(x.lon,EX[p]))/3;x.dig=60-Math.abs(diff(x.lon,hi))/3;x.nais={Su:60,Mo:51.43,Ma:17.14,Me:25.71,Ju:34.29,Ve:42.86,Sa:8.57}[p];x.power=x.uchcha+x.dig+x.nais;
    x.rel={};for(const q of seven)if(q!==p){const n=mod(g[q].sign-x.sign,12)+1,v=nat(p,q)+([2,3,4,10,11,12].includes(n)?1:-1);x.rel[q]=['Great enemy','Enemy','Neutral','Friend','Great friend'][v+2]}}
  const bav={};for(const p in BAV){bav[p]=Array(12).fill(0);for(const f in BAV[p])for(const n of BAV[p][f].split(','))bav[p][((f==='La'?L.sign:g[f].sign)+ +n-1)%12]++}
  const sav=Array(12).fill(0).map((_,i)=>seven.reduce((s,p)=>s+bav[p][i],0));
  const houses=Array.from({length:12},(_,i)=>{const s=(L.sign+i)%12,l=LORD[s];return{n:i+1,sign:s,lord:l,lordHouse:g[l].house,in:P.filter(p=>g[p].house===i+1),asp:P.slice(0,7).filter(p=>g[p].aspects.includes(i+1)),sav:sav[s]}});
  const arud=houses.map(h=>{const n=h.lordHouse-h.n;let x=mod(h.n-1+2*n,12)+1;if(x===h.n||x===mod(h.n+5,12)+1)x=mod(x+8,12)+1;return{h:h.n,house:x,sign:(L.sign+x-1)%12}});
  // special lagnas and Gulika need the sunrise before birth
  let sp=[];const prev=rise(new Date(+t-DAY*1.02),b.lat,b.lon,1);let sr=prev;if(prev){const n=rise(new Date(+prev+36e5),b.lat,b.lon,1);if(n&&n<=t)sr=n}
  const wd=sr?local(sr,b.tz).wd:local(t,b.tz).wd;
  if(sr){const s0=sid('Su',sr),mn=(t-sr)/6e4,ss=rise(sr,b.lat,b.lon,-1),nx=rise(new Date(+sr+36e5),b.lat,b.lon,1);sp=[['Bhava lagna',s0+mn/4],['Hora lagna',s0+mn/2],['Ghati lagna',s0+mn*1.25]];
    if(ss&&nx){const day=t<ss,st=day?sr:ss,len=(day?ss-sr:nx-ss)/8,k=day?[7,6,5,4,3,2,1][wd]:[3,2,1,7,6,5,4][wd];sp.push(['Gulika',asc(new Date(+st+len*(k-1)),b.lat,b.lon).asc])}sp=sp.map(([n,l])=>({n,...pt(mod(l,360))}))}
  const c={b,t,g,L,mc:pt(a.mc),houses,bav,sav,arud,sp,sr,wd,ayan:ayan(t),pan:limbs(t)};
  c.karakamsa=varga(g[kar[0]].lon,9);const ish=(c.karakamsa+11)%12,inn=P.filter(p=>varga(g[p].lon,9)===ish);c.ishta=inn[0]||LORD[ish];
  c.fun=Object.fromEntries(seven.map(p=>{const r=g[p].rules,k=r.some(n=>[4,7,10].includes(n)),tr=r.some(n=>[5,9].includes(n));return[p,k&&tr?'Yogakaraka':r.includes(1)?'Helpful (rules lagna)':tr?'Helpful':r.some(n=>[3,6,11].includes(n))?'Difficult':r.some(n=>[8,12].includes(n))?'Mixed':'Neutral']}));
  c.yogas=yogas(c);c.doshas=doshas(c);return c}

function limbs(d){const s=sid('Su',d),m=sid('Mo',d),e=mod(m-s,360),k=Math.floor(e/6);return{tithi:Math.floor(e/12),nak:Math.floor(m/(40/3)),pada:pt(m).pada,yoga:Math.floor(mod(s+m,360)/(40/3)),kar:k,karana:k===0?10:k>=57?k-50:(k-1)%7,sun:Math.floor(s/30),moon:Math.floor(m/30),e,s,m}}
// solve f(t)=target for an increasing angle with mean rate deg/day
function solve(f,t,target,rate){let x=+t;for(let i=0;i<12;i++){const q=diff(target,f(new Date(x)));x+=q/rate*DAY;if(Math.abs(q)<1e-5)break}return new Date(x)}
const elong=d=>mod(sid('Mo',d)-sid('Su',d),360);
const ends=d=>{const l=limbs(d),F=(f,step,rate)=>{const v=f(d),n=(Math.floor(v/step)+1)*step;return solve(f,+d+(n-v)/rate*DAY,mod(n,360),rate)};return{tithi:F(elong,12,12.19),kar:F(elong,6,12.19),nak:F(x=>sid('Mo',x),40/3,13.18),yoga:F(x=>mod(sid('Mo',x)+sid('Su',x),360),40/3,14.16),moon:F(x=>sid('Mo',x),30,13.18),l}};
function month(d){const e=elong(d),a=solve(elong,+d-e/12.19*DAY,0,12.19),b=solve(elong,+a+29.53*DAY,0,12.19),s=Math.floor(sid('Su',a)/30),n=Math.floor(sid('Su',b)/30),i=(s+1)%12;return{i,adhika:s===n,pur:e>=180&&s!==n?(i+1)%12:i}}
const PC=new Map();
function panchang(...k){const id=k.join();if(!PC.has(id)){if(PC.size>400)PC.clear();PC.set(id,panRaw(...k))}return PC.get(id)}
function panRaw(y,m,d,lat,lon,tz){
  const mid=toUTC(y,m,d,0,0,tz),sr=rise(mid,lat,lon,1),ss=sr&&rise(sr,lat,lon,-1),nx=sr&&rise(new Date(+sr+6*36e5),lat,lon,1);if(!sr||!ss||!nx)return null;
  const wd=local(sr,tz).wd,D=(ss-sr),N=nx-ss,part=(k,n=8)=>[new Date(+sr+D/n*(k-1)),new Date(+sr+D/n*k)],np=(k,n=15)=>[new Date(+ss+N/n*(k-1)),new Date(+ss+N/n*k)],e=ends(sr),mo=month(sr);
  const old=m<=4&&mo.i>=8,shaka=y-(old?79:78),seq=['Udveg','Char','Labh','Amrit','Kaal','Shubh','Rog'],ns=['Shubh','Amrit','Char','Rog','Kaal','Labh','Udveg'];
  const cd=seq.indexOf(['Udveg','Amrit','Rog','Labh','Shubh','Char','Kaal'][wd]),cn=ns.indexOf(['Shubh','Char','Kaal','Udveg','Amrit','Rog','Labh'][wd]),ho=['Su','Ve','Me','Mo','Sa','Ju','Ma'],h0=ho.indexOf(WL[wd]);
  const kar=[];let q=sr;for(let i=0;i<4&&q<nx;i++){const x=ends(new Date(+q+6e4));kar.push([x.l.karana,q,x.kar]);q=x.kar}
  return{sr,ss,nx,wd,l:e.l,e,month:mo,vikram:y+(old?56:57),shaka,samvatsara:mod(shaka+11,60),
   moonrise:rise(sr,lat,lon,1,'Moon'),moonset:rise(sr,lat,lon,-1,'Moon'),
   rahu:part([8,2,7,5,6,4,3][wd]),yama:part([5,4,3,2,1,7,6][wd]),guli:part([7,6,5,4,3,2,1][wd]),abhijit:part(8,15),vijaya:part(11,15),brahma:[new Date(+sr-N/15*2),new Date(+sr-N/15)],nishita:np(8),
   dur:[[14],[9,12],[4],[8],[6,12],[4,9],[1,2]][wd].map(k=>part(k,15)),kar,bhadra:kar.filter(k=>k[0]===6),
   chog:[...Array(8)].map((_,i)=>[seq[(cd+i)%7],...part(i+1)]).concat([...Array(8)].map((_,i)=>[ns[(cn+i)%7],...np(i+1,8)])),
   hora:[...Array(24)].map((_,i)=>[ho[(h0+i)%7],...(i<12?part(i+1,12):np(i-11,12))]),
   panchaka:sid('Mo',sr)>=300,uttar:e.l.sun>=9||e.l.sun<3,ritu:Math.floor(mo.i/2)}}
function vim(c,lvl){const m=c.g.Mo.lon,i=Math.floor(m/(40/3))%9,f=mod(m,40/3)/(40/3),Y=365.25*DAY;return subs(i,+c.t-f*DY[DL[i]]*Y,120*Y)}
function subs(i,start,total){let s=start;return[...Array(9)].map((_,k)=>{const l=DL[(i+k)%9],len=total*DY[l]/120,o={lord:l,s:new Date(s),e:new Date(s+len),i:(i+k)%9,len};s+=len;return o})}
const under=o=>subs(o.i,+o.s,o.len);
function at(c,d){let l=vim(c),out=[];for(let k=0;k<4;k++){const x=l.find(o=>o.s<=d&&d<o.e);if(!x)break;out.push(x);l=under(x)}return out}
function yogini(c){const N=[['Mangala','Mo'],['Pingala','Su'],['Dhanya','Ju'],['Bhramari','Ma'],['Bhadrika','Me'],['Ulka','Sa'],['Siddha','Ve'],['Sankata','Ra']],m=c.g.Mo.lon,f=mod(m,40/3)/(40/3),Y=365.25*DAY;let i=mod(Math.floor(m/(40/3))+1+3-1,8),s=+c.t-f*(i+1)*Y,o=[];for(let k=0;k<24;k++){const e=s+(i+1)*Y;o.push({n:N[i][0],lord:N[i][1],s:new Date(s),e:new Date(e)});s=e;i=(i+1)%8}return o}
const CH={},Y0=Date.UTC(2000,0,1),YL=365.25*DAY,GAP={Sa:9,Ju:6,Ra:12,Ke:12};
const sgn=(p,t)=>Math.floor(sid(p,new Date(t))/30);
function yearOf(p,k){const id=p+k;if(CH[id])return CH[id];const o=[],a=Y0+k*YL,b=a+YL,st=(GAP[p]||1)*DAY;let d=a,s=sgn(p,a);const s0=s;const VM={Sa:.14,Ju:.25,Ra:.055,Ke:.055}[p];while(d<b){const g=VM?sid(p,new Date(d))%30:0,n=Math.min(b,d+Math.max(st,VM?Math.min(g,30-g)/VM*DAY:0)),q=sgn(p,n);if(q!==s){let x=d,y=n;for(let i=0;i<20;i++){const m=(x+y)/2;sgn(p,m)===s?x=m:y=m}o.push([y,q]);s=q}d=n}return CH[id]={s0,o}}
function ingress(p,from,to){const f=+from,t=+to,k0=Math.floor((f-Y0)/YL),k1=Math.floor((t-Y0)/YL);let s=yearOf(p,k0).s0;const o=[];for(let k=k0;k<=k1;k++)for(const[x,q]of yearOf(p,k).o){if(x<=f)s=q;else if(x<=t)o.push([new Date(x),q])}return[[new Date(f),s],...o]}
const signAt=(p,d)=>{const t=+d,Y=yearOf(p,Math.floor((t-Y0)/YL));let s=Y.s0;for(const[x,q]of Y.o){if(x<=t)s=q;else break}return s};
const SS=new WeakMap();
function sadesati(c){if(!SS.has(c))SS.set(c,sadeRaw(c));return SS.get(c)}
function sadeRaw(c){const M=c.g.Mo.sign,I=ingress('Sa',c.t,new Date(+c.t+90*365.25*DAY),12),r=[],a=[];I.forEach(([d,s],i)=>{const e=I[i+1]?I[i+1][0]:new Date(+c.t+90*365.25*DAY),k=mod(s-M,12);if([11,0,1].includes(k)){const l=r[r.length-1];if(l&&d-l.e<500*DAY)l.e=e;else r.push({s:d,e})}if(k===3||k===7){const l=a[a.length-1];if(l&&l.k===k&&d-l.e<500*DAY)l.e=e;else a.push({s:d,e,k})}});return{sade:r,dhaiya:a}}
function solar(c,y){const s=c.g.Su.lon,t0=Date.UTC(y,c.b.m-1,c.b.d,12),t=solve(d=>sid('Su',d),t0,s,.9856),age=y-c.b.y,a=pt(asc(t,c.b.lat,c.b.lon).asc);return{t,g:sky(t),L:a,muntha:(c.L.sign+age)%12,age}}
function yogas(c){const g=c.g,o=[],H=p=>g[p].house,from=(a,b)=>mod(g[b].sign-g[a].sign,12)+1,ken=n=>[1,4,7,10].includes(n),strong=p=>['Exalted','Own sign','Mooltrikona'].includes(g[p].dignity),with_=(a,b)=>g[a].sign===g[b].sign;
  const add=(ok,n,why,m)=>ok&&o.push({n,why,m}),L=n=>c.houses[n-1].lord,NM={Su:'Sun',Mo:'Moon',Ma:'Mars',Me:'Mercury',Ju:'Jupiter',Ve:'Venus',Sa:'Saturn',Ra:'Rahu',Ke:'Ketu'},five=['Ma','Me','Ju','Ve','Sa'];
  add(ken(from('Mo','Ju')),'Gajakesari',`Jupiter is ${from('Mo','Ju')} from the Moon`,'Respect, good judgement and support from others');
  add(with_('Su','Me'),'Budhaditya','Sun and Mercury share a sign','Intelligence and skill in expression');
  add(with_('Mo','Ma')||from('Mo','Ma')===7,'Chandra Mangala','Moon and Mars are together or opposite','Enterprise and earning drive, with quick emotions');
  [['Ma','Ruchaka','Courage and command'],['Me','Bhadra','Intellect and speech'],['Ju','Hamsa','Wisdom and integrity'],['Ve','Malavya','Comfort, charm and the arts'],['Sa','Shasha','Endurance and authority']].forEach(([p,n,m])=>add(ken(H(p))&&strong(p),n+' (Mahapurusha)',`${NM[p]} is ${g[p].dignity.toLowerCase()} in house ${H(p)}`,m));
  const s2=five.filter(p=>from('Mo',p)===2),s12=five.filter(p=>from('Mo',p)===12);
  add(s2.length&&!s12.length,'Sunapha','A planet stands 2nd from the Moon','Self-made resources');add(s12.length&&!s2.length,'Anapha','A planet stands 12th from the Moon','Presence and good conduct');add(s2.length&&s12.length,'Durudhura','Planets stand on both sides of the Moon','Means and generosity');
  add(!s2.length&&!s12.length&&!five.some(p=>with_('Mo',p))&&!five.some(p=>ken(H(p))),'Kemadruma','No planet beside or with the Moon, and none in an angle','Phases of feeling unsupported; self-reliance is the lesson');
  const v2=five.filter(p=>from('Su',p)===2),v12=five.filter(p=>from('Su',p)===12);add(v2.length&&!v12.length,'Veshi','A planet stands 2nd from the Sun','Steady, truthful effort');add(v12.length&&!v2.length,'Voshi','A planet stands 12th from the Sun','Learning and capability');add(v2.length&&v12.length,'Ubhayachari','Planets stand on both sides of the Sun','Balance and influence');
  const ad=['Me','Ju','Ve'].filter(p=>[6,7,8].includes(from('Mo',p)));add(ad.length===3,'Adhi','Mercury, Jupiter and Venus are 6th to 8th from the Moon','Leadership and trust');
  add(['Me','Ju','Ve'].some(p=>H(p)===10||from('Mo',p)===10),'Amala','A benefic is 10th from lagna or Moon','Clean reputation in work');
  add(['Me','Ju','Ve'].every(p=>[1,2,4,5,7,9,10].includes(H(p)))&&(strong('Ju')||g.Ju.dignity==='Friendly sign'),'Saraswati','Mercury, Jupiter and Venus are well placed and Jupiter is strong','Scholarship and the arts');
  const seen=new Set();for(const k of[1,4,7,10])for(const t of[1,5,9]){const a=L(k),b=L(t),id=[a,b].sort().join();if(a!==b&&!seen.has(id)&&(with_(a,b)||from(a,b)===7)){seen.add(id);add(1,'Raja yoga',`Lords of ${k} and ${t} (${NM[a]}, ${NM[b]}) are ${with_(a,b)?'together':'opposite each other'}`,'Rise in position, mainly in the periods of these planets')}}
  for(const p of['Su','Mo',...five])add(c.g[p].rules.some(n=>[4,7,10].includes(n))&&c.g[p].rules.some(n=>[5,9].includes(n)),'Yogakaraka planet',`${NM[p]} rules both an angle and a trine`,`${NM[p]}’s periods can support progress`);
  const d1=L(2),d2=L(11);add(d1!==d2&&(with_(d1,d2)||from(d1,d2)===7),'Dhana yoga','Lords of 2 and 11 are linked','Capacity to earn and save');add(d1===d2,'Dhana yoga',`${NM[d1]} rules both 2 and 11`,'Income and savings depend on one planet');
  for(const[n,h]of[['Harsha',6],['Sarala',8],['Vimala',12]])add([6,8,12].includes(H(L(h))),`${n} (Viparita Raja)`,`Lord of ${h} is in house ${H(L(h))}`,'Gain after difficulty');
  for(let i=1;i<12;i++)for(let j=i+1;j<=12;j++)add(L(i)!==L(j)&&H(L(i))===j&&H(L(j))===i,'Parivartana',`Lords of ${i} and ${j} exchange houses`,'The two areas of life work as one');
  for(const p of['Su','Mo',...five])if(g[p].dignity==='Debilitated'){const d=LORD[g[p].sign],x=LORD[Math.floor(EX[p]/30)];add([d,x].some(q=>ken(H(q))||ken(from('Mo',q))),'Neecha Bhanga',`${NM[p]} is debilitated, but a rescuing planet is in an angle`,'Early weakness that can turn to strength')}
  add([6,8,12].includes(from('Ju','Mo')),'Shakata',`Moon is ${from('Ju','Mo')} from Jupiter`,'Ups and downs in fortune');
  add(with_('Ju','Ra')||with_('Ju','Ke'),'Guru Chandala','Jupiter joins a lunar node','Unconventional beliefs; choose teachers carefully');
  return o}
function mangal(c){const hs=[1,2,4,7,8,12],f=s=>mod(c.g.Ma.sign-s,12)+1,r={lagna:f(c.L.sign),moon:f(c.g.Mo.sign),venus:f(c.g.Ve.sign)},hit=Object.entries(r).filter(([,h])=>hs.includes(h)).map(x=>x[0]),can=[];
  if(hit.length){if(['Exalted','Own sign','Mooltrikona'].includes(c.g.Ma.dignity))can.push('Mars is in its own or exaltation sign');if(c.g.Ju.sign===c.g.Ma.sign||c.g.Ju.aspects.includes(c.g.Ma.house))can.push('Jupiter joins or aspects Mars');if([3,4].includes(c.L.sign))can.push('Mars is a yogakaraka for this lagna')}return{r,hit,can}}
function doshas(c){const g=c.g,m=mangal(c),o=[],n=g.Mo.nak,ra=g.Ra.lon,rel=['Su','Mo','Ma','Me','Ju','Ve','Sa'].map(p=>mod(g[p].lon-ra,360)<180),ks=rel.every(Boolean)||rel.every(x=>!x);
  o.push(['Mangal dosha',m.hit.length>0,m.hit.length?`Mars counts from ${m.hit.join(', ')}.${m.can.length?' Reduced by: '+m.can.join('; ')+'.':''}`:'Mars is not in a listed house from lagna, Moon or Venus.']);
  o.push(['Kala Sarpa',ks,ks?`All seven planets lie on one side of the Rahu-Ketu axis, with Rahu in house ${g.Ra.house}. This is a modern idea, missing from the oldest texts.`:'Planets fall on both sides of the Rahu-Ketu axis.']);
  const gm=[0,8,9,17,18,26].includes(n);o.push(['Gandmool',gm,gm?'The Moon is in a nakshatra at a Ketu-Mercury junction.':'The Moon is outside the six Gandmool nakshatras.']);
  const pi=['Su'].some(p=>[g.Ra.sign,g.Ke.sign,g.Sa.sign].includes(g[p].sign));o.push(['Pitru dosha',pi,pi?'The Sun joins Saturn or a lunar node.':'The Sun is free of Saturn and the nodes.']);
  const gr=['Su','Mo'].filter(p=>[g.Ra.sign,g.Ke.sign].includes(g[p].sign));o.push(['Grahan dosha',gr.length>0,gr.length?`${gr.map(p=>BODY[p]).join(' and ')} shares a sign with a lunar node.`:'Sun and Moon are clear of the nodes.']);
  const sh=g.Sa.sign===g.Mo.sign;o.push(['Vish (Saturn-Moon)',sh,sh?'Saturn and the Moon share a sign.':'Saturn and the Moon are in different signs.']);return o}
const GANA='DMRMDMDDRRMMDRDRDRRMMDRRMMD',YONI=[0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1];
const YN=['Horse','Elephant','Sheep','Serpent','Dog','Cat','Rat','Cow','Buffalo','Tiger','Deer','Monkey','Mongoose','Lion'];
const YM=['42232221013321','24332222312320','23421213312031','33242111122202','22124212210211','22212402213321','22111042222212','12312224303221','03312223412221','11121120141121','32220323214221','33022322212432','22301212222342','10121121111224'];
const RAJ='01234321001234321001234321 0'.replace(' ',''),RN=['Pada (feet)','Kati (waist)','Nabhi (navel)','Kantha (neck)','Shira (head)'];
const VED=[[0,17],[1,16],[2,15],[3,14],[5,21],[6,20],[7,19],[8,18],[9,26],[10,25],[11,24],[12,23],[4,13],[13,22],[4,22]];
const varn=s=>[2,1,0,3][s%4],vash=(s,g)=>[0,0,1,2,3,1,1,4,g<15?1:0,g<15?0:2,1,2][s];
function match(a,b){ // a: groom, b: bride
  const A=a.g.Mo,B=b.g.Mo,V=[[2,1,1,0,1],[1,2,.5,0,1],[1,.5,2,1,1],[0,0,1,2,0],[1,1,1,0,2]],nd=n=>[0,1,2,2,1,0][n%6],G='DMR',tr=(x,y)=>[3,5,7].includes((mod(y-x,27)+1)%9)?0:1.5,la=LORD[A.sign],lb=LORD[B.sign],f=la===lb?2:nat(la,lb)+nat(lb,la),both=nat(la,lb)===0&&nat(lb,la)===0;
  const k=mod(B.sign-A.sign,12)+1,bad=[2,12,5,9,6,8].includes(k),VR=['Shudra','Vaishya','Kshatriya','Brahmin'],VS=['Quadruped','Human','Water','Wild','Insect'],GN={D:'Deva',M:'Manushya',R:'Rakshasa'},va=vash(A.sign,A.deg),vb=vash(B.sign,B.deg);
  const gm=la===lb?5:f===2?5:f===1?4:both?3:f===0?1:f===-1?.5:0;
  const rows=[['Varna','Work and outlook',VR[varn(A.sign)],VR[varn(B.sign)],varn(A.sign)>=varn(B.sign)?1:0,1],['Vashya','Mutual influence',VS[va],VS[vb],V[va][vb],2],['Tara','Birth-star count',`${(mod(A.nak-B.nak,27)+1)%9||9}`,`${(mod(B.nak-A.nak,27)+1)%9||9}`,tr(A.nak,B.nak)+tr(B.nak,A.nak),3],
   ['Yoni','Instinct',YN[YONI[A.nak]],YN[YONI[B.nak]],+YM[YONI[A.nak]][YONI[B.nak]],4],['Graha Maitri','Friendship of Moon lords',la,lb,gm,5],['Gana','Temperament',GN[GANA[A.nak]],GN[GANA[B.nak]],[[6,5,1],[6,6,0],[0,0,6]][G.indexOf(GANA[B.nak])][G.indexOf(GANA[A.nak])],6],
   ['Bhakoot','Moon-sign distance',String(k),String(mod(A.sign-B.sign,12)+1),bad?0:7,7],['Nadi','Constitution group',['Adi','Madhya','Antya'][nd(A.nak)],['Adi','Madhya','Antya'][nd(B.nak)],nd(A.nak)===nd(B.nak)?0:8,8]];
  const notes=[];if(bad&&(la===lb||f===2))notes.push('Bhakoot loss is traditionally excused because the Moon-sign lords are the same or friends.');if(nd(A.nak)===nd(B.nak)&&(A.nak===B.nak?A.pada!==B.pada:A.sign===B.sign))notes.push('Nadi loss is traditionally excused: same sign or star, but not the same quarter.');
  return{rows,total:rows.reduce((s,r)=>s+r[4],0),notes,rajju:[RN[+RAJ[A.nak]],RN[+RAJ[B.nak]]],vedha:VED.some(v=>v.includes(A.nak)&&v.includes(B.nak)&&A.nak!==B.nak),ma:mangal(a),mb:mangal(b)}}
const U=[11,20,25],GOOD={marriage:[3,4,9,11,12,14,16,18,20,25,26],house:[3,4,11,13,16,20,22,23,25,26],business:[0,3,4,6,7,11,12,13,16,20,25,26],vehicle:[0,3,6,7,12,14,16,21,22,23,26],travel:[0,4,6,7,12,16,21,22,26],study:[0,4,5,6,7,12,13,14,21,22,23,26],naming:[0,3,4,6,7,11,12,13,14,16,20,21,22,23,25,26]};
function muhurta(kind,y,m,d,n,lat,lon,tz,nak){const o=[],s=Date.UTC(y,m-1,d);for(let i=0;i<n;i++){const x=new Date(s+i*DAY),p=panchang(x.getUTCFullYear(),x.getUTCMonth()+1,x.getUTCDate(),lat,lon,tz);if(!p)continue;const t=p.l.tithi%15+1,w=['marriage','house'].includes(kind);
   const cb=['Ju','Ve'].filter(q=>Math.abs(diff(sid(q,p.sr),p.l.s))<(q==='Ju'?11:10));
   const T=[['Nakshatra',GOOD[kind].includes(p.l.nak)],['Tithi',[2,3,5,7,10,11,13].includes(t)||(p.l.tithi===14&&!w)],['Weekday',![2,6].includes(p.wd)&&!(w&&p.wd===0)],['Yoga',![0,5,8,9,12,14,16,18,26].includes(p.l.yoga)],['No Bhadra by day',!p.bhadra.some(b=>b[1]<p.ss&&b[2]>p.sr)]];
   if(nak!=null)T.push(['Tara bala',![3,5,7].includes((mod(p.l.nak-nak,27)+1)%9)]);if(w)T.push(['Sun not in Dhanu or Meena',![8,11].includes(p.l.sun)],['Jupiter and Venus visible',!cb.length]);
   o.push({date:x,p,T,score:T.filter(z=>z[1]).length/T.length,core:T[0][1]&&T[1][1]&&(!w||T.slice(-2).every(z=>z[1]))})}return o.sort((a,b)=>b.core-a.core||b.score-a.score||a.date-b.date)}
function vrata(y,m,d,n,lat,lon,tz){const o=[],s=Date.UTC(y,m-1,d);for(let i=0;i<n;i++){const x=new Date(s+i*DAY),mid=toUTC(x.getUTCFullYear(),x.getUTCMonth()+1,x.getUTCDate(),0,0,tz),sr=rise(mid,lat,lon,1);if(!sr)continue;const ss=rise(sr,lat,lon,-1),a=limbs(sr).tithi,b=limbs(ss).tithi,q=limbs(new Date(+sr+DAY)).tithi,has=k=>a===k||(a===k-1&&q===k+1);
   if(has(10)||has(25))o.push([x,'Ekadashi',a<15?'Shukla':'Krishna']);if(b===12||b===27)o.push([x,'Pradosh',b<15?'Shukla':'Krishna']);if(has(14))o.push([x,'Purnima','Full moon']);if(a===29||(a===28&&q===0))o.push([x,'Amavasya','New moon']);const mr=rise(sr,lat,lon,1,'Moon');if(mr&&limbs(mr).tithi===18&&mr-sr<DAY)o.push([x,'Sankashti Chaturthi','Krishna'])}return o}
const eclipses=d=>{const o=[];let s=A.SearchGlobalSolarEclipse(d),l=A.SearchLunarEclipse(d);for(let i=0;i<3;i++){o.push([s.peak.date,'Solar',s.kind]);s=A.NextGlobalSolarEclipse(s.peak)}for(let i=0;i<3;i++){o.push([l.peak.date,'Lunar',l.kind]);l=A.NextLunarEclipse(l.peak)}return o.sort((a,b)=>a[0]-b[0]).slice(0,5)};
root.J={signAt,P,LORD,DL,WL,VARGA,GANA,YONI,YN,mod,diff,sid,sky,pt,asc,ayan,toUTC,local,chart,varga,panchang,limbs,vim,under,at,yogini,ingress,sadesati,solar,match,muhurta,vrata,eclipses,mangal,nat};
if(typeof module!=='undefined')module.exports=root.J;
})(typeof window!=='undefined'?window:globalThis);
