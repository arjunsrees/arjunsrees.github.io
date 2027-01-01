// Every project page. All project text comes from content.js.
// A main project is a case with its text on black, then its full-width page underneath.
const projects=[
 ['fifa',0],['the-300',0],['aukera',0],['srh',0],['wrogn-app',0],['social-media',0],
 ['activewear',1],['blazers-suits',1],['essentials',1],['ad-creatives',1],['catalogue',1],
 ['photographs',2],['instant',2],
 ['the-seat',3],['illustrations',3],['graphic-novel',3],['tick',3],['a-cows-dream',3],['hero-knight',3],
 ['mnn',4],['pearls-culinary',4],['folklore-horror',4],['product-storytelling',4],['projection-mapping',4]
].map(([slug,cat],i)=>({slug,cat,title:[t[35],t[56],t[75],t[89],t[91],t[93],t[100],t[124],t[148],t[150],t[152],'PHOTOGRAPHS','INSTANT FILM',t[176],t[171],t[174],t[187],t[189],t[191],t[202],t[212],t[224],t[222],t[226]][i].trim()}))

const put=(html,cl,slug)=>{const x=block(html,false,cl);if(slug)x.dataset.p=slug;return x}
const pics=(ids,alt)=>ids.map((x,i)=>pic(x,alt+(ids.length>1?' '+(i+1):''))).join('')
const tiles=(ids,alt,cl='')=>'<div class="tiles z '+cl+'" style="--n:'+ids.length+'">'+pics(ids,alt)+'</div>'
const notes=(...ids)=>'<div class=brief>'+ids.slice(0,-1).map((i,k)=>'<div><b>'+t[i]+'</b>'+p(i+1,ids[k+1]-1)+'</div>').join('')+'</div>'

// The case on the left, its text on the right, and the project's own page underneath.
function album(slug,id,i,cl,html){
 const set=document.createElement('div')
 set.className='set';set.dataset.p=slug
 set.innerHTML='<article class=opener><div class=jewel style="--art:url('+src(a[id][0])+')">'+pic(a[id][0],t[i])+'<i class=gleam></i></div><div>'+title(i)+p(i+1,i+2)+'<strong>'+dotted(t[i+3])+'</strong></div></article><article class="sheet '+cl+'">'+html+'</article>'
 g.append(set)
 return set.lastChild
}
// Smaller projects: text and pictures share one row, with no gaps. Each has its own colour, so no heading is needed.
const band=(cl,slug,i,html,end=i+1)=>put('<div class=say>'+title(i)+p(i+1,end)+'</div>'+html,'band '+cl,slug)

