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
  honk(){for(const t of[0,.2]){note(392,t,.15,'square',.07);note(494,t,.15,'square',.07)}},slurp(){for(let i=0;i<7;i++)note(260+i*45,i*.07,.09,'sawtooth',.05)},whoosh(){for(let i=0;i<6;i++)note(220+i*110,i*.05,.1,'sine',.12)},no(){note(240,0,.12,'sine');note(200,.12,.16,'sine')},splash(){note(300,0,.12,'sine');note(220,.06,.16,'sine')},tap(){note(520,0,.08)},hello(i){[330,440,587,698].slice(i,i+1).forEach(f=>{note(f);note(f*1.25,.12);note(f*1.5,.24,.2)})},
  win(){[523,659,784,1047,784,1047].forEach((f,i)=>note(f,i*.13,.25))}};

/* ---------- drawing ---------- */
const oval=(g,x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);g.fill()};
const box=(g,x,y,w,h,r,c)=>{g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()};
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill()};
const line=(g,c,w,...p)=>{g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()};

// Draws one person 100 units tall, feet at (x,y). o.run = stride angle, o.cheer = arms up, o.blink, o.wow
function person(g,x,y,h,p,o={}){
  const s=h/100,a=o.run==null?0:Math.sin(o.run),sc=p.hair==='scarf',hc=p.hairC;
  g.save();g.translate(x,y);g.scale(s,s);
  const leg=(bx,k)=>{const fx=bx+k*11,fy=-4-Math.max(0,k)*4;line(g,p.dress&&!sc?p.skin:'#3b4a75',9,[bx,-26],[fx,fy-3]);oval(g,fx+3,fy,8,4.500,'#24324f')};
  leg(-7,a);leg(7,-a);
  // hair behind
  if(p.hair==='long'){box(g,-27,-78,54,42,18,hc)}
  if(p.hair==='pigtails'){oval(g,-29,-62,9,14,hc);oval(g,29,-62,9,14,hc);oval(g,-25,-74,4,4,'#ff6250');oval(g,25,-74,4,4,'#ff6250')}
  if(p.hair==='bun')oval(g,0,-99,11,10,hc);
  if(p.hair==='curly')for(let i=0;i<9;i++){const t=Math.PI*(.95+i*.1375);oval(g,Math.cos(t)*24,-72+Math.sin(t)*22,10,10,hc)}
  const arm=(d,k)=>{const up=o.cheer||(o.wave&&d>0),hx=d*(up?29:22)+k*6,hy=up?-62+(o.wig||0):-28;line(g,p.top,8,[d*13,-45],[(d*13+hx)/2+d*3,(hy-45)/2+2],[hx,hy]);oval(g,hx,hy,4.800,4.800,p.skin)};
  arm(-1,-a);
  // body, lit from the left
  g.save();g.beginPath();
  if(p.dress){g.moveTo(-12,-51);g.lineTo(12,-51);g.quadraticCurveTo(16,-30,22,-16);g.quadraticCurveTo(0,-9,-22,-16);g.quadraticCurveTo(-16,-30,-12,-51)}
  else if(g.roundRect)g.roundRect(-15,-52,30,32,9);else g.rect(-15,-52,30,32);
  g.fillStyle=p.top;g.fill();g.clip();g.fillStyle='#24324f22';g.fillRect(5,-60,30,60);
  g.fillStyle='#ffffff66';if(p.dress)for(const d of[-12,-3,7])oval(g,d,-23+Math.abs(d)/6,2.200,2.200,'#ffffffaa');else g.fillRect(-20,-38,40,5);
  g.restore();arm(1,a);
  if(sc){g.fillStyle=hc;g.beginPath();g.moveTo(-25,-70);g.quadraticCurveTo(-26,-46,-17,-41);g.quadraticCurveTo(0,-32,17,-41);g.quadraticCurveTo(26,-46,25,-70);g.fill()}
  // head
  if(!sc){oval(g,-24,-68,5,6,p.skin);oval(g,24,-68,5,6,p.skin)}
  oval(g,0,-71,25,24,sc?hc:p.skin);
  if(sc)oval(g,0,-69,19,19,p.skin);
  g.save();g.beginPath();g.ellipse(0,-71,25,24,0,0,TAU);g.clip();
  g.fillStyle='#24324f14';g.beginPath();g.rect(-30,-100,60,60);g.ellipse(-7,-74,27,27,0,0,TAU,true);g.fill('evenodd');
  if(p.beard&&!sc){g.fillStyle=hc;g.beginPath();g.moveTo(-26,-67);g.quadraticCurveTo(-20,-53,-9,-56);g.quadraticCurveTo(0,-66,9,-56);g.quadraticCurveTo(20,-53,26,-67);g.lineTo(26,-44);g.lineTo(-26,-44);g.fill()}
  if(!sc){g.fillStyle=hc;g.beginPath();
    if(p.hair==='short'||p.hair==='spiky'||p.hair==='curly'){g.moveTo(-27,-74);g.quadraticCurveTo(-18,-84,-4,-83);g.quadraticCurveTo(14,-82,27,-75)}
    else{g.moveTo(-27,-66);g.quadraticCurveTo(-20,-74,-10,-86);g.quadraticCurveTo(8,-76,27,-68)}
    g.lineTo(27,-100);g.lineTo(-27,-100);g.fill()}
  g.restore();
  if(p.hair==='spiky')poly(g,hc,[-25,-74],[-31,-86],[-21,-86],[-22,-98],[-10,-93],[-3,-103],[4,-94],[16,-99],[16,-89],[29,-89],[25,-74],[8,-84],[-8,-84]);
  // face
  const ey=-67;
  for(const d of[-9,9]){
    if(o.blink)line(g,'#24324f',2.500,[d-4,ey],[d+4,ey]);
    else{oval(g,d,ey,3.600,o.wow?5.500:4.600,'#24324f');oval(g,d-1.200,ey-1.800,1.300,1.300,'#fff')}
    oval(g,d*1.650,-59.500,3.800,2.500,'#ff625055');
  }
  if(p.glasses){for(const d of[-9,9]){g.strokeStyle='#24324f';g.lineWidth=2;g.beginPath();g.arc(d,ey,7.500,0,TAU);g.stroke()}line(g,'#24324f',2,[-2,ey],[2,ey])}
  g.fillStyle='#8c2f39';g.beginPath();
  if(o.wow)g.ellipse(0,-56,3.500,4.500,0,0,TAU);else{g.moveTo(-6,-59);g.quadraticCurveTo(0,-57.500,6,-59);g.quadraticCurveTo(4,-51,0,-51);g.quadraticCurveTo(-4,-51,-6,-59)}
  g.fill();g.restore();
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
  g.fillStyle='#bfe9fa';g.fill();g.clip();who.forEach((n,i)=>person(g,22-i*23,-30,46,F[n]));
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
  if(mode==='memory')layCards();if(mode==='ramen')layFood();if(mode==='home')pics();
}
function small(c,draw){const w=c.clientWidth||64,h=c.clientHeight||64,d=Math.min(devicePixelRatio||1,2);c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);draw(g,w,h)}
const face=(c,i)=>small(c,(g,w,h)=>{const s=w/72;person(g,w/2,h/2+75*s,100*s,F[i])});
function pics(){
  document.querySelectorAll('[data-pic]').forEach(c=>small(c,(g,w)=>{g.scale(w/64,w/64);const k=c.dataset.pic;
    if(k==='run'){person(g,30,60,58,F[3],{run:1.2,cheer:1});fruit(g,55,14,7,0)}
    if(k==='drive')car(g,32,50,.41,[3,0,2,1]);
    if(k==='memory'){g.save();g.translate(22,36);g.rotate(-.15);box(g,-17,-23,34,46,6,'#fffdf5');fruit(g,0,0,11,2);g.restore();g.save();g.translate(43,32);g.rotate(.15);box(g,-17,-23,34,46,6,'#fffdf5');fruit(g,0,0,11,2);g.restore()}
    if(k==='ramen')bowl(g,32,58,.44,[0,2,3,5,6,7]);
    if(k==='toy'){toy(g,32,46,.4,{kind:'racer',c:'#ff8a2b',st:'flames'});g.save();line(g,'#ff8a2b',5,[2,50],[62,50]);line(g,'#ffc48a',1.5,[2,49],[62,49]);g.restore()}
    if(k==='seek'){person(g,32,72,66,F[2],{wow:1});for(const[x,y,r]of[[12,54,13],[32,50,14],[52,54,13]])oval(g,x,y,r,r*.85,'#2f9150')}}));
}
const confetti=(x,y,n)=>{for(let i=0;i<n;i++)bits.push({x,y,vx:rnd(-190,190),vy:rnd(-420,-120),t:rnd(.8,1.600),c:['#ff6250','#ffd23f','#2f6fde','#ffffff'][i%4]})};
const say=(g,t,x,y)=>{g.font='800 17px ui-rounded,"SF Pro Rounded","Baloo 2","Nunito",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';const w=g.measureText(t).width+24,cx=Math.max(w/2+6,Math.min(VW-w/2-6,x));box(g,cx-w/2,y-17,w,34,14,'#fffdf5');poly(g,'#fffdf5',[x-6,y+14],[x+6,y+14],[x,y+25]);g.fillStyle='#24324f';g.fillText(t,cx,y+2)};
const shade=(x,y,w)=>oval(G,x,y,w,w*.2,'#24324f2e');

