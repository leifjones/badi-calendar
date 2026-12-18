// Annual intercalary lengths from the World Centre table, starting 172 BE.
const lengths=Array.from({length:50},(_,i)=>[174,178,182,187,191,195,199,203,207,211,216,220].includes(i+172)?5:4)
const dayMs=86400000, starts=[Date.UTC(2015,2,21)/dayMs]
for(const n of lengths) starts.push(starts.at(-1)+361+n)
const min=starts[0],max=starts.at(-1)-1
function read(t){
 const i=starts.findLastIndex(s=>s<=t), y=i+172, delta=t-starts[i], n=lengths[i]
 const m=delta<342?Math.floor(delta/19):delta<342+n?19:18
 const d=delta<342?delta%19:delta-342-(m===18?n:0)
 return {i,y,m,d,w:new Date(t*dayMs).getUTCDay(),r:(y-1)%19,v:Math.floor((y-1)/19)%19,k:Math.floor((y-1)/361)}
}
// Calendar IDs 0–18 are months. ID 19 is the unnumbered intercalary period.
const sectors=[...Array(18).keys(),19,18]
function shift(t,ring,a){
 const {i,m,d}=read(t)
 if(ring<2)return t+a
 if(ring>3)return t
 let j=i,b=m
 if(ring===2){
  const z=i*sectors.length+sectors.indexOf(m)+a
  j=Math.floor(z/sectors.length);b=sectors[z%sectors.length]
 }else j+=a
 if(j<0)return min
 if(j>=lengths.length)return max
 return starts[j]+(b===19?342+Math.min(d,lengths[j]-1):19*b+d+(b===18?lengths[j]:0))
}
