'use strict';
const assert=require('node:assert/strict'),F=require('../public/spatial-engine.js');
const positions=['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST'];
function team(id,home,press='normal'){return {id,press,players:positions.map((pos,i)=>({id:id*100+i,pos,x:home?[6,23,20,20,23,35,43,54,62,62,70][i]:105-[6,23,20,20,23,35,43,54,62,62,70][i],y:[34,10,24,44,58,34,22,42,8,60,34][i],fitness:90,passing:13,finishing:13,ability:70}))}}
const input=[team(1,true),team(2,false,'high')],raw=JSON.stringify(input),a=F.create(input,123),b=F.create(input,123);
for(let i=0;i<3000;i++){const prior=new Map(a.players.map(p=>[p.key,{x:p.x,y:p.y,speed:F.speed(p)}])),stopped=!!a.restart;F.step(a);F.step(b);for(const p of a.players){assert(Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=1&&p.x<=104&&p.y>=1&&p.y<=67);if(prior.has(p.key)){const q=prior.get(p.key);assert(Math.hypot(p.x-q.x,p.y-q.y)<=q.speed*F.DT+1e-7)}}assert(Number.isFinite(a.ball.x)&&Number.isFinite(a.ball.y));if(a.ball.owner)assert(a.players.some(p=>p.key===a.ball.owner))}
assert.deepEqual(a,b);assert.equal(JSON.stringify(input),raw);assert(a.stats.some(x=>x.passes>0));assert(a.stats.every(x=>x.completed<=x.passes&&x.onTarget<=x.shots));
assert.equal(F.segmentDistance({x:5,y:2},{x:0,y:0},{x:10,y:0}),2);
const s=F.create(input,7),p=s.players.find(p=>p.team===0&&p.pos==='ST');p.x=90;p.y=34;s.players.filter(q=>q.team===1).forEach(q=>q.x=70);assert(F.offside(s,{...p,x:60},p,90));assert(!F.offside(s,{...p,x:95},p,90));
assert(F.speed({...p,fitness:40})<F.speed({...p,fitness:100}));
function shot(y,keeper){const s=F.create(input,99);for(const p of s.players){p.x=40;p.y=5;p.vx=p.vy=0}if(keeper){const k=s.players.find(p=>p.team===1&&p.pos==='GK');k.x=103;k.y=y;}s.ball={x:102,y,vx:24,vy:0,owner:null,flight:{kind:'shot',team:0,from:'0:110',receiver:null,tx:106,ty:y,remaining:1}};s.stats[0].shots=1;F.step(s);return s}
assert.equal(shot(34,false).score[0],1);assert.equal(shot(20,false).score[0],0);assert.equal(shot(34,true).stats[1].saves,1);assert.equal(shot(34,true).score[0],0);
console.log('Spatial experimental kernel: 3000 deterministic steps, continuous bounded motion, immutable source, offside, actual goal crossing and keeper interception passed');

// Full match clock, explicit halftime pause and reversed attacking directions.
const long=F.create(input,42);while(!long.halfTime)F.step(long);
assert.equal(long.tick,F.HALF);const frozen=JSON.stringify(long);F.step(long);assert.equal(JSON.stringify(long),frozen);
assert.equal(F.resume(long),true);assert.equal(long.half,2);assert(long.players.every(p=>p.dir===(p.team===0?-1:1)));assert.equal(F.resume(long),false);
while(!long.finished)F.step(long);assert.equal(long.tick,F.FULL);assert(long.stats.every(q=>q.completed<=q.passes&&q.onTarget<=q.shots));
const final=JSON.stringify(long);F.step(long);assert.equal(JSON.stringify(long),final);
console.log('Spatial clock: halftime, side switch and full-time stop passed');

const foulCase=F.create(input,17),off=foulCase.players.find(p=>p.team===1&&p.pos==='CB'),victim=foulCase.players.find(p=>p.team===0&&p.pos==='ST');
off.x=100;off.y=34;assert(F.inPenaltyArea(foulCase,1,100,34));assert(!F.inPenaltyArea(foulCase,1,60,34));
assert(F.foul(foulCase,off,victim,.8));assert.equal(foulCase.restart.kind,'penalty');assert.equal(foulCase.stats[0].penalties,1);assert.equal(off.yellow,1);
assert(F.foul(foulCase,off,victim,.8));assert(!foulCase.players.includes(off));assert.equal(foulCase.stats[1].reds,1);assert.equal(foulCase.dismissed.length,1);
assert(foulCase.events.some(e=>e.type==='red'&&e.secondYellow));
for(let i=0;i<250&&foulCase.restart;i++)F.step(foulCase);
assert(foulCase.events.some(e=>e.type==='shot'));assert.equal(foulCase.stats[0].shots,1);
const marks=F.create(input,33),carrier=marks.players.find(p=>p.team===0&&p.pos==='ST');marks.teams[1].marking='man';
const assigned=F.markingAssignments(marks,carrier,new Set());assert.equal(new Set([...assigned.values()].map(p=>p.key)).size,assigned.size);
marks.teams[1].marking='zonal';assert.equal(F.markingAssignments(marks,carrier,new Set()).size,0);
const offCase=F.create(input,13),receiver=offCase.players.find(p=>p.team===0&&p.pos==='ST');
for(const p of offCase.players){p.x=20;p.y=5;p.vx=p.vy=0}receiver.x=75;receiver.y=34;
offCase.ball={x:72,y:34,vx:20,vy:0,owner:null,flight:{kind:'pass',team:0,from:'0:101',receiver:receiver.key,tx:75,ty:34,remaining:1,offsideKeys:[receiver.key]}};offCase.stats[0].passes=1;F.step(offCase);
assert.equal(offCase.stats[0].offsides,1);assert.equal(offCase.restart.kind,'offside');assert.equal(offCase.stats[0].completed,0);
console.log('Spatial laws: penalty area, foul/second yellow removal, physical penalty shot, unique marking, offside involvement passed');

