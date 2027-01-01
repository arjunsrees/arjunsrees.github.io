// What the dock says and does. How it looks is in dock.js.
// Rings around the item in focus are for people moving with the Tab key only; a tap or a click never draws one.
const root=document.documentElement
addEventListener('keydown',e=>{if(e.key==='Tab')root.dataset.keys=''},true)
addEventListener('pointerdown',()=>delete root.dataset.keys,true)

// Words arrive as code and settle into letters. Each letter keeps its own fixed cell for good, so nothing shifts when the code stops.
const glyphs='01<>/{}[]#$%&*+=?;:_01',anyGlyph=()=>glyphs[Math.floor(Math.random()*glyphs.length)]
function cellsOf(el){
 if(el.cells)return el.cells
 const text=el.dataset.text??=el.textContent;el.textContent=text
 const node=el.firstChild,range=document.createRange(),size=parseFloat(getComputedStyle(el).fontSize),big=el.getBoundingClientRect().width/el.offsetWidth||1
 const widths=[...text].map((_,i)=>{range.setStart(node,i);range.setEnd(node,i+1);return range.getBoundingClientRect().width/big/size})
 if(!widths.some(Boolean))return null
 el.innerHTML=[...text].map((c,i)=>'<span class=glyph style="width:'+widths[i].toFixed(4)+'em">'+c+'</span>').join('')
 return el.cells=[...el.children]
}
document.fonts.ready.then(()=>document.querySelectorAll('[data-text]').forEach(el=>{if(el.cells){el.run1++;el.cells=null;el.textContent=el.dataset.text;cellsOf(el)}}))
function scramble(el,{time=800,hold=0,blank=false}={}){
 const cells=cellsOf(el),text=el.dataset.text,id=el.run1=(el.run1||0)+1
 if(!cells)return Promise.resolve()
 if(quiet){cells.forEach((c,i)=>c.textContent=text[i]);return Promise.resolve()}
 if(blank)cells.forEach(c=>c.textContent='\u00a0')
 const n=text.length,due=cells.map((_,i)=>hold+time*(.3+.6*i/n)+Math.random()*time*.1),from=cells.map((_,i)=>blank?i*time*.3/n:Math.random()*140)
 return new Promise(done=>{
  let t0,last=0
  requestAnimationFrame(function f(t){
   if(el.run1!==id)return done()
   t0??=t;const s=t-t0
   if(s>hold+time){cells.forEach((c,i)=>c.textContent=text[i]);return done()}
   if(t-last>42){last=t;cells.forEach((c,i)=>{if(text[i]===' ')return;const on=s>=due[i];if(on)c.textContent=text[i];else if(s>=from[i])c.textContent=anyGlyph()})}
   requestAnimationFrame(f)
  })
 })
}

const booklet=$('#booklet')
// Each category's flat colour, dark enough for white words, and the neighbour its gradient drifts into.
const flats=['#BE312E','#203D9E','#6A8559','#C99A12','#C2568A'],drifts=['#DB6A2C','#6D43C6','#3E918C','#D9832B','#8763CE']
const hue=(el,i)=>{el.style.setProperty('--f',flats[i]);el.style.setProperty('--d',drifts[i])}
const inside=cat=>projects.filter(q=>q.cat===cat)
let sel=0,want=null,reading=false                         // reading: inside a disc, rather than choosing one

// The dock belongs to whatever is on top: the page, a disc, or About.
function place1(){
 reading=v.open
 const to=booklet.open?booklet:v.open?v:stageBox
 if(player.parentNode!==to){to.append(player);if(!booklet.open){player.classList.remove('small');drawer(false)}}
}
function show(){
 const c=reading?cat:sel,list=inside(c),n=list.length,q=list[at-1]
 Object.assign(dock.text,{sel:c,n,list,cat:ended?'THE END':names[c],at:ended?0:at,right:ended?'':at+'/'+n,title:ended?'THANK YOU!':q?q.title:''})
 player.style.setProperty('--c',colors[c])
 if(reading&&low)player.classList.remove('small')
 key('prev').ariaLabel=reading?'Previous project':'Previous category'
 key('next').ariaLabel=reading?'Next project':'Next category'
 lcd.textContent=dock.text.title
 lcd.ariaLabel=[dock.text.cat,dock.text.right,dock.text.title].filter(Boolean).join(', ')+'. Show this category’s projects'
}

