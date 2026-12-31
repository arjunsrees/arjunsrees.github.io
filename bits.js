// The TV's own animation: a disc bouncing round the screen like the old DVD logo, drawn on a coarse grid of square pixels.
const bits=(()=>{
const W=160,H=94,c=document.createElement('canvas'),g=c.getContext('2d'),dim=document.createElement('canvas'),soft=dim.getContext('2d')
c.width=W;c.height=H;dim.width=W/4;dim.height=Math.round(H/4)
const cols=['#ff4a45','#4a78ff','#5fd46c','#ffcf2e','#ff6fb8']                       // the five category colours, bright enough for black
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blend=(a,b,k)=>{a=rgb(a);b=rgb(b);return'#'+a.map((n,i)=>Math.round(n+(b[i]-n)*k).toString(16).padStart(2,'0')).join('')}
const deep=cols.map(k=>blend(k,'#000000',.5)),dark=cols.map(k=>blend(k,'#000000',.74)),pale=cols.map(k=>blend(k,'#ffffff',.86)),light=cols.map(k=>blend(k,'#ffffff',.4))
const clamp=n=>Math.max(0,Math.min(1,n)),part=(s,a,b)=>clamp((s-a)/(b-a)),out=k=>1-(1-k)**3,rnd=(a,b=0)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)}
const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(Math.round(x),Math.round(y),w,h)}
const TAU=Math.PI*2
// Departure Mono, the site's own title font, at its own pixel size: one square per dot.
const font={0:"000s0y1e16120y0y0s000000",1:"00080e08080808081q000000",2:"000s0y0w0g0804021q000000",3:"000s0y0w0o0w0w0y0s000000",4:"001c14100y0y1q0w0w000000",5:"001q02020u0w0w0y0s000000",6:"000s0y020u0y0y0y0s000000",7:"001q0w0w0g08040404000000",8:"000s0y0y0s0y0y0y0s000000",9:"000s0y0y0y1o0w0y0s000000",A:"00080k0y0y1q0y0y0y000000",B:"000u0y0y0u0y0y0y0u000000",C:"000s0y020202020y0s000000",D:"000u0y0y0y0y0y0y0u000000",E:"001q02020u0202021q000000",G:"000s0y02021e0y0y0s000000",I:"001q0808080808081q000000",J:"001k0w0w0w0w0w0y0s000000",L:"00020202020202021q000000",N:"000y0y12161e0y0y0y000000",O:"000s0y0y0y0y0y0y0s000000",S:"000s0y020s0w0w0y0s000000",T:"001q08080808080808000000",".":"000000000000000808000000",":":"000000080800000808000000","%":"001w22100g08102a0y000000"}
for(const k in font)font[k]=font[k].match(/../g).map(n=>parseInt(n,36))
const say=(t,x,y,k,upto=99)=>[...t].forEach((l,n)=>{if(n<upto)font[l]?.forEach((q,j)=>{for(let i=0;i<7;i++)if(q>>i&1)R(x+n*7+i,y+j,1,1,k)})})
const centre=(t,upto)=>say(t,Math.round((W-t.length*7+1)/2),42,'#fff',upto)

// The disc turns over like a tossed coin. Its face has another pattern in every colour.
const faces=[
 (u,v,d,t)=>Math.abs(Math.cos(t-.8))>.9,                                                // light
 (u,v,d)=>Math.floor(d*9)%2===0,                                                       // grooves
 (u,v,d,t)=>Math.floor(t/TAU*12+12)%2===0,                                             // sectors
 (u,v,d,t,i,j)=>(i+j)%2===0&&d>.62,                                                    // dots round the rim
 (u,v,d,t,i,j)=>((j%3)+3)%3===0                                                        // lines
]
function coin(x,y,r,k,turn){
 x=Math.round(x);y=Math.round(y);const w=Math.cos(turn*TAU),a=Math.max(1.2,Math.abs(w)*r),back=w<0
 const wide=Math.abs(w)<.94?(Math.sin(turn*TAU)*w>0?1:-1):0
 for(let j=-r;j<r;j++)for(let i=-r-2;i<r+2;i++){
  const u=(i+.5)/a,v=(j+.5)/r,d=Math.hypot(u,v)
  if(d>1){if(wide&&Math.hypot((i+.5-wide*1.6)/a,v)<=1)R(x+i,y+j,1,1,deep[k]);continue}
  const h=Math.hypot(u,v)
  if(h<.2)continue
  const edge=Math.hypot((Math.abs(i+.5)+1)/a,v)>1||Math.hypot(u,(Math.abs(j+.5)+1)/r)>1
  R(x+i,y+j,1,1,edge||h<.36?cols[k]:faces[k](u,v,h,Math.atan2(v,u),i,j)?(back?deep[k]:light[k]):back?cols[k]:pale[k])
 }
}
const ghost=(x,y,r,k,turn)=>{const a=Math.max(1,Math.abs(Math.cos(turn*TAU))*r),n=40;for(let i=0;i<n;i++)R(x+Math.cos(i/n*TAU)*a-.5,y+Math.sin(i/n*TAU)*r-.5,1,1,k)}
// The wall lights up where it was hit, and a few squares drop off it.
function knock(x,y,k,u,wall,seed){
 if(u>=1)return;const l=Math.round(15*(1-out(u))),q=u>.5?deep[k]:cols[k]
 if(wall==='x'){const X=x<W/2?1:W-3;R(X,y-l,2,l*2,q)}else{const Y=y<H/2?1:H-3;R(x-l,Y,l*2,2,q)}
 for(let i=0;i<8;i++){const t=rnd(i,seed)*2-1,v=8+rnd(seed,i)*20,sx=wall==='x'?(x<W/2?1:-1):0,sy=wall==='x'?0:(y<H/2?1:-1);R(x+(sx?sx*(10+v*out(u)):t*(9+v*out(u))),y+(sy?sy*(9+v*out(u)):t*(9+v*out(u)))+u*u*10,i%3?1:2,i%3?1:2,i%4?q:pale[k])}
}