const squads=JSON.parse(JSON.stringify(input));squads[0].bench=Array.from({length:7},(_,i)=>({id:300+i,pos:'CM',eligiblePositions:['CM','AM','LW','RW','ST','DM'],fitness:98,ability:75}));const subs=F.create(squads,9),source=JSON.stringify(squads);
const out=()=>subs.players.find(p=>p.team===0&&p.pos==='CM');const p0=out(),xy=[p0.x,p0.y];assert(F.substitute(subs,0,p0.id,300));assert.equal(out().id,300);assert.deepEqual([out().x,out().y],xy);assert.equal(subs.players.length,22);assert.equal(subs.substitutions[0].windows,0);assert(!F.substitute(subs,0,300,p0.id));
subs.tick=100;assert(!F.substitute(subs,0,300,301));subs.restart={kind:'throw',team:0,x:20,y:0,at:200};
assert(F.substitute(subs,0,300,301));assert(F.substitute(subs,0,301,302));assert.equal(subs.substitutions[0].windows,1);subs.tick=200;assert(F.substitute(subs,0,302,303));subs.tick=300;assert(F.substitute(subs,0,303,304));assert.equal(subs.substitutions[0].count,5);assert.equal(subs.substitutions[0].windows,3);assert(!F.substitute(subs,0,304,305));assert.equal(JSON.stringify(squads),source);assert.equal(subs.replaced.length,5);
const redSub=F.create(squads,10),dismiss=redSub.players.find(p=>p.team===0&&p.pos==='CM'),rival=redSub.players.find(p=>p.team===1&&p.pos==='CM');F.foul(redSub,dismiss,rival,1);assert(!F.substitute(redSub,0,dismiss.id,300));assert.equal(redSub.players.filter(p=>p.team===0).length,10);
console.log('Spatial substitutions: legal stoppage, five players / three windows, role and position continuity, no re-entry or red-card replacement passed');

const restartGame=shot(34,false);assert.equal(restartGame.restart.kind,'goal');let steps=0;
while(restartGame.restart&&steps++<600){const prior=new Map(restartGame.players.map(p=>[p.key,{x:p.x,y:p.y,speed:F.speed(p)}]));F.step(restartGame);for(const p of restartGame.players){const q=prior.get(p.key);assert(Math.hypot(p.x-q.x,p.y-q.y)<=q.speed*F.DT+1e-7)}}
assert(!restartGame.restart);assert(restartGame.events.some(e=>e.type==='kickoff'));assert.equal(restartGame.score[0],1);assert(restartGame.players.every(p=>p.dir===1?p.x<=53.6:p.x>=51.4));
const ai=F.create(squads,15),old=ai.players.find(p=>p.team===0&&p.pos==='CM');old.ability=90;old.fitness=96;ai.tick=21000;ai.restart={id:7,kind:'throw',team:0,x:30,y:0,at:21100};assert(!F.substitutionAdvice(ai,0));old.fitness=49;old.ability=75;assert.equal(F.substitutionAdvice(ai,0).out,old.id);assert(F.autoSubstitute(ai,0)>=1);assert(!ai.players.some(p=>p.key===old.key));assert.equal(ai.substitutions[0].windows,1);
ai.tick+=1;const current=ai.players.find(p=>p.team===0&&p.pos==='CM');assert(F.substitute(ai,0,current.id,301));assert.equal(ai.substitutions[0].windows,1);
console.log('Spatial continuity: bounded goal restart motion, stable stoppage windows, fatigue/quality-driven legal opponent substitutions passed');

const reportGame=F.create(input,219);for(let i=0;i<3000;i++)F.step(reportGame);for(let team=0;team<2;team++){const report=F.performanceReport(reportGame,team),sum=k=>report.reduce((n,p)=>n+p[k],0);for(const k of ['passes','completed','shots','tackles','interceptions','fouls','yellows','reds','saves','offsides'])assert.equal(sum(k),reportGame.stats[team][k]);assert(Math.abs(sum('possessionSeconds')-reportGame.possessionSeconds[team])<1e-6);assert(report.every(p=>p.distance>=0&&p.seconds<=600+1e-6&&Number.isFinite(p.fitness)));}assert(F.performanceReport(subs,0).some(p=>p.id===300&&!p.active));console.log('Spatial player report: individual totals, possession time and substituted actor retention passed');

