const $=id=>document.getElementById(id),dial=$('dial'),tau=2*Math.PI
const boundaries=[304.8,265,220,175,130,96,62]
const names='Bahá Jalál Jamál ‘Aẓamat Núr Raḥmat Kalimát Kamál Asmá’ ‘Izzat Mashíyyat ‘Ilm Qudrat Qawl Masá’il Sharaf Sulṭán Mulk ‘Alá’'.split(' ')
const labels=['Jalál Jamál Kamál Fiḍál ‘Idál Istijlál Istiqlál'.split(' '),names,[...names.slice(0,18),'Ayyám-i-Há','‘Alá’'],'Alif Bá Ab Dál Báb Váv Abad Jád Bahá Ḥubb Bahháj Javáb Aḥad Vahháb Vidád Badí‘ Bahí Abhá Váḥid'.split(' ')]
const counts=[7,19,20,19,19,19],periods=[7,19,380,7220,137180,2606420]
let layout=1,slot=5,days=0,drag,anim
const center=()=> (boundaries[slot]+boundaries[slot+1])/2
// Ring IDs in outside-to-inside order
const order=()=>[[0,1,2,3,4,5],[5,4,3,2,1,0],[1,2,3,4,5,0]][layout]
function metrics(){
 const r=center(),s=r*tau/7,t=+$('load').value,f=t*1000/r
 $('radius').textContent=r+' mm'
 $('travel').textContent=(s/25.4).toFixed(2)+' in · '+s.toFixed(1)+' mm'
 $('ratio').textContent=(284.9/r).toFixed(2)+'×'
 $('torque').textContent=t.toFixed(2)+' N·m'
 $('force').textContent=f.toFixed(2)+' N ≈ '+Math.round(f*1000/9.80665)+' gf'
}
function ring(i,outer,inner,paper=false){
 const r=(inner+outer)/2,n=counts[i],ink=paper?'black':i===0?'#fff8e5':'#31261d'
 let out='<circle r="'+r+'" stroke="'+(paper?'white':i===0?'#17564b':i%2?'#f0d3a1':'#dcb882')+'" stroke-width="'+(outer-inner-(paper?0:1.5))+'" fill="none"/>'
 for(let k=0;k<n;k++){
  const index=(k+[0,0,0,11,9,0][i])%n
  const name=labels[i]?.[index]??index+1
  const font=i===0?Math.min(15,r*.135):Math.min(14,r*.047+3,(r*360/n*Math.PI/180-5)/(String(name).length*.6))
  const num=i>0&&i<4?(i===2&&index===18?'✴':i===2&&index===19?19:index+1):''
  out+='<g transform="rotate('+k*360/n+')" fill="'+ink+'" text-anchor="middle" font-family="Georgia">'
  out+='<path transform="rotate('+180/n+')" stroke="'+ink+'" stroke-width=".55" opacity=".65" d="M0 -'+(inner+2)+'V-'+(outer-2)+'"/>'
  if(!i)out+='<circle cy="-'+r+'" r="'+(paper?2:3)+'" fill="'+(paper?'black':'#f1c18c')+'"/>'
  if(num)out+='<text y="'+(-r-2)+'" font-size="10">'+num+'</text>'
  out+='<text font-size="'+font+'" y="'+(-r+(i===0?font*.85+3:num?11:4))+'">'+name+'</text></g>'
 }
 return out
}
function rotate(n){
 days=n
 periods.forEach((p,i)=>$('wheel'+i).setAttribute('transform','rotate('+(-360*n/p)+')'))
}
function build(){
 slot=order().indexOf(0)
 $('sequence').textContent='From center · '+order().slice().reverse().map(id=>['Weekday','Day','Month','Year','Váḥid','Kull-i-Shay’'][id]).join(' → ')
 let out='<circle r="305" fill="#61452d"/>'
 order().forEach((i,j)=>out+='<g id="wheel'+i+'">'+ring(i,boundaries[j],boundaries[j+1])+'</g>')
 if(layout===2)out+='<circle r="96" stroke="#faf7ef" stroke-width="5" fill="none"/>'
 const r=center(),x=r*Math.sin(tau/7),y=-r*Math.cos(tau/7)
 out+='<circle r="61" fill="#f7edd8"/><g text-anchor="middle" font-family="Georgia" fill="#143d37"><text font-size="30" y="4">183</text><text y="22" font-size="13">B.E.</text></g>'
 out+='<path d="M0 -'+r+'A'+r+' '+r+' 0 0 0 '+(-x)+' '+y+'" fill="none" stroke="#ffa65c" stroke-width="3"/>'
 out+='<path fill="#ffa65c" transform="rotate(-51.42857) translate(0,-'+r+')" d="M-6 0L5 -5V5Z"/>'
 out+='<path fill="#ff9c45" stroke="#5c4123" d="M-7 -315H7L0 -303Z"/>'
 dial.innerHTML=out;rotate(days);metrics()
 document.querySelectorAll('[data-i]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===layout))
}
function snap(target){
 cancelAnimationFrame(anim)
 const start=days,t0=performance.now(),end=Math.max(0,Math.min(18,target))
 function frame(t){const v=Math.min(1,Math.max(0,(t-t0)/320));rotate(start+(end-start)*(1-(1-v)**3));if(v<1)anim=requestAnimationFrame(frame)}
 anim=requestAnimationFrame(frame)
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(dial.getScreenCTM().inverse())}
dial.onpointerdown=e=>{
 const p=point(e)
 if(Math.abs(Math.hypot(p.x,p.y)-center())>(boundaries[slot]-boundaries[slot+1])/2+3)return
 cancelAnimationFrame(anim);dial.setPointerCapture(e.pointerId);drag={id:e.pointerId,a:Math.atan2(p.y,p.x)}
}
dial.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const p=point(e),a=Math.atan2(p.y,p.x),d=a-drag.a
 drag.a=a;rotate(Math.max(0,Math.min(18,days-Math.atan2(Math.sin(d),Math.cos(d))*7/tau)))
}
dial.onlostpointercapture=()=>{drag=null;snap(Math.round(days))}
document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{layout=+b.dataset.i;build()})
$('load').oninput=metrics
$('back').onclick=()=>snap(Math.round(days)-1)
$('next').onclick=()=>snap(Math.round(days)+1)
$('reset').onclick=()=>{cancelAnimationFrame(anim);$('load').value=.1;days=0;build()}
$('pattern').innerHTML=ring(0,96,62,true)+'<g fill="none" stroke="black" stroke-width=".35"><circle r="95.8"/><circle r="62"/><path d="M-4 0H4M0 -4V4"/></g>'
build()
