// The disc page: a menu beside the TV. The TV also plays the loading animation and the ejecting one.
const stageBox=$('main'),work=$('#work'),menu=$('#menu'),tv=$('#tv'),glass=$('#glass')
const shots={                                            // pictures the TV can show from each project
 fifa:['513_0','514_0','513_2','514_2'],'the-300':['522_0','522_1','522_2'],aukera:['533_0','533_1','533_2'],srh:['541_0','541_1','541_2'],'wrogn-app':['542_0','542_1','542_2'],'social-media':['543_1','543_0','543_2'],
 activewear:['613_5','613_0','612_0'],'blazers-suits':['622_0','622_3','623_0'],essentials:['631_0','631_1','631_2'],'ad-creatives':['632_0','632_1','632_2'],catalogue:['633_0','633_1','633_2'],
 photographs:['7_3','7_6','7_10','7_12','7_0','7_15','7_17'],instant:['film_2','film_5','film_7'],
 'the-seat':['8112_3','8112_0','8112_1'],illustrations:['812_1','812_0'],'graphic-novel':['813_0','813_1'],tick:['poster1.jpg'],'a-cows-dream':['poster0.jpg'],'hero-knight':['poster2.jpg'],
 mnn:['912_1','913_1','913_2'],'pearls-culinary':['922_3','922_1','923_3'],'folklore-horror':['explore2.jpg'],'product-storytelling':['explore1.jpg'],'projection-mapping':['explore3.jpg']
}
// The glass is only a few hundred squares wide, so it uses the light copies in m/t (480 wide). A picture added above needs one there too.
const pictures={},picture=x=>pictures[x]??=Object.assign(new Image(),{src:x.includes('.')?'m/'+x:'m/t/'+x+'.webp'})

menu.innerHTML='<h1 class=tag>MENU</h1><div class=rows><i class="fill aura"></i>'+names.map(n=>'<button><span>'+n+'</span></button>').join('')+'</div>'
const rows=[...menu.querySelectorAll('button')],fill=menu.querySelector('.fill'),glow1=work.querySelector('.flare')
let moving=false,tvClock,mode='show',since=0,bag=[],onAir=null