const statsCase=F.create(input,17);for(let i=0;i<4500;i++)F.step(statsCase);
for(let team=0;team<2;team++){const r=F.performanceReport(statsCase,team),a=F.teamAnalysis(statsCase,team);assert.equal(a.heat.length,48);assert(a.heat.every(v=>Number.isInteger(v)&&v>=0));assert(a.heat.reduce((x,y)=>x+y,0)>0);assert(r.every(p=>p.rating===null||p.rating>=3&&p.rating<=10));const snapshot=JSON.stringify(statsCase);F.managerAdvice(statsCase,team);assert.equal(JSON.stringify(statsCase),snapshot);}
const baseRating={seconds:3600,pos:'ST',passes:30,completed:24,tackles:0,interceptions:0,goals:0,shots:2,saves:0,fouls:0,yellows:0,reds:0};
assert.equal(F.playerRating({...baseRating,seconds:599}),null);assert(F.playerRating({...baseRating,goals:2})>F.playerRating(baseRating));assert(F.playerRating({...baseRating,reds:1})<F.playerRating(baseRating));assert(F.playerRating({...baseRating,pos:'GK',saves:5})>F.playerRating({...baseRating,pos:'GK'}));
const advise=F.create(input,17);advise.tick=21000;advise.score=[0,1];advise.stats[0].passes=80;advise.stats[0].completed=35;assert(F.managerAdvice(advise,0).some(q=>q.key==='tempo'));assert(F.managerAdvice(advise,0).some(q=>q.key==='build'));assert.equal(advise.teams[0].tempo,'normal');
console.log('Spatial analysis: position density, role ratings, event-based advice and immutable reports passed');

// A skill's mechanical contribution is tested with all other attributes held constant.
const low={passing:5,finishing:5,composure:5,decision:5,vision:5,control:5,dribbling:5,tackling:5,anticipation:5,positioning:5,acceleration:5,fitness:90,pos:'GK'},high=Object.fromEntries(Object.entries(low).map(([k,v])=>[k,k==='fitness'||k==='pos'?v:18]));
assert(F.speed(high)>F.speed(low));assert(F.passError(high,30,2)<F.passError(low,30,2));assert(F.shotSpread(high,16,2)<F.shotSpread(low,16,2));assert(F.tackleChance(high,low)>F.tackleChance(low,high));assert(F.reactionRadius(high,'shot')>F.reactionRadius(low,'shot'));assert(F.decisionDelay(high,'normal')<F.decisionDelay(low,'normal'));
assert(F.passError(high,30,1)>F.passError(high,30,6));assert(F.shotSpread(high,20,2)>F.shotSpread(high,10,2));
console.log('Spatial skills: independently varied acceleration, passing, composure, finishing, tackling, keeper reach and decisions passed');

// Same actor, pitch and ball: role and duty alone change the target.
const shapeGame=F.create(input,5),back=shapeGame.players.find(p=>p.team===0&&p.pos==='LB'),wing=shapeGame.players.find(p=>p.team===0&&p.pos==='LW'),striker=shapeGame.players.find(p=>p.team===0&&p.pos==='ST'),ball={x:55,y:34},normal={line:'normal',width:'normal'};
const at=(p,role,duty='support',attack=true)=>F.roleShape({...p,role,duty},attack,ball,normal);
assert(at(back,'WB').x>at(back,'FB').x+5);assert(Math.abs(at(wing,'IF').y-34)<Math.abs(at(wing,'W').y-34));assert(at(striker,'AF').x>at(striker,'F9').x+10);assert(at(striker,'PF','support',false).x>at(striker,'AF','support',false).x);
assert(at(back,'FB','attack').x>at(back,'FB','defend').x);assert(F.roleShape(back,false,ball,{line:'deep',width:'normal'}).x<F.roleShape(back,false,ball,normal).x);
assert(F.roleProfile({...striker,role:'AF'})[5]>F.roleProfile({...striker,role:'F9'})[5]);
console.log('Spatial roles: wing-back overlap, inverted winger, false nine, pressing forward, duties and deep line passed');

const transitionGame=F.create(input,44),runner=transitionGame.players.find(p=>p.team===0&&p.pos==='ST'),backRunner=transitionGame.players.find(p=>p.team===1&&p.pos==='CB');transitionGame.tick=200;transitionGame.transition={team:0,tick:200,kind:'turnover',origin:55};
assert.equal(F.transitionPhase(transitionGame,0),'counter');assert.equal(F.transitionPhase(transitionGame,1),'recover');
assert(F.transitionShape(transitionGame,runner,{x:60,y:34},true).x>60);assert(F.transitionShape(transitionGame,backRunner,{x:80,y:34},false).x>80);
transitionGame.tick=241;assert.equal(F.transitionPhase(transitionGame,0),'settled');
const coach=F.create(input,5);coach.teams[1].autoTactics=true;coach.tick=21000;coach.score=[2,0];assert(F.coachAdapt(coach,1));assert.equal(coach.teams[1].tempo,'high');assert(!F.coachAdapt(coach,1));assert(!F.coachAdapt(coach,0));assert.equal(coach.coachLog.length,1);
const pressGame=F.create(input,4),ballCarrier=pressGame.players.find(p=>p.team===0&&p.pos==='ST');ballCarrier.x=50;ballCarrier.y=34;pressGame.ball.x=50;pressGame.ball.y=34;pressGame.teams[1].press='high';pressGame.transition={team:0,tick:0,kind:'turnover'};const rivals=pressGame.players.filter(p=>p.team===1&&p.pos!=='GK');rivals.slice(0,3).forEach((p,i)=>{p.x=51+i;p.y=34+i});const press=F.pressers(pressGame,ballCarrier);assert(press.size>=2);const selected=[...press].map(k=>pressGame.players.find(p=>p.key===k));const destinations=selected.map(p=>F.pressTarget(pressGame,p,ballCarrier,press));assert(destinations.some((q,i)=>i&&Math.hypot(q.x-destinations[0].x,q.y-destinations[0].y)>.1));
console.log('Spatial team behavior: turnover transitions, differentiated pressing lanes and autonomous opponent adaptation passed');

