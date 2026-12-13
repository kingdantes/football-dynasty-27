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

const fs=require('node:fs'),vm=require('node:vm'),matchSource=fs.readFileSync('public/match-engine.js','utf8');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i);return s.slice(i,j)};
const recentSource=slice(fs.readFileSync('public/tactics.js','utf8'),'function fdRecentLoadRecord(','// Older careers fall back');
const context=vm.createContext({console:{warn(){},log(){}},fixture,FDSpatialCareer:C});
const clubSeasonSource=slice(fs.readFileSync('public/index.html','utf8'),'// Compact, evidence-only club splits','function fdPlayerValue(');
vm.runInContext(recentSource+'\n'+clubSeasonSource,context);
vm.runInContext("function fit(pos,p){return pos===p.pos?1:0} function fdPitchXY(s,i){const x=[6,23,20,20,23,35,43,54,62,62,70][i]/105*100,y=[34,10,24,44,58,34,22,42,8,60,34][i]/68*100;return [s.home?x:100-x,y]}"+fs.readFileSync('public/spatial-engine.js','utf8'),context);
vm.runInContext(`
 let S,fdExactResult,fdPendingMatch=null,fdCompetitionContext='league',legacyCalls=0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),club=id=>S.clubs.find(c=>c.id===id),roster=id=>S.players.filter(p=>p.club===id);
 const fdPower=()=>70,fdRoleMatch=()=>null,fdLeagueExposureStep=()=>{},log=()=>{};
 function fdCreateMatch(a,b){return fixture()}
 function fdRunMatch(m){legacyCalls++;return {...m,finished:true,minute:90,sides:m.sides.map(s=>({...s,goals:0}))}}
 function reset(){const m=fixture();S={year:m.year,week:m.week,worldVersion:5,fdShared:false,manager:{club:1},last:[],clubs:m.sides.map(s=>({id:s.id,name:'Club '+s.id,quality:65,stats:{p:0,gf:0,ga:0,w:0,d:0,l:0,pts:0}})),players:m.sides.flatMap(s=>Object.values(s.players).map(p=>({...p,club:s.id,apps:0,starts:0,goals:0,form:7,morale:70,injury:0}))) };fdCompetitionContext='league';fdPendingMatch=null;legacyCalls=0}
`+slice(matchSource,'function fdMatchRating(','function fdScoreResponse(')+slice(matchSource,'function fdApplyMatch(','function fdLeagueFixtureNow(')+slice(matchSource,'// Development-only session switch.','function fdLiveStart('),context);
const run=code=>vm.runInContext(code,context);
run('reset()');assert.equal(run('fdSpatialLeagueResult(fixture())'),null);
run('fdSpatialCareerSetEnabled(true);S.fdShared=true');assert.equal(run('fdSpatialLeagueResult(fixture())'),null);
run("S.fdShared=false;fdCompetitionContext='cup'");assert.equal(run('fdSpatialLeagueResult(fixture())'),null);
run("fdCompetitionContext='league';fdMatchBase(club(1),club(2))");
assert.equal(run('legacyCalls'),0);assert.equal(run('S.last.length'),1);assert.equal(run('S.clubs.every(c=>c.stats.p===1)'),true);
assert.equal(run('S.clubs[0].stats.gf===S.clubs[1].stats.ga&&S.clubs[1].stats.gf===S.clubs[0].stats.ga'),true);
assert.equal(run('S.clubs.reduce((n,c)=>n+c.stats.pts,0)===(S.last[0].g1===S.last[0].g2?2:3)'),true);
assert.equal(run('S.players.every(p=>Number.isFinite(p.form)&&p.apps===1&&p.fdMinutes<=90)'),true);
assert.equal(run('S.players.filter(p=>p.club===1).every(p=>p.fdRecentLoad?.club===1&&p.fdRecentLoad.rows.length===1&&p.fdRecentLoad.rows[0][1]===p.fdMinutes)'),true);
assert.equal(run('S.players.filter(p=>p.club===2).every(p=>!p.fdRecentLoad)'),true);
assert.equal(run('S.players.filter(p=>p.club===1).every(p=>p.fdClubSeason?.rows[0][1]===p.apps&&p.fdClubSeason.rows[0][3]===p.fdMinutes)'),true);
assert.equal(run('S.players.filter(p=>p.club===2).every(p=>!p.fdClubSeason)'),true);
assert.equal(run('S.players.reduce((n,p)=>n+(p.fdShots||0),0)'),run('fdExactResult.sides.reduce((n,s)=>n+s.shots,0)'));
assert.equal(run('S.players.reduce((n,p)=>n+(p.fdOnTarget||0),0)'),run('fdExactResult.sides.reduce((n,s)=>n+s.onTarget,0)'));
assert.equal(run('S.players.reduce((n,p)=>n+(p.fdAssists||0),0)'),run('fdExactResult.sides.reduce((n,s)=>n+s.assists,0)'));
assert.equal(run('S.players.reduce((n,p)=>n+p.fdXg,0)>0'),true);
const first=run('JSON.stringify(S.last[0])');run('reset();fdMatchBase(club(1),club(2))');assert.equal(run('JSON.stringify(S.last[0])'),first);
assert.equal(run('fdSpatialCareerAudit().attempts'),2);assert.equal(run('fdSpatialCareerAudit().successes'),2);assert.equal(run('fdSpatialCareerAudit().fallbacks'),0);
run('fdSpatialCareerSetEnabled(false)');assert.equal(run('fdSpatialLeagueResult(fixture())'),null);
run('reset();fdSpatialCareerSetEnabled(true,true)');let strictRejected=false;try{run('fdSpatialLeagueResult({...fixture(),sides:[{id:1,mine:true},{id:2}]})')}catch(e){strictRejected=true}assert(strictRejected);assert.equal(run('fdSpatialCareerAudit().fallbacks'),1);assert.equal(run('S.last.length'),0);
run('fdSpatialCareerSetEnabled(true)');assert.equal(run('fdSpatialLeagueResult({...fixture(),sides:[{id:1,mine:true},{id:2}]})'),null);assert.equal(run('fdSpatialCareerAudit().fallbacks'),1);run('fdSpatialCareerSetEnabled(false)');console.log('Spatial strict gate: missing result cannot silently pass CI; ordinary fallback remains available');
console.log('Spatial opt-in league integration: real result application, points, goals, player season statistics, deterministic seed and scope guards passed');

 // Actual physical interactive session: stale, unfinished and duplicate result protection.
{
 const m=fixture();m.interactive=true;const original=JSON.stringify(m);
 const engine={...F,fromMatch:(match,seed)=>F.create(match.sides.map(squad),seed,{addedTime:true})};
 const session=C.liveSession(m,engine);let rejected=false;try{session.finish(()=>true)}catch(e){rejected=true}assert(rejected);assert.equal(session.phase(),'open');
 const s=session.state;assert(F.setTactic(s,0,'press','high'));assert.equal(s.teams[0].press,'high');assert.equal(JSON.stringify(m),original);
 while(!s.finished&&s.tick<33000){F.step(s);if(s.halfTime)F.resume(s)}
 rejected=false;try{session.finish(()=>false)}catch(e){rejected=true}assert(rejected);
 const result=session.finish(()=>true);assert(result.finished&&result.interactive);assert.deepEqual(result.sides.map(q=>q.goals),s.score);assert.equal(session.phase(),'completed');
 rejected=false;try{session.finish(()=>true)}catch(e){rejected=true}assert(rejected);assert(!session.cancel());assert.equal(JSON.stringify(m),original);
 const cancelled=C.liveSession(m,engine);assert(cancelled.cancel());assert(!cancelled.cancel());rejected=false;try{cancelled.finish(()=>true)}catch(e){rejected=true}assert(rejected);
 console.log('Spatial live session: isolated state, tactics, completion guard, stale rejection and cancellation passed');
}

