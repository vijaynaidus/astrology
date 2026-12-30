// One golden rule per chart: from the planet needing most care, supported by the helper planet.
{
const{$,E,fill,views,LT}=App;
const G={
Su:['Stay humble with seniors, and always keep your word.','Pride and power clashes are the weak spot now.',['Say thank you before you give your opinion','Admit a mistake the same day','Never insult a boss, father or official, even in private messages','Promise less and deliver on time']],
Mo:['Never decide when your mind is upset. Sleep first.','Moods and worry are the weak spot now.',['No big decision after 9 at night','Tell one trusted person what is troubling you','Keep the same sleep and meal times','Write the worry down, then the next small step']],
Ma:['Never act in anger. Wait one night.','Quick temper and haste are the weak spot now.',['Do not reply to a message while angry','Do not drive when upset','Walk or exercise every day to spend the heat','Leave the room before the voice rises']],
Me:['Never sign or send anything you have not read twice.','Papers, words and small mistakes are the weak spot now.',['Read every page before signing','Keep a copy of every bill and message about money','Do not share gossip or secrets','Finish one task before the next']],
Ju:['Never promise or borrow more than you can carry.','Too much hope and easy credit are the weak spot now.',['Take a day before saying yes','Keep loans small and written down','Check advice with a second honest person','Save first, spend after']],
Ve:['Never let today’s desire spend tomorrow’s money or trust.','Comfort, spending and relationships are the weak spot now.',['Wait three days before a luxury purchase','No luxury on loan','Be honest with your partner in small things','Keep one simple meal and one simple day a week']],
Sa:['Never take a shortcut. Finish one duty every day.','Delay, pressure and unpaid dues are the weak spot now.',['Do the hardest task first in the morning','Pay people and bills on time','Do not compare your speed with others','Rest at a fixed hour and stay in touch with friends']],
Ra:['Never trust a quick gain. Check twice with someone wise.','Confusion, risk and wrong company are the weak spot now.',['No gambling or “guaranteed profit” schemes','Never share an OTP, PIN or password','Meet people in person before trusting them with money','Put the phone away one hour before sleep']],
Ke:['Never walk away in silence. Finish it, or talk it out.','Sudden breaks and loss of interest are the weak spot now.',['Do not quit in one bad moment','Say what you feel in one clear sentence','Close one old pending matter each week','Sit quietly for ten minutes a day']]};
App.golden=c=>{views.hard();const{C2,H1}=App.hardCtx,p=C2[0],h=H1===p?null:H1,[rule,why,day]=G[p],dot=q=>{const i=E('i','dot');i.style.backgroundImage=`url(img/gem_${q}.webp)`;return i};
  const cp=E('button','btn','Copy my rule');cp.type='button';cp.onclick=async()=>{try{await navigator.clipboard.writeText(`My golden rule: ${rule}`);cp.textContent='Copied'}catch{cp.textContent='Copy not allowed here'}setTimeout(()=>cp.textContent='Copy my rule',2000)};
  return E('div','golden',E('span','','My golden rule'),E('strong','',rule),E('p','',dot(p),`${D.pn[p]} needs the most care in this chart. ${why}`),h?E('p','',dot(h),`${D.pn[h]} is your helper. Lean on ${LT[h][0]}.`):null,E('h3','','Keep it every day'),E('ul','',...day.map(x=>E('li','',x+'.'))),E('p','',E('b','','Before a big decision: '),`three slow breaths, then “${D.rem[p][1]}” three times.`),E('p','small','No rule can prevent every problem. In illness, danger or violence, do not wait: get help at once.'),cp)};
const a=views.chart,b=views.reading;
views.chart=()=>{a();fill('g-chart',App.golden(App.C()))};
views.reading=()=>{b();$('r-full').prepend(App.golden(App.C()))};
}
