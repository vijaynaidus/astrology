// Guided camera. It watches the live picture, says what to change, and takes the photo itself when it is good.
{
const{$,E}=App,sheet=E('div'),FLAG='cam-ask',W=90,H=120;sheet.id='cam';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');document.body.append(sheet);
let stream=null,mode='environment',tick=0,job=null,back=null,count=0,busy=false;
const stop=()=>{clearInterval(tick);clearInterval(count);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null};
const close=()=>{stop();job=null;sheet.hidden=true;sheet.replaceChildren();document.body.style.overflow='';back&&back.isConnected&&back.focus()};
const guide=k=>k==='face'?'<svg viewBox="0 0 75 100" aria-hidden="true"><ellipse cx="37.5" cy="47" rx="23" ry="32"/></svg>':'<svg viewBox="4 2 69 92" aria-hidden="true"><path d="M34 92V70C26 62 22 54 16 46C13 41 19 37 23 41L31 50V20C31 14 39 14 39 20V42V12C39 6 47 6 47 12V41V14C47 8 55 8 55 14V43V22C55 16 63 16 63 22V62C63 72 60 78 59 92"/></svg>';
function choose(label,capture){const l=E('label','btn pick',label),i=E('input');i.type='file';i.accept='image/*';if(capture)i.setAttribute('capture',job.kind==='face'?'user':'environment');i.onchange=()=>{const f=i.files[0],d=job&&job.done;if(f&&d){close();d(f)}};l.append(i);return l}
function shell(msg,...k){const t=E('h2','',job.title),x=E('button','btn','Close');x.type='button';x.onclick=close;sheet.replaceChildren(E('div','cambox',E('div','camtop',t,x),E('p','cammsg',msg),...k));sheet.hidden=false;document.body.style.overflow='hidden'}
function fail(e){stop();const denied=e&&e.name==='NotAllowedError',none=e&&(e.name==='NotFoundError'||e.name==='OverconstrainedError');
  shell(e&&e.name==='paused'?'The camera was paused. Close this and press Use camera again.':none?'No camera was found on this device.':denied?'The camera is not open yet. If you just pressed Allow, close this and press Use camera once more. On a phone, use the button below.':'The camera could not be opened here. It may be in use by another app.',E('div','pair',choose('Open phone camera',true),choose('Choose a saved photo',false)));sheet.querySelector('.btn').focus()}
async function open(o){back=document.activeElement;job=o;mode=o.kind==='face'?'user':'environment';shell('Opening the camera…');if(o.kind==='face')loadFace();await start()}
// the part of the video that is shown: a centred 3:4 window, so what you see is what is taken
const view=v=>{const a=.75,w=v.videoWidth,h=v.videoHeight,cw=Math.min(w,h*a),ch=cw/a;return[(w-cw)/2,(h-ch)/2,cw,ch]};
const grab=(v,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d',{willReadFrequently:true}).drawImage(v,...view(v),0,0,w,h);return c};
const gray=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,g=new Float32Array(d.length/4);for(let i=0;i<g.length;i++)g[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];return g};
// focus score: strength of fine detail in the middle of the picture
function sharp(g,w,h){let s=0,s2=0,n=0;for(let y=Math.floor(h*.2);y<h*.85;y++)for(let x=Math.floor(w*.2);x<w*.8;x++){const i=y*w+x,l=4*g[i]-g[i-1]-g[i+1]-g[i-w]-g[i+w];s+=l;s2+=l*l;n++}return s2/n-(s/n)**2}
// hand finder: takes the colour at the middle of the palm and grows outwards from there
function hand(c,flip){const d=c.getContext('2d').getImageData(0,0,W,H).data,N=W*H,Y=new Float32Array(N),R=new Float32Array(N),B=new Float32Array(N);
  for(let i=0;i<N;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];Y[i]=.299*r+.587*g+.114*b;R[i]=128+.5*r-.419*g-.081*b;B[i]=128-.169*r-.331*g+.5*b}
  const cx=Math.round(W*(flip?.4:.6)),cy=Math.round(H*.63),P=[];for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)P.push((cy+y)*W+cx+x);const med=a=>P.map(i=>a[i]).sort((x,y)=>x-y)[P.length>>1],y0=med(Y),r0=med(R),b0=med(B);
  if(r0<129||r0-b0<3||r0>190)return{none:1,y0};
  const ok=i=>Math.abs(R[i]-r0)<11&&Math.abs(B[i]-b0)<11&&Y[i]>y0*.5&&Y[i]<y0*1.7+20,M=new Uint8Array(N),q=[cy*W+cx];M[q[0]]=1;let n=0,x0=W,x1=0,t=H,b=0;
  while(q.length){const i=q.pop(),x=i%W,y=(i-x)/W;n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<t)t=y;if(y>b)b=y;if(x>0&&!M[i-1]&&ok(i-1)){M[i-1]=1;q.push(i-1)}if(x<W-1&&!M[i+1]&&ok(i+1)){M[i+1]=1;q.push(i+1)}if(y>0&&!M[i-W]&&ok(i-W)){M[i-W]=1;q.push(i-W)}if(y<H-1&&!M[i+W]&&ok(i+W)){M[i+W]=1;q.push(i+W)}}
  let fingers=0;for(let y=t+4;y<t+(cy-t)*.8;y+=2){let r=0,l=0;for(let x=0;x<=W;x++){if(x<W&&M[y*W+x])l++;else{if(l>=4&&l<=22)r++;l=0}}fingers=Math.max(fingers,r)}
  return{y0,area:n/N,x0:x0/W,x1:x1/W,top:t/H,bot:b/H,fingers}}