// Vertical trajectory: a high pass flies over an intervening defender and remains in play.
const air=F.create(input,27),passer=air.players.find(p=>p.team===0&&p.pos==='LW'),receiverAir=air.players.find(p=>p.team===0&&p.pos==='ST'),blocker=air.players.find(p=>p.team===1&&p.pos==='CB');
for(const p of air.players){p.x=15;p.y=5;p.vx=p.vy=0}passer.x=40;passer.y=34;receiverAir.x=80;receiverAir.y=34;blocker.x=60;blocker.y=34;
F.kick(air,passer,80,34,'pass',receiverAir.key,'longBall');assert(air.ball.vz>0);assert.equal(air.stats[0].longBalls,1);assert(F.ballHeight(air.ball,F.loft(40,'longBall').duration/2)>3);
for(let i=0;i<4;i++)F.step(air);assert(air.ball.z>2);assert.equal(air.ball.owner,null);
const aerial=F.create(input,42);const crosser=aerial.players.find(p=>p.team===0&&p.pos==='LW'),head=aerial.players.find(p=>p.team===0&&p.pos==='ST');for(const p of aerial.players){p.x=20;p.y=5;p.vx=p.vy=0}crosser.x=84;crosser.y=8;head.x=94;head.y=34;head.heading=18;
aerial.ball={x:92,y:34,z:1.95,vz:-1,vx:12,vy:0,owner:null,flight:{kind:'pass',delivery:'cross',team:0,from:crosser.key,receiver:head.key,tx:94,ty:34,remaining:1,offsideKeys:[],launchTick:-10}};aerial.stats[0].passes=1;aerial.performance[crosser.key].passes=1;
F.step(aerial);assert.equal(aerial.stats[0].headers,1);assert.equal(aerial.stats[0].aerialsWon,1);assert.equal(aerial.stats[0].completed,1);assert.equal(aerial.stats[0].shots,1);assert.equal(aerial.ball.flight.delivery,'header');
const over=F.create(input,99);for(const p of over.players){p.x=40;p.y=5;p.vx=p.vy=0}over.ball={x:103,y:34,z:4,vz:0,vx:24,vy:0,owner:null,flight:{kind:'shot',team:0,from:'0:110',receiver:null,tx:106,ty:34,remaining:1}};F.step(over);assert.equal(over.score[0],0);assert.equal(over.restart.kind,'goalKick');
console.log('Spatial aerial play: ballistic delivery, airborne travel, header accounting and crossbar height passed');

// Loose ball: bounce dissipates energy, rolling speed decreases, opposing players can contest.
const bounce=F.verticalStep({z:.2,vz:-5},.2);assert(bounce.bounced&&bounce.z>=0&&bounce.vz<5);
const roll={vx:6,vy:8};F.rollBall(roll,.2);assert(Math.hypot(roll.vx,roll.vy)<10);assert(roll.vx>0&&roll.vy>0);
const looseGame=F.create(input,9);looseGame.ball={x:52,y:34,z:0,vz:0,vx:3,vy:0,owner:null,flight:{kind:'loose',team:1,from:'1:110',remaining:0,launchTick:-10}};const chase=F.looseChasers(looseGame);assert.equal(chase.size,2);assert(looseGame.players.filter(p=>chase.has(p.key)).some(p=>p.team===0));assert(looseGame.players.filter(p=>chase.has(p.key)).some(p=>p.team===1));
let parries=0,holds=0;
for(let seed=1;seed<=80;seed++){const g=F.create(input,seed*82731);for(const p of g.players){p.x=30;p.y=4;p.vx=p.vy=0}const shooter=g.players.find(p=>p.team===0&&p.pos==='ST'),keeper=g.players.find(p=>p.team===1&&p.pos==='GK');shooter.x=98;shooter.y=34;keeper.x=103;keeper.y=34;F.kick(g,shooter,106,34,'shot');F.step(g);assert.equal(g.stats[1].saves,1);if(g.stats[1].parries){parries++;assert.equal(g.ball.owner,null);assert.equal(g.ball.flight.kind,'loose');assert.equal(g.ball.flight.team,1)}else{holds++;assert.equal(g.ball.owner,keeper.key)}assert.equal(g.stats[0].onTarget,1)}
assert(parries>0&&holds>0);console.log('Spatial rebounds: '+parries+' parries / '+holds+' holds, no double-counted saves, bounce and two-team chase passed');

