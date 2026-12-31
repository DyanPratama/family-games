{
const $=i=>document.getElementById(i), TAU=Math.PI*2, rnd=(a,b)=>a+Math.random()*(b-a);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the family ---------- */
const BASE=[
  {name:'Dad',tall:104,hair:'short',hairC:'#2b2320',skin:'#e0a878',top:'#2f6fde',glasses:false,beard:false,dress:false},
  {name:'Mom',tall:98,hair:'scarf',hairC:'#7ec8e3',skin:'#ecbb90',top:'#ff6250',glasses:false,beard:false,dress:true},
  {name:'Sister',tall:80,hair:'pigtails',hairC:'#4a2c1f',skin:'#ecbb90',top:'#ffb21e',glasses:false,beard:false,dress:true},
  {name:'Brother',tall:72,hair:'spiky',hairC:'#2b2320',skin:'#e0a878',top:'#35b36b',glasses:false,beard:false,dress:false}];
// Saved looks are untrusted: keep only known fields with valid values
const okHair=['short','spiky','curly','long','pigtails','bun','scarf'];
const clean=(p,q)=>{const o={...p};if(!q||typeof q!=='object')return o;
  if(typeof q.name==='string'){const n=q.name.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\u2060-\u2069]/g,'').trim();if(n)o.name=Array.from(n).slice(0,12).join('')}
  if(okHair.includes(q.hair))o.hair=q.hair;
  for(const k of['hairC','skin','top'])if(typeof q[k]==='string'&&/^#[0-9a-f]{6}$/i.test(q[k]))o[k]=q[k];
  for(const k of['glasses','beard','dress'])if(typeof q[k]==='boolean')o[k]=q[k];
  return o};
let F=BASE.map(p=>({...p}));
try{const s=JSON.parse(localStorage.getItem('family')||'null');if(Array.isArray(s)){F=BASE.map((p,i)=>clean(p,s[i]));if(!localStorage.getItem('momHijab')&&F[1].hair!=='scarf'){F[1].hair='scarf';F[1].hairC='#7ec8e3'}}localStorage.setItem('momHijab','1');if(s)localStorage.setItem('family',JSON.stringify(F))}catch{}
const save=()=>{try{localStorage.setItem('family',JSON.stringify(F))}catch{}};

/* ---------- sound ---------- */
let mute=false,ac;
try{mute=localStorage.getItem('mute')==='1'}catch{}
function note(f,t=0,d=.14,type='triangle',v=.16){
  if(mute)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
    const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);
    g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d)}catch{}
}
const wake=force=>{if(mute&&force!==true)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}};
for(const e of['touchend','click'])addEventListener(e,wake,{passive:true});
const sfx={jump(){note(420);note(620,.06)},get(){note(880,0,.1);note(1320,.07,.12)},bump(){note(170,0,.25,'sine',.3)},
  honk(){for(const t of[0,.2]){note(392,t,.15,'square',.07);note(494,t,.15,'square',.07)}},fire(){for(let i=0;i<8;i++)note(500+(i%3)*160,i*.07,.12,'sawtooth',.05)},moan(){for(let i=0;i<6;i++)note(190-i*14,i*.11,.16,'triangle',.12)},giggle(){for(let i=0;i<5;i++)note(i%2?620:760,i*.08,.08)},burp(){for(let i=0;i<5;i++)note(95-i*6,i*.06,.1,'sawtooth',.12)},slurp(){for(let i=0;i<7;i++)note(260+i*45,i*.07,.09,'sawtooth',.05)},whoosh(){for(let i=0;i<6;i++)note(220+i*110,i*.05,.1,'sine',.12)},no(){note(240,0,.12,'sine');note(200,.12,.16,'sine')},splash(){note(300,0,.12,'sine');note(220,.06,.16,'sine')},tap(){note(520,0,.08)},hello(i){[330,440,587,698].slice(i,i+1).forEach(f=>{note(f);note(f*1.25,.12);note(f*1.5,.24,.2)})},
  win(){[523,659,784,1047,784,1047].forEach((f,i)=>note(f,i*.13,.25))}};

// A little crowd of children calling "Yeeeay!": five gliding voices, each through three vowel filters, and clapping
let hiss=null;
const noise=c=>{if(!hiss||hiss.sampleRate!==c.sampleRate){hiss=c.createBuffer(1,c.sampleRate*.5,c.sampleRate);const d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return hiss};
function puff(c,out,s,d,v,f,type='bandpass',q=1){const n=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain();n.buffer=noise(c);b.type=type;b.frequency.value=f;b.Q.value=q;g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);n.connect(b).connect(g).connect(out);n.start(s,Math.random()*.2);n.stop(s+d)}
function yeay(c,out,t0){
  const D=1.250,mouth=[[290,2700,3400],[330,2600,3300],[620,2150,3000],[600,2200,3000],[330,2600,3300]],at=[0,.42,.62,.92,D];
  [[340,0,.9],[392,.03,1],[440,.05,.9],[370,.08,.8],[494,.02,.7]].forEach(([f,late,loud])=>{
    const s=t0+late,o=c.createOscillator(),wob=c.createOscillator(),wg=c.createGain(),g=c.createGain();o.type='sawtooth';
    o.frequency.setValueAtTime(f*.86,s);o.frequency.linearRampToValueAtTime(f*1.080,s+.3);o.frequency.linearRampToValueAtTime(f*1.260,s+.62);o.frequency.linearRampToValueAtTime(f*.9,s+D);
    wob.frequency.value=5.500+late*20;wg.gain.value=f*.018;wob.connect(wg).connect(o.frequency);
    g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.24*loud,s+.07);g.gain.setValueAtTime(.24*loud,s+.8);g.gain.exponentialRampToValueAtTime(.0008,s+D);g.connect(out);
    [1,.55,.25].forEach((a,j)=>{const b=c.createBiquadFilter(),h=c.createGain();b.type='bandpass';b.Q.value=[4,9,10][j];b.frequency.setValueAtTime(mouth[0][j],s);at.forEach((q,i)=>i&&b.frequency.linearRampToValueAtTime(mouth[i][j],s+q));h.gain.value=a;o.connect(b).connect(h).connect(g)});
    o.start(s);wob.start(s);o.stop(s+D);wob.stop(s+D);
  });
  for(let i=0;i<14;i++)puff(c,out,t0+.35+i*.075+Math.random()*.03,.07,.16,1500+Math.random()*900);
}
sfx.fling=()=>{if(mute||!ac)return;try{puff(ac,ac.destination,ac.currentTime,.13,.4,1500,'bandpass',.8)}catch{}};
sfx.smack=()=>{if(mute||!ac)return;try{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(230,t);o.frequency.exponentialRampToValueAtTime(55,t+.12);g.gain.setValueAtTime(.45,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.17);puff(ac,ac.destination,t,.09,.5,2100,'bandpass',.6)}catch{}};
sfx.yeay=()=>{if(mute)return;try{wake();yeay(ac,ac.destination,ac.currentTime+.02)}catch{}};

/* ---------- music: small original tunes, eight steps to a bar ---------- */
const SONGS={
  run:{bpm:132,lead:'triangle',back:'oom',beat:'k.h.s.hhk.h.s.h.',chords:'C C F G C Am G C',tune:'g4 - c5 - e5 - c5 e5 g5 - e5 - c5 - - - a4 - c5 - f5 - e5 d5 d5 - b4 - g4 - - - g4 - c5 - e5 - g5 e5 a5 - g5 - e5 - c5 - f5 - d5 - b4 - g4 - c5 - g4 - c5 - - -'},
  drive:{bpm:124,lead:'square',back:'pump',beat:'k.hhs.h.k.hks.h.',chords:'G Em C D G Em C G',tune:'d5 - - b4 d5 - e5 - g5 - - e5 - - b4 - c5 - - e5 g5 - e5 - d5 - - - a4 - - - b4 - d5 - g5 - - d5 e5 - - g5 - - e5 - e5 - d5 - c5 - a4 - g4 - - - - - - -'},
  track:{bpm:150,lead:'square',back:'pump',beat:'k.hks.hhk.kks.hs',chords:'Em Em G A Em Em D Em',tune:'e4 - g4 a4 - b4 - - d5 - b4 a4 - g4 - - g4 - b4 d5 - e5 - - e5 - c#5 a4 - - - - b4 - d5 e5 - g5 - - e5 - d5 b4 - a4 - - a4 - d5 a4 - f#4 - - e4 - - - e4 g4 e4 -'},
  salon:{bpm:92,lead:'sine',back:'arp',beat:'',chords:'F Dm A# C F Dm C F',tune:'c5 - - - a4 - - - d5 - - - f5 - - - d5 - - a#4 - - d5 - c5 - - - g4 - - - a5 - - - f5 - - - d5 - - f5 - - a4 - g4 - c5 - e5 - g4 - f4 - - - - - - -'},
  story:{bpm:104,lead:'triangle',back:'arp',beat:'k..hw..hk..hw.h.',chords:'G C G D Em C D G',tune:'d5 - b4 - g4 - b4 - c5 - e5 - d5 c5 - - b4 - d5 - g5 - d5 - a4 - - - f#4 - - - e5 - g5 - b5 - g5 - e5 - c5 - e5 - - - d5 - f#5 - a5 - f#5 - g5 - d5 - g4 - - -'},
  ramen:{bpm:108,lead:'triangle',back:'oom',beat:'k..w..w.k..w.ww.',chords:'D5 D5 G5 A5 D5 E5 A5 D5',tune:'d5 - e5 - g5 - e5 d5 b4 - a4 - - - - - g4 - a4 b4 d5 - b4 - a4 - - - - e4 - - d5 - e5 - g5 - a5 - b5 - a5 - g5 e5 - - e5 - d5 - b4 - a4 - d5 - - - - - - -'},
  feed:{bpm:116,lead:'square',short:1,back:'oom',beat:'k.h.w.h.k.h.w.hw',chords:'Dm Dm Gm A Dm A# A Dm',tune:'d5 - c#5 - d5 - a4 - f5 - e5 - d5 - - - g5 - f5 - d5 - a#4 - c#5 - - e5 - - a4 - d5 - c#5 - d5 - f5 - a#4 - d5 - f5 - d5 - e5 - d5 - c#5 - a4 - d5 - a4 - d4 - - -'},
  catwalk:{bpm:120,lead:'square',back:'pump',beat:'k.hks.h.k.kks.hh',chords:'Am F C G Am F G Am',tune:'a4 - - c5 - - e5 - d5 - c5 - a4 - - - g4 - - c5 - - e5 - d5 - b4 - g4 - - - a4 - c5 - e5 - a5 - g5 - e5 - c5 - - - b4 - d5 - g5 - d5 - a4 - e5 - a5 - - -'},
  // Uncle is full and happy again
  party:{bpm:140,lead:'triangle',back:'oom',beat:'k.hks.hkk.hks.ss',chords:'C F G C Am F G C',tune:'c5 e5 g5 - e5 g5 c6 - a5 - f5 a5 g5 - - - b4 d5 g5 - d5 g5 b5 - c6 - g5 - e5 - - - a5 - a5 g5 e5 - c5 - f5 - f5 g5 a5 - c6 - b5 - g5 - d5 - g5 - c6 - g5 e5 c5 - - -'},
  // letters practice: only a quiet hand drum, so the letters stay clear
  ngaji:{bpm:92,beat:'d..t..d.t..t....'}
};
const semi=n=>['c','c#','d','d#','e','f','f#','g','g#','a','a#','b'].indexOf(n),pitch=(n,o)=>440*2**((semi(n)-9)/12+o-4);
for(const q of Object.values(SONGS)){if(q.tune)q.tune=q.tune.split(' ').map(x=>x==='-'?0:pitch(x.slice(0,-1),+x.slice(-1)));q.chords=(q.chords||'').split(' ').filter(Boolean).map(x=>{const m=/^([A-G]#?)(m|5)?$/.exec(x),b=pitch(m[1].toLowerCase(),2);return{b,n:[0,m[2]==='m'?3:m[2]==='5'?7:4,m[2]==='5'?12:7].map(i=>b*2**(i/12+1))}})}
const LOUD=1.4;let song=null;
function tone(c,out,f,s,d,type,v){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(out);o.start(s);o.stop(s+d+.02)}
function drum(c,out,k,s){
  const thump=(a,b,d,v)=>{const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(a,s);o.frequency.exponentialRampToValueAtTime(b,s+d*.6);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0008,s+d);o.connect(g).connect(out);o.start(s);o.stop(s+d)};
  if(k==='k')thump(140,48,.16,.17);else if(k==='s')puff(c,out,s,.12,.07,1900,'bandpass',.7);else if(k==='h')puff(c,out,s,.04,.025,7000,'highpass');else if(k==='w')tone(c,out,860,s,.07,'sine',.07);
  else if(k==='d'){thump(150,82,.34,.13);puff(c,out,s,.03,.03,500)}else if(k==='t'){thump(330,250,.1,.05);puff(c,out,s,.05,.045,1800)}
}
// One eighth-note step of a song
function step(c,out,q,i,s,e){
  const n=i%64,loop=Math.floor(i/64),h=n%8,f=q.tune&&q.tune[n],ch=q.chords[n>>3],b=q.beat[n%16];
  if(f&&loop%4!==3)tone(c,out,f*(loop%4===2&&q.lead!=='square'?2:1),s,q.short?.16:e*2.600,q.lead,q.lead==='square'?.028:.062);
  if(ch){
    if(q.back==='oom'){if(h===0||h===4)tone(c,out,h?ch.b*1.4983:ch.b,s,.24,'triangle',.1);else if(h===2||h===6)for(const a of ch.n)tone(c,out,a*(a<200?2:1),s,.12,'triangle',.022)}
    else if(q.back==='pump'){tone(c,out,ch.b,s,e*.9,'triangle',h%2?.06:.095);if(h===3||h===6)for(const a of ch.n)tone(c,out,a*2,s,.12,'triangle',.018)}
    else{tone(c,out,ch.n[[0,1,2,1][h%4]]*2,s,e*3,'sine',.026);if(!h)tone(c,out,ch.b,s,e*7,'triangle',.05)}
  }
  if(b&&b!=='.')drum(c,out,b,s);
}
const TUNE={run:'run',drive:'drive',track:'track',garage:'track',circuit:'track',ramen:'ramen',feed:'feed'};
// Called every frame, so the music rests by itself when the game is not on the screen
function music(){
  const name=mute?null:mode==='ngaji'?(quiz?'ngaji':null):mode==='feed'&&game&&game.act==='party'||mode==='result'&&replay===startUncle?'party':mode==='salon'?(game&&game.show!=null?'catwalk':'salon'):mode==='story'?(game&&TALE[game.at].song||'story'):TUNE[mode]||null;
  if(song&&song.name!==name){const o=song.out,t=ac.currentTime;o.gain.cancelScheduledValues(t);o.gain.setValueAtTime(o.gain.value,t);o.gain.linearRampToValueAtTime(0,t+.15);setTimeout(()=>o.disconnect(),400);song=null}
  if(!name||!ac||ac.state!=='running')return;
  if(!song){const out=ac.createGain();out.gain.value=LOUD;out.connect(ac.destination);song={name,out,i:0,at:ac.currentTime+.25}}
  const q=SONGS[name],e=30/q.bpm;if(song.at<ac.currentTime)song.at=ac.currentTime+.05;
  while(song.at<ac.currentTime+.25){step(ac,song.out,q,song.i++,song.at,e);song.at+=e}
}
// Softer for a moment while a letter is spoken
const hush=d=>{if(song){const g=song.out.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setTargetAtTime(LOUD*.2,t,.04);g.setTargetAtTime(LOUD,t+d,.2)}};

/* ---------- drawing ---------- */
const oval=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
const box=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const line=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};

// Draws one person 100 units tall, feet at (x,y). o.run = stride angle, o.cheer = arms up, o.blink, o.wow
function person(g,x,y,h,p,o={}){
  const s=h/100,a=o.run==null?0:Math.sin(o.run),sc=p.hair==='scarf',L=o.look,hc=sc&&L&&L.hj||p.hairC,wd=p.wide||1,bald=p.hair==='bald',fit=L&&L.fit;
  if(fit)p={...p,top:fit==='doctor'||fit==='astro'?'#f4f7fb':L.c};
  g.save();g.translate(x,y);g.scale(s,s);
  if(fit==='hero'){g.fillStyle=L.c==='#f0524a'?'#4a9be8':'#f0524a';g.beginPath();g.moveTo(-13*wd,-51);g.lineTo(13*wd,-51);g.quadraticCurveTo(24*wd,-26,31*wd,-9);g.quadraticCurveTo(0,-1,-31*wd,-9);g.quadraticCurveTo(-24*wd,-26,-13*wd,-51);g.fill()}
  if(L&&L.on&&L.on.pack)box(g,-21,-52,42,33,11,'#f0524a');
  if(fit==='astro')box(g,-20*wd,-52,40*wd,30,7,'#b9c4d6');
  const leg=(bx,k)=>{bx*=wd>1?1.25:1;const fx=bx+k*11,fy=-4-Math.max(0,k)*4;line(g,fit?({school:'#8a6240',robe:p.skin,doctor:'#7fb0d6',astro:'#e3e9f2',batik:'#3b4a75'})[fit]||L.c:p.dress&&!sc?p.skin:'#3b4a75',9,[bx,-26],[fx,fy-3]);oval(g,fx+3,fy,8,4.500,L&&L.boots?L.boots:fit==='robe'?'#ffb3c7':fit==='hero'?'#ffd23f':fit==='astro'?L.c:fit==='princess'?'#fffdf5':'#24324f')};
  leg(-7,a);leg(7,-a);
  // hair behind
  if(p.hair==='long'){box(g,-27,-78,54,42,18,hc)}
  if(p.hair==='pigtails'){oval(g,-29,-62,9,14,hc);oval(g,29,-62,9,14,hc);oval(g,-25,-74,4,4,'#ff6250');oval(g,25,-74,4,4,'#ff6250')}
  if(bald)for(const d of[-1,1]){oval(g,d*23,-75,6,6,hc);oval(g,d*24,-65,5,6,hc)}
  if(p.hair==='bun')oval(g,0,-99,11,10,hc);
  if(p.hair==='curly')for(let i=0;i<9;i++){const t=Math.PI*(.95+i*.1375);oval(g,Math.cos(t)*24,-72+Math.sin(t)*22,10,10,hc)}
  const arm=(d,k)=>{const up=o.cheer||(o.wave&&d>0),hx=d*(up?29:22)*(wd>1?1.3:1)+k*6,hy=up?-62+(o.wig||0):-28;line(g,p.top,8,[d*13*wd,-45],[(d*13*wd+hx)/2+d*3,(hy-45)/2+2],[hx,hy]);oval(g,hx,hy,4.800,4.800,fit==='astro'||fit==='hero'?(fit==='hero'?'#ffd23f':L.c):p.skin)};
  arm(-1,-a);const free=o.noArm;
  // body, lit from the left
  if(fit){g.save();g.scale(wd,1);outfit(g,p,L,sc);g.restore()}else{
  g.save();if(wd>1)g.scale(wd,1);g.beginPath();
  if(p.dress){g.moveTo(-12,-51);g.lineTo(12,-51);g.quadraticCurveTo(16,-30,22,-16);g.quadraticCurveTo(0,-9,-22,-16);g.quadraticCurveTo(-16,-30,-12,-51)}
  else if(g.roundRect)g.roundRect(-15,-52,30,32,9);else g.rect(-15,-52,30,32);
  g.fillStyle=p.top;g.fill();g.clip();g.fillStyle='#24324f22';g.fillRect(5,-60,30,60);
  g.fillStyle='#ffffff66';if(p.dress)for(const d of[-12,-3,7])oval(g,d,-23+Math.abs(d)/6,2.200,2.200,'#ffffffaa');else g.fillRect(-20,-38,40,5);
  g.restore()}
  if(!free)arm(1,a);
  if(sc){g.fillStyle=hc;g.beginPath();g.moveTo(-25,-70);g.quadraticCurveTo(-26,-46,-17,-41);g.quadraticCurveTo(0,-32,17,-41);g.quadraticCurveTo(26,-46,25,-70);g.fill()}
  // head
  if(!sc){oval(g,-24,-68,5,6,p.skin);oval(g,24,-68,5,6,p.skin)}
  oval(g,0,-71,25,24,sc?hc:p.skin);
  if(sc&&L&&L.pat)for(let i=0;i<17;i++){const t=Math.PI*(.86+i*.098),[a,b]=i<14?[Math.cos(t)*22,-71+Math.sin(t)*21.500]:[(i-15)*11,-39.500-Math.abs(i-15)*2.500];if(L.pat===1)oval(g,a,b,1.500,1.500,'#fffdf5');else{for(let j=0;j<5;j++)oval(g,a+Math.cos(j*TAU/5)*1.500,b+Math.sin(j*TAU/5)*1.500,1.200,1.200,'#fffdf5');oval(g,a,b,1,1,'#ffd23f')}}
  if(sc)oval(g,0,-69,19,19,p.skin);
  g.save();g.beginPath();g.ellipse(0,-71,25,24,0,0,TAU);g.clip();
  g.fillStyle='#24324f14';g.beginPath();g.rect(-30,-100,60,60);g.ellipse(-7,-74,27,27,0,0,TAU,true);g.fill('evenodd');
  if(p.beard&&!sc){g.fillStyle=hc;g.beginPath();g.moveTo(-26,-67);g.quadraticCurveTo(-20,-53,-9,-56);g.quadraticCurveTo(0,-66,9,-56);g.quadraticCurveTo(20,-53,26,-67);g.lineTo(26,-44);g.lineTo(-26,-44);g.fill()}
  if(bald){oval(g,-8,-86,7,3.600,'#ffffffa0');oval(g,2,-90,2.400,1.600,'#ffffffa0')}
  if(!sc&&!bald){g.fillStyle=hc;g.beginPath();
    if(p.hair==='short'||p.hair==='spiky'||p.hair==='curly'){g.moveTo(-27,-74);g.quadraticCurveTo(-18,-84,-4,-83);g.quadraticCurveTo(14,-82,27,-75)}
    else{g.moveTo(-27,-66);g.quadraticCurveTo(-20,-74,-10,-86);g.quadraticCurveTo(8,-76,27,-68)}
    g.lineTo(27,-100);g.lineTo(-27,-100);g.fill()}
  g.restore();
  if(p.hair==='spiky')poly(g,hc,[-25,-74],[-31,-86],[-21,-86],[-22,-98],[-10,-93],[-3,-103],[4,-94],[16,-99],[16,-89],[29,-89],[25,-74],[8,-84],[-8,-84]);
  // face
  if(o.mad)for(const d of[-1,1])line(g,'#3b2a24',3,[d*15,-77],[d*4.500,-73]);
  if(L&&L.under)g.drawImage(L.under,-32,-102,64,64);
  const ey=-67;
  for(const d of[-9,9]){
    if(o.blink)line(g,'#24324f',2.500,[d-4,ey],[d+4,ey]);
    else{oval(g,d,ey,3.600,o.wow?5.500:4.600,'#24324f');oval(g,d-1.200,ey-1.800,1.300,1.300,'#fff')}
    oval(g,d*1.650,-59.500,3.800,2.500,'#ff625055');
  }
  if(p.glasses){for(const d of[-9,9]){g.strokeStyle='#24324f';g.lineWidth=2;g.beginPath();g.arc(d,ey,7.500,0,TAU);g.stroke()}line(g,'#24324f',2,[-2,ey],[2,ey])}
  g.fillStyle='#8c2f39';g.beginPath();
  if(o.chew!=null){const c=Math.sin(o.chew);g.fill();for(const d of[-1,1])oval(g,d*13,-57,6+c*1.2,5+c,'#ff8f7a66');g.fillStyle='#8c2f39';g.beginPath();g.ellipse(c*1.2,-56,4.200,1.500+Math.abs(c),0,0,TAU)}
  else if(o.wow)g.ellipse(0,-56,4.200,5,0,0,TAU);else if(o.mad){g.moveTo(-8,-51);g.quadraticCurveTo(0,-63,8,-51);g.quadraticCurveTo(0,-55,-8,-51)}else{g.moveTo(-6,-59);g.quadraticCurveTo(0,-57.500,6,-59);g.quadraticCurveTo(4,-51,0,-51);g.quadraticCurveTo(-4,-51,-6,-59)}
  g.fill();if(L)finishLook(g,L,sc,wd);g.restore();
}
function fruit(g,x,y,r,k){
  g.save();g.translate(x,y);g.scale(r/10,r/10);
  if(k===0){oval(g,-3,1,7,8.500,'#ef3e36');oval(g,3,1,7,8.500,'#e0322b');line(g,'#6b4226',2,[0,-6],[1,-11]);oval(g,5,-10,4,2,'#4caf3f');oval(g,-5,-2,1.800,2.600,'#ffffffaa')}
  else if(k===1){oval(g,0,0,9.500,9.500,'#ff9a1f');oval(g,3,3,6,6,'#f3850d');oval(g,2,-9.500,4,2,'#4caf3f');oval(g,-4,-4,2,2,'#ffffffaa')}
  else{g.fillStyle='#ff4767';g.beginPath();g.moveTo(-9,-4);g.quadraticCurveTo(-7,9,0,11);g.quadraticCurveTo(7,9,9,-4);g.quadraticCurveTo(0,-11,-9,-4);g.fill();for(const[a,b]of[[-4,-1],[3,-1],[0,4]])oval(g,a,b,1,1.500,'#ffe08a');poly(g,'#4caf3f',[-8,-6],[-3,-8],[0,-12],[3,-8],[8,-6],[0,-3])}
  g.restore();
}
function star(g,x,y,r,c){const p=[];for(let i=0;i<10;i++){const t=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;p.push([x+Math.cos(t)*q,y+Math.sin(t)*q])}poly(g,c,...p)}
const THEMES=[
  {sky:['#4fc0ee','#d3f3fb'],sun:'#ffe27a',far:'#9bdcc0',mid:'#74cc7d',ground:'#4fae4e',path:'#f2d39b',tree:'#2f9150'},
  {sky:['#ff9a76','#ffe2a8'],sun:'#fff3c4',far:'#e9a28f',mid:'#7fb36a',ground:'#5c9a4c',path:'#eac28a',tree:'#4a7f45'},
  {sky:['#7cc4ea','#eef9ff'],sun:'#fff6cf',far:'#c4e2f0',mid:'#e2f1f8',ground:'#ffffff',path:'#cfe3ee',tree:'#3d8a78'}];
function tree(g,x,y,s,c){box(g,x-4*s,y-34*s,8*s,36*s,3,'#8a5a3a');oval(g,x,y-56*s,24*s,30*s,c);oval(g,x-7*s,y-64*s,11*s,14*s,'#ffffff22')}
function house(g,x,y){
  box(g,x-70,y-100,140,100,4,'#fff4dc');g.fillStyle='#24324f14';g.fillRect(x+30,y-100,40,100);
  box(g,x+32,y-168,18,40,2,'#b5533f');poly(g,'#ff6250',[x-88,y-94],[x-46,y-156],[x+46,y-156],[x+88,y-94]);poly(g,'#e14b3b',[x+46,y-156],[x+88,y-94],[x+30,y-94]);
  box(g,x-16,y-62,34,62,[17,17,0,0],'#2f6fde');oval(g,x+11,y-28,3,3,'#ffd23f');
  for(const d of[-48,46]){box(g,x+d-14,y-68,28,28,5,'#ffffff');box(g,x+d-11,y-65,22,22,3,'#ffe79a');line(g,'#fff',3,[x+d,y-65],[x+d,y-43]);line(g,'#fff',3,[x+d-11,y-54],[x+d+11,y-54])}
}
// The red family car, a small round hatchback, seen from the side: 150 wide, wheels on y. who = family numbers inside, front seat first
const darker=c=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*.76).toString(16).padStart(2,'0')).join('');
function sticker(g,k,y){
  if(k==='flames'){poly(g,'#ffb21e',[80,y+14],[80,y-12],[40,y-9],[50,y-3],[8,y-6],[26,y+2],[-22,y+3],[12,y+9],[-6,y+14]);poly(g,'#fff1a8',[80,y+14],[80,y-4],[46,y-1],[52,y+4],[22,y+6],[36,y+14])}
  if(k==='stripes'){g.fillStyle='#fffdf5';g.fillRect(-90,y-6,180,6);g.fillRect(-90,y+3,180,3)}
  if(k==='star'){star(g,0,y+2,13,'#fffdf5');star(g,0,y+2,9,'#ffd23f')}
  if(k==='bolt')poly(g,'#ffe14a',[8,y-13],[-14,y+4],[-2,y+4],[-8,y+16],[16,y-2],[3,y-2])
}
function wheel(g,w,y,q,roll,arch){oval(g,w,y-1,q*1.23,q*1.2,arch);oval(g,w,y,q,q,'#24324f');oval(g,w,y,q*.66,q*.66,'#dfe5ee');for(let i=0;i<5;i++){const t=roll+i*TAU/5;line(g,'#7b8598',2.4,[w,y],[w+Math.cos(t)*q*.56,y+Math.sin(t)*q*.56])}oval(g,w,y,2.5,2.5,'#fff')}
// Toy cars: hatch is the family car, racer is low and fast, truck has giant wheels
function toy(g,x,y,s,t,roll=0){
  if(t.kind==='hatch')return car(g,x,y,s,[],roll,t);
  const c=t.c,d=darker(c),R=t.kind==='racer';g.save();g.translate(x,y);g.scale(s,s);
  if(R){box(g,-66,-58,5,18,1,'#24324f');box(g,-80,-64,30,7,3,d)}
  g.beginPath();
  if(R){g.moveTo(-72,-10);g.quadraticCurveTo(-80,-26,-74,-42);g.lineTo(-44,-47);g.quadraticCurveTo(-24,-70,2,-68);g.quadraticCurveTo(22,-65,36,-42);g.quadraticCurveTo(68,-36,79,-16);g.quadraticCurveTo(79,-10,70,-10)}
  else{g.moveTo(-72,-28);g.lineTo(-76,-60);g.lineTo(-20,-60);g.lineTo(-14,-86);g.quadraticCurveTo(-12,-92,-4,-92);g.lineTo(20,-92);g.quadraticCurveTo(28,-91,32,-84);g.lineTo(44,-62);g.lineTo(70,-57);g.quadraticCurveTo(77,-54,77,-44);g.lineTo(76,-28)}
  g.closePath();g.fillStyle=c;g.fill();g.save();g.clip();g.fillStyle=d;g.fillRect(-90,R?-18:-36,180,12);sticker(g,t.st,R?-31:-48);line(g,'#ffffff66',3,[-74,R?-41:-58],[R?34:-20,R?-41:-58]);g.restore();
  if(R)poly(g,'#bfe9fa',[-30,-47],[-16,-61],[2,-62],[14,-57],[25,-44]);else poly(g,'#bfe9fa',[-9,-63],[-6,-85],[19,-85],[33,-63]);
  if(R)oval(g,66,-26,7,4,'#fff1a8');else{oval(g,72,-48,5,6,'#fff1a8');box(g,60,-36,20,7,3,'#dfe5ee')}
  for(const w of[-46,46])wheel(g,w,R?-14:-22,R?15:23,roll,d);
  g.restore();
}
function car(g,x,y,s,who=[],roll=0,t=null){
  const red=t?t.c:'#e3262b',dark=darker(red);
  g.save();g.translate(x,y);g.scale(s,s);
  oval(g,0,0,78,9,'#24324f2e');
  // one rounded shell: upright tail, arched roof, short sloping nose
  g.beginPath();g.moveTo(-70,-12);g.quadraticCurveTo(-77,-14,-76,-30);g.quadraticCurveTo(-76,-48,-70,-56);g.lineTo(-61,-82);
  g.quadraticCurveTo(-58,-90,-46,-92);g.quadraticCurveTo(-12,-99,16,-90);g.quadraticCurveTo(32,-84,50,-57);
  g.quadraticCurveTo(70,-53,75,-38);g.quadraticCurveTo(79,-26,77,-17);g.quadraticCurveTo(76,-12,70,-12);g.closePath();
  g.fillStyle=red;g.fill();
  g.save();g.clip();box(g,-80,-22,160,14,0,dark);g.fillStyle='#ffffff38';g.beginPath();g.moveTo(-62,-88);g.quadraticCurveTo(-14,-101,18,-90);g.lineTo(16,-87);g.quadraticCurveTo(-14,-96,-60,-84);g.fill();
  if(t)sticker(g,t.st,-34);line(g,'#ffffff66',3,[-72,-50],[46,-50],[66,-46]);g.restore();
  poly(g,dark,[-67,-86],[-54,-92],[-50,-89],[-61,-83]);
  // side glass with the family behind it
  g.save();g.beginPath();g.moveTo(-63,-54);g.quadraticCurveTo(-60,-72,-54,-81);g.quadraticCurveTo(-52,-84,-46,-85);g.quadraticCurveTo(-12,-91,13,-84);g.quadraticCurveTo(25,-80,42,-54);g.closePath();
  g.fillStyle='#bfe9fa';g.fill();g.clip();who.forEach((n,i)=>person(g,22-i*23,-30,46,F[n.n??n],{look:n.look}));
  poly(g,'#ffffff40',[-30,-95],[-18,-95],[-36,-50],[-48,-50]);g.restore();
  box(g,-14,-89,3,38,0,'#24324f');
  // doors, handles, mirror
  g.strokeStyle=dark;g.lineWidth=1.8;g.beginPath();g.moveTo(-10,-52);g.lineTo(-10,-23);g.moveTo(41,-52);g.quadraticCurveTo(40,-34,27,-23);g.moveTo(-60,-52);g.quadraticCurveTo(-58,-42,-48,-36);g.stroke();
  box(g,-4,-45,12,3.5,2,'#ffd9d6');box(g,-50,-45,12,3.5,2,'#ffd9d6');oval(g,38,-55,6,4.5,dark);
  // big round headlight, tall tail light, grille, fog light
  g.save();g.translate(65,-41);g.rotate(.75);oval(g,0,0,10,6.5,'#dfe5ee');oval(g,1,0,7.5,4.8,'#fff8d6');oval(g,2,0,3,3,'#ffd23f');g.restore();
  g.save();g.translate(-73,-45);g.rotate(.12);box(g,-3,-9,7,18,3.5,'#8d1018');box(g,-2,-3,5,6,2,'#ffb347');g.restore();
  box(g,69,-25,9,7,3,'#24324f');oval(g,66,-17,3,2.5,'#fff1a8');
  for(const w of[-45,44])wheel(g,w,-13,15,roll,dark);
  g.restore();
}
function hills(g,c,base,amp,len,off){g.fillStyle=c;g.beginPath();g.moveTo(0,VH);for(let x=0;x<=VW+12;x+=12){const t=(x+off)/len;g.lineTo(x,base-amp*(.6+.4*Math.sin(t)+.25*Math.sin(t*2.300+1)))}g.lineTo(VW+12,VH);g.fill()}
function scene(g,T,off,gy){
  const s=g.createLinearGradient(0,0,0,gy);s.addColorStop(0,T.sky[0]);s.addColorStop(1,T.sky[1]);g.fillStyle=s;g.fillRect(0,0,VW,VH);
  oval(g,VW*.8,gy*.3,58,58,'#ffffff30');oval(g,VW*.8,gy*.3,40,40,T.sun);
  for(let i=0;i<4;i++){const w=VW+200,x=((i*190-off*.08-time*(calm?0:5))%w+w)%w-100,y=gy*(.24+.13*(i%3));oval(g,x,y,34,13,'#ffffffd0');oval(g,x-12,y-10,17,14,'#ffffffd0');oval(g,x+11,y-7,14,11,'#ffffffd0')}
  hills(g,T.far,gy-50,70,150,off*.15);hills(g,T.mid,gy-14,52,110,off*.35);
  const w=Math.ceil(VW/170)*170+170;for(let i=0;i<w/170;i++){const x=((i*170+60-off*.6)%w+w)%w-60;tree(g,x,gy+2,.8+.25*(i%2),T.tree)}
  g.fillStyle=T.ground;g.fillRect(0,gy-4,VW,VH);
}