function judgeHand(c){const h=hand(c,job.flip);if(h.y0<55)return[0,'Too dark. Move near a window or a lamp.'];if(h.y0>232)return[0,'Too bright. Turn away from the strong light.'];if(h.none||h.area<.06)return[0,'Put your open palm inside the outline.'];
  if(h.area>.72)return[0,'The background looks like skin, or the hand is too close. Use a plain wall or cloth behind it.'];if(h.top<.015||(h.x0<.01&&h.x1>.99))return[0,'Move the hand back a little. All fingertips must show.'];if(cyTop(h)<.42)return[0,'Bring the hand closer.'];if(h.fingers<3)return[0,'Open your fingers a little, palm flat to the camera.'];return[1,'Good. Hold still…']}
const cyTop=h=>.63-h.top;
// face finder, loaded only when needed
let faceLib=null;const js=u=>new Promise((y,n)=>{const s=document.createElement('script');s.src=u;s.onload=y;s.onerror=n;document.head.append(s)});
function loadFace(){faceLib=faceLib||js('lib/tracking-min.js').then(()=>js('lib/face-min.js')).then(()=>true).catch(()=>{faceLib=null;return false});return faceLib}
let miss=0;
function judgeFace(c){const g=gray(c);let a=0,k=0;for(let y=30;y<85;y++)for(let x=25;x<65;x++){a+=g[y*W+x];k++}a/=k;if(a<55)return[0,'Too dark. Face a window or a lamp.'];if(a>225)return[0,'Too bright. Turn away from the strong light.'];
  if(!(window.tracking&&tracking.ViolaJones&&tracking.ViolaJones.classifiers.face))return[2,'Fit your face in the oval, then press Take photo.'];
  const w=120,h=160,d=grab(job.v,w,h).getContext('2d').getImageData(0,0,w,h).data,r=tracking.ViolaJones.detect(d,w,h,2,1.2,1.6,.1,tracking.ViolaJones.classifiers.face).sort((p,q)=>q.width-p.width)[0];
  if(!r){miss++;return[miss>25?2:0,miss>25?'If your face is inside the oval, press Take photo.':'Look straight at the camera and fit your face in the oval.']}miss=0;
  const s=r.width/w,x=(r.x+r.width/2)/w,y=(r.y+r.height/2)/h;if(s<.36)return[0,'Come closer.'];if(s>.86)return[0,'Move back a little.'];if(Math.abs(x-.5)>.13)return[0,'Move your face to the middle.'];if(y<.33)return[0,'Lower your face a little, or raise the camera.'];if(y>.64)return[0,'Raise your face a little, or lower the camera.'];return[1,'Good. Hold still…']}
