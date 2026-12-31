// Tap an image to view it full screen; tap again to move in closer. Works with arrows, swipe and Escape.
const zoom=document.createElement('dialog')
zoom.id='zoom'
zoom.setAttribute('aria-label','Image view')
zoom.innerHTML='<div class=pane tabindex=0></div><button class=shut>CLOSE</button><div class=bar><button aria-label="Previous image">‹</button><span aria-live=polite></span><button aria-label="Next image">›</button></div>'
document.body.append(zoom)
const zoomPane=zoom.querySelector('.pane'),[zoomShut,zoomPrev,zoomNext]=zoom.querySelectorAll('button')
let zoomSet=[],zoomAt=0
function showZoom(i){
 zoomAt=(i+zoomSet.length)%zoomSet.length
 const from=zoomSet[zoomAt],im=new Image()
 im.src=from.dataset.id?src(from.dataset.id):from.src;im.alt=from.alt
 zoom.classList.remove('close')
 zoom.classList.toggle('single',zoomSet.length<2)
 zoomPane.replaceChildren(im)
 zoom.querySelector('span').textContent=String(zoomAt+1).padStart(2,0)+'/'+String(zoomSet.length).padStart(2,0)
}
function openZoom(target){
 const stack=target.closest('.cycle,.folder'),im=stack?stack.querySelector('.on,.shown'):target.closest('.grid img,.z img')
 if(!im)return
 zoomSet=[...(stack||im.closest('article')).querySelectorAll(stack?'img':'.grid img,.z img,.grid>div>img')]
 if(im.closest('.pile'))zoomSet.reverse()                  // the photo on top of the stack is the first one
 showZoom(zoomSet.indexOf(im));zoom.showModal();go1(level(),location.href);zoomPane.focus()
}
// Move in on the tapped point, to at least twice the fitted size.
function closer(e){
 const im=zoomPane.firstChild,r=im.getBoundingClientRect(),pad=getComputedStyle(im)
 const px=parseFloat(pad.paddingLeft),py=parseFloat(pad.paddingTop),w=r.width-2*px,h=r.height-2*py
 const fx=(e.clientX-r.left-px)/w,fy=(e.clientY-r.top-py)/h
 if(fx<0||fx>1||fy<0||fy>1)return zoom.close()
 const wide=Math.max(w*2.2,Math.min(im.naturalWidth,innerWidth*1.6))
 zoom.classList.add('close');im.style.width=wide+'px'
 zoomPane.scrollTo(fx*wide-innerWidth/2,fy*wide*h/w-innerHeight/2)
}
zoomPane.onclick=e=>{
 if(e.target===zoomPane)return zoom.close()
 if(zoom.classList.contains('close')){zoom.classList.remove('close');zoomPane.firstChild.style.width=''}
 else closer(e)
}
zoomShut.onclick=()=>zoom.close()
zoomPrev.onclick=()=>showZoom(zoomAt-1)
zoomNext.onclick=()=>showZoom(zoomAt+1)
zoom.onkeydown=e=>{
 if(zoom.classList.contains('close')||zoomSet.length<2)return
 if(e.key==='ArrowLeft')showZoom(zoomAt-1)
 if(e.key==='ArrowRight')showZoom(zoomAt+1)
}
let swipe
zoomPane.addEventListener('touchstart',e=>{swipe=e.touches.length===1&&!zoom.classList.contains('close')?e.touches[0].clientX:null},{passive:true})
zoomPane.addEventListener('touchend',e=>{
 if(swipe==null||zoomSet.length<2)return
 const d=e.changedTouches[0].clientX-swipe
 if(Math.abs(d)>50)showZoom(zoomAt+(d<0?1:-1))
},{passive:true})
g.addEventListener('click',e=>openZoom(e.target))
g.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('img,.cycle,.folder')){e.preventDefault();openZoom(e.target)}})
function zoomable(){
 g.querySelectorAll('.grid img,.z:not(.inst) img,.cycle,.folder').forEach(x=>{
  if(x.matches('img')&&x.closest('.cycle,.folder'))return
  x.tabIndex=0;x.setAttribute('role','button')
  if(!x.matches('img'))x.setAttribute('aria-label','Enlarge images')
 })
}