const bounce=n=>1-Math.abs(((n%2)+2)%2-1)
function path(o,s,a,b){                                    // where it is, and how often it has touched a side
 const px=o.x+s*o.vx,py=o.y+s*o.vy,nx=Math.abs(Math.floor(px)-Math.floor(o.x)),ny=Math.abs(Math.floor(py)-Math.floor(o.y))
 return{x:a+2+bounce(px)*(W-2*a-4),y:b+2+bounce(py)*(H-2*b-4),hits:nx+ny,nx}
}
function follow(o,s,a,b){const p=path(o,s,a,b);if(p.hits!==o.hits){if(o.hits!==undefined){o.at=s;o.wall=p.nx!==o.nx?'x':'y';o.spot=[p.x,p.y]}o.hits=p.hits;o.nx=p.nx}return p}
// The set coming on: a thin line opens across the middle and fades.
function wake(s,k){if(s>.42)return;const w=Math.round(out(part(s,0,.22))*W*.8);R((W-w)/2,H/2,w,1,s<.24?cols[k]:s<.33?deep[k]:dark[k])}
// Squares of black landing on the last picture.
function cover(k){if(k<=0)return;if(k>=1)return R(0,0,W,H,'#000');for(let j=0;j<12;j++)for(let i=0;i<20;i++)if(rnd(i+3,j+7)<k)R(i*8,j*8,8,8,'#000')}
const T=4,END=2.25

const RAD=10
function load(s,o){
 R(0,0,W,H,'#000');wake(s,o.order[0]);if(s<.4||s>T-.12)return
 const n=Math.floor((s-.4)*3.5)%4;words='LOADING'+'.'.repeat(n)+' '.repeat(3-n)
 const p=follow(o,s,RAD,RAD),k=o.order[p.hits%5],turn=s*.85
 for(let i=7;i;i--){const q=path(o,Math.max(.4,s-i*.055),RAD,RAD);ghost(q.x,q.y,RAD-i*.5,(i>4?dark:deep)[o.order[q.hits%5]],turn-i*.047)}
 if(o.at!==undefined)knock(o.spot[0],o.spot[1],k,(s-o.at)/.5,o.wall,p.hits)
 top=()=>coin(p.x,p.y,RAD,k,turn)
}
// It drops in, bounces twice on the word, changing colour each time, and leaves through the top.
function eject(s,n){
 cover(part(s,0,.35));if(s<.3)return
 const floor=41-RAD,high=-24,at=q=>q<.72?floor-(floor-high)*(1-part(q,.4,.72)**2):q<1.1?floor-16*(1-(part(q,.72,1.1)*2-1)**2):q<1.44?floor-9*(1-(part(q,1.1,1.44)*2-1)**2):floor-(floor-high)*(1-(1-part(q,1.44,1.88))**1.7)
 const hits=[.72,1.1,1.44].filter(q=>s>=q),k=(n+hits.length)%5,h=hits.at(-1),x=W/2,spin=q=>q*1.4+Math.max(0,q-1.44)*1.2
 words=s>2.05?'':'EJECTING...';upto=Math.floor(part(s,.33,.68)*11)
 if(s>.4&&s<1.98)for(let i=6;i;i--){const q=s-i*.03;if(q>.4)ghost(x,at(q),RAD-i*.4,(i>3?dark:deep)[k],spin(q))}
 if(h){const u=(s-h)/.42,y=floor+RAD;if(u<1){const l=Math.round(4+out(u)*22);for(const m of[-1,1])R(x+m*l-(m<0?5:0),y,5*(1-u)+1|0,1,u>.5?deep[k]:cols[k]);for(let i=0;i<8;i++)R(x+(i-3.5)*(2+out(u)*6),y-Math.sin(u*Math.PI)*(3+rnd(i,h)*9),i%3?1:2,1,i%2?cols[k]:pale[k])}}
 if(s>.4&&s<1.98)top=()=>coin(x,at(s),RAD,k,spin(s))
}
let words='',upto=99,top=null                               // the word is added after the bloom, so it never glows, and the disc passes in front of it
const start=()=>{const sign=()=>Math.random()<.5?-1:1,order=[0,1,2,3,4].sort(()=>Math.random()-.5);return{x:.2+Math.random()*.6,y:.2+Math.random()*.6,vx:.58*sign(),vy:.88*sign(),order}}
// Sharp squares, with a faint bloom of their own colour behind them.
function show(ink,w,h){
 top?.();soft.clearRect(0,0,dim.width,dim.height);soft.drawImage(c,0,0,dim.width,dim.height);if(words){centre(words,upto);top?.()}
 ink.imageSmoothingEnabled=false;ink.drawImage(c,0,0,w,h);ink.imageSmoothingEnabled=true
 ink.save();ink.globalCompositeOperation='lighter';ink.globalAlpha=.3;ink.drawImage(dim,0,0,w,h);ink.restore()
}
const wipe=()=>{words='';upto=99;top=null;g.clearRect(0,0,W,H)}
return{W,H,T,END,rnd,start,show,wipe,load:(s,o)=>{wipe();load(s,o)},eject:(s,k)=>{wipe();eject(s,k)}}
})()
