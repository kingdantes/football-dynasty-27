'use strict';
// v2.19 staging: pure finished-match projection, never calls advance/fdApplyMatch or save.
const FDSpatialCareer=(()=>{
 const clone=x=>JSON.parse(JSON.stringify(x));
 const stats=['goals','shots','onTarget','xg','fouls','yellows','reds','corners','saves','passes','completed','assists','xa','offsides','tackles','interceptions','penalties','freeKicks'];
 const count=['goals','assists','yellow','red','minutes','shots','onTarget','passes','completed','tackles','saves','xg','xa'];
 function project(match,state,live=false){
  if(!match||match.minute!==0||match.finished||(!live&&match.interactive)||!Array.isArray(match.sides)||match.sides.length!==2)throw Error('Expected fresh noninteractive match');
  if(!state?.finished||state.half!==2||state.knockout||state.shootout||state.careerEvents.some(e=>e.type==='abandoned'))throw Error('Expected completed regulation match');
  if(state.teams.some((t,i)=>t.id!==match.sides[i].id)||state.score.some((v,i)=>v!==state.stats[i].goals))throw Error('Team/result mismatch');
  const out=clone(match);out.minute=90;out.finished=true;out.telemetry=null;out.events=[];out.shotLog=[];out.shotsTruncated=state.shotsTruncated;
  const total=state.possessionSeconds[0]+state.possessionSeconds[1],share=total?Math.round(90*state.possessionSeconds[0]/total):45;
  for(let team=0;team<2;team++){
   const side=out.sides[team],q=state.stats[team],rows=Object.entries(state.performance).filter(([,r])=>r.team===team);
   for(const k of stats){if(!Number.isFinite(q[k])||q[k]<0)throw Error('Invalid team stat '+k);side[k]=q[k]}
   side.freekicks=side.freeKicks;side.possession=team===0?share:90-share;side.clock=90;side.subs=state.substitutions[team].count;side.subWindows=state.substitutions[team].windows;
   // Apply substitutions to the original slot identity, including dismissed players.
   for(const event of state.careerEvents.filter(e=>e.team===team&&e.type==='substitution')){
    const slot=side.line.indexOf(event.out);if(slot<0||!side.bench.includes(event.player))throw Error('Invalid substitution chain');side.line[slot]=event.player;
   }
   for(const [key,r] of rows){
    const p=side.players[r.id];if(!p||key!==team+':'+r.id)throw Error('Unknown actor');
    Object.assign(p,{used:true,started:r.started,minutes:Math.min(90,Math.max(1,Math.ceil(r.seconds/60))),fitness:r.fitness,goals:r.goals,assists:r.assists,yellow:r.yellows,red:r.reds?1:0,injury:r.injuryLevel?1:0,shots:r.shots,onTarget:r.onTarget,passes:r.passes,completed:r.completed,tackles:r.tackles,saves:r.saves,xg:r.xg,xa:r.xa});
    for(const k of count)if(!Number.isFinite(p[k])||p[k]<0)throw Error('Invalid player stat '+k);
   }
   for(const k of ['shots','onTarget','passes','completed','assists','saves','tackles','xg','xa'])if(Math.abs(rows.reduce((n,[,r])=>n+r[k],0)-q[k])>1e-6)throw Error('Ledger mismatch '+k);
   if(side.goals!==state.score[team]||side.onTarget>side.shots||side.completed>side.passes||side.assists>side.goals)throw Error('Invalid result');
  }
  const name=(team,id)=>out.sides[team]?.players[id]?.name||'';
  for(const e of state.careerEvents){
   if(out.events.length>=170)break;
   const team=e.type==='goal'?e.scoringTeam:e.team;if(team!==0&&team!==1){if(e.type==='halfTime')out.events.push({minute:45,team:out.sides[0].id,kind:'half',player:'',detail:'Devre arası'});continue}
   const minute=Math.min(90,Math.max(1,Math.ceil(e.second/60)-(e.second>2700?Math.round(state.clock.firstExtra/300):0)));
   out.events.push({minute,team:out.sides[team].id,kind:e.type==='substitution'?'sub':e.type,player:name(e.team,e.player),detail:e.type==='goal'?(e.team!==team?'Kendi kalesine':e.assist!==null&&e.assist!==undefined?'Asist: '+name(team,e.assist):''):e.type==='red'&&e.secondYellow?'İkinci sarı kart':e.type==='substitution'?name(team,e.out):''});
  }
  out.shotLog=state.shotRecords.map(r=>({minute:r.minute,team:out.sides[r.team].id,player:name(r.team,r.player),creator:r.creator===null?'':name(r.team,r.creator),kind:r.kind,xg:r.xg,on:r.on,goal:r.goal,x:r.x,y:r.y}));
  return out
 }
 function seedFor(m){let hash=2166136261;for(const v of [m.year,m.week,m.a,m.b]){hash=Math.imul(hash^(Number(v)>>>0),16777619)}return hash>>>0}
 function simulate(match,engine,seed=1,options={}){
  if(match?.minute!==0||match.finished||match.interactive)throw Error('Expected fresh noninteractive match');
  const s=engine.fromMatch(match,seed,options);while(!s.finished&&s.tick<33000){engine.step(s);if(s.halfTime)engine.resume(s)}
  return project(match,s)
 }
 // Live session owns a copied match and one physical state; completion is single-use.
 function liveSession(match,engine){
  if(!match?.interactive||match.minute!==0||match.finished||!match.sides.some(s=>s.mine))throw Error('Expected fresh interactive manager match');
  const snapshot=clone(match),state=engine.fromMatch(snapshot,seedFor(snapshot));let phase='open';
  return Object.freeze({state,phase:()=>phase,cancel(){if(phase!=='open')return false;phase='cancelled';return true},finish(isCurrent){
   if(phase!=='open'||typeof isCurrent!=='function'||!isCurrent())throw Error('Stale or closed live match');
   const result=project(snapshot,state,true);phase='completed';return result
  }});
 }
 return Object.freeze({project,simulate,seedFor,liveSession});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FDSpatialCareer;