// Films preview silently while they are on screen: a short clip that loops, over a still of its own first frame.
// The clip only fades in once it has a frame to show, so nothing blinks. PLAY swaps in the whole film, with sound.
const film=(file,i,shape)=>'<div class=film data-film='+file+' style="aspect-ratio:'+shape+'"><img src="m/'+file+'-p.jpg" alt=""><video playsinline muted loop preload=none aria-label="'+t[i]+'" src="m/'+file+'-p.mp4"></video><button aria-label="Play '+t[i]+'">PLAY</button></div>'
const reel=(cl,...films)=>put(films.map(([slug,file,i,shape])=>'<figure class='+slug+' data-p='+slug+'>'+film(file,i,shape)+'<figcaption>'+title(i)+p(i+1)+'</figcaption></figure>').join(''),'reel '+cl)
let filmWatch,ahead
let stopFolders=()=>{filmWatch?.disconnect();ahead?.disconnect();g.querySelectorAll('video').forEach(x=>x.pause())}
function watchFilms(){
 const saving=quiet||navigator.connection?.saveData
 filmWatch=new IntersectionObserver(entries=>entries.forEach(e=>{
  const x=e.target;if(x.controls){if(!e.isIntersecting)x.pause();return}
  if(e.isIntersecting&&!saving)x.play().catch(()=>{});else x.pause()
 }),{root:$('#viewport'),threshold:.3})
 g.querySelectorAll('.film').forEach(f=>{
  const x=f.querySelector('video'),live=()=>f.classList.add('live')
  x.muted=true
  x.requestVideoFrameCallback?x.requestVideoFrameCallback(live):x.addEventListener('timeupdate',live,{once:true})
  f.lastChild.onclick=()=>{
   g.querySelectorAll('video').forEach(o=>o.pause())
   f.classList.add('on','live');x.loop=false;x.src='m/'+f.dataset.film+'.mp4';x.controls=true;x.muted=false;x.play();x.focus()
  }
  filmWatch.observe(x)
 })
 // Pictures and clips a screen or two away are made ready before they are needed.
 ahead=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return
  ahead.unobserve(e.target)
  if(e.target.matches('video')){if(!saving)e.target.preload='auto'}else e.target.decode().catch(()=>{})
 }),{root:$('#viewport'),rootMargin:'160% 0px'})
 g.querySelectorAll('img,video').forEach(x=>ahead.observe(x))
}
// Each picture is loaded at the size it is shown, straight away, nearest first. Nothing waits for the scroll.
let aim=''                                                // the project being opened: its pictures come first
// A case's shine is cut out with its own cover. Both must ask for the file the same way, or the browser downloads it twice.
const shared=location.protocol.startsWith('http')?{crossOrigin:'anonymous'}:{}
const fileFor=(id,need)=>small[id]&&need<=small[id]*1.2?'m/s/'+id+'.webp':src(id)
const backs={0:['grass',innerWidth<761?'field-s':'field']},held1={}      // a phone gets a smaller field, see projects.css
const holdBacks=(c,hurry)=>{for(const b of backs[c]||[])if(!held1[b]){held1[b]=Object.assign(new Image,{fetchPriority:hurry?'high':'low',src:'m/'+b+'.webp'});held1[b].decode().catch(()=>{})}}
function feed(){
 holdBacks(cat,true)                                      // the page's own background before its pictures
 const dpr=Math.min(3,devicePixelRatio||1),tall=innerHeight,from=(aim&&g.querySelector('[data-p="'+aim+'"]')||g).getBoundingClientRect().top
 aim=''
 for(const im of g.querySelectorAll('img[data-id]')){
  const id=im.dataset.id,[w,h]=dims[id],need=Math.max(im.offsetWidth,getComputedStyle(im).objectFit==='cover'?im.offsetHeight*w/h:0)*dpr
  im.decoding='sync';im.fetchPriority=(r=>r.bottom<from-tall||r.top>from+tall*1.5)(im.getBoundingClientRect())?'low':'high'
  if(im.closest('.jewel'))Object.assign(im,shared)
  im.src=fileFor(id,need)
  // Until it is here, its light copy stands in for it.
  const light=pictures[id];if(!im.complete&&light?.naturalWidth){im.style.background='center/cover no-repeat url('+light.src+')';loaded(im).then(()=>im.style.background='')}
 }
}
// The first things seen in each category, with their widths on a phone and on a desktop. They are fetched while the visitor is still on the menu.
const heads=[[['51_0',332,560],['51_1',393,1440]],[['61_0',332,560],['612_0',149,300],['612_1',149,300],['612_2',353,700]],[['7_7',353,700],['7_13',240,400],['7_4',275,400],['7_15',353,700],['7_1',353,700]],[['811_0',332,560],['8112_3',353,800]],[['91_1',332,560],['912_1',353,800]]]
const warmed={},covers=new Set(['51_0','61_0','811_0','91_1'])
// On the cover nothing else is downloaded until the disc itself is here, so a slow connection never has to share.
let discUp=false,discHere;const discFirst=new Promise(done=>discHere=()=>{discUp=true;done()})
let tvUp=false,tvHere;const tvFirst=new Promise(done=>tvHere=()=>{tvUp=true;done()})   // the small pictures for the menu's screen, see tv.js
tvFirst.then(()=>document.querySelectorAll('#flip img').forEach(x=>x.loading='eager'))  // the portrait in About comes after them
let warming=tvFirst,warmFirst=0
const fetchHeads=(c,hurry)=>warmed[c]??=heads[c].map(([id,ph,wide])=>Object.assign(new Image,{fetchPriority:hurry?'high':'low',...covers.has(id)?shared:{},src:fileFor(id,(innerWidth<761?ph*innerWidth/393:wide*innerWidth/1440)*Math.min(3,devicePixelRatio||1))}))
function warm(i){
 warmFirst=i
 // The one chosen does not queue behind the others. Rows only passed over on the way do not count.
 clearTimeout(warm.t);warm.t=setTimeout(()=>{if(tvUp&&i===warmFirst)fetchHeads(i,true)},220)
 warming=warming.then(async()=>{
  fetchHeads(warmFirst,true);await Promise.race([Promise.all(warmed[warmFirst].map(loaded)),wait(6000)])
  holdBacks(0)
  // The chosen category first, then the ones around it. A new choice goes to the front.
  for(let n=0;n<5;n++){
   const c=[0,1,-1,2,-2].map(o=>(warmFirst+o+5)%5).find(c=>!warmed[c]);if(c==null)return
   await Promise.race([Promise.all(fetchHeads(c).map(loaded)),wait(6000)])
  }
 })
}
const loaded=im=>im.complete?Promise.resolve():new Promise(done=>{im.addEventListener('load',done,{once:true});im.addEventListener('error',done,{once:true})})
// Settles once every picture in view has arrived, or when the time is up.
const onScreen=(most,standIn)=>Promise.race([wait(most),Promise.all([...g.querySelectorAll('img')].filter(im=>{const r=im.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight&&!(standIn&&im.style.background)}).map(loaded))])
g.addEventListener('play',e=>{if(e.target.controls)g.querySelectorAll('video').forEach(x=>{if(x!==e.target)x.pause()})},true)