// Pick a disc.
function select(i){
 const was=sel;sel=(i+names.length)%names.length
 work.style.setProperty('--c',colors[sel]);work.style.setProperty('--ink',inks[sel]||colors[sel]);hue(fill,sel)
 rows.forEach((b,k)=>b.setAttribute('aria-pressed',k===sel))
 mark(was!==sel);if(was!==sel&&stageBox.dataset.at==='discs'&&!v.open&&!moving)flareUp(glow1,sel,Math.max(tv.getBoundingClientRect().bottom,rows.at(-1).getBoundingClientRect().bottom));if(!v.open){bag=[];tune()}show();warm(sel)
}
// The screen is wide, so an upright picture shares it with another from the same project instead of losing its head.
const upright=x=>dims[x]&&dims[x][0]<dims[x][1]*.95
const mate=([slug,x])=>{if(!upright(x))return null;const l=shots[slug].filter(upright),i=l.indexOf(x);return l.length>1?l[(i+1)%l.length]:null}
// The TV shows work from the selected disc in no particular order, and never the same picture twice in a row.
function tune(){
 clearTimeout(tvClock)
 if(!discUp)return
 if(!bag.length){
  bag=mix(inside(sel).flatMap(q=>shots[q.slug].map(x=>[q.slug,x])))
  if(onAir&&bag[bag.length-1][1]===onAir[1])bag.unshift(bag.pop())
  // One that is already here goes first, so the screen changes the moment the category does.
  const here1=x=>[x[1],mate(x)].every(y=>!y||pictures[y]?.naturalWidth)
  let k=bag.length-1;while(k>=0&&!(here1(bag[k])&&bag[k][1]!==onAir?.[1]))k--
  if(k<0)k=bag.findIndex(x=>x[1]===shots[inside(sel)[0].slug][0]&&x[1]!==onAir?.[1])   // or the one that was asked for first
  if(k>=0)bag.push(...bag.splice(k,1))
 }
 onAir=bag.pop();since=0
 if(bag.length){const next=bag[bag.length-1],m=mate(next);picture(next[1]);if(m)picture(m)}
 tvClock=setTimeout(()=>{if(stageBox.dataset.at==='discs'&&!v.open&&mode==='show')tune()},2600)
}
const idle=()=>stageBox.dataset.at==='discs'&&!v.open&&!moving
rows.forEach((b,i)=>{
 b.onclick=()=>{if(idle())i===sel?play():select(i)}
 b.onpointerenter=e=>{clearTimeout(menu.rest);if(e.pointerType==='mouse')menu.rest=setTimeout(()=>{if(i!==sel&&idle())select(i)},45)}  // rest on it, not just cross it
 b.onpointerleave=()=>clearTimeout(menu.rest)
})
glass.onclick=()=>play()                                  // whatever is on screen, a category opens at its top
addEventListener('keydown',e=>{
 if(!idle()||booklet.open)return
 const d={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
 if(d){e.preventDefault();select(sel+d);rows[sel].focus()}
 if(e.key==='Escape'&&!drawer(false))ejectDisc()
})

// The selected row fills from the left with its colour, which drifts gently inside it.
function mark(fresh,delay=0){
 const b=rows[sel];fill.style.top=b.offsetTop+'px';fill.style.height=b.offsetHeight+'px'
 if(fresh&&!quiet)fill.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:380,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'})
}
addEventListener('resize',()=>mark(false));document.fonts.ready.then(()=>mark(false))

// The picture on the glass.
const face=glass.querySelector('canvas'),ink=face.getContext('2d'),tiny=document.createElement('canvas'),tinyInk=tiny.getContext('2d')
// The drawing has its own size. A picture is as big as the glass really is, so each of its squares is a whole number of screen dots and has a hard edge.
let grid=[0,0,1]
function glassSize(){const p=Math.min(3,devicePixelRatio||1),b=Math.max(1,Math.floor(p*(page.w<761?1.5:2)));grid=[Math.round(glass.clientWidth*p/b),Math.round(glass.clientHeight*p/b),b]}
function sheet(w,h,hard){if(face.width!==w||face.height!==h){face.width=w;face.height=h}face.style.imageRendering=hard?'pixelated':'auto'}
const film1=page.w<761?[800,470]:[1280,752]             // the loading and ejecting films: five or eight dots for each of their squares
sheet(...film1);addEventListener('resize',()=>{grid[0]=0})
// The pictures are made of small squares too. Each is shrunk once, in halves so nothing is lost, and kept.
const shrunk=new Map()
// Shrinking softens a picture, so its edges are brought back.
function crisp(q,w,h){
 const p=q.getImageData(0,0,w,h),d=p.data,a=d.slice(),l=w*4
 for(let y=1;y<h-1;y++)for(let i=y*l+4,e=y*l+l-4;i<e;i++)if(i%4<3)d[i]=a[i]+.3*(a[i]*4-a[i-4]-a[i+4]-a[i-l]-a[i+l])/2
 q.putImageData(p,0,0)
}
function shrink(im,w,h){
 w=Math.round(w);h=Math.round(h);const id=im.src+w+'x'+h;let c=shrunk.get(id);if(c)return c
 let from=im,fw=im.naturalWidth,fh=im.naturalHeight
 while(fw>w*2){const q=document.createElement('canvas');q.width=fw=fw>>1;q.height=fh=Math.max(1,fh>>1);q.getContext('2d').drawImage(from,0,0,fw,fh);from=q}
 c=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(from,0,0,w,h);crisp(q,w,h)
 if(shrunk.size>60)shrunk.clear();shrunk.set(id,c);return c
}
function drawTv(t){
 requestAnimationFrame(drawTv)
 if(stageBox.dataset.at!=='discs'||v.open&&!moving||booklet.open)return
 if(mode==='off'){const w=face.width,h=face.height;ink.clearRect(0,0,w,h);return}
 if(mode==='dvd')return drawDvd(t)
 if(mode==='eject'&&t>=ejecting)return drawEject((t-ejecting)/1000)
 if(!onAir)return tune()
 const m=mate(onAir),pair=[picture(onAir[1]),...m?[picture(m)]:[]];if(pair.some(im=>!im.naturalWidth))return
 since||=t;if(!grid[0])glassSize();if(!grid[0])return
 const w=grid[0]*grid[2],h=grid[1]*grid[2];sheet(w,h,true)
 const age=t-since,n=quiet||age>240?grid[0]:age<75?11:age<150?24:60
 const drift=quiet?.3:.14+.4*Math.min(1,age/3200),W=n,H=n===grid[0]?grid[1]:Math.round(n*h/w),to=tinyInk
 if(tiny.width!==W||tiny.height!==H){tiny.width=W;tiny.height=H}
 to.imageSmoothingEnabled=true;to.imageSmoothingQuality='high'
 pair.forEach((im,i)=>{
  const pw=W/pair.length,s=Math.max(pw/im.naturalWidth,H/im.naturalHeight)*(pair.length>1?1:1.04),dw=im.naturalWidth*s,dh=im.naturalHeight*s
  const x=(pw-dw)*(dw>pw*1.2?drift:.5),y=(H-dh)*(dh>H*1.2?drift:pair.length>1?.25:.5)
  to.save();to.beginPath();to.rect(Math.round(i*pw),0,Math.ceil(pw),H);to.clip();to.drawImage(shrink(im,dw,dh),Math.round(i*pw+x),Math.round(y));to.restore()
 })
 ink.imageSmoothingEnabled=false;ink.drawImage(tiny,0,0,w,h);ink.imageSmoothingEnabled=true
}
requestAnimationFrame(drawTv)
// As soon as the cover's disc is in: one picture for each category, then the large pictures behind the menu, and the rest of these quietly.
discFirst.then(async()=>{
 const first=names.flatMap((_,c)=>{const s=inside(c)[0].slug,x=shots[s][0];return[x,mate([s,x])].filter(Boolean)})
 first.forEach(x=>picture(x).fetchPriority='high')
 await Promise.race([Promise.all(first.map(x=>loaded(picture(x)))),wait(4000)]);tvHere()
 for(const x of [...heads.flat().map(h=>h[0]),...Object.values(shots).flat()])if(!pictures[x]){pictures[x]=Object.assign(new Image,{fetchPriority:'low'});pictures[x].src=x.includes('.')?'m/'+x:'m/t/'+x+'.webp'}
})

// Loading. The same bounce every time, but it starts somewhere new, heads another way and runs through the colours in another order.
let dvd=null
async function loading(){
 dvd=bits.start();mode='dvd'
 await new Promise(done=>dvd.done=done)
}
function drawDvd(t){
 const s=(t-(dvd.t0??=t))/1000
 sheet(...film1);bits.load(Math.min(s,bits.T),dvd);ink.clearRect(0,0,face.width,face.height);bits.show(ink,face.width,face.height)
 if(s>=bits.T)dvd.done()
}

// Ejecting: the last picture stays underneath until the drawing has covered it.
let ejecting=0,before=null
function drawEject(s){
 if(!before){before=document.createElement('canvas');before.width=face.width;before.height=face.height;before.getContext('2d').drawImage(face,0,0)}
 const [w,h]=film1;sheet(w,h)
 ink.globalAlpha=1;ink.clearRect(0,0,w,h);if(s<.45){ink.imageSmoothingEnabled=false;ink.drawImage(before,0,0,w,h)}
 bits.eject(s,sel);bits.show(ink,w,h)
}

// The TV starts in the middle, then moves to one side and the menu appears beside it. Leaving does the same in reverse.
work.querySelector('.skip').textContent=matchMedia('(pointer:coarse)').matches?'TAP ANYWHERE TO SKIP':'CLICK ANYWHERE TO SKIP'
const smooth='cubic-bezier(.65,0,.15,1)'
function middle(){                                        // the move from the TV's place on the page to the middle of the screen
 const r=tv.getBoundingClientRect(),x=page.w/2-r.left-r.width*.47       // the screen, not the board beside it, sits in the middle
 return'translate('+x+'px,'+(page.h*.485-r.top-r.height/2)+'px)'
}
// Every move between pages has a number. Pressing Back stops the one that is running, wherever it has got to, and clears up after it.
let trip=0
const played=a=>a.finished.catch(()=>{})
function halt(){
 if(!moving&&!leaving)return false
 trip++;moving=leaving=false
 dvd?.done?.();dvd=null;before=null;mode='show'
 for(const el of [tv,work,$('#cover')])el.getAnimations().forEach(a=>a.cancel())
 work.classList.remove('solo','leaving');tv.style.transform=work.style.transform='';cut.style.display='none';v.classList.remove('cutting')
 return true
}
async function arrive(){
 const my=++trip
 discHere()
 moving=true;mode='off'
 // A plain fade to black, then the TV alone.
 await played($('#cover').animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-in-out'}));if(my!==trip)return
 work.classList.add('solo');select(sel);clearTimeout(tvClock);stage('discs')
 const pose=middle();tv.style.transform=pose
 await played(tv.animate([{opacity:0},{opacity:1}],{duration:520,easing:'ease-out'}));if(my!==trip)return
 await loading();if(my!==trip)return
 mode='show';tune();work.classList.remove('solo')           // the picture after the first is already here
 mark(true,320)
 tv.style.transform=''
 await played(tv.animate([{transform:pose},{transform:'none'}],{duration:820,easing:smooth}));if(my!==trip)return
 moving=false;return true
}
work.addEventListener('click',()=>{if(work.classList.contains('solo'))dvd?.done?.()})
addEventListener('keydown',e=>{if(work.classList.contains('solo')&&['Enter',' ','Escape'].includes(e.key)){e.preventDefault();dvd?.done?.()}})

async function ejectDisc(){
 if(!idle())return
 const back=()=>{stage('cover');sync()}
 if(quiet)return back()
 const my=++trip
 moving=true;clearTimeout(tvClock);drawer(false)
 const pose=middle();dvd=null
 work.classList.add('solo','leaving')
 before=null;ejecting=performance.now()+380;mode='eject'              // the colours start to rise while it is still moving
 await played(tv.animate([{transform:'none'},{transform:pose}],{duration:720,easing:smooth}));if(my!==trip)return
 tv.style.transform=pose
 await wait(ejecting+bits.END*1000-performance.now());if(my!==trip)return              // the picture has gone out
 mode='off'
 const out=tv.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-in-out',fill:'forwards'});await played(out);if(my!==trip)return
 back()                                                   // the cover fades up from black
 await wait(450);if(my!==trip)return
 out.cancel()
 tv.style.transform='';work.classList.remove('solo','leaving');mode='show'
 moving=false
}

// Into a project: the picture on the glass comes forward, breaks into large pixels, and the page is underneath. MENU runs it backwards.
const cut=document.createElement('canvas'),cutInk=cut.getContext('2d')
cut.id='cut';cut.setAttribute('aria-hidden','true');v.append(cut)
const frames=(T,f)=>new Promise(done=>{let t0;const my=trip;requestAnimationFrame(function go(t){if(my!==trip)return done();t0??=t;const u=Math.min(1,(t-t0)/T);f(u);u<1?requestAnimationFrame(go):done()})})
// Where the glass is on its way from the page (0) to filling the window (1).
function closeUp(r,E){
 const s=Math.pow(Math.max(page.w/r.width,page.h/r.height)*1.02,E),w=r.width*s,h=r.height*s
 const x=r.left+r.width/2+(page.w/2-r.left-r.width/2)*E,y=r.top+r.height/2+(page.h/2-r.top-r.height/2)*E
 return{s,x:x-w/2,y:y-h/2,w,h}
}
let cellSize=1,pushEase
function drawCut(q){
 cutInk.clearRect(0,0,cut.width,cut.height);cutInk.imageSmoothingEnabled=false
 cutInk.drawImage(face,q.x/cellSize,q.y/cellSize,q.w/cellSize,q.h/cellSize)
}
function openCut(){cellSize=page.w<761?1.5:2;cut.width=Math.ceil(page.w/cellSize);cut.height=Math.ceil(page.h/cellSize);cut.style.display='block'}
async function push1(r,into){
 pushEase??=curve(.7,0,.2,1)
 await frames(into?640:620,u=>{
  const E=into?pushEase(u):1-pushEase(u),q=closeUp(r,E)
  drawCut(q);cut.style.opacity=Math.max(0,Math.min(1,(E-.12)/.45))
  work.style.transform='translate('+(q.x-r.left*q.s)+'px,'+(q.y-r.top*q.s)+'px) scale('+q.s+')'
 })
}
// Big squares of the picture drop away one after another and the page is behind them. Leaving, they land again. EJECT does the same on the glass.
// If the page's own pictures are still on their way, the first squares fall slowly in the meantime, so the screen is never still.
async function squares(away,ready){
 const n=Math.max(44,page.w/20)/cellSize,X=Math.ceil(cut.width/n),Y=Math.ceil(cut.height/n),full=document.createElement('canvas')
 full.width=cut.width;full.height=cut.height;full.getContext('2d').drawImage(cut,0,0)
 let last=''
 const draw=u=>{
  const k=away?1-u:u,now1=Array.from({length:X*Y},(_,i)=>bits.rnd(i%X+3,Math.floor(i/X)+7)<k?1:0).join('')
  if(now1!==last){
   last=now1;cutInk.clearRect(0,0,cut.width,cut.height)
   for(let j=0,i=0;j<Y;j++)for(let q=0;q<X;q++,i++)if(now1[i]==='1'){const x=Math.round(q*n),y=Math.round(j*n),w=Math.min(cut.width,Math.round((q+1)*n))-x,h=Math.min(cut.height,Math.round((j+1)*n))-y;if(w>0&&h>0)cutInk.drawImage(full,x,y,w,h,x,y,w,h)}
  }
  if(u===0)cut.style.opacity=1                             // landing: shown only now, when it starts empty
 }
 if(!ready)return frames(460,draw)
 let here1=false,gone=0,was=0;ready.then(()=>here1=true)
 const my=trip
 await new Promise(done=>requestAnimationFrame(function go(t){
  if(my!==trip)return done()
  const ms=was?Math.min(50,t-was):0;was=t
  gone=Math.min(1,gone+(here1?ms/460:ms*(.55-gone)/900));draw(gone)
  gone<1?requestAnimationFrame(go):done()
 }))
}
async function play(slug){
 if(!idle())return
 slug??=inside(sel)[0].slug
 if(quiet)return visit(slug)
 const my=++trip
 moving=true;drawer(false);clearTimeout(tvClock)
 const r=glass.getBoundingClientRect()
 openCut();cut.style.opacity=0
 v.classList.add('cutting');visit(slug)
 await push1(r,true);if(my!==trip)return
 v.classList.remove('cutting');work.style.transform=''
 await squares(true,onScreen(400,true));if(my!==trip)return
 cut.style.display='none';moving=false
}
async function leave(){
 if(!v.open||moving)return
 const c=cat,from=now
 if(quiet){closeDisc();select(c);return}
 const my=++trip
 moving=true;drawer(false);player.classList.remove('small')
 reading=false;select(c)
 // The TV is showing the project being left, so that is what it shrinks back to.
 bag=[];tune();clearTimeout(tvClock);if(shots[from])onAir=[from,shots[from][0]]
 await Promise.race([picture(onAir[1]).decode().catch(()=>{}),wait(500)]);if(my!==trip)return
 since=performance.now()-400
 await frames(40,()=>{});if(my!==trip)return
 const r=glass.getBoundingClientRect()
 cut.style.opacity=0;openCut();drawCut(closeUp(r,1))
 await squares(false);if(my!==trip)return
 v.classList.add('cutting')
 await push1(r,false);if(my!==trip)return
 work.style.transform='';cut.style.display='none'
 const stepped=new Promise(done=>addEventListener('popstate',done,{once:true}))
 closeDisc();v.classList.remove('cutting');await Promise.race([stepped,wait(200)]);if(my!==trip)return   // the address has stepped back too
 moving=false
 tvClock=setTimeout(()=>{if(stageBox.dataset.at==='discs'&&!v.open&&mode==='show')tune()},2600)
 rows[sel].focus({preventScroll:true})
}
