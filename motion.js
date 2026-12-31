// Shared helpers, opening and closing a disc, and the portrait disc toss.
function normalize(im,ratio=.85){
 const [x,y,w,h]=bounds[im.getAttribute('src')]
 im.style.scale=ratio/Math.max(w,h)
 im.style.objectPosition='center'
 im.style.transformOrigin=(x+w/2)*100+'% '+(y+h/2)*100+'%'
 im.style.translate=(.5-x-w/2)*100+'% '+(.5-y-h/2)*100+'%'
 // Cut well outside the disc: its own uneven edge is what shows, with pure black around it.
 im.style.clipPath='circle('+Math.min(w,h)*53.5+'% at '+(x+w/2)*100+'% '+(y+h/2)*100+'%)'
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
function press(button){
 button.classList.add('pressed')
 setTimeout(()=>button.classList.remove('pressed'),155)
}
function setCategory(i){
 stopFolders();clearInterval(timer)
 g.querySelectorAll('video').forEach(video=>video.pause())
 cat=i;v.style.setProperty('--c',colors[i]);v.ariaLabel=names[i]
}
function openDisc(i){
 if(v.open)return
 setCategory(i);v.showModal();render();dress();port.scrollTop=0
 port.focus({preventScroll:true})
}
function closeDisc(){
 if(!v.open)return
 stopFolders();clearInterval(timer);g.querySelectorAll('video').forEach(x=>x.pause())
 v.close();g.replaceChildren()
}
// Move straight to another disc, starting at its top.
let locked=false
async function change(i){
 if(locked||!names[i])return
 locked=true;v.classList.add('changing')
 await wait(quiet?0:140)
 setCategory(i);render();dress();port.scrollTop=0;countTracks()
 await onScreen(700);v.classList.remove('changing');port.focus({preventScroll:true})
 locked=false
}
v.oncancel=e=>{e.preventDefault();if(!drawer(false))leave()}
const flip=$('#flip')
for(let j=0;j<96;j++){
 const edge=document.createElement('i')
 edge.style.transform='rotateZ('+j*3.75+'deg) translateY(var(--radius)) rotateX(90deg)'
 flip.append(edge)
}
let angle=0
flip.onclick=async()=>{
 if(flip.disabled)return
 flip.disabled=true
 const tails=angle===0||Math.random()<.5
 const result=$('.result')
 result.classList.remove('landed')
 const initial=angle
 angle+=2160+((angle%360===180)===tails?0:180)
 if(!quiet){
 const turn=flip.animate([{transform:'rotateY('+initial+'deg)'},{transform:'rotateY('+angle+'deg)'}],{duration:2350,easing:'cubic-bezier(.32,.015,.22,1)',fill:'forwards'})
 await turn.finished
 flip.style.transform='rotateY('+angle+'deg)'
 turn.cancel()
 }else flip.style.transform='rotateY('+angle+'deg)'
 flip.setAttribute('aria-pressed',tails)
 result.querySelector('textPath').textContent=tails?'OH, YOU GOT TAILS!':'HEADS IT IS!'
 result.classList.add('landed');flash()
 flip.disabled=false
}
