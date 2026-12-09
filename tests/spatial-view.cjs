'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({document:{addEventListener(){}}});
vm.runInContext(fs.readFileSync('public/spatial-engine.js','utf8')+'\n'+fs.readFileSync('public/spatial-view.js','utf8'),ctx);
const {F,V}=vm.runInContext('({F:FDSpatial,V:FDSpatialView})',ctx);
const teams=[0,1].map(team=>({id:team+1,players:['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST'].map((pos,i)=>({id:team*100+i,pos,x:team?105-[6,23,20,20,23,35,43,54,62,62,70][i]:[6,23,20,20,23,35,43,54,62,62,70][i],y:[34,10,24,44,58,34,22,42,8,60,34][i],fitness:90}))}));
let frames=0;
for(const rate of [1,5,10,20])for(const hz of [30,60,120]){
 const s=F.create(teams,219);let acc=0,prev=V.copy(s),next=prev;
 for(let i=0;i<hz*5;i++){
  const r=V.advance(s,acc,1/hz,rate);acc=r.acc;if(r.n){prev=r.prev;next=r.next}else{assert.equal(r.prev,null);assert.equal(r.next,null)}
  const raw=JSON.stringify([prev,next]),f=V.interpolate(prev,next,acc/F.DT);assert(r.n<=12);assert.equal(f.players.length,s.players.length);assert(f.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));assert.equal(JSON.stringify([prev,next]),raw);frames++
 }
 assert.equal(s.tick,5*rate/F.DT)
}
const a=F.create(teams,4),b=V.copy(a);a.players[0].x+=2;const c=V.copy(a);assert.equal(V.interpolate(b,c,.5).players[0].x,b.players[0].x+1);assert.equal(b.players[0].x+2,c.players[0].x);
assert.equal(V.advance(a,0,100,20).n,10); // hidden/stalled wall time is capped at 100 ms
console.log('Spatial display: '+frames+' frame intervals, exact fixed-step timing at four speeds, interpolation and frame cap passed');
