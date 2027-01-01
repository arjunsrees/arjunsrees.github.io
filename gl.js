// Shared by the dock and the cover: how things scale to the window, a drawing surface on the graphics chip, and letters.
const num={
 lerp:(a,b,t)=>a+(b-a)*t,
 clamp:(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),
 ease:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,
 to:(a,b,speed,dt)=>a+(b-a)*(1-Math.exp(-dt*speed)),
 rgb:h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)
}
// Everything on the dock and cover is laid out on a phone 390 wide or a desktop 1440 wide, then scaled to the real window.
const view={W:390,H:844,z:1,ph:true,quality:1,
 fit(){
  const w=innerWidth,h=$('#cover')?.clientHeight||innerHeight,ph=w<600
  const z=ph?num.clamp(w/390,.8,1.2):num.clamp(Math.min(w/1440,h/860),h<500?.68:.8,1.6)
  Object.assign(view,{W:w/z,H:h/z,z,ph})
 }}
const frameTimes=[]
// How many dots are drawn for each point of the page: as many as the screen has. The lettering is made at exactly the same size, so it stays sharp.
const dots=()=>Math.min(3,devicePixelRatio||1),inkDots=()=>Math.min(dots()*view.z,4096/view.W)
// If frames come slowly on a very fine screen, try drawing a little less. If that does not help (a phone saving power only ever gives 30 a second),
// the drawing was not the reason, and it goes back to full sharpness for good.
let tried=false
function pace(ms){
 if(tried||dots()<3)return
 frameTimes.push(ms);if(frameTimes.length<60)return
 const mid=frameTimes.sort((a,b)=>a-b)[30];frameTimes.length=0
 if(view.quality<1){tried=true;if(mid>23)view.quality=1}
 else if(mid>23)view.quality=.8
}
function surface(c,frag){
 let g;try{g=c.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false})}catch{}
 if(!g)return null
 const pr=g.createProgram(),head='#version 300 es\nprecision highp float;in vec2 q;out vec4 o;uniform vec2 size;uniform float t,pxr;\nfloat hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\nfloat noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}\n'
 for(const [kind,code] of [[g.VERTEX_SHADER,'#version 300 es\nlayout(location=0) in vec2 a;out vec2 q;void main(){q=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0,1);}'],[g.FRAGMENT_SHADER,head+frag]]){
  const s=g.createShader(kind);g.shaderSource(s,code);g.compileShader(s)
  if(!g.getShaderParameter(s,g.COMPILE_STATUS)){console.warn(g.getShaderInfoLog(s));return null}
  g.attachShader(pr,s)
 }
 g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))return null
 g.useProgram(pr);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
 g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
 const place={},unit={},made={},kept=new Map()
 const load=img=>{
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img)
  for(const x of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,x,g.CLAMP_TO_EDGE)
  for(const x of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(g.TEXTURE_2D,x,g.LINEAR)
 }
 return{c,
  // Pictures kept on the chip by name. make() only runs the first time, so showing one again costs nothing.
  keep(id,make){
   if(kept.has(id)){const x=kept.get(id);kept.delete(id);kept.set(id,x);return x}
   const x=g.createTexture();g.activeTexture(g.TEXTURE0+7);g.bindTexture(g.TEXTURE_2D,x);load(make());kept.set(id,x)
   if(kept.size>(view.ph?9:7)){const [old,y]=kept.entries().next().value;kept.delete(old);g.deleteTexture(y)}
   return x
  },
  use(n,id,make){const x=this.keep(id,make),u=unit[n]??=Object.keys(unit).length;g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,x);g.uniform1i(g.getUniformLocation(pr,n),u)},
  tex(n,img,{mip=false}={}){
   const u=unit[n]??=Object.keys(unit).length;made[n]??=g.createTexture()
   g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,made[n])
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img)
   for(const x of [g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,x,g.CLAMP_TO_EDGE)
   g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR)
   if(mip)g.generateMipmap(g.TEXTURE_2D)
   g.uniform1i(g.getUniformLocation(pr,n),u)
  },
  // areas: the parts of the window worth drawing, [x,y,w,h]
  draw(u,areas,at=view){
   const {W,H,z,quality}=at,r=dots()*z*quality,cw=Math.round(W*r),ch=Math.round(H*r)
   if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch}
   g.viewport(0,0,cw,ch)
   Object.assign(u,{size:[W,H],t:performance.now()/1000%3600,pxr:r})
   for(const n in u){
    const l=n in place?place[n]:place[n]=g.getUniformLocation(pr,n);if(!l)continue
    const x=u[n]
    if(typeof x==='number')g.uniform1f(l,x)
    else if(Array.isArray(x[0]))g['uniform'+x[0].length+'fv'](l,x.flat())
    else g['uniform'+x.length+'fv'](l,x)
   }
   g.disable(g.SCISSOR_TEST);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)
   if(!areas)return g.drawArrays(g.TRIANGLES,0,3)
   g.enable(g.SCISSOR_TEST)
   for(const [x,y,w,h] of areas){g.scissor(Math.floor(x*r),Math.floor(ch-(y+h)*r),Math.ceil(w*r),Math.ceil(h*r));g.drawArrays(g.TRIANGLES,0,3)}
  }}
}
// Letters in three layers: red is the sharp letter, green and blue a soft shade around it that keeps it readable.
// The shade is a canvas shadow, which every browser can do, thrown by a copy of the letters lying outside the picture.
// The shade is soft anyway, so it is made small and stretched: it looks the same and takes a fraction of the work.
const plate=document.createElement('canvas'),shade=document.createElement('canvas')
function lettering(c,w,h,z,[wide,tight],paint){
 const W=plate.width=c.width=Math.round(w*z),H=plate.height=c.height=Math.round(h*z),p=plate.getContext('2d'),x=c.getContext('2d')
 p.setTransform(z,0,0,z,0,0);p.fillStyle='#f00';paint(p)
 const s=Math.min(1,1.25/z),sw=shade.width=Math.ceil(W*s),sh=shade.height=Math.ceil(H*s),q=shade.getContext('2d'),far=sw+200
 q.fillStyle='#000';q.fillRect(0,0,sw,sh);q.globalCompositeOperation='lighter';q.imageSmoothingQuality='high'
 q.shadowOffsetX=far
 for(const [col,b] of [['#00f',wide],['#0f0',tight]]){q.shadowColor=col;q.shadowBlur=b*2*z*s;q.drawImage(plate,-far,0,W*s,H*s)}
 x.fillStyle='#000';x.fillRect(0,0,W,H);x.drawImage(shade,0,0,sw/s,sh/s);x.globalCompositeOperation='lighter';x.drawImage(plate,0,0);return c
}
// Text with even spacing, letter by letter, because not every browser can space canvas text.
function spell(x,text,at,y,align='left',space=0){
 const wide=[...text].map(l=>x.measureText(l).width+space),all=wide.reduce((a,b)=>a+b,0)-space
 let p=align==='center'?at-all/2:align==='right'?at-all:at
 x.textAlign='left';[...text].forEach((l,i)=>{x.fillText(l,p,y);p+=wide[i]});return all
}
