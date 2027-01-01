// Track counter, tracks list, end-of-category cue, project links and Back button.
const slugs=['campaigns','art-direction','photography','stills-motion','explorations']
const inks={1:'#5273E8'}                              // Art Direction text only; #203D9E stays the category colour
const viewport=port
// What the address points at: {cat, slug}. A category, or one project inside it.
function here(){
 const h=location.hash.slice(1),i=slugs.indexOf(h),q=projects.find(x=>x.slug===h)
 return i>=0?{cat:i}:q?{cat:q.cat,slug:h}:null
}

// The browser's Back button follows the order of the site: a project, then the menu, then the cover. About and an enlarged picture close first.
// Each address in the history knows how deep it is, and sync() steps back when the page has moved up by itself.
const level=()=>(v.open?2:stageBox.dataset.at==='discs'?1:0)+(booklet.open||zoom.open?1:0)
const go1=(d,at)=>history.pushState({d},'',at)
let stepping=0
function sync(){
 if(stepping)return
 const k=level()-(history.state?.d??0)
 if(k<0){stepping=setTimeout(()=>stepping=0,800);history.go(k)}
}
for(const x of [booklet,zoom])x.addEventListener('close',sync)

let tracks=[],now='',landed=null,at=0,low=false,ended=false,finale=null // at: which project is on screen; low: past the last one; ended: past the last one of all, at SAY HELLO
function countTracks(){
 if(!tracks.length)return
 const line=viewport.getBoundingClientRect().top+viewport.clientHeight*.55
 const tops=tracks.map(x=>x.getBoundingClientRect().top)
 at=Math.max(1,tops.filter(y=>y<line).length)
 while(at>1&&Math.abs(tops[at-1]-tops[at-2])<4)at--                     // side by side: count the first
 if(landed&&Math.abs(viewport.scrollTop-landed.y)<4)at=tracks.indexOf(landed.x)+1||at // arrived through a project link
 const still=landed&&Math.abs(viewport.scrollTop-landed.y)<4
 low=still?landed.x===finale:!!finale&&(finale.getBoundingClientRect().top<line||viewport.scrollTop>40&&viewport.scrollTop+viewport.clientHeight>=viewport.scrollHeight-8)
 if(low)at=tracks.length                                               // the end of a category still belongs to its last project
 ended=low&&cat===names.length-1
 show()
 now=tracks[at-1].dataset.p
 // The address always names the project on screen, so it can be copied and shared.
 clearTimeout(countTracks.t)
 countTracks.t=setTimeout(()=>{if(v.open&&here()?.cat===cat&&location.hash!=='#'+now)history.replaceState(history.state,'','#'+now);if(v.open&&!moving&&shots[now])picture(shots[now][0])},250)   // and the picture MENU shrinks back to is fetched
}
viewport.addEventListener('scroll',countTracks,{passive:true})
const goTrack=(slug,instant)=>goTo(g.querySelector('[data-p="'+slug+'"]'),instant)
const goTo=(x,instant)=>{if(x){glide(x,instant);landed=instant?{x,y:viewport.scrollTop}:null;settle?.disconnect();if(instant){settle=new ResizeObserver(()=>{if(!x.isConnected)return settle.disconnect();glide(x,true);landed={x,y:viewport.scrollTop}});settle.observe(g);const mine=settle;setTimeout(()=>mine.disconnect(),8000)}}}
// Hold a linked project in place while its fonts and pictures load, until the visitor moves.
let settle
for(const k of ['wheel','touchstart','mousedown','pointerdown','keydown'])addEventListener(k,()=>settle?.disconnect(),{passive:true,capture:true})

// When the window changes shape or a phone is turned, what was being looked at stays where it was.
let spot=null,spotAt=-1,shape=[0,0]
const LINE=.45                                            // how far down the window the eye is taken to be
function noteSpot(){
 if(!v.open||port.clientWidth!==shape[0]||port.clientHeight!==shape[1]||Math.abs(port.scrollTop-spotAt)<3)return
 spotAt=-1
 if(port.scrollTop<40){spot={top:true};return}
 const y=port.getBoundingClientRect().top+port.clientHeight*LINE;let best=null,tall=1e9,r1
 for(const x of g.querySelectorAll('article,figure,img,h2,h3,p,.film')){
  const r=x.getBoundingClientRect();if(r.width&&r.top<=y&&r.bottom>=y&&r.height<tall){best=x;tall=r.height;r1=r}
 }
 if(best)spot={x:best,f:(y-r1.top)/r1.height}
}
viewport.addEventListener('scroll',()=>{clearTimeout(noteSpot.t);noteSpot.t=setTimeout(noteSpot,100)},{passive:true})
function keepPlace(){
 const [w,h]=shape;shape=[port.clientWidth,port.clientHeight]
 // A phone's own bars coming and going change only the height, and must not move the page.
 if(!w||w===shape[0]&&(h===shape[1]||matchMedia('(pointer:coarse)').matches)||!spot||!spot.top&&!spot.x.isConnected)return
 const r=spot.top?null:spot.x.getBoundingClientRect()
 port.scrollTo({top:r?port.scrollTop+r.top+r.height*spot.f-port.getBoundingClientRect().top-port.clientHeight*LINE:0,behavior:'instant'})
 spotAt=port.scrollTop;if(landed)landed.y=spotAt
 countTracks()
}

