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
  const raw=JSON.stringify([prev,next]),f=V.interpolate(prev,next,acc/F.DT);assert(r.n<=12);assert.equal(f.players.length,(acc/F.DT>=1?next:prev).players.length);assert(f.players.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.y)));assert.equal(JSON.stringify([prev,next]),raw);frames++
 }
 assert.equal(s.tick,5*rate/F.DT)
}
const a=F.create(teams,4),b=V.copy(a);a.players[0].x+=2;const c=V.copy(a);assert.equal(V.interpolate(b,c,.5).players[0].x,b.players[0].x+1);assert.equal(b.players[0].x+2,c.players[0].x);
assert.equal(V.advance(a,0,100,20).n,10); // hidden/stalled wall time is capped at 100 ms
console.log('Spatial display: '+frames+' frame intervals, exact fixed-step timing at four speeds, interpolation and frame cap passed');

let cam={x:52.5,y:34,w:105,h:68};for(let i=0;i<120;i++){cam=V.cameraStep(cam,{x:104,y:67},'follow',1/60);assert(cam.x+cam.w/2<=105+1e-8&&cam.y+cam.h/2<=68+1e-8&&cam.x-cam.w/2>=-1e-8)}assert(cam.w<64&&cam.w>=63);
const replay=V.recorder(),game=F.create(teams,123);V.record(replay,V.copy(game),game);for(let i=0;i<1500;i++)V.advance(game,0,.1,20,(snap,state)=>V.record(replay,snap,state));V.flush(replay);assert(replay.ring.length<=61&&replay.clips.length<=12&&replay.clips.length>0);const before=JSON.stringify(game),clip=replay.clips.at(-1);assert.equal(V.replayFrame(clip,0).frame.tick,clip.frames[0].tick);assert(V.replayFrame(clip,100).done);assert.equal(JSON.stringify(game),before);assert(clip.frames.every((q,i)=>!i||q.tick>clip.frames[i-1].tick));
console.log('Spatial broadcast: camera bounds, bounded event recording, real replay snapshots and state isolation passed');

// Highlight batching must not change seeded results, skip physics or advance past halftime.
const full=F.create(teams,123),highlight=F.create(teams,123),rec=V.recorder();V.record(rec,V.copy(highlight),highlight);
let batches=0;while(!highlight.halfTime&&!highlight.finished){const r=V.searchHighlight(highlight,rec,60);assert(r.n<=60&&r.n>0);for(let j=0;j<r.n;j++)F.step(full);batches++}
assert.equal(JSON.stringify(full),JSON.stringify(highlight));assert.equal(highlight.tick,F.HALF);assert(rec.clips.length<=12);assert.equal(new Set(rec.clips.map(c=>c.id)).size,rec.clips.length);
const tact=F.create(teams,77),rawT=JSON.stringify(teams),prior=JSON.stringify(tact.players),score=JSON.stringify(tact.score);assert(F.setTactic(tact,0,'press','high'));assert.equal(tact.teams[0].press,'high');assert(!F.setTactic(tact,0,'press','invalid'));assert(!F.setTactic(tact,2,'tempo','high'));assert(!F.setTactic(tact,0,'__proto__','high'));assert.equal(JSON.stringify(tact.players),prior);assert.equal(JSON.stringify(tact.score),score);assert.equal(JSON.stringify(teams),rawT);
console.log('Highlight search: '+batches+' bounded batches, identical seeded halftime state; validated isolated live tactics passed');

const discreteA=V.copy(F.create(teams,4)),discreteB={...discreteA,score:[1,0],owner:'new',players:discreteA.players.slice(1),tick:1};const mid=V.interpolate(discreteA,discreteB,.5);assert.equal(mid.score[0],0);assert.equal(mid.owner,discreteA.owner);assert.equal(mid.players.length,22);assert.equal(V.interpolate(discreteA,discreteB,1).players.length,21);assert.equal(V.interpolate(discreteA,discreteB,1).score[0],1);
console.log('Discrete events: no early goal or dismissal during interpolation');

const airborneFrame=V.copy(F.create(teams,4));const nextAir={...airborneFrame,ball:{...airborneFrame.ball,z:4}};assert.equal(V.interpolate(airborneFrame,nextAir,.5).ball.z,2);

const small=V.backingSize(360,3),large=V.backingSize(1200,4);assert.equal(small.width,540);assert.equal(large.width,1260);assert.equal(small.height,350);assert.equal(V.backingSize(360,1).width,360);assert.equal(V.backingSize(0,NaN).width,1050);
const rr=V.recorder(),rs=F.create(teams,17);rs.tick=100;rs.events=Array.from({length:510},(_,i)=>({second:i/100,type:'pass'})).concat([{second:20,type:'shot'},{second:20,type:'goal'}]);V.record(rr,V.copy(rs),rs);assert.equal(rr.pending.length,1);assert.equal(rr.pending[0].event.type,'goal');
console.log('Spatial display: bounded DPR raster size and chronological event scan passed');

{
 const normal=F.create(teams,619),quick=F.create(teams,619);
 for(let half=1;half<=2;half++){
  while(!normal.halfTime&&!normal.finished)F.step(normal);
  let n=0;while(!quick.halfTime&&!quick.finished){const steps=V.advancePeriod(quick,999);assert(steps>0&&steps<=120);n+=steps}
  assert.equal(JSON.stringify(quick),JSON.stringify(normal));assert(n>0);assert.equal(V.advancePeriod(quick),0);
  if(half===1){assert(F.resume(normal));assert(F.resume(quick))}
 }
 assert(quick.finished);console.log('Fast-forward: complete seeded match, exact normal-play state, boundary stop and bounded batches passed');
}

{
 const s=F.create(teams,321);const empty=V.comparisonRows(s);assert.equal(empty[0].left,'—');assert.equal(empty[0].share,50);assert.equal(empty.length,9);
 s.possessionSeconds=[30,70];s.stats[0].shots=8;s.stats[1].shots=2;s.stats[0].xg=1.25;s.stats[1].xg=.75;
 s.careerEvents=Array.from({length:9},(_,i)=>({type:i===8?'pass':'goal',minute:i+1,second:60*(i+1)}));const raw=JSON.stringify(s),rows=V.comparisonRows(s);
 assert.equal(rows[0].left,'30%');assert.equal(rows[0].right,'70%');assert.equal(rows[1].share,80);assert.equal(rows[3].left,'1.25');assert.equal(rows[3].share,62.5);assert.equal(V.recentMajorEvents(s).length,6);assert.equal(V.recentMajorEvents(s)[0].minute,8);assert.equal(V.eventLabel({minute:90,addedMinute:3}),'90+3′');assert.equal(JSON.stringify(s),raw);
 console.log('Match desk: neutral initial state, accurate comparisons, recent major events and immutable career data passed');
}