function campaigns(){
 album('fifa',51,35,'fifa',`
 <div class="full z">${pic('51_1','More than a game campaign banner')}</div>
 <div class=grass>${notes(39,42,46,49)}</div>
 <div class=pitch><div class=team><h3>${t[49]}</h3>${tiles(a[513],'WROGN football catalogue')}</div>
 <div class="team away"><h3>${t[50]}</h3>${tiles(a[514],'WROGN football social media creative')}</div></div>`)

 const nums=Array.from({length:300},(_,i)=>'<span>'+String(i+1).padStart(3,0)+'</span>').join('')
 const first=album('the-300',52,56,'three',`
 <div class=first><div class=nums aria-hidden=true>${nums}</div><div class="nums lit" aria-hidden=true>${nums}</div>${pic('522_1','Limited edition sneaker').replace('<img','<img class=shoe')}</div>
 ${notes(60,63,67,70)}${tiles(['522_0','522_2','522_3'],'The 300 campaign')}`).firstElementChild
 first.onpointermove=e=>{const r=first.getBoundingClientRect();first.style.setProperty('--mx',e.clientX-r.left+'px');first.style.setProperty('--my',e.clientY-r.top+'px')}

 album('aukera',53,75,'aukera',`
 <div class="full z">${pic('53_1','WROGN Rock banner')}</div>
 ${notes(79,82,85,88)}${tiles(a[533],'WROGN Rock diamond stud')}`)

 band('srh','srh',89,tiles(a[541],t[89]))
 band('app','wrogn-app',91,tiles(a[542],t[91]))
 band('social','social-media',93,tiles(a[543],t[93]))
}
function artDirection(){
 const step=t[118].split(' · ')
 album('activewear',61,100,'active',`
 <div class="sum z">${a[612].map((x,i)=>(i?'<span class=sum1 aria-hidden=true>'+(i>1?'=':'+')+'</span>':'')+'<figure>'+pic(x,step[i])+'<figcaption>'+step[i]+'</figcaption></figure>').join('')}</div>
 <dl class=facts><div style="--in:.022em"><dt>50+</dt><dd>products</dd></div><div style="--in:.017em"><dt>200+</dt><dd>visuals</dd></div><div style="--in:.018em"><dt>4</dt><dd>days for the initial catalogue</dd></div></dl>
 <div class="wall z">${pics(a[613],'Activewear catalogue')}</div>${notes(104,108,113,117)}`)
 album('blazers-suits',62,124,'tailored',`
 <div class=halves><div class=suits><h3>SUITS</h3><div class=z>${pics(a[622],'WROGN suit')}</div></div><div class=blaz><h3>BLAZERS</h3><div class=z>${pics(a[623],'WROGN blazer')}</div></div></div>
 ${notes(128,132,139,143)}`)
 band('ess','essentials',148,tiles(a[631],t[148]))
 band('ads','ad-creatives',150,tiles(a[632],t[150]))
 band('cat','catalogue',152,tiles(a[633],t[152]))
}