// The arrows run through the discs on the TV page, and through every project on every disc once inside.
// Going back from the first project of a category leads to the start of the one before it.
// After the last project of all comes one more stop, the end, numbered after the projects.
// The line has two ends: nothing comes before the first project or after SAY HELLO, and the dock says so.
let hop
function step(i,d){
 const n=projects.length,j=i+d
 if(i===n)return d<0?n-1:null
 if(j<0)return want===null&&port.scrollTop>40?0:null       // further down the first project, back still means back to its top
 if(d>0&&i===n-1)return n
 return d<0&&projects[j].cat!==projects[i].cat?projects.findIndex(q=>q.cat===projects[j].cat):j
}
function skip(d){
 if(moving)return
 if(!v.open)return select(sel+d)
 const on=ended?projects.length:projects.findIndex(q=>q.slug===now)
 const to=step(want??on,d)
 if(to===null)return dock.no(d)
 want=to
 v.classList.add('changing')
 clearTimeout(hop)
 hop=setTimeout(()=>{
  const q=projects[want];want=null
  q?visit(q.slug):visitEnd()
  const at1=trip;onScreen(700).then(()=>{if(at1===trip&&want===null)v.classList.remove('changing')})
  held=port.scrollTop;player.classList.remove('small');if(dock.open)drawer(true)
 },quiet?0:130)
}
// About opens over whatever is on screen. BACK returns to it; MENU goes straight to the menu.
const name1=booklet.querySelector('h2')
// On a wide screen the whole page fits without scrolling; the text gives way a little if it must.
function fitAbout(){
 const me=$('#me');me.scrollTop=0;me.style.removeProperty('--fit')
 if(page.w<=page.h||page.h<=560)return
 for(let f=.97;f>.8&&me.scrollHeight>me.clientHeight+1;f-=.03)me.style.setProperty('--fit',f)
}
addEventListener('resize',()=>booklet.open&&!zoomed()&&fitAbout())
const about=()=>{if(moving)return;recolour();booklet.showModal();go1(level(),location.href);place1();fitAbout();scramble(name1,{time:800,blank:true})}
// The name and the four squares share out the five category colours, in the order of the work. Every visit picks at random, never the same twice in a row.
let first=-1
function recolour(){
 first=first<0?Math.floor(Math.random()*5):(first+1+Math.floor(Math.random()*4))%5
 const c=i=>inks[i%5]||colors[i%5],rest=[0,1,2,3,4].filter(i=>i!==first)
 name1.style.color=c(first)
 booklet.querySelectorAll('.dot').forEach((x,i)=>x.style.setProperty('--dot',c(rest[i])))
}
// A colour flares up once from the bottom edge: when another category is picked, and when the portrait lands.
// It stays low: under the page's last item, and never higher than a quarter of the window.
function flareUp(el,i,under){
 hue(el,i);if(quiet)return
 const H=el.parentNode.clientHeight;el.style.top=Math.min(H*.88,Math.max(H*.75,under))+'px'
 const now=+getComputedStyle(el).opacity;el.getAnimations().forEach(m=>m.cancel())
 el.animate([{opacity:now,translate:now>.1?'0 0':'0 40%'},{opacity:.62,translate:'0 0',offset:.34,easing:'ease-in-out'},{opacity:0,translate:'0 0'}],{duration:2600,easing:'cubic-bezier(.3,.5,.3,1)'})
}
const flash=()=>flareUp(booklet.querySelector('.flare'),first,$('#flip').getBoundingClientRect().bottom)
booklet.addEventListener('close',place1)
key('back').onclick=()=>booklet.close()
key('discs').onclick=()=>{booklet.close();place1();leave()}
key('prev').onclick=()=>skip(-1)
key('next').onclick=()=>skip(1)
key('play').onclick=()=>play()
key('about').onclick=about
// One step back each time. Inside a project this key says MENU; on the menu it says EJECT and returns to the cover.
key('eject').onclick=()=>v.open?leave():ejectDisc()
lcd.onclick=()=>{player.classList.remove('small');drawer(!dock.open)}

// The screen opens this disc's project list.
function drawer(open){
 const was=dock.open
 dock.open=!!open;lcd.setAttribute('aria-expanded',!!open)
 if(open){
  list1.innerHTML=inside(reading?cat:sel).map((q,k)=>'<li><button data-go='+q.slug+(reading&&!ended&&k===at-1?' aria-current=true':'')+'><span>'+(k+1)+'</span>'+q.title+'</button></li>').join('')
  list1.querySelectorAll('button').forEach(b=>b.onclick=()=>{drawer(false);want=null;v.open?visit(b.dataset.go):play(b.dataset.go);held=port.scrollTop})
 }
 return was&&!open
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('.drawer,.lcd,[data-k=prev],[data-k=next]'))drawer(false)})

// While reading down, the dock shrinks to just its screen. Scrolling up, reaching the end, or touching it brings it back.
let held=0
port.addEventListener('scroll',()=>{
 const y=port.scrollTop,d=y-held
 if(landed&&Math.abs(y-landed.y)<4)return held=y                      // arrived by a key or a link, not by reading
 if(Math.abs(d)<24)return
 held=y
 if(d>0)drawer(false)
 player.classList.toggle('small',d>0&&!low&&y>60)
},{passive:true})
// With a mouse, resting on the folded dock opens it again.
deck.querySelectorAll('button[data-k]').forEach(b=>b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')player.classList.remove('small')}))
player.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))player.classList.remove('small')})
v.addEventListener('close',()=>{clearTimeout(hop);want=null;held=0;v.classList.remove('changing');drawer(false);place1();show()})

// Pixels. Shapes are drawn as large dots that thin out, the same way old screens mixed colours.
const grid4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(n=>(n+.5)/16)
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
const blend=(c,to,m)=>c.map((n,i)=>n+(to[i]-n)*m)
