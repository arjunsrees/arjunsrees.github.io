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
const reel=(cl,...films)=>put(films.map(([slug,file,i,shape])=>'<figure class='+slug+' data-p='+slug+' style="--r:calc('+shape+')">'+film(file,i,shape)+'<figcaption>'+title(i)+p(i+1)+'</figcaption></figure>').join(''),'reel '+cl)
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
const heads=[[['51_0',332,560],['51_1',393,1440]],[['61_0',332,560],['612_0',149,300],['612_1',149,300],['612_2',353,700]],[['7_7',353,767],['7_3',268,404],['7_10',297,586],['7_6',297,493],['7_9',353,498]],[['811_0',332,560],['8112_3',353,800]],[['91_1',332,560],['912_1',353,800]]]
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

// Photographs, in chapters that belong together: a day by the sea and outdoors; dusk, going into the dark; on stage; black and white.
// On a desktop each inner list is one row: its pictures share one height and fill the width. A picture alone in its row stands in the middle.
// On a phone they run one below the other: c is full width, l and r are smaller and keep to the left or the right.
const day=[['c7_7'],['l7_3','r7_10'],['l7_6','c7_9']]
const night=[[['c7_11','l7_4'],['r7_5','c7_8'],['l7_15','r7_2']],[['c7_17','l7_13','r7_14']],[['c7_0'],['l7_12','r7_16','c7_1']]]
// Instant photos: [name, height], every one 1200 wide. Blue ones first. Each inner list is one row on a phone; a desktop puts a whole group in one row.
const instants=[[['film_9',1435],['film_6',1435]],[['film_4',1433],['film_1',1433]]]
const instants2=[[['film_3',1437],['film_8',1439]],[['film_2',1892],['film_7',1881],['film_5',1887]]]
for(const [x,h] of [instants,instants2].flat(2))dims[x]=[1200,h]
const shaped=(x,alt,cl='')=>pic(x,alt).replace('<img','<img class="'+cl+'" style="--r:'+(dims[x][0]/dims[x][1]).toFixed(4)+'"')
function photography(){
 const shape=x=>dims[x][0]>dims[x][1]*1.35?' wide':dims[x][0]>dims[x][1]*1.05?' five':dims[x][1]>dims[x][0]*1.05?' tall':''
 const chapter=rows=>'<div class=chapter>'+rows.map(r=>'<div class="row'+(r.length<2?' one':'')+'">'+r.map(x=>shaped(x.slice(1),'Photograph',x[0]+shape(x.slice(1)))).join('')+'</div>').join('')+'</div>'
 const films=rows=>'<div class=row>'+rows.map(r=>'<div>'+r.map(([x])=>shaped(x,'Instant photograph')).join('')+'</div>').join('')+'</div>'
 put(chapter(day),'prints z','photographs')
 put(p(158,160),'center')
 put(night.map(chapter).join(''),'prints z')
 put(films(instants),'films z','instant')
 put(p(161,164),'center')
 put(films(instants2),'films z')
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
 g.querySelectorAll('.center').forEach(x=>x.classList.add('intro'))
 feed();fit();watchFilms()
}

// Every project scrolls as one plain page.
const port=$('#viewport')
const fit=()=>v.style.setProperty('--h',port.clientHeight+'px')
new ResizeObserver(()=>{if(v.open){fit();keepPlace()}}).observe(port)
// A project's title always lands clear of the keys in the corners. On a wide screen a film lands in the middle of the space above the dock.
const clear=el=>{if(el.matches('.reel figure')&&innerWidth>760)return Math.max(innerHeight<561?16:88,(port.clientHeight-120-el.offsetHeight)/2);const h=el.querySelector('h2,h3');return h?Math.max(0,88-(h.getBoundingClientRect().top-el.getBoundingClientRect().top)):0}
const glide=(el,now)=>port.scrollTo({top:port.scrollTop+el.getBoundingClientRect().top-port.getBoundingClientRect().top-clear(el),behavior:now||quiet?'instant':'smooth'})