/* ---------- screens ---------- */
function show(m){
  mode=m;for(const s of['home','pick','memory','ramen','garage','circuit','ngaji','result','edit'])$(s).hidden=s!==m;
  $('back').hidden=m==='home';$('hud').hidden=!['run','drive','seek','memory','ramen','track'].includes(m);
  $('bar').hidden=m==='edit';if(m==='home'){game=null;pics()}
}
const hud=(t,i)=>{$('hud').replaceChildren(t);if(i!=null){const c=document.createElement('canvas');$('hud').prepend(c);face(c,i)}};
const starHud=n=>{hud(String(n));const c=document.createElement('canvas');$('hud').prepend(c);small(c,(g,w,h)=>star(g,w/2,h/2+1,17,'#ffb400'))};
const fruitHud=n=>{hud(String(n));const c=document.createElement('canvas');$('hud').prepend(c);small(c,(g,w,h)=>fruit(g,w/2,h/2+2,15,0))};
function people(el,cb,on){el.replaceChildren(...F.map((p,i)=>{const b=document.createElement('button'),c=document.createElement('canvas'),s=document.createElement('span');s.textContent=p.name;b.append(c,s);if(on!=null)b.setAttribute('aria-pressed',on===i);b.onclick=()=>cb(i);return b}));el.querySelectorAll('canvas').forEach(face)}
let replay=null;
function finish(stars,msg,sub,next){
  $('stars').innerHTML=[0,1,2].map(i=>`<svg viewBox="0 0 24 24" class="${i<stars?'on':''}"><path d="m12 2 3 6.600 7 .8-5.200 4.900 1.400 7L12 17.800 5.800 21.300l1.400-7L2 9.400l7-.8z"/></svg>`).join('');
  $('stars').setAttribute('aria-label',stars+' of 3 stars');$('msg').textContent=msg;$('sub').textContent=sub;replay=next;game=null;show('result');sfx.win();confetti(VW/2,VH*.3,calm?0:70);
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

/* ---------- 2. find pairs ---------- */
let memLevel=0,open=[],tries=0,left=0,busy=false;
function startMemory(){
  const kinds=memLevel?[0,1,2,3,4,5]:[0,1,2,3];open=[];tries=0;left=kinds.length;busy=false;
  $('cards').replaceChildren(...shuffle([...kinds,...kinds]).map((k,n)=>{const b=document.createElement('button');b.append(document.createElement('canvas'));b.dataset.k=k;b.setAttribute('aria-label',`Card ${n+1}`);b.onclick=()=>flip(b);return b}));
  show('memory');layCards();hud(`${left} pairs to find`);
}
const label=k=>k<4?F[k].name:k===4?'Apple':'Strawberry';
function layCards(){
  const b=[...$('cards').children],n=b.length,W=cv.clientWidth,H=cv.clientHeight,wide=W>H,cs=getComputedStyle($('memory')),px=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),py=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+12,cols=wide?(n>8?6:4):(n>8?3:2),rows=n/cols;
  const s=Math.floor(Math.min(170,(W-px-10*(cols-1))/cols,(H-py-10*(rows-1))/rows));
  $('cards').style.gridTemplateColumns=`repeat(${cols},${s}px)`;$('cards').style.gridAutoRows=s+'px';
  b.forEach(e=>{const k=+e.dataset.k,c=e.firstChild;if(k<4)face(c,k);else small(c,(g,w,h)=>fruit(g,w/2,h/2,w*.32,k===4?0:2))});
}
function flip(b){
  if(busy||b.classList.contains('up'))return;b.classList.add('up');b.setAttribute('aria-label',label(+b.dataset.k));open.push(b);sfx.tap();
  if(open.length<2)return;const[x,y]=open;open=[];tries++;
  if(x.dataset.k===y.dataset.k){x.classList.add('ok');y.classList.add('ok');left--;sfx.get();hud(left?`${label(+x.dataset.k)}! ${left} to go`:'All found!');
    if(!left){const n=$('cards').children.length/2,t=tries;setTimeout(()=>{if(mode!=='memory')return;memLevel=1;finish(t<=n*1.700?3:t<=n*2.600?2:1,'You found every pair!',`It took ${t} turns.`,startMemory)},900)}
  }else{busy=true;setTimeout(()=>{for(const c of[x,y]){c.classList.remove('up');c.setAttribute('aria-label','Hidden card')}busy=false},950)}
}