{
 const m=fixture(),s=F.create(m.sides.map(squad),82,{knockout:true});
 // Drive actual period boundaries with a controlled goalless fixture.
 for(const length of [F.HALF,F.HALF,4500,4500]){s.tick=s.clock.start+length-1;F.step(s);if(!s.shootout)assert(F.resume(s))}
 assert(s.shootout);const before=JSON.stringify(s.stats),score=JSON.stringify(s.score);
 while(!s.finished&&s.shootout.kicks.length<120)assert(F.shootoutKick(s));
 assert(s.finished);assert.equal(JSON.stringify(s.stats),before);assert.equal(JSON.stringify(s.score),score);
 const result=C.project(m,s);assert.equal(result.minute,120);assert(result.extraTime);assert.equal(result.knockoutWinner,m.sides[s.winner].id);assert.deepEqual(result.shootout.scores,s.shootout.score);assert.equal(result.shootout.kicks.length,s.shootout.kicks.length);assert.equal(result.sides.reduce((n,q)=>n+q.goals,0),0);assert.equal(result.shotLog.length,0);
 console.log('Spatial knockout projection: actual extra-time periods and isolated shootout passed');
}
const cupSource=fs.readFileSync('public/competitions.js','utf8');
const cupRun=new Function('fixture', 'C','F','assert',`
 const a={id:1,stats:{p:7,pts:11}},b={id:2,stats:{p:7,pts:8}},S={week:8,last:[],fdMatchReports:[]};let fdCompetitionContext='league',fdSpatialCupContext=false,fdSpatialCupIdentity=null,fdExactResult=null;
 function fdShootout(){throw Error('Physical shootout must never be rerolled')}
 function play(a,b){assert(fdSpatialCupContext);a.stats.p++;b.stats.p++;S.last.unshift({a:1,b:2,g1:1,g2:1});fdExactResult={a:1,b:2,knockoutWinner:2,extraTime:true,shootout:{winner:2,scores:[3,4],kicks:[]}};S.fdMatchReports.unshift({a:1,b:2,week:8})}
 `+slice(cupSource,'function fdCupMatch(','// Single source of truth')+`
 const r=fdCupMatch({name:'Test Cup',round:2},a,b);assert.equal(r.winner,2);assert.deepEqual(r.penaltyScore,[3,4]);assert(r.extraTime);assert.equal(a.stats.p,7);assert.equal(b.stats.pts,8);assert.equal(fdSpatialCupContext,false);assert.equal(fdCompetitionContext,'league');assert.equal(S.fdMatchReports[0].shootout.winner,2);assert(S.fdMatchReports[0].extraTime);
 `);
