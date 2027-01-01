// The 300: all the numbers stand behind the sneaker, and a wave of gold keeps rolling through them. The same on every screen, with nothing to hover or tap.
// Each number is only drawn again when its light changes, which keeps it cheap enough for a phone.
const wave=(()=>{
const N=300,STEPS=40,mix3=(a,b,k)=>a.map((x,i)=>Math.round(x+(b[i]-x)*k))
// From the unlit number to one gold, kept a little under full strength so the sneaker stays the brightest thing.
const DIM=[62,56,45],GOLD=[240,200,98],MOST=.78,shade=k=>'rgb('+mix3(DIM,GOLD,k*MOST)+')'
// How lit a spot is, from 0 to 1. x and y are measured in widths of the picture, or in heights if it is taller than wide.
const light=(x,y,t)=>{const p=x*.95+y*.55+.07*Math.sin(y*6-t*.7)+.035*Math.sin(x*9+t*.45)-t*.2,c=.5+.5*Math.cos(p*Math.PI*2);return c**2.6}
function run(c){
 const box=c.parentElement,x=c.getContext('2d'),sheet=document.createElement('canvas'),s=sheet.getContext('2d')
 let cells=[],was,cw,ch,seen=false,last=0,t=0
 function fit(){
  const w=box.clientWidth,h=box.clientHeight,ph=page.w<761,d=Math.min(ph?3:2,devicePixelRatio||1);if(!w||!h)return
  c.width=Math.round(w*d);c.height=Math.round(h*d)
  const cols=ph?12:25,rows=N/cols,size=w*(ph?.031:.015)*d,px=w*(ph?.03:.012)*d
  s.font=size+'px D,monospace';cw=Math.ceil(s.measureText('0').width);ch=Math.ceil(size*1.25)
  // Every digit in every shade, drawn once.
  sheet.width=cw*10;sheet.height=ch*STEPS;s.font=size+'px D,monospace';s.textBaseline='middle'
  for(let j=0;j<STEPS;j++){s.fillStyle=shade(j/(STEPS-1));for(let i=0;i<10;i++)s.fillText(i,i*cw,Math.round((j+.5)*ch))}
  const gapX=(c.width-px*2)/cols,gapY=(c.height-px*2-size)/(rows-1),unit=Math.max(c.width,c.height)
  cells=Array.from({length:N},(_,i)=>{const X=px+gapX*(i%cols+.5),Y=px+size/2+gapY*Math.floor(i/cols);return{n:String(i+1).padStart(3,0),x:Math.round(X-cw*1.5),y:Math.round(Y-ch/2),u:X/unit,v:Y/unit}})
  was=new Int8Array(N).fill(-1);draw()
 }
 function draw(){
  cells.forEach((q,i)=>{
   const k=Math.round(light(q.u,q.v,t)*(STEPS-1));if(k===was[i])return
   was[i]=k;x.clearRect(q.x,q.y,cw*3,ch)
   for(let j=0;j<3;j++)x.drawImage(sheet,q.n[j]*cw,k*ch,cw,ch,q.x+j*cw,q.y,cw,ch)
  })
 }
 function step(now){
  if(!seen||!c.isConnected)return
  requestAnimationFrame(step)
  const ms=now-last;if(ms<15)return
  last=now;t+=Math.min(60,ms)/1000;draw()
 }
 new ResizeObserver((_,o)=>c.isConnected?fit():o.disconnect()).observe(box)
 document.fonts.load('16px D').then(()=>c.isConnected&&fit())
 if(!quiet)new IntersectionObserver(e=>{const on=seen;seen=e.at(-1).isIntersecting;if(seen&&!on)requestAnimationFrame(step)}).observe(c)
}
return{run}
})()
