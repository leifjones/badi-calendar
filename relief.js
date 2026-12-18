const T=THREE,$=id=>document.getElementById(id),stage=$('stage'),tau=Math.PI*2
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,3000)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
stage.prepend(renderer.domElement)
const root=new T.Group()
scene.add(root,new T.HemisphereLight(0xfffaf1,0xe9ecff,1.34))
const sun=new T.DirectionalLight(0xfff5e8,2.05)
sun.position.set(-380,460,420);scene.add(sun)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
Object.assign(sun.shadow.camera,{left:-480,right:480,top:480,bottom:-480,near:10,far:1500})
sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.32
const names='Bahá Jalál Jamál ‘Aẓamat Núr Raḥmat Kalimát Kamál Asmá’ ‘Izzat Mashíyyat ‘Ilm Qudrat Qawl Masá’il Sharaf Sulṭán Mulk ‘Alá’'.split(' ')
const years='Alif Bá Ab Dál Báb Váv Abad Jád Bahá Ḥubb Bahháj Javáb Aḥad Vahháb Vidád Badí‘ Bahí Abhá Váḥid'.split(' ')
const week='Jalál Jamál Kamál Fiḍál ‘Idál Istijlál Istiqlál'.split(' ')
const radii=[304.8,265,220,175,130,96,62],counts=[7,19,20,19,19,19]
const val=id=>+$(id).value
let yaw=0,pitch=.9,days=0,parts=[],maps=[],timer
function texture(i){
 const style=$('finish').selectedIndex,r=radii[i],size=i<3?1536:768
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d')
 ctx.fillStyle=[['#e6bf87','#f2d4a2'],['#623c2b','#795038'],['#255950','#e5e5d9']][style][i%2]
 ctx.fillRect(0,0,size,size)
 if(style!==2){
  let seed=120+i,rand=()=>((seed=seed*16807%2147483647)/2147483647)
  ctx.save();ctx.translate(size/2,size/2);ctx.rotate(.18+i*.47)
  for(let j=0;j<size*1.75;j++){
   const y=rand()*size*1.6-size*.8
   ctx.beginPath();ctx.strokeStyle=rand()>.54?'#562809':'#fff4ce'
   ctx.globalAlpha=.018+rand()*.095;ctx.lineWidth=rand()*2.4
   for(let x=-size*.8;x<size*.81;x+=10)ctx.lineTo(x,y+7*Math.sin(x*.008+y*.016)+15*Math.sin(y*.012+x*.003)+rand())
   ctx.stroke()
  }
  ctx.restore();ctx.globalAlpha=1
 }
 ctx.translate(size/2,size/2);ctx.scale(size/(2*r),size/(2*r))
 ctx.fillStyle=ctx.strokeStyle=style===1||style===2&&i%2===0?'#fff4d7':'#182f2c'
 ctx.textAlign='center';ctx.lineWidth=.6
 if(i===6){
  if(!$('hub').selectedIndex){ctx.font='12px Georgia';ctx.fillText('B.E.',0,42)}
 }else{
  const inner=radii[i+1],mid=(inner+r)/2,n=counts[i]
  for(let a=0;a<n;a++){
   const k=(a+[0,0,0,11,9,0][i])%n
   ctx.save();ctx.rotate(Math.PI/n);ctx.fillRect(-.27,-r+5,.54,r-inner-10);ctx.restore()
   const single=i===0||i>3
   if(!single){
    ctx.font='bold 12px Georgia';ctx.fillText(i===2&&k===18?'✴':i===2&&k===19?19:k+1,0,-mid-3)
   }
   const text=[week[k],names[k],k===18?'Ayyám-i-Há':k===19?'‘Alá’':names[k],years[k],k+1,k+1][i]
   ctx.font=(i===0?18:single?14:11)+'px Georgia';ctx.fillText(text,0,-mid+(single?5:11),mid*tau/n-6)
   ctx.rotate(tau/n)
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function add(g,color,z,i,spin=false,map=null,offset=0){
 const material=new T.MeshStandardMaterial({color,map,roughness:.68,side:T.DoubleSide})
 const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true
 parts.push({m,z,i,spin,offset});root.add(m);return m
}
// Revolve a radial cross section around the axle.
function band(inner,outer,h,color,z,i,edge=2,spin=false){
 const b=edge===2?0:Math.min(2,h*.44),p=[]
 const pt=(r,y)=>p.push(new T.Vector2(r,y))
 pt(outer,0);pt(outer,h-b)
 const n=edge===0?8:1
 if(b)for(let k=1;k<=n;k++){
  const a=k*Math.PI/(2*n);pt(outer-b+b*Math.cos(a),h-b+b*Math.sin(a))
 }
 pt(inner+(inner?b:0),h)
 if(inner&&b)for(let k=1;k<=n;k++){
  const a=k*Math.PI/(2*n);pt(inner+b-b*Math.sin(a),h-b+b*Math.cos(a))
 }
 pt(inner,0);pt(outer,0)
 const g=new T.LatheGeometry(p,256).rotateX(Math.PI/2).toNonIndexed()
 g.computeVertexNormals();return add(g,color,z,i,spin)
}
const cut=new T.Plane(),colors=[0xb88345,0x437d79,0xe0af61,0x52718c,0xba6447,0x78a995]
let section=false,year=183,drums=[],yearTimer,rolling=null,speeds=[],trains=[]
const sleeve=i=>18-i*2.5
const gearZ=i=>-38-20*i
function configure(){
 trains=[[28,76,52,52],[20,100,...($('alternate').checked?[25,95]:[24,96])],...[1,2,3].map(()=>[20,100,25,95])]
 speeds=[1/7]
 for(const [a,b,c,d] of trains)speeds.push(speeds.at(-1)*a/b*c/d)
 speeds.push(0)
 const pair=$('pair').selectedIndex-1
 $('ratios').textContent=trains.map(([a,b,c,d],k)=>pair===k?a+' → '+b+' and '+c+' → '+d+' teeth · '+(b*d/(a*c)).toFixed(3)+' to 1 reduction':'').join('')||'One weekday step drives all six rings. Select a stage to view its two meshes from behind.'
}
function part(m,rate,stage,phase=0){
 const obj=parts.at(-1);Object.assign(obj,{rate,stage,phase})
 return m
}
function cog(n,x,z,hole,rate,color,k,phase=0){
 const r=1.2*n,points=[]
 for(let i=0;i<n;i++)for(const [a,b] of [[-.5,-1.25],[-.34,-1.25],[-.14,1],[.14,1],[.34,-1.25]]){
  const t=tau*(i+a)/n,q=r+2.4*b
  points.push(new T.Vector2(q*Math.cos(t),q*Math.sin(t)))
 }
 const shape=new T.Shape(points)
 function opening(x,y,r){const p=new T.Path();p.absarc(x,y,r,0,tau,true);shape.holes.push(p)}
 opening(0,0,hole)
 if(r>48)for(let j=0;j<6;j++)opening(.64*r*Math.cos(j*tau/6),.64*r*Math.sin(j*tau/6),.19*r)
 const g=new T.ExtrudeGeometry(shape,{depth:6,bevelEnabled:false,curveSegments:18})
 const m=part(add(g,color,z-3,z/20-1),rate,k,phase)
 m.position.x=x
}
function transmission(){
 configure()
 for(let i=0;i<6;i++){
  const z=gearZ(Math.min(i,4))-(i===5?13:3),r=sleeve(i)
  part(band(r-2,r,5*i+3-z,colors[i],z,-1),speeds[i],-1)
  for(const end of [5*i-1.8,z+6])part(band(r,r+.45,1.6,0xabbac0,end,-1),speeds[i],-1)
 }
 for(const [k,[a,b,c,d]] of trains.entries()){
  const x=1.2*(a+b),z=gearZ(k),speed=-speeds[k]*a/b
  cog(a,0,z,sleeve(k),speeds[k],colors[k],k)
  cog(b,x,z,5,speed,0xe0ae64,k,Math.PI/b)
  cog(c,x,z-10,5,speed,0x28635c,k,c%2?Math.PI/c:0)
  cog(d,0,z-10,sleeve(k+1),speeds[k+1],colors[k+1],k,Math.PI/d)
  part(band(0,5,18,0x81959b,z-14,z/20-1),speed,k).position.x=x
 }
}
function counter(){
 drums=[]
 if($('hub').selectedIndex!==0)return
 const z=34+5*val('step')+val('thick')
 const body=new T.Shape()
 body.moveTo(-34,-24);body.lineTo(34,-24);body.lineTo(34,24);body.lineTo(-34,24);body.closePath()
 const slot=new T.Path()
 slot.moveTo(-28,-6);slot.lineTo(-28,6);slot.lineTo(28,6);slot.lineTo(28,-6);slot.closePath()
 body.holes.push(slot)
 add(new T.ExtrudeGeometry(body,{depth:2,bevelEnabled:false}),0xa9793d,z+41.2,5.55)
 for(const sign of [-1,1]){
  add(new T.BoxGeometry(5,48,41.2),0x86552f,z+20.6,5.55).position.x=sign*31.5
  add(new T.BoxGeometry(58,3,41.2),0x86552f,z+20.6,5.55).position.y=sign*22.5
 }
 for(let i=0;i<4;i++){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=1280
  const c=canvas.getContext('2d')
  c.fillStyle='#122d2a';c.fillRect(0,0,128,1280)
  c.fillStyle='#fff4d9';c.font='bold 109px monospace';c.textAlign='center'
  for(let a=0;a<10;a++){c.save();c.translate(64,a*128+64);c.scale(1,-1);c.fillText(a,0,38);c.restore()}
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const g=new T.CylinderGeometry(20,20,13,80,1,true).rotateZ(Math.PI/2)
  const uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,1-uv.getY(j),1-uv.getX(j))
  const m=add(g,0xffffff,z+21,5.55,false,map)
  m.position.x=(i-1.5)*14
  m.material.side=T.FrontSide
  drums.push(m)
 }
}
function animateYear(start){
 if(yearTimer)return
 year=start
 const end=(year+1)%10000,t0=performance.now()
 function frame(t){
  const f=Math.min(1,Math.max(0,(t-t0)/1150))
  rolling={end,f}
  if(f===1){year=end;rolling=null;yearTimer=null}
  else yearTimer=requestAnimationFrame(frame)
  render()
 }
 yearTimer=requestAnimationFrame(frame)
}
function drawCounter(){
 drums.forEach((m,i)=>{
  const digit=y=>Math.floor(y/10**(3-i))%10
  const s=rolling&&digit(year)!==digit(rolling.end)?Math.max(0,Math.min(1,(rolling.f-(3-i)*.12)/.64)):0
  m.rotation.x=(digit(year)+.5+s*s*(3-2*s))*tau/10
 })
 $('yearNote').textContent=drums.length?'Counter demo · '+year+' B.E. · Independent of the day drive.':'The center is optional. Choose Year odometer to try the carry.'
 $('advance').disabled=$('carry').disabled=!drums.length
}

function build(repaint=false){
 for(const m of drums)m.material.map.dispose()
 for(const {m} of parts){m.geometry.dispose();m.material.dispose()}
 root.clear();parts=[]
 if(!maps.length||repaint){maps.forEach(x=>x.dispose());maps=Array.from({length:7},(_,i)=>texture(i))}
 const step=val('step'),thick=val('thick'),gap=val('gap'),edge=$('edge').selectedIndex
 const style=$('finish').selectedIndex
 const side=[0xb58451,0x58311e,0x326961][style]
 band(19,302,4,0x223d36,-6,-1)
 transmission()
 for(let i=0;i<=6;i++){
  if(i===6&&$('hub').selectedIndex===2)continue
  const j=Math.min(5,i),base=5*j,top=34+j*step
  const r=radii[i]-(i?gap/2:0),inner=i===6?0:radii[i+1]+gap/2
  const color=style===2&&i%2?0xc0c1b6:side
  if(i<6){
   band(sleeve(i),r-3,3,style===2?0x566e67:0x90643d,base,i)
   band(inner+6,r-7,top-base-3,color,base+3,i+.27)
   if($('pads').checked)for(let k=0;k<3;k++){
    const pad=add(new T.CylinderGeometry(5,5,2,32).rotateX(Math.PI/2),0xf6dfac,base-1,i-.16)
    pad.position.x=(r-11)*Math.cos(k*tau/3);pad.position.y=(r-11)*Math.sin(k*tau/3)
   }
  }else band(0,12,top-28,0xae8850,28,5.3)
  band(inner,r,thick,color,top,j+.55,edge)
  const b=edge===2?0:Math.min(2,thick*.44)
  const geo=new T.RingGeometry(inner?inner+b:0,r-b,256),uv=geo.attributes.uv,pos=geo.attributes.position
  for(let a=0;a<pos.count;a++)uv.setXY(a,.5+pos.getX(a)/(2*radii[i]),.5+pos.getY(a)/(2*radii[i]))
  const face=add(geo,0xffffff,top+thick+.035,j+.55,true,maps[i],i)
  face.castShadow=false
 }
 counter()
 $('rise').textContent=step*5+' mm';$('depth').textContent=(Math.round((166+thick+5*step+(drums.length?43.2:0))*10)/10)+' mm'
 document.querySelectorAll('[data-step]').forEach(b=>b.classList.toggle('on',+b.dataset.step===step))
 render()
}
const poses=[[0,0],[.17,-.88],[0,-1.37],[0,-Math.PI/2],[Math.PI,0],[0,-1.43]]
function render(){
 const w=stage.clientWidth,h=stage.clientHeight,exp=val('explode')/100
 const u=(720+exp*300)/Math.min(w,h)/val('zoom')
 Object.assign(camera,{left:-w*u/2,right:w*u/2,top:h*u/2,bottom:-h*u/2})
 camera.position.z=1500;camera.updateProjectionMatrix()
 root.rotation.set(pitch,yaw,0,'XYZ')
 const pair=$('pair').selectedIndex-1
 cut.normal.set(0,1,0).applyQuaternion(root.quaternion)
 renderer.clippingPlanes=section?[cut]:[]
 for(const {m,z,i,spin,offset,stage,rate,phase=0} of parts){
  m.visible=pair<0||stage===pair
  m.position.z=z+(pair<0?18:43+pair*20)+(i+.8)*exp*54
  if(spin||rate!==undefined)m.rotation.z=days*tau*(rate??speeds[offset])+phase
 }
 drawCounter()
 $('motion').value=days
 $('progress').textContent=days.toFixed(2)
 $('travel').textContent='Month travel · '+(days*speeds[2]*360).toFixed(3)+'° of '+(19*speeds[2]*360).toFixed(3)+'° per 19 days'
  for(const id of ['step','thick','gap','zoom','explode'])$(id+'Val').textContent=val(id)+(id==='zoom'?'×':id==='explode'?'%':' mm')
 document.querySelectorAll('[data-view]').forEach(b=>{const p=poses[b.dataset.view];b.classList.toggle('on',p[0]===yaw&&p[1]===pitch)})
 renderer.render(scene,camera)
}
function size(){renderer.setSize(stage.clientWidth,stage.clientHeight);render()}
function pose(i){
 section=+i===5
 if(+i>=4&&val('zoom')>1.5)$('zoom').value=1
 if(+i<4&&$('pair').selectedIndex){$('pair').selectedIndex=0;configure()}
 ;[yaw,pitch]=poses[i];render()
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>pose(b.dataset.view))
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{$('step').value=b.dataset.step;build()})
for(const id of ['step','gap','thick','edge','pads'])$(id).oninput=()=>build()
$('finish').onchange=()=>build(true)
$('zoom').oninput=$('explode').oninput=render
$('pair').onchange=()=>{configure();$('zoom').value=1.3;pose(4)}
$('section').onclick=()=>{$('pair').selectedIndex=0;configure();$('zoom').value=1;pose(5)}
$('rear').onclick=()=>{$('zoom').value=1.25;pose(4)}
$('alternate').onchange=()=>build()
$('hub').onchange=()=>{build(true);$('inspect').click()}
$('inspect').onclick=()=>{$('zoom').value=4;$('explode').value=0;pose(0)}
$('advance').onclick=()=>animateYear(year)
$('carry').onclick=()=>{$('inspect').click();animateYear(199)}
function stop(){cancelAnimationFrame(timer);timer=null;$('play').textContent='Run 19 days'}
$('motion').oninput=()=>{stop();days=val('motion');render()}
$('play').onclick=()=>{
 if(timer)return stop()
 if(days>=19)days=0
 $('play').textContent='Pause'
 const start=performance.now(),from=days
 function tick(t){days=Math.min(19,from+(t-start)/480);render();if(days<19)timer=requestAnimationFrame(tick);else stop()}
 timer=requestAnimationFrame(tick)
}
$('turn').onclick=()=>{
 if(timer)return
 if(days>=19)days=0
 const start=performance.now(),from=days
 function tick(t){const f=Math.min(1,Math.max(0,(t-start)/480));days=from+Math.min(1,19-from)*f*f*(3-2*f);render();timer=f<1?requestAnimationFrame(tick):null}
 timer=requestAnimationFrame(tick)
}
$('reset').onclick=()=>{
 stop();days=0;cancelAnimationFrame(yearTimer);yearTimer=rolling=null;year=183;$('hub').selectedIndex=$('pair').selectedIndex=0
 document.querySelectorAll('input').forEach(el=>{el.value=el.defaultValue;el.checked=false})
 $('finish').selectedIndex=$('edge').selectedIndex=0;build(true);pose(1)
}
const canvas=renderer.domElement,pointers=new Map()
const distance=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{pointers.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId);if(!old)return
 const d=pointers.size>1?distance():0;pointers.set(e.pointerId,e)
 if(d){$('zoom').value=$('zoom').value*distance()/d;render()}
 else orbit(yaw+(e.clientX-old.clientX)*.009,pitch+(e.clientY-old.clientY)*.009)
}
canvas.onwheel=e=>{e.preventDefault();$('zoom').value*=Math.exp(-e.deltaY*.001);render()}
function orbit(y,p){yaw=y;pitch=p;render()}
build();size();pose(1);new ResizeObserver(size).observe(stage)