cupRun(fixture,C,F,assert);
console.log('Spatial cup progression: original shootout winner, restored league table and report passed');

{
 const m=fixture();m.interactive=true;m.cupId='dom-Test';m.cupRound=2;
 const engine={...F,fromMatch:(match,seed,options)=>F.create(match.sides.map(squad),seed,options)};
 const session=C.liveSession(m,engine);assert(session.state.knockout);
 const s=session.state;for(const length of [F.HALF,F.HALF,4500,4500]){s.tick=s.clock.start+length-1;F.step(s);if(!s.shootout)assert(F.resume(s))}
 while(!s.finished&&s.shootout.kicks.length<120)assert(F.shootoutKick(s));
 const result=session.finish(()=>true);assert.equal(result.cupId,m.cupId);assert.equal(result.cupRound,2);assert.equal(result.minute,120);assert(result.shootout);
 const matches=new Function(slice(matchSource,'function fdPendingMatches(','function fdMatchBase(')+';return fdPendingMatches;')();
 assert(!matches(result,1,2,2027,8,null));assert(!matches(result,1,2,2027,8,{id:m.cupId,round:1}));assert(matches(result,1,2,2027,8,{id:m.cupId,round:2}));assert(!matches(result,1,2,2027,9,{id:m.cupId,round:2}));
 assert(matches(fixture(),1,2,2027,8,null));assert(!matches(fixture(),1,2,2027,8,{id:m.cupId,round:2}));
}
const eligibility=new Function('assert',`
 const fdCupWeeks=[8],fdContWeeks=[8];let blocked=new Set();const club=id=>({id}),me=()=>club(1),fdLeagueFixtureNow=c=>blocked.has(c.id)?[c.id,99]:null;
 const prior={id:'earlier',name:'Earlier',kind:'domestic',round:0,teams:[1,3]},comp={id:'cup',name:'Cup',kind:'continental',round:1,teams:[1,2]};
 const S={year:2027,week:8,manager:{club:1},fdCups:{year:2027,competitions:[comp]}};
 `+slice(cupSource,'function fdCupDraw(','function fdCupRound(')+`
 assert.equal(fdSpatialCupFixture('cup').round,2);blocked.add(2);assert.equal(fdSpatialCupFixture('cup'),null);blocked.clear();
 S.fdCups.competitions.unshift(prior);assert.equal(fdSpatialCupFixture('cup'),null);S.fdCups.competitions.shift();S.week=7;assert.equal(fdSpatialCupFixture('cup'),null);
 `);eligibility(assert);
console.log('Spatial live cup: knockout session, pending identity and earlier fixture safety passed');

