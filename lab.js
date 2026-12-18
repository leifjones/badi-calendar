const $=id=>document.getElementById(id),T=THREE,tau=2*Math.PI,view=$('view')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,2000)
const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
view.prepend(renderer.domElement)
scene.add(new T.HemisphereLight(0xfff7e8,0xc3d6ef,1.75))
for(const z of [300,-300]){
 const lamp=new T.DirectionalLight(0xfff2d9,1.85)
 lamp.position.set(-160,200,z);scene.add(lamp)
}
const root=new T.Group();scene.add(root)
const brass=0xc6893d,steel=0x8c9998,teal=0x1d6058,maple=0xdfb375,walnut=0x98592e
const names='Bahá Jalál Jamál ‘Aẓamat Núr Raḥmat Kalimát Kamál Asmá’ ‘Izzat Mashíyyat ‘Ilm Qudrat Qawl Masá’il Sharaf Sulṭán Mulk ‘Alá’'.split(' ')
let mode=1,yaw=.56,pitch=-.42,days=0,running=false,objects=[],layers=[],hidden=new Set()
function mesh(label,shape,color,x,y,z,layer,rate=0,phase=0){
 const material=new T.MeshStandardMaterial({color,roughness:.52,metalness:color===brass||color===steel?.35:.06,side:T.DoubleSide})
 const m=new T.Mesh(shape,material)
 m.position.set(x,y,z);root.add(m)
 objects.push({m,label,z,layer,rate,phase})
 if(!layers.includes(label))layers.push(label)
 return m
}
function circle(r,n=128){
 const p=new T.Path();p.absarc(0,0,r,0,tau,true);return p
}
function solid(s,h){
 const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:80})
 g.translate(0,0,-h/2);return g
}
function disk(label,outer,inner,h,color,z,l,rate=0,x=0,y=0){
 const s=new T.Shape();s.absarc(0,0,outer,0,tau,false)
 if(inner)s.holes.push(circle(inner))
 return mesh(label,solid(s,h),color,x,y,z,l,rate)
}
function gear(label,n,mod,x,z,l,rate,color,phase=0,rim=0,bore=3){
 const r=n*mod/2,points=[]
 // Simplified trapezoid profile at the pitch circle.
 for(let i=0;i<n;i++)for(const [a,b] of [[-.5,-1.25],[-.34,-1.25],[-.14,1],[.14,1],[.34,-1.25]]){
  const t=(i+a)*tau/n,q=r+b*mod
  points.push(new T.Vector2(q*Math.cos(t),q*Math.sin(t)))
 }
 const s=new T.Shape(rim?undefined:points)
 if(rim){s.absarc(0,0,rim,0,tau,false);s.holes.push(new T.Path(points.reverse()))}
 else{
  s.holes.push(circle(bore))
  if(r>18)for(let i=0;i<6;i++){
   const a=tau*i/6,p=new T.Path()
   p.absarc(.65*r*Math.cos(a),.65*r*Math.sin(a),r*.16,0,tau,true);s.holes.push(p)
  }
 }
 return mesh(label,solid(s,5),color,x,0,z,l,rate,phase)
}
function face(month,z,layer,inner,outer){
 const label=month?'Month face':'Day face',n=month?20:19,rate=month?.05:1
 disk(label,outer,inner,5,month?teal:maple,z,layer,rate)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=2048
 const c=canvas.getContext('2d');c.translate(1024,1024);c.scale(1024/outer,1024/outer)
 const ink=month?'#fff1cb':'#352419',mid=(inner+outer)/2
 c.fillStyle=c.strokeStyle=ink;c.textAlign='center';c.lineWidth=.4
 for(const r of [inner+1,outer-1]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 for(let i=0;i<n;i++){
  c.save();c.rotate((i+.5)*tau/n);c.fillRect(-.16,-outer+2,.32,outer-inner-4);c.restore()
  const ha=month&&i===18,index=month&&i===19?18:i
  c.font='bold 6px Georgia';c.fillText(ha?'✴':index+1,0,-mid-1)
  c.font='5px Georgia';c.fillText(ha?'Ayyám-i-Há':names[index],0,-mid+5,mid*tau/n-3)
  c.rotate(tau/n)
 }
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace
 const text=mesh(label,new T.PlaneGeometry(outer*2,outer*2),0xffffff,0,0,z+2.56,layer,rate)
 text.material.map=texture;text.material.alphaTest=.3;text.material.side=T.FrontSide;text.material.emissiveMap=texture;text.material.emissive.setHex(0x333333)
}
function build(){
 for(const {m} of objects){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}
 root.clear();objects=[];layers=[]
 const b=mode===1
 face(false,mode===0?12:22,3,96,120)
 face(true,22,4,61,95)
 if(b){
  // Both internal meshes have 5:1 ring-to-pinion tooth counts.
  gear('Day rim',200,1,0,11,2,1,walnut,0,116)
  disk('Day rim',116,103,6,maple,16.5,2,1)
  gear('Month rim',140,1,0,17,3,.05,brass,0,90)
  gear('Day pinion',40,1,80,11,2,5,brass)
  gear('Month pinion',28,1,-56,17,3,.25,teal)
  const mod=136/110,x=80-60*mod
  gear('Input · 20',20,mod,80,-17,-3,5,teal)
  gear('Compound · 100',100,mod,x,-17,-3,-1,brass,Math.PI/100)
  gear('Compound · 20',20,mod,x,-9,-2,-1,teal)
  gear('Output · 80',80,mod,-56,-9,-2,.25,walnut,Math.PI/80)
  for(const [pos,low,high] of [[80,-20,14],[-56,-12,20],[x,-20,1]])disk('Shafts',2.95,0,high-low,steel,(high+low)/2,0,0,pos)
  for(let i=0;i<3;i++){
   const a=(i+.25)*tau/3
   for(const r of [125,56]){
    const x=r*Math.cos(a),y=r*Math.sin(a)
    disk('Rollers',4.95,1.6,6,steel,22,4,0,x,y)
    disk('Rollers',1.55,0,28,brass,12,1,0,x,y)
   }
  }
 }else{
  disk('Day carrier',119,7.2,4,walnut,7.5,2,1)
  if(mode===2)disk('Day spacer',115,101,10,maple,14.5,2.5,1)
  disk('Month carrier',94,3.2,4,walnut,17.5,3,.05)
  disk('Outer sleeve',7,4.6,17.5,brass,-3.25,1,1)
  disk('Inner shaft',4,0,41,steel,-1,0,.05)
  disk('Countershaft',2.9,0,23,steel,-10,-1,0,60)
  gear('Input · 20',20,1,0,-12,-2,1,teal,0,0,6)
  gear('Compound · 100',100,1,60,-12,-2,-.2,brass,Math.PI/100)
  gear('Compound · 24',24,1,60,-19,-3,-.2,teal)
  gear('Output · 96',96,1,0,-19,-3,.05,walnut,Math.PI/96,0,4)
 }
 disk('Backplate',mode===1?128:115,mode===1?0:8,4,0x32544f,1,0)
 $('parts').replaceChildren()
 for(const l of layers){
  const label=document.createElement('label'),box=document.createElement('input')
  box.type='checkbox';box.checked=hidden.has(l)
  box.onchange=()=>{if(box.checked)hidden.add(l);else hidden.delete(l);render()}
  label.append(box,' '+l);$('parts').append(label)
 }
 $('desc').textContent=['Two discs share a central axis. The month sits one step above the day.','Two open rings sit flush. Each rides on three rollers and drives through an internal gear.','A spacer lifts the day rim to meet the month face. The discs still share a central axis.'][mode]
 $('ratio').textContent=b?'200 → 40 speeds up the input 5×. The rear train (20 → 100, then 20 → 80) slows it 20×. The last pair (28 → 140) slows it 5×.':'20 → 100 slows the input 5×. The smaller gear on that shaft drives 24 → 96 for another 4× reduction.'
 $('notes').textContent=b?'From the rear, follow the two pinion shafts. At the edge, see how the day rim passes behind the month rim. Axial retention still needs design.':'Try Edge, then separate the layers. The day turns a hollow sleeve around the month shaft. Compare A and C at the same angle.'
 document.querySelectorAll('[data-m]').forEach(el=>el.classList.toggle('active',+el.dataset.m===mode))
 render()
}
function render(){
 const w=view.clientWidth,h=view.clientHeight,gap=+$('spread').value/100
 const unit=(315+gap*70)/Math.min(w,h)/+$('zoom').value
 Object.assign(camera,{left:-w*unit/2,right:w*unit/2,top:h*unit/2,bottom:-h*unit/2})
 camera.position.z=700;camera.updateProjectionMatrix()
 root.rotation.set(pitch,yaw,0,'XYZ')
 for(const {m,label,z,layer,rate,phase} of objects){
  m.position.z=z+(layer-.5)*gap*29
  m.rotation.z=days*tau/19*rate+phase
  const ghost=hidden.has(label)
  m.material.transparent=ghost;m.material.opacity=ghost?.14:1;m.material.depthWrite=!ghost
 }
 $('angle').textContent=(days*360/19).toFixed(1)+'° → '+(days*18/19).toFixed(2)+'°'
 $('pct').textContent=$('spread').value+'%'
 $('scale').textContent=(+$('zoom').value).toFixed(2)+'×'
 $('drive').value=days
 renderer.render(scene,camera)
}
function size(){renderer.setSize(view.clientWidth,view.clientHeight);render()}
function orbit(y,p){
 yaw=y;pitch=p
 document.querySelectorAll('[data-v]').forEach(b=>b.classList.toggle('active',poses[b.dataset.v][0]===y&&poses[b.dataset.v][1]===p))
 render()
}
const poses=[[0,0],[.56,-.42],[Math.PI/2,0],[Math.PI,0]]
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>orbit(...poses[b.dataset.v]))
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{mode=+b.dataset.m;build()})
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
$('zoom').oninput=$('spread').oninput=render
let frame,last
function stop(){running=false;cancelAnimationFrame(frame);$('play').textContent='▶ Run'}
function tick(time){
 if(!running)return
 days=Math.min(19,days+Math.min(100,time-last)/500);last=time;render()
 if(days>=19)stop();else frame=requestAnimationFrame(tick)
}
$('play').onclick=()=>{
 if(running)return stop()
 if(days===19)days=0
 running=true;last=performance.now();$('play').textContent='Ⅱ Pause';frame=requestAnimationFrame(tick)
}
function turn(n){stop();days=Math.max(0,Math.min(19,n));render()}
$('drive').oninput=()=>turn(+$('drive').value)
$('step').onclick=()=>turn(Math.floor(days)+1)
$('back').onclick=()=>turn(Math.ceil(days)-1)
$('reset').onclick=()=>{stop();days=0;hidden.clear();$('spread').value=0;$('zoom').value=1;build();orbit(...poses[1])}
build();size();orbit(...poses[1]);new ResizeObserver(size).observe(view)
