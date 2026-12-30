// Palm and face reading without any AI service. The visitor taps the drawing that matches; everything stays on the device.
{
const{$,E,fill}=App,KEY='palm-free-v1';let S={h:'lead',lead:{},other:{},face:{}};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
// ---- parts of the page that needed an AI service
const off=x=>{const e=typeof x==='string'?$(x):x;if(e)e.hidden=true};
const sec=id=>$(id).closest('section');
off(sec('hform'));off(sec('r-go'));off('r-asks');off('result');off('go');off($('lang').closest('label'));off($('p-lang').closest('label'));off($('past-lang').closest('label'));off('planf');$('planf').previousElementSibling.textContent='If you need urgent help';
off($('q-palm')&&$('q-palm').closest('label'));$('r-full').after($('r-copy'));$('form').onsubmit=e=>e.preventDefault();off('msg');off($('v-lang').closest('label'));off('v-go');off($('v-ok').closest('p'));$('vform').onsubmit=e=>e.preventDefault();
D.feat=D.feat.filter(f=>!/written|write |blind accuracy|line tracing|from photos|quarter-by|action plan|two checks|eleven languages|combined chart|questions about your|explained with steps|gentle reading/i.test(f[0]));
D.feat.push(['Palm reading by matching drawings','palm'],['Compare both hands','palm'],['Past, present and future from the palm','palm'],['Your photo stays on your phone','palm'],['Face reading by matching drawings','face']);
// ---- drawings
const F=[[118,275,88,150,46],[168,250,152,84,50],[222,245,226,52,52],[276,255,304,92,50]],BODY='M94 268Q92 236 130 232L272 228Q300 230 302 262L314 335Q318 400 288 442L276 530H142L130 452Q98 400 94 268Z';
const LIFE='M302 306Q214 326 222 410Q226 455 238 490',HEAD='M302 306Q220 318 126 384',HEART='M98 312Q190 306 246 254';
const hand=(o,flip)=>{const T=o.th||[366,272],f=[...F,[270,410,...T,58]],b=(c,w)=>f.map(q=>`<path d="M${q[0]} ${q[1]}L${q[2]} ${q[3]}" stroke="${c}" stroke-width="${q[4]+w}" stroke-linecap="round"/>`).join('')+`<path d="${BODY}" fill="${c}" stroke="${c}" stroke-width="${w}"/>`;
  return`<svg viewBox="50 14 370 506" aria-hidden="true"><g fill="none" ${flip?'transform="translate(470 0) scale(-1 1)"':''}>${b('#6d3a1c',8)}${b('#f6eedd',0)}<g stroke="#b79a80" stroke-width="5" stroke-linecap="round">${(o.bg||[LIFE,HEAD,HEART]).map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#c4002f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round">${o.d?`<path d="${o.d}"/>`:''}${o.c?`<circle cx="${o.c[0]}" cy="${o.c[1]}" r="${o.c[2]}" fill="#c4002f44" stroke-width="7"/>`:''}</g></g></svg>`};
const shape=(w,h,l)=>{const x=(200-w)/2,y=40+l,s=w/4;return`<svg viewBox="0 0 230 326" aria-hidden="true"><g fill="#f6eedd" stroke="#6d3a1c" stroke-width="5">${[.86,.97,1,.9].map((k,i)=>`<rect x="${x+i*s+2}" y="${y-l*k}" width="${s-4}" height="${l*k+20}" rx="${s/2-2}"/>`).join('')}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16"/><path d="M${x+w-4} ${y+h*.72}Q${x+w+44} ${y+h*.5} ${x+w+34} ${y+h*.16}Q${x+w+20} ${y+h*.06} ${x+w+14} ${y+h*.22}L${x+w-4} ${y+h*.42}"/></g></svg>`};
// [id, title, area, how to look, options:[name, drawing, helpful, careful]]
const PQ=[
['shape','Shape of your hand','Your nature','Compare the length of your middle finger with your palm.',[
 ['Square palm, short fingers',{s:[120,120,82]},'Practical, steady and dependable. You finish what you start.','Change can feel hard. Try one small new thing at a time.'],
 ['Square palm, long fingers',{s:[120,118,122]},'Quick to learn, curious and good with words.','Too many thoughts at once can tire you. Rest your mind before bed.'],
 ['Long palm, long fingers',{s:[96,150,124]},'Sensitive, imaginative and kind. You feel what others feel.','You may take words to heart. Keep a little distance from harsh people.'],
 ['Long palm, short fingers',{s:[108,156,82]},'Full of energy, bold and quick to act. People follow your lead.','Hurry can cost you. Wait one day before big decisions.']]],
['life','Life line','Energy','The curve around the thumb. Tradition reads energy from it. It does not show how long anyone lives.',[
 ['Wide curve',{d:'M302 306Q190 322 200 412Q208 462 230 500',bg:[HEAD,HEART]},'Strong energy, a warm heart and love of people and activity.','You may do too much for others. Keep time for yourself.'],
 ['Close to the thumb',{d:'M302 306Q258 330 256 400Q256 450 264 490',bg:[HEAD,HEART]},'Careful with energy. You value home, quiet and trusted people.','You may hold back when you could step forward.'],
 ['Short or light',{d:'M302 306Q226 322 222 384',bg:[HEAD,HEART]},'You save your energy for what matters and work well at your own pace.','Regular sleep, food and rest help you more than pushing hard. A short line does not mean a short life.'],
 ['With a break',{d:'M302 306Q230 318 220 374M242 362Q240 430 250 490',bg:[HEAD,HEART]},'A real change of home, work or outlook, and the strength to begin again.','Give yourself time to settle after a change. It is not a sign of danger.'],
 ['Two lines side by side',{d:LIFE+'M296 336Q250 350 250 412Q252 450 260 480',bg:[HEAD,HEART]},'Extra support. Old palmists call it a protecting line, linked with family help.','Do not lean only on others. Build your own strength too.']]],
['head','Head line','Mind and studies','The line across the middle of the palm.',[
 ['Straight across',{d:'M302 306Q220 324 108 328',bg:[LIFE,HEART]},'Clear, logical thinking. Good for accounts, business, law and technical work.','You may sound cold when you mean well. Say the kind part aloud.'],
 ['Sloping down',{d:'M302 306Q214 318 124 408',bg:[LIFE,HEART]},'Rich imagination. Good for art, writing, teaching and helping people.','Worry can grow in the mind. Write it down and check the facts.'],
 ['Short',{d:'M302 306Q256 312 214 330',bg:[LIFE,HEART]},'Fast decisions and a liking for practical results.','Read the details before you sign or agree.'],
 ['Forked at the end',{d:'M302 306Q224 316 166 346L108 344M166 346L124 398',bg:[LIFE,HEART]},'Called the writer’s fork. You can see two sides, and speak or write well.','Two good choices can keep you waiting. Set a date to decide.'],
 ['Wavy',{d:'M302 306Q272 334 242 318T180 342T112 350',bg:[LIFE,HEART]},'Flexible and able to change plans quickly.','Interest comes and goes. Finish one thing before the next.']]],
['join','Where the life and head lines begin','Confidence','Look at the edge between the thumb and first finger.',[
 ['Joined only at the start',{d:LIFE+HEAD,bg:[HEART]},'A good balance of care and courage.','Trust your first plan a little more.'],
 ['Joined for a long way',{d:'M302 306Q264 312 236 334M236 334Q214 362 222 412Q226 455 238 490M236 334Q190 346 126 388',bg:[HEART]},'Careful, close to family and respectful of advice.','Tradition reads a late start to independence. Practise making small choices alone.'],
 ['Separate',{d:'M304 282Q214 302 122 372M302 330Q216 344 224 414Q228 456 240 490',bg:[HEART]},'Independent and confident from a young age.','You may act before listening. Ask one wise person first.']]],
['heart','Heart line','Love and marriage','The top line, below the fingers. See where it ends.',[
 ['Ends under the first finger',{d:'M98 312Q204 308 280 250',bg:[LIFE,HEAD]},'Loyal, with high ideals in love. You respect the person you love.','Nobody is perfect. Expecting too much brings hurt.'],
 ['Ends between the first and middle fingers',{d:'M98 312Q190 306 249 246',bg:[LIFE,HEAD]},'The balanced heart line. Warm, fair and good for a lasting marriage.','Do not hide your own needs to keep peace.'],
 ['Ends under the middle finger',{d:'M98 312Q184 308 222 250',bg:[LIFE,HEAD]},'Strong attraction and clear wants.','Think also of what the other person needs, and ask them.'],
 ['Straight and flat',{d:'M98 304Q180 300 272 292',bg:[LIFE,HEAD]},'Calm in love. You show care by doing, not by talking.','Your partner may need to hear it. Say it in words.'],
 ['With many small branches',{d:'M98 312Q190 306 249 246M136 310L122 334M166 306L156 330M196 292L204 316M220 276L236 292',bg:[LIFE,HEAD]},'A tender, friendly heart and many close bonds.','Feelings rise and fall quickly. Do not answer when upset.']]],
['mar','Small lines below the little finger','Love and marriage','Turn your hand to the side. These short lines are called marriage lines. They do not count marriages.',[
 ['One clear line',{d:'M84 284L124 284'},'One deep bond that shapes life.','Give it time every day, not only on special days.'],
 ['Two or more',{d:'M84 270L118 270M84 292L124 292'},'Two or more people matter deeply to you. It can be family or friendship too.','Be clear and honest with each person.'],
 ['Very light or none',{c:[100,282,17]},'Bonds grow slowly, from friendship and trust.','This does not mean no marriage. Many married people have none.']]],
['fate','Fate line','Work and career','A line going up the middle of the palm to the middle finger. Many people do not have one.',[
 ['Starts at the wrist',{d:'M200 512Q206 390 220 256'},'An early sense of duty and a steady working path.','You may stay too long in one place. Review your work every two years.'],
 ['Starts from the life line',{d:'M228 446Q212 370 220 256'},'Success by your own effort, often with family behind you.','It may come slowly. Keep building skills.'],
 ['Starts in the middle of the palm',{d:'M212 372Q212 310 220 256'},'Your real work becomes clear later, after trying other things.','Do not compare yourself with early starters.'],
 ['Starts from the outer side',{d:'M130 476Q190 396 220 256'},'Help comes through people, the public, travel or a new place.','Do not depend on one person’s promise. Get it in writing.'],
 ['Faint or not there',{d:''},'A free path. You make your own way and can change work easily.','It does not mean no success. Set your own yearly goal.']]],
['sun','Sun line','Money and name','A line going up to the ring finger.',[
 ['Long and clear',{d:'M160 446Q174 350 169 258'},'Good name, creative skill and comfort through recognised work.','Praise can lead to spending. Save first.'],
 ['Short, near the finger',{d:'M170 320L169 256'},'Recognition and comfort grow in later years.','Be patient with money. Avoid quick-profit offers.'],
 ['Not there',{c:[169,264,24]},'You work without needing praise. Money comes from steady effort.','Tell people what you have done. Good work also needs to be seen.']]],
['thumb','Your thumb, with the hand relaxed','Will power','Let your hand open naturally. See how far the thumb goes.',[
 ['Opens wide',{th:[404,322]},'Generous, open-minded and strong-willed.','Be careful when lending money or making quick promises.'],
 ['Opens halfway',{th:[366,272]},'A balance of give and take.','Say no early when you do not agree.'],
 ['Stays close to the hand',{th:[338,250]},'Careful with money and slow to trust, which protects you.','Share a little more. Help comes when people know your need.']]],
['mount','The highest, softest pad','Your nature','Press each pad on your palm. Choose the fullest one.',[
 ['Jupiter, below the first finger',{c:[270,268,30]},'Leadership, faith and wish to teach.','Listen as much as you guide.'],
 ['Saturn, below the middle finger',{c:[222,264,30]},'Patience, seriousness and deep study.','Do not stay alone too long.'],
 ['Sun, below the ring finger',{c:[170,264,30]},'Charm, art and a bright presence.','Your worth does not depend on praise.'],
 ['Mercury, below the little finger',{c:[122,274,30]},'Skill in talking, trade and quick learning.','Keep your words exact, mainly in business.'],
 ['Venus, at the base of the thumb',{c:[266,404,46]},'Warmth, love of family, music and good food.','Keep comfort and spending in balance.'],
 ['Moon, on the outer lower side',{c:[138,420,40]},'Imagination, travel and strong inner feeling.','Moods change. A fixed daily routine helps.']]],
['sign','A special sign','Good fortune','Look in good light. Most people have none, and that is normal.',[
 ['Fish, near the wrist',{d:'M180 470Q206 444 236 470Q206 496 180 470L162 454M180 470L162 486'},'Matsya, a loved sign in Indian palmistry, linked with comfort, faith and generosity.','Good signs still need effort.'],
 ['Triangle in the middle',{d:'M172 390L210 342L240 392Z'},'Linked with a sharp mind and the skill to keep what you earn.','Share your knowledge. It grows.'],
 ['Star below the ring finger',{d:'M170 254V296M150 265L190 286M150 286L190 265'},'Linked with being noticed for your talent.','Stay humble and keep learning.'],
 ['Cross between the heart and head lines',{d:'M176 312L204 340M204 312L176 340'},'Called the mystic cross. Interest in faith, dreams and hidden subjects.','Do not pay people who promise secret powers.'],
 ['No special sign',{d:''},'Your main lines carry the whole story, as with most people.','No sign is not a bad sign.']]]];
const pic=(o,flip)=>o.s?shape(...o.s):hand(o,flip);
// ---- shared question list
function quiz(Q,get,draw,after){return Q.map((q,i)=>{const box=E('div','fq'),g=E('div','fgrid');g.setAttribute('role','group');g.setAttribute('aria-label',q[1]);
  q[4].forEach((o,j)=>{const b=E('button','fopt');b.type='button';b.innerHTML=draw(o[1],q);b.append(E('span','',o[0]));b.setAttribute('aria-pressed',get()[q[0]]===j);b.onclick=()=>{const a=get();if(a[q[0]]===j)delete a[q[0]];else a[q[0]]=j;save();[...g.children].forEach((x,k)=>x.setAttribute('aria-pressed',a[q[0]]===k));after()};g.append(b)});
  box.append(E('h3','',`${i+1}. ${q[1]}`),E('p','small',q[3]),g);return box})}
const cards=(Q,a)=>{const by=new Map;for(const q of Q)if(a[q[0]]!=null){const o=q[4][a[q[0]]];if(!by.has(q[2]))by.set(q[2],[]);by.get(q[2]).push([q,o])}
  return[...by].map(([k,l])=>E('div','card',E('h3','',k),...l.flatMap(([q,o])=>[E('p','small',`${q[1]}: ${o[0]}`),E('p','fg','✓ '+o[2]),E('p','fr','! '+o[3])])))};
// ---- palm
const side=()=>{const s=$('sex').value,t=$('trad').value,l=t==='modern'||s==='any'?$('dom').value:(t==='indian')===(s==='man')?'right':'left';return S.h==='lead'?l:l==='left'?'right':'left'};
const PSEC=E('section','band white'),ROUT=E('section','band');ROUT.id='pf-out';PSEC.id='pf';$('result').before(PSEC,ROUT);
function photo(){const im=document.querySelector(`#slots #file-${side()}`),p=im&&im.closest('.slot').querySelector('img');if(!p)return null;
  const big=E('img'),w=E('div','fphoto',big);big.src=p.src;big.alt=`Your ${side()} palm`;const b=E('button','btn','Show the lines clearly');b.type='button';let on=false,u=null;
  b.onclick=async()=>{if(on){on=false;big.src=p.src;b.textContent='Show the lines clearly';return}try{if(!u){const c=document.createElement('canvas');c.width=p.naturalWidth;c.height=p.naturalHeight;c.getContext('2d').drawImage(p,0,0);u=URL.createObjectURL(await App.enhance(c))}big.src=u;on=true;b.textContent='Show the normal photo'}catch{b.textContent='Could not do this for this photo'}};
  w.append(b);return w}
function palmQ(){const flip=side()==='left',tabs=E('div','pair',...[['lead','Main hand'],['other','Other hand (optional)']].map(([k,t])=>{const b=E('button','btn',t);b.type='button';b.setAttribute('aria-pressed',S.h===k);b.onclick=()=>{S.h=k;save();palmQ();palmR();PSEC.querySelector(`[aria-pressed=true]`).focus()};return b}));tabs.style.margin='14px 0';
  fill('pf',E('h2','','Tap the drawing that looks like your palm'),E('p','',`Look at your ${side()} palm in good light. Choose the closest drawing. Skip any you cannot see.`),tabs,photo()||E('p','small','Tip: add a photo above to see your palm bigger here. It stays on your phone.'),...quiz(PQ,()=>S[S.h],o=>pic(o,flip),palmR))}
function times(a,age){const st=[['Started early, with duty or a fixed path from a young age.'],['Your own effort became important, usually in the twenties.'],['You tried different paths. Clear direction is read from about age 35.'],['Other people, travel or a new place helped open the way.'],['You were not tied to one path, and made your own choices.']],n=age<35?0:age<50?1:2;
  const past=[a.join!=null&&['You were balanced between family advice and your own wishes when young.','Family had a strong say in your early years, and independence came later.','You wanted to do things your own way from a young age.'][a.join],a.fate!=null&&st[a.fate][0],a.life===3&&'A big change of place, work or outlook is read somewhere on your path.'];
  const now=[['This is the building stage, below the head line. Tradition reads learning, trying and choosing.','You are in the stretch between the head and heart lines. Tradition reads your main working years, where decisions count most.','You are in the stretch above the heart line. Tradition reads experience, respect and guiding others.'][n],a.head!=null&&'Your best tool now: '+['clear, logical thinking.','imagination and care for people.','quick, practical action.','seeing both sides of a matter.','being flexible.'][a.head]];
  const next=[n===0?'The years around 35 to 50 are read as the time when effort turns into position.':n===1?'After about 50, tradition reads more freedom, respect and a wish to teach.':'The coming years are read as a time to share, simplify and enjoy what you built.',a.sun!=null&&['Recognition is read as a steady support ahead.','Comfort and good name are read as growing later.','Progress is read as steady and quiet, by your own work.'][a.sun],a.fate===2&&age<40&&'Your clearest direction is still ahead.'];
  return[['Past',past,''],['Present',now,'now'],['Future',next,'']].map(([t,l,c])=>[t,l.filter(Boolean),c]).filter(x=>x[1].length)}
function palmR(){const a=S.lead,n=Object.keys(a).length,age=+$('age').value;ROUT.hidden=false;
  if(age&&age<18)return fill('pf-out',E('h2','','Your palm reading'),E('p','','Palm readings here are for people aged 18 or over.'));
  if(!n)return fill('pf-out',E('h2','','Your palm reading'),E('p','','Your reading appears here as soon as you tap the first drawing.'));
  const o=S.other,dif=PQ.filter(q=>a[q[0]]!=null&&o[q[0]]!=null&&a[q[0]]!==o[q[0]]),same=PQ.filter(q=>a[q[0]]!=null&&a[q[0]]===o[q[0]]).length,copy=E('button','btn','Copy reading'),clr=E('button','btn','Clear answers');
  copy.type=clr.type='button';copy.onclick=async()=>{try{await navigator.clipboard.writeText('Palm reading (tradition, not proven fact)\n\n'+$('pf-out').innerText);copy.textContent='Copied'}catch{copy.textContent='Copy not allowed here'}};clr.onclick=()=>{S.lead={};S.other={};S.h='lead';save();palmQ();palmR();PSEC.scrollIntoView()};
  fill('pf-out',E('h2','','Your palm reading'),E('p','',`From ${n} of ${PQ.length} marks you chose. Green is helpful. Red is advice to be careful, not a bad fate.`),E('div','cards',...cards(PQ,a)),
    E('h2','fsp','Past, present and future'),age?null:E('p','note','Enter your age above for this part.'),age?E('div','cards',...times(a,age).map(([t,l])=>E('div','card',E('h3','',t),...l.map(x=>E('p','',x))))):null,
    Object.keys(o).length?E('div','',E('h2','fsp','Your two hands together'),E('p','','Tradition reads the other hand as inborn nature and the main hand as what you made of it.'),dif.length?E('ul','',...dif.map(q=>E('li','',E('b','',q[1]+': '),`born with “${q[4][o[q[0]]][0]}”, now “${q[4][a[q[0]]][0]}”. ${q[4][a[q[0]]][2]}`))):E('p','',same?'Both hands match in what you chose. Tradition reads a person who lives close to their nature.':'Choose the same questions on both hands to compare them.')):null,
    E('p','small','Ages follow palmistry’s own custom. This is folk tradition with no proven power to predict. Do not base health, money or marriage decisions on it.'),E('div','pair',copy,clr))}
for(const k of['sex','dom','trad'])$(k).addEventListener('change',()=>{palmQ()});$('age').addEventListener('input',palmR);let seen='';new MutationObserver(()=>{const p=document.querySelector(`#slots #file-${side()}`),i=p&&p.closest('.slot').querySelector('img'),k=side()+(i?i.src:'');if(k!==seen){seen=k;palmQ()}}).observe($('slots'),{childList:true});
$('focus').closest('label').hidden=true;
// ---- face
const FC={o:'M100 22C146 22 160 62 158 112C156 168 128 208 100 208C72 208 44 168 42 112C40 62 54 22 100 22Z',r:'M100 32C158 32 172 74 170 116C168 166 136 200 100 200C64 200 32 166 30 116C28 74 42 32 100 32Z',s:'M100 26C150 26 162 48 162 104C162 160 152 178 136 198Q100 210 64 198C48 178 38 160 38 104C38 48 50 26 100 26Z',h:'M100 24C154 24 168 60 160 106C152 152 116 210 100 210C84 210 48 152 40 106C32 60 46 24 100 24Z',l:'M100 12C140 12 150 52 150 112C150 176 128 218 100 218C72 218 50 176 50 112C50 52 60 12 100 12Z'};
const face=(o,q)=>{const k=q[0],hi=x=>k===x?'stroke="#c4002f" stroke-width="6"':'stroke="#a58a72" stroke-width="3"',hl=o.hair||58,b=o.brow||5,e=o.eye||[14,7],n=o.nose||[12,150],m=o.lip||6,c=o.chin;
 return`<svg viewBox="16 4 168 222" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${FC[o.f||'o']}" fill="#f6eedd" stroke="${k==='fs'?'#c4002f':'#6d3a1c'}" stroke-width="${k==='fs'?6:4}"/><path d="M${100-46} ${hl+8}Q100 ${hl-22} ${100+46} ${hl+8}" ${hi('fore')}/><path d="M58 92Q74 82 90 91M110 91Q126 82 142 92" stroke="${k==='brow'?'#c4002f':'#a58a72'}" stroke-width="${b}"/><ellipse cx="74" cy="108" rx="${e[0]}" ry="${e[1]}" ${hi('eye')}/><ellipse cx="126" cy="108" rx="${e[0]}" ry="${e[1]}" ${hi('eye')}/><path d="M98 108L${100-n[0]} ${n[1]-6}Q100 ${n[1]+6} ${100+n[0]} ${n[1]-6}" ${hi('nose')}/><path d="M78 172Q100 ${172-m} 122 172Q100 ${172+m*1.8} 78 172Z" ${hi('lip')}/>${c?`<path d="${c}" ${hi('chin')}/>`:''}</g></svg>`};
const FQ=[
['fs','Shape of your face','Your nature','Pull your hair back and look straight in a mirror.',[
 ['Oval',{f:'o'},'Balance, tact and ease with people.','Say your real opinion too.'],['Round',{f:'r'},'Warm, friendly and caring.','Keep some time and money for yourself.'],['Square',{f:'s'},'Steady, hard-working and firm.','Bend a little when others have a good point.'],['Wide above, narrow chin',{f:'h'},'Ideas, planning and quick thought.','Turn one idea into action before the next.'],['Long',{f:'l'},'Patience, order and long-term thinking.','Do not carry every duty alone.']]],
['fore','Forehead','Thinking','Look from the eyebrows to the hairline. Tradition links it with Jupiter.',[
 ['High',{hair:42},'Love of learning and big plans.','Check the small details as well.'],['Medium',{hair:58},'Good balance of thinking and doing.','Trust your own judgement more.'],['Low',{hair:74},'Practical sense and skill learned by doing.','Give yourself time to plan ahead.']]],
['brow','Eyebrows','Drive','Tradition links them with Mars.',[
 ['Thick',{brow:11},'Courage and strong will.','Pause before you answer in anger.'],['Medium',{brow:6},'Even temper and steady effort.','Ask clearly for what you want.'],['Thin',{brow:3},'Gentle and careful with others’ feelings.','Stand up for yourself early.']]],
['eye','Eyes','Feeling','Tradition links them with the Sun and Moon.',[
 ['Large',{eye:[18,11]},'Open, expressive and quick to feel.','Do not decide while emotions are high.'],['Medium',{eye:[15,8]},'Watchful and fair.','Share your thoughts sooner.'],['Small',{eye:[12,5]},'Focus and an eye for detail.','Look up now and then at the full picture.']]],
['nose','Nose','Work and money','Tradition links it with earning and self-respect.',[
 ['Narrow',{nose:[8,148]},'Neat, exact and careful in work.','Good enough is sometimes enough.'],['Medium',{nose:[13,150]},'Steady earning through regular work.','Save a fixed part every month.'],['Broad',{nose:[20,150]},'Generous, and good at building and earning.','Keep a budget before you give.']]],
['lip','Lips','Speech','Tradition links them with Mercury and Venus.',[
 ['Full',{lip:11},'Warm speech and enjoyment of life.','Keep promises small and sure.'],['Medium',{lip:7},'Clear and pleasant way of speaking.','Speak first sometimes.'],['Thin',{lip:3},'Careful words and good secrecy.','Tell people when you appreciate them.']]],
['chin','Chin','Patience','Tradition links it with Saturn.',[
 ['Broad',{f:'s',chin:'M66 196Q100 212 134 196'},'Strong staying power in hard times.','Know when to let go.'],['Rounded',{chin:'M76 200Q100 214 124 200'},'Kind and good at keeping people together.','Set clear limits.'],['Pointed',{f:'h',chin:'M86 200L100 212L114 200'},'Quick, lively and quick to adapt.','Finish what you begin.']]]];
const FS=E('section','band white'),FO=E('section','band');FS.id='ff';FO.id='ff-out';$('vform').closest('section').after(FS,FO);
function faceR(){const n=Object.keys(S.face).length,clr=E('button','btn','Clear answers');clr.type='button';clr.onclick=()=>{S.face={};save();faceQ();faceR();FS.scrollIntoView()};
  fill('ff-out',E('h2','','What tradition says'),...(n?[E('div','cards',...cards(FQ,S.face)),E('p','small','This is folklore for reflection. A face does not show anyone’s character or future. Never use it to judge a bride, groom, worker or tenant.'),clr]:[E('p','','Your reading appears here as soon as you tap the first drawing.')]))}
const faceQ=()=>fill('ff',E('h2','','Tap the drawing closest to your own face'),E('p','','Skip any you are not sure about. For adults, about your own face only.'),...quiz(FQ,()=>S.face,face,faceR));
seen=side();// ---- optional photo reading by AI, on the Claude page
const ai=t=>{const l=E('a','btn main',t);l.href='https://claude.ai/artifact/MSMMr9zaYDw39hA1drtWwp#'+(t.includes('face')?'face':'palm');l.target='_blank';l.rel='noopener';l.style.cssText='display:inline-block;text-decoration:none;color:#fff';return E('section','band aibox',E('h2','','Want AI to read your photo?'),E('p','','This opens our page on Claude, a separate AI service. You may need a free Claude account. There, your photo is sent to Claude for the reading.'),l)};
ROUT.after(ai('Read my palm photo with AI'));FO.after(ai('Read my face photo with AI'));
palmQ();palmR();faceQ();faceR();
}