{
 const codecSource=fs.readFileSync('public/save-codec.js','utf8'),foundationSource=fs.readFileSync('public/foundation.js','utf8');
 const codec=new Function(slice(codecSource,'function fdEncodeSave(','const fdSaveBaseValid=')+';return {encode:fdEncodeSave,decode:fdDecodeSave,integrity:fdSaveIntegrity};')();
 const analytics=new Function(slice(foundationSource,'function fdShotAnalytics(','function fdShotTimeline(')+';return fdShotAnalytics;')();
 const m=fixture(),state=F.create(m.sides.map(squad),82,{knockout:true});
 for(const length of [F.HALF,F.HALF,4500,4500]){state.tick=state.clock.start+length-1;F.step(state);if(!state.shootout)assert(F.resume(state))}
 while(!state.finished&&state.shootout.kicks.length<120)assert(F.shootoutKick(state));
 const result=C.project(m,state);
 const report={a:1,b:2,year:2027,week:8,g1:0,g2:0,engineModel:result.engineModel,duration:result.minute,extraTime:result.extraTime,shootout:result.shootout,detail:{shots:[{team:1,minute:91,xg:.15,x:80,y:25,on:true,goal:false},{team:2,minute:119,xg:.2,x:90,y:50,on:false,goal:false}]}};
 const oldReport={a:1,b:2,week:7,detail:{shots:[{team:1,minute:45,xg:.1}]}};
 const save={worldVersion:5,year:2027,week:9,nextId:2,leagueConfig:[{}],manager:{club:1,name:'Manager',age:30,cash:0,savings:0,salary:0,reputation:50},clubs:[{id:1,name:'Club',country:'Türkiye',tier:1,stats:{p:1,w:0,d:1,l:0,gf:0,ga:0,pts:1},cash:1,revenue:1,budget:1,debt:0,rep:50,quality:50,ledger:{}}],players:[{id:1,club:1,name:'Player',pos:'ST',age:25,ability:70,potential:80,fitness:90,morale:70,form:7,wage:100,value:1000,contract:24,apps:1,goals:0,starts:1,injury:0,attrs:{Pas:12},careerTotals:{apps:0,goals:0},careerLog:[],fdMinutes:120,fdXa:.2,future:null}],fdMatchReports:[report,oldReport],future:{keep:true}};
 assert.equal(codec.integrity(save),'');const restored=JSON.parse(codec.decode(codec.encode(JSON.stringify(save))));assert.deepEqual(restored,save);assert.equal(codec.integrity(restored),'');assert.deepEqual(JSON.parse(codec.decode(JSON.stringify(save))),save);
 const data=analytics(restored.fdMatchReports[0]);assert.equal(data.duration,120);assert.equal(data.shots.length,2);assert.equal(data.series[0].points.length,121);assert.equal(data.series[1].intervals.length,8);assert(!data.partial);
 const legacy=analytics(restored.fdMatchReports[1]);assert.equal(legacy.duration,90);assert.equal(legacy.series[0].points.length,91);assert(!legacy.partial);
 console.log('Spatial save compatibility: codec v1 roundtrip, integrity, legacy report and extra-time analytics passed');
}

 // Two synthetic mini-seasons with persistent player and league accounting.
{
 const seasonTest=new Function('assert','fixture',`
 let S,fdExactResult,fdPendingMatch=null,fdCompetitionContext='league',legacyCalls=0;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),club=id=>S.clubs.find(c=>c.id===id),roster=id=>S.players.filter(p=>p.club===id);
 const fdPower=()=>70,fdRoleMatch=()=>null,fdLeagueExposureStep=()=>{},log=()=>{};
 function fit(pos,p){return pos===p.pos?1:0}
 function fdPitchXY(s,i){const x=[6,23,20,20,23,35,43,54,62,62,70][i]/105*100,y=[34,10,24,44,58,34,22,42,8,60,34][i]/68*100;return [s.home?x:100-x,s.home?y:100-y]}
 const blank=()=>({p:0,gf:0,ga:0,w:0,d:0,l:0,pts:0});
 function fdCreateMatch(a,b){const m=fixture();m.year=S.year;m.week=S.week;m.a=a.id;m.b=b.id;m.sides=[a,b].map((c,i)=>{const source=m.sides.find(s=>s.id===c.id);return {...source,home:i===0,players:Object.fromEntries(roster(c.id).map(p=>[p.id,{...p,goals:0,assists:0,minutes:0,red:0,yellow:0,injury:0}]))}});return m}
 function fdRunMatch(){legacyCalls++;throw Error('Unexpected fallback')}
 function fdShootout(){throw Error('Unexpected second shootout')}
 const m=fixture();S={year:2027,week:1,worldVersion:5,fdShared:false,manager:{club:1},last:[],clubs:m.sides.map(s=>({id:s.id,name:'Club '+s.id,quality:65,stats:blank()})),players:m.sides.flatMap(s=>Object.values(s.players).map(p=>({...p,club:s.id,apps:0,starts:0,goals:0,form:7,morale:70,injury:0})))};
 `+recentSource+'\n'+clubSeasonSource+'\n'+fs.readFileSync('public/spatial-engine.js','utf8')+'\n'+fs.readFileSync('public/spatial-career.js','utf8')+'\n'+slice(fs.readFileSync('public/save-codec.js','utf8'),'function fdEncodeSave(','const fdSaveBaseValid=')+'\n'+slice(matchSource,'function fdMatchRating(','function fdScoreResponse(')+slice(matchSource,'function fdApplyMatch(','function fdLeagueFixtureNow(')+slice(matchSource,'// Development-only session switch.','function fdSpatialLiveCurrent(')+`
 function play(a,b){fdMatchBase(a,b)}
 `+slice(cupSource,'function fdCupMatch(','// Single source of truth')+`
 fdSpatialCareerSetEnabled(true);const results=[];
 for(let season=0;season<2;season++){
  const initial=S.players.map(p=>({apps:p.apps,goals:p.goals,minutes:p.fdMinutes||0}));let goals=0,extraTime=0,shootouts=0;
  for(let n=0;n<8;n++){for(const p of S.players){p.fitness=clamp(p.fitness+20,0,100);p.injury=0}
   const a=club(n%2+1),b=club(2-n%2);
   if(n<6){play(a,b);goals+=fdExactResult.sides.reduce((sum,s)=>sum+s.goals,0)}
   else{const before=JSON.stringify(S.clubs.map(c=>c.stats));const r=fdCupMatch({id:'cup',name:'Test Cup',round:n-5},a,b);assert.equal(JSON.stringify(S.clubs.map(c=>c.stats)),before);assert([a.id,b.id].includes(r.winner));extraTime+=Number(!!r.extraTime);shootouts+=Number(!!r.penalty)}
   assert.equal(fdExactResult.engineModel,'spatial-v1');S.week++;
  }
  assert(S.clubs.every(c=>c.stats.p===6&&c.stats.pts===3*c.stats.w+c.stats.d&&c.stats.w+c.stats.d+c.stats.l===6));
  assert.equal(club(1).stats.gf,club(2).stats.ga);assert.equal(club(2).stats.gf,club(1).stats.ga);
  assert(S.players.every((p,i)=>p.apps>=initial[i].apps&&p.goals>=initial[i].goals&&(p.fdMinutes||0)>=initial[i].minutes&&Number.isFinite(p.form)&&p.fitness>=0&&p.fitness<=100&&(p.fdCompleted||0)<=(p.fdPasses||0)&&(p.fdOnTarget||0)<=(p.fdShots||0)));
  assert(S.players.filter(p=>p.club===1).every(p=>p.fdRecentLoad?.rows.length===4&&p.fdRecentLoad.rows.at(-1)[0]===S.year*52+S.week-1));
  const raw=JSON.stringify(S);S=JSON.parse(fdDecodeSave(fdEncodeSave(raw)));assert.deepEqual(S,JSON.parse(raw));
  results.push({year:S.year,league:6,cups:2,goals,points:club(1).stats.pts,extraTime,shootouts});S.year++;S.week=1;for(const c of S.clubs)c.stats=blank();
 }
 assert.equal(legacyCalls,0);return results;
 `);console.log('Spatial mini-season regression: '+JSON.stringify(seasonTest(assert,fixture)));
}