const spInput=JSON.parse(JSON.stringify(input));spInput[0].priorities={penalty:[110,107,106],corner:[108,109],freekick:[107]};const sp=F.create(spInput,219);const r0={kind:'penalty',team:0,x:94,y:34};assert.equal(F.setPieceTaker(sp,r0).id,110);sp.players=sp.players.filter(p=>p.id!==110);assert.equal(F.setPieceTaker(sp,r0).id,107);
const cornerGame=F.create(spInput,82);F.stop(cornerGame,'corner',0,105,18);assert.equal(cornerGame.restart.y,0);assert.equal(cornerGame.stats[0].corners,1);const ct=F.setPieceTaker(cornerGame,cornerGame.restart),cp=F.setPiecePlan(cornerGame,cornerGame.restart,ct);assert.equal(ct.id,108);assert(cp.plan.size>=10);assert(cp.spot.y<1);
let n=0;while(cornerGame.restart&&n++<600)F.step(cornerGame);assert(!cornerGame.restart);assert.equal(cornerGame.ball.flight?.setPiece,'corner');assert.equal(cornerGame.ball.flight?.offsideKeys.length,0);assert.equal(cornerGame.stats[0].crosses,1);
const fk=F.create(spInput,13);F.stop(fk,'freeKick',0,79,34);const ft=F.setPieceTaker(fk,fk.restart),fp=F.setPiecePlan(fk,fk.restart,ft);assert(fp.direct);assert.equal(ft.id,107);assert.equal(fp.plan.size,6);for(const [key,point] of fp.plan){if(key===ft.key||fk.players.find(p=>p.key===key).pos==='GK')continue;assert(Math.hypot(point.x-fp.spot.x,point.y-fp.spot.y)>=9.15)}
const throwGame=F.create(spInput,11);F.stop(throwGame,'throw',0,45,0);n=0;while(throwGame.restart&&n++<600)F.step(throwGame);assert.equal(throwGame.ball.flight?.setPiece,'throw');assert.equal(throwGame.ball.flight?.offsideKeys.length,0);
console.log('Spatial set pieces: active priority fallback, corner setup, aerial delivery, free kick wall and throw exemption passed');

// Contact correction is bounded by the original step distance, deterministic and strength-sensitive.
const c1={key:'0:1',id:1,team:0,x:50,y:34,strength:18,fitness:90,acceleration:10},c2={key:'1:2',id:2,team:1,x:50.2,y:34,strength:5,fitness:90,acceleration:10};
const prev=new Map([c1,c2].map(q=>[q.key,{x:q.x,y:q.y,speed:F.speed(q)}]));F.contactPositions([c1,c2],prev,c1.key);assert(c2.x-c1.x>.2);assert(Math.abs(c1.x-50)<Math.abs(c2.x-50.2));for(const q of [c1,c2])assert(Math.hypot(q.x-prev.get(q.key).x,q.y-prev.get(q.key).y)<=prev.get(q.key).speed*F.DT+1e-8);
assert(F.shieldChance({strength:18,balance:18,control:18},{strength:7,tackling:7})>F.shieldChance({strength:7,balance:7,control:7},{strength:18,tackling:18}));
const contactGame=F.create(input,983);for(let i=0;i<4500;i++)F.step(contactGame);for(let team=0;team<2;team++){const rows=F.performanceReport(contactGame,team);for(const k of ['duelsWon','shields','tackles','passes','completed','shots'])assert.equal(rows.reduce((n,r)=>n+r[k],0),contactGame.stats[team][k]);assert(contactGame.stats[team].duelsWon>=contactGame.stats[team].shields);}
console.log('Spatial contact: bounded separation, stronger carrier shielding, simultaneous targets and duel accounting passed');

// Advantage is explicitly recalled if possession is lost; penalties and cards still stop immediately.
const adv=F.create(input,78),av=adv.players.find(p=>p.team===0&&p.pos==='ST'),ao=adv.players.find(p=>p.team===1&&p.pos==='CB'),support=adv.players.find(p=>p.team===0&&p.pos==='AM');
av.x=65;av.y=34;ao.x=64;ao.y=34;support.x=75;support.y=34;adv.ball.owner=av.key;adv.ball.x=65;adv.ball.y=34;
assert(F.foul(adv,ao,av,.2,true));assert(adv.advantage&&!adv.restart);adv.ball.owner=ao.key;assert(F.checkAdvantage(adv));assert.equal(adv.restart.kind,'freeKick');assert.equal(adv.restart.team,0);
const played=F.create(input,78),pv=played.players.find(p=>p.team===0&&p.pos==='ST'),po=played.players.find(p=>p.team===1&&p.pos==='CB'),ps=played.players.find(p=>p.team===0&&p.pos==='AM');pv.x=65;pv.y=34;po.x=64;po.y=34;ps.x=75;ps.y=34;played.ball.owner=pv.key;played.ball.x=65;played.ball.y=34;
F.foul(played,po,pv,.2,true);assert(played.advantage);played.ball.x=71;assert(!F.checkAdvantage(played));assert.equal(played.stats[0].advantages,1);assert.equal(played.advantage,null);
const hurt=F.create(squads,71),hp=hurt.players.find(p=>p.team===0&&p.pos==='CM'),pace=F.speed(hp);assert(F.injure(hurt,hp,2));assert(F.speed(hp)<pace);assert.equal(hurt.performance[hp.key].injuryLevel,2);assert.equal(hurt.stats[0].injuries,1);assert.equal(F.substitutionAdvice(hurt,0).out,hp.id);assert(F.injuryRisk({...hp,fitness:45},.95)>F.injuryRisk({...hp,fitness:95},.95));
const extra=F.create(input,92,{addedTime:true});extra.tick=F.HALF-1;extra.clock.stopped=800;F.step(extra);assert.equal(extra.clock.announced,600);assert(!extra.halfTime);extra.tick=F.HALF+599;F.step(extra);assert(extra.halfTime);assert.equal(F.matchSecond(extra),2820);F.resume(extra);assert.equal(F.matchSecond(extra),2700);extra.tick=extra.clock.start+F.HALF-1;extra.clock.stopped=400;F.step(extra);assert.equal(extra.clock.announced,300);assert(!extra.finished);extra.tick=extra.clock.start+F.HALF+299;F.step(extra);assert(extra.finished);assert.equal(F.matchSecond(extra),5460);
console.log('Spatial laws: advantage recall/realization, injury impairment and replacement, independent added-time periods passed');

