// Colour that flows: the same slow light on the TV, at the end of every section and behind SAY HELLO.
// It is worked out on a very small picture and stretched, which keeps it soft and costs next to nothing.
const flow=(()=>{
const W=64,H=40,bytes=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))
function paint(c,t,cols){
 if(c.width!==W||!c.im){c.width=W;c.height=H;c.x=c.getContext('2d');c.im=c.x.createImageData(W,H)}
 const o=c.im.data,n=cols.length
 for(let j=0,k=0;j<H;j++)for(let i=0;i<W;i++,k+=4){
  const u=i/W,v=j/H
  const a=Math.sin(u*3.1+t*.42+1.5*Math.sin(v*2.3-t*.31)),b=Math.sin(v*2.7-t*.36+1.8*Math.sin(u*2.2+t*.27))
  const q=((a+b)*.25+.5)*n*.95+t*.06,f=q%n,s=Math.floor(f),m=num.ease(f-s),A=cols[s],B=cols[(s+1)%n]
  const l=.86+.16*Math.sin(u*4+v*3-t*.5+a*1.4)
  o[k]=(A[0]+(B[0]-A[0])*m)*l;o[k+1]=(A[1]+(B[1]-A[1])*m)*l;o[k+2]=(A[2]+(B[2]-A[2])*m)*l;o[k+3]=255
 }
 c.x.putImageData(c.im,0,0)
}
// Two neighbours, three, or all five category colours. Neighbours in the order of the work, because they mix cleanly.
const any=()=>{const n=[2,3,3,5][Math.floor(Math.random()*4)],i=Math.floor(Math.random()*5);return Array.from({length:n},(_,k)=>bytes(flats[(i+k)%5]))}
// Keep a canvas on the page moving while it can be seen.
function run(c,cols,speed=1){
 let seen=false,last=0,t=Math.random()*60
 paint(c,t,cols);if(quiet)return
 new IntersectionObserver(e=>{const was=seen;seen=e.at(-1).isIntersecting;if(seen&&!was)requestAnimationFrame(step)}).observe(c)
 function step(now){
  if(!seen||!c.isConnected)return
  requestAnimationFrame(step)
  const ms=now-last;if(ms<32)return
  last=now;t+=Math.min(60,ms)/1000*speed;paint(c,t,cols)
 }
}
return{paint,any,run,all:()=>flats.map(bytes),pair:i=>[flats[i],drifts[i]].map(bytes)}
})()