// Photographs: [id, columns out of 24, height in the row]. Wide, square and tall frames cover about the same area.
const wallA=[['7_7','1/10','end'],['7_13','11/17','start'],['7_4','18/25','center'],['7_15','3/12','start'],['7_1','14/24','end']]
const wallB=[['7_12','1/7','start'],['7_10','8/17','end'],['7_3','18/25','start'],['7_6','2/12','end'],['7_14','15/22','start'],['7_5','1/8','end'],['7_0','9/18','start'],['7_16','19/25','center'],['7_17','4/13','start'],['7_8','15/25','end'],['7_11','1/9','start'],['7_2','9/17','end'],['7_9','17/25','start']]
// Instant photos, in the order they are taken: name, height (every one is 1200 wide), and the corners of the picture inside its white frame, in percent,
// which is the part that starts out blank. Add a line here to add one.
const stack=[
 ['film_9',1435,'6.67% 10.02%,92.5% 9.43%,93.29% 81.9%,7.46% 82.49%'],['film_1',1433,'6.3% 10%,92.3% 9.5%,93.6% 82%,7.2% 82.7%'],['film_3',1437,'6.25% 10.02%,92.5% 9.43%,93.4% 82.2%,7.04% 82.74%'],
 ['film_6',1435,'6.5% 10%,92.6% 9.4%,93.4% 82%,7.3% 82.6%'],['film_8',1439,'6.4% 9.8%,92.92% 9.5%,93.72% 82.2%,7.2% 82.5%'],['film_2',1892,'6.42% 7.95%,92.9% 8.4%,93.7% 81.59%,6.42% 81.59%'],
 ['film_4',1433,'6.68% 10.37%,91.92% 9.78%,93.48% 81.8%,7.46% 82.61%'],['film_7',1881,'6.24% 8.45%,92.48% 8%,93.28% 81.49%,7.03% 81.49%'],['film_5',1887,'6.42% 8.06%,92.48% 8.06%,93.28% 81.54%,6.42% 81.54%']]
for(const [x,h] of stack)dims[x]=[1200,h]

// The finder's brackets and aiming circle, made of the same square dots as the lettering on the dock.
const finder=(()=>{
 const u=4,at=new Set(),dot=(x,y)=>at.add(x+' '+y),X=50,Y=60                  // in dots, across and down
 for(const fx of [0,1])for(const fy of [0,1]){const p=(x,y)=>dot(fx?X-1-x:x,fy?Y-1-y:y);for(let i=9;i<16;i++){p(i,7);p(7,i)}p(8,8)}
 for(let i=0;i<64;i++)dot(Math.round(24.5+4.4*Math.cos(i/32*Math.PI)),Math.round(29.5+4.4*Math.sin(i/32*Math.PI)))
 const d=[...at].map(k=>{const [x,y]=k.split(' ');return'M'+x*u+' '+y*u+'h4v4h-4z'}).join('')
 return'<svg viewBox="0 0 200 240" aria-hidden=true><path class=under d="'+d+'"/><path d="'+d+'"/></svg>'
})()