{
 const m=fixture(),s=F.create(m.sides.map(squad),57,{knockout:true,addedTime:true});
 for(const length of [F.HALF,F.HALF,4500,4500]){s.tick=s.clock.start+length-1;s.clock.announced=0;F.step(s);if(!s.shootout)assert(F.resume(s))}
 while(!s.finished&&s.shootout.kicks.length<120)assert(F.shootoutKick(s));
 const result=C.project(m,s);const breaks=result.events.filter(e=>e.kind==='half');assert.deepEqual(breaks.map(e=>e.minute),[45,90,105]);assert.deepEqual(breaks.map(e=>e.period),[1,2,3]);
 const fmt=new Function(slice(matchSource,'function fdReportMinute(','function fdPendingMatches(')+';return fdReportMinute;')();assert.equal(fmt({minute:105,addedMinute:2}),'105+2');assert.equal(fmt({minute:45}),'45');
 console.log('Career report clock: first half, extra-time start and extra-time interval preserved');
}

{
 // Execute the real finish/preflight/pending consumer against a minimal weekly scheduler.
 const check=new Function('assert',`
 let S={year:2027,week:8,worldVersion:5,manager:{retired:false}},fdLive=null,fdPendingMatch=null,fdSpatialCupIdentity=null,fdSpatialStrict=false;
 let pair=[1,2],cup={round:2,pair:[1,2]},applied=[],alerts=[],advances=0,skip=false,fail=false,fdExactResult=null,message='',saved=[],invalidations=0,bad=false,late=false,transportFail=false,rollover=false; const invalidateRoster=()=>invalidations++,valid=()=>!bad;let save=()=>{if(transportFail)throw Error('transport failed');saved.push(JSON.stringify(S))};
 const me=()=>({id:1}),fdLeagueFixtureNow=()=>pair,fdSpatialCupFixture=()=>cup,fdPriorClose=()=>{},render=()=>{},alert=x=>alerts.push(x),console={error(){}};
 function fdCreateMatch(a,b){return {a:a.id,b:b.id,finished:true,engineModel:'legacy'}}
 function fdSpatialLeagueResult(){return null}function fdRunMatch(m){return m}
 function fdApplyMatch(m){S.result=m.engineModel;fdExactResult=m;if(fail)throw Error('writer failed');applied.push(m)}
 function advance(){advances++;S.manager.cash=(S.manager.cash||0)+100;save();if(!skip)fdMatchBase({id:1},{id:2});if(rollover){S.year++;S.week=1}else S.week++;save();if(late)throw Error('late render failure')}
 `+slice(matchSource,'function fdPendingMatches(','function fdSpatialOpenLive(')+slice(matchSource,'function fdLiveCancel(','const fdPriorAdvance=')+`
 const result=(extra={})=>({a:1,b:2,year:S.year,week:S.week,finished:true,engineModel:'spatial-v1',...extra});
 fdLive=result();const first=fdLive;assert(fdLiveFinish());assert.equal(applied.length,1);assert(applied[0]===first);assert.equal(fdPendingMatch,null);assert.equal(fdLive,null);assert(!fdLiveFinish());assert.equal(advances,1);assert.equal(saved.length,1);assert.equal(saved[0],JSON.stringify(S));
 fdLive=result();pair=[2,1];assert(!fdLiveFinish());assert.equal(advances,1);assert.equal(applied.length,1);assert.equal(alerts.length,1);pair=[1,2];
 fdLive=result();S.manager.retired=true;assert(!fdLiveFinish());assert.equal(advances,1);S.manager.retired=false;
 fdLive=result({cupId:'cup',cupRound:2});fdSpatialCupIdentity={id:'cup',round:2};assert(fdLiveFinish());assert.equal(applied.length,2);assert.equal(applied[1].cupId,'cup');fdSpatialCupIdentity=null;
 const beforeFailure=JSON.stringify(S),beforeWrites=saved.length,priorExact=fdExactResult;
 fdLive=result();skip=true;assert(!fdLiveFinish());assert.equal(fdPendingMatch,null);assert.equal(alerts.length,3);assert.equal(JSON.stringify(S),beforeFailure);assert.equal(saved.length,beforeWrites);assert.equal(fdExactResult,priorExact);
 fdLive=result();fdSpatialStrict=true;let rejected=false;try{fdLiveFinish()}catch(e){rejected=true}assert(rejected);assert.equal(fdPendingMatch,null);skip=false;
 fdLive=result();fail=true;rejected=false;try{fdLiveFinish()}catch(e){rejected=true}assert(rejected);assert.equal(fdPendingMatch,null);assert.equal(applied.length,2);assert.equal(JSON.stringify(S),beforeFailure);assert.equal(saved.length,beforeWrites);
 fail=false;fdSpatialStrict=false;bad=true;fdLive=result();assert(!fdLiveFinish());assert.equal(JSON.stringify(S),beforeFailure);assert.equal(saved.length,beforeWrites);bad=false;
 late=true;fdLive=result();assert(!fdLiveFinish());assert.equal(JSON.stringify(S),beforeFailure);assert.equal(saved.length,beforeWrites);late=false;assert(invalidations>=5);
 S.week=52;rollover=true;fdLive=result();assert(fdLiveFinish());assert.equal(S.year,2028);assert.equal(S.week,1);assert.equal(saved.length,beforeWrites+1);rollover=false;
 transportFail=true;fdLive=result();assert(!fdLiveFinish());assert.equal(S.week,2);assert.equal(saved.length,beforeWrites+1);assert.equal(fdPendingMatch,null);
 `);check(assert);console.log('Live save receipt: exact league/cup fixture, single consumption, stale/retired guard, missing-consumption and writer-error detection passed');
}

