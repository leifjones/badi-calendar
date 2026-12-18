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
  ctx.font='24px Georgia';ctx.fillText('✴',0,-21);ctx.font='bold 34px Georgia';ctx.fillText('183',0,12);ctx.font='13px Georgia';ctx.fillText('B.E.',0,32)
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
 g.computeVertexNormals();add(g,color,z,i,spin)
}
function build(repaint=false){
 for(const {m} of parts){m.geometry.dispose();m.material.dispose()}
 root.clear();parts=[]
 if(!maps.length||repaint){maps.forEach(x=>x.dispose());maps=Array.from({length:7},(_,i)=>texture(i))}
 const step=val('step'),thick=val('thick'),gap=val('gap'),edge=$('edge').selectedIndex
 const style=$('finish').selectedIndex
 const side=[0xb58451,0x58311e,0x326961][style]
 band(7,302,4,0x223d36,-6,-1)
 band(0,6,35,0xb3834d,-6,-1)
 for(let i=0;i<=6;i++){
  const j=Math.min(5,i),base=5*j,top=34+j*step
  const r=radii[i]-(i?gap/2:0),inner=i===6?0:radii[i+1]+gap/2
  const color=style===2&&i%2?0xc0c1b6:side
  if(i<6){
   band(7,r-3,3,style===2?0x566e67:0x90643d,base,i)
   band(inner+6,r-7,top-base-3,color,base+3,i+.27)
   if($('pads').checked)for(let k=0;k<3;k++){
    const pad=add(new T.CylinderGeometry(5,5,2,32).rotateX(Math.PI/2),0xf6dfac,base-1,i-.16)
    pad.position.x=(r-11)*Math.cos(k*tau/3);pad.position.y=(r-11)*Math.sin(k*tau/3)
   }
  }else band(0,12,top-29,0xae8850,29,5.3)
  band(inner,r,thick,color,top,j+.55,edge)
  const b=edge===2?0:Math.min(2,thick*.44)
  const geo=new T.RingGeometry(inner?inner+b:0,r-b,256),uv=geo.attributes.uv,pos=geo.attributes.position
  for(let a=0;a<pos.count;a++)uv.setXY(a,.5+pos.getX(a)/(2*radii[i]),.5+pos.getY(a)/(2*radii[i]))
  const face=add(geo,0xffffff,top+thick+.035,j+.55,true,maps[i],i)
  face.castShadow=false
 }
 $('rise').textContent=step*5+' mm';$('depth').textContent=(40+thick+5*step)+' mm'
 document.querySelectorAll('[data-step]').forEach(b=>b.classList.toggle('on',+b.dataset.step===step))
 render()
}
const poses=[[0,0],[.17,-.88],[0,-1.37],[0,-Math.PI/2]]
function render(){
 const w=stage.clientWidth,h=stage.clientHeight,exp=val('explode')/100
 const u=(720+exp*160)/Math.min(w,h)/val('zoom')
 Object.assign(camera,{left:-w*u/2,right:w*u/2,top:h*u/2,bottom:-h*u/2})
 camera.position.z=1500;camera.updateProjectionMatrix()
 root.rotation.set(pitch,yaw,0,'XYZ')
 for(const {m,z,i,spin,offset} of parts){
  m.position.z=z-20-val('step')*2.5+(i-2.3)*exp*72
  if(spin)m.rotation.z=days*tau/[7,19,380,7220,137180,2606420,Infinity][offset]
 }
 for(const id of ['step','thick','gap','zoom','explode'])$(id+'Val').textContent=val(id)+(id==='zoom'?'×':id==='explode'?'%':' mm')
 document.querySelectorAll('[data-view]').forEach(b=>{const p=poses[b.dataset.view];b.classList.toggle('on',p[0]===yaw&&p[1]===pitch)})
 renderer.render(scene,camera)
}
function size(){renderer.setSize(stage.clientWidth,stage.clientHeight);render()}
function pose(i){[yaw,pitch]=poses[i];render()}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>pose(b.dataset.view))
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{$('step').value=b.dataset.step;build()})
for(const id of ['step','gap','thick','edge','pads'])$(id).oninput=()=>build()
$('finish').onchange=()=>build(true)
$('zoom').oninput=$('explode').oninput=render
$('turn').onclick=()=>{
 if(timer)return
 if(days>=19)days=0
 const start=performance.now(),from=days
 function tick(t){const f=Math.min(1,Math.max(0,(t-start)/480));days=from+f*f*(3-2*f);render();timer=f<1?requestAnimationFrame(tick):null}
 timer=requestAnimationFrame(tick)
}
$('reset').onclick=()=>{
 cancelAnimationFrame(timer);timer=null;days=0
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
