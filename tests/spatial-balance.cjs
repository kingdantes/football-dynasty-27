'use strict';
// Exploratory deterministic calibration dataset, not a real-world acceptance gate.
const F=require('../public/spatial-engine.js'),assert=require('node:assert/strict');
const skills=['passing','finishing','composure','decision','vision','control','dribbling','tackling','anticipation','positioning','acceleration','workrate','heading','setpiece','strength','balance'];
function team(id,home,level,press='normal',build='mixed'){return {id,press,build,autoTactics:true,players:['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST'].map((pos,i)=>({id:id*100+i,pos,x:home?[6,23,20,20,23,35,43,54,62,62,70][i]:105-[6,23,20,20,23,35,43,54,62,62,70][i],y:[34,10,24,44,58,34,22,42,8,60,34][i],fitness:95,ability:level*5,...Object.fromEntries(skills.map(k=>[k,level]))}))}}
const seeds=process.argv.includes('--audit')?[103,509,1601]:process.argv.includes('--holdout')?[23,111,808]:[7,42,219];
const scenarios=[['equal',13,13,'normal','mixed'],['smallGap',15,12,'normal','mixed'],['largeGap',17,8,'normal','mixed'],['press',13,13,'high','mixed'],['direct',13,13,'normal','direct']],rows=[];
for(const [name,a,b,press,build] of scenarios)for(const seed of seeds){
 const g=F.create([team(1,true,a,press,build),team(2,false,b)],seed,{addedTime:true});
 while(!g.finished&&g.tick<33000){F.step(g);if(g.halfTime)F.resume(g)}
 assert(g.finished);for(let team=0;team<2;team++){const q=g.stats[team],p=F.performanceReport(g,team);assert(q.assists<=q.goals&&q.keyPasses<=q.shots&&q.throughCompleted<=q.throughBalls&&q.xa<=q.xg+1e-7);for(const k of ['assists','keyPasses','throughBalls','throughCompleted','cutbacks'])assert.equal(p.reduce((n,r)=>n+r[k],0),q[k]);assert(Math.abs(p.reduce((n,r)=>n+r.xa,0)-q.xa)<1e-7)}assert(g.stats.every(q=>q.completed<=q.passes&&q.onTarget<=q.shots));
 rows.push({name,seed,score:g.score,addedMinutes:(g.tick-F.FULL)/300,stats:g.stats});
}
const sum=k=>rows.reduce((n,r)=>n+r.stats.reduce((m,q)=>m+q[k],0),0);
console.log(JSON.stringify({matches:rows.length,goals:sum('goals'),assists:sum('assists'),keyPasses:sum('keyPasses'),xa:sum('xa'),throughBalls:sum('throughBalls'),throughCompleted:sum('throughCompleted'),cutbacks:sum('cutbacks'),xg:sum('xg'),bigChances:sum('bigChances'),shots:sum('shots'),onTarget:sum('onTarget'),passes:sum('passes'),completed:sum('completed'),passRate:sum('completed')/sum('passes'),fouls:sum('fouls'),yellows:sum('yellows'),reds:sum('reds'),penalties:sum('penalties'),corners:sum('corners'),addedMinutes:rows.map(r=>r.addedMinutes),results:rows.map(r=>({name:r.name,seed:r.seed,score:r.score}))},null,2));