console.log('Solo live transaction: deferred single save, missing/writer/late/validation rollback, season transition and separate transport failure passed');

{
 const gate=new Function('assert',`
 let S={worldVersion:5,manager:{retired:false}},fdLive=null,fdPendingMatch=null,renders=0,stored=null;
 const localStorage={getItem:()=>stored,setItem:(k,v)=>{stored=v}};
 const render=()=>renders++;
 `+slice(matchSource,'// Development-only session switch.','function fdSpatialLeagueResult(')+`
 assert(!fdSpatialCareerEnabled);const raw=JSON.stringify(S);assert(fdSpatialCareerPanel().includes('Fiziksel motoru dene'));assert(fdSpatialCareerToggle());assert(fdSpatialCareerEnabled);assert(fdSpatialCareerPanel().includes('Klasik motora dön'));assert.equal(JSON.stringify(S),raw);assert.equal(renders,1);assert.equal(stored,'physical');assert(fdSpatialReadPreference());
 fdLive={};assert(!fdSpatialCareerToggle());fdLive=null;fdPendingMatch={};assert(!fdSpatialCareerToggle());fdPendingMatch=null;
 S.fdShared=true;assert(!fdSpatialCareerToggle());assert.equal(fdSpatialCareerPanel(),'');S.fdShared=false;S.worldVersion=4;assert(!fdSpatialCareerToggle());S.worldVersion=5;S.manager.retired=true;assert(!fdSpatialCareerToggle());S.manager.retired=false;assert(fdSpatialCareerToggle());assert(!fdSpatialCareerEnabled);assert.equal(renders,2);assert.equal(stored,'classic');assert(!fdSpatialReadPreference());
 `);gate(assert);console.log('Motor choice: persistent explicit browser preference, immutable save and shared/legacy/live guards passed');
}

