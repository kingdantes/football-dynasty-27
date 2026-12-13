'use strict';
// v2.19 staging: pure finished-match projection, never calls advance/fdApplyMatch or save.
const FDSpatialCareer=(()=>{
 const clone=x=>JSON.parse(JSON.stringify(x));
 const stats=['goals','shots','onTarget','xg','fouls','yellows','reds','corners','saves','passes','completed','assists','xa','offsides','tackles','interceptions','penalties','freeKicks'];
 const count=['goals','assists','yellow','red','minutes','shots','onTarget','passes','completed','tackles','saves','xg','xa'];
 function project(match,state,live=false,engine=null){
  if(!match||match.minute!==0||match.finished||(!live&&match.interactive)||!Array.isArray(match.sides)||match.sides.length!==2)throw Error('Expected fresh noninteractive match');
  if(!state?.finished||![2,4].includes(state.half)||(!state.knockout&&(state.half!==2||state.shootout))||state.careerEvents.some(e=>e.type==='abandoned'))throw Error('Expected completed match');
  if(state.knockout&&(![0,1].includes(state.winner)||(state.score[0]===state.score[1]&&(!state.shootout||state.shootout.winner!==state.winner||state.shootout.score[state.winner]<=state.shootout.score[1-state.winner]))))throw Error('Unresolved knockout');
  if(state.teams.some((t,i)=>t.id!==match.sides[i].id)||state.score.some((v,i)=>v!==state.stats[i].goals))throw Error('Team/result mismatch');
  const duration=state.half===4?120:90;const out=clone(match);out.minute=duration;out.engineModel='spatial-v1';out.extraTime=duration===120;out.finished=true;out.telemetry=null;out.events=[];out.shotLog=[];out.shotsTruncated=state.shotsTruncated;
  const total=state.possessionSeconds[0]+state.possessionSeconds[1],share=total?Math.round(90*state.possessionSeconds[0]/total):45;
  for(let team=0;team<2;team++){
   const side=out.sides[team],q=state.stats[team],rows=Object.entries(state.performance).filter(([,r])=>r.team===team);
   for(const k of stats){if(!Number.isFinite(q[k])||q[k]<0)throw Error('Invalid team stat '+k);side[k]=q[k]}
   side.freekicks=side.freeKicks;side.possession=team===0?share:90-share;side.clock=duration;side.subs=state.substitutions[team].count;side.subWindows=state.substitutions[team].windows;
   // Apply substitutions to the original slot identity, including dismissed players.
   for(const event of state.careerEvents.filter(e=>e.team===team&&e.type==='substitution')){
    const slot=side.line.indexOf(event.out);if(slot<0||!side.bench.includes(event.player))throw Error('Invalid substitution chain');side.line[slot]=event.player;
   }
   for(const [key,r] of rows){
    const p=side.players[r.id];if(!p||key!==team+':'+r.id)throw Error('Unknown actor');
    Object.assign(p,{used:true,started:r.started,minutes:Math.min(duration,Math.max(1,Math.ceil(r.seconds/60))),fitness:r.fitness,goals:r.goals,assists:r.assists,yellow:r.yellows,red:r.reds?1:0,injury:r.injuryLevel===2?3:r.injuryLevel===1?1:0,shots:r.shots,onTarget:r.onTarget,passes:r.passes,completed:r.completed,tackles:r.tackles,saves:r.saves,xg:r.xg,xa:r.xa});
    // The final rating is calculated from the same physical ledger shown to the manager.
    if(engine&&typeof engine.playerRating==='function'){const rating=engine.playerRating(r,true);if(!Number.isFinite(rating)||rating<3||rating>10)throw Error('Invalid player rating');p.matchRating=rating;}
    for(const k of count)if(!Number.isFinite(p[k])||p[k]<0)throw Error('Invalid player stat '+k);
   }
   for(const k of ['shots','onTarget','passes','completed','assists','saves','tackles','xg','xa'])if(Math.abs(rows.reduce((n,[,r])=>n+r[k],0)-q[k])>1e-6)throw Error('Ledger mismatch '+k);
   if(side.goals!==state.score[team]||side.onTarget>side.shots||side.completed>side.passes||side.assists>side.goals)throw Error('Invalid result');
  }
  const name=(team,id)=>out.sides[team]?.players[id]?.name||'';
  for(const e of state.careerEvents){
   if(out.events.length>=170)break;
   const team=e.type==='goal'?e.scoringTeam:e.team;if(team!==0&&team!==1){if(e.type==='halfTime'||e.type==='extraTime')out.events.push({minute:e.minute??45,period:e.period,addedMinute:e.addedMinute||0,team:out.sides[0].id,kind:'half',player:'',detail:e.type==='extraTime'?'Uzatma başlıyor':e.period===3?'Uzatma devre arası':'Devre arası'});continue}
   const minute=Math.min(duration,Math.max(1,e.minute??Math.ceil(e.second/60)));
   out.events.push({minute,period:e.period,addedMinute:e.addedMinute||0,team:out.sides[team].id,kind:e.type==='substitution'?'sub':e.type,player:name(e.team,e.player),detail:e.type==='goal'?(e.team!==team?'Kendi kalesine':e.assist!==null&&e.assist!==undefined?'Asist: '+name(team,e.assist):''):e.type==='red'&&e.secondYellow?'İkinci sarı kart':e.type==='substitution'?name(team,e.out):''});
  }
  out.shotLog=state.shotRecords.map(r=>({minute:r.minute,period:r.period,addedMinute:r.addedMinute||0,team:out.sides[r.team].id,player:name(r.team,r.player),creator:r.creator===null?'':name(r.team,r.creator),kind:r.kind,xg:r.xg,on:r.on,goal:r.goal,x:r.x,y:r.y}));
  if(state.knockout){out.knockoutWinner=out.sides[state.winner].id;if(state.shootout){const q=state.shootout;out.shootout={scores:q.score.slice(),winner:out.knockoutWinner,kicks:q.kicks.map(k=>({side:out.sides[k.team].id,name:name(k.team,k.player),goal:k.result==='goal',result:k.result,round:k.round}))}}}
  return out
 }
 function seedFor(m){let hash=2166136261;for(const v of [m.year,m.week,m.a,m.b]){hash=Math.imul(hash^(Number(v)>>>0),16777619)}return hash>>>0}
 function simulate(match,engine,seed=1,options={}){
  if(match?.minute!==0||match.finished||match.interactive)throw Error('Expected fresh noninteractive match');
  const s=engine.fromMatch(match,seed,options);while(!s.finished&&s.tick<44000){if(s.shootout){if(s.shootout.kicks.length>=120||!engine.shootoutKick(s))break}else{engine.step(s);if(s.halfTime&&!s.shootout)engine.resume(s)}}
  return project(match,s,false,engine)
 }
 // Live session owns a copied match and one physical state; completion is single-use.
 function liveSession(match,engine){
  if(!match?.interactive||match.minute!==0||match.finished||!match.sides.some(s=>s.mine))throw Error('Expected fresh interactive manager match');
  const snapshot=clone(match),state=engine.fromMatch(snapshot,seedFor(snapshot),{knockout:!!snapshot.cupId});let phase='open';
  return Object.freeze({state,phase:()=>phase,cancel(){if(phase!=='open')return false;phase='cancelled';return true},finish(isCurrent){
   if(phase!=='open'||typeof isCurrent!=='function'||!isCurrent())throw Error('Stale or closed live match');
   const result=project(snapshot,state,true,engine);phase='completed';return result
  }});
 }
 return Object.freeze({project,simulate,seedFor,liveSession});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FDSpatialCareer;
