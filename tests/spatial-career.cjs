'use strict';
const F=require('../public/spatial-engine.js'),C=require('../public/spatial-career.js'),assert=require('node:assert/strict');
const slots=['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST'];
function fixture(){return {a:1,b:2,year:2027,week:8,minute:0,interactive:false,finished:false,events:[],sides:[0,1].map(team=>({id:team+1,mine:team===0,home:team===0,slots:slots.slice(),line:slots.map((_,i)=>team*100+i),bench:[],players:Object.fromEntries(slots.map((pos,i)=>[team*100+i,{id:team*100+i,name:pos+' '+i,pos,ability:70,fitness:90,minutes:0,goals:0,assists:0,used:true,started:true}]))}))}}
function squad(side){return {id:side.id,players:side.line.map((id,i)=>({...side.players[id],x:side.home?[6,23,20,20,23,35,43,54,62,62,70][i]:105-[6,23,20,20,23,35,43,54,62,62,70][i],y:[34,10,24,44,58,34,22,42,8,60,34][i]}))}}
for(const seed of [7,42,219]){
 const m=fixture(),raw=JSON.stringify(m),s=F.create(m.sides.map(squad),seed,{addedTime:true});
 while(!s.finished&&s.tick<33000){F.step(s);if(s.halfTime)F.resume(s)}
 const before=JSON.stringify(s),out=C.project(m,s);assert.equal(JSON.stringify(m),raw);assert.equal(JSON.stringify(s),before);assert(out.finished);assert.equal(out.minute,90);
 assert.deepEqual(out.sides.map(q=>q.goals),s.score);assert.equal(out.sides.reduce((n,q)=>n+q.possession,0),90);
 assert(out.shotLog.every(q=>!q.goal||q.on));assert.equal(out.shotLog.length,Math.min(160,s.stats.reduce((n,q)=>n+q.shots,0)));
 for(const side of out.sides){assert.equal(Object.values(side.players).reduce((n,p)=>n+p.onTarget,0),side.onTarget);assert(Object.values(side.players).every(p=>p.minutes<=90))}
}
let rejected=false;try{C.project(fixture(),F.create(fixture().sides.map(squad),1))}catch(e){rejected=true}assert(rejected);
console.log('Spatial career projection: three complete matches, immutable input, score/shot/player accounting and incomplete-result rejection passed');