// League draws remain draws. Single-leg knockout advances through two 15-minute periods.
const league=F.create(input,55);league.half=2;league.clock.start=F.HALF;league.tick=F.FULL-1;F.step(league);assert(league.finished&&!league.shootout&&league.winner===null);
const cup=F.create(input,55,{knockout:true});cup.half=2;cup.clock.start=F.HALF;cup.tick=F.FULL-1;cup.players.forEach(p=>p.dir=-p.dir);F.step(cup);assert(cup.halfTime&&!cup.finished);assert(F.resume(cup));assert.equal(cup.half,3);assert.equal(F.matchSecond(cup),5400);assert(cup.players.every(p=>p.dir===(p.team===0?1:-1)));cup.tick=cup.clock.start+4499;F.step(cup);assert(cup.halfTime&&!cup.finished);assert(F.resume(cup));assert.equal(cup.half,4);assert.equal(F.matchSecond(cup),6300);cup.tick=cup.clock.start+4499;F.step(cup);assert(cup.shootout&&!cup.finished);assert.equal(F.matchSecond(cup),7200);
const normalScore=JSON.stringify(cup.score),normalStats=JSON.stringify(cup.stats),fixedTick=cup.tick;let shots=0;while(!cup.finished&&shots++<150)assert(F.shootoutKick(cup));assert(cup.finished&&cup.winner!==null);assert.equal(JSON.stringify(cup.score),normalScore);assert.equal(JSON.stringify(cup.stats),normalStats);assert.equal(cup.tick,fixedTick);assert(!F.shootoutKick(cup));assert(!F.resume(cup));assert(!F.setKnockout(cup,false));
for(let seed=1;seed<=100;seed++){const g=F.create(input,seed*1267,{knockout:true});g.half=4;g.players.pop();assert(F.beginShootout(g));assert.equal(g.shootout.orders[0].length,10);assert.equal(g.shootout.orders[1].length,10);const seen=[new Set(),new Set()];let n=0;while(!g.finished&&n++<150){assert(F.shootoutKick(g));const k=g.shootout.kicks.at(-1);if(seen[k.team].size===10)seen[k.team].clear();assert(!seen[k.team].has(k.player));seen[k.team].add(k.player)}assert(g.finished);const q=g.shootout;assert(Math.abs(q.attempts[0]-q.attempts[1])<=1);assert(q.score[q.winner]>q.score[1-q.winner]);if(q.attempts.some(x=>x>5))assert.equal(q.attempts[0],q.attempts[1]);}
console.log('Spatial knockout: 90/105/120-minute periods, league draw, separate shootout accounting and 100 equalized-roster series passed');

// A deliberate pass toward the end line brakes into its receiving area.
const delivery=F.create(input,721);for(const p of delivery.players){p.x=20;p.y=5;p.vx=p.vy=0}const deliverer=delivery.players.find(p=>p.team===0&&p.pos==='ST');deliverer.x=93;deliverer.y=34;F.kick(delivery,deliverer,104,34,'pass','0:108');for(let i=0;i<14&&!delivery.restart;i++)F.step(delivery);assert.equal(delivery.score[0],0);assert(delivery.ball.x<=105);assert(delivery.stats[0].completed<=delivery.stats[0].passes);
console.log('Spatial passing: controlled receiving-zone braking and valid pass counts passed');

// Contact risk is lower in the box, without disabling penalties or hard-tackle differentiation.
const riskPlayer={dribbling:13,tackling:13};for(const style of ['easy','normal','hard']){assert(F.contactFoulRisk(riskPlayer,riskPlayer,style,true)>0);assert(F.contactFoulRisk(riskPlayer,riskPlayer,style,true)<F.contactFoulRisk(riskPlayer,riskPlayer,style,false))}assert(F.contactFoulRisk(riskPlayer,riskPlayer,'hard',true)>F.contactFoulRisk(riskPlayer,riskPlayer,'normal',true));assert(F.contactFoulRisk(riskPlayer,riskPlayer,'normal',true)>F.contactFoulRisk(riskPlayer,riskPlayer,'easy',true));console.log('Spatial contact calibration passed');

// Shot quality is calculated before the outcome; player/team totals survive event pruning.
const xgame=F.create(input,29),xp=xgame.players.find(p=>p.team===0&&p.pos==='ST');for(const q of xgame.players){q.x=35;q.y=5}xp.x=97;xp.y=34;const closeX=F.chanceQuality(xgame,xp);xp.x=80;assert(F.chanceQuality(xgame,xp)<closeX);xp.x=97;xp.y=54;assert(F.chanceQuality(xgame,xp)<closeX);xp.y=34;assert(F.chanceQuality(xgame,xp,'header')<closeX);assert.equal(F.chanceQuality(xgame,xp,'ground','penalty'),.76);const xd=xgame.players.find(p=>p.team===1&&p.pos==='CB');xd.x=98;xd.y=34;assert(F.chanceQuality(xgame,xp)<closeX);F.kick(xgame,xp,106,34,'shot');const xe=xgame.events.at(-1);assert(xe.xg>0&&xe.xg<=1);assert.equal(xgame.stats[0].xg,xe.xg);assert.equal(xgame.performance[xp.key].xg,xe.xg);assert.equal(F.teamAnalysis(xgame,0).xg,xe.xg);F.kick(xgame,xp,106,34,'shot',null,'ground',0,'penalty');assert.equal(xgame.events.at(-1).xg,.76);assert.equal(xgame.stats[0].bigChances,xgame.performance[xp.key].bigChances);console.log('Spatial xG: distance, angle, pressure, heading, penalties and player/team ledger passed');

