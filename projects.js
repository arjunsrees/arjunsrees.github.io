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
const backs={0:['grass','field']},held1={}
function feed(){
 const dpr=Math.min(3,devicePixelRatio||1),tall=innerHeight,from=(aim&&g.querySelector('[data-p="'+aim+'"]')||g).getBoundingClientRect().top
 aim=''
 for(const im of g.querySelectorAll('img[data-id]')){
  const id=im.dataset.id,[w,h]=dims[id],need=Math.max(im.offsetWidth,getComputedStyle(im).objectFit==='cover'?im.offsetHeight*w/h:0)*dpr
  im.decoding='sync';im.fetchPriority=(r=>r.bottom<from-tall||r.top>from+tall*1.5)(im.getBoundingClientRect())?'low':'high'
  if(im.closest('.jewel'))Object.assign(im,shared)
  im.src=fileFor(id,need)
 }
 for(const b of backs[cat]||[])if(!held1[b]){held1[b]=Object.assign(new Image(),{src:'m/'+b+'.webp'});held1[b].decode().catch(()=>{})}
}
// The first things seen in each category, with their widths on a phone and on a desktop. They are fetched while the visitor is still on the menu.
const heads=[[['51_0',332,560],['51_1',393,1440]],[['61_0',332,560],['612_0',149,300],['612_1',149,300],['612_2',353,700]],[['7_7',353,700],['7_13',240,400],['7_4',275,400],['7_15',353,700],['7_1',353,700]],[['811_0',332,560],['8112_3',353,800]],[['91_1',332,560],['912_1',353,800]]]
const warmed={},covers=new Set(['51_0','61_0','811_0','91_1'])
let warming=Promise.resolve(),warmFirst=0
function warm(i){
 warmFirst=i
 warming=warming.then(async()=>{
  // The chosen category first, then the ones around it. A new choice goes to the front.
  for(let n=0;n<5;n++){
   const c=[0,1,-1,2,-2].map(o=>(warmFirst+o+5)%5).find(c=>!warmed[c]);if(c==null)return
   warmed[c]=heads[c].map(([id,ph,wide])=>Object.assign(new Image,{fetchPriority:'low',...covers.has(id)?shared:{},src:fileFor(id,(innerWidth<761?ph*innerWidth/393:wide*innerWidth/1440)*Math.min(3,devicePixelRatio||1))}))
   await Promise.race([Promise.all(warmed[c].map(loaded)),wait(6000)])
  }
 })
}
const loaded=im=>im.complete?Promise.resolve():new Promise(done=>{im.addEventListener('load',done,{once:true});im.addEventListener('error',done,{once:true})})
// Settles once every picture in view has arrived, or when the time is up.
const onScreen=most=>Promise.race([wait(most),Promise.all([...g.querySelectorAll('img')].filter(im=>{const r=im.getBoundingClientRect();return r.width&&r.bottom>0&&r.top<innerHeight}).map(loaded))])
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
 <dl class=facts><div style="--in:.022em"><dt>50+</dt><dd>products</dd></div><div style="--in:.017em"><dt>200+</dt><dd>visuals</dd></div><div style="--in:.018em"><dt>4</dt><dd>days</dd></div><div style="--in:.064em"><dt>1/10</dt><dd>the cost of a conventional shoot</dd></div></dl>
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
// Instant photos, bottom of the stack first: name and height (every one is 1200 wide). Add a line here to add one.
const stack=[['film_5',1887],['film_7',1881],['film_2',1892],['film_6',1435],['film_4',1433],['film_1',1433],['film_8',1439],['film_3',1437],['film_9',1435]]
for(const [x,h] of stack)dims[x]=[1200,h]
const tilt=[-6,5,-3,7,-5,3,-7,4,-2]
function photography(){
 const wall=list=>list.map(([x,at,al])=>pic(x,'Photograph').replace('<img','<img class="'+(dims[x][0]>dims[x][1]*1.05?'wide':dims[x][1]>dims[x][0]*1.05?'tall':'square')+'" style="--at:'+at+';--al:'+al+'"')).join('')
 put(wall(wallA),'prints z','photographs')
 put(p(158,160),'center')
 put(wall(wallB),'prints z')
 const table=put('<div class=pile>'+stack.map(([x],i)=>'<div class="inst z" style="--a:'+tilt[i%tilt.length]+'deg" tabindex=0 role=button aria-label="Instant photo '+(stack.length-i)+' of '+stack.length+'">'+pic(x,'Instant photograph '+(stack.length-i))+'</div>').join('')+'</div><div class=say>'+p(161,164)+'<p class=how>Drag the photos to go through the stack. Tap one to see it larger.</p><button class=restack>STACK AGAIN</button></div>','table','instant')
 const cards=[...table.querySelectorAll('.inst')],again=table.querySelector('.restack')
 dock.stamp(again,2)
 const offer=()=>again.classList.add('on')
 let lift=stack.length
 cards.forEach((n,i)=>{
  n.style.zIndex=i
  let s=null,far=0
  n.at=[0,0]
  n.onpointerdown=e=>{
   n.setPointerCapture(e.pointerId);n.classList.remove('home');n.style.zIndex=++lift;far=0
   const r=n.getBoundingClientRect(),b=table.getBoundingClientRect(),[x,y]=n.at
   // Keep at least half of the photo on the table.
   s={x:e.clientX-x,y:e.clientY-y,cx:e.clientX,cy:e.clientY,l:x+b.left-r.left-r.width/2,r:x+b.right-r.right+r.width/2,t:y+b.top-r.top-r.height/2,b:y+b.bottom-r.bottom+r.height/2}
  }
  n.onpointermove=e=>{
   if(!s)return
   far=Math.max(far,Math.hypot(e.clientX-s.cx,e.clientY-s.cy))
   n.at=[Math.min(s.r,Math.max(s.l,e.clientX-s.x)),Math.min(s.b,Math.max(s.t,e.clientY-s.y))]
   n.style.translate=n.at[0]+'px '+n.at[1]+'px'
   if(far>6)offer()
  }
  n.onpointerup=()=>{if(s&&far<6)openZoom(n.firstChild);s=null}
  n.onpointercancel=()=>s=null
  n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openZoom(n.firstChild)}}
 })
 again.onclick=()=>{
  cards.forEach((n,i)=>{n.classList.add('home');n.at=[0,0];n.style.translate='';n.style.zIndex=i})
  lift=stack.length
  setTimeout(()=>{again.classList.remove('on');cards[cards.length-1].focus({preventScroll:true})},260)
 }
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
new ResizeObserver(()=>{if(v.open)fit()}).observe(port)
// A project's title always lands clear of the keys in the corners.
const clear=el=>{const h=el.querySelector('h2,h3');return h?Math.max(0,88-(h.getBoundingClientRect().top-el.getBoundingClientRect().top)):0}
const glide=(el,now)=>port.scrollTo({top:port.scrollTop+el.getBoundingClientRect().top-port.getBoundingClientRect().top-clear(el),behavior:now||quiet?'instant':'smooth'})