{
 const check=new Function('assert',`
 let S={worldVersion:5,clubs:[{id:1},{id:2}],players:[{id:11,club:1,fitness:70,injury:2},{id:21,club:2,fitness:90,injury:0}]},fdCompetitionContext='league',invalidations=0,fail=false;
 const club=id=>S.clubs.find(c=>c.id===id),roster=id=>S.players.filter(p=>p.club===id),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=()=>10,invalidateRoster=()=>invalidations++;
 function fdCreateMatch(a,b){a.fdStaff=[{name:'lazy'}];b.fdCoach={rating:80};S.fdInstructions={press:'normal'};if(fail)throw Error('kickoff failed');return {sides:[{id:a.id,fitness:roster(a.id)[0].fitness},{id:b.id}]}}
 `+slice(matchSource,'function fdLivePrepare(','function fdLiveStartFixture(')+`
 const career=S,before=JSON.stringify(S),m=fdLivePrepare([1,2],{id:'cup',name:'Cup',round:3});
 assert(S===career);assert.equal(JSON.stringify(S),before);assert.equal(fdCompetitionContext,'league');assert.equal(m.recovery[11][0],80);assert.equal(m.recovery[11][1],1);assert.equal(m.cupRound,3);assert.equal(invalidations,2);
 fail=true;let rejected=false;try{fdLivePrepare([1,2],null)}catch(e){rejected=true}assert(rejected);assert(S===career);assert.equal(JSON.stringify(S),before);assert.equal(invalidations,4);
 `);check(assert);console.log('Kickoff isolation: lazy staff and tactic writes cannot mutate solo career, even on preparation error');
}