{
 const game=F.create(input,77),runner=game.players.find(p=>p.team===0&&p.pos==='ST'),creator=game.players.find(p=>p.team===0&&p.pos==='AM');
 for(const q of game.players){q.x=q.team===0?30:80;q.y=5;q.vx=q.vy=0}
 creator.x=60;creator.y=34;creator.vision=16;runner.x=77;runner.y=34;runner.vx=4;
 assert.equal(F.runPlan(game,creator)?.key,runner.key);
 const opt=F.throughOption(game,creator,F.passOptions(game,creator));assert(opt&&opt.q.key===runner.key&&opt.tx>80);
 runner.x=81;assert.equal(F.throughOption(game,creator,F.passOptions(game,creator)),null);
 runner.x=97;runner.y=34;game.lastPass={from:creator.key,to:runner.key,tick:game.tick};F.kick(game,runner,106,34,'shot');
 assert.equal(game.stats[0].keyPasses,1);assert.equal(game.performance[creator.key].xa,game.stats[0].xg);
 for(let i=0;i<5&&!game.restart;i++)F.step(game);
 assert.equal(game.score[0],1);assert.equal(game.stats[0].assists,1);assert.equal(game.performance[creator.key].assists,1);assert.equal(game.events.find(e=>e.type==='goal').assist,creator.id);
 game.lastPass={from:creator.key,to:runner.key,tick:game.tick};F.kick(game,runner,106,34,'shot',null,'ground',0,'penalty');assert.equal(game.ball.flight.assistFrom,null);assert.equal(game.stats[0].keyPasses,1);
 console.log('Spatial attacking play: through-ball, offside, xA and assist passed');
}

{
 const fresh={tackling:13,fitness:95,yellow:0},booked={...fresh,yellow:1},poor={...fresh,tackling:6,fitness:45};
 assert(F.challengeSeverity(fresh,'hard',.8)>F.challengeSeverity(fresh,'normal',.8));
 assert(F.challengeSeverity(fresh,'normal',.8)>F.challengeSeverity(fresh,'easy',.8));
 assert(F.challengeSeverity(poor,'normal',.8)>F.challengeSeverity(fresh,'normal',.8));
 assert(F.challengeSeverity(booked,'normal',.8)<F.challengeSeverity(fresh,'normal',.8));
 assert(F.contactFoulRisk(booked,fresh,'normal')<F.contactFoulRisk(fresh,fresh,'normal'));
 const severities=Array.from({length:1000},(_,i)=>F.challengeSeverity(fresh,'normal',i/999));
 assert(severities.every(x=>x>=0&&x<=1));assert(severities.some(x=>x>=.96));assert(severities.filter(x=>x>=.63).length<300);
 console.log('Spatial discipline: tackling skill, fatigue, bookings, style and rare severe contact passed');
}

{
 const game=F.create(input,219),carrier=game.players.find(p=>p.team===0&&p.pos==='ST'),backs=game.players.filter(p=>p.team===1&&p.pos==='CB'),keeper=game.players.find(p=>p.team===1&&p.pos==='GK');
 carrier.x=84;carrier.y=34;game.ball.x=84;game.ball.y=34;game.teams[1].press='high';game.transition={team:0,tick:0,kind:'turnover'};
 backs.forEach((p,i)=>{p.x=85+i;p.y=34+i});const press=F.pressers(game,carrier);assert(backs.some(p=>!press.has(p.key)));
 const zones=F.defensivePlan(game,carrier,new Set());assert.equal(zones.size,4);assert(zones.get(backs[0].key).x!==zones.get(backs[1].key).x);assert(zones.get(backs[0].key).y<zones.get(backs[1].key).y);
 game.teams[1].marking='man';assert.equal(F.defensivePlan(game,carrier,new Set()).size,0);
 game.ball.x=60;game.ball.y=34;const regular=F.keeperTarget(game,keeper,carrier);const sweeper=F.keeperTarget(game,{...keeper,role:'SK'},carrier);assert(sweeper.x<regular.x);
 game.ball.x=85;game.ball.y=50;const near=F.keeperTarget(game,keeper,carrier);assert(near.y>34&&near.y<=42);
 game.ball={x:85,y:34,vx:24,vy:4,flight:{kind:'shot',team:0,launchTick:100}};game.tick=101;const early=F.keeperTarget(game,keeper,null);game.tick=106;const late=F.keeperTarget(game,keeper,null);assert.equal(early.y,34);assert(late.y>early.y);
 console.log('Spatial defence: reserved centre-back, zonal coverage, sweeper depth, angle and reaction delay passed');
}

{
 const defender={tackling:12,yellow:0,fitness:90},carrier={dribbling:12};
 for(const [style,factor] of [['easy',.12],['normal',.18],['hard',.45]]){
  const open=F.contactFoulRisk(defender,carrier,style,false),box=F.contactFoulRisk(defender,carrier,style,true);assert(Math.abs(box/open-factor)<1e-9);
  assert(F.contactFoulRisk({...defender,yellow:1},carrier,style,true)<box);
 }
 console.log('Discipline: calibrated box challenge risk, style and booked-player reduction passed');
}

