// The cover: one disc, seen flat from the front, always turning.
// SHUFFLE gives it four quick turns in one second, and it comes out of them as the next disc.
// Drag the disc to turn it by hand, like a record. Click the words to run them as code again.
const mix=l=>{for(let i=l.length;i>1;){const j=Math.floor(Math.random()*i--);[l[i],l[j]]=[l[j],l[i]]}return l}
// A cubic easing curve, also used by the move into a project.
function curve(x1,y1,x2,y2){
 const f=(p,q,s)=>3*p*s*(1-s)**2+3*q*s*s*(1-s)+s**3
 return u=>{let l=0,h=1;for(let i=0;i<22;i++){const m=(l+h)/2;f(x1,x2,m)<u?l=m:h=m}return f(y1,y2,l)}
}
// Two colours for each disc, in the order of the pictures: ARJUN.SYS, then VISUAL PORTFOLIO.
const discs=[
 ['#b8ff6e','#8d6bff'],['#ff8fb0','#4fd67a'],['#ffb02e','#ff4f4a'],['#ffffff','#9fb4ff'],['#e4ecff','#4f8dff'],['#ffc38a','#ff5a1f'],
 ['#ff6256','#3f9dff'],['#ffe135','#ff3f97'],['#d7c4ff','#ff8ccb'],['#6dff9a','#14e060'],['#8fe6ff','#ff8a3a']]