async function start(){
  stop();const mine=job;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return fail();
  try{sessionStorage.setItem(FLAG,JSON.stringify([Date.now(),job.kind]))}catch{}
  let s;try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:mode},width:{ideal:2560},height:{ideal:1920}},audio:false})}catch(e){return job===mine&&fail(e)}
  try{sessionStorage.removeItem(FLAG)}catch{}
  if(job!==mine||sheet.hidden){s.getTracks().forEach(t=>t.stop());return}
  stream=s;busy=false;miss=0;const tr=s.getVideoTracks()[0],cap=tr.getCapabilities?tr.getCapabilities():{},real=tr.getSettings().facingMode,front=real?real==='user':mode==='user';
  if((cap.focusMode||[]).includes('continuous'))tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(()=>{});
  const v=E('video'),g=E('div','camguide'),big=E('div','camcount'),say=E('p','camlight','Getting ready…'),bar=E('div','cambar',E('i')),box=E('div','camview',v,g,big);job.v=v;
  v.autoplay=v.playsInline=v.muted=true;v.srcObject=s;v.setAttribute('aria-label','Live camera picture');if(job.kind==='face'&&front)v.classList.add('mir');g.innerHTML=guide(job.kind);if(job.flip)g.classList.add('flip');say.setAttribute('role','status');
  const snap=E('button','btn main','Take photo'),tim=E('button','btn','5 second timer'),sw=E('button','btn','Switch camera'),lamp=E('button','btn','Light on'),auto=E('label','camauto'),chk=E('input');for(const b of[snap,tim,sw,lamp])b.type='button';chk.type='checkbox';chk.checked=job.auto!==false;chk.onchange=()=>{job.auto=chk.checked;good=0};auto.append(chk,'Take it automatically when it looks good');lamp.hidden=!cap.torch;
  shell(job.help,box,say,bar,auto,E('div','pair',snap,tim,sw,lamp,choose('Choose a saved photo',false)));
  snap.onclick=()=>take(v,say);tim.onclick=()=>{let n=5;clearInterval(count);big.textContent=n;tim.disabled=true;count=setInterval(()=>{n--;big.textContent=n||'';if(!n){clearInterval(count);tim.disabled=false;take(v,say)}},1000)};
  let on=false;lamp.onclick=()=>{on=!on;tr.applyConstraints({advanced:[{torch:on}]}).then(()=>lamp.textContent=on?'Light off':'Light on').catch(()=>lamp.hidden=true)};
  sw.onclick=()=>{mode=mode==='user'?'environment':'user';start()};
  navigator.mediaDevices.enumerateDevices().then(d=>{if(d.filter(x=>x.kind==='videoinput').length<2)sw.hidden=true}).catch(()=>{});
  let good=0,last=null,top=0;const NEED=5;
  tick=setInterval(()=>{if(!v.videoWidth||busy||!stream)return;const c=grab(v,W,H),y=gray(c);let mv=0;if(last)for(let i=0;i<y.length;i+=3)mv+=Math.abs(y[i]-last[i]);mv/=y.length/3;last=y;
    const f=sharp(gray(grab(v,240,320)),240,320);top=Math.max(top*.985,f);
    let[r,m]=job.kind==='face'?judgeFace(c):judgeHand(c);if(r===1&&mv>7){r=0;m='Hold still…'}else if(r===1&&(f<14||f<top*.55)){r=0;m='Not sharp yet. Hold still, or move the '+(job.kind==='face'?'camera':'hand')+' slightly away.'}
    good=r===1?good+1:Math.max(0,good-2);say.textContent=m;say.className='camlight '+(r===1?'ok':r===2?'':'no');box.classList.toggle('ready',r===1);bar.firstChild.style.width=Math.min(100,good/NEED*100)+'%';
    if(good>=NEED&&chk.checked&&!big.textContent)take(v,say)},260);
  try{await v.play()}catch{}snap.focus()}