{
 const low={pos:'GK',anticipation:12,positioning:12,control:12,reflexes:4,handling:4,aerialCommand:4},high={...low,reflexes:19,handling:19,aerialCommand:19};
 assert(F.reactionRadius(high,'shot')>F.reactionRadius(low,'shot'));
 assert(F.keeperHoldChance(high,24,0)>F.keeperHoldChance(low,24,0));
 assert(F.keeperHoldChance(high,30,1)<F.keeperHoldChance(high,20,0));
 assert.equal(F.keeperHoldChance({anticipation:12,control:12},24,0),F.keeperHoldChance({...low,handling:12},24,0));
 assert.equal(F.reactionRadius({pos:'GK',anticipation:12,positioning:12},'shot'),F.reactionRadius({...low,reflexes:12},'shot'));
 const data=JSON.parse(JSON.stringify(input));Object.assign(data[0].players.find(p=>p.pos==='GK'),high);const g=F.create(data,82),k=g.players.find(p=>p.team===0&&p.pos==='GK');assert.equal(k.reflexes,19);assert.equal(k.handling,19);assert.equal(k.aerialCommand,19);
 const shooter=g.players.find(p=>p.team===1&&p.pos==='ST');F.kick(g,shooter,0,34,'shot',null,'ground',0,'penalty');assert.equal(g.ball.flight.setPiece,'penalty');
 console.log('Goalkeeping: specialist attribute mapping, reach, handling, fatigue-independent fallback and set-piece metadata passed');
}

{
 const q=JSON.parse(JSON.stringify(input)),p=q[0].players.find(p=>p.pos==='ST');p.passing=16;p.finishing=16;p.acceleration=16;
 const normal=F.create(q,8),a=normal.players.find(x=>x.id===p.id);p.familiarity=.35;p.naturalPos='CB';const unfamiliar=F.create(q,8),b=unfamiliar.players.find(x=>x.id===p.id);
 assert.equal(b.naturalPos,'CB');assert.equal(b.familiarity,.35);assert(b.finishing<a.finishing&&b.passing<a.passing);assert.equal(b.acceleration,a.acceleration);assert.equal(F.speed(a),F.speed(b));
 assert.equal(F.positionFit({pos:'ST',positionFits:{AM:.85}},'AM'),.85);assert.equal(F.positionFit({pos:'ST'},'GK'),0);
 const base=F.roleShape(a,true,normal.ball,{line:'normal',width:'normal',mentality:'balanced'}),attack=F.roleShape(a,true,normal.ball,{line:'normal',width:'normal',mentality:'attack'}),defense=F.roleShape(a,true,normal.ball,{line:'normal',width:'normal',mentality:'defense'});assert(attack.x>base.x&&base.x>defense.x);
 assert(F.setTactic(normal,0,'mentality','attack'));assert.equal(normal.teams[0].mentality,'attack');assert(!F.setTactic(normal,0,'mentality','invalid'));
 console.log('Position fit: natural slot, secondary familiarity, technical penalty, preserved speed and mentality shape passed');
}

{
 const s=F.create(input,42,{knockout:true,addedTime:true});
 for(const [period,start,elapsed,minute,added] of [[1,0,14100,45,2],[2,14100,13501,90,1],[3,28200,4800,105,1],[4,33000,4801,120,2]]){
  s.half=period;s.clock.start=start;s.tick=start+elapsed;const stamp=F.eventClock(s);
  assert.equal(stamp.period,period);assert.equal(stamp.minute,minute);assert.equal(stamp.addedMinute,added);
  const p=s.players.find(p=>p.team===0&&p.pos==='ST');F.kick(s,p,106,34,'shot');const event=s.events.at(-1),shot=s.shotRecords.at(-1);assert.equal(event.minute,minute);assert.equal(event.addedMinute,added);assert.equal(shot.minute,minute);assert.equal(shot.addedMinute,added);
 }
 s.half=2;s.clock.start=14100;s.tick=14101;assert.equal(F.eventClock(s).minute,46);assert.equal(F.eventClock(s).addedMinute,0);
 console.log('Period clock: regulation stoppage, extra-time stoppage and chronological shot/event timestamps passed');
}


 // Manager instructions take precedence over automatic substitutions; advice also works during open play.
{
 const home={...team(1,true),autoSubs:true,bench:[{id:199,pos:'ST',ability:95,fitness:100},{id:198,pos:'ST',ability:90,fitness:100}]};
 const q=F.create([home,team(2,false)],27),out=q.players.find(p=>p.team===0&&p.pos==='ST');
 q.tick=F.HALF+100;q.half=2;q.clock.start=F.HALF;q.restart=null;out.fitness=40;out.injuryLevel=1;
 assert(F.managerAdvice(q,0).some(x=>x.kind==='sub'&&x.out===out.id));
 assert(F.requestSubstitution(q,0,out.id,198));assert(!F.substitutionAdvice(q,0));
 F.stop(q,'throw',0,40,0);F.step(q);
 assert.equal(q.substitutions[0].count,1);assert(q.players.some(p=>p.id===198));assert(!q.substitutions[0].pending);
 const exhausted=F.create([home,team(2,false)],28),striker=exhausted.players.find(p=>p.team===0&&p.pos==='ST');
 exhausted.tick=F.HALF+100;exhausted.half=2;exhausted.clock.start=F.HALF;exhausted.restart=null;exhausted.substitutions[0].windows=3;
 assert.equal(F.canQueueSubstitution(exhausted,0,striker.id,198),false);
 exhausted.half=1;assert(F.canQueueSubstitution(exhausted,0,striker.id,198));
}