// Take a picture: a tap anywhere on the table, and the next print lands there and develops. The same on every screen.
let shotWatch
function camera(table){
 const T=table.querySelector('.shots'),say=table.querySelector('.say'),view1=T.querySelector('.finder'),word=view1.querySelector('span'),again=T.querySelector('.restack'),by=T.querySelector('.snap')
 const cards=[...T.querySelectorAll('.inst')],N=cards.length
 // For the very first print, and for anyone taking pictures with the keyboard.
 const places=[[.27,.3],[.74,.7],[.76,.26],[.24,.74],[.5,.5],[.5,.2],[.5,.8],[.2,.5],[.8,.5]]
 let k=0,spots=[],used=false,flashed=0,run=0
 // Where prints may land: clear of the keys, and beside the words when the words lie on the table.
 const room=()=>{
  const W=T.clientWidth,H=T.clientHeight,z=view.z,r=say.getBoundingClientRect(),q=T.getBoundingClientRect(),beside=r.top<q.bottom-40
  return beside?{l:Math.min(W*.4,r.right-q.left+W*.025),r:W-14,t:14,b:H-20}:{l:6,r:W-6,t:70*z,b:H-(H>500?112*z:20)}
 }
 const set=(c,x,y)=>{
  const b=room(),w=c.offsetWidth,h=c.offsetHeight
  c.style.left=Math.max(b.l,Math.min(b.r-w,x-w/2))+'px';c.style.top=Math.max(b.t,Math.min(b.b-h,y-h/2))+'px'
 }
 const point=(x,y)=>{view1.style.left=Math.round(x)+'px';view1.style.top=Math.round(y)+'px'}   // whole pixels keep its dots square
 const touch=matchMedia('(pointer:coarse)').matches
 const tell=()=>{word.textContent=used?N-k+' LEFT':touch?'TAP ANYWHERE':'CLICK ANYWHERE';view1.classList.toggle('ask',!used);view1.classList.toggle('count',used)}
 const rest=()=>{const b=room();tell();point(b.l+(b.r-b.l)*.68,Math.min(b.t+(b.b-b.t)*.68,Math.min(T.clientHeight,port.clientHeight)-(view.ph?102:112)*view.z-view1.offsetHeight/2-42));view1.classList.remove('off')}
 function snap(x,y,own){
  if(k===N)return
  const c=cards[k],w=c.offsetWidth,mine=run
  // Tapping one place again and again fans the prints out, so none is buried.
  const near=spots.filter(s=>Math.hypot(s[0]-x,s[1]-y)<w*.22).length
  spots.push([x,y])
  if(near){const d=w*.17*Math.min(3,near);x+=Math.cos(k*2.4)*d;y+=Math.sin(k*2.4)*d}
  c.at=[x/T.clientWidth,y/T.clientHeight];set(c,x,y);c.style.setProperty('--a',k*47%13-6+'deg');c.style.zIndex=++k;c.classList.add('shot');tell()
  if(!quiet){
   // The brackets close in for an instant, as when a camera locks on.
   if(!own)view1.firstElementChild.animate([{scale:1},{scale:.86,offset:.3},{scale:1}],{duration:340,easing:'cubic-bezier(.3,.7,.3,1)'})
   // The flash. Quick taps get a much softer one, so it never strobes.
   const t=performance.now(),soft=t-flashed<450;flashed=t
   const f=T.querySelector('.pop');f.style.setProperty('--x',x+'px');f.style.setProperty('--y',y+'px');f.getAnimations().forEach(m=>m.cancel())
   f.animate([{opacity:soft?.2:own?.5:.85},{opacity:0}],{duration:460,easing:'ease-out'})
   c.animate([{translate:'0 -26px',scale:1.22,opacity:0},{opacity:1,offset:.45},{translate:'0 0',scale:1,opacity:1}],{duration:430,delay:70,easing:'cubic-bezier(.25,.6,.3,1)',fill:'backwards'})
  }
  // It stays blank until its picture is really here.
  Promise.all([loaded(c.querySelector('img')),wait(quiet?0:380)]).then(()=>{if(mine===run)c.classList.add('on')})
  if(k===N){view1.classList.add('off');setTimeout(()=>{if(mine===run){T.classList.add('full');again.classList.add('on');cards.forEach(x=>x.tabIndex=0);by.disabled=true}},quiet?0:900)}
 }
 let kind='mouse'
 T.addEventListener('pointerdown',e=>kind=e.pointerType)
 T.onclick=e=>{
  if(e.target.closest('button'))return
  const c=e.target.closest('.inst')
  if(T.classList.contains('full')){if(c)openZoom(c.firstElementChild);return}
  if(k===N)return
  const r=T.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
  used=true;point(x,y);snap(x,y)
  // With a finger the frame shows for a moment where it was used; with a mouse it is the pointer.
  if(kind!=='mouse'){view1.classList.add('off');if(!quiet)view1.animate([{scale:1.25,opacity:0},{scale:1,opacity:1,offset:.3},{scale:1,opacity:1,offset:.75},{scale:1,opacity:0}],{duration:900})}
 }
 T.onpointermove=e=>{if(e.pointerType!=='mouse'||k===N)return;view1.classList.remove('off');const r=T.getBoundingClientRect();point(e.clientX-r.left,e.clientY-r.top)}
 T.onpointerleave=e=>{if(e.pointerType==='mouse'&&k<N)used?view1.classList.add('off'):rest()}
 T.onkeydown=e=>{const c=e.target.closest('.inst');if(c&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openZoom(c.firstElementChild)}}
 const auto=own=>{const b=room(),[x,y]=places[k%places.length];snap(b.l+(b.r-b.l)*x,b.t+(b.b-b.t)*y,own)}
 by.onclick=()=>{used=true;view1.classList.add('off');auto()}
 again.onclick=async e=>{
  const keys=!e.detail,mine=++run
  again.classList.remove('on');T.classList.remove('full')
  if(!quiet)await Promise.all(cards.map((c,i)=>played(c.animate([{},{translate:'0 '+(T.clientHeight+60)+'px',rotate:'24deg'}],{duration:520,delay:i*34,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}))))
  if(mine!==run)return
  cards.forEach(c=>{c.getAnimations().forEach(m=>m.cancel());c.classList.remove('shot','on');c.tabIndex=-1})
  k=0;spots=[];used=false;by.disabled=false;rest();if(keys)by.focus({preventScroll:true})
 }
 dock.stamp(again,2)
 // NEW FILM floats the same distance above the dock on every screen. The dock's top edge is 102 up on a phone and 112 on a desktop, before scaling.
 const float=()=>again.style.bottom=((view.ph?102:112)+30)*view.z+'px'
 float()
 // A window that changes shape keeps every print on the table.
 new ResizeObserver(()=>{if(!T.isConnected)return;float();cards.forEach(c=>{if(c.classList.contains('shot'))set(c,c.at[0]*T.clientWidth,c.at[1]*T.clientHeight)});if(!used&&k<N)rest()}).observe(T)
 // The first one takes itself once the table is in view, which shows what a tap will do.
 shotWatch?.disconnect()
 shotWatch=new IntersectionObserver(l=>{if(!l.some(e=>e.isIntersecting))return;shotWatch.disconnect();loaded(cards[0].querySelector('img')).then(()=>wait(750)).then(()=>{if(!k&&T.isConnected)auto(true)})},{root:port,threshold:.55})
 shotWatch.observe(T)
}
function photography(){
 const wall=list=>list.map(([x,at,al])=>pic(x,'Photograph').replace('<img','<img class="'+(dims[x][0]>dims[x][1]*1.05?'wide':dims[x][1]>dims[x][0]*1.05?'tall':'square')+'" style="--at:'+at+';--al:'+al+'"')).join('')
 put(wall(wallA),'prints z','photographs')
 put(p(158,160),'center')
 put(wall(wallB),'prints z')
 camera(put('<div class=shots>'+stack.map(([x,h,at],i)=>'<div class="inst z'+(h>1600?' long':'')+'" tabindex=-1 role=button aria-label="Instant photo '+(i+1)+' of '+stack.length+'">'+pic(x,'Instant photograph '+(i+1))+'<i style="clip-path:polygon('+at+')"></i></div>').join('')
  +'<i class=pop></i><div class="finder ask">'+finder+'<span></span></div><button class="snap hide">TAKE A PICTURE</button><button class=restack>NEW FILM</button></div><div class=say>'+p(161,164)+'</div>','table','instant'))
}
function stills(){
 put(p(169,170),'center')
 album('the-seat',811,176,'seat',`
 <div class="panes z">${pic('8112_3','Inside the bus')}${pic('8112_1','Character designs')}${pic('8112_2','Props')}${pic('8112_0','Storyboard')}</div>`)
 band('ill','illustrations',171,tiles(a[812],'Illustration','tall'),173)
 band('novel','graphic-novel',174,'<div class="spread z">'+pics(a[813],'Graphic novel page')+'</div>')
 reel('motion',['tick','movie1',187,'16/9'],['a-cows-dream','movie0',189,'1'],['hero-knight','movie2',191,'16/9'])
}
function explorations(){
 put(p(199,201),'center')
 album('mnn',91,202,'mnn',`
 <div class=glow>${notes(206,208,210,212)}</div>
 <div class="screens z">${[['REFLECT','912_1'],['EXPRESS','912_2'],['CONNECT','912_3']].map(([w,x])=>'<div class=view><h3>'+w+'</h3>'+pic(x,'MNN app: '+w.toLowerCase())+'</div>').join('')}</div><div class="street z">${pics(['913_1','913_2'],'MNN poster')}</div>`)
 album('pearls-culinary',92,212,'pearls',`
 <div class=pink>${notes(216,218,220,222)}</div>
 <div class=cream><h3>BRAND IDENTITY &amp; DIGITAL APPLICATIONS</h3><div class="sheets z">${pics(a[922],'Pearl’s Culinary identity')}</div></div>
 <div class=choc><h3>PACKAGING &amp; PRINT</h3><div class="boxes z">${pic('923_2','Pearl’s Culinary packaging')}${pic('923_1','Cookie boxes')}${pic('923_3','Printed brand materials')}</div></div>`)
 reel('explore',['folklore-horror','explore2',224,'16/9'],['product-storytelling','explore1',222,'9/16'],['projection-mapping','explore3',226,'16/9'])
}

function render(){
 g.replaceChildren()
 ;[campaigns,artDirection,photography,stills,explorations][cat]()
 const intro=g.querySelector('.center')
 if(intro){
  intro.classList.add('intro')
 }
 feed();fit();watchFilms()
}

// Every project scrolls as one plain page.
const port=$('#viewport')
const fit=()=>v.style.setProperty('--h',port.clientHeight+'px')
new ResizeObserver(()=>{if(v.open){fit();keepPlace()}}).observe(port)
// A project's title always lands clear of the keys in the corners.
const clear=el=>{const h=el.querySelector('h2,h3');return h?Math.max(0,88-(h.getBoundingClientRect().top-el.getBoundingClientRect().top)):0}
const glide=(el,now)=>port.scrollTo({top:port.scrollTop+el.getBoundingClientRect().top-port.getBoundingClientRect().top-clear(el),behavior:now||quiet?'instant':'smooth'})
