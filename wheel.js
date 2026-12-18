const $=s=>document.querySelector(s),svg=$('svg'),date=$('#date')
const names='Bahá Jalál Jamál ‘Aẓamat Núr Raḥmat Kalimát Kamál Asmá’ ‘Izzat Mashíyyat ‘Ilm Qudrat Qawl Masá’il Sharaf Sulṭán Mulk ‘Alá’ Ayyám-i-Há'.split(' ')
const meanings='Splendour Glory Beauty Grandeur Light Mercy Words Perfection Names Might Will Knowledge Power Speech Questions Honour Sovereignty Dominion Loftiness'.split(' ')
const weekdays='Jamál Kamál Fiḍál ‘Idál Istijlál Istiqlál Jalál'.split(' ')
const iso=t=>new Date(t*dayMs).toISOString().slice(0,10)
date.min=iso(min);date.max=iso(max)
const yearNames='Alif Bá Ab Dál Báb Váv Abad Jád Bahá Ḥubb Bahháj Javáb Aḥad Vahháb Vidád Badí‘ Bahí Abhá Váḥid'.split(' ')
function phase(day){
 const {i,m,d}=read(day)
 return i*20+sectors.indexOf(m)+(d+.5)/(m===19?lengths[i]:19)-.5
}
let t,bottom=false,rings=[]
function draw(value=t){
 const old=t
 t=Math.min(max,Math.max(min,value));date.value=iso(t)
 const {i,y,m,d,w,r,v,k}=read(t),ha=m===19
 $('#civil').textContent=new Date(t*dayMs).toLocaleDateString('en-US',{dateStyle:'full',timeZone:'UTC'})
 $('#headline').textContent=(d+1)+' '+names[m]+' · '+y+' B.E.'
 const labels=['Weekday','Day','Month','Year in Váḥid','Váḥid','Kull-i-Shay’']
 const named=n=>(n+1)+' · '+names[n]+' (‘'+meanings[n]+'’)'
 const data=[weekdays[w],ha?(d+1)+' of '+lengths[i]:named(d),ha?names[m]:named(m),(r+1)+" · "+yearNames[r],v+1,k+1]
 $('dl').innerHTML=labels.map((l,j)=>'<div class="row"><dt>'+l+'</dt><dd>'+data[j]+'</dd></div>').join('')
 $('#topBtn').classList.toggle('active',!bottom);$('#bottomBtn').classList.toggle('active',bottom)
 let order=[0,1,2,3,4,5];if(!$('#week').checked)order.shift()
 if($('#reverse').checked)order.reverse()
 const h=252/order.length,sign=bottom?1:-1
 let out='<circle r="346" fill="#16453f" stroke="#bf924e" stroke-width="4"/>'
 rings=[]
 order.forEach((id,j)=>{
 const rad=337-(j+.5)*h,count=id===0?7:id===2?sectors.length:19
 rings.push({id,rad,count,h})
 const dark=j%2===0
 out+='<circle r="'+rad+'" fill="none" stroke="'+(dark?'#23514a':'#ecdbb7')+'" stroke-width="'+(h-1)+'"/>'
 if(id===2)out+='<g id="months">'
 const parked=ha&&id===1
 const current=[w,parked?0:d,sectors.indexOf(m),r,v,k][id]
 for(let a=0;a<count;a++){
 const n=(current+a)%count,angle=(a+(parked ? 0.5:id===2?current+i*20-phase(t):0))*360/count
 const str=id===0?weekdays[n]:id===2?names[sectors[n]]:id===1?names[n]:id===3?yearNames[n]:String(n+1)
 const number=id===1||id===3?n+1:id===2&&sectors[n]!==19?sectors[n]+1:null
 const width=rad*2*Math.PI/count-9,size=Math.min(number?16:id===0?23:19,width/(str.length*.63))
 out+='<g transform="rotate('+angle+')"><path transform="rotate('+180/count+')" d="M0 '+(rad-h/2)*sign+'v'+h*sign+'" stroke="#bc995d" opacity=".65"/>'
 const ink=dark?'#fff6e0':'#203e36'
 if(number)out+='<text y="'+(sign*rad-3)+'" font-size="15" font-weight="bold" fill="'+ink+'">'+number+'</text>'
 out+='<text y="'+(sign*rad+(number?7:0)+size*.33)+'" font-size="'+size+'" fill="'+ink+'">'+str+'</text></g>'
 }
 if(id===2){
  const edge=sign*(rad+h/2)
  out+='</g><path d="M-6 '+edge+'h12l-6 '+(-sign*7)+'Z" fill="'+(dark?'#fff6e0':'#203e36')+'"/>'
 }
 })
 // Fixed open frame. Leave a gap for moving month labels and the parked day ring.
 const theta=Math.PI/19
 const p=(radius,side)=>[side*radius*Math.sin(theta),sign*radius*Math.cos(theta)].join(' ')
 let frame='M'+p(82,-1)+'Q0 '+sign*82/Math.cos(theta)+' '+p(82,1)
 frame+='M'+p(341,-1)+'Q0 '+sign*341/Math.cos(theta)+' '+p(341,1)
 for(const side of [-1,1]){
  for(const ring of rings){
   const {id,rad}=ring
   const gap=id===2||(ha&&id===1)
   const start=rad-h/2,end=rad+h/2
   const lo=start<86?82:start,hi=end>336?341:end
   frame+='M'+p(lo,side)+'L'+p(gap?start+5:hi,side)
   if(gap)frame+='M'+p(end-5,side)+'L'+p(hi,side)
  }
 }
 out+='<g id="reading-frame" fill="none" stroke-linecap="round" pointer-events="none">'+
  '<path d="'+frame+'" stroke="#102f2c" stroke-width="5"/>'+
  '<path d="'+frame+'" stroke="#fffaf0" stroke-width="2.5"/></g>'
 svg.innerHTML=out+'<circle r="78" fill="none" stroke="#d7b675"/><g fill="#ffedc8">'+(ha?'<text y="-15" font-size="29">'+y+' B.E.</text><text y="13" font-size="18">Ayyám-i-Há</text><text y="39" font-size="20">Day '+(d+1)+' of '+lengths[i]+'</text>':'<text y="-34" font-size="23">✴</text><text y="16" font-size="48">'+y+'</text><text y="47" font-size="18">B.E.</text>')+'</g>'
 if(Math.abs(t-old)===1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const delta=(phase(t)-phase(old))*18
  $('#months').animate([{transform:'rotate('+delta+'deg)'},{transform:'rotate(0deg)'}],{duration:420,easing:'linear'})
 }
}
function now(){const x=new Date();draw(Date.UTC(x.getFullYear(),x.getMonth(),x.getDate())/dayMs)}
$('#today').onclick=now;$('#prev').onclick=()=>draw(t-1);$('#next').onclick=()=>draw(t+1)
date.onchange=()=>Number.isFinite(date.valueAsNumber)?draw(date.valueAsNumber/dayMs):draw()
$('#topBtn').onclick=()=>{bottom=false;draw()};$('#bottomBtn').onclick=()=>{bottom=true;draw()}
for(const s of ['#week','#reverse'])$(s).onchange=()=>draw()
onkeydown=e=>{if(e.target!==date&&['ArrowLeft','ArrowRight'].includes(e.key))draw(t+(e.key==='ArrowLeft'?-1:1))}
let drag
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())}
svg.onpointerdown=e=>{
 stopPlay()
 const {x,y}=point(e),ring=rings.find(q=>Math.abs(q.rad-Math.hypot(x,y))<q.h/2)
 if(!ring||ring.id>3)return
 svg.setPointerCapture(e.pointerId);drag={ring,angle:Math.atan2(y,x),sum:0,start:t}
}
svg.onpointermove=e=>{
 if(!drag)return
 const {x,y}=point(e),a=Math.atan2(y,x),diff=a-drag.angle
 drag.angle=a;drag.sum-=Math.atan2(Math.sin(diff),Math.cos(diff))
 draw(shift(drag.start,drag.ring.id,Math.round(drag.sum*drag.ring.count/(2*Math.PI))))
}
svg.onlostpointercapture=()=>drag=null
const play=document.createElement('button')
play.style.cssText='width:100%;margin-top:10px'
$('dl').before(play)
let timer
function stopPlay(){
 clearInterval(timer)
 timer=null
 play.textContent='▶ Play days'
}
stopPlay()
play.onclick=()=>{
 if(timer||t===max)return stopPlay()
 play.textContent='Ⅱ Pause'
 timer=setInterval(()=>{draw(t+1);if(t===max)stopPlay()},450)
}
document.addEventListener('pointerdown',e=>{if(e.target!==play)stopPlay()})
document.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))stopPlay()})
now()