/* ---------- stage ---------- */
const cv=$('stage'),G=cv.getContext('2d');let VW=360,VH=640,K=1,time=0,mode='home',game=null,bits=[];
function size(){
  const w=cv.clientWidth||360,h=cv.clientHeight||640,d=Math.min(devicePixelRatio||1,2);
  K=w>h?h/430:Math.min(h/640,w/360);VW=w/K;VH=h/K;cv.width=w*d;cv.height=h*d;G.setTransform(K*d,0,0,K*d,0,0);
  if(mode==='salon'&&game)vanity();if(mode==='story'&&game)drawPicks();if(mode==='ramen')layFood();if(mode==='feed')layTray();if(mode==='home')pics();
}
function small(c,draw){const w=c.clientWidth||64,h=c.clientHeight||64,d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);draw(g,w,h)}
const face=(c,i)=>small(c,(g,w,h)=>{const s=w/72;person(g,w/2,h/2+75*s,100*s,F[i])});
function pics(){
  document.querySelectorAll('[data-pic]').forEach(c=>small(c,(g,w)=>{g.scale(w/64,w/64);const k=c.dataset.pic;
    if(k==='run'){person(g,30,60,58,F[3],{run:1.2,cheer:1});fruit(g,55,14,7,0)}
    if(k==='drive')car(g,32,50,.41,[3,0,2,1]);
    if(k==='salon')person(g,32,103,86,F[2],{look:{fit:'princess',c:'#ff7eb6',on:{crown:1},face:{hearts:1}}});
    if(k==='ramen')bowl(g,32,58,.44,[0,2,3,5,6,7]);
    if(k==='toy'){toy(g,32,46,.4,{kind:'racer',c:'#ff8a2b',st:'flames'});g.save();line(g,'#ff8a2b',5,[2,50],[62,50]);line(g,'#ffc48a',1.5,[2,49],[62,49]);g.restore()}
    if(k==='uncle')uncle(g,34,63,60,{green:1,walk:1});
    if(k==='ngaji'){g.fillStyle='#24324f';g.font='40px "Noto Naskh Arabic","Geeza Pro","Al Nile","Traditional Arabic",serif';g.textAlign='center';g.textBaseline='middle';g.fillText('\u0628\u064e',32,30)}
    if(k==='story'){oval(g,50,14,9,9,'#ffd23f');moto(g,31,58,.4)}}));
}
const confetti=(x,y,n)=>{for(let i=0;i<n;i++)bits.push({x,y,vx:rnd(-190,190),vy:rnd(-420,-120),t:rnd(.8,1.600),c:['#ff6250','#ffd23f','#2f6fde','#ffffff'][i%4]})};
const say=(g,t,x,y)=>{g.font='800 17px ui-rounded,"SF Pro Rounded","Baloo 2","Nunito",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width+24,cx=Math.max(w/2+6,Math.min(VW-w/2-6,x));box(g,cx-w/2,y-17,w,34,14,'#fffdf5');poly(g,'#fffdf5',[x-6,y+14],[x+6,y+14],[x,y+25]);g.fillStyle='#24324f';g.fillText(t,cx,y+2)};
const shade=(x,y,w)=>oval(G,x,y,w,w*.2,'#24324f2e');

/* ---------- screens ---------- */
function show(m){
  mode=m;for(const s of['home','pick','salon','story','ramen','feed','garage','circuit','ngaji','result','edit'])$(s).hidden=s!==m;
  $('back').hidden=m==='home';$('hud').hidden=!['run','drive','story','ramen','track','feed'].includes(m);
  $('bar').hidden=m==='edit';if(m==='home'){game=null;pics()}
}
const hud=(t,i)=>{$('hud').replaceChildren(t);if(i!=null){const c=document.createElement('canvas');$('hud').prepend(c);face(c,i)}};
const starHud=n=>{hud(String(n));const c=document.createElement('canvas');$('hud').prepend(c);small(c,(g,w,h)=>star(g,w/2,h/2+1,17,'#ffb400'))};
const fruitHud=n=>{hud(String(n));const c=document.createElement('canvas');$('hud').prepend(c);small(c,(g,w,h)=>fruit(g,w/2,h/2+2,15,0))};
function people(el,cb,on){el.replaceChildren(...F.map((p,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span');s.textContent=p.name;b.append(c,s);if(on!=null)b.setAttribute('aria-pressed',on===i);b.onclick=()=>cb(i);return b}));el.querySelectorAll('canvas').forEach(face)}
let replay=null;
function finish(stars,msg,sub,next){
  $('stars').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<stars?'on':''}"><path d="m12 2 3 6.600 7 .8-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.8z"/></svg>`).join('');
  $('stars').setAttribute('aria-label',stars+' of 3 stars');$('msg').textContent=msg;$('sub').textContent=sub;replay=next;$('again').textContent=next===startStory?'Play again':'Next one';game=null;show('result');sfx.win();confetti(VW/2,VH*.3,calm?0:70);
}

/* ---------- 1. run home ---------- */
const GAP=37;let lead=0,runLevel=0;
function startRun(){
  const sp=Math.min(300,175+runLevel*22),len=sp*42,obs=[],fr=[];let x=520;
  while(x<len-350){
    obs.push({x,k:Math.floor(rnd(0,3))});
    for(const[d,y]of[[-42,82],[0,112],[42,82]])fr.push({x:x+d,y,k:obs.length%3});
    const gap=sp*rnd(1.900,2.600);
    if(Math.random()<.6)for(let j=-1;j<2;j++)fr.push({x:x+gap/2+j*34,y:26,k:(obs.length+1)%3});
    x+=gap;
  }
  const order=[lead,...[0,1,2,3].filter(i=>i!==lead)];
  game={sp,len,obs,fr,total:fr.length,d:0,y:0,v:0,jumps:0,hurt:0,got:0,order,trail:[],end:0,T:THEMES[runLevel%3]};
  show('run');fruitHud(0);
}
function jump(){const r=game;if(!r||r.end)return;if(r.jumps<2){r.v=r.jumps?520:610;r.jumps++;sfx.jump()}}
function run(dt){
  const r=game,gy=VH*.76,lx=Math.max(136,VW*.3);
  if(!r.end){
    r.hurt=Math.max(0,r.hurt-dt);r.d+=r.sp*(r.hurt>.9?.45:1)*dt;
    r.v-=1650*dt;r.y+=r.v*dt;if(r.y<=0){r.y=0;r.v=0;r.jumps=0}
    for(const f of r.fr)if(!f.hit&&Math.abs(f.x-r.d)<30&&Math.abs(f.y-r.y-38)<48){f.hit=1;r.got++;sfx.get();fruitHud(r.got)}
    for(const o of r.obs)if(!o.hit&&!r.hurt&&Math.abs(o.x-r.d)<24&&r.y<20){o.hit=1;r.hurt=1.500;r.got=Math.max(0,r.got-2);sfx.bump();fruitHud(r.got)}
    r.trail.push([r.d,r.y]);while(r.trail.length>2&&r.trail[1][0]<r.d-GAP*3-10)r.trail.shift();
    if(r.d>=r.len){r.end=.01;r.y=0;sfx.win();confetti(lx+60,gy-120,calm?0:50)}
  }else{r.end+=dt;if(r.end>2.200){const q=r.got/r.total,lv=runLevel++;return finish(q>.7?3:q>.35?2:1,'Home together!',`${r.got} fruits for the picnic. Next run is ${THEMES[runLevel%3]===THEMES[2]?'in the snow':THEMES[runLevel%3]===THEMES[1]?'at sunset':'in the sun'}.`,startRun)}}
  scene(G,r.T,r.d,gy);
  G.fillStyle=r.T.path;G.fillRect(0,gy+2,VW,44);G.fillStyle='#24324f18';G.fillRect(0,gy+40,VW,6);
  for(let i=0;i<VW/60+2;i++){const x=i*60-(r.d%60);oval(G,x,gy+14+(i%2)*14,5,2.500,'#24324f1c')}
  for(let i=0;i<VW/90+2;i++){const n=i+Math.floor(r.d/90),x=i*90-(r.d%90);const y=gy+74+(n%3)*22;line(G,r.T.tree,2,[x,y],[x,y+12]);oval(G,x,y,5,5,['#fffdf5','#ffd23f','#ff9d8f'][n%3]);oval(G,x,y,2,2,'#e88a00')}
  const hx=r.len-r.d+lx+130;if(hx<VW+100)house(G,hx,gy+4);
  for(const o of r.obs){const x=o.x-r.d+lx;if(x<-50||x>VW+50)continue;
    if(o.k===0){oval(G,x,gy+12,22,5,'#24324f2e');oval(G,x,gy-2,20,16,'#8d97a8');oval(G,x-6,gy-8,9,6,'#b3bccb')}
    else if(o.k===1){box(G,x-20,gy-14,40,24,11,'#9a6440');oval(G,x-17,gy-2,7,12,'#e0b27f');oval(G,x-17,gy-2,3.500,6,'#c08a57')}
    else{poly(G,'#ff8a2b',[x-14,gy+8],[x-3,gy-26],[x+3,gy-26],[x+14,gy+8]);poly(G,'#fff',[x-9.500,gy-6],[x-6,gy-16],[x+6,gy-16],[x+9.500,gy-6]);box(G,x-19,gy+6,38,6,3,'#e06f13')}}
  for(const f of r.fr){const x=f.x-r.d+lx;if(!f.hit&&x>-20&&x<VW+20)fruit(G,x,gy-f.y+(calm?0:Math.sin(time*4+f.x)*3),12,f.k)}
  for(let i=3;i>=0;i--){const p=F[r.order[i]];let y=0;const want=r.d-i*GAP;for(let j=r.trail.length-1;j>=0;j--)if(r.trail[j][0]<=want){y=r.trail[j][1];break}
    const x=lx-i*GAP,hop=r.end&&!calm?Math.abs(Math.sin(time*7+i))*16:0;shade(x,gy+10,17-y*.05);
    if(!i&&r.hurt&&Math.floor(time*10)%2)continue;
    person(G,x,gy+10-y-hop,p.tall*.78,p,{run:r.end?null:y>2?1:time*11+i,cheer:r.end||y>2,wow:!i&&r.hurt>.7})}
  const bw=VW-150;box(G,75,VH-30,bw,10,5,'#ffffff90');box(G,75,VH-30,Math.max(10,bw*Math.min(1,r.d/r.len)),10,5,'#ff6250');star(G,75+bw+16,VH-26,11,'#ffd23f');
}

/* ---------- red car ---------- */
const LANE=62;let driver=3,driveLevel=0;
function startDrive(){
  const sp=Math.min(270,165+driveLevel*18),len=sp*40,items=[],wait=[0,1,2,3].filter(i=>i!==driver);
  const stops=wait.map((p,i)=>({t:'rider',p,x:len*(.2+i*.25),l:Math.floor(rnd(0,3))}));
  for(let x=430;x<len-300;x+=sp*1.35){
    if(stops.some(q=>Math.abs(q.x-x)<190))continue;
    const[a,b,c]=shuffle([0,1,2]);for(let j=-1;j<2;j++)items.push({t:'star',x:x+j*40,l:a});
    items.push({t:Math.random()<.6?'cone':'puddle',x:x+rnd(-20,50),l:b});if(Math.random()<.35)items.push({t:'puddle',x:x+rnd(-30,30),l:c});
  }
  game={sp,len,items:[...items,...stops],total:items.filter(i=>i.t==='star').length,d:0,y:1,to:1,got:0,slow:0,stop:0,thanks:-1,inside:[driver],end:0,T:THEMES[driveLevel%3]};
  show('drive');starHud(0);sfx.honk();
}
const roadTop=()=>VH*(VW>VH?.46:.52);
function steer(y){if(game&&!game.end)game.to=Math.max(0,Math.min(2,Math.floor((y-roadTop())/LANE)))}
function drive(dt){
  const r=game,top=roadTop(),cx=Math.max(92,VW*.26);
  r.slow=Math.max(0,r.slow-dt);r.stop=Math.max(0,r.stop-dt);
  if(!r.end){
    r.d+=(r.stop?0:r.sp*(r.slow?.4:1))*dt;r.y+=Math.max(-dt*5,Math.min(dt*5,r.to-r.y));
    for(const o of r.items){
      if(o.hit||Math.abs(o.x-r.d)>66||Math.abs(o.l-r.y)>.5)continue;
      o.hit=time;
      if(o.t==='star'){r.got++;sfx.get();starHud(r.got)}
      else if(o.t==='cone'){r.slow=.8;sfx.bump()}
      else if(o.t==='puddle')sfx.splash();
      else{r.inside.push(o.p);r.stop=1;r.thanks=o.p;sfx.hello(o.p);confetti(cx,top+LANE*r.y-40,calm?0:16)}
    }
    // someone was missed: they wait again further on, in the lane the car is in
    for(const o of r.items)if(o.t==='rider'&&!o.hit&&o.x<r.d-150){o.x=r.d+VW+260;o.l=r.to;r.len=Math.max(r.len,o.x+420)}
    if(r.d>=r.len){r.end=.01;sfx.honk();confetti(cx+60,top-60,calm?0:50)}
  }else{r.end+=dt;if(r.end>2.4){const q=r.got/r.total;driveLevel++;return finish(q>.65?3:q>.3?2:1,'Everyone is home!',`The red car collected ${r.got} stars.`,startDrive)}}
  scene(G,r.T,r.d,top-8);
  const hx=r.len-r.d+cx+110;if(hx<VW+100)house(G,hx,top-4);
  G.fillStyle='#fffdf5';G.fillRect(0,top-6,VW,LANE*3+12);G.fillStyle='#5b6478';G.fillRect(0,top,VW,LANE*3);
  for(let l=1;l<3;l++)for(let i=0;i<VW/70+2;i++)box(G,i*70-r.d%70,top+LANE*l-2,36,4,2,'#fffdf5');
  const put=l=>{for(const o of r.items){
    const x=o.x-r.d+cx,y=top+LANE*(o.l+.5)+18;if(o.l!==l||x<-90||x>VW+60)continue;
    if(o.t==='puddle'){oval(G,x,y-8,30,10,'#7ec8f0');oval(G,x-7,y-11,11,3,'#ffffff90');const k=o.hit?time-o.hit:1;if(k<.5&&!calm)for(let i=-3;i<4;i++)oval(G,x+i*13*(1+k*2),y-10-Math.sin(k*TAU)*(44-Math.abs(i)*8),5,6,'#bfe9fa')}
    else if(o.t==='star'){if(!o.hit)star(G,x,y-18+(calm?0:Math.sin(time*4+o.x)*3),15,'#ffd23f')}
    else if(o.t==='cone'){const k=o.hit?time-o.hit:0;if(k>.8)continue;G.save();G.translate(x+k*170,y-12-Math.sin(k/.8*Math.PI)*70);G.rotate(k*9);poly(G,'#ff8a2b',[-12,10],[-3,-22],[3,-22],[12,10]);poly(G,'#fff',[-8.5,-2],[-5.5,-12],[5.5,-12],[8.5,-2]);box(G,-17,8,34,6,3,'#e06f13');G.restore()}
    else if(!o.hit){shade(x,y,18);person(G,x,y,F[o.p].tall*.82,F[o.p],{wave:1,wig:calm?0:Math.sin(time*9)*4});say(G,F[o.p].name,x,y-F[o.p].tall*.82-28)}
  }};
  const at=Math.round(r.y),cy=top+LANE*(r.y+.5)+20;
  for(let l=0;l<3;l++){put(l);if(l===at){const shake=calm||r.stop||r.end?0:Math.sin(time*24)*.8;car(G,cx,cy+shake,.92,r.inside,r.d/14);if(r.stop&&r.thanks>=0)say(G,'Thank you!',cx,cy-112)}}
  const bw=VW-150,by=VH-(VW>VH?22:32);box(G,75,by,bw,10,5,'#ffffff90');box(G,75,by,Math.max(10,bw*Math.min(1,r.d/r.len)),10,5,'#e3262b');star(G,75+bw+16,by+4,11,'#ffd23f');
}

/* ---------- 2. dress up salon ---------- */
const DYE=['#ff7eb6','#a685e8','#4a9be8','#45bd7c','#ffc93c','#f0524a'],MAKE=['#e8324f','#ff5fa2','#ff8a5c','#9a5fe0','#3f9be8','#2fb58a'];
const UNCLE={name:'Uncle',tall:104,hair:'bald',hairC:'#3b332f',skin:'#e0a878',top:'#5b9be0',glasses:false,beard:false,dress:false,wide:1.450};
const FITS=[['princess','Princess'],['batik','Batik'],['hero','Superhero'],['doctor','Doctor'],['astro','Astronaut'],['race','Racer']];
const TOOLS=[['lips','Lipstick'],['blush','Blush'],['eyes','Eye colour'],['wipe','Clean']],FACES=[['butterfly','Butterfly'],['hearts','Hearts'],['stars','Stars'],['cat','Cat']];
const EXTRA=[['crown','Crown'],['bow','Bow'],['flower','Flower'],['shades','Glasses'],['beads','Necklace'],['bag','Bag']];
// Clothes in the same units as person(); everyone in a hijab gets a long skirt
function outfit(g,p,L,sc){
  const c=L.c,k=L.fit,cloth=(f,col)=>{g.beginPath();f();g.closePath();g.fillStyle=col;g.fill()},dim=()=>{g.fillStyle='#24324f1c';g.fillRect(6,-60,50,62)};
  const gown=(w,b)=>()=>{g.moveTo(-12,-52);g.lineTo(12,-52);g.quadraticCurveTo(13,-42,10,-36);g.quadraticCurveTo(w*.75,-24,w,b);g.quadraticCurveTo(0,b+6,-w,b);g.quadraticCurveTo(-w*.75,-24,-10,-36);g.quadraticCurveTo(-13,-42,-12,-52)};
  const shirt=(w,b)=>()=>{g.moveTo(-14,-52);g.lineTo(14,-52);g.quadraticCurveTo(17,-40,w,b);g.lineTo(-w,b);g.quadraticCurveTo(-17,-40,-14,-52)};
  const long=col=>{if(sc){cloth(()=>{g.moveTo(-13,-36);g.lineTo(13,-36);g.lineTo(22,-5);g.quadraticCurveTo(0,0,-22,-5)},col);g.fillStyle='#24324f1c';g.beginPath();g.moveTo(5,-36);g.lineTo(13,-36);g.lineTo(22,-5);g.lineTo(8,-3);g.fill()}};
  g.save();
  if(k==='princess'){
    cloth(gown(31,-5),c);g.clip();
    g.fillStyle='#ffffff55';g.beginPath();g.moveTo(-32,-16);for(let i=0;i<6;i++)g.quadraticCurveTo(-27+i*10.700,-9,-21.300+i*10.700,-16);g.lineTo(34,4);g.lineTo(-34,4);g.fill();
    g.fillStyle='#ffffff40';g.beginPath();g.moveTo(-3,-36);g.lineTo(3,-36);g.lineTo(11,2);g.lineTo(-11,2);g.fill();
    for(const[a,b]of[[-17,-19],[0,-24],[16,-20],[-7,-13],[8,-12]])star(g,a,b,2.300,'#fff7c2');dim();g.restore();
    line(g,'#ffd23f',2.600,[-10,-36],[0,-34.500],[10,-36]);for(const d of[-1,1]){oval(g,d*14,-48,6.500,5.500,c);oval(g,d*14-1.500,-49.500,3,2.200,'#ffffff66')}
    heart(g,0,-44,2.800,'#fffdf5');return;
  }
  if(k==='batik'){
    const lady=p.dress||sc;cloth(lady?gown(23,-6):shirt(17,-18),c);g.clip();
    for(let y=-50;y<0;y+=9)for(let x=-27;x<30;x+=9){const a=x+((y+50)/9%2)*4.500;for(let j=0;j<4;j++){const t=j*Math.PI/2+Math.PI/4;g.save();g.translate(a+Math.cos(t)*2,y+Math.sin(t)*2);g.rotate(t);oval(g,0,0,1.900,1.050,'#fff1cf');g.restore()}oval(g,a,y,.7,.7,'#7a4524');oval(g,a+4.500,y,.7,.7,'#7a4524')}
    dim();g.restore();
    if(lady)line(g,'#ffd23f',3,[-10,-36],[0,-34.500],[10,-36]);else{line(g,'#7a4524',1.200,[0,-50],[0,-19]);for(const b of[-44,-36,-28])oval(g,0,b,1.100,1.100,'#fff1cf');poly(g,'#fff1cf',[-7,-52],[0,-46],[7,-52])}
    return;
  }
  if(k==='hero'){
    long(c);cloth(shirt(14,-19),c);g.save();g.clip();dim();g.restore();box(g,-14.500,-27,29,4.500,1.500,'#ffd23f');box(g,-3.500,-28,7,6.500,2,'#fffdf5');
    oval(g,0,-39,7.500,7,'#ffd23f');star(g,0,-38.500,5.500,c==='#ffc93c'?'#f0524a':c);
  }else if(k==='doctor'){
    long('#7fb0d6');cloth(shirt(18,-11),'#f4f7fb');g.save();g.clip();poly(g,c,[-6,-53],[6,-53],[0,-36]);dim();g.restore();line(g,'#c3cedd',1.200,[0,-36],[0,-12]);for(const b of[-30,-23])oval(g,3,b,1.100,1.100,'#8d97a8');
    line(g,'#24324f',1.800,[-7,-51],[-8,-42],[-4,-35]);line(g,'#24324f',1.800,[7,-51],[8,-43],[7,-38]);oval(g,-4,-33.500,2.600,2.600,'#aab4c4');box(g,5,-34,8,7,1.500,'#e3e9f2');heart(g,9,-31,2.200,'#f0524a');
  }else if(k==='astro'){
    long('#e3e9f2');cloth(shirt(17,-17),'#f4f7fb');g.save();g.clip();dim();g.restore();line(g,c,2.500,[-14,-22],[14,-22]);box(g,-9,-42,18,13,3,'#c9d3e2');oval(g,-5,-38,1.800,1.800,'#f0524a');oval(g,0,-38,1.800,1.800,'#ffd23f');oval(g,5,-38,1.800,1.800,'#45bd7c');box(g,-6,-34,12,2.600,1,c);
    box(g,-14,-54,28,5,2.500,c);
  }else if(k==='school'){
    if(p.dress||sc)cloth(()=>{g.moveTo(-13,-34);g.lineTo(13,-34);g.lineTo(19,-9);g.quadraticCurveTo(0,-5,-19,-9)},'#8a6240');
    cloth(shirt(15,-25),c);g.save();g.clip();for(const d of[-1,1])poly(g,'#a87c50',[d*5,-53],[d*17,-53],[d*18,-24],[d*7,-24]);dim();g.restore();leaf(g,-10,-39,3);
  }else if(k==='robe'){
    cloth(gown(17,-10),c);g.save();g.clip();dim();g.restore();line(g,'#ff8fb8',3,[-10,-34],[11,-34]);line(g,'#ff8fb8',2.400,[2,-33],[5,-23]);line(g,'#ffc9dd',2,[-6,-51],[1,-36],[7,-51]);
  }else{
    long(c);cloth(shirt(15,-19),c);g.save();g.clip();g.fillStyle='#fffdf5';g.fillRect(-20,-45,40,9);for(let i=0;i<10;i++)for(let j=0;j<2;j++)if((i+j)%2){g.fillStyle='#24324f';g.fillRect(-18+i*3.600,-30+j*3.600,3.600,3.600)}dim();g.restore();
    line(g,'#24324f',1.200,[0,-52],[0,-46]);g.fillStyle='#24324f';g.font='800 8px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('1',0,-40.200);
  }
  g.restore();
}
function crown(g){poly(g,'#ffc71f',[-15,0],[-18,-15],[-8,-8],[0,-19],[8,-8],[18,-15],[15,0]);box(g,-15,-3,30,5,2,'#f0a800');for(const[a,b,c]of[[-18,-16,'#ff7eb6'],[0,-20,'#4a9be8'],[18,-16,'#ff7eb6']])oval(g,a,b,2.300,2.300,c);oval(g,0,-.5,2,1.700,'#f0524a');oval(g,-8,-.5,1.500,1.500,'#4a9be8');oval(g,8,-.5,1.500,1.500,'#4a9be8')}
function bowTie(g){for(const d of[-1,1]){g.fillStyle='#ff5fa2';g.beginPath();g.moveTo(0,0);g.bezierCurveTo(d*6,-12,d*17,-11,d*15,0);g.bezierCurveTo(d*17,10,d*6,10,0,0);g.fill();line(g,'#d93f82',1.300,[d*3,-1],[d*10,-3])}oval(g,0,0,3.800,4.200,'#ff8fc0')}
function bloom(g){for(let i=0;i<6;i++){const t=i*TAU/6;oval(g,Math.cos(t)*5,Math.sin(t)*5,4,4,i%2?'#ffffff':'#ffe6f1')}oval(g,0,0,3.500,3.500,'#ffc71f')}
function shades(g){for(const d of[-9.500,9.500]){heart(g,d,0,7.500,'#ff5fa2');heart(g,d,0,5.400,'#6b3f8fb0');oval(g,d-2.500,-2.500,1.700,1.200,'#ffffffb0')}line(g,'#ff5fa2',2,[-3,-2],[3,-2])}
function beads(g){for(let i=0;i<9;i++){const t=(i-4)/4;oval(g,t*12,5*(1-t*t),2.100,2.100,i%2?'#ffd23f':'#fffdf5')}heart(g,0,9.500,3.200,'#f0524a')}
function bag(g){g.strokeStyle='#8b5fd0';g.lineWidth=2;g.beginPath();g.arc(0,0,6,Math.PI,0);g.stroke();box(g,-9,0,18,13,4,'#a685e8');box(g,-9,0,18,5,3,'#8b5fd0');oval(g,0,5,2,2,'#ffd23f')}
function butterfly(g){for(const d of[-1,1]){oval(g,d*3.400,-2,3.200,3.600,'#4a9be8');oval(g,d*2.800,3,2.500,2.600,'#a685e8');oval(g,d*3.600,-2.200,1.400,1.600,'#fffdf5')}line(g,'#24324f',1.300,[0,-4],[0,4])}
const faceArt={butterfly(g){g.save();g.translate(14.500,-57.500);g.rotate(.2);g.scale(.8,.8);butterfly(g);g.restore()},hearts(g){heart(g,-15,-59.500,3.400,'#ff3f74');heart(g,15,-59.500,3.400,'#ff3f74')},stars(g){for(const[a,b,q]of[[-18,-66,3],[-15,-74,2.300],[-19.500,-59,2],[18,-66,3],[15,-74,2.300],[19.500,-59,2]])star(g,a,b,q,'#ffc71f')},
  cat(g){for(const d of[-1,1])for(const b of[-61,-58,-55])line(g,'#24324f',1.100,[d*11,b+1],[d*21,b+(b+58)*.6]);g.fillStyle='#24324f';g.beginPath();g.moveTo(-3.200,-63.500);g.lineTo(3.200,-63.500);g.lineTo(0,-60);g.fill()}};
// Drawn last: lips, face paint and extras
function finishLook(g,L,sc,wd){
  if(L.lips)g.drawImage(L.lips,-32,-102,64,64);
  const f=L.face||{},n=L.on||{},at=(d,x,y,q=1,t=0)=>{g.save();g.translate(x,y);g.rotate(t);g.scale(q,q);d(g);g.restore()};
  for(const k in faceArt)if(f[k])faceArt[k](g);
  if(n.pack)for(const d of[-1,1])line(g,'#c93a34',3.500,[d*10,-51],[d*11,-30]);
  if(n.towel){oval(g,0,-86,27,14,'#fffdf5');oval(g,9,-99,11,9,'#fffdf5');line(g,'#d5dfea',2,[-20,-86],[0,-93],[15,-104])}
  if(n.hat){oval(g,0,-86,36,7,'#e0b060');g.fillStyle='#eec57a';g.beginPath();g.ellipse(0,-87,21,19,0,Math.PI,TAU);g.fill();line(g,'#45a85f',4,[-20,-89],[0,-86.500],[20,-89])}
  if(n.helmet){g.fillStyle=n.helmet;g.beginPath();g.moveTo(-29,-70);g.bezierCurveTo(-34,-116,34,-116,29,-70);g.quadraticCurveTo(24,-79,0,-80);g.quadraticCurveTo(-24,-79,-29,-70);g.fill();line(g,'#ffffff90',3.500,[-19,-90],[-12,-97],[-3,-100]);line(g,'#24324f',2,[-26,-72],[-21,-52]);line(g,'#24324f',2,[26,-72],[21,-52])}
  if(n.shades)at(shades,0,-67);
  if(n.beads)at(beads,0,sc?-41:-47,wd>1?1.250:1);
  if(n.flower)at(bloom,-19,-87,1.100);
  if(n.crown)at(crown,0,-90,1);
  if(n.bow)at(bowTie,n.crown?21:14,n.crown?-84:-93,.95,.25);
  if(n.bag)at(bag,-22*(wd>1?1.300:1),-24,1);
}
// Finger paint stays inside its own part of the face
const mouth=c=>{c.moveTo(-6,-59);c.quadraticCurveTo(0,-57.500,6,-59);c.quadraticCurveTo(4,-51,0,-51);c.quadraticCurveTo(-4,-51,-6,-59)};
const ZONE={
  lips(c){c.moveTo(-8,-59.700);c.quadraticCurveTo(-3.500,-61.900,0,-60);c.quadraticCurveTo(3.500,-61.900,8,-59.700);c.quadraticCurveTo(5.300,-49,0,-49);c.quadraticCurveTo(-5.300,-49,-8,-59.700);mouth(c)},
  eyes(c){for(const d of[-9.500,9.500]){c.moveTo(d+7.500,-68);c.ellipse(d,-68,7.500,8.500,0,0,Math.PI,true);c.closePath()}},
  blush(c){for(const d of[-14.500,14.500]){c.moveTo(d+7.500,-58.500);c.ellipse(d,-58.500,7.500,6.500,0,0,TAU)}}};
const layer=()=>{const c=document.createElement('canvas');c.width=c.height=448;c.getContext('2d').setTransform(7,0,0,7,224,714);return c};
const wipe=L=>{for(const c of[L.under,L.lips]){const g=c.getContext('2d');g.clearRect(-32,-102,64,64)}L.face={};L.done={}};
function dab(L,k,col,a,b){
  const g=(k==='lips'?L.lips:L.under).getContext('2d');g.save();g.beginPath();ZONE[k](g);g.clip('evenodd');
  if(k==='blush'){const q=g.createRadialGradient(b[0],b[1],0,b[0],b[1],7);q.addColorStop(0,col+'40');q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(b[0]-7,b[1]-7,14,14)}
  else{g.globalAlpha=k==='eyes'?.72:.95;line(g,col,k==='eyes'?7:8,a,[b[0]+.01,b[1]])}
  g.restore();L.done[k]=1;
}
const fillZone=(L,k,col)=>{const m=k==='blush'?1:4;for(const d of k==='lips'?[0]:[-1,1])for(let i=-m;i<=m;i++){const p=k==='lips'?[i*2.400,-55]:k==='eyes'?[d*9.500+i*1.800,-73]:[d*14.500+i,-58.500];if(k==='lips'){dab(L,k,col,[p[0],-62],[p[0],-48])}else dab(L,k,col,p,p)}};
const some=a=>a[Math.floor(Math.random()*a.length)];
const freshLook=()=>{const L={fit:null,c:DYE[0],hj:null,pat:0,on:{},face:{},done:{},under:layer(),lips:layer()};return L};
function salonPick(){
  pick('Who gets dressed up?','Choose clothes, paint the face, then walk in the fashion show!',i=>startSalon(i));
  const b=document.createElement('button'),c=document.createElement('canvas'),t=document.createElement('span');t.textContent=UNCLE.name;b.append(c,t);b.onclick=()=>{sfx.giggle();startSalon(4)};$('pickList').append(b);small(c,(g,w,h)=>{const q=w/72;person(g,w/2,h/2+75*q,100*q,UNCLE)});
}
function startSalon(i){game={who:i,p:i===4?UNCLE:F[i],step:0,L:freshLook(),tool:'lips',ink:MAKE[0],show:null,cam:null,last:null,pop:0,words:''};show('salon');vanity()}
const stepsOf=s=>['Outfit',...(s.p.hair==='scarf'?['Hijab']:[]),'Makeup','Extras'],stepName=s=>stepsOf(s)[s.step];
const tada=()=>{const s=game;s.pop=.35;sfx.get();if(s.cam)confetti(s.cam.x,s.cam.y-60*s.cam.k,calm?0:12)};
function icon(g,k){
  if(k==='lips'){box(g,-6,2,12,16,2,'#24324f');box(g,-5,-4,10,8,1,'#ffd23f');g.fillStyle=game.ink;g.beginPath();g.moveTo(-4,-4);g.lineTo(-4,-14);g.lineTo(4,-19);g.lineTo(4,-4);g.fill()}
  else if(k==='blush'){oval(g,-2,3,14,14,'#24324f');oval(g,-2,3,11,11,game.ink);oval(g,-6,-1,4,3,'#ffffff60');line(g,'#b5532c',4,[6,-6],[15,-17]);oval(g,5,-4,5,5,'#ffe1ea')}
  else if(k==='eyes'){box(g,-17,-8,34,18,5,'#24324f');MAKE.slice(0,3).forEach((c,i)=>oval(g,-10+i*10,1,4.200,5.500,i===1?game.ink:c))}
  else if(k==='wipe'){box(g,-14,-9,28,19,7,'#ffd23f');for(const[a,b]of[[-7,-2],[3,-4],[8,4],[-2,5]])oval(g,a,b,2,1.600,'#e0a800');for(const[a,b]of[[-13,-13],[-5,-16],[13,-13]])oval(g,a,b,3,3,'#bfe9fa')}
}
function vanity(){
  const s=game,L=s.L,n=stepName(s),names=stepsOf(s),last=s.step===names.length-1;
  $('vanity').hidden=s.show!=null;$('after').hidden=!(s.show>4.800);if(s.show!=null)return;
  $('steps').replaceChildren(...names.map((t,i)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',i===s.step);b.onclick=()=>{sfx.tap();s.step=i;vanity()};return b}));
  const list=[],tile=(name,on,draw,go)=>{const b=document.createElement('button'),c=document.createElement('canvas');b.append(c,name);if(on!=null)b.setAttribute('aria-pressed',!!on);b.onclick=()=>{go();vanity()};list.push([b,c,draw])};
  const unit=(f,q)=>(g,w,h)=>{g.translate(w/2,h/2);g.scale(h/44*q,h/44*q);f(g)},dressed=x=>(g,w,h)=>person(g,w/2,h-1,h*.93,s.p,{look:{...L,on:{},...x}});
  if(n==='Outfit')for(const[k,t]of FITS)tile(t,L.fit===k,dressed({fit:k}),()=>{L.fit=k;tada()});
  else if(n==='Hijab')['Plain','Dots','Flowers'].forEach((t,i)=>tile(t,L.pat===i,(g,w,h)=>person(g,w/2,h*1.720,h*1.650,s.p,{look:{...L,on:{},fit:null,pat:i}}),()=>{L.pat=i;tada()}));
  else if(n==='Makeup'){
    for(const[k,t]of TOOLS)tile(t,k==='wipe'?null:s.tool===k,unit(g=>icon(g,k),1),()=>{if(k==='wipe'){wipe(L);sfx.whoosh()}else{s.tool=k;sfx.tap()}});
    for(const[k,t]of FACES)tile(t,L.face[k],unit(g=>{if(k==='butterfly'){g.scale(2.500,2.500);butterfly(g)}else if(k==='hearts'){heart(g,-7,2,8,'#ff3f74');heart(g,9,-6,5,'#ff3f74')}else if(k==='stars'){star(g,-5,3,12,'#ffc71f');star(g,11,-9,7,'#ffc71f')}else{g.scale(1.050,1.050);g.translate(0,59);faceArt.cat(g)}},1),()=>{L.face[k]=L.face[k]?0:1;tada()});
  }else for(const[k,t]of EXTRA)tile(t,L.on[k],unit({crown:g=>{g.translate(0,9);crown(g)},bow:bowTie,flower:g=>{g.scale(1.700,1.700);bloom(g)},shades,beads:g=>{g.scale(1.300,1.300);g.translate(0,-5);beads(g)},bag:g=>{g.scale(1.300,1.300);g.translate(0,-4);bag(g)}}[k],1),()=>{L.on[k]=L.on[k]?0:1;tada()});
  $('looks').className='tray'+(n==='Makeup'?' many':'');$('looks').replaceChildren(...list.map(q=>q[0]));for(const[,c,d]of list)small(c,d);
  const cols=n==='Makeup'?MAKE:n==='Extras'?[]:DYE,now=n==='Makeup'?s.ink:n==='Hijab'?L.hj:L.c;$('looksC').hidden=!cols.length;
  $('looksC').replaceChildren(...cols.map((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Colour '+(i+1));b.setAttribute('aria-pressed',c===now);b.onclick=()=>{if(n==='Makeup'){s.ink=c;sfx.tap()}else{if(n==='Hijab')L.hj=c;else{L.c=c;if(!L.fit)L.fit='princess'}tada()}vanity()};return b}));
  $('slNext').textContent=last?'Fashion show!':'Next';
}
$('slNext').onclick=()=>{const s=game;if(!s||mode!=='salon')return;sfx.tap();if(s.step<stepsOf(s).length-1)s.step++;else{s.show=0;s.words=some(['Beautiful!','Wow, amazing!','Fabulous!','So pretty!'])}vanity()};
$('slAny').onclick=()=>{const s=game;if(!s||mode!=='salon')return;const L=s.L;wipe(L);L.fit=some(FITS)[0];L.c=some(DYE);if(s.p.hair==='scarf'){L.hj=some(DYE);L.pat=Math.floor(Math.random()*3)}for(const k of['lips','blush','eyes'])if(Math.random()<.8)fillZone(L,k,some(MAKE));if(Math.random()<.7)L.face[some(FACES)[0]]=1;L.on={};for(const[k]of shuffle([...EXTRA]).slice(0,2+Math.floor(Math.random()*2)))L.on[k]=1;tada();sfx.giggle();vanity()};
$('slMore').onclick=()=>{sfx.tap();game.show=null;game.step=0;vanity()};$('slNew').onclick=()=>{sfx.tap();salonPick()};
function brush(x,y,start){
  const s=game;if(!s||s.show!=null||stepName(s)!=='Makeup'||!s.cam)return;
  const p=[(x-s.cam.x)/s.cam.k,(y-s.cam.y)/s.cam.k];if(start||!s.last)s.last=p;
  const d=Math.hypot(p[0]-s.last[0],p[1]-s.last[1]),n=Math.min(40,Math.max(1,Math.ceil(d/2)));let a=s.last;
  for(let i=1;i<=n;i++){const b=[s.last[0]+(p[0]-s.last[0])*i/n,s.last[1]+(p[1]-s.last[1])*i/n];dab(s.L,s.tool,s.ink,a,b);a=b}
  s.last=p;if(start)note(880,0,.06,'sine',.08);
}
function salon(dt){
  const s=game,wide=VW>VH;s.pop=Math.max(0,s.pop-dt);
  if(s.show!=null)return runway(s,dt);
  const r=$('vanity').getBoundingClientRect(),pr=r.top/K||VH*.55,W=wide?r.left/K:VW,top=74/K,bot=wide?VH-6:pr-8,cx=W/2,H=bot-top,face=stepName(s)==='Makeup';
  // the room and a mirror with little lamps
  const wall=G.createLinearGradient(0,0,0,VH);wall.addColorStop(0,'#ffc9dd');wall.addColorStop(1,'#ffe9f1');G.fillStyle=wall;G.fillRect(0,0,VW,VH);G.fillStyle='#ffffff40';for(let x=0;x<VW;x+=44)G.fillRect(x,0,20,VH);
  const fl=bot-H*.12;G.fillStyle='#d9a27a';G.fillRect(0,fl,VW,VH);G.fillStyle='#24324f14';G.fillRect(0,fl,VW,6);
  const mh=H*.5,mw=Math.min(W*.42,mh*.8),my=top+mh*.96;oval(G,cx,my,mw+9,mh+9,'#ffc71f');oval(G,cx,my,mw,mh,'#d9f1fb');G.save();G.beginPath();G.ellipse(cx,my,mw,mh,0,0,TAU);G.clip();G.fillStyle='#ffffff70';G.beginPath();G.moveTo(cx-mw,my);G.lineTo(cx-mw*.2,my-mh);G.lineTo(cx+mw*.15,my-mh);G.lineTo(cx-mw,my+mh*.5);G.fill();G.restore();
  for(let i=0;i<14;i++){const t=Math.PI*(.9+i*.0923);oval(G,cx+Math.cos(t)*(mw+5),my+Math.sin(t)*(mh+5),4.500,4.500,calm||(i+Math.floor(time*2))%3?'#fffbe0':'#ffe27a')}
  const k=face?Math.min(W/66,H/62):Math.min(W/86,H/124)*(s.p.tall<90?.94:1),want={x:cx,y:face?top+H/2+72*k:bot-6,k};
  if(!s.cam)s.cam=want;else for(const q in want)s.cam[q]+=(want[q]-s.cam[q])*Math.min(1,dt*9);
  const c=s.cam,b=calm?0:Math.sin(s.pop/.35*Math.PI)*.045;if(!face)oval(G,c.x,c.y,32*c.k,5*c.k,'#24324f22');
  G.save();G.beginPath();G.rect(0,0,wide?W:VW,VH);G.clip();
  person(G,c.x,c.y,100*c.k*(1+b),s.p,{look:face?{...s.L,on:{}}:s.L,blink:!face&&time%3.700<.12,cheer:s.pop>.05&&!face});
  if(face&&!s.L.done[s.tool]){G.save();G.translate(c.x,c.y);G.scale(c.k,c.k);G.beginPath();ZONE[s.tool](G);G.globalAlpha=.55+(calm?0:Math.sin(time*5)*.35);G.setLineDash([2,2]);G.strokeStyle='#ffffff';G.lineWidth=1.300;G.stroke();G.restore();say(G,'Paint with your finger!',c.x,Math.max(top+20,c.y-97*c.k))}
  G.restore();
}
function runway(s,dt){
  const was=s.show;s.show+=dt;const t=s.show,wide=VW>VH,cx=VW/2,hz=VH*.34,front=VH*(wide?.76:.7),walk=Math.min(1,t/3.200),e=walk*(2-walk);
  if(was===0){sfx.win()}if(was<3.200&&t>=3.200){sfx.yeay();confetti(cx,VH*.3,calm?0:70)}if(was<=4.800&&t>4.800)vanity();
  G.fillStyle='#3b2a63';G.fillRect(0,0,VW,VH);G.fillStyle='#6b46a8';G.fillRect(0,hz,VW,VH);
  for(let i=0;i<9;i++){const x=i*VW/8;oval(G,x,hz-8,VW/14,hz*1.200,i%2?'#d9437f':'#c2356e')}G.fillStyle='#ffd23f';G.fillRect(0,hz-4,VW,7);
  for(const d of[-1,1]){const sw=calm?0:Math.sin(time*1.300+d)*30;G.globalAlpha=.16;poly(G,'#fff6c2',[cx+d*VW*.42-8,0],[cx+d*VW*.42+8,0],[cx+70+sw,front+16],[cx-70+sw,front+16]);G.globalAlpha=1}
  const rw=Math.min(VW*.4,190);poly(G,'#e23d4d',[cx-rw*.3,hz+3],[cx+rw*.3,hz+3],[cx+rw,VH],[cx-rw,VH]);poly(G,'#ffd23f',[cx-rw*.3-3,hz+3],[cx-rw*.3,hz+3],[cx-rw,VH],[cx-rw-8,VH]);poly(G,'#ffd23f',[cx+rw*.3+3,hz+3],[cx+rw*.3,hz+3],[cx+rw,VH],[cx+rw+8,VH]);
  // the family watches from both sides
  const crowd=[0,1,2,3].filter(i=>i!==s.who),q=wide?.95:.8;if(s.who!==4)crowd.push(4);
  crowd.forEach((n,i)=>{const p=n===4?UNCLE:F[n],d=i%2?1:-1,back=i>1,x=cx+d*(back?Math.min(VW*.4,rw+26):Math.min(VW*.43,rw+60)),y=back?front-VH*.17:front+VH*.035,j=t>3.200&&!calm?Math.abs(Math.sin(time*8+i))*9:0;shade(x,y,18*q);person(G,x,y-j,p.tall*q*(back?.75:.95),p,{cheer:t>3.200||Math.sin(time*5+i)>0})});
  const size=Math.min(VH*(wide?.56:.42),VW*.9)*(s.p.tall<90?.9:1)*(.34+.66*e),y=hz+22+(front-hz-22)*e,turn=t>3.200&&t<4.400&&!calm?Math.cos((t-3.200)/1.200*TAU):1;
  shade(cx,y,size*.24);G.save();G.translate(cx+(walk<1&&!calm?Math.sin(t*5)*4:0),y);G.scale(Math.abs(turn)<.08?.08:turn,1);person(G,0,walk<1&&!calm?-Math.abs(Math.sin(t*7))*5:0,size,s.p,{look:s.L,run:walk<1?t*7:null,wave:t>4.400,wig:Math.sin(time*7)*4,blink:t>4.400&&t%2.400<.12});G.restore();
  if(!calm)for(let i=0;i<4;i++){const f=(time*1.700+i*.37)%1,m=Math.floor(time*1.700+i*.37),x=((m*97+i*61)%100)/100*VW,yy=hz+30+((m*53+i*37)%60)/100*(front-hz);if(f<.16&&Math.abs(x-cx)>rw*.7){G.globalAlpha=1-f*6;star(G,x,yy,24,'#ffffff');oval(G,x,yy,9,9,'#ffffff');G.globalAlpha=1}}
  if(t>4.400)say(G,s.words,cx,Math.max(96/K,y-size*1.180-16));
}

/* ---------- 3. our morning: a story to tap ---------- */
const leaf=(g,x,y,q,c='#45a85f')=>{g.fillStyle=c;g.beginPath();g.moveTo(x-q,y+q);g.quadraticCurveTo(x-q,y-q,x+q,y-q);g.quadraticCurveTo(x+q,y+q,x-q,y+q);g.fill();line(g,'#ffffff80',q*.2,[x-q*.7,y+q*.7],[x+q*.4,y-q*.4])};
const nm=i=>F[i].name,GIRL=2,BOY=3,SCHOOL='#58b368';
const pupil=(on={})=>({fit:'school',c:SCHOOL,boots:'#ffc93c',on:{pack:1,...on}});
const BIKE=[{n:2,x:-45,y:-29,look:()=>pupil({helmet:'#ff7eb6'})},{n:0,x:-9,y:-25,look:()=>({on:{helmet:'#2f6fde'}})},{n:3,x:24,y:-24,look:()=>({on:{helmet:'#45bd7c'}})}];
// The son in front, Dad in the middle, the daughter at the back; everyone wears a helmet
function moto(g,x,y,s,roll=0,o={}){
  g.save();g.translate(x,y);g.scale(s,s);oval(g,0,0,76,8,'#24324f2e');
  line(g,'#8d97a8',5,[52,-15],[41,-52]);
  for(const w of BIKE)person(g,w.x,w.y,F[w.n].tall*.74,F[w.n],{look:w.look(),cheer:o.cheer&&w.n!==0,wig:o.wig});
  g.fillStyle='#e3262b';g.beginPath();g.moveTo(-66,-40);g.quadraticCurveTo(-62,-46,-50,-42);g.lineTo(8,-40);g.quadraticCurveTo(12,-22,26,-21);g.lineTo(32,-52);g.quadraticCurveTo(40,-62,46,-50);g.quadraticCurveTo(50,-30,42,-12);g.quadraticCurveTo(10,-6,-14,-10);g.quadraticCurveTo(-30,-26,-52,-26);g.quadraticCurveTo(-64,-28,-66,-40);g.fill();
  box(g,-58,-47,68,8,4,'#24324f');g.fillStyle='#ffffff40';g.beginPath();g.moveTo(-48,-37);g.lineTo(0,-35);g.lineTo(6,-29);g.lineTo(-30,-31);g.fill();
  line(g,'#24324f',5,[34,-62],[46,-60]);oval(g,48,-48,6,7,'#fff8d6');oval(g,49,-48,3,4,'#ffd23f');box(g,-70,-40,6,8,3,'#ffb347');
  for(const w of[-52,54]){oval(g,w,-15,15,15,'#24324f');oval(g,w,-15,8,8,'#dfe5ee');for(let i=0;i<3;i++){const t=roll+i*TAU/3;line(g,'#8d97a8',2,[w,-15],[w+Math.cos(t)*7,-15+Math.sin(t)*7])}}
  g.restore();
}
function critter(g,k,x,y,q,hopY=0){
  g.save();g.translate(x,y-hopY);g.scale(q,q);
  if(k==='hen'){line(g,'#ff9f1c',2,[-3,-8],[-3,0]);line(g,'#ff9f1c',2,[4,-8],[4,0]);oval(g,0,-16,14,11,'#fffdf5');oval(g,12,-22,5,7,'#fffdf5');oval(g,-10,-26,7,8,'#fffdf5');oval(g,-10,-35,3,4,'#e8453c');poly(g,'#ff9f1c',[-16,-28],[-23,-25],[-16,-23]);oval(g,-12,-28,1.400,1.400,'#24324f');oval(g,3,-15,7,5,'#e9e1cc')}
  else if(k==='duck'){line(g,'#ff9f1c',2.400,[-3,-6],[-3,0]);line(g,'#ff9f1c',2.400,[4,-6],[4,0]);oval(g,1,-12,13,9,'#ffd23f');oval(g,-9,-23,7.500,7.500,'#ffd23f');oval(g,-18,-21,5,2.600,'#ff9f1c');oval(g,-11,-25,1.500,1.500,'#24324f');oval(g,4,-13,6,4,'#f0b400')}
  else if(k==='goat'){for(const a of[-16,-9,10,17])line(g,'#cfc4b2',5,[a,-18],[a,0]);oval(g,0,-28,25,15,'#fffdf5');oval(g,13,-32,9,7,'#b98a5e');oval(g,-26,-42,10,12,'#fffdf5');oval(g,-34,-37,6,5,'#f3d8c8');line(g,'#8d97a8',4,[-24,-53],[-19,-63]);line(g,'#8d97a8',4,[-30,-53],[-28,-63]);oval(g,-15,-46,7,3,'#e9d8c4');oval(g,-29,-44,1.800,2,'#24324f');line(g,'#cfc4b2',3,[-32,-31],[-33,-25])}
  else{oval(g,0,-9,11,8.500,'#fffdf5');oval(g,-8,-17,7,6.500,'#fffdf5');oval(g,-10,-28,2.400,7,'#fffdf5');oval(g,-5,-28,2.400,7,'#ffdbe4');oval(g,-10,-18,1.300,1.500,'#24324f');oval(g,11,-10,3.500,3.500,'#f1ead6')}
  g.restore();
}
// Room helpers
function room(wall,floor,hz){G.fillStyle=wall;G.fillRect(0,0,VW,VH);G.fillStyle='#ffffff30';for(let x=0;x<VW;x+=52)G.fillRect(x,0,26,hz);G.fillStyle=floor;G.fillRect(0,hz,VW,VH);G.fillStyle='#fffdf5';G.fillRect(0,hz-9,VW,9);G.fillStyle='#24324f14';G.fillRect(0,hz,VW,7)}
function pane(x,y,w,light){const h=w*1.050;box(G,x-w/2-6,y-6,w+12,h+12,8,'#fffdf5');const g=G.createLinearGradient(0,y,0,y+h);g.addColorStop(0,mix('#33437a','#7fd0f5',light));g.addColorStop(1,mix('#6a6fae','#fff0c0',light));G.fillStyle=g;G.fillRect(x-w/2,y,w,h);G.save();G.beginPath();G.rect(x-w/2,y,w,h);G.clip();oval(G,x+w*.18,y+h*(.95-.55*light),w*.17,w*.17,'#ffd23f');oval(G,x-w*.3,y+h*1.080,w*.5,h*.28,mix('#3f6f5a','#74cc7d',light));G.restore();line(G,'#fffdf5',5,[x,y],[x,y+h]);line(G,'#fffdf5',5,[x-w/2,y+h/2],[x+w/2,y+h/2])}
function clock(x,y,h){oval(G,x,y,19,19,'#24324f');oval(G,x,y,15.500,15.500,'#fffdf5');line(G,'#24324f',2.500,[x,y],[x+Math.sin(h/12*TAU)*8,y-Math.cos(h/12*TAU)*8]);line(G,'#ff6250',2,[x,y],[x+Math.sin(h*TAU)*12,y-Math.cos(h*TAU)*12])}
const steam=(x,y,q)=>{if(!calm)for(let i=0;i<3;i++){const a=(time*.7+i/3)%1;G.globalAlpha=.6*(1-a);oval(G,x+Math.sin(time*2+i*2)*6+(i-1)*12*q,y-a*46*q,(5+a*8)*q,(5+a*7)*q,'#ffffff');G.globalAlpha=1}};
let picks=[];
function tell(t,p=[]){$('line').textContent=t;picks=p;$('picks').hidden=!p.length;$('picks').replaceChildren(...p.map(q=>{const b=document.createElement('button');if(q.art)b.append(document.createElement('canvas'));b.append(q.name);b.onclick=()=>q.go(b);return b}));drawPicks()}
const drawPicks=()=>$('picks').querySelectorAll('canvas').forEach((c,i)=>small(c,(g,w,h)=>{g.translate(w/2,h/2);g.scale(h/50,h/50);picks[i].art(g)}));
const near=(x,y,a,b,d)=>Math.hypot(x-a,y-b)<d,good=(s,t)=>{if(s.ok)return;s.ok=.001;if(t)tell(t);sfx.win();confetti(VW/2,VH*.3,calm?0:40)};
function page(n){const s=game;s.at=n;s.t=0;s.ok=0;s.n=0;s.fx=0;s.items=null;s.wipe=.5;hud(`Page ${n+1} of ${TALE.length}`);TALE[n].open(s)}
function startStory(){game={at:0,wipe:0,ride:'moto'};show('story');page(0);game.wipe=0}
function touchTale(x,y,drag){const s=game;if(!s||s.ok||s.wipe>.1)return;const p=TALE[s.at];if(p.tap&&(!drag||p.drag))p.tap(s,x,y,drag)}
function story(dt){
  const s=game,wide=VW>VH;s.t+=dt;s.fx=Math.max(0,s.fx-dt);
  s.fy=($('tale').getBoundingClientRect().top||VH*.8*K)/K-(wide?8:16);s.top=74/K;s.q=Math.max(.6,Math.min(1.550,(s.fy-s.top)/(wide?150:235),VW/235));s.hz=s.fy-(s.fy-s.top)*(wide?.26:.24);
  TALE[s.at].draw(s,dt);
  if(s.ok){s.ok+=dt;if(s.ok>(TALE[s.at].rest||2.400)){if(s.at===TALE.length-1)return finish(3,'What a good morning!',`${nm(GIRL)} is at school. See you tomorrow!`,startStory);page(s.at+1);return}}
  // turning the page
  s.wipe=Math.max(0,s.wipe-dt);if(s.wipe>0){const u=1-s.wipe/.5;G.fillStyle='#fffdf5';G.beginPath();G.rect(0,0,VW,VH);G.arc(VW/2,s.fy*.55,u*Math.hypot(VW,VH)*.75,0,TAU,true);G.fill('evenodd')}
}
const DUST=[[.1,.5],[.25,.92],[.38,.35],[.5,.8],[.63,.45],[.76,.95],[.88,.55],[.93,.12]],COOK=['rice','egg','carrot','greens'];
function snack(g,k){
  if(k==='rice'){oval(g,0,-3,15,11,'#fffdf5');for(const[a,b]of[[-7,-6],[1,-10],[7,-5]])oval(g,a,b,3,1.500,'#e6dfcc');g.fillStyle='#4a9be8';g.beginPath();g.moveTo(-18,-2);g.quadraticCurveTo(-14,15,0,15);g.quadraticCurveTo(14,15,18,-2);g.closePath();g.fill()}
  else if(k==='egg'){oval(g,0,1,11.500,14.500,'#ffe3c2');oval(g,-4,-5,3,4,'#fff6ea')}
  else if(k==='carrot'){g.save();g.rotate(.6);for(const d of[-5,0,5])line(g,'#45a85f',3.500,[0,-10],[d,-19]);g.fillStyle='#ff8a2b';g.beginPath();g.moveTo(-7,-9);g.quadraticCurveTo(0,-14,7,-9);g.quadraticCurveTo(5,6,0,18);g.quadraticCurveTo(-5,6,-7,-9);g.fill();line(g,'#e06f12',1.500,[-4,-3],[1,-2]);line(g,'#e06f12',1.500,[4,4],[0,5]);g.restore()}
  else ing(g,7,0,0,16);
}
const wash=(g,k)=>{g.scale(.95,.95);if(k==='uniform'){g.translate(0,40);g.scale(1.100,1.100);outfit(g,{dress:F[GIRL].dress},{fit:'school',c:SCHOOL},false)}else if(k==='boots'){for(const d of[-10,9]){box(g,d-6,-15,13,24,4,'#ffc93c');box(g,d-12,2,19,11,5,'#ffc93c');box(g,d-12,10,19,4,2,'#24324f')}}else if(k==='hat'){g.scale(.68,.68);g.translate(0,94);finishLook(g,{on:{hat:1}},false,1)}else{box(g,-15,-18,30,36,11,'#f0524a');box(g,-10,0,20,14,5,'#d93f39');line(g,'#c93a34',4,[-6,-18],[0,-23],[6,-18]);leaf(g,0,-8,4,'#ffd23f')}};
const TALE=[
/* 1 */{drag:1,open(s){s.items=DUST.map((p,i)=>({p,k:i%3,on:1}));s.dx=.3;s.dy=.5;tell(`Good morning! ${nm(0)} sweeps the floor. Tap the mess to help!`)},
  spot(s,o){return[16+o.p[0]*(VW-32),s.hz+16+o.p[1]*(s.fy-s.hz-22)]},
  tap(s,x,y){let b=null,d=46;for(const o of s.items)if(o.on){const[a,c]=this.spot(s,o),e=Math.hypot(a-x,c-y);if(e<d){d=e;b=o}}if(!b)return;b.on=0;const[a,c]=this.spot(s,b);s.dx=a/VW;s.dy=b.p[1];s.fx=.4;sfx.fling();note(700+s.n*60,0,.08);for(let i=0;i<8;i++)bits.push({x:a,y:c,vx:rnd(-120,120),vy:rnd(-190,-40),t:rnd(.3,.6),c:['#d9c7a6','#b98a5e','#fffdf5'][i%3]});if(++s.n===s.items.length)good(s,`So clean! Well done, ${nm(0)}.`)},
  draw(s,dt){
    room('#ffe2b0','#d9a066',s.hz);const q=s.q,w=Math.min(96,VW*.25);pane(VW*.24,s.hz-w*1.700-18,w,.35+Math.min(.5,s.t*.05));clock(VW*.5,s.hz-w*1.450,5.500);
    const sx=VW*.76,sw=Math.min(150,VW*.4);box(G,sx-sw/2,s.hz-66,sw,50,14,'#4a9be8');box(G,sx-sw/2-8,s.hz-42,20,46,9,'#3b84cc');box(G,sx+sw/2-12,s.hz-42,20,46,9,'#3b84cc');box(G,sx-sw/2+8,s.hz-30,sw-16,24,8,'#6cb4f2');
    for(const o of s.items)if(o.on){const[x,y]=this.spot(s,o);if(o.k===0){leaf(G,x,y-5,9,'#e08a2b')}else if(o.k===1){oval(G,x,y-5,14,9,'#b7a88f');oval(G,x-8,y-9,7,6,'#c7b99f');oval(G,x+7,y-10,8,6,'#c7b99f');for(const d of[-4,4]){oval(G,x+d,y-6,3,3,'#fffdf5');oval(G,x+d,y-5.500,1.400,1.400,'#24324f')}}else for(const[a,b]of[[-8,-3],[0,-7],[7,-2],[3,1]])oval(G,x+a,y+b,3,2.200,'#8a5a3a')}
    const tx=Math.max(46,Math.min(VW-60,s.dx*VW-22*q)),ty=s.hz+16+s.dy*(s.fy-s.hz-22);s.px=(s.px||tx)+(tx-(s.px||tx))*Math.min(1,dt*10);s.py=(s.py||ty)+(ty-(s.py||ty))*Math.min(1,dt*10);
    const x=s.px,y=s.py,sw2=calm?0:Math.sin(time*(s.fx?26:4))*(s.fx?15:5)*q,p=F[0],h=p.tall*q;shade(x,y,24*q);person(G,x,y,h,p,{cheer:!!s.ok});
    if(!s.ok){const hx=x+22*q*1.040,hy=y-28*q;line(G,'#b5814a',5*q,[hx-5*q,hy-26*q],[hx+13*q+sw2,y-12*q]);poly(G,'#e8b84a',[hx+7*q+sw2,y-16*q],[hx+18*q+sw2,y-16*q],[hx+29*q+sw2*1.400,y+3*q],[hx+1*q+sw2*1.400,y+3*q]);oval(G,hx,hy,5*q,5*q,p.skin)}
    if(s.ok)say(G,'Fresh and clean!',x,Math.max(s.top+18,y-h*1.060-22));
  }},
/* 2 */{open(s){s.items=COOK.map((k,i)=>({k,i,u:-1}));tell(`${nm(1)} cooks breakfast. Tap the food to put it in the pan!`)},
  at(s){const q=s.q;return{ct:s.fy-84*q,wx:VW/2+48*q,row:s.fy-34*q}},
  tap(s,x,y){const c=this.at(s);if(s.n<4){for(const o of s.items)if(o.u<0&&near(x,y,VW/2+(o.i-1.500)*Math.min(82,VW*.22),c.row,42)){o.u=0;note(520,0,.08);sfx.fling()}}else if(near(x,y,c.wx,c.ct-16*s.q,80*s.q)&&s.fx<.1){s.fx=.5;s.stir=(s.stir||0)+1;sfx.fling();note(300+s.stir*80,.1,.12);if(s.stir>4){s.stir=0;good(s,'Yummy! Fried rice for everyone.')}}},
  draw(s,dt){
    const q=s.q,{ct,wx,row}=this.at(s);room('#c9eee0','#d9a066',ct+30);G.strokeStyle='#ffffff90';G.lineWidth=2;for(let y=s.top;y<ct;y+=34){G.beginPath();G.moveTo(0,y);G.lineTo(VW,y);G.stroke()}
    const sh=Math.max(s.top+34,ct-150*q);box(G,VW*.08,sh,VW*.84,8,3,'#b5814a');for(let i=0;i<5;i++)oval(G,VW*(.17+i*.165),sh-13,11,13,['#ff9d8f','#ffd23f','#7ec8e3','#a9dfb0','#d5c4ff'][i]);
    const mx=VW/2-60*q,p=F[1],stirring=s.fx>0;person(G,mx,ct+20*q,p.tall*q*1.050,p,{cheer:!!s.ok,look:{on:{}}});
    if(!s.ok)line(G,'#8d97a8',5*q,[mx+24*q,ct-10*q],[wx-26*q,ct-12*q+(stirring?Math.sin(time*24)*4:0)]);
    box(G,-10,ct,VW+20,s.fy-ct+60,0,'#fff4dc');box(G,-10,ct-4,VW+20,13,4,'#b5814a');box(G,wx-46*q,ct-9*q,92*q,9*q,3,'#24324f');
    if(!calm)for(let i=0;i<5;i++){const f=9+Math.sin(time*18+i*2)*4;poly(G,i%2?'#ffb21e':'#ff7a2b',[wx+(i-2)*11*q-5,ct-9*q],[wx+(i-2)*11*q+5,ct-9*q],[wx+(i-2)*11*q,ct-9*q-f*q*.9])}
    const wy=ct-18*q,up=stirring?Math.sin((1-s.fx/.5)*Math.PI):0,ready=s.items.filter(o=>o.u>=1).length;
    if(ready){const cs=[['#fffdf5'],['#ffd23f'],['#ff8a2b'],['#45a85f']];for(let i=0;i<ready*7;i++){const a=((i*37)%60-30)*q,b=((i*23)%10)*q;oval(G,wx+a*(1-up*.25),wy-13*q-b*.7-up*(30+(i*13)%34)*q,4*q,3*q,s.n>=4&&i%4===0?'#e0a060':cs[i%ready][0])}}
    G.fillStyle='#3a4256';G.beginPath();G.moveTo(wx-42*q,wy-14*q);G.quadraticCurveTo(wx-30*q,wy+12*q,wx,wy+12*q);G.quadraticCurveTo(wx+30*q,wy+12*q,wx+42*q,wy-14*q);G.closePath();G.fill();line(G,'#3a4256',6*q,[wx+40*q,wy-13*q],[wx+64*q,wy-24*q]);if(ready)steam(wx,wy-26*q,q);
    for(const o of s.items){const x0=VW/2+(o.i-1.500)*Math.min(82,VW*.22);if(o.u<0){G.save();G.translate(x0,row);oval(G,0,15*q,25*q,6*q,'#24324f1c');const j=calm?0:Math.sin(time*4+o.i)*2;G.translate(0,j);G.scale(1.350*Math.min(1.100,q),1.350*Math.min(1.100,q));snack(G,o.k);G.restore()}
      else if(o.u<1){o.u=Math.min(1,o.u+dt*2);const u=o.u;G.save();G.translate(x0+(wx-x0)*u,row+(wy-22*q-row)*u-4*46*u*(1-u));G.rotate(u*4);G.scale(1.200,1.200);snack(G,o.k);G.restore();if(o.u>=1){s.n++;sfx.splash();if(s.n===4)tell('Now tap the pan to stir, stir, stir!')}}}
    if(s.n>=4&&!s.ok){const a=calm?1:.6+Math.sin(time*6)*.4;G.globalAlpha=a;G.strokeStyle='#ffd23f';G.lineWidth=4;G.beginPath();G.ellipse(wx,wy-4*q,54*q,30*q,0,0,TAU);G.stroke();G.globalAlpha=1}
    if(s.ok){for(let i=0;i<4;i++)dish(G,1,VW/2+(i-1.500)*Math.min(82,VW*.22),row,Math.min(30,20*q));say(G,'Breakfast is ready!',mx,Math.max(s.top+18,ct+20*q-p.tall*q*1.120-20))}
  }},
/* 3 */{rest:2.800,open(s){s.light=.15;s.want=.15;s.pillow=-1;s.hers='';s.his='';const go=(k)=>()=>this.poke(game,k);tell(`Time for school! ${nm(0)} wakes ${nm(GIRL)} up. What should he do?`,[{name:'Call her',go:go('call')},{name:'Tickle',go:go('tickle')},{name:'Open curtain',go:go('sun')}])},
  poke(s,k){if(s.fx>0||s.ok)return;s.n++;s.fx=1.500;s.hers='';s.his={call:`Wake up, ${nm(GIRL)}!`,tickle:'Tickle, tickle!',sun:'Hello, sunshine!'}[k];s.how=k;if(k==='sun'){s.want=Math.min(1,s.want+.45);sfx.whoosh()}else if(k==='tickle')sfx.giggle();else sfx.hello(0)},
  draw(s,dt){
    const q=s.q;s.light+=(s.want-s.light)*Math.min(1,dt*4);
    // half a second after Dad tries, she answers
    if(s.fx>0&&s.fx<.95&&!s.hers&&!s.ok){s.hers=['','Noooo! Five more minutes!','GRRRR! I’m SLEEPY!','Hmm… I smell fried rice…','Okay, okay! I’m up!'][s.n];if(s.n===1)sfx.no();else if(s.n===2){sfx.moan();s.pillow=0;s.mad=1}else if(s.n===3)sfx.slurp();else{s.want=1;good(s,`Hooray! ${nm(GIRL)} is awake.`)}}
    if(s.pillow>=0&&s.pillow<1){const w=s.pillow;s.pillow=Math.min(1,w+dt*2);if(s.pillow>=1){s.oof=.9;sfx.smack()}}s.oof=Math.max(0,(s.oof||0)-dt);
    const hz=s.fy-30*q,jx=calm?0:s.oof>.6?Math.sin(time*90)*4:0;G.translate(jx,0);room(mix('#5a5f98','#ffd9ea',s.light),mix('#6b5a78','#d9a27a',s.light),hz);
    const w=Math.min(92,VW*.25),wy=Math.max(s.top+12,hz-205*q);pane(VW*.2,wy,w,s.light);const open=Math.min(1,(s.light-.15)/.45);for(const d of[-1,1]){const cw=w*(.58-.36*open);box(G,VW*.2+(d<0?-w/2-8:w/2+8-cw),wy-10,cw,w*1.350,6,'#ff8fb8')}line(G,'#b5814a',5,[VW*.2-w*.72,wy-12],[VW*.2+w*.72,wy-12]);
    const bx=VW*.4,mad=s.n>0&&s.n<3&&!!s.hers,p=F[GIRL],h=p.tall*q*1.320,hy=s.fy-86*q,shk=mad&&!calm?Math.sin(time*32)*(s.n===2?2.600:1.300):0,bw=62*q;
    box(G,bx-bw-6,hy-44*q,bw*2+12,s.fy-hy+40*q,16,'#b5814a');box(G,bx-bw+4,hy-35*q,bw*2-8,50*q,12,'#c9955c');oval(G,bx,hy+6*q,46*q,25*q,'#fffdf5');
    if(!s.ok){person(G,bx+shk,hy+.71*h,h,p,{blink:!mad,mad:mad});G.save();G.translate(shk*.5,0);box(G,bx-bw,hy+20*q,bw*2,s.fy-hy-16*q,[18*q,18*q,8,8],'#8f7be0');box(G,bx-bw,hy+20*q,bw*2,13*q,8*q,'#c3b5ff');for(let i=0;i<9;i++)star(G,bx-bw+(14+i%3*46+(i/3|0)%2*12)*q,hy+(43+(i/3|0)*16)*q,4.500*q,'#ffe27a');G.restore();
      if(mad&&!calm)for(let i=0;i<4;i++){const a=(time*1.300+i/4)%1,d=i%2?1:-1;G.globalAlpha=.8*(1-a);oval(G,bx+d*(34+a*20)*q,hy-(14+a*24)*q,(4+a*6)*q,(4+a*5)*q,'#ffffff');G.globalAlpha=1}
      if(!mad&&!s.fx&&s.n<3)for(let i=0;i<3;i++){const a=calm?.3+i*.2:(time*.45+i/3)%1;G.globalAlpha=1-a;G.fillStyle='#fffdf5';G.font=`800 ${(13+a*15)*q}px system-ui,sans-serif`;G.textAlign='center';G.fillText('Z',bx+(26+a*34)*q,hy-(20+a*48)*q);G.globalAlpha=1}
    }else{box(G,bx-bw,hy+26*q,bw*2,s.fy-hy-22*q,10,'#8f7be0');person(G,bx,s.fy-14*q-(calm?0:Math.abs(Math.sin(time*7))*10*q),h*.95,p,{cheer:1})}
    const d=F[0],dx=Math.min(VW-34*q,bx+bw+50*q),dh=d.tall*q*1.050,tk=s.fx>.9&&s.how==='tickle';shade(dx,s.fy,24*q);person(G,dx-(tk?Math.abs(Math.sin(time*16))*12*q:0),s.fy,dh,d,{wave:s.fx>.9&&s.how==='call',wig:Math.sin(time*14)*5,wow:s.oof>0||(mad&&s.n===2),cheer:!!s.ok});
    if(s.pillow>=0&&(s.pillow<1||s.oof>0)){const u=s.pillow,px=bx+(dx-6*q-bx)*u,py=u<1?hy-20*q+(s.fy-dh*.7-hy+20*q)*u-4*34*u*(1-u):s.fy-dh*.7+(.9-s.oof)*130*q;G.save();G.translate(px,Math.min(py,s.fy-8));G.rotate(u*7);box(G,-22*q,-14*q,44*q,28*q,11*q,'#fffdf5');box(G,-15*q,-8*q,30*q,16*q,7*q,'#ffd9ea');G.restore()}
    if(s.oof>0)say(G,'Oof!',dx,Math.max(s.top+18,s.fy-dh*1.050-24));else if(s.fx>.8&&s.his)say(G,s.his,dx,Math.max(s.top+18,s.fy-dh*1.050-24));
    if(s.hers&&(s.fx>0||s.ok))say(G,s.hers,bx,Math.max(s.top+18,s.ok?s.fy-h*1.150-18*q:hy-66*q));
    if(s.fx<=0&&!s.ok&&s.hers){s.hers=''}G.translate(-jx,0);
  }},
/* 4 */{drag:1,open(s){s.items=Array.from({length:12},(_,i)=>({a:i<7?Math.PI*(1.060+i*.147):0,i,on:1}));tell(`Shower time! Pop all the bubbles to wash ${nm(GIRL)}’s hair.`)},
  spot(s,o){const q=s.q,hy=s.fy-128*q;return o.i<7?[VW/2+Math.cos(o.a)*38*q,hy-6*q+Math.sin(o.a)*38*q]:[VW/2+[-86,-60,60,88,72][o.i-7]*Math.min(q,VW/220),hy+[-30,34,-52,-4,48][o.i-7]*q]},
  tap(s,x,y){for(const o of s.items)if(o.on){const[a,b]=this.spot(s,o);if(near(x,y,a,b,27*s.q)){o.on=0;s.n++;s.fx=.3;note(620+s.n*55,0,.09,'sine');for(let i=0;i<7;i++)bits.push({x:a,y:b,vx:rnd(-110,110),vy:rnd(-150,0),t:rnd(.25,.5),c:i%2?'#ffffff':'#bfe9fa'});if(s.n===s.items.length)good(s,'Squeaky clean and fresh!');return}}},
  draw(s){
    const q=s.q,hy=s.fy-128*q,cx=VW/2,p=F[GIRL],h=p.tall*q*1.550;G.fillStyle='#bfe9f5';G.fillRect(0,0,VW,VH);G.strokeStyle='#ffffffa0';G.lineWidth=2.500;for(let x=0;x<VW;x+=40){G.beginPath();G.moveTo(x,0);G.lineTo(x,s.fy);G.stroke()}for(let y=0;y<s.fy;y+=40){G.beginPath();G.moveTo(0,y);G.lineTo(VW,y);G.stroke()}G.fillStyle='#8fc7da';G.fillRect(0,s.fy-20,VW,VH);
    const top=Math.max(s.top+14,hy-112*q);line(G,'#aab4c4',7,[cx+70*q,top-20],[cx+70*q,top],[cx+14*q,top]);poly(G,'#8d97a8',[cx-20*q,top+13*q],[cx+20*q,top+13*q],[cx+11*q,top-2],[cx-11*q,top-2]);
    if(!calm)for(let i=0;i<16;i++){const a=(time*1.900+i*.31)%1,x=cx+((i*29)%72-36)*q;line(G,'#5fb8e8a0',3,[x,top+16*q+a*(hy-top+40*q)],[x,top+24*q+a*(hy-top+40*q)])}
    person(G,cx,hy+.71*h,h,p,{blink:s.n%3===1&&!s.ok,wow:s.fx>.15});
    // the curtain hides everything below her chin
    const cy=hy+.215*h,cw=Math.min(VW*.47,120*q);line(G,'#8d97a8',6,[cx-cw-8,cy],[cx+cw+8,cy]);box(G,cx-cw,cy,cw*2,s.fy-cy,6,'#ff9dbd');G.fillStyle='#ffffff38';for(let i=0;i<6;i++)G.fillRect(cx-cw+i*cw/3,cy,cw/6,s.fy-cy);for(let i=0;i<8;i++)critter(G,'duck',cx-cw+cw*(.22+(i%4)*.52),cy+(38+(i/4|0)*44)*q,.8*q);
    for(const o of s.items)if(o.on){const[x,y]=this.spot(s,o),f=calm?0:Math.sin(time*3+o.i)*2.500,r=(o.i<7?15:17)*q;oval(G,x,y+f,r,r,'#ffffffd0');oval(G,x,y+f,r*.82,r*.82,'#e3f6fd');oval(G,x-r*.35,y+f-r*.4,r*.24,r*.2,'#ffffff')}
    if(s.ok||s.t<2.200||s.fx>0)say(G,s.ok?'I smell like flowers!':s.n%2?'Hihihi!':'La la laaa!',cx+(s.ok?0:-50*q),Math.max(s.top+18,hy-(s.ok?64:70)*q));
  }},
/* 5 */{open(s){s.on={};const go=k=>b=>{if(s.on[k]||s.ok)return;s.on[k]=1;b.disabled=true;s.fx=.45;s.n++;sfx.get();confetti(s.gx||VW/2,s.fy-60*s.q,calm?0:14);if(s.n===4)good(s,`${nm(GIRL)} is ready for school!`)};tell(`${nm(0)} helps ${nm(GIRL)} get ready. Choose what to put on!`,[['uniform','Uniform'],['boots','Boots'],['hat','Hat'],['bag','Bag']].map(([k,name])=>({name,art:g=>wash(g,k),go:go(k)})))},
  draw(s){
    const q=s.q,p=F[GIRL],h=p.tall*q*1.350,gx=s.gx=VW/2+44*q,dx=VW/2-58*q,o=s.on;room('#ffd9ea','#d9a27a',s.hz);const w=Math.min(84,VW*.23);pane(VW*.18,Math.max(s.top+10,s.hz-w*1.700),w,1);
    box(G,VW*.68,s.hz-150*q,VW*.27,150*q,8,'#c9955c');line(G,'#a87440',3,[VW*.815,s.hz-146*q],[VW*.815,s.hz-4]);oval(G,VW*.795,s.hz-72*q,3.500,3.500,'#ffd23f');oval(G,VW*.835,s.hz-72*q,3.500,3.500,'#ffd23f');
    oval(G,gx,s.fy-4,50*q,10*q,'#ff9dbd');const L={fit:o.uniform?'school':'robe',c:o.uniform?SCHOOL:'#fff6fa',boots:o.boots?'#ffc93c':null,on:{hat:o.hat,pack:o.bag,towel:!o.hat&&!o.uniform}};
    const d=F[0];shade(dx,s.fy,24*q);person(G,dx,s.fy,d.tall*q*1.050,d,{wave:s.fx>0,cheer:!!s.ok});
    person(G,gx,s.fy-(s.ok&&!calm?Math.abs(Math.sin(time*7))*10:0),h*(1+(calm?0:Math.sin(s.fx/.45*Math.PI)*.05)),p,{look:L,cheer:s.fx>0||s.ok});
    if(s.ok)say(G,'I look so cool!',gx,Math.max(s.top+18,s.fy-h*1.120-26));else if(s.fx>0)say(G,'Arms up!',dx,Math.max(s.top+18,s.fy-d.tall*q*1.050-24));
  }},
/* 6 */{rest:1.400,open(s){const go=k=>()=>{if(s.ok)return;s.ride=k;good(s,k==='car'?'Let’s take the red car!':'Motorcycle! Helmets on, everybody.');k==='car'?sfx.honk():[0,.12,.24].forEach(t=>note(150+t*300,t,.2,'sawtooth',.06))};tell('How do we go to school today?',[{name:'Red car',art:g=>car(g,0,20,.42),go:go('car')},{name:'Motorcycle',art:g=>moto(g,0,23,.36),go:go('moto')}])},
  draw(s){
    const q=s.q,gy=s.hz;scene(G,THEMES[0],0,gy);house(G,VW/2,gy+2);G.fillStyle='#d9dbe2';G.fillRect(0,s.fy-42*q,VW,60*q);
    const m=F[1];person(G,VW/2-46*q,gy+12*q,m.tall*q*.8,m,{wave:1,wig:calm?0:Math.sin(time*8)*5});say(G,s.ok?'Be careful! Love you!':'Don’t forget your lunch!',VW/2-46*q,Math.max(s.top+18,gy+12*q-m.tall*q*.8-22));
    const go=s.ok?Math.max(0,s.ok-.5)**2*420:0,b=.72*q;if(!s.ok||s.ride==='car')car(G,VW*.26+go+(s.ok?VW*.1:0),s.fy-8*q,b,s.ok?[0,3,{n:2,look:pupil()}]:[],go/14);
    if(!s.ok){G.save();G.translate(VW*.76,s.fy-8*q);const keep=BIKE.splice(0);moto(G,0,0,b);BIKE.push(...keep);G.restore()}else if(s.ride==='moto')moto(G,VW*.45+go,s.fy-8*q,b*1.100,go/14);
  }},
/* 7 */{song:'drive',open(s){s.d=0;s.v=0;s.stop=0;s.items=[['hen',620],['duck',1250],['goat',1880]].map(([k,x])=>({k,x,off:0,wait:0}));tell(s.ride==='car'?`${nm(0)} drives, and everyone sings!`:`${nm(BOY)} sits in front and ${nm(GIRL)} sits at the back. Brrrmm!`)},
  tap(s){s.fx=.45;s.ride==='car'?sfx.honk():[0,.14].forEach(t=>note(620,t,.1,'square',.07));const o=s.items.find(o=>!o.off&&o.wait);if(o){o.off=.001;sfx.jump();tell(s.items.every(o=>o.off)?'Almost at school!':'Thank you, friends! Off we go.')}},
  draw(s,dt){
    const q=s.q,gy=s.hz,vx=VW*.33,b=(s.ride==='car'?.95:1.050)*q,next=s.items.find(o=>!o.off),gap=next?next.x-s.d:9e9,hold=next&&gap<118*b;
    if(hold){if(!next.wait)tell(next.k==='goat'?'A goat on the road! Tap to beep!':next.k==='hen'?'Chickens on the road! Tap to beep!':'Ducks on the road! Tap to beep!');next.wait+=dt;if(next.wait>7)this.tap(s)}
    s.v+=((hold?0:210)-s.v)*Math.min(1,dt*(hold?9:2.500));s.d+=s.v*dt;for(const o of s.items)if(o.off)o.off+=dt;
    if(s.d>2350&&!s.ok)good(s,'We are here! Sekolah alam!');
    scene(G,THEMES[0],s.d,gy);G.fillStyle='#7b8296';G.fillRect(0,gy+10*q,VW,s.fy-gy+40);G.fillStyle='#fffdf5';for(let i=-1;i<VW/70+1;i++)G.fillRect(((i*70-s.d)%(VW+140)+VW+140)%(VW+140)-70,(gy+10*q+s.fy)/2+6*q,36,5);
    const sx=vx+(2620-s.d);if(sx<VW+160)saung(sx,gy+8*q,.75*q);
    const bump=calm?0:Math.sin(s.d*.09)*1.500*Math.min(1,s.v/90)-(s.fx>0?Math.sin(s.fx/.45*Math.PI)*7:0),vy=s.fy-10*q+bump;
    const beasts=()=>{for(const o of s.items){const x=vx+o.x-s.d+20*b;if(x>VW+90||x<-140)continue;for(let i=0;i<(o.k==='goat'?1:3);i++){const u=o.off,far=u*150;critter(G,o.k,x+i*30*q+far*(i%2?.6:.3),s.fy-(4+i*11)*q-u*46*q,(o.k==='goat'?1.250:1.150)*q*Math.max(0,1-u*.32),calm?0:Math.abs(Math.sin(time*(u?15:4)+i))*(u?15:3)*q)}if(!o.off&&o.wait)say(G,{hen:'Bok bok bok!',duck:'Quack quack!',goat:'Mbeeek!'}[o.k],x+20*q,s.fy-(o.k==='goat'?100:72)*q)}};
    if(s.ride==='car')car(G,vx,vy,b,[0,3,{n:2,look:pupil()}],s.d/15);else moto(G,vx,vy,b,s.d/15,{cheer:!!s.ok});beasts();
    if(s.fx>0)say(G,s.ride==='car'?'Beep beep!':'Tin tin!',vx+20*q,vy-122*b);
  }},
/* 8 */{rest:5,open(s){s.items=[0,1,2,3].map(i=>({i,g:0,on:0}));tell('Welcome to sekolah alam, the nature school! Tap the soil to plant the garden.')},
  bed(s,o){return[VW/2+(o.i-1.500)*Math.min(84,VW*.225),s.fy-10*s.q]},
  tap(s,x,y){for(const o of s.items){const[a,b]=this.bed(s,o);if(!o.on&&near(x,y,a,b-16*s.q,50*Math.min(1.100,s.q))){o.on=1;s.n++;sfx.splash();note(520+s.n*110,.1,.15);if(s.n===4)good(s,`${nm(GIRL)} loves her school. Have a great day!`);return}}},
  draw(s,dt){
    const q=s.q,gy=s.hz-14*q;scene(G,THEMES[0],0,gy);saung(VW*.5,gy+8*q,1.050*q);
    const y1=gy+34*q,sm=q*.92,tc={name:'',tall:98,hair:'scarf',hairC:'#a9dfb0',skin:'#ecbb90',top:'#a87c50',dress:true},kid=(x,y,p,o)=>{shade(x,y,17*sm);person(G,x,y,p.tall*sm,p,o)},j=n=>s.ok&&!calm?Math.abs(Math.sin(time*7+n))*9:0;
    kid(VW*.5-14*q,y1-14*q,tc,{wave:1,wig:calm?0:Math.sin(time*6)*4});
    kid(VW*.5+36*q,y1-10*q,{...F[BOY],hair:'curly',skin:'#94603c',tall:76},{look:pupil(),cheer:s.ok});
    const gx=VW*.5+Math.min(VW*.34,86*q),d=F[0];kid(gx-8*q,y1-j(1),F[GIRL],{look:pupil({hat:1}),cheer:s.n>0&&s.t%1<.5||s.ok});
    const dx=VW*.5-Math.min(VW*.37,100*q),bye=s.ok>2.200?(s.ok-2.200)*-60:0;kid(dx+bye,y1,d,{wave:!!s.ok,wig:Math.sin(time*9)*5});kid(dx+32*q+bye,y1+6*q,F[BOY],{wave:!!s.ok,wig:Math.sin(time*10)*5});
    critter(G,'rabbit',VW*.93,y1+4*q,q,calm?0:Math.max(0,Math.sin(time*3))*10);critter(G,'hen',VW*.06,y1+10*q,q*.8,0);
    for(const o of s.items){const[x,y]=this.bed(s,o),w=Math.min(36,VW*.1);if(o.on)o.g=Math.min(1,o.g+dt*1.800);oval(G,x,y,w,11*q,'#7a4f30');oval(G,x,y-3,w*.86,7*q,'#94623c');
      if(!o.on){const a=calm?0:Math.sin(time*5+o.i)*3;G.globalAlpha=.9;line(G,'#fffdf5',4,[x,y-34*q+a],[x,y-16*q+a]);poly(G,'#fffdf5',[x-7,y-19*q+a],[x+7,y-19*q+a],[x,y-10*q+a]);G.globalAlpha=1}
      else{const u=o.g*(1+(o.g<1?Math.sin(o.g*Math.PI)*.25:0)),H=44*q*u;line(G,'#3f9a3a',4.500*q,[x,y-3],[x,y-H]);leaf(G,x+8*q*u,y-H*.4,7*q*u);leaf(G,x-8*q*u,y-H*.55,-7*q*u);if(o.i===0||o.i===3){for(let i=0;i<9;i++){const t=i*TAU/9;oval(G,x+Math.cos(t)*10*q*u,y-H+Math.sin(t)*10*q*u,5*q*u,5*q*u,o.i?'#ff8fb8':'#ffd23f')}oval(G,x,y-H,7*q*u,7*q*u,o.i?'#ffd23f':'#8a5a3a')}else for(const[a,b]of[[-9,8],[8,2],[-3,-5]])oval(G,x+a*q*u,y-H+b*q,6.500*q*u,6.500*q*u,o.i===1?'#e8453c':'#ff9f1c')}}
    if(s.ok){say(G,s.ok<2.200?'I love school!':'Bye bye!',gx-8*q,y1-F[GIRL].tall*sm*1.180-22);if(!calm)for(let i=0;i<5;i++){const a=(time*.4+i/5)%1;heart(G,gx-40+i*18,y1-(80+a*80)*q,6*(1-a)+2,'#ff6b86')}}
    else if(s.t<4)say(G,'Good morning, everyone!',VW*.5-14*q,y1-14*q-98*sm*1.030-20);
  }}
];
// The open bamboo hut of the nature school
function saung(x,y,q){
  G.save();G.translate(x,y);G.scale(q,q);
  box(G,-92,-16,184,14,4,'#c9955c');for(const a of[-84,-30,30,84])box(G,a-5,-96,10,96,4,'#d9b36a');for(const a of[-84,-30,30,84])for(const b of[-74,-46])box(G,a-6,b,12,3,1,'#b5893f');
  G.fillStyle='#e6c98a';G.fillRect(-80,-44,46,6);G.fillRect(34,-44,46,6);
  poly(G,'#a8763c',[-118,-88],[-52,-150],[52,-150],[118,-88]);poly(G,'#bf8a4a',[-104,-96],[-48,-146],[48,-146],[104,-96]);for(let i=-4;i<5;i++)line(G,'#94652f',2,[i*10,-146],[i*23,-92]);
  box(G,-66,-122,132,25,7,'#fffdf5');G.fillStyle='#2f7f48';G.font='800 17px ui-rounded,system-ui,sans-serif';G.textAlign='center';G.textBaseline='middle';G.fillText('Sekolah Alam',0,-108.500);G.restore();
}

/* ---------- ramen shop ---------- */
const FOOD=['Brown soup','Orange soup','Noodles','Egg','Corn','Seaweed','Fish cake','Greens'],SOUP=['#9a5a2c','#f0913a'],BOWLS=6;
function ing(g,k,x,y,q){
  g.save();g.translate(x,y);g.scale(q/10,q/10);
  if(k<2){line(g,'#8d97a8',2.4,[5,-3],[10,-10]);oval(g,-1,0,9,6.5,'#dfe5ee');oval(g,-1,-1.5,7.5,4,SOUP[k]);oval(g,-3,-2.5,2.4,1,'#ffffff70')}
  else if(k===2){for(let i=0;i<4;i++){g.strokeStyle=i%2?'#ffd873':'#f3bd45';g.lineWidth=2.2;g.beginPath();g.ellipse(0,0,9-i*2.1,7-i*1.7,i*.5,0,TAU);g.stroke()}}
  else if(k===3){oval(g,0,0,8.3,10.3,'#cdbf9f');oval(g,0,0,7.5,9.5,'#fffdf5');oval(g,.6,1,7,8.7,'#f1ead6');oval(g,0,0,6.8,8.7,'#fffdf5');oval(g,0,1.5,4.4,4.6,'#ff9f1c');oval(g,-1.3,0,1.4,1.4,'#ffd08a')}
  else if(k===4){for(const[a,b]of[[-6,1],[-2,-4],[3,-3],[6,2],[0,1],[-3,6],[3,6]])oval(g,a,b,2.9,2.6,'#ffd23f'),oval(g,a-.7,b-.8,1,.8,'#fff3b8')}
  else if(k===5){box(g,-7,-9,14,18,1.5,'#1f4d3a');for(const a of[-4,0,4])line(g,'#2f6b52',.9,[a,-7],[a,7])}
  else if(k===6){oval(g,0,0,10.4,10.4,'#cdbf9f');const p=[];for(let i=0;i<24;i++){const t=i*TAU/24,o=i%2?8:9.6;p.push([Math.cos(t)*o,Math.sin(t)*o])}poly(g,'#fffdf5',...p);g.strokeStyle='#ff6f91';g.lineWidth=1.9;g.lineCap='round';g.beginPath();for(let t=0;t<10;t+=.3){const o=.6+t*.55;g.lineTo(Math.cos(t)*o,Math.sin(t)*o)}g.stroke()}
  else{for(const a of[-4,0,4])line(g,'#8ccf6a',2.4,[a,8],[a*.7,0]);oval(g,-5,-2,4.5,5.5,'#37a04a');oval(g,5,-2,4.5,5.5,'#2f9150');oval(g,0,-4,5,6,'#45b558')}
  g.restore();
}
// y is the table under the bowl; have = list of food numbers already inside
function bowl(g,x,y,s,have){
  g.save();g.translate(x,y);g.scale(s,s);oval(g,0,0,60,9,'#24324f33');
  const has=k=>have.includes(k);
  if(has(5)){g.save();g.translate(40,-66);g.rotate(.2);ing(g,5,0,0,24);g.restore()}
  oval(g,0,-50,70,20,'#c93a31');oval(g,0,-50,64,16.500,'#7f1d1a');
  const so=has(0)?0:has(1)?1:-1;if(so>=0){oval(g,0,-48,61,14.500,SOUP[so]);oval(g,-22,-54,16,3,'#ffffff40')}
  if(has(2)){g.lineCap='round';for(let i=0;i<7;i++){g.strokeStyle=i%2?'#ffd873':'#f3bd45';g.lineWidth=5;g.beginPath();g.moveTo(-46+i*3,-50+i);g.bezierCurveTo(-20,-64+i*4,12,-36-i*3,46-i*3,-50+i*.8);g.stroke()}}
  if(has(7))ing(g,7,-12,-60,15);if(has(3)){ing(g,3,-36,-54,15)}if(has(6))ing(g,6,12,-54,14);if(has(4))ing(g,4,36,-50,13);
  g.beginPath();g.moveTo(-70,-50);g.bezierCurveTo(-66,-16,-40,-4,-24,-2);g.lineTo(24,-2);g.bezierCurveTo(40,-4,66,-16,70,-50);g.bezierCurveTo(52,-26,-52,-26,-70,-50);g.fillStyle='#e8453c';g.fill();
  g.save();g.clip();g.fillStyle='#24324f1f';g.fillRect(24,-60,60,70);g.strokeStyle='#fffdf5';g.lineWidth=4;g.beginPath();g.moveTo(-70,-32);g.quadraticCurveTo(0,-2,70,-32);g.stroke();g.restore();
  box(g,-25,-4,50,7,3,'#b5322a');g.restore();
}
let chef=2,ramenLevel=0;
const EAT0=.35,BITE=1.15,EAT1=EAT0+BITE*3;
// One mouthful, u from 0 to 1: chopsticks lift the noodles from the bowl, then the noodles slide up into the mouth
function mouthful(g,u,mx,my,bx,by,k,p,sx,sy){
  const ease=v=>v*v*(3-2*v),lift=ease(Math.min(1,u/.38)),suck=Math.max(0,Math.min(1,(u-.42)/.42)),back=ease(Math.max(0,(u-.86)/.14));
  const hx=mx+5*k,hy=my+11*k,tx=bx+12*k+(hx-bx-12*k)*lift*(1-back)+0,ty=by+(hy-by)*lift*(1-back);
  if(u<.86){
    const low=by+4*k-(by+4*k-my)*suck,inMouth=u>.38;
    for(let i=-2;i<3;i++){
      const wob=calm?0:Math.sin(time*(suck?26:9)+i*1.7)*(suck?3:1.6)*k,x=tx+i*2.6*k,end=Math.max(low,my+1);
      g.strokeStyle=i%2?'#f3bd45':'#ffd873';g.lineWidth=2.8*k;g.lineCap='round';g.beginPath();
      if(inMouth){g.moveTo(mx+i*1.1*k,my);if(end>ty){g.quadraticCurveTo(x,my+2*k,x,ty);g.quadraticCurveTo(x+wob,(ty+end)/2,x+wob*.6-4*k,end)}else g.lineTo(mx+i*1.6*k+wob*.4,end)}
      else{g.moveTo(x,ty-2*k);g.quadraticCurveTo(x+wob,(ty+low)/2,x+wob*.5-3*k,low)}
      g.stroke();
    }
    if(suck>0&&suck<1&&!calm)for(let i=0;i<4;i++){const a=(time*3+i*.25)%1;oval(g,mx+(i%2?1:-1)*(8+a*16)*k,my+(2+a*a*20-a*8)*k,1.500*k,1.900*k,'#f0a84b')}
  }
  // right arm, hand and two chopsticks
  const ax=tx+30*k,ay=ty-9*k;
  line(g,p.top,8*k,[sx,sy],[Math.max(sx+14*k,ax+3*k),Math.max(sy+10*k,ay+16*k)],[ax+2*k,ay+4*k]);
  const gap=u<.12||u>.86?3.2:1.3;
  line(g,'#8a3b1e',2.500*k,[tx-3*k,ty-gap*k],[tx+48*k,ty-19*k]);line(g,'#b5532c',2.500*k,[tx-3*k,ty+gap*k],[tx+49*k,ty-13*k]);
  oval(g,ax,ay,5.500*k,5*k,p.skin);oval(g,ax-3*k,ay-3*k,2.600*k,2*k,p.skin);
}
$('food').replaceChildren(...FOOD.map((n,k)=>{const b=document.createElement('button');b.append(document.createElement('canvas'),n);b.onclick=()=>addFood(k);return b}));
const layFood=()=>$('food').querySelectorAll('canvas').forEach((c,k)=>small(c,(g,w,h)=>ing(g,k,w/2,h/2,w*.4)));
function startRamen(){game={served:0,miss:0,who:-1,queue:[],have:[],order:[],t:0,phase:'in',shake:0};show('ramen');layFood();nextGuest()}
function nextGuest(){
  const s=game;if(!s.queue.length)s.queue=shuffle([0,1,2,3].filter(i=>i!==chef));
  s.who=s.queue.pop();s.have=[];s.phase='in';s.t=0;
  const n=Math.min(4,1+Math.floor((s.served+ramenLevel*2)/2));
  s.order=[Math.random()<.5?0:1,2,...shuffle([3,4,5,6,7]).slice(0,n)];hud(`${s.served} of ${BOWLS} bowls`);
}
function addFood(k){
  const s=game;if(mode!=='ramen'||!s||s.phase!=='cook'||s.have.includes(k))return;
  if(!s.order.includes(k)){s.miss++;s.shake=.4;sfx.no();return}
  s.have.push(k);sfx.get();if(s.have.length===s.order.length){s.phase='eat';s.t=0;s.bites=0;s.served++;hud(`${s.served} of ${BOWLS} bowls`)}
}
function ramen(dt){
  const s=game;s.t+=dt;s.shake=Math.max(0,s.shake-dt);
  if(s.phase==='in'&&s.t>.7){s.phase='cook';s.t=0;sfx.hello(s.who)}
  if(s.phase==='eat'&&s.bites<3&&s.t>EAT0+s.bites*BITE+BITE*.42){s.bites++;sfx.slurp()}
  if(s.phase==='eat'&&s.t>EAT1+1.3){if(s.served>=BOWLS){ramenLevel++;return finish(s.miss<3?3:s.miss<8?2:1,'Everyone is full!',`${F[chef].name} cooked ${BOWLS} bowls of ramen.`,startRamen)}nextGuest()}
  const dock=($('food').getBoundingClientRect().top||VH*.7*K)/K,wide=VW>VH,desk=dock-(wide?72:104),mid=VW/2,sz=Math.max(.7,Math.min(1.5,(desk-(wide?92:150))/104));
  // the shop
  G.fillStyle='#ffdf9e';G.fillRect(0,0,VW,VH);for(let i=0;i<VW/46+1;i++){G.fillStyle='#f6cf83';G.fillRect(i*46,0,3,desk)}
  box(G,-5,desk*.52,VW+10,8,0,'#b8713d');for(let i=0;i<VW/40;i++){const x=i*40+18,k=i%4;if(k===0)box(G,x-9,desk*.52-30,18,30,4,'#7fb7c9');else if(k===1)bowl(G,x,desk*.52,.2,[]);else if(k===2)box(G,x-7,desk*.52-22,14,22,3,'#e8453c');else oval(G,x,desk*.52-9,10,9,'#35b36b')}
  const cw=Math.max(60,VW/Math.round(VW/74)),cy=wide?46:84;for(let i=0;i<VW/cw;i++){G.fillStyle='#2b4c9b';G.beginPath();G.moveTo(i*cw+2,0);G.lineTo((i+1)*cw-2,0);G.lineTo((i+1)*cw-3,cy);G.quadraticCurveTo((i+.5)*cw,cy+7,i*cw+3,cy);G.fill()}
  // chef on the left, guest on the right
  const cx=mid-Math.min(110,VW*.29),gx=mid+Math.min(110,VW*.27)+(s.phase==='in'?(1-Math.min(1,s.t/.7))*220:0)+(s.phase==='eat'&&s.t>EAT1+.8?(s.t-EAT1-.8)*480:0),eat=s.phase==='eat',c=F[chef],p=F[s.who];
  const bob=n=>calm?0:Math.abs(Math.sin(time*n))*6,q=c.tall*sz,ch=desk+26*sz;
  person(G,cx,ch-(eat?bob(7):0),q,c,{cheer:eat,wave:!eat&&s.t<1&&s.phase==='cook'});
  if(c.hair!=='scarf'){const k=q/100,y=ch-(eat?bob(7):0);G.save();G.beginPath();G.ellipse(cx,y-71*k,25.500*k,24*k,0,0,TAU);G.clip();G.fillStyle='#fffdf5';G.fillRect(cx-30*k,y-88*k,60*k,8*k);oval(G,cx,y-84*k,3.500*k,3.500*k,'#e8453c');G.restore()}
  const bs=wide?.72:1,pk=p.tall*sz/100,lifted=Math.max(0,Math.min(24,ch-56*pk-(desk-50*bs))),gy=ch-lifted,bite=eat&&s.t>EAT0&&s.t<EAT1,u=bite?((s.t-EAT0)/BITE)%1:0,done=eat&&s.t>=EAT1;
  person(G,gx,gy-(s.phase==='in'?bob(12):0)-(done?bob(9):0),p.tall*sz,p,{noArm:bite,wow:bite&&u>.3&&u<.86,chew:bite&&(u>=.86||u<.22&&s.t>EAT0+BITE)?time*16:null,blink:bite&&u>.42&&u<.86,cheer:done});
  // counter
  box(G,-5,desk,VW+10,VH,0,'#a55f30');box(G,-5,desk,VW+10,16,0,'#d58f52');for(let i=0;i<VW/64+1;i++)box(G,i*64,desk+22,2,VH,0,'#8f4f26');
  const by=dock-(wide?14:20),slide=eat?Math.min(1,s.t*3):0,bx=mid+(gx-mid)*slide+(s.shake&&!calm?Math.sin(s.shake*50)*7:0),ry=by-slide*(by-desk-4-50*bs);
  bowl(G,bx,ry,bs,s.have.filter(k=>!eat||k<2||(k===2?s.t<EAT0+BITE*2.42:s.have.filter(q=>q>2).indexOf(k)>=(s.t<EAT0?0:Math.floor((s.t-EAT0)/BITE*1.4)))));
  if(!calm&&!eat&&s.have.some(k=>k<2))for(let i=-1;i<2;i++){G.globalAlpha=.55;line(G,'#ffffff',4,...[0,1,2,3,4].map(j=>[bx+i*24+Math.sin(time*3+j+i)*5,ry-84*bs-j*9]));G.globalAlpha=1}
  if(eat){if(bite)mouthful(G,u,gx,gy-56*pk,bx,ry-51*bs,Math.min(pk,1.35),p,gx+13*pk,gy-45*pk);if(done)say(G,'Yummy!',gx,gy-p.tall*sz-30)}
  else{
    const w=s.order.length*36+18,x=Math.max(8,Math.min(VW-w-8,gx-w/2)),y=Math.max(cy+12,gy-p.tall*sz-68);
    box(G,x,y,w,46,18,'#fffdf5');poly(G,'#fffdf5',[gx-9,y+44],[gx+9,y+44],[gx,y+58]);
    s.order.forEach((k,i)=>{const a=x+27+i*36,on=s.have.includes(k);G.globalAlpha=on?.35:1;ing(G,k,a,y+23,14);G.globalAlpha=1;if(on){oval(G,a+8,y+33,8,8,'#35b36b');line(G,'#fff',2.500,[a+4,y+33],[a+7,y+36],[a+12,y+30])}});
  }
}

/* ---------- toy car track ---------- */
const KINDS=[['racer','Racer'],['hatch','March'],['truck','Big wheels']],STICK=[['flames','Flames'],['stripes','Stripes'],['star','Star'],['bolt','Lightning'],['none','Plain']],PAINT=['#e3262b','#ff8a2b','#ffc21e','#35b36b','#2f6fde','#8b5fd0','#ff6fa5','#3b4a75'];
let T0={kind:'racer',c:'#e3262b',st:'flames'};
try{const q=JSON.parse(localStorage.getItem('toy')||'null');if(q){if(KINDS.some(k=>k[0]===q.kind))T0.kind=q.kind;if(PAINT.includes(q.c))T0.c=q.c;if(STICK.some(k=>k[0]===q.st))T0.st=q.st}}catch{}
function garage(){
  const set=(k,v)=>{T0[k]=v;try{localStorage.setItem('toy',JSON.stringify(T0))}catch{}sfx.tap();garage()};
  small($('toyLook'),(g,w,h)=>{oval(g,w/2,h-14,92,9,'#24324f22');toy(g,w/2,h-14,1.15,T0)});
  const fill=(id,list,k,paint)=>$(id).replaceChildren(...list.map(([v,t])=>{const b=document.createElement('button');if(paint){b.style.background=v;b.setAttribute('aria-label',t)}else b.textContent=t;b.setAttribute('aria-pressed',T0[k]===v);b.onclick=()=>set(k,v);return b}));
  fill('toyKind',KINDS,'kind');fill('toySt',STICK,'st');fill('toyC',PAINT.map((c,i)=>[c,'Colour '+(i+1)]),'c',true);
}
// Each circuit is a list of pieces. icon = a short version for the picture on its button
const CIRCUITS=[
  {name:'Big loops',map:'F P F L F F P F B F F P F L L F F P F B F',icon:'f L f B f'},
  {name:'Roller hills',map:'F P F H F P F L F U F P F D F H F P F H F L F P F',icon:'f H f L f'},
  {name:'Mega circuit',map:'F P F L L L F F P F H F P F B F U F L F P F D F F P F B B F P F H F L F P F L L F',icon:'f L L L f B f'},
  {name:'Non-stop',map:'F P F L F H F P F B F F P F L L F U F P F D F',icon:'f L f B f L f',endless:true}];
let way=0;
function buildTrack(map,icon){
  const P=[],pads=[];let x=0,y=0;const add=(a,b,up=1)=>P.push([a,b,up]),flat=l=>{for(let i=0;i<l;i+=8){x+=8;add(x,y)}};
  const slope=(to,l)=>{const a=x,b=y;for(let i=1;i<=50;i++){const u=i/50;add(a+u*l,b+(to-b)*(1-Math.cos(u*Math.PI))/2)}x=a+l;y=to};
  const loop=R=>{const c=x,h=y;for(let i=1;i<=60;i++){const t=i/60*TAU;add(c+R*Math.sin(t)+34*i/60,h-R+R*Math.cos(t),0)}x=c+34};
  if(!icon){y=-150;add(-90,y);flat(60);slope(0,300);flat(60)}else add(0,0);
  const from=P.length-1;
  for(const m of map.split(' ')){
    if(m==='F')flat(110);else if(m==='f')flat(50);else if(m==='L')loop(74);else if(m==='B')loop(96);
    else if(m==='P'){flat(40);pads.push(P.length-1);flat(40)}
    else if(m==='H'){const b=x,h=y;for(let i=1;i<=120;i++)add(b+i*4,h-34+34*Math.cos(i/120*TAU*3));x=b+480}
    else if(m==='U')slope(-120,280);else if(m==='D')slope(0,280);
  }
  const to=P.length-1;
  if(!icon){flat(60);const q=x,h=y;for(let i=1;i<=24;i++){const u=i/24;add(q+u*170,h-80*u*u)}}
  const L=[0];for(let i=1;i<P.length;i++)L[i]=L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
  return{P,L,from,to,len:L[L.length-1],pads:pads.map(i=>({s:L[i],hit:0})),end:P[P.length-1]};
}
function onTrack(k,d){let a=0,b=k.L.length-1;while(b-a>1){const m=(a+b)>>1;k.L[m]<=d?a=m:b=m}const u=Math.max(0,Math.min(1,(d-k.L[a])/(k.L[b]-k.L[a]))),p=k.P[a],q=k.P[b];return[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,Math.atan2(q[1]-p[1],q[0]-p[0])]}
function circuitOpen(){
  show('circuit');$('ways').replaceChildren(...CIRCUITS.map((w,i)=>{const b=document.createElement('button');b.append(document.createElement('canvas'),w.name);b.onclick=()=>{way=i;sfx.tap();startTrack()};return b}));
  $('ways').querySelectorAll('canvas').forEach((c,i)=>small(c,(g,w,h)=>{const p=buildTrack(CIRCUITS[i].icon,true).P,xs=p.map(q=>q[0]),a=Math.min(...xs),z=Math.max(...xs),k=Math.min((w-12)/(z-a),(h-14)/196),q=p.map(([x,y])=>[w/2+(x-(a+z)/2)*k,h-8+y*k]);line(g,'#d9640e',6,...q);line(g,'#ff8a2b',4,...q)}));
}
function startTrack(){
  const w=CIRCUITS[way],k=buildTrack(w.map);
  if(w.endless){k.P.length=k.to+1;k.L.length=k.to+1;k.len=k.L[k.to];k.lap=k.len-k.L[k.from];k.dx=k.P[k.to][0]-k.P[k.from][0]}
  game={k,endless:!!w.endless,laps:0,lapT:0,got:0,phase:'ready',d:105,hold:-1,pow:0,v:0,u:0,spin:0,want:0,flips:0,t:0,cam:-120};show('track');starHud(0);
}
function trackDown(){
  const s=game;if(!s)return;
  if(s.phase==='ready'){s.phase='hold';s.hold=0;return}
  if(s.phase==='go'){const p=s.k.pads.find(p=>!p.hit&&Math.abs(p.s-s.d)<120);if(p){p.hit=1;s.v=Math.min(640,s.v+130);s.got++;starHud(s.got);sfx.get();sfx.whoosh()}}
  if(s.phase==='fly'&&s.u<.8&&s.want-s.spin<2.6){s.want+=TAU;s.flips++;sfx.jump();if(s.flips<3){s.got++;starHud(s.got)}}
}
function trackUp(){const s=game;if(mode!=='track'||!s||s.phase!=='hold')return;s.pow=Math.max(.2,power(s));s.phase='go';s.v=330+s.pow*170;if(s.pow>.75){s.got++;starHud(s.got)}sfx.whoosh()}
const power=s=>{const u=(s.hold/1.1)%2;return u<1?u:2-u};
function track(dt){
  const s=game,k=s.k,gy=VH*(VW>VH?.8:.7),[ex,ey]=k.end,box0=ex+430;s.t+=dt;
  if(s.phase==='hold')s.hold+=dt;
  let x,y,a;
  if(s.phase==='go'){s.v=Math.max(300,s.v-45*dt);s.d+=s.v*dt;s.lapT=Math.max(0,s.lapT-dt);
    if(s.endless){if(s.d>=k.len){s.d-=k.lap;s.cam-=k.dx;s.laps++;s.lapT=1.6;k.pads.forEach(p=>p.hit=0);sfx.honk()}}
    else if(s.d>=k.len-60){s.phase='fly';s.u=0}}
  const top=Math.min(gy-150,110+s.pow*110);
  if(s.phase==='fly'){s.u+=dt/1.9;s.spin=Math.min(s.want,s.spin+dt*9.5);if(s.u>=1){s.phase='box';s.t=0;sfx.win();confetti((box0-s.cam),gy-60,calm?0:45)}}
  if(s.phase==='box'&&s.t>1.8){const q=s.got/(k.pads.length+3);return finish(q>.6?3:q>.3?2:1,'Into the toy box!',`Your car won ${s.got} stars on ${CIRCUITS[way].name}.`,circuitOpen)}
  if(s.phase==='fly'||s.phase==='box'){const u=Math.min(1,s.u),[fx,fy]=onTrack(k,k.len-60);x=fx+(box0-fx)*u;y=fy+(-44-fy)*u-4*top*u*(1-u);a=(-.7+1.1*u)*(1-u*u)-s.spin}
  else{[x,y,a]=onTrack(k,s.d);if(s.phase==='hold')x-=power(s)*26}
  const aim=x-VW*(s.phase==='box'?.55:.36);s.cam+=(aim-s.cam)*Math.min(1,dt*(s.phase==='ready'?20:7));
  const X=v=>v-s.cam,far=s.cam+(s.laps*k.dx||0);
  // the playroom
  G.fillStyle='#8fd6cf';G.fillRect(0,0,VW,gy);const w1=((-far*.3)%420+420)%420;
  for(let i=-1;i<VW/420+1;i++){const a=w1+i*420;box(G,a+60,gy-330,120,130,8,'#fffdf5');box(G,a+68,gy-322,104,114,4,'#bfe9fa');oval(G,a+140,gy-292,14,14,'#ffe27a');box(G,a+117,gy-322,6,114,0,'#fffdf5');box(G,a+68,gy-268,104,6,0,'#fffdf5');for(let j=0;j<3;j++)star(G,a+240+j*56,gy-290+(j%2)*46,13,'#ffffff80')}
  box(G,-5,gy-22,VW+10,22,0,'#fffdf5');G.fillStyle='#dfa05f';G.fillRect(0,gy,VW,VH);for(let i=0;i<8;i++)box(G,0,gy+14+i*i*5+i*14,VW,2,0,'#c6874a');
  const w2=((-far*.65)%520+520)%520,cs=['#ff6250','#ffd23f','#2f6fde','#35b36b'];
  for(let i=-1;i<VW/520+1;i++){const a=w2+i*520;for(let j=0;j<4;j++)box(G,a+40+(j===3?22:j*44),gy-(j===3?84:42),40,40,6,cs[j]),box(G,a+50+(j===3?22:j*44),gy-(j===3?74:32),20,20,4,'#ffffff55');for(let j=0;j<4;j++)box(G,a+300+(j%2)*8,gy-18-j*18,96,17,4,cs[(j+2)%4]),box(G,a+308+(j%2)*8,gy-13-j*18,60,4,2,'#ffffff90')}
  // supports and the orange track
  // an endless circuit is drawn again before and after itself, so the join never shows
  const lap=s.endless?k.P.slice(k.from):[],shift=d=>lap.map(([p,q,o])=>[p+d,q,o]),all=s.endless?[...(s.laps?shift(-k.dx):k.P.slice(0,k.from)),...lap,...shift(k.dx)]:k.P;
  for(let i=0;i<all.length;i+=14){const[p,q,o]=all[i];if(o&&q<-14){const a=X(p);if(a>-20&&a<VW+20){box(G,a-4,gy+20+q,8,-q,2,'#2f6fde');box(G,a-13,gy+16,26,7,3,'#24559f')}}}
  const pts=[];all.forEach(([p,q])=>{const a=X(p);if(a>-220&&a<VW+220)pts.push([a,gy+20+q])});
  if(pts.length>1){line(G,'#d9640e',13,...pts);line(G,'#ff8a2b',9,...pts);line(G,'#ffc48a',2,...pts)}
  for(const p of k.pads){const[a,b]=onTrack(k,p.s),z=X(a);if(z<-90||z>VW+90)continue;box(G,z-34,gy+11+b,68,11,4,p.hit?'#b9ec7a':'#ffe14a');for(let j=-1;j<2;j++)poly(G,'#24324f',[z+j*18-5,gy+13+b],[z+j*18+5,gy+16.500+b],[z+j*18-5,gy+20+b]);if(!p.hit&&s.phase==='go'&&p.s>s.d-60&&p.s-s.d<230)say(G,'Tap!',z,gy-92+b)}
  // toy box, car, front of the box
  const bx=s.endless?1e6:X(box0),by=gy+26;if(bx<VW+160){box(G,bx-88,by-84,176,60,8,'#6b46b8');for(let i=0;i<9;i++)oval(G,bx-72+i*18,by-66+(i%2)*6,14,14,cs[i%4])}
  G.save();G.translate(X(x),gy+16+y);if(s.phase==='fly')G.translate(0,-22);G.rotate(a);toy(G,0,s.phase==='fly'?22:0,.56,T0,s.d/8+s.u*20);G.restore();
  if(bx<VW+160){box(G,bx-94,by-58,188,66,10,'#8b5fd0');box(G,bx-94,by-58,188,10,5,'#a98be0');star(G,bx,by-20,19,'#ffd23f')}
  if(s.lapT>0)say(G,`Lap ${s.laps+1}!`,X(x),gy+y-78);
  if(s.phase==='ready')say(G,'Hold, then let go!',X(x)+40,gy+y-72);
  if(s.phase==='hold'){const u=power(s),a=X(x)-26,h=110;box(G,a,gy+y-170,24,h,12,'#fffdf5');box(G,a+4,gy+y-166,16,(h-8)*.25,8,'#35b36b');const f=(h-8)*u;box(G,a+4,gy+y-166+(h-8)-f,16,Math.max(8,f),8,u>.75?'#1f9a55':'#ff8a2b');if(u>.75)say(G,'Go!',a+70,gy+y-150)}
  if(s.phase==='fly'&&s.u<.7)say(G,s.flips?`${s.flips} flip${s.flips>1?'s':''}!`:'Tap to flip!',X(x),Math.max(100,gy+y-90));
}
const garageOpen=()=>{show('garage');garage()};

/* ---------- ngaji: the letters with fathah, in Iqro' order ---------- */
const HIJAI=[['ا','a'],['ب','ba'],['ت','ta'],['ث','tsa'],['ج','ja'],['ح','ḥa'],['خ','kho'],['د','da'],['ذ','dza'],['ر','ro'],['ز','za'],['س','sa'],['ش','sya'],['ص','sho'],['ض','dho'],['ط','tho'],['ظ','zho'],['ع','‘a'],['غ','gho'],['ف','fa'],['ق','qo'],['ك','ka'],['ل','la'],['م','ma'],['ن','na'],['و','wa'],['ه','ha'],['ي','ya']].map(([c,l])=>({ar:c+'\u064e',la:l}));
let known=5,at=0,quiz=null,playing=null,recorder=null;
try{const n=parseInt(localStorage.getItem('ngaji'),10);if(n>=5&&n<=28)known=n}catch{}
// Family recordings stay in this phone's own storage
const store=(m,f)=>new Promise((ok,no)=>{const q=indexedDB.open('ngaji',1);q.onupgradeneeded=()=>q.result.createObjectStore('voice');q.onerror=()=>no(q.error);q.onsuccess=()=>{const t=q.result.transaction('voice',m),a=f(t.objectStore('voice'));t.oncomplete=()=>{q.result.close();ok(a.result)};t.onerror=t.onabort=()=>{q.result.close();no(t.error)}}});
const voices=new Map();
const loadVoice=async i=>{if(voices.has(i))return voices.get(i);let b=null;try{const d=await store('readonly',o=>o.get(i));if(d instanceof ArrayBuffer){wake();if(ac)b=await ac.decodeAudioData(d.slice(0))}}catch{}voices.set(i,b);return b};
const arabic=()=>{try{return speechSynthesis.getVoices().find(v=>/^ar\b/i.test(v.lang))}catch{return null}};
try{speechSynthesis.getVoices()}catch{}
async function sayLetter(i){
  try{playing&&playing.stop()}catch{}playing=null;try{speechSynthesis.cancel()}catch{}
  if(mute)return 'Sound is off. Turn it on at the top.';
  hush(1.500);wake();const b=await loadVoice(i);
  if(b&&ac){const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);n.start();playing=n;return 'Our own voice'}
  const v=arabic();if(v){const u=new SpeechSynthesisUtterance(i?HIJAI[i].ar:'أَ');u.voice=v;u.lang=v.lang;u.rate=.7;speechSynthesis.speak(u);return 'Phone voice. Record yours for the best sound.'}
  return 'No voice yet. Record yours below.';
}
const view=v=>{for(const k of['ngAll','ngOne','ngQuiz'])$(k).hidden=k!==v;$(v).parentNode.scrollTop=0};
function ngajiHome(){
  stopRec();quiz=null;show('ngaji');view('ngAll');
  $('ngGrid').replaceChildren(...HIJAI.map((h,i)=>{const b=document.createElement('button');b.lang='ar';b.translate=false;b.textContent=h.ar;b.setAttribute('aria-label',h.la);if(i<known)b.className='new';b.onclick=()=>openLetter(i);return b}));
}
async function openLetter(i){
  stopRec();at=(i+28)%28;const n=at;view('ngOne');$('ngBig').textContent=HIJAI[n].ar;$('ngBig').setAttribute('aria-label','Hear '+HIJAI[n].la);$('ngLatin').textContent=HIJAI[n].la;$('ngNote').textContent='';
  const t=await sayLetter(n);if(at===n){$('ngNote').textContent=t;$('ngDel').disabled=!voices.get(n);$('ngDel').style.opacity=voices.get(n)?1:.4}
}
function stopRec(){if(recorder&&recorder.state!=='inactive')recorder.stop()}
async function record(){
  if(recorder){stopRec();return}
  const n=at,note=t=>{$('ngNote').textContent=t};
  if(!navigator.mediaDevices||!window.MediaRecorder)return note('This phone cannot record here.');
  try{playing&&playing.stop()}catch{}try{speechSynthesis.cancel()}catch{}
  let mic;try{note('Allow the microphone to record.');mic=await navigator.mediaDevices.getUserMedia({audio:true})}catch{return note('No microphone. Recording needs the installed app and your permission.')}
  if(mode!=='ngaji'||$('ngOne').hidden||at!==n||recorder){mic.getTracks().forEach(t=>t.stop());return}
  const bits=[],r=recorder=new MediaRecorder(mic),end=setTimeout(stopRec,3000);
  r.ondataavailable=e=>e.data.size&&bits.push(e.data);
  r.onstop=async()=>{clearTimeout(end);mic.getTracks().forEach(t=>t.stop());recorder=null;$('ngRec').textContent='Record voice';$('ngRec').classList.remove('on');
    try{const d=await new Blob(bits,{type:r.mimeType}).arrayBuffer();wake(true);await ac.decodeAudioData(d.slice(0));await store('readwrite',o=>o.put(d,n));voices.delete(n);try{navigator.storage.persist()}catch{}if(mode==='ngaji'&&at===n&&!$('ngOne').hidden)openLetter(n)}catch{note('That did not save. Please try again.')}};
  wake(true);r.start();$('ngRec').textContent='Stop';$('ngRec').classList.add('on');note(`Say “${HIJAI[n].la}” now`);
}
const ROUND=8;
function startQuiz(){
  stopRec();show('ngaji');view('ngQuiz');
  const fresh=[...Array(known).keys()].slice(-5),rest=shuffle([...Array(known).keys()].filter(i=>!fresh.includes(i))),list=[...fresh,...rest].slice(0,ROUND);
  while(list.length<ROUND)list.push(fresh[list.length%5]);
  shuffle(list);for(let i=1;i<ROUND;i++)if(list[i]===list[i-1]){const j=list.findIndex((v,k)=>v!==list[i]&&list[k-1]!==list[i]&&list[k+1]!==list[i]&&list[i-1]!==v&&list[i+1]!==v);if(j>=0)[list[i],list[j]]=[list[j],list[i]]}
  quiz={list,n:0,miss:0,wait:false};question();
}
function question(){
  const q=quiz,w=q.list[q.n];q.wait=false;$('ngAsk').textContent=`Find “${HIJAI[w].la}”`;$('ngTell').textContent=`${q.n+1} of ${ROUND}`;
  const opts=shuffle([w,...shuffle([...Array(known).keys()].filter(i=>i!==w)).slice(0,3)]);
  $('ngPick').replaceChildren(...opts.map(i=>{const b=document.createElement('button');b.lang='ar';b.translate=false;b.textContent=HIJAI[i].ar;b.onclick=()=>choose(b,i);return b}));
  sayLetter(w);
}
function choose(b,i){
  const q=quiz;if(!q||q.wait||b.classList.contains('no'))return;const w=q.list[q.n];
  if(i!==w){q.miss++;b.classList.add('no');$('ngTell').textContent=`That is “${HIJAI[i].la}”. Try another one.`;sayLetter(i);return}
  q.wait=true;b.classList.add('yes');$('ngTell').textContent=`Yes, “${HIJAI[w].la}”!`;sfx.yeay();hush(1.300);confetti(VW/2,VH*.3,calm?0:30);
  setTimeout(()=>{if(quiz!==q||mode!=='ngaji')return;q.n++;if(q.n<ROUND)return question();
    const more=known<28&&q.miss<=4;if(more){known=Math.min(28,known+3);try{localStorage.setItem('ngaji',known)}catch{}}
    quiz=null;finish(q.miss<2?3:q.miss<6?2:1,'Masya Allah!',more?'You read them well. New letters are ready.':'You found all the letters. Let’s read them again.',startQuiz)},1600);
}
$('ngPlay').onclick=()=>startQuiz();$('ngBack').onclick=ngajiHome;$('ngNext').onclick=()=>openLetter(at+1);$('ngPrev').onclick=()=>openLetter(at-1);
$('ngBig').onclick=async()=>{const n=at,t=await sayLetter(n);if(at===n&&!recorder)$('ngNote').textContent=t};$('ngHear').onclick=()=>quiz&&sayLetter(quiz.list[quiz.n]);$('ngRec').onclick=record;
$('ngDel').onclick=async()=>{const n=at;if(!voices.get(n))return;try{await store('readwrite',o=>o.delete(n))}catch{}voices.delete(n);openLetter(n)};

/* ---------- zombie uncle ---------- */
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const heart=(g,x,y,q,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y+q);g.bezierCurveTo(x-q*1.7,y-q*.2,x-q*.8,y-q*1.3,x,y-q*.4);g.bezierCurveTo(x+q*.8,y-q*1.3,x+q*1.7,y-q*.2,x,y+q);g.fill()};
// Uncle faces left, 100 units tall. green 1 = zombie, 0 = himself again
function uncle(g,x,y,h,o={}){
  const k=h/100,z=o.green||0,skin=o.hot?'#f0624d':mix('#e0a878','#93cf72',z),dim=o.hot?'#d1432f':mix('#c98f60','#6fae58',z),w=o.walk==null?0:Math.sin(o.walk),cl=['#f7fbff','#5b9be0'];
  g.save();g.translate(x,y);g.scale(k,k);if(o.spin){g.translate(0,-45);g.rotate(o.spin);g.translate(0,45)}if(o.flip)g.scale(-1,1);if(o.tilt)g.rotate(o.tilt);
  if(o.ride){line(g,'#e8453c',5,[-26,-8],[24,-8]);line(g,'#24324f',4,[-26,-8],[-32,-52],[-40,-54]);for(const d of[-27,24]){oval(g,d,-5,6,6,'#24324f');oval(g,d,-5,2.5,2.5,'#dfe5ee')}g.translate(0,-9)}
  // legs, bunny slippers, trousers up or down
  for(const d of[-1,1]){const f=o.ride?0:d*w*7,fx=d*10+f,lift=o.ride?0:Math.max(0,d*w)*4;line(g,o.drop?skin:cl[1],12,[d*9,-24],[fx,-9-lift]);oval(g,fx-4,-5-lift,11,5.500,'#ffb3c7');oval(g,fx-11,-6-lift,1.500,1.500,'#24324f');line(g,'#ffb3c7',3.500,[fx-6,-9-lift],[fx-3,-16-lift]);line(g,'#ffb3c7',3.500,[fx-9,-9-lift],[fx-9,-16-lift]);if(o.drop)box(g,fx-9,-14-lift,17,7,3,cl[1])}
  if(o.drop){box(g,-23,-33,46,24,7,'#fffdf5');for(const[a,b]of[[-17,-17],[-6,-14],[6,-14],[17,-17]])heart(g,a,b,3.600,'#ff4767')}else box(g,-20,-30,40,13,6,cl[1]);
  // back arm, round striped tummy, button
  const arm=(sy,ly)=>{if(o.cheer){const d=sy<-50?1:-1;line(g,cl[1],10,[d*18,-50],[d*30,-72]);oval(g,d*31,-77,6,6,skin)}else{line(g,cl[1],10,[-8,sy],[-32,ly]);oval(g,-38,ly,6.500,5.500,skin);for(const q of[-3,0,3])line(g,skin,2.600,[-41,ly+q],[-47,ly+q*1.300+2])}};
  arm(-54,-57+w*3);
  g.save();g.beginPath();g.ellipse(0,-40,26,21,0,0,TAU);g.fillStyle=cl[0];g.fill();g.clip();g.fillStyle=cl[1];for(let i=-3;i<4;i++)g.fillRect(i*9-2.500,-70,4.500,60);g.fillStyle='#24324f1c';g.beginPath();g.rect(-30,-70,60,60);g.ellipse(-7,-43,26,22,0,0,TAU,true);g.fill('evenodd');g.restore();
  oval(g,-13,-46,1.800,1.800,'#24324f');oval(g,-15,-37,1.800,1.800,'#24324f');
  arm(-46,-48-w*3);
  // shiny bald head
  const b=o.bob||0;g.save();g.translate(-3,b);
  oval(g,19,-74,4,5.500,dim);oval(g,0,-76,21,20,skin);
  g.save();g.beginPath();g.ellipse(0,-76,21,20,0,0,TAU);g.clip();g.fillStyle='#24324f16';g.beginPath();g.rect(-25,-100,50,50);g.ellipse(-6,-79,21,21,0,0,TAU,true);g.fill('evenodd');g.restore();
  oval(g,19,-79,4,5,'#3b332f');oval(g,20,-73,3,4,'#3b332f');oval(g,-7,-89,7,3.600,'#ffffffb0');oval(g,3,-92,2.200,1.500,'#ffffffb0');
  for(const[d,q]of[[-13,z>.3?6.400:4.400],[2,z>.3?4.800:4.400]]){if(o.shut)line(g,'#24324f',2.200,[d-4,-78],[d,-76],[d+4,-78]);else if(z>.3){oval(g,d,-77,q,q,'#fffbd6');oval(g,d-(q>5?1.500:-1),-76,1.700,1.700,'#24324f');g.fillStyle=dim;g.beginPath();g.ellipse(d,-77,q+.6,q+.6,0,Math.PI*1.050,Math.PI*1.950);g.fill()}else{oval(g,d,-77,2.600,3.400,'#24324f');oval(g,d-.8,-78.200,.9,.9,'#fff')}}
  oval(g,-8,-70,4.200,3.400,dim);
  g.fillStyle='#8c2f39';g.beginPath();
  if(o.chew!=null){const c=Math.sin(o.chew);oval(g,-16,-63,6+c,5.500+c,skin);oval(g,3,-63,6+c,5.500+c,dim);g.fillStyle='#8c2f39';g.beginPath();g.ellipse(-7+c,-61,5,1.400+Math.abs(c),0,0,TAU)}
  else if(o.open)g.ellipse(-8,-60,8.500,7.500,0,0,TAU);
  else if(o.happy||z<.3){g.moveTo(-17,-65);g.quadraticCurveTo(-6,-62,5,-65);g.quadraticCurveTo(0,-54,-6,-54);g.quadraticCurveTo(-13,-54,-17,-65)}
  else{g.moveTo(-15,-57);g.quadraticCurveTo(-6,-67,3,-57);g.quadraticCurveTo(-6,-61,-15,-57)}
  g.fill();
  if(o.open){g.fillStyle='#ff7f94';g.beginPath();g.ellipse(-8,-56,5,3,0,0,TAU);g.fill();box(g,-12,-67,3.500,3.500,.6,'#fff');box(g,-6,-67.300,3.500,3.500,.6,'#fff')}
  if(o.angry){line(g,'#3b332f',3.200,[-21,-88],[-9,-83]);line(g,'#3b332f',3.200,[8,-88],[-2,-83])}else{line(g,'#3b332f',2.400,[-17,-86],[-13,-87.500],[-9,-86]);line(g,'#3b332f',2.400,[-1,-86],[3,-87.500],[7,-86])}
  if(o.bucket){poly(g,'#aab4c4',[-24,-70],[-18,-103],[18,-103],[24,-70]);poly(g,'#8d97a8',[10,-70],[9,-103],[18,-103],[24,-70]);box(g,-26,-74,52,6,3,'#c9d1dd')}
  if(o.chicken){oval(g,1,-103,10,8,'#fffdf5');oval(g,9,-107,4,5,'#fffdf5');oval(g,-7,-110,5.500,5.500,'#fffdf5');oval(g,-7,-116,2,2.500,'#e8453c');oval(g,-4,-115.500,2,2.500,'#e8453c');poly(g,'#ff9f1c',[-12,-111],[-17,-109],[-12,-107.500]);oval(g,-8.500,-111,1,1,'#24324f');oval(g,3,-102,5,3.500,'#e9e1cc')}
  g.restore();g.restore();
}
const DUSK={sky:['#5f6fc4','#ffc3c9'],sun:'#fff6d8',far:'#9a8fd0',mid:'#6fb08a',ground:'#4f9f5e',path:'#e6cfa4',tree:'#2f7f58'},STAGES=5,WISHES=3;
const DISH=['Satay','Fried rice','Chicken','Ramen','Donut','Banana','Bakso','Chilli'],CHILLI=7,MENU=[2,3,CHILLI];
const YUM=['Yummm!','My favourite!','Nyam nyam nyam!','More, please!','So good!'],MEH=['Not that… but okay!','Hmm, fine. Nyam.','I wanted something else!'];
function dish(g,k,x,y,q){
  if(k===3)return bowl(g,x,y+q*.75,q/58,[0,2,3,6,5]);
  g.save();g.translate(x,y);g.scale(q/10,q/10);
  if(k===0){g.rotate(-.6);for(const d of[-4,4]){line(g,'#d9b27a',1.500,[-11,d],[12,d]);for(const a of[-6,0,6]){oval(g,a,d,3.600,3,'#8a4a22');oval(g,a-.8,d-1,1.600,.9,'#c9803f')}}}
  else if(k===1){oval(g,0,5,11,4.500,'#dfe5ee');oval(g,0,4,9.500,3.400,'#fffdf5');g.fillStyle='#d98a3a';g.beginPath();g.ellipse(0,4,8,8,0,Math.PI,TAU);g.fill();for(const[a,b]of[[-5,1],[-3,-2],[4,0],[5,2],[-1,2]])oval(g,a,b,1,.8,(a+b)%2?'#4caf3f':'#ffdf9e');oval(g,1,-4,5,2.400,'#fffdf5');oval(g,1,-4.600,2,1.500,'#ffb21e')}
  else if(k===2){line(g,'#fffdf5',3,[4,4],[9,9]);oval(g,8,10,2,2,'#fffdf5');oval(g,10,8,2,2,'#fffdf5');g.rotate(.78);oval(g,-4,0,8.500,6.500,'#c0702c');oval(g,-5.500,-1.800,5,3,'#dd9447')}
  else if(k===4){oval(g,0,0,10,9,'#d99a52');oval(g,0,-.8,9.200,8,'#ff8fb8');oval(g,0,0,3.400,3,'#fff3d6');for(let i=0;i<9;i++){const t=i*TAU/9;line(g,['#fffdf5','#ffd23f','#5b9be0'][i%3],1.300,[Math.cos(t)*6,Math.sin(t)*5.200-.8],[Math.cos(t+.25)*6.800,Math.sin(t+.25)*5.800-.8])}}
  else if(k===5){g.fillStyle='#ffd23f';g.beginPath();g.moveTo(-9,-6);g.quadraticCurveTo(-7,9,9,5);g.quadraticCurveTo(11,3,9,1);g.quadraticCurveTo(-2,2,-5,-8);g.quadraticCurveTo(-8,-10,-9,-6);g.fill();line(g,'#e0a800',1.200,[-6.500,-5],[-3,2],[8,3.500]);oval(g,-7,-8.500,1.600,2,'#7a5a2a')}
  else if(k===6){oval(g,0,-1,10.500,3.600,'#2f6fde');oval(g,0,-1,9.300,2.800,'#e8b56a');for(const[a,b]of[[-5,-3],[0,-4.500],[5,-3],[1,-2]]){oval(g,a,b,3.200,3,'#9a7058');oval(g,a-1,b-1,1,.8,'#c39d86')}g.fillStyle='#3f82ea';g.beginPath();g.moveTo(-10.500,-1);g.quadraticCurveTo(-9,9,0,9);g.quadraticCurveTo(9,9,10.500,-1);g.quadraticCurveTo(0,4,-10.500,-1);g.fill()}
  else{g.fillStyle='#e8322b';g.beginPath();g.moveTo(-5,-6);g.quadraticCurveTo(5,-9,6,-1);g.quadraticCurveTo(6,8,-8,10);g.quadraticCurveTo(1,4,-3,-1);g.quadraticCurveTo(-5,-3,-5,-6);g.fill();line(g,'#ff9a8f',1.400,[2,-4],[3,1]);line(g,'#3f9a3a',2.400,[-1,-7],[-2,-11]);oval(g,-.5,-7,4,1.800,'#4caf3f')}
  g.restore();
}
let thrower=3;
$('tray').replaceChildren(...MENU.map(k=>{const b=document.createElement('button');b.append(document.createElement('canvas'),DISH[k]);b.onpointerdown=e=>{if(!e.button)feed(k)};b.onclick=e=>{if(!e.detail)feed(k)};return b}));
const layTray=()=>$('tray').querySelectorAll('canvas').forEach((c,k)=>small(c,(g,w,h)=>dish(g,MENU[k],w/2,h/2,w*.4)));
const fullness=s=>Math.min(1,(s.st*WISHES+s.wish+(s.need?1-s.left/s.need:0))/(STAGES*WISHES)),fullHud=s=>hud(`Uncle: ${Math.round(fullness(s)*100)}% full`);
function startUncle(){game={st:0,wish:0,asked:0,hit:0,big:0,need:0,left:0,stole:false,x:0,act:'walk',t:0,fly:[],right:0,total:0,cool:0,words:'',wt:0,arm:0,bucket:false,paused:0,drop:false,want:-1,ate:-1};show('feed');$('tray').style.visibility='';layTray();nextStage(true)}
// One wish is the same food two or three times
function newWish(s){let n;do n=MENU[Math.floor(Math.random()*MENU.length)];while(n===s.want);s.want=n;s.need=s.left=2+Math.floor(Math.random()*2);s.wrong=0;s.asked++}
function nextStage(first){
  const s=game;if(!first)s.st++;s.wish=0;s.need=s.left=0;s.stole=false;fullHud(s);s.drop=false;s.t=0;s.paused=0;s.x=VW+70;s.total-=s.fly.length;s.fly=[];
  if(s.st>=STAGES){s.act='party';$('tray').style.visibility='hidden';sfx.win();confetti(VW/2,VH*.3,calm?0:60);return}
  s.act='walk';s.bucket=s.st===3;newWish(s);s.words=['I’m HUNGRYYY!','GRRR! Food!','Fooood! Wheeee!','Who turned off the light?','Hungry dance!'][s.st];s.wt=2;sfx.moan();
}
const crumbs=(x,y,c)=>{for(let i=0;i<(calm?4:22);i++)bits.push({x,y,vx:rnd(-130,130),vy:rnd(-240,-40),t:rnd(.4,.8),c:c[i%c.length]})};
const ground=()=>(($('tray').getBoundingClientRect().top||VH*.74*K)/K)-(VW>VH?34:52),uncleH=()=>VW>VH?136:178;
function feed(k){
  const s=game;if(mode!=='feed'||!s||s.fly.length>14||s.act==='party'||s.x>VW+40)return;
  s.arm=.16;s.total++;const p=F[thrower];s.fly.push({k,a:84,b:ground()-p.tall*.72,u:0,n:s.asked,far:rnd(-9,9)});sfx.fling();
}
function zombie(dt){
  const s=game,wide=VW>VH,gy=ground(),H=uncleH(),k=H/100,door=158,full=fullness(s),z=1-full,treeX=Math.max(250,VW*.66),mx=s.x-11*k,my=gy+18-60*k;
  s.t+=dt;s.wt=Math.max(0,s.wt-dt);s.hit=Math.max(0,s.hit-dt);s.big=Math.max(0,s.big-dt*3);s.arm=Math.max(0,s.arm-dt);
  const sp=(Math.min(VW,760)-60)/[13,12,10,12,12][Math.min(4,s.st)];
  if(s.act==='walk'){
    if(s.st===1&&s.paused<1.800&&Math.abs(s.x-treeX)<4){s.paused+=dt;if(s.paused>.6&&s.paused-dt<=.6){s.words='You can’t see me!';s.wt=1.100}}
    else if(!s.fly.length)s.x-=sp*dt*(s.x>VW-30?2.500:1)*(s.st===4?1+1.500*Math.sin(s.t*2.200):1);
    if(s.x<=door){s.act='steal';s.t=0;s.stole=true;s.words='I’ll take this donut!';s.wt=1.100}
  }else if(s.act==='eat'){if(s.ate===s.want&&s.x<VW-70)s.x+=24*dt;if(s.t>(s.left?.6:.9))after(s)}
  else if(s.act==='hot'){s.x+=(s.t<1.500?70:0)*dt;if(s.t>(s.left?.9:1.400))after(s)}
  else if(s.act==='clang'){if(s.t>.9){s.act='walk';s.t=0}}
  else if(s.act==='steal'){if(s.t>1.100&&s.t-dt<=1.100&&!s.fly.length){s.words='Buuurp! Still hungry!';s.wt=1.300;sfx.burp()}if(s.t>2.300){s.act='back';s.t=0}}
  else if(s.act==='back'){s.x+=230*dt;if(s.x>VW+80)nextStage()}
  else if(s.act==='party'&&s.t>7){const q=s.total?s.right/s.total:0;return finish(q>.7?3:q>.35?2:1,'Uncle is happy!',s.right?`He got ${s.right} of the foods he wished for.`:'He helped himself to all the donuts.',startUncle)}
  for(const b of s.fly){
    b.u+=dt;const u=Math.min(1,b.u);b.px=b.a+(mx-b.a)*u;b.py=b.b+(my-b.b)*u+b.far*u-4*70*u*(1-u);
    if(b.u>=1){
      b.dead=1;s.hit=.2;s.big=Math.min(1,s.big+.4);sfx.smack();
      if(s.bucket){s.bucket=false;s.total--;s.act='clang';s.t=0;s.words='Clang! Oh, food!';s.wt=1.300;crumbs(mx,my-20,['#c9d1dd','#ffd873']);note(900,0,.2,'square',.06);note(1210,.02,.3,'square',.05);continue}
      if(!s.left||b.n!==s.asked||s.act==='back'){s.total--;crumbs(mx,my,['#ffd873','#d98a3a','#fffdf5']);continue}
      const ok=b.k===s.want,pick=a=>a[Math.floor(Math.random()*a.length)];s.ate=b.k;s.t=0;s.wt=0;
      if(!ok&&++s.wrong>2){s.want=b.k;s.wrong=0}
      if(ok){s.right++;s.left--;s.left?sfx.get():sfx.win()}
      if(b.k===CHILLI){s.act='hot';s.words=s.left||!ok?'HOT! HOT! HOT!':'HOT! But so good!';s.wt=ok&&s.left?0:1.600;sfx.fire()}
      else{s.act='eat';crumbs(mx,my,['#ffd873','#d98a3a','#fffdf5']);sfx.slurp();if(!ok||!s.left){s.words=pick(ok?YUM:MEH);s.wt=ok?1.300:.9}}
      fullHud(s);
    }
  }
  s.fly=s.fly.filter(b=>!b.dead);
  // the whole picture jumps when food lands
  const jx=calm?0:Math.sin(time*95)*7*s.big,jy=calm?0:Math.cos(time*80)*5*s.big,knock=calm?0:s.hit/.2;G.translate(jx,jy);
  scene(G,DUSK,30,gy);for(let i=0;i<9;i++)star(G,(i*83+30)%VW,gy*(.1+.09*(i%4)),3.500,'#fffdf5b0');
  G.fillStyle=DUSK.path;G.fillRect(0,gy-2,VW,34);G.fillStyle='#24324f18';G.fillRect(0,gy+28,VW,5);
  if(s.act==='party'){
    const u=Math.min(1,s.t/1.600),cx=VW/2,ux=VW+70-(VW+70-cx)*u,here=u>=1;house(G,cx,gy-2);
    [[0,-68],[1,68],[2,-128],[3,128]].forEach(([n,d],i)=>{const p=F[n],j=here&&!calm?Math.abs(Math.sin(time*7+i))*12:0;shade(cx+d,gy+14,20);person(G,cx+d*(here?.94:1),gy+14-j,p.tall*1.020,p,{cheer:here,wave:!here})});
    shade(ux,gy+20,36);uncle(G,ux,gy+20-(here&&!calm?Math.abs(Math.sin(time*6))*8:0),150,{green:0,walk:here?null:time*9,cheer:here,happy:1});
    if(here){for(let i=0;i<6;i++)dish(G,MENU[i%3],cx-110+i*44,gy+(wide?50:66),wide?14:17);if(!calm)for(let i=0;i<6;i++){const a=(time*.35+i/6)%1;heart(G,cx-120+i*48+Math.sin(time*2+i)*8,gy-130-a*90,7*(1-a)+2,'#ff6b86')}say(G,s.t<4?'I was just hungry!':'Sorry I was grumpy!',cx,gy-162)}
    G.translate(-jx,-jy);return;
  }
  house(G,8,gy-2);
  const pal=thrower===3?2:3;for(const[n,x]of[[pal,28],[thrower,74]]){const p=F[n],q=n===thrower;shade(x,gy+14,18);person(G,x,gy+14-(!q&&!calm?Math.abs(Math.sin(time*6))*5:0),p.tall*.92,p,q?{wave:1,wig:s.arm*90,wow:s.act==='steal'}:{cheer:1})}
  if(s.st===1)tree(G,treeX,gy+4,1.150,'#2a7350');
  const eat=s.act==='eat',hot=s.act==='hot',mad=s.act==='walk'&&z>.25,dance=s.st===4&&s.act==='walk',catching=s.fly.length>0&&!s.bucket;shade(s.x,gy+18,36);
  // grumpy steam from his ears
  if(mad&&!calm&&!s.bucket)for(let i=0;i<4;i++){const a=(time*1.100+i/4)%1,d=i%2?1:-1;G.globalAlpha=.75*(1-a);oval(G,s.x-3*k+d*(24+a*22)*k,gy+18-(82+a*20)*k,(3+a*6)*k,(3+a*5)*k,'#ffffff');G.globalAlpha=1}
  uncle(G,s.x+knock*16,gy+18-(dance&&!calm?Math.abs(Math.sin(time*8))*9:0),H,{green:z,walk:s.act==='walk'&&!catching&&!(s.paused>0&&s.paused<1.800)||s.act==='back'||hot?time*(s.st===2?0:hot?16:7):null,flip:s.act==='back',ride:s.st===2,tilt:calm?0:knock?knock*.24:hot?Math.sin(s.t*30)*.06:mad?Math.sin(time*3.500)*.05:0,angry:mad&&!catching,open:catching||hot,chew:eat&&!calm?time*20:eat?1:null,shut:eat&&s.ate===s.want,happy:s.act==='back'||s.act==='steal',hot,drop:s.drop,bucket:s.bucket,chicken:s.st===4,bob:eat&&!calm?Math.sin(time*18)*1.500:0});
  if(hot){for(let i=0;i<7;i++){const a=calm?i/7:(time*2.500+i/7)%1;oval(G,mx-(8+a*74),my+Math.sin(i*2+time*9)*(3+a*11),(4+a*11),(4+a*8),['#ffe14a','#ff9a1f','#ff5a2b'][Math.floor(a*2.990)])}}
  if(s.act==='steal'&&s.t<1.100)dish(G,4,s.x-42*k,gy+18-52*k,12);
  if(s.st===1&&(s.act==='walk')&&s.x<treeX+60)tree(G,treeX,gy+4,1.150,'#2a7350');
  for(const b of s.fly){G.save();G.translate(b.px,b.py);G.rotate(calm?0:b.k===3?Math.sin(b.u*6)*.2:b.u*2.500-.6);dish(G,b.k,0,0,27);G.restore()}
  if(knock){G.globalAlpha=knock;const R=(1-knock)*34+16;for(let i=0;i<9;i++){const a=i*TAU/9+.3;line(G,i%2?'#ffd23f':'#fffdf5',5,[mx+Math.cos(a)*R,my+Math.sin(a)*R],[mx+Math.cos(a)*(R+15*knock+4),my+Math.sin(a)*(R+15*knock+4)])}G.globalAlpha=1}
  const head=gy+18-H*(s.st===4?1.200:s.bucket?1.060:1)-20;
  if(s.wt>0&&s.act!=='back'&&s.x<VW+30)say(G,s.words,s.x-4*k,head-6);
  else if(s.act==='back'&&s.drop)say(G,'Oops, my trousers!',Math.min(VW-20,s.x),head-6);
  else if(s.act!=='back'&&s.act!=='steal'&&s.need&&s.x<VW+40){const n=s.need,W=18+n*19,x=Math.max(W+8,Math.min(VW-W-8,s.x-4*k)),y=head-26,q=Math.max(x-W+20,Math.min(x+W-20,s.x-4*k));oval(G,q-4,y+38,5,4,'#fffdf5');oval(G,q,y+29,8,6,'#fffdf5');box(G,x-W,y-26,W*2,52,26,'#fffdf5');
    for(let i=0;i<n;i++){const a=x+(i-(n-1)/2)*38,eaten=i<n-s.left;G.globalAlpha=eaten?.25:1;dish(G,s.want,a,y,eaten?13:16);G.globalAlpha=1;if(eaten)line(G,'#35b36b',5,[a-8,y],[a-2,y+7],[a+9,y-7])}}
  G.translate(-jx,-jy);
  if(s.total===0&&s.t>2.200&&s.act==='walk')say(G,`Tap ${DISH[s.want].toLowerCase()} ${s.need} times!`,VW/2-20,gy+(wide?-150:-230));
}
function after(s){
  if(!s.left)s.wish++;
  if(s.stole||s.wish>=WISHES){s.need=s.left=0;s.act='back';s.t=0;s.drop=s.st===0||s.st===3;if(s.drop)sfx.giggle();return}
  s.act='walk';s.t=0;s.paused=9;if(!s.left)newWish(s);
}

/* ---------- home picture ---------- */
let hop=[0,0,0,0],beep=0;
const homeSpot=i=>{const y=($('dock').getBoundingClientRect().top||VH*.7*K)/K-22,s=Math.min(1.050,(y-95)/190);return[VW/2-143+i*45,y,s]};
const HO=[0,2,3,1];
function home(dt){
  const[,y]=homeSpot(0);scene(G,THEMES[0],40,y-34);house(G,VW/2-80,y-26);
  G.fillStyle='#f2d39b';G.beginPath();G.moveTo(VW/2-96,y-28);G.lineTo(VW/2-62,y-28);G.quadraticCurveTo(VW/2-30,y+30,VW/2+60,VH);G.lineTo(VW/2-140,VH);G.quadraticCurveTo(VW/2-110,y+30,VW/2-96,y-28);G.fill();
  box(G,VW/2+30,y-16,VW,24,0,'#c9ced8');beep=Math.max(0,beep-dt);car(G,VW/2+106,y-(calm?0:Math.abs(Math.sin(beep*14))*7*Math.min(1,beep*2)),.88);if(beep)say(G,'Beep beep!',VW/2+106,y-112);
  HO.forEach((n,i)=>{const[x,b,s]=homeSpot(i);hop[n]=Math.max(0,hop[n]-dt);const h=hop[n]>.9?Math.sin((hop[n]-.9)/.6*Math.PI)*34:0;
    shade(x,b,24);person(G,x,b-h,F[n].tall*s,F[n],{cheer:hop[n]>0,wave:n===3||n===1,wig:calm?0:Math.sin(time*5+n)*4,blink:!calm&&(time+n*.9)%3.700<.13});
    if(hop[n]>0)say(G,F[n].name,x,b-h-F[n].tall*s-32)});
}
function idle(){const gy=VH*.8;scene(G,THEMES[0],40,gy);
  if(mode==='result')F.forEach((p,i)=>{const x=VW/2+(i-1.500)*Math.min(78,VW*.22);shade(x,VH-26,22);person(G,x,VH-26-(calm?0:Math.abs(Math.sin(time*5+i))*18),p.tall*.9,p,{cheer:1})})}

/* ---------- editor ---------- */
let cur=0;
const HAIRS=[['short','Short'],['spiky','Spiky'],['curly','Curly'],['long','Long'],['pigtails','Pigtails'],['bun','Bun'],['scarf','Hijab']];
const COL={hairC:['#2b2320','#4a2c1f','#8a5230','#d99a3d','#b7b9c2','#ff9d8f','#7ec8e3','#7a5bc0'],skin:['#ffdcc0','#ecbb90','#e0a878','#c4865a','#94603c','#643f2a'],top:['#2f6fde','#ff6250','#ffb21e','#35b36b','#8b5fd0','#ff8fb8','#24324f','#fffdf5']};
function editor(all=true){
  const p=F[cur];people($('who'),i=>{cur=i;editor()},cur);if(all)$('name').value=p.name;
  small($('look'),(g,w,h)=>person(g,w/2,h-8,132,p,{wave:1}));
  const chip=(el,list,on,cb)=>el.replaceChildren(...list.map(([v,t])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',on(v));b.onclick=()=>{cb(v);save();editor(false)};return b}));
  chip($('hairs'),HAIRS,v=>p.hair===v,v=>p.hair=v);
  chip($('extras'),[['glasses','Glasses'],['beard','Beard'],['dress','Dress']],v=>!!p[v],v=>p[v]=!p[v]);
  for(const[k,id]of[['hairC','hairC'],['skin','skinC'],['top','topC']])$(id).replaceChildren(...COL[k].map((c,i)=>{const b=document.createElement('button');b.style.background=c;b.setAttribute('aria-label','Colour '+(i+1));b.setAttribute('aria-pressed',p[k]===c);b.onclick=()=>{p[k]=c;save();editor(false)};return b}));
}
$('name').oninput=e=>{F[cur].name=e.target.value.trim()||BASE[cur].name;save();$('who').children[cur].lastChild.textContent=F[cur].name};

/* ---------- controls ---------- */
const pick=(title,help,go)=>{$('pickTitle').textContent=title;$('pickHelp').textContent=help;show('pick');people($('pickList'),i=>{sfx.hello(i);go(i)})};
const pickRun=()=>pick('Who runs in front?','Tap the screen to jump. Tap again in the air to jump higher.',i=>{lead=i;startRun()});
$('goDrive').onclick=()=>{sfx.tap();pick('Who drives the red car?','Touch the road where the car should go. Pick up the whole family!',i=>{driver=i;startDrive()})};
$('goRun').onclick=()=>{sfx.tap();pickRun()};
$('goNgaji').onclick=()=>{sfx.tap();ngajiHome()};
$('goUncle').onclick=()=>{sfx.tap();pick('Who feeds Uncle?','Uncle is so hungry that he became a zombie! Throw him the food he wants, two or three times.',i=>{thrower=i;startUncle()})};
$('goRamen').onclick=()=>{sfx.tap();pick('Who is the chef?','Look at the picture. Put the same food in the bowl!',i=>{chef=i;startRamen()})};
$('goToy').onclick=()=>{sfx.tap();garageOpen()};
$('toyGo').onclick=()=>{sfx.tap();circuitOpen()};
$('goSalon').onclick=()=>{sfx.tap();salonPick()};
$('goStory').onclick=()=>{sfx.tap();startStory()};
$('goEdit').onclick=()=>{show('edit');editor()};
$('done').onclick=$('back').onclick=$('toHome').onclick=()=>{stopRec();quiz=null;sfx.tap();show('home')};
$('again').onclick=()=>replay&&replay();
const drawMute=()=>{$('waves').style.display=mute?'none':'';$('sound').setAttribute('aria-label',mute?'Turn sound on':'Turn sound off')};
$('sound').onclick=()=>{mute=!mute;try{localStorage.setItem('mute',mute?'1':'0')}catch{}drawMute();sfx.tap()};drawMute();
cv.addEventListener('pointerdown',e=>{
  const x=e.clientX/K,y=e.clientY/K;
  if(mode==='run')jump();else if(mode==='drive')steer(y);else if(mode==='track')trackDown();else if(mode==='salon')brush(x,y,true);else if(mode==='story')touchTale(x,y);
  else if(mode==='home'&&x>VW/2+34&&x<VW/2+176&&y>homeSpot(0)[1]-86&&y<homeSpot(0)[1]+10){beep=1.2;sfx.honk()}
  else if(mode==='home')HO.forEach((n,i)=>{const[a,b,s]=homeSpot(i);if(Math.abs(x-a)<38&&y<b+10&&y>b-F[n].tall*s-10){hop[n]=1.500;sfx.hello(n)}});
});
cv.addEventListener('pointermove',e=>{if(mode==='story'&&(e.buttons||e.pointerType==='touch'))touchTale(e.clientX/K,e.clientY/K,true);if(mode==='salon'&&(e.buttons||e.pointerType==='touch'))brush(e.clientX/K,e.clientY/K);if(mode==='drive'&&(e.buttons||e.pointerType==='touch'))steer(e.clientY/K)});
addEventListener('keydown',e=>{if(mode==='drive'&&game&&/^Arrow(Up|Down)$/.test(e.code)){e.preventDefault();game.to=Math.max(0,Math.min(2,game.to+(e.code==='ArrowUp'?-1:1)))}if(mode==='run'&&!e.repeat&&(e.code==='Space'||e.code==='ArrowUp')){e.preventDefault();jump()}});
for(const e of['pointerup','pointercancel','blur'])addEventListener(e,trackUp);
addEventListener('keydown',e=>{if(mode==='track'&&!e.repeat&&e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();trackDown()}});
addEventListener('keyup',e=>{if(e.code==='Space')trackUp()});
addEventListener('contextmenu',e=>{if(e.target===cv)e.preventDefault()});
const ro=new ResizeObserver(size);ro.observe(cv);
for(const e of['gesturestart','dblclick'])document.addEventListener(e,x=>x.preventDefault(),{passive:false});
$('name').addEventListener('blur',()=>scrollTo(0,0));

let last=0;
function tick(t){
  const dt=Math.min(.035,(t-last)/1000||0);last=t;time+=dt;
  if(mode==='run')run(dt);else if(mode==='drive')drive(dt);else if(mode==='ramen')ramen(dt);else if(mode==='track')track(dt);else if(mode==='feed')zombie(dt);else if(mode==='story'&&game)story(dt);else if(mode==='home')home(dt);else if(mode==='salon'&&game)salon(dt);else idle();
  try{music()}catch{}
  bits=bits.filter(b=>(b.t-=dt)>0);for(const b of bits){b.vy+=620*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;G.save();G.translate(b.x,b.y);G.rotate(b.t*7);G.fillStyle=b.c;G.fillRect(-4,-3,8,6);G.restore()}
  requestAnimationFrame(tick);
}
size();show('home');requestAnimationFrame(tick);
}

// Keep a copy on the phone so the game opens without internet
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