/* ---------- 3. hide and seek ---------- */
const GOAL=10;
function startSeek(){game={found:0,miss:0,want:-1,spots:Array.from({length:6},()=>({p:-1,up:0,on:false,hi:0})),t:0,phase:'wait',msg:0};show('seek');ask()}
function ask(){const s=game;let n;do n=Math.floor(Math.random()*4);while(n===s.want);s.want=n;hud(`Find ${F[n].name}! ${s.found}/${GOAL}`,n);s.phase='wait';s.t=.55;s.spots.forEach(o=>o.on=false)}
function popUp(){const s=game,n=Math.min(4,2+Math.floor(s.found/3)),who=[s.want,...shuffle([0,1,2,3].filter(i=>i!==s.want)).slice(0,n-1)],at=shuffle([0,1,2,3,4,5]);s.spots.forEach(o=>{o.p=-1;o.up=0;o.hi=0});who.forEach((p,i)=>Object.assign(s.spots[at[i]],{p,on:true}));s.phase='up';s.t=Math.max(2.200,4.200-s.found*.2)}
function spotAt(i){const c=VW>VH?3:2,r=6/c,top=VH*.2+20;return[(i%c+.5)*VW/c,top+(Math.floor(i/c)+1)*(VH-top-26)/r]}
function tapSeek(x,y){
  const s=game;if(!s||s.phase!=='up')return;
  for(let i=5;i>=0;i--){const o=s.spots[i],[a,b]=spotAt(i);if(o.p<0||o.up<.4||Math.abs(x-a)>62||y<b-122||y>b+6)continue;
    if(o.p===s.want){s.found++;o.hi=1;sfx.get();sfx.hello(o.p);confetti(a,b-90,calm?0:18);s.phase='yes';s.t=.9;hud(`You found ${F[o.p].name}! ${s.found}/${GOAL}`,o.p)}
    else{s.miss++;o.hi=1;sfx.tap()}return}
}
function seek(dt){
  const s=game;s.t-=dt;
  if(s.t<=0){if(s.phase==='wait')popUp();else if(s.phase==='up'){s.spots.forEach(o=>o.on=false);s.phase='wait';s.t=.6}
    else if(s.found>=GOAL)return finish(s.miss<2?3:s.miss<6?2:1,'You found everyone!','The whole family says hooray.',startSeek);else ask()}
  scene(G,THEMES[0],0,VH*.2+20);
  const g=G.createLinearGradient(0,VH*.2,0,VH);g.addColorStop(0,'#6cc865');g.addColorStop(1,'#3f9f49');G.fillStyle=g;G.fillRect(0,VH*.2+16,VW,VH);
  s.spots.forEach((o,i)=>{
    const[x,b]=spotAt(i);o.up+=((o.on?1:0)-o.up)*Math.min(1,dt*9);oval(G,x,b+2,72,12,'#24324f26');
    if(o.p>=0&&o.up>.02){const p=F[o.p],q=p.tall/100*1.080;G.save();G.beginPath();G.rect(x-90,0,180,b);G.clip();person(G,x,b-78+71*q+(1-o.up)*130,100*q,p,{cheer:o.hi,wig:o.hi&&!calm?Math.sin(time*16)*5:0});G.restore()}
    for(const[dx,dy,r,c]of[[-44,-20,25,'#23803f'],[44,-20,25,'#1f7539'],[0,-26,31,'#2b8c47'],[-22,-13,24,'#339a50'],[24,-13,24,'#2b8c47']])oval(G,x+dx,b+dy,r,r*.8,c);
    for(const[dx,dy]of[[-38,-24],[-8,-32],[20,-14],[46,-26]])oval(G,x+dx,b+dy,4,4,['#fffdf5','#ffd23f','#ff9d8f'][i%3]);
    if(o.hi&&o.p>=0&&o.up>.4)say(G,o.p===s.want&&s.phase==='yes'?'Here I am!':`I'm ${F[o.p].name}`,x,b-122)});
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
  s.have.push(k);sfx.get();if(s.have.length===s.order.length){s.phase='eat';s.t=0;s.served++;hud(`${s.served} of ${BOWLS} bowls`);sfx.slurp()}
}
function ramen(dt){
  const s=game;s.t+=dt;s.shake=Math.max(0,s.shake-dt);
  if(s.phase==='in'&&s.t>.7){s.phase='cook';s.t=0;sfx.hello(s.who)}
  if(s.phase==='eat'&&s.t>2.6){if(s.served>=BOWLS){ramenLevel++;return finish(s.miss<3?3:s.miss<8?2:1,'Everyone is full!',`${F[chef].name} cooked ${BOWLS} bowls of ramen.`,startRamen)}nextGuest()}
  const dock=($('food').getBoundingClientRect().top||VH*.7*K)/K,wide=VW>VH,desk=dock-(wide?72:104),mid=VW/2,sz=Math.max(.7,Math.min(1.5,(desk-(wide?92:150))/104));
  // the shop
  G.fillStyle='#ffdf9e';G.fillRect(0,0,VW,VH);for(let i=0;i<VW/46+1;i++){G.fillStyle='#f6cf83';G.fillRect(i*46,0,3,desk)}
  box(G,-5,desk*.52,VW+10,8,0,'#b8713d');for(let i=0;i<VW/40;i++){const x=i*40+18,k=i%4;if(k===0)box(G,x-9,desk*.52-30,18,30,4,'#7fb7c9');else if(k===1)bowl(G,x,desk*.52,.2,[]);else if(k===2)box(G,x-7,desk*.52-22,14,22,3,'#e8453c');else oval(G,x,desk*.52-9,10,9,'#35b36b')}
  const cw=Math.max(60,VW/Math.round(VW/74)),cy=wide?46:84;for(let i=0;i<VW/cw;i++){G.fillStyle='#2b4c9b';G.beginPath();G.moveTo(i*cw+2,0);G.lineTo((i+1)*cw-2,0);G.lineTo((i+1)*cw-3,cy);G.quadraticCurveTo((i+.5)*cw,cy+7,i*cw+3,cy);G.fill()}
  // chef on the left, guest on the right
  const cx=mid-Math.min(110,VW*.29),gx=mid+Math.min(110,VW*.27)+(s.phase==='in'?(1-Math.min(1,s.t/.7))*220:0)+(s.phase==='eat'&&s.t>2.1?(s.t-2.1)*440:0),eat=s.phase==='eat',c=F[chef],p=F[s.who];
  const bob=n=>calm?0:Math.abs(Math.sin(time*n))*6,q=c.tall*sz,ch=desk+26*sz;
  person(G,cx,ch-(eat?bob(7):0),q,c,{cheer:eat,wave:!eat&&s.t<1&&s.phase==='cook'});
  if(c.hair!=='scarf'){const k=q/100,y=ch-(eat?bob(7):0);G.save();G.beginPath();G.ellipse(cx,y-71*k,25.500*k,24*k,0,0,TAU);G.clip();G.fillStyle='#fffdf5';G.fillRect(cx-30*k,y-88*k,60*k,8*k);oval(G,cx,y-84*k,3.500*k,3.500*k,'#e8453c');G.restore()}
  person(G,gx,ch-(s.phase==='in'?bob(12):0),p.tall*sz,p,{wow:eat&&s.t<1.3,blink:eat&&s.t<1.3,cheer:eat&&s.t>=1.3});
  // counter
  box(G,-5,desk,VW+10,VH,0,'#a55f30');box(G,-5,desk,VW+10,16,0,'#d58f52');for(let i=0;i<VW/64+1;i++)box(G,i*64,desk+22,2,VH,0,'#8f4f26');
  const bs=wide?.72:1,by=dock-(wide?14:20),slide=eat?Math.min(1,s.t*3):0,bx=mid+(gx-mid)*slide+(s.shake&&!calm?Math.sin(s.shake*50)*7:0),ry=by-slide*(by-desk-14);
  bowl(G,bx,ry,bs,s.have.filter(k=>!eat||s.t<1.3||k<2));
  if(!calm&&s.have.some(k=>k<2))for(let i=-1;i<2;i++){G.globalAlpha=.55;line(G,'#ffffff',4,...[0,1,2,3,4].map(j=>[bx+i*24+Math.sin(time*3+j+i)*5,ry-84*bs-j*9]));G.globalAlpha=1}
  if(eat){if(s.t<1.3)for(let i=-1;i<2;i++)line(G,'#ffd873',4,[bx+i*6,ry-50*bs],[gx+i*2,ch-54*p.tall*sz/100]);else say(G,'Yummy!',gx,ch-p.tall*sz-30)}
  else{
    const w=s.order.length*36+18,x=Math.max(8,Math.min(VW-w-8,gx-w/2)),y=Math.max(cy+12,ch-p.tall*sz-68);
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
  wake();const b=await loadVoice(i);
  if(b&&ac){const n=ac.createBufferSource();n.buffer=b;n.connect(ac.destination);n.start();playing=n;return 'Our own voice'}
  const v=arabic();if(v){const u=new SpeechSynthesisUtterance(i?HIJAI[i].ar:'أَ');u.voice=v;u.lang=v.lang;u.rate=.7;speechSynthesis.speak(u);return 'Phone voice. Record yours for the best sound.'}
  return 'No voice yet. Record yours below.';
}
const view=v=>{for(const k of['ngAll','ngOne','ngQuiz'])$(k).hidden=k!==v;$(v).parentNode.scrollTop=0};
function ngajiHome(){
  stopRec();quiz=null;show('ngaji');view('ngAll');
  $('ngGrid').replaceChildren(...HIJAI.map((h,i)=>{const b=document.createElement('button');b.lang='ar';b.textContent=h.ar;b.setAttribute('aria-label',h.la);if(i<known)b.className='new';b.onclick=()=>openLetter(i);return b}));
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
  $('ngPick').replaceChildren(...opts.map(i=>{const b=document.createElement('button');b.lang='ar';b.textContent=HIJAI[i].ar;b.onclick=()=>choose(b,i);return b}));
  sayLetter(w);
}
function choose(b,i){
  const q=quiz;if(!q||q.wait||b.classList.contains('no'))return;const w=q.list[q.n];
  if(i!==w){q.miss++;b.classList.add('no');$('ngTell').textContent=`That is “${HIJAI[i].la}”. Try another one.`;sayLetter(i);return}
  q.wait=true;b.classList.add('yes');$('ngTell').textContent=`Yes, “${HIJAI[w].la}”!`;sfx.get();confetti(VW/2,VH*.3,calm?0:14);
  setTimeout(()=>{if(quiz!==q||mode!=='ngaji')return;q.n++;if(q.n<ROUND)return question();
    const more=known<28&&q.miss<=4;if(more){known=Math.min(28,known+3);try{localStorage.setItem('ngaji',known)}catch{}}
    quiz=null;finish(q.miss<2?3:q.miss<6?2:1,'Masya Allah!',more?'You read them well. New letters are ready.':'You found all the letters. Let’s read them again.',startQuiz)},1100);
}
$('ngPlay').onclick=()=>startQuiz();$('ngBack').onclick=ngajiHome;$('ngNext').onclick=()=>openLetter(at+1);$('ngPrev').onclick=()=>openLetter(at-1);
$('ngBig').onclick=async()=>{const n=at,t=await sayLetter(n);if(at===n&&!recorder)$('ngNote').textContent=t};$('ngHear').onclick=()=>quiz&&sayLetter(quiz.list[quiz.n]);$('ngRec').onclick=record;
$('ngDel').onclick=async()=>{const n=at;if(!voices.get(n))return;try{await store('readwrite',o=>o.delete(n))}catch{}voices.delete(n);openLetter(n)};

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
$('goRamen').onclick=()=>{sfx.tap();pick('Who is the chef?','Look at the picture. Put the same food in the bowl!',i=>{chef=i;startRamen()})};
$('goToy').onclick=()=>{sfx.tap();garageOpen()};
$('toyGo').onclick=()=>{sfx.tap();circuitOpen()};
$('goMemory').onclick=()=>{sfx.tap();startMemory()};
$('goSeek').onclick=()=>{sfx.tap();startSeek()};
$('goEdit').onclick=()=>{show('edit');editor()};
$('done').onclick=$('back').onclick=$('toHome').onclick=()=>{stopRec();quiz=null;sfx.tap();show('home')};
$('again').onclick=()=>replay&&replay();
const drawMute=()=>{$('waves').style.display=mute?'none':'';$('sound').setAttribute('aria-label',mute?'Turn sound on':'Turn sound off')};
$('sound').onclick=()=>{mute=!mute;try{localStorage.setItem('mute',mute?'1':'0')}catch{}drawMute();sfx.tap()};drawMute();
cv.addEventListener('pointerdown',e=>{
  const x=e.clientX/K,y=e.clientY/K;
  if(mode==='run')jump();else if(mode==='drive')steer(y);else if(mode==='track')trackDown();else if(mode==='seek')tapSeek(x,y);
  else if(mode==='home'&&x>VW/2+34&&x<VW/2+176&&y>homeSpot(0)[1]-86&&y<homeSpot(0)[1]+10){beep=1.2;sfx.honk()}
  else if(mode==='home')HO.forEach((n,i)=>{const[a,b,s]=homeSpot(i);if(Math.abs(x-a)<38&&y<b+10&&y>b-F[n].tall*s-10){hop[n]=1.500;sfx.hello(n)}});
});
cv.addEventListener('pointermove',e=>{if(mode==='drive'&&(e.buttons||e.pointerType==='touch'))steer(e.clientY/K)});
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
  if(mode==='run')run(dt);else if(mode==='drive')drive(dt);else if(mode==='ramen')ramen(dt);else if(mode==='track')track(dt);else if(mode==='seek')seek(dt);else if(mode==='home')home(dt);else idle();
  bits=bits.filter(b=>(b.t-=dt)>0);for(const b of bits){b.vy+=620*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;G.save();G.translate(b.x,b.y);G.rotate(b.t*7);G.fillStyle=b.c;G.fillRect(-4,-3,8,6);G.restore()}
  requestAnimationFrame(tick);
}
size();show('home');requestAnimationFrame(tick);
}

// Keep a copy on the phone so the game opens without internet
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