// take eight frames and keep the sharpest
async function take(v,say){if(!v.videoWidth||busy)return;busy=true;clearInterval(count);say.textContent='Taking the photo. Keep still…';const[,,cw,ch]=view(v),k=Math.min(1,1700/ch),w=Math.round(cw*k),h=Math.round(ch*k);let best=null,bs=-1;
  for(let i=0;i<8;i++){const f=sharp(gray(grab(v,240,320)),240,320);if(f>bs){bs=f;best=grab(v,w,h)}await new Promise(r=>setTimeout(r,70));if(!job||!stream)return}
  stop();const mine=job,b=await new Promise(r=>best.toBlob(r,'image/jpeg',.94));if(!b||job!==mine)return;const u=URL.createObjectURL(b),im=E('img');im.src=u;im.alt='Photo just taken';const ok=E('button','btn main','Use this photo'),re=E('button','btn','Take again'),ln=E('button','btn','Show the lines clearly');for(const x of[ok,re,ln])x.type='button';
  let eu=null;const done=()=>{URL.revokeObjectURL(u);eu&&URL.revokeObjectURL(eu)};ok.onclick=()=>{const d=job.done;done();close();d(b)};re.onclick=()=>{done();shell('Opening the camera…');start()};
  ln.onclick=async()=>{if(!eu)eu=URL.createObjectURL(await App.enhance(best));const lit=im.src===u;im.src=lit?eu:u;ln.textContent=lit?'Show the normal photo':'Show the lines clearly'};ln.hidden=job.kind==='face';
  shell((bs<14?'This photo looks a little blurred. Better take it again. ':'')+(job.kind==='face'?'Is the whole face clear and in focus?':'Can you see the main palm lines? If not, take it again closer to the light.'),E('div','camview',im),E('div','pair',ok,re,ln));(bs<14?re:ok).focus()}
// line view: lifts faint creases by comparing each point with its neighbourhood
App.enhance=src=>{const k=Math.min(1,1500/Math.max(src.width,src.height)),w=Math.round(src.width*k),h=Math.round(src.height*k),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(src,0,0,w,h);const D=x.getImageData(0,0,w,h),d=D.data,g=gray(c),S=new Float64Array((w+1)*(h+1)),Q=new Float64Array((w+1)*(h+1));
  for(let y=0;y<h;y++){let a=0,b=0;for(let i=0;i<w;i++){const p=g[y*w+i];a+=p;b+=p*p;S[(y+1)*(w+1)+i+1]=S[y*(w+1)+i+1]+a;Q[(y+1)*(w+1)+i+1]=Q[y*(w+1)+i+1]+b}}
  const r=Math.max(8,Math.round(w/42));for(let y=0;y<h;y++){const y0=Math.max(0,y-r),y1=Math.min(h,y+r+1);for(let i=0;i<w;i++){const x0=Math.max(0,i-r),x1=Math.min(w,i+r+1),n=(y1-y0)*(x1-x0),z=(A)=>A[y1*(w+1)+x1]-A[y0*(w+1)+x1]-A[y1*(w+1)+x0]+A[y0*(w+1)+x0],m=z(S)/n,sd=Math.sqrt(Math.max(0,z(Q)/n-m*m)),o=Math.max(0,Math.min(255,165+(g[y*w+i]-m)*46/(sd+9))),j=(y*w+i)*4;d[j]=d[j+1]=d[j+2]=o}}
  x.putImageData(D,0,0);return new Promise(y=>c.toBlob(y,'image/jpeg',.88))};
App.focusScore=src=>{const c=document.createElement('canvas');c.width=240;c.height=Math.round(240*src.height/src.width);c.getContext('2d',{willReadFrequently:true}).drawImage(src,0,0,c.width,c.height);return sharp(gray(c),c.width,c.height)};
sheet.addEventListener('keydown',e=>{if(e.key==='Escape')return close();if(e.key==='Tab'){const f=[...sheet.querySelectorAll('button:not([hidden]):not(:disabled),input')];if(!f.length)return;const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden&&stream){stop();job&&fail({name:'paused'})}});
App.camPalm=h=>open({kind:'palm',flip:h==='right',title:`Photograph the ${h} palm`,help:`Hold the ${h} hand flat with the palm to the camera and match the outline. Use a plain background and daylight from the side.`,done:b=>Palm.add(h,b)});
$('v-cam').onclick=()=>open({kind:'face',title:'Photograph your face',help:'Look straight at the camera, hair off the forehead, no glasses. Keep the light in front of you.',done:b=>App.setFace(b)});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cam]');if(b)App.camPalm(b.dataset.cam)});
try{const f=JSON.parse(sessionStorage.getItem(FLAG));sessionStorage.removeItem(FLAG);if(f&&Date.now()-f[0]<6e4)$(f[1]==='face'?'v-msg':'msg').textContent='If you allowed the camera, press Use camera once more to open it.'}catch{}
}
