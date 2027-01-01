// The dock: clear plastic cells that flow into one another. Capsule keys either side of a display or PLAY, and two corner keys.
// The plastic is drawn on a canvas; real buttons lie on top of it, so touch, keyboard and screen readers all work.
const icon=Object.fromEntries(['prev','next','play','eject','disc','shuffle','back'].map(k=>[k,'<i class='+k+'></i>']))
const cap=(k,html,label)=>'<button class=cap data-k='+k+(label?' aria-label="'+label+'"':'')+'>'+html+'</button>'
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('.cap');if(b)press(b)})
const lit=['#ff5b45','#5b86ff','#a8d48c','#ffd23d','#ff86c2']                  // the category colours as light

const player=document.createElement('div')
player.id='player'
player.innerHTML='<div class=deck>'+'<div class=frost></div>'.repeat(5)+'<canvas aria-hidden=true></canvas><ol class=drawer hidden></ol>'
 +[['eject','EJECT'],['about','ABOUT'],['shuffle','SHUFFLE'],['back','BACK'],['prev','','Previous'],['play','PLAY'],['lcd',''],['next','','Next'],['enter','ENTER'],['discs','MENU']]
  .map(([k,text,label])=>'<button data-k='+k+(label?' aria-label="'+label+'"':'')+' hidden>'+(text||{prev:'◀◀',next:'▶▶'}[k]||'')+'</button>').join('')+'</div>'
const key=k=>player.querySelector('[data-k='+k+']'),deck=player.firstChild,lcd=key('lcd'),list1=player.querySelector('.drawer')
lcd.className='lcd'

