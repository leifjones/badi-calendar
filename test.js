// Run with cat calendar.js test.js | node
const assert=require('node:assert/strict')
for(let x=min;x<=max;x++){
 const {i,m,d}=read(x)
 assert.equal(starts[i]+(m===19?342:m*19+(m===18?lengths[i]:0))+d,x)
}
assert.equal(read(Date.UTC(2026,11,17)/dayMs).y,183)
assert.equal(new Date(max*dayMs).toISOString().slice(0,10),'2065-03-19')
assert.deepEqual(starts.slice(0,-1).map(x=>new Date(x*dayMs).toISOString().slice(0,10)),["2015-03-21","2016-03-20","2017-03-20","2018-03-21","2019-03-21","2020-03-20","2021-03-20","2022-03-21","2023-03-21","2024-03-20","2025-03-20","2026-03-21","2027-03-21","2028-03-20","2029-03-20","2030-03-20","2031-03-21","2032-03-20","2033-03-20","2034-03-20","2035-03-21","2036-03-20","2037-03-20","2038-03-20","2039-03-21","2040-03-20","2041-03-20","2042-03-20","2043-03-21","2044-03-20","2045-03-20","2046-03-20","2047-03-21","2048-03-20","2049-03-20","2050-03-20","2051-03-21","2052-03-20","2053-03-20","2054-03-20","2055-03-21","2056-03-20","2057-03-20","2058-03-20","2059-03-20","2060-03-20","2061-03-20","2062-03-20","2063-03-20","2064-03-20"])

for(let i=0;i<lengths.length;i++){
 const mulk=starts[i]+323, ha=mulk+19, ala=ha+lengths[i]
 assert.equal(shift(mulk,2,1),ha)
 assert.equal(shift(ala,2,-1),ha)
 assert.equal(shift(ha,2,0),ha)
 assert.equal(shift(ha,2,-1),mulk)
 assert.equal(shift(ha,2,1),ala)
 assert.equal(shift(mulk+18,2,1),ala-1)
 assert.equal(read(ala-1).d,lengths[i]-1)
 assert.equal(read(ala).d,0)
 if(i+1<lengths.length)assert.equal(shift(ala,2,1),starts[i+1])
}