let leaving=false                                         // true from ENTER until the menu is up
const sky=(()=>{
const cover=$('#cover'),platter=$('#platter'),title=$('#title'),words=[...title.children]
const CALM=22                                             // degrees a second, the usual turn
const TURN=curve(.5,0,.16,1),COAST=u=>1-(1-u)**3
let shown=0,front=0,way=1,busy=false,again=false,opened=false,grab=null,spin=null

// ---- two discs, one in use and one waiting
const sides=[0,1].map(()=>{const el=document.createElement('span');el.innerHTML='<img alt="" draggable=false>';platter.append(el);return{el,im:el.firstChild,angle:0,rate:0,push:null}})
const got={}
// Here once it has downloaded. Browsers can put off unpacking a picture in a window nobody is looking at, so that part is not waited for long.
const arrived=im=>new Promise((yes,no)=>{im.complete&&im.naturalWidth?yes():(im.onload=yes,im.onerror=no)}).then(()=>Promise.race([im.decode().catch(()=>{}),wait(1200)]))
const fetchDisc=i=>got[i]??=(async()=>{const im=Object.assign(new Image,{fetchPriority:'high',src:src(a[1][i])});await arrived(im);return im})().catch(e=>{delete got[i];throw e})
async function prepare(i){
 const im=await fetchDisc(i),s=sides[1-front]
 s.im.setAttribute('src',im.getAttribute('src'));normalize(s.im,1);await arrived(s.im).catch(()=>{})
}
// The order. The main disc always opens a round; the other ten follow in a new random order, none twice.
const others=()=>mix([...Array(discs.length-1).keys()].map(i=>i+1))
let queue=others()
const next=()=>{if(!queue.length)queue=[0,...others()];return queue[0]}
const ready=()=>fetchDisc(next()).catch(()=>{})

// On a phone the disc always runs off both sides as well as the top. In a very short window it is a whole disc instead; it never just touches the sides.
const bleed=(W,low)=>low<W*.6?low/1.72:Math.min(W*.608,Math.max(low/1.45,W*.565))
// ---- where things are, from the dock upwards. The name keeps its size; the disc runs off the top.
function measure(){
 view.fit()
 const {W,H,z}=view,tall=W/H<.85,k=tall?Math.min(W/390,H/844):1,w=tall?296*k:Math.min(W-120,1320,H*1.55)*.855
 const F=w/(tall?5:9)/.6364,cap=F*.64,small=F*.215,sc=small*.7          // VISUAL PORTFOLIO is a fifth of the name's size
 const sub=H-(tall?122:118)-(tall?27*k:H*.046)-sc/2,last=sub-sc/2-cap*(tall?.4:.36)-cap/2,first=tall?last-cap-F*.36:last
 const low=first-cap/2-(tall?46*k:H*.07),R=tall?(view.ph?bleed(W,low):Math.min(250*k,low/1.62)*.95):Math.min(low/1.14,W*.31,H*.5)*.9
 const at=(el,y,size)=>{el.style.top=y*z+'px';el.style.fontSize=size*z+'px'}
 at(words[0],first,F);at(words[1],last,F);at(words[2],sub,small);title.classList.toggle('tall',tall)
 const left=(W-w)/2;words[0].style.left=left*z+'px';words[1].style.left=(tall?left:left+w*5/9)*z+'px'
 platter.style.cssText='width:'+R*2*z+'px;height:'+R*2*z+'px;left:'+W/2*z+'px;top:'+(low-R)*z+'px'
}

// ---- how it turns
function go(s,to,ms,ease){s.push={from:s.rate,to,ms,ease,t0:performance.now()}}
// Turning at its usual pace, the disc is handed to the browser as one endless animation. It then keeps turning smoothly even while the page is busy.
function hold1(s){
 if(!s.run)return
 s.angle=(s.run.from+s.run.rate*(s.run.currentTime||0)/1000)%360
 s.el.style.transform='rotate('+s.angle+'deg)';s.run.cancel();s.run=null
}
function glide1(s){
 const from=s.angle,dir=Math.sign(s.rate)
 s.run=Object.assign(s.el.animate([{transform:'rotate('+from+'deg)'},{transform:'rotate('+(from+360*dir)+'deg)'}],{duration:360000/Math.abs(s.rate),iterations:Infinity}),{from,rate:s.rate})
}
let last=0
function frame(t){
 requestAnimationFrame(frame)
 const dt=Math.min(50,t-last)/1000;last=t
 if(!opened||stageBox.dataset.at!=='cover')return
 // Both discs make the four turns together while the new one fades in over the old.
 const u=spin===null?1:num.clamp((performance.now()-spin)/1000,0,1),extra=u<1?way*1440*TURN(u):0
 if(u===1)spin=null
 sides.forEach((s,i)=>{
  if(s.run){if(i===front&&u===1&&!s.push&&!grab&&s.rate===s.run.rate)return;hold1(s)}
  if(s.push){const p=s.push,n=num.clamp((t-p.t0)/p.ms,0,1);s.rate=p.from+(p.to-p.from)*p.ease(n);if(n===1)s.push=null}
  if(quiet&&!grab)s.rate=0
  const top=i===front,o=top?num.clamp((u-.35)/.28,0,1):u<1?num.clamp((.8-u)/.17,0,1):0
  if(!(grab&&top))s.angle=(s.angle+s.rate*dt)%360
  const there=o>.004&&s.im.hasAttribute('src')            // some browsers outline a picture that has no file yet
  s.el.style.visibility=there?'visible':'hidden'
  if(!there)return
  s.el.style.zIndex=top?2:1;s.el.style.opacity=o;s.el.style.transform='rotate('+(s.angle+extra)+'deg)'
  if(top&&u===1&&!s.push&&!grab&&s.rate&&!busy)glide1(s)
 })
}
const paint=i=>{const [one,two]=discs[i];cover.style.setProperty('--ink1',one);cover.style.setProperty('--ink2',two);dock.tones(one,two)}
const write=o=>Promise.all(words.map((el,i)=>scramble(el,{time:[900,1050,950][i],hold:[0,60,160][i],...o})))
async function shuffle(){
 if(!opened||leaving)return
 if(busy){again=true;return}
 busy=true;grab=null;platter.classList.remove('held')
 const i=next(),old=sides[front]
 if(!await Promise.race([prepare(i).then(()=>true,()=>false),wait(8000).then(()=>false)])||leaving){busy=again=false;return}
 hold1(old);const s=sides[1-front];s.angle=old.angle;s.push=old.push=null;s.rate=old.rate=way*CALM
 front=1-front;if(!quiet)spin=performance.now();shown=i;queue.shift();ready()
 await wait(quiet?0:300);if(!leaving){paint(i);write({time:620})}
 await wait(quiet?200:720);busy=false
 if(again){again=false;if(stageBox.dataset.at==='cover')shuffle()}
}

// ---- by hand: hold the disc to stop it, drag to turn it, let go and it runs on the way it was thrown
const angleOf=e=>{const r=platter.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
platter.onpointerdown=e=>{
 if(busy||!opened||leaving||e.button)return
 const s=sides[front];hold1(s);s.push=null;s.rate=0;grab={id:e.pointerId,a:angleOf(e),t:e.timeStamp,v:0}
 platter.setPointerCapture(e.pointerId);platter.classList.add('held')
}
platter.onpointermove=e=>{
 if(!grab||e.pointerId!==grab.id)return
 const now1=angleOf(e),step=((now1-grab.a+540)%360)-180,ms=Math.max(1,e.timeStamp-grab.t)
 sides[front].angle+=step;grab.v=grab.v*.6+step/ms*400;grab.a=now1;grab.t=e.timeStamp
}
platter.onpointerup=platter.onpointercancel=e=>{
 platter.classList.remove('held')
 if(!grab||e.pointerId!==grab.id)return
 const v=e.timeStamp-grab.t>90?0:num.clamp(grab.v,-900,900),s=sides[front];grab=null
 if(Math.abs(v)>40)way=Math.sign(v)
 s.rate=quiet?0:v;if(!quiet)go(s,way*CALM,600+Math.abs(v)*2.6,COAST)
}
words.forEach(el=>el.onclick=()=>{if(opened&&!leaving)write()})

// First the words write themselves in code on black, then the first disc turns in behind them.
async function opening(){
 opened=true;busy=true;paint(0)
 const ok=prepare(0).then(()=>true,()=>false);ok.then(discHere)
 await Promise.race([Promise.all(['100px D','400 16px Satoshi'].map(f=>document.fonts.load(f))).catch(()=>{}),wait(1800)])
 measure();title.classList.add('on')
 await Promise.all([write({blank:true}),Promise.race([ok,wait(9000)])])
 front=1-front;sides[front].rate=CALM;if(!quiet)spin=performance.now();platter.classList.add('on');ready();await wait(quiet?0:1000);busy=false
}
return{
 shuffle,
 arrive(){if(!opened)return opening();paint(shown);spin=null;busy=again=false;hold1(sides[front]);sides[front].push=null;sides[front].rate=way*CALM;write()},
 start(){measure();requestAnimationFrame(frame);new ResizeObserver(()=>measure()).observe(cover)}
}
})()

key('shuffle').onclick=()=>sky.shuffle()
key('enter').onclick=()=>enter()
addEventListener('keydown',e=>{
 if(stageBox.dataset.at!=='cover'||v.open||booklet.open||leaving)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();sky.shuffle()}
})
async function enter(){
 if(leaving||moving)return
 leaving=true;sel=0                                       // the menu always starts at the top
 go1(1,'#discs')
 if(quiet){select(0);stage('discs')}
 else if(!await arrive())return                           // Back was pressed on the way
 leaving=false
 rows[sel].focus({preventScroll:true})
}
function stage(where){
 stageBox.dataset.at=where;place1();show()
 if(where==='discs'){if(!v.open&&!moving)tune()}
 else{clearTimeout(tvClock);sky.arrive()}
}
sky.start();dock.start()