// The end of a disc: the next one's colour rises from the bottom edge.
function upNext(){
 const next=cat+1,last=next===names.length
 finale=block('<canvas class=flow aria-hidden=true></canvas>'+(last
  ?'<div class=hello><h2>SAY HELLO!</h2><div class=contact>'+[...document.querySelectorAll('#info footer a')].map(x=>x.outerHTML).join('')+'</div></div>'
  :'<button style="--n:'+names[next].length+'"><small>PRESS NEXT FOR</small><span>'+names[next]+'</span><i class=next></i></button>'),false,'upnext')
 flow.run(finale.firstChild,last?flow.all():flow.pair(next),last?.9:.75)
 if(!last)finale.querySelector('button').onclick=()=>change(next)
}

// Called after every render() in motion.js.
function dress(){
 v.style.setProperty('--ink',inks[cat]||colors[cat])
 tracks=[...g.querySelectorAll('[data-p]')]
 landed=null;place1();select(cat)
 upNext()
 // Opening a disc adds one history entry; everything inside it reuses that entry, so Back always returns to the menu.
 if(here()?.cat!==cat)history[here()?'replaceState':'pushState'](here()?history.state:{d:2},'','#'+slugs[cat])
 countTracks();zoomable()
}
v.addEventListener('close',()=>{
 if(here())sync()
})
// Go straight to a project from anywhere.
function visit(slug){
 const q=projects.find(x=>x.slug===slug)
 aim=slug
 if(!v.open){
  if(!here())go1(2,'#'+slug)
  openDisc(q.cat)
 }else if(q.cat!==cat){
  history.replaceState(history.state,'','#'+slug)
  setCategory(q.cat);render();dress();port.scrollTop=0
 }
 // The first project is the start of its category, words of introduction included.
 if(inside(q.cat)[0].slug===slug){settle?.disconnect();landed=null;port.scrollTop=0}else goTrack(slug,true)
 countTracks()
}
// The very last stop: SAY HELLO, after the last project of the last category.
function visitEnd(){
 const q=projects.at(-1)
 if(cat!==q.cat)visit(q.slug)
 goTo(finale,true);countTracks()
}
window.addEventListener('popstate',e=>{
 const h=here(),typed=!history.state,to=h?2:location.hash==='#discs'?1:0
 if(!history.state)history.replaceState({d:to},'')         // an address typed by hand
 const d=history.state.d
 if(stepping){
  clearTimeout(stepping);stepping=0
  if(level()<d)return sync()
  if(level()===d)return                                   // the page was already here
 }
 if(zoom.open)zoom.close()
 if(booklet.open){booklet.close();place1()}
 const cutShort=halt()
 if(!h){
  const was=v.open;if(was){closeDisc();place1()}
  const at=to?'discs':'cover'
  if(was||cutShort||stageBox.dataset.at!==at){
   stage(at)
   if(to&&!quiet&&!e.hasUAVisualTransition)work.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})
  }
 }
 else if(v.open&&h.slug===now){}
 // The browser's Forward button opens a category at its top, like every other way in from the menu. A typed address goes where it says.
 else if(h.slug)visit(v.open||typed?h.slug:inside(h.cat)[0].slug)
 else if(!v.open)openDisc(h.cat)
 else if(h.cat!==cat){setCategory(h.cat);render();dress();port.scrollTop=0}
 if(h)stageBox.dataset.at='discs'
 sync()                                                   // forward onto something that has been closed
})

const start=here()
// Someone arriving on a link to a project still finds the menu and the cover behind it.
if(!history.state){
 const link=location.hash
 history.replaceState({d:0},'',start||link==='#discs'?location.pathname+location.search:undefined)
 if(start||link==='#discs')go1(1,'#discs')
 if(start)go1(2,link)
}
select(start?start.cat:0)
stage(start||location.hash==='#discs'?'discs':'cover')
if(start)start.slug?visit(start.slug):openDisc(start.cat)
if(stageBox.dataset.at!=='cover')discHere()               // arrived on a link: there is no disc to wait for
if(discUp){if(!v.open)tune();dock.settle()}
sync()