const dock=(()=>{
const {clamp,to,rgb}=num,TAU=Math.PI*2
// The lettering sits along the top and the bottom of the window, so only those two bands are kept as a picture.
const band=()=>Math.round(310*inkDots())/inkDots(),paintIt=`
uniform float bandH,lr;uniform vec2 at,off,ptr,dsz;uniform float tall,blend,press,winA,tint,own,joint;uniform vec3 acc,c1,c2;uniform vec4 cell[3];uniform vec4 pill[2];uniform vec4 win;uniform vec3 rip[4];uniform sampler2D la,lb,disp,arr;uniform vec4 ico;uniform float icoA;
// corners that ease in and out of the straight sides
float sq(vec2 p,vec2 b,float r){r=min(r,min(b.x,b.y));vec2 d=abs(p)-b+r,m=max(d,0.);return pow(pow(m.x,2.7)+pow(m.y,2.7)+1e-6,1./2.7)+min(max(d.x,d.y),0.)-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k*.1667;}
float main_(vec2 p){vec2 c=p-off;float T=max(tall,0.)*.5,d=sq(c-cell[1].xy+vec2(0,T),cell[1].zw+vec2(0,T),cell[1].w*.86);
 d=smin(d,sq(c-cell[0].xy,cell[0].zw,cell[0].w*.92),joint);d=smin(d,sq(c-cell[2].xy,cell[2].zw,cell[2].w*.92),joint);
 return d;}
float pill_(vec2 p,vec4 b){return b.w<2.?1e5:sq(p-b.xy,b.zw,b.w*.94);}
// Only the piece this dot belongs to is worked out. The corner keys live at the top of the window and the dock at the bottom.
float keys_(vec2 p){return pill_(p,p.x<0.?pill[0]:pill[1]);}
float body(vec2 p,bool key){return key?keys_(p):main_(p);}
vec3 lay(sampler2D s){float y=q.y*size.y;if(size.y>bandH&&y>120.){if(y<size.y-190.)return vec3(0);y+=bandH-size.y;}return texture(s,vec2(q.x,y*lr/float(textureSize(s,0).y))).rgb;}
// the two arrows ride on their own cells, so they flow with the plastic
vec3 arrows(vec2 p){vec2 u=(p-ico.xy)/72.+.5,w=(p-ico.zw)/72.+.5;vec3 l=vec3(0);if(all(lessThan(abs(u-.5),vec2(.49))))l=texture(arr,vec2(u.x*.5,u.y)).rgb;if(all(lessThan(abs(w-.5),vec2(.49))))l=max(l,texture(arr,vec2(.5+w.x*.5,w.y)).rgb);return l*icoA;}
void main(){vec2 px=q*size,p=px-at;float dk=px.y<200.?keys_(p):1e5,dm=px.y<200.&&size.y>600.&&tall<1.?1e5:main_(p),d=min(dk,dm);if(d>130.){o=vec4(0);return;}vec3 col=vec3(0);float a=0.;bool small=dk<dm;float hh=small?pill[0].w:cell[1].w;
 float gx=small?(p.x-(p.x<0.?pill[0].x:pill[1].x))/170.:p.x/220.;vec3 two=mix(c1,c2,smoothstep(-.35,.35,gx+sin(t*.5)*.18));vec3 body_=mix(vec3(.93,.95,1.),two,tint);
 float e=max(d,0.);float near=exp(-e/8.)*mix(.05,.09,tint),far=exp(-e/30.)*mix(.012,.045,tint);col=body_*near+mix(vec3(.9,.93,1.),two.brg*.25+two*.75,tint)*far;a=clamp((near+far)*.6,0.,1.);
 vec3 rippled=vec3(0);for(int i=0;i<4;i++){float s=rip[i].z;if(s<0.||s>2.6)continue;float l=length(p-rip[i].xy);float g=(exp(-l*l/(700.+s*6200.))*1.25+.85*exp(-pow((l-s*300.)/(16.+s*26.),2.)))*exp(-s*1.9);rippled+=mix(acc,mix(c1,c2,smoothstep(0.,1.,s*1.3)),tint)*g;}
 rippled+=mix(acc,two,tint)*exp(-dot(p-ptr,p-ptr)/1500.)*.34*press;
 rippled*=1.-.85*smoothstep(10.,110.,tall);
 col+=rippled*exp(-e/9.)*.32*step(0.,d);
 float in_=smoothstep(.7,-.7,d);
 if(in_>0.){vec2 ex=vec2(1.5,0);vec2 n=vec2(body(p+ex.xy,small)-body(p-ex.xy,small),body(p+ex.yx,small)-body(p-ex.yx,small))/3.;
  float th=clamp(-d/min(hh,40.),0.,1.),rim=pow(1.-th,2.4);vec3 N=normalize(vec3(n*rim*1.9,.75));
  float cloud=noise(p*.014+vec2(t*.05,3.))*.6+noise(p*.04-t*.03)*.2;vec3 pale=mix(vec3(.80,.82,.86),two*.55+.35,tint*.55),core=mix(vec3(.175,.18,.195),two*.09+.03,tint*.8);
  float L=max(dot(N,normalize(vec3(-.5,-.66,.55))),0.),L2=max(dot(N,normalize(vec3(.55,.7,.42))),0.);
  vec3 c=mix(pale,core,smoothstep(0.,.58,th+cloud*.2-.08))*(.16+.86*L+.26*L2);
  float yb=(p.y-(small?pill[0].y:off.y+cell[1].y))/hh;c+=body_*(exp(-pow((yb-.86)/.42,2.))*mix(.15,.42,tint));
  c+=rippled*(.62+.2*th);float hot=clamp(dot(rippled,vec3(.6))*1.5,0.,1.);
  if(winA>.01&&!small){vec2 wp=p-off-win.xy;float wd=sq(wp,win.zw,win.w*.8);float w=smoothstep(7.,-9.,wd)*winA;c=mix(c,vec3(.022,.023,.027)+vec3(.05)*smoothstep(-win.w,win.w*1.2,wp.y)+rippled*.34,w*.93);
   c+=vec3(.8,.84,.9)*smoothstep(1.5,0.,abs(wd+.5))*(.035+.13*smoothstep(-.2,1.,wp.y/win.w))*winA;
   vec2 u=wp/dsz+.5;if(all(lessThan(abs(u-.5),vec2(.5)))){vec3 l=texture(disp,u).rgb*winA;c=mix(c,mix(acc,vec3(1),.22+hot*.7)*1.05,l.r);}}
  vec3 A=lay(la),B=lay(lb),M=min(A,B);vec3 l=M+(A-M)*smoothstep(.5,0.,blend)+(B-M)*smoothstep(.4,1.,blend);if(icoA>.01)l=max(l,arrows(p));
  vec3 li=mix(acc,mix(c1,c2,step(0.,p.x)),own);c*=1.-.5*l.g-.3*l.b;c*=1.-.45*hot*max(l.g,l.b);c=mix(c,mix(li,vec3(1),.25+.7*hot)*1.05,l.r);
  float edge=smoothstep(2.2,0.,abs(d+1.2));c+=vec3(1.)*edge*(.42*pow(max(dot(n,vec2(-.6,-.8)),0.),1.5)+.26*pow(max(dot(n,vec2(.6,.8)),0.),2.)+.05);
  c+=vec3(1.)*smoothstep(1.6,0.,abs(d+6.))*.07*pow(max(dot(n,vec2(.5,.86)),0.),2.);
  c+=pow(max(dot(N,normalize(vec3(-.35,-.8,.5))),0.),26.)*.24*smoothstep(0.,3.,-d);
  float cover=mix(.88,.66,smoothstep(0.,.8,th));cover=mix(cover,.97,max(l.g,winA*(small?0.:smoothstep(8.,-8.,sq(p-off-win.xy,win.zw,20.)))*.9));
  col=mix(col,max(c,0.),in_);a=mix(a,cover,in_);}
 o=vec4(max(col,0.),a);}`
const gl=surface(player.querySelector('canvas'),paintIt)
player.classList.toggle('flat',!gl)
player.querySelector('canvas').addEventListener('webglcontextlost',()=>player.classList.add('flat'))

// Which set of keys is out.
const where=()=>booklet.open?'about':reading?'inside':stageBox.dataset.at==='cover'?'cover':'menu'
const hued=()=>booklet.open?first:text.sel                  // About wears the colour of the name on it
const DOCK=66                                              // from the bottom of the window to the middle of the dock
// Each category's light, and the neighbouring colour the plastic drifts into.
const drift=['#ffb53d','#b45cff','#3fc9c4','#ff7a4d','#9a7bff']
let T,cur,vel={},blend=1,open=false,seenAs='',tones=[[1,1,1],[1,1,1]],cc,acc=[1,1,1],tint=.7,own=1
const text={cat:'',right:'',title:'',at:0,n:1,sel:0}

// Three cells, left, middle and right: [x, y, half width, half height] from the dock's own centre.
function layout(as){
 const {W,H,ph}=view,place=where(),pl=as?as:place!=='inside'?place:open?'list':player.classList.contains('small')?'small':'inside'
 let c,keys=[],win=[ph?92:164,ph?28:30,0],tall=0
 if(pl==='cover'||pl==='about'){
  c=ph?[[-60,0,58,36],[0,0,30,30],[60,0,58,36]]:[[-74,0,73,39],[0,0,42,34],[74,0,73,39]]
  keys=pl==='cover'?[['shuffle',0],['enter',2]]:[['back',0],['discs',2]]
 }else if(pl==='menu'){
  c=ph?[[-96,0,35,31],[0,0,56,39],[96,0,35,31]]:[[-134,0,41,33],[0,0,84,42],[134,0,41,33]];keys=[['prev',0],['play',1],['next',2]]
 }else{
  c=ph?[[-146,0,33,31],[0,0,107,41],[146,0,33,31]]:[[-236,0,42,34],[0,0,182,44],[236,0,42,34]];win[2]=1;keys=[['prev',0],['lcd',1],['next',2]]
  if(pl==='small'){
   keys=[['lcd',1]]
   c[0]=[-c[1][2]*.55,0,20,12];c[2]=[c[1][2]*.55,0,20,12]                // drawn right inside, leaving no trace on the outline
  }
  // With the list open it is one panel: the side cells melt into it, and the arrows come to rest beside the display.
  if(pl==='list'){
   tall=text.list.length*42+12
   c=ph?[[-132,0,16,12],[0,0,179,41],[132,0,16,12]]:[[-194,0,16,12],[0,0,226,44],[194,0,16,12]]
  }
 }
 // The bottom edge stays put whatever the height.
 const oy=DOCK-(ph?20:24)-Math.max(...c.map(l=>l[3])),corner=pl==='menu'||place==='inside',folded=pl==='small',m=ph?14:26,ch=ph?22:24,cw=folded?ch:ph?51:60,cy=m+ch-(H-DOCK)
 const pills=[-1,1].map(s=>[s*(W/2-m-cw),cy,cw*(corner?1:.5),corner?ch:0])
 const n={tall,ic:pl==='menu'||pl==='inside'||pl==='list'?1:0,oy,ww:win[0],wh:win[1],wa:win[2]}
 c.forEach((l,i)=>l.forEach((x,j)=>n['c'+i+j]=x));pills.forEach((l,i)=>l.forEach((x,j)=>n['p'+i+j]=x))
 return{n,keys,corner,folded,pl,tag:[pl,W,H,devicePixelRatio].join(),home:place==='inside'?'menu':'eject'}
}
// The signs printed on players and televisions, drawn in the same dots as the lettering.
// Every square starts and ends on a whole screen dot, so no hairlines show between them.
function dotsOn(x,s){const z=x.getTransform().a,n=Math.max(1,Math.round(s*z))/z;return{s:Math.abs(n/s-1)<.12?n:s,box(l,t,w,h){const [a,b,c,d]=[l,t,l+w,t+h].map(k=>Math.round(k*z)/z);x.fillRect(a,b,c-a,d-b)}}}
function tri(x,X,Y,dir,s0){const {s,box}=dotsOn(x,s0);for(let i=0;i<6;i++){const h=(6-i)*2;dir===0?box(X-(i+1)*s,Y-6*s+i*s,(i+1)*2*s,s):box(dir>0?X+i*s:X-(i+1)*s,Y-h*s/2,s,h*s)}}
const signs={
 shuffle:['.........#..','.........##.','###....#####','...#..#..##.','....##...#..','....##......','....##...#..','...#..#..##.','###....#####','.........##.','.........#..'],
 skip:['#.........##','###.......##','####......##','######....##','#######...##','########..##','#######...##','######....##','####......##','###.......##','#.........##'],
 about:['....####....','...######...','...######...','...######...','...######...','....####....','............','..########..','.##########.','############','############'],
 menu:['##.#########','##.#########','............','............','##.#########','##.#########','............','............','##.#########','##.#########','............'],
 play:['.##.........','.####.......','.######.....','.########...','.##########.','.###########','.##########.','.########...','.######.....','.####.......','.##.........'],
 back:['.........##.','.......####.','.....######.','...########.','.##########.','###########.','.##########.','...########.','.....######.','.......####.','.........##.']}
const signOf={shuffle:'shuffle',enter:'skip',play:'play',back:'back',discs:'menu'}
function sign(x,k,X,Y,s0){const {s,box}=dotsOn(x,s0);signs[k].forEach((l,j)=>[...l].forEach((c,i)=>{if(c==='#')box(X+(i-6)*s,Y+(j-5.5)*s,s,s)}))}
const lab=document.createElement('canvas')
function arrowSigns(){
 const s=view.ph?1.25:1.5
 gl.tex('arr',lettering(document.createElement('canvas'),144,72,inkDots(),[11,4],x=>{tri(x,35,36,-1,s);tri(x,35+8*s,36,-1,s);tri(x,109-8*s,36,1,s);tri(x,109,36,1,s)}))
}
function labels(T){
 const {W,H,ph}=view,tallest=Math.min(H,band())
 return lettering(lab,W,tallest,inkDots(),[11,4],x=>{
  x.textBaseline='middle'
  for(const [k,i] of T.keys){
   const X=W/2+T.n['c'+i+0],Y=tallest-DOCK+T.n.oy
   if(k==='lcd'||k==='prev'||k==='next')continue
   {
    const px=ph?14:17,e=px*.0882,word=key(k).textContent,i1=12*e,g=px*.6;x.font=px+'px D,monospace'
    const w=[...word].reduce((n,l)=>n+x.measureText(l).width+1,-1)
    sign(x,signOf[k],X-(w+g)/2,Y,e)
    spell(x,word,X+(i1+g-w)/2,Y+1,'left',1)
   }
  }
  if(!T.corner)return
  const m=ph?36:50,e=ph?1.12:1.25,gap=ph?15:17;x.font=(ph?13:15)+'px D,monospace'
  if(T.home==='menu')sign(x,'menu',m,m+.5*e,e);else{tri(x,m,m,0,e);x.fillRect(m-6*e,m+2.4*e,12*e,2.1*e)}
  sign(x,'about',W-m,m,e)
  if(!T.folded){spell(x,T.home.toUpperCase(),m+gap,m+1,'left',1);spell(x,'ABOUT',W-m-gap,m+1,'right',1)}
 })
}
// The display.
const dispC=document.createElement('canvas');let dispKey='',dw=1,dh=1,over=0,titled='',since0=0
function display(t){
 if(!T.n.wa||!gl)return
 const {ph,z}=view,w=T.n.ww,h=T.n.wh
 if(titled!==text.title){titled=text.title;since0=t}                    // a long title starts at its first letter, then slides
 const run=over>0?clamp(.5-Math.cos((t-since0)/1000*Math.PI*2/Math.max(9,over/9))*.72):0,shift=quiet?0:Math.round(run*over*2)/2
 const k=[w,h,z,shift,text.cat,text.right,text.title,text.at,text.n].join();if(k===dispKey)return
 dispKey=k;dw=w*2+30;dh=h*2+24
 const L=28,R=dw-28,mid=dh/2
 lettering(dispC,dw,dh,inkDots(),[9,3],x=>{
  x.textBaseline='middle';x.globalAlpha=.85;x.font=(ph?11:13)+'px D,monospace'
  const y1=mid-(ph?14:15);spell(x,text.cat,L,y1,'left',.7);x.globalAlpha=.8;spell(x,text.right,R,y1,'right',.5)
  x.globalAlpha=1;x.save();x.font=(ph?16:20)+'px D,monospace'
  x.beginPath();x.rect(L-3,mid-9,R-L+6,26);x.clip()
  over=Math.max(0,x.measureText(text.title).width+text.title.length*.5-(R-L));spell(x,text.title,L-shift,mid+4,'left',.5);x.restore()
  const y=mid+(ph?19:20),g=3,p=(R-L-g*(text.n-1))/text.n
  for(let i=0;i<text.n;i++){x.globalAlpha=i===text.at-1?1:.22;x.fillRect(L+i*(p+g),y,p,2)}x.globalAlpha=1
 })
 gl.tex('disp',dispC)
}
function relay(jump){
 const was=T;T=layout();if(!cur||jump||quiet){cur={...T.n};vel={}}
 if(gl&&(!was||was.tag!==T.tag||jump)){
  const from=was&&!jump?was:T,to1=T
  gl.use('la',from.tag,()=>labels(from));gl.use('lb',to1.tag,()=>labels(to1));blend=jump||quiet?1:0
  // The other shapes this dock can take here are lettered now, one at a time, so folding while scrolling is free.
  ;({inside:['inside','small','list'],cover:['menu','about'],menu:['cover','about']}[where()]||[]).forEach((s,i)=>{const L=layout(s);setTimeout(()=>gl.keep(L.tag,()=>labels(L)),40+i*70)})
 }
 key('eject').textContent=T.home.toUpperCase()
 dispKey='';buttons()
}
function buttons(){
 const {W,H,z}=view,n=T.n,box=(b,x,y,w,h)=>{b.hidden=false;b.style.cssText='left:'+(W/2+x)+'px;top:'+(H-DOCK+y)+'px;width:'+w+'px;height:'+h+'px'}
 const used=new Set()
 deck.style.cssText='width:'+W+'px;height:'+H+'px;transform:scale('+z+')'
 for(const [k,i] of T.keys){used.add(k);k==='lcd'?box(lcd,0,n.oy,n.ww*2+16,n.wh*2+14):box(key(k),n['c'+i+0],n.oy,Math.max(46,n['c'+i+2]*2),Math.max(56,n['c'+i+3]*2))}
 if(T.corner)['eject','about'].forEach((k,i)=>{used.add(k);box(key(k),n['p'+i+0],n['p'+i+1],Math.max(48,n['p'+i+2]*2),64)})
 deck.querySelectorAll('button[data-k]').forEach(b=>{if(!used.has(b.dataset.k))b.hidden=true})
 list1.hidden=T.pl!=='list'
 if(!list1.hidden){const w=n.c12*2-26;list1.style.cssText='left:'+(W/2-w/2)+'px;width:'+w+'px;top:'+(H-DOCK+n.oy-n.tall-n.c13+12)+'px;--l:'+lit[text.sel]}
}
// The page behind the plastic is blurred, following its outline.
const frosts=[...player.querySelectorAll('.frost')]
function outline(sw){
 const {W,H}=view,c={...cur},on=where()!=='cover',mid=H-DOCK+c.oy
 for(const i of [0,1,2])c['c'+i+0]+=sw
 const put=(f,x,y,w,h,r,clip)=>{f.hidden=!on||h<8||w<8;if(f.hidden)return;const css='width:'+w.toFixed(1)+'px;height:'+h.toFixed(1)+'px;border-radius:'+r+'px;transform:translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px)'+(clip||'');if(f.css!==css)f.style.cssText=f.css=css}
 put(frosts[0],W/2+c.c10-c.c12+1,mid-c.c13-c.tall+1,c.c12*2-2,c.c13*2+c.tall-2,34)
 ;[0,1].forEach(i=>put(frosts[i+1],W/2+c['p'+i+0]-c['p'+i+2]+1,H-DOCK+c['p'+i+1]-c['p'+i+3]+1,c['p'+i+2]*2-2,c['p'+i+3]*2-2,22))
 // A side cell only blurs what lies outside the middle one: blurring twice drew a circle behind its arrow.
 ;[0,2].forEach((i,j)=>{
  const f=frosts[j+3],w=c['c'+i+2],over=Math.max(0,w+c.c12-Math.abs(c['c'+i+0]-c.c10))
  put(f,W/2+c['c'+i+0]-w+1,mid-c['c'+i+3]+1,over>w*2-8?0:w*2-2,c['c'+i+3]*2-2,40,over&&';clip-path:inset(0 '+(i?0:over).toFixed(1)+'px 0 '+(i?over:0).toFixed(1)+'px)')
 })
}
// Touch: a ripple of colour from the finger, and the cell gives a little.
const ptr={x:0,y:0,on:0};let ripples=[],pressed=0,px=0,py=0
const ripple=(x,y)=>{ripples.push([x,y,performance.now()]);ripples=ripples.slice(-4)}
function give(x,y){
 if(!T)return
 ripple(x,y);if(quiet)return
 for(const i of [0,1,2])if(y>-60&&Math.abs(x-T.n['c'+i+0])<T.n['c'+i+2]){vel['c'+i+3]=(vel['c'+i+3]||0)-70}
}
const local=e=>[e.clientX/view.z-view.W/2,e.clientY/view.z-(view.H-DOCK)]
addEventListener('pointermove',e=>{[ptr.x,ptr.y]=local(e);ptr.on=e.pointerType==='mouse'||e.buttons?1:0},{passive:true,capture:true})
addEventListener('pointerdown',e=>{[ptr.x,ptr.y]=local(e);ptr.on=1;if(e.target.closest?.('#player button'))give(ptr.x,ptr.y)},{passive:true,capture:true})
for(const k of ['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerType!=='mouse')ptr.on=0},{passive:true,capture:true})
document.documentElement.addEventListener('pointerleave',()=>ptr.on=0)
player.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b&&!e.detail){const r=b.getBoundingClientRect();give(...local({clientX:r.left+r.width/2,clientY:r.top+r.height/2}))}})

// An arrow with nowhere to go: the whole dock shakes its head.
let refused=0
function no(d){
 refused=stir=performance.now()
 if(!gl&&!quiet)key(d<0?'prev':'next').animate([0,-7,6,-4,3,0].map(x=>({translate:x+'px 0'})),{duration:420})
}
function sway(t){
 const s=(t-refused)/1000;if(!refused||quiet)return 0
 if(s>.9){refused=0;return 0}
 stir=t;return Math.sin(s*TAU*7.5)*(view.ph?8:10)*Math.exp(-s*6.5)
}
let last=0,melt=0,drawnAt=0,goneAt=0,stir=0
function frame(t){
 requestAnimationFrame(frame)
 const ms=t-last,dt=Math.min(50,ms)/1000;last=t;if(ms<200)pace(ms)
 const away=stageBox.dataset.at==='cover'?leaving&&!booklet.open:work.classList.contains('solo')&&!v.open&&!booklet.open
 player.classList.toggle('away',away);if(!away)goneAt=0;else goneAt||=t
 const as=[where(),player.classList.contains('small'),open,hued()].join()
 if(as!==seenAs){const place=as.split(',')[0]!==seenAs.split(',')[0];seenAs=as;relay(place&&player.dataset.hid==='1')}
 player.dataset.hid=away?'1':''
 if(!gl||!T)return
 // The movement keeps to the clock: a slow window takes bigger strides instead of showing two sets of words for longer.
 const real=Math.min(400,ms)/1000,strides=Math.max(2,Math.ceil(real/.025))
 for(let s=0;s<strides;s++)for(const i in T.n){const h=real/strides,soft=i==='tall';vel[i]=(vel[i]||0)+((T.n[i]-cur[i])*(soft?135:190)-(vel[i]||0)*(soft?18:20))*h;cur[i]+=vel[i]*h}
 blend=Math.min(1,blend+real*2.8)
 // While cells travel they are runnier: they stretch into each other, join, and then set.
 melt=quiet?0:to(melt,Math.min(1,(Math.abs(vel.c00)+Math.abs(vel.tall)*.3)/420),12,dt)
 const pl=where(),inPage=pl!=='cover',{W,H,ph}=view,mixTo=(a,b,s)=>a.map((x,i)=>to(x,b[i],s,dt))
 acc=mixTo(acc,inPage?rgb(lit[hued()]):tones[0],4);tint=to(tint,inPage?.78:.7,4,dt);own=to(own,inPage?0:1,4,dt)
 const pair=inPage?[rgb(lit[hued()]),rgb(drift[hued()])]:tones
 cc??=pair;cc=cc.map((c,i)=>mixTo(c,pair[i],4.5))
 const near=ptr.on&&(ptr.y>-70||T.corner&&ptr.y<110-H&&Math.abs(ptr.x)>W/2-150)
 pressed=to(pressed,near?1:0,near?9:2.2,dt);if(near){px=to(px,ptr.x,14,dt);py=to(py,ptr.y,14,dt)}
 if(player.classList.contains('gone')||goneAt&&t-goneAt>260)return   // nothing is drawn while it is out of sight
 // At rest it only breathes, which 30 pictures a second show just as well. The moment anything moves, every frame is drawn.
 if(blend<1||pressed>.01||open||ripples.some(r=>t-r[2]<2700)||Object.values(vel).some(x=>Math.abs(x)>.4)||pair.some((c,i)=>c.some((x,j)=>Math.abs(x-cc[i][j])>.01)))stir=t
 if(t-stir>300&&t-drawnAt<30)return
 drawnAt=t
 const shift=sway(t)
 display(t);outline(shift)
 // It breathes a little, and leans towards the pointer.
 const live=quiet?0:1,c=cur,cells=[0,1,2].map(i=>{
  const x=c['c'+i+0],w=c['c'+i+2],b=Math.sin(t/900+i*2.1)*live,lean=live*pressed*Math.exp(-(((px-x)/(w+22))**2))*(py>-90?1:0)
  return[x+Math.sin(t/1300+i*1.7)*.8*live+lean*clamp((px-x)/w,-1,1)*3,b*.7,w+b*.8+lean*2.2,c['c'+i+3]+b*.6+lean*2.2]})
 const wide=Math.max(c.c12,Math.abs(c.c00)+c.c02)+180,top=H-DOCK+c.oy-c.c13-Math.max(0,c.tall)-180,areas=[[Math.max(0,W/2-wide),Math.max(0,top),Math.min(W,wide*2),H-Math.max(0,top)]]
 if(T.corner||c.p03>2)areas.push([0,0,Math.min(W/2,290),190],[W-Math.min(W/2,290),0,Math.min(W/2,290),190])
 const res=dots()*view.z*view.quality,onDot=(x,o,w)=>Math.round((o+x-w/2)*res)/res+w/2-o,snap=(x,o)=>Math.round((o+x-36)*res)/res+36-o       // arrows sit on whole pixels, so they stay crisp
 gl.draw({lr:inkDots(),bandH:band(),at:[W/2,H-DOCK],off:[shift,c.oy],tall:Math.max(0,c.tall),blend,press:pressed,tint,own,joint:(ph?30:40)+melt*(ph?26:36),ico:[snap(c.c00+shift,W/2),snap(c.oy,H-DOCK),snap(c.c20+shift,W/2),snap(c.oy,H-DOCK)],icoA:clamp(c.ic*1.7-.7),ptr:[px,py],acc,c1:cc[0],c2:cc[1],cell:cells,pill:[0,1].map(i=>[0,1,2,3].map(j=>c['p'+i+j])),win:[onDot(0,W/2,dw),onDot(0,H-DOCK+c.oy,dh),c.ww,c.wh],winA:clamp(c.wa),dsz:[dw,dh],
  rip:[0,1,2,3].map(i=>{const r=ripples[ripples.length-1-i];return r?[r[0],r[1],(t-r[2])/1000]:[0,0,-1]})},areas)
}
return{
 text,ripple,no,
 // Take the right shape at once, with nothing to move from.
 settle(){if(T){seenAs=[where(),player.classList.contains('small'),open,hued()].join();relay(true)}},
 tones(a,b){tones=[rgb(a),rgb(b)]},
 get open(){return open},set open(x){open=x},
 async start(){
  view.fit();await Promise.race([Promise.all(['16px D'].map(f=>document.fonts.load(f))).catch(()=>{}),wait(2500)])
  if(gl)gl.tex('disp',dispC.width?dispC:lab[0])
  if(gl)arrowSigns()
  relay(true);requestAnimationFrame(frame)
  // The part of the page that can really be seen. In some in-app browsers it is shorter than the page believes, which would hide the dock.
  const seen1=()=>{const s=window.visualViewport;if(s&&!zoomed())root.style.setProperty('--seen',Math.ceil(s.height)+2+'px')}
  seen1();window.visualViewport?.addEventListener('resize',seen1)
  // Watch the page itself, not only the window: some in-app browsers settle on their height without saying so.
  let was=''
  const refit=()=>{view.fit();const now1=[view.W,view.H,view.z,devicePixelRatio].join();if(now1===was)return;was=now1;if(gl)arrowSigns();relay(true)}
  refit();new ResizeObserver(refit).observe($('#cover'));addEventListener('resize',refit)
 }}
})()
