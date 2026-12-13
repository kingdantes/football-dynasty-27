'use strict';
// v2.19 development: experimental spatial kernel. Not the live career result engine.
// Units: metres, seconds. Fixed step; no DOM, wall clock, Math.random or save mutations.
const FDSpatial=(()=>{
 const W=105,H=68,DT=.2,GOAL=7.32,HALF=13500,FULL=27000,G=9.81;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),finite=(x,f)=>Number.isFinite(x)?x:f;
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 const norm=(x,y)=>{const d=Math.hypot(x,y);return d>1e-9?[x/d,y/d]:[0,0]};
 const outfield=p=>p.pos!=='GK';
 const defaultRole={GK:'GK',CB:'CD',LB:'FB',RB:'FB',DM:'AN',CM:'BBM',AM:'AP',LM:'W',RM:'W',LW:'W',RW:'W',ST:'AF'};
 // Depth in metres, inward fraction, defensive depth, press bias, pass risk, shooting and workload.
 const roles=Object.freeze({
 GK:[0,0,0,0,0,0,.85],SK:[0,0,0,0,.12,0,1],
 CD:[1,.05,-2,.8,-.25,.35,.9],BPD:[3,.05,-1,.9,.22,.45,1],
 FB:[4,-.08,-2,.9,-.1,.55,1.1],WB:[12,-.12,-4,1.05,.15,.8,1.25],
 AN:[-3,.10,-5,.95,-.25,.45,1],DLP:[-2,.08,-2,.8,.25,.65,1],
 BBM:[8,.12,-3,1.12,.04,1,1.25],AP:[5,.18,0,.85,.32,1,1],
 W:[7,-.18,-2,1,.12,1.05,1.15],IF:[10,.45,-1,1.05,.08,1.4,1.18],
 AF:[13,.06,2,.9,.10,1.5,1.1],TM:[6,.16,0,.8,-.1,1.2,.95],
 F9:[-7,.18,-1,.95,.27,1,1.1],PF:[8,.08,6,1.35,.04,1.15,1.3]
 });
 const roleProfile=p=>roles[p.role]||roles[defaultRole[p.pos]]||roles.BBM;
 function roleShape(p,attacking,ball,team){
  const [depth,inward,defDepth]=roleProfile(p),dir=p.dir,back=['CB','LB','RB','DM'].includes(p.pos),wide=['LB','RB','LM','RM','LW','RW'].includes(p.pos);
  const duty=p.duty==='attack'?3:p.duty==='defend'?-4:0,mentality=team.mentality==='attack'?2:team.mentality==='defense'?-2:0;
  const line=team.line==='high'?6:team.line==='low'||team.line==='deep'?-6:0;
  let x=p.ax+dir*((back?line:line*.35)+mentality*(back?.5:1)),y=p.ay;
  if(attacking){x+=dir*(depth+duty)*(.8+.02*p.anticipation)+(ball.x-W/2)*(back?.10:.18);y+=(H/2-y)*inward+(ball.y-y)*(wide?.05:.14)}
  else{x+=dir*(defDepth+duty*.4)+(ball.x-W/2)*(back?.14:.22);y+=(ball.y-y)*(back?.19:.13)}
  if(team.width==='high'&&wide)y=H/2+(y-H/2)*1.12;
  if(team.width==='low')y=H/2+(y-H/2)*.83;
  return {x:clamp(x,1,W-1),y:clamp(y,1,H-1)}
 }
 function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
 function emit(s,type,p,extra={}){if(s.performance&&p){const row=s.performance[p.key],fields={pass:'passes',receive:'receives',interception:'interceptions',tackle:'tackles',shot:'shots',save:'saves',foul:'fouls',yellow:'yellows',red:'reds',offside:'offsides',cross:'crosses',longBall:'longBalls',header:'headers',aerialWon:'aerialsWon',parry:'parries',block:'blocks',recover:'recoveries',duelWon:'duelsWon',shield:'shields',injury:'injuries'};if(row&&fields[type])row[fields[type]]++;if(type==='receive'&&s.performance[extra.from]){s.performance[extra.from].completed++;const key=extra.from+'>'+p.key;if(s.connections)s.connections[key]=(s.connections[key]||0)+1}if(type==='goal'&&row&&extra.scoringTeam===p.team)row.goals++;}const e={second:Math.round(s.tick*DT*10)/10,...eventClock(s),type,team:p?.team??null,player:p?.id??null,...extra};s.events.push(e);if(s.events.length>512)s.events.shift();if(['goal','yellow','red','injury','substitution','halfTime','extraTime','fullTime','abandoned'].includes(type))s.careerEvents.push(e);return e}
 function skill(p,k){return clamp(finite(p[k],10),1,20)}
 function speed(p){return (4.9+.17*skill(p,'acceleration'))*(.60+.40*clamp(p.fitness/100,0,1))*(p.injuryLevel===2?.48:p.injuryLevel===1?.82:1)}
 function passError(p,distance,pressure){const cohesion=clamp(finite(p.formationFamiliarity,50),0,100),factor=1-(cohesion-50)*.0012;return clamp(((21-skill(p,'passing'))*.055+distance*(21-skill(p,'passing'))*.0018+Math.max(0,5-pressure)*(21-skill(p,'composure'))*.022)*factor,.12,3.8)}
 function shotSpread(p,distance,pressure){return clamp(7.2+(20-skill(p,'finishing'))*.62+distance*.21+Math.max(0,5-pressure)*(21-skill(p,'composure'))*.075,5.5,26)}
 // Experimental pre-shot xG: geometry and defensive context, independent of shooter skill and outcome.
 function chanceQuality(s,p,delivery='ground',setPiece=null){
  if(setPiece==='penalty')return .76;
  const gx=attackEnd(s,p.team),g={x:gx,y:H/2},d=dist(p,g),dx=Math.max(.1,Math.abs(gx-p.x)),angle=Math.atan2(H/2+GOAL/2-p.y,dx)-Math.atan2(H/2-GOAL/2-p.y,dx);
  const defenders=s.players.filter(q=>q.team!==p.team&&q.pos!=='GK'),near=Math.min(8,...defenders.map(q=>dist(p,q))),blocks=defenders.filter(q=>(q.x-p.x)*p.dir>0&&Math.abs(gx-q.x)<dx&&segmentDistance(q,p,g)<1.5).length;
  const keeper=s.players.find(q=>q.team!==p.team&&q.pos==='GK'),keeperFactor=keeper?1+clamp(Math.abs(keeper.y-H/2)/12,0,.5):1.65;
  const base=.32*Math.exp(-d/11)*Math.min(2.0,angle/.48)*(.55+.45*Math.min(1,near/4))*Math.pow(.76,Math.min(4,blocks))*keeperFactor;
  return Math.round(clamp(base*(delivery==='header'?.72:1)*(setPiece==='freeKick'?.7:1),.005,.88)*1000)/1000;
 }
 function tackleChance(defender,carrier){return clamp(.075+(skill(defender,'tackling')-skill(carrier,'control'))*.006+(skill(defender,'anticipation')-skill(carrier,'dribbling'))*.004+(skill(defender,'strength')-skill(carrier,'balance'))*.002,.012,.22)}
 function contactFoulRisk(defender,carrier,style,inBox=false){const base=clamp(.15+(style==='hard'?.12:style==='easy'?-.07:0)+(skill(carrier,'dribbling')-skill(defender,'tackling'))*.012,.05,.42);return base*(inBox?(style==='hard'?.45:style==='easy'?.12:.18):1)*(defender.yellow?(style==='hard'?.88:.70):1)}
 // Most contact fouls are careless; reckless/violent challenges are a smaller tail.
 function challengeSeverity(defender,style,roll){const exponent=style==='hard'?1.2:style==='easy'?2.7:2.0;return clamp(Math.pow(clamp(roll,0,1),exponent)+(10-skill(defender,'tackling'))*.004+(100-finite(defender.fitness,90))*.0005-(defender.yellow?.05:0),0,1)}
 function reactionRadius(p,kind){return kind==='shot'&&p.pos==='GK'?1.35+.052*clamp(finite(p.reflexes,skill(p,'anticipation')),1,20)+.035*skill(p,'positioning'):p.pos==='GK'?1.5:.73+.032*skill(p,'control')}
 function decisionDelay(p,tempo){return Math.round(clamp((tempo==='high'?7:tempo==='low'?13:10)+(10-skill(p,'decision'))*.23,4,16))}
 function positionFit(p,pos){if(pos===p.pos)return 1;if(pos==='GK'||p.pos==='GK')return 0;return clamp(finite(p.positionFits?.[pos],p.eligiblePositions?.includes(pos)?.72:.35),0,1)}
 function makeActor(p,i,club,dir,ax,ay){const key=i+':'+p.id,t={id:club},familiarity=clamp(finite(p.familiarity,1),0,1),effective=k=>clamp(skill(p,k)*(.65+.35*familiarity),1,20);return {key,id:p.id,team:i,club:t.id,dir,pos:p.pos,naturalPos:p.naturalPos||p.pos,familiarity,formationFamiliarity:clamp(finite(p.formationFamiliarity,50),0,100),role:Object.hasOwn(roles,p.role)?p.role:defaultRole[p.pos]||'BBM',duty:['defend','support','attack'].includes(p.duty)?p.duty:'support',ax,ay,x:ax,y:ay,vx:0,vy:0,fitness:clamp(finite(p.fitness,90),0,100),acceleration:skill(p,'acceleration'),passing:effective('passing'),vision:effective('vision'),control:effective('control'),dribbling:effective('dribbling'),decision:effective('decision'),finishing:effective('finishing'),tackling:effective('tackling'),anticipation:effective('anticipation'),positioning:effective('positioning'),reflexes:clamp(finite(p.reflexes,skill(p,'anticipation')),1,20),handling:clamp(finite(p.handling,skill(p,'control')),1,20),oneOnOne:clamp(finite(p.oneOnOne,10),1,20),aerialCommand:clamp(finite(p.aerialCommand,skill(p,'anticipation')),1,20),rushingOut:clamp(finite(p.rushingOut,10),1,20),strength:skill(p,'strength'),balance:skill(p,'balance'),heading:effective('heading'),setpiece:effective('setpiece'),composure:effective('composure'),workrate:skill(p,'workrate'),ability:clamp(finite(p.ability,60),1,100),yellow:0,injuryLevel:0,enteredTick:0}}
 function performanceRow(p,started=false){return {id:p.id,team:p.team,pos:p.pos,started,seconds:0,heat:Array(48).fill(0),distance:0,possessionSeconds:0,passes:0,completed:0,receives:0,interceptions:0,tackles:0,shots:0,onTarget:0,xg:0,bigChances:0,assists:0,keyPasses:0,xa:0,throughBalls:0,throughCompleted:0,cutbacks:0,saves:0,goals:0,fouls:0,yellows:0,reds:0,offsides:0,crosses:0,longBalls:0,headers:0,aerialsWon:0,parries:0,blocks:0,recoveries:0,duelsWon:0,shields:0,injuries:0,injuryLevel:0,fitness:p.fitness}}
 function create(teams,seed=1,options={}){
  if(!Array.isArray(teams)||teams.length!==2||teams[0].id===teams[1].id)throw Error('Two distinct teams required');
  const players=[],seen=new Set();
  for(let i=0;i<2;i++){
   const t=teams[i],dir=i===0?1:-1;
   if(!Array.isArray(t.players)||t.players.length<1||t.players.length>11)throw Error('Invalid active squad');
   for(const p of t.players){
    const key=i+':'+p.id;
    if(!Number.isInteger(p.id)||seen.has(key)||!Number.isFinite(p.x)||!Number.isFinite(p.y))throw Error('Invalid actor');
    seen.add(key);const ax=clamp(p.x,1,W-1),ay=clamp(p.y,1,H-1);
    players.push(makeActor({...p,formationFamiliarity:t.formationFamiliarity},i,t.id,dir,ax,ay));
   }
  }
  const s={tick:0,half:1,knockout:options.knockout===true,shootout:null,winner:null,clock:{added:options.addedTime===true,start:0,stopped:0,announced:null,firstExtra:0},advantage:null,finished:false,halfTime:false,dismissed:[],replaced:[],performance:Object.fromEntries(players.map(p=>[p.key,performanceRow(p,true)])),possessionSeconds:[0,0],connections:{},transition:{team:null,tick:0,origin:52.5,kind:'restart'},coachLog:[],restartSerial:0,substitutions:teams.map(t=>({count:0,windows:0,lastTick:null,lastWindow:null,bench:(t.bench||[]).map(p=>({...p,eligiblePositions:Array.isArray(p.eligiblePositions)?p.eligiblePositions.slice():[p.pos]})),used:[]})),seed:seed>>>0,teams:teams.map(t=>({id:t.id,formationFamiliarity:clamp(finite(t.formationFamiliarity,50),0,100),mentality:['attack','defense'].includes(t.mentality)?t.mentality:'balanced',press:t.press||'normal',width:t.width||'normal',line:t.line||'normal',build:t.build||'mixed',tempo:t.tempo||'normal',marking:t.marking||'zonal',tackle:t.tackle||'normal',autoSubs:t.autoSubs===true,autoTactics:t.autoTactics===true,coachTick:0,priorities:Object.fromEntries(['penalty','freekick','corner'].map(k=>[k,[...new Set((Array.isArray(t.priorities?.[k])?t.priorities[k]:[]).filter(Number.isInteger))].slice(0,3)]))})),players,score:[0,0],stats:[0,1].map(()=>({passes:0,completed:0,interceptions:0,tackles:0,shots:0,xg:0,bigChances:0,assists:0,keyPasses:0,xa:0,throughBalls:0,throughCompleted:0,cutbacks:0,onTarget:0,saves:0,goals:0,fouls:0,yellows:0,reds:0,penalties:0,corners:0,freeKicks:0,throws:0,offsides:0,crosses:0,longBalls:0,headers:0,aerialsWon:0,parries:0,blocks:0,recoveries:0,duelsWon:0,shields:0,injuries:0,advantages:0})),ball:{x:W/2,y:H/2,z:0,vz:0,vx:0,vy:0,owner:null,flight:null},restart:null,events:[],careerEvents:[],shotRecords:[],shotsTruncated:false,decisionTick:0,possessedSince:0};
  kickoff(s,0,false);return s
 }
 function owner(s){return s.players.find(p=>p.key===s.ball.owner)||null}
 function take(s,p){if(s.lastPass?.to!==p.key)s.lastPass=null;const previous=s.transition.team;if(previous!==p.team){s.transition={team:p.team,tick:s.tick,origin:p.x,kind:previous===null?'restart':'turnover'};if(previous!==null)emit(s,'turnover',p,{lostTeam:previous})}s.ball.owner=p.key;s.ball.flight=null;s.ball.vx=0;s.ball.vy=0;s.ball.z=0;s.ball.vz=0;s.ball.x=p.x;s.ball.y=p.y;s.possessedSince=s.tick;s.decisionTick=s.tick+Math.round(clamp(9+(10-p.control)*.24,6,12))}
 function kickoff(s,team,record=true){
  for(const p of s.players){p.x=p.dir===1?Math.min(p.ax,W/2-1):Math.max(p.ax,W/2+1);p.y=p.ay;p.vx=0;p.vy=0}
  const p=s.players.filter(p=>p.team===team).sort((a,b)=>Number(a.pos==='GK')-Number(b.pos==='GK')||dist(a,{x:W/2,y:H/2})-dist(b,{x:W/2,y:H/2}))[0];
  p.x=W/2;p.y=H/2;s.lastPass=null;s.transition.team=null;take(s,p);s.restart=null;if(record)emit(s,'kickoff',p);
 }
 function attackEnd(s,team){return (team===0)===(s.half%2===1)?W:0}
 function pressers(s,carrier){
  if(!carrier)return new Set();
  const candidates=s.players.filter(p=>p.team!==carrier.team&&outfield(p)).map(p=>({p,d:dist(p,carrier),priority:dist(p,carrier)/Math.max(.6,roleProfile(p)[3])})).sort((a,b)=>a.priority-b.priority||a.p.id-b.p.id);
  const press=s.teams[1-carrier.team].press,rapid=s.transition.kind==='turnover'&&s.tick-s.transition.tick<=25,n=press==='high'?(rapid?3:2):press==='low'?0:1;
  const selected=[],central=candidates.filter(q=>q.p.pos==='CB').length;
  for(const q of candidates){if(selected.length>=n)break;if(q.d>=(press==='high'?27:18)||q.p.fitness<45)continue;
   // Keep at least one centre-back in cover when two or more are available.
   if(q.p.pos==='CB'&&central>=2&&selected.filter(r=>r.pos==='CB').length>=central-1)continue;
   selected.push(q.p)
  }return new Set(selected.map(q=>q.key));
 }
 function markingAssignments(s,carrier,press){
  const marks=new Map();if(!carrier||s.teams[1-carrier.team].marking!=='man')return marks;
  const defenders=s.players.filter(p=>p.team!==carrier.team&&['CB','LB','RB','DM'].includes(p.pos)&&!press.has(p.key));
  const threats=s.players.filter(p=>p.team===carrier.team&&outfield(p)&&p.key!==carrier.key);const used=new Set();
  for(const p of defenders){const q=threats.filter(q=>!used.has(q.key)&&dist(q,p)<19).sort((a,b)=>dist(a,p)-dist(b,p)||a.id-b.id)[0];if(q){used.add(q.key);marks.set(p.key,q)}}return marks
 }
 // Shape adjustments only: all actual movement continues through bounded acceleration.
 function transitionPhase(s,team){const z=s.transition;if(z.kind!=='turnover'||z.team===null||s.tick-z.tick>40)return 'settled';return z.team===team?'counter':'recover'}
 function pressTarget(s,p,carrier,press){
  const lead=.08+.025*p.anticipation,b=s.ball,ordered=[...press],rank=ordered.indexOf(p.key);
  if(rank<=0)return {x:clamp(b.x+(carrier?.vx||0)*lead,1,W-1),y:clamp(b.y+(carrier?.vy||0)*lead,1,H-1)};
  // Secondary presser protects a nearby passing lane rather than all chasing the carrier.
  const receivers=s.players.filter(q=>q.team===carrier?.team&&q.key!==carrier.key&&q.pos!=='GK').sort((a,b)=>dist(a,p)-dist(b,p)||a.id-b.id);
  const q=receivers[Math.min(rank-1,receivers.length-1)];
  if(!q)return {x:b.x,y:clamp(b.y+(p.y<b.y?-3:3),1,H-1)};
  return {x:clamp(b.x+(q.x-b.x)*.48,1,W-1),y:clamp(b.y+(q.y-b.y)*.48,1,H-1)}
 }
 function transitionShape(s,p,shape,own){
  const phase=transitionPhase(s,p.team),dir=p.dir,back=['CB','LB','RB','DM'].includes(p.pos),wide=['LB','RB','LM','RM','LW','RW'].includes(p.pos);
  const strength=clamp(1-(s.tick-s.transition.tick)/40,0,1),t=s.teams[p.team];
  let {x,y}=shape;
  if(phase==='counter'&&own&&p.duty!=='defend'&&!back){x+=dir*strength*(t.build==='direct'?9:5);if(wide&&p.role!=='IF')y+=(p.ay-y)*.4*strength}
  if(phase==='recover'&&!own){x-=dir*strength*(back?5:7);y+=(H/2-y)*strength*(back?.12:.20)}
  return {x:clamp(x,1,W-1),y:clamp(y,1,H-1)}
 }
 // Select one legal forward runner before movement.
 function runPlan(s,carrier){
  if(!carrier||carrier.pos==='GK'||carrier.vision<9)return null;const dir=carrier.dir,progress=q=>dir===1?q.x:W-q.x,ball=progress(carrier),line=s.players.filter(q=>q.team!==carrier.team).map(progress).sort((a,b)=>b-a)[1];
  if(!Number.isFinite(line)||ball<38||ball>88)return null;const counter=transitionPhase(s,carrier.team)==='counter';
  const rows=s.players.filter(q=>q.team===carrier.team&&q!==carrier&&['AF','PF','IF','W'].includes(q.role)&&q.duty!=='defend'&&q.fitness>=55&&!offside(s,carrier,q,q.x)).map(q=>{const gap=line-progress(q);return {q,gap,score:q.acceleration+q.anticipation+Math.min(12,gap)-Math.abs(q.y-carrier.y)*.16}}).filter(r=>r.gap>=1&&r.gap<=(counter?15:10)&&dist(r.q,carrier)<32).sort((a,b)=>b.score-a.score||a.q.id-b.q.id);
  if(!rows.length)return null;const q=rows[0].q;return {key:q.key,x:clamp(dir===1?Math.min(W-3,line+6):Math.max(3,W-line-6),1,W-1),y:clamp(q.y+(H/2-q.y)*(q.role==='W'?.08:.30),3,H-3)};
 }
 // A common zonal back line with a covering defender, computed before anyone moves.
 function defensivePlan(s,carrier,press){
  const plan=new Map();if(!carrier)return plan;
  const team=1-carrier.team,t=s.teams[team];if(t.marking!=='zonal')return plan;
  const backs=s.players.filter(p=>p.team===team&&['CB','LB','RB'].includes(p.pos)&&!press.has(p.key));if(!backs.length)return plan;
  const dir=backs[0].dir,progress=x=>dir===1?x:W-x,depth=progress(carrier.x),danger=depth<36;
  const shapes=backs.map(p=>({p,shape:roleShape(p,false,s.ball,t)})),avg=shapes.reduce((n,r)=>n+progress(r.shape.x),0)/shapes.length;
  const line=clamp(Math.min(avg,depth-(danger?4:2)),5,65),shift=clamp((carrier.y-H/2)*.26,-8,8);
  const centre=backs.filter(p=>p.pos==='CB').sort((a,b)=>Math.abs(a.ay-carrier.y)-Math.abs(b.ay-carrier.y)||a.id-b.id);
  const cover=centre.length>=2?centre[1]:centre[0];
  for(const {p,shape} of shapes){const ownDepth=p===cover&&danger?Math.max(3,line-3):line;
   const y=clamp(H/2+(p.ay-H/2)*(danger?.80:.92)+shift,2,H-2);
   plan.set(p.key,{x:dir===1?ownDepth:W-ownDepth,y:clamp(y*.8+shape.y*.2,2,H-2)})
  }return plan
 }
 function keeperTarget(s,p,carrier){
  const b=s.ball,dir=p.dir,goal=dir===1?0:W,depth=Math.abs(b.x-goal),own=carrier?.team===p.team,threat=carrier&&carrier.team!==p.team;
  let advance=p.role==='SK'?3+clamp(depth*.065,0,6):3+clamp(depth*.025,0,2);
  if(threat){const clear=s.players.filter(q=>q.team===p.team&&q.pos!=='GK').every(q=>Math.abs(q.x-goal)>depth+1);if(clear&&depth<22&&Math.abs(b.y-H/2)<15)advance=clamp(depth*(.36+(skill(p,'rushingOut')-10)*.006+(skill(p,'oneOnOne')-10)*.003),2.5,p.role==='SK'?8:6);}
  if(own&&p.role==='SK')advance=Math.max(advance,7);
  const x=goal+dir*advance;let y=clamp(H/2+(b.y-H/2)*advance/Math.max(advance+1,depth),H/2-8,H/2+8);
  const f=b.flight;if(f?.kind==='shot'&&f.team!==p.team&&b.vx*dir<0){
   const delay=Math.round(clamp(4-(p.anticipation-10)*.09-(clamp(finite(p.reflexes,p.anticipation),1,20)-10)*.06,1,5)),time=(x-b.x)/b.vx;
   if(s.tick-(f.launchTick??-100)>=delay&&time>=0&&time<2)y=clamp(b.y+b.vy*time,H/2-4.5,H/2+4.5)
  }
  // Claim a cross only when the keeper can reach the predicted landing point first.
  if(f?.kind==='pass'&&f.team!==p.team&&['cross','long'].includes(f.delivery)&&b.z>.4){
   const landing=(b.vz+Math.sqrt(Math.max(0,b.vz*b.vz+2*G*b.z)))/G;
   const travel=(1-Math.exp(-.045*landing))/.045;
   const point={x:b.x+b.vx*travel,y:b.y+b.vy*travel};
   const reach=speed(p)*Math.max(0,landing-.25);
   const rivalTime=Math.min(Infinity,...s.players.filter(q=>q.team!==p.team).map(q=>dist(q,point)/Math.max(1,speed(q))));
   const caution=.25+(20-skill(p,'aerialCommand'))*.035;
   if(landing>.25&&landing<2.5&&inPenaltyArea(s,p.team,point.x,point.y)&&dist(p,point)<=reach&&dist(p,point)/speed(p)+caution<rivalTime)return {x:clamp(point.x,1,W-1),y:clamp(point.y,1,H-1)};
  }
  return {x,y}
 }
 function target(s,p,carrier,press,marks=new Map(),run=null,defence=new Map()){
  const b=s.ball,t=s.teams[p.team],own=(carrier?.team??(b.flight?.kind==='pass'?b.flight.team:null))===p.team,dir=p.dir,wide=['LB','RB','LM','RM','LW','RW'].includes(p.pos),back=['CB','LB','RB','DM'].includes(p.pos);
  if(p.pos==='GK'&&carrier?.key!==p.key)return keeperTarget(s,p,carrier);
  if(carrier?.key===p.key){const near=s.players.filter(q=>q.team!==p.team).sort((a,b)=>dist(a,p)-dist(b,p))[0];const evade=near&&dist(p,near)<5?(p.y>=near.y?1:-1)*(2.4+.16*p.dribbling):0;return {x:clamp(p.x+dir*(back?5:9),1,W-1),y:clamp(p.y+evade,2,H-2)}}
  if(s.ball.flight?.kind==='pass'&&s.ball.flight.receiver===p.key)return {x:s.ball.flight.tx,y:s.ball.flight.ty};
  if(own&&run?.key===p.key)return {x:run.x,y:run.y};
   if(press.has(p.key))return pressTarget(s,p,carrier,press);
  const zone=defence.get(p.key);if(zone)return zone;
  const mark=marks.get(p.key);if(mark)return {x:clamp(mark.x-dir*(2.5-.065*p.positioning),1,W-1),y:clamp(mark.y,1,H-1)};
  let {x,y}=transitionShape(s,p,roleShape(p,own,b,t),own);
  if(own&&!back&&carrier&&dist(p,carrier)<38&&p.role!=='TM'){
   const candidates=[{x,y},{x:x+dir*3,y:y-4},{x:x+dir*3,y:y+4}],rivals=s.players.filter(q=>q.team!==p.team);
   const value=q=>Math.min(12,...rivals.map(r=>dist(r,q)))-Math.hypot(q.x-x,q.y-y)*.2+(wide&&p.role!=='IF'?-Math.abs(q.y-y)*.16:0);
   const best=candidates.sort((a,b)=>value(b)-value(a))[0];x=best.x;y=best.y
  }
  return {x:clamp(x,1,W-1),y:clamp(y,1,H-1)}
 }
 function move(p,t){
  const [dx,dy]=norm(t.x-p.x,t.y-p.y),d=dist(p,t),v=Math.min(speed(p),d/DT),ax=dx*v-p.vx,ay=dy*v-p.vy,[ux,uy]=norm(ax,ay),a=Math.min(Math.hypot(ax,ay),(2.4+.06*p.acceleration)*DT);
  p.vx+=ux*a;p.vy+=uy*a;
  const nx=clamp(p.x+p.vx*DT,1,W-1),ny=clamp(p.y+p.vy*DT,1,H-1);
  if(nx===1||nx===W-1)p.vx=0;if(ny===1||ny===H-1)p.vy=0;
  p.x=nx;p.y=ny
 }
 // A deterministic soft-contact solver operates on proposed positions, never teleports actors.
 // Corrections remain within each player's pre-step movement budget.
 function contactPositions(actors,prior,carrierKey=null){
  const ordered=actors.slice().sort((a,b)=>a.team-b.team||a.id-b.id),minimum=.88;
  for(let iteration=0;iteration<2;iteration++){
   for(let i=0;i<ordered.length;i++)for(let j=i+1;j<ordered.length;j++){
    const a=ordered[i],b=ordered[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=minimum)continue;
    const nx=d>1e-7?dx/d:1,ny=d>1e-7?dy/d:0,overlap=(minimum-d)*.5;
    const mass=q=>.8+.025*skill(q,'strength')+(q.key===carrierKey?.18:0),wa=mass(b)/(mass(a)+mass(b)),wb=1-wa;
    a.x-=nx*overlap*wa*2;a.y-=ny*overlap*wa*2;b.x+=nx*overlap*wb*2;b.y+=ny*overlap*wb*2;
   }
   for(const q of ordered){const old=prior.get(q.key);if(!old)continue;const dx=q.x-old.x,dy=q.y-old.y,d=Math.hypot(dx,dy),limit=old.speed*DT;if(d>limit){q.x=old.x+dx*limit/d;q.y=old.y+dy*limit/d}q.x=clamp(q.x,1,W-1);q.y=clamp(q.y,1,H-1)}
  }
  return actors
 }
 function shieldChance(carrier,defender){return clamp(.30+(skill(carrier,'strength')-skill(defender,'strength'))*.022+(skill(carrier,'balance')-skill(defender,'tackling'))*.014+(skill(carrier,'control')-10)*.012,.08,.78)}
 function segmentDistance(p,a,b){
  const dx=b.x-a.x,dy=b.y-a.y,z=dx*dx+dy*dy,t=z?clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/z,0,1):0;
  return Math.hypot(p.x-(a.x+dx*t),p.y-(a.y+dy*t))
 }
 function offside(s,p,q,tx){
  const dir=p.dir,goalX=x=>dir===1?x:W-x,def=s.players.filter(r=>r.team!==p.team).map(r=>goalX(r.x)).sort((a,b)=>b-a);
  return def.length>=2&&goalX(q.x)>W/2&&goalX(q.x)>Math.max(goalX(p.x),def[1])+0.15
 }
 function passOptions(s,p){
  const opponents=s.players.filter(q=>q.team!==p.team),dir=p.dir,style=s.teams[p.team].build;
  return s.players.filter(q=>q.team===p.team&&q.key!==p.key).map(q=>{
   const lead=.30+.025*p.vision,tx=clamp(q.x+q.vx*lead,1,W-1),ty=clamp(q.y+q.vy*lead,1,H-1),d=dist(p,{x:tx,y:ty}),lane=Math.min(20,...opponents.map(r=>segmentDistance(r,p,{x:tx,y:ty}))),space=Math.min(20,...opponents.map(r=>dist(r,{x:tx,y:ty}))),forward=(tx-p.x)*dir;
   const score=forward*((style==='direct'?1.05:.70)+roleProfile(p)[4]+(transitionPhase(s,p.team)==='counter'?.22:0))+lane*(3.05+.075*p.decision)+space*(.80+.025*p.vision)-d*(style==='short'?.65:.40)+q.control*.35+(q.role==='TM'?2:q.role==='DLP'||q.role==='AP'?1:0)+(q.pos==='GK'?-13:0)-(s.lastPass?.to===p.key&&s.lastPass.from===q.key&&s.tick-s.lastPass.tick<25?12:0);
   return {q,tx,ty,d,lane,score,offside:offside(s,p,q,tx)};
  }).filter(q=>q.d>=3&&q.d<=(style==='direct'?47:33)+p.vision*.5&&!q.offside).sort((a,b)=>b.score-a.score||a.q.id-b.q.id)
 }
 function throughOption(s,p,options){
  const rivals=s.players.filter(q=>q.team!==p.team),dir=p.dir,progress=q=>dir===1?q.x:W-q.x,line=rivals.map(progress).sort((a,b)=>b-a)[1];if(p.vision<11||!Number.isFinite(line))return null;
  return options.filter(o=>['AF','PF','IF','W'].includes(o.q.role)&&o.q.vx*dir>2&&progress(o.q)<=line+.15&&progress(o.q)>=line-9&&o.d>=7&&o.d<=32).map(o=>{const tx=clamp(o.q.x+dir*(3+.18*p.vision),2,W-2),ty=clamp(o.q.y+o.q.vy*.45,2,H-2),point={x:tx,y:ty},lane=Math.min(20,...rivals.map(q=>segmentDistance(q,p,point))),space=Math.min(20,...rivals.map(q=>dist(q,point)));return {...o,tx,ty,lane,space,score:o.score+lane*1.5+space}}).filter(o=>o.lane>1.4&&o.space>2.2&&(o.tx-p.x)*dir>5&&progress({x:o.tx})>line).sort((a,b)=>b.score-a.score||a.q.id-b.q.id)[0]||null;
 }
 function recordReception(s,p,f){s.stats[f.team].completed++;s.lastPass={from:f.from,to:p.key,tick:s.tick};emit(s,'receive',p,{from:f.from});if(f.delivery==='through'){s.stats[f.team].throughCompleted++;if(s.performance[f.from])s.performance[f.from].throughCompleted++}}
 function shotCreator(s,p,setPiece,xg){const pass=s.lastPass;if(setPiece||!pass||pass.to!==p.key||s.tick-pass.tick>50||pass.from===p.key||s.performance[pass.from]?.team!==p.team)return null;const row=s.performance[pass.from];row.keyPasses++;row.xa+=xg;s.stats[p.team].keyPasses++;s.stats[p.team].xa+=xg;return pass.from}
 function awardAssist(s,f,team){if(f.kind!=='shot'||f.team!==team||!f.assistFrom||f.assistFrom===f.from||s.performance[f.assistFrom]?.team!==team)return null;s.performance[f.assistFrom].assists++;s.stats[team].assists++;return s.performance[f.assistFrom].id}
 // Lofted delivery uses a ballistic vertical trajectory with bounded launch time.
 function loft(distance,delivery){const duration=clamp(distance/(delivery==='cross'?15:19),1.05,2.9);return {duration,vz:G*duration/2}}
 function ballHeight(b,t){return Math.max(0,finite(b.z,0)+finite(b.vz,0)*t-G*t*t/2)}
 function aerialReach(p){return p.pos==='GK'?2.65+.035*clamp(finite(p.aerialCommand,skill(p,'anticipation')),1,20):1.65+.045*skill(p,'heading')}
 function kick(s,p,tx,ty,kind,receiver=null,delivery='ground',height=0,setPiece=null){
  if(kind==='pass'){tx=clamp(tx,1.2,W-1.2);ty=clamp(ty,1.2,H-1.2)}const [dx,dy]=norm(tx-p.x,ty-p.y),distance=Math.hypot(tx-p.x,ty-p.y),air=delivery==='cross'||delivery==='longBall',arc=air?loft(distance,delivery):null,v=arc?distance/arc.duration:kind==='shot'?24:14+.25*p.passing;
  s.ball.owner=null;s.ball.x=p.x;s.ball.y=p.y;s.ball.z=height;s.ball.vz=arc?arc.vz:0;s.ball.vx=dx*v;s.ball.vy=dy*v;s.ball.flight={kind,team:p.team,from:p.key,receiver,tx,ty,delivery,remaining:distance/Math.max(.1,v)+.25,launchTick:s.tick,setPiece,controlledDelivery:kind==='pass'};
  if(kind==='pass'){s.ball.flight.offsideKeys=s.players.filter(q=>q.team===p.team&&q.key!==p.key&&offside(s,p,q,q.x)).map(q=>q.key);s.stats[p.team].passes++;emit(s,'pass',p,{receiver});if(delivery==='through'||delivery==='cutback'){const k=delivery==='through'?'throughBalls':'cutbacks';s.stats[p.team][k]++;s.performance[p.key][k]++}s.lastPass=null;if(air){s.stats[p.team][delivery==='cross'?'crosses':'longBalls']++;emit(s,delivery,p,{receiver})}}
  else{if(s.advantage?.team===p.team){s.stats[p.team].advantages++;s.advantage=null;emit(s,'advantagePlayed',null,{team:p.team})}const xg=setPiece==='penalty'?.76:Math.round(chanceQuality(s,p,delivery,setPiece)*.56*1000)/1000,big=xg>=.30?1:0;s.stats[p.team].shots++;s.stats[p.team].xg+=xg;s.stats[p.team].bigChances+=big;const row=s.performance[p.key];if(row){row.xg+=xg;row.bigChances+=big}s.ball.flight.assistFrom=shotCreator(s,p,setPiece,xg);s.lastPass=null;const shot={...eventClock(s),team:p.team,player:p.id,creator:s.ball.flight.assistFrom?s.performance[s.ball.flight.assistFrom].id:null,kind:setPiece==='freeKick'?'freekick':setPiece||'open',xg,x:(p.dir===1?p.x:W-p.x)/W*100,y:(p.dir===1?p.y:H-p.y)/H*100,on:false,goal:false};if(s.shotRecords.length<160){s.ball.flight.shotIndex=s.shotRecords.length;s.shotRecords.push(shot)}else s.shotsTruncated=true;emit(s,'shot',p,{delivery,setPiece,xg,x:p.dir===1?p.x:W-p.x,y:p.dir===1?p.y:H-p.y});if(delivery==='header'){s.stats[p.team].headers++;emit(s,'header',p)}}
 }
 function decision(s,p){
  const g={x:p.dir===1?W:0,y:H/2},distance=dist(p,g),opp=s.players.filter(q=>q.team!==p.team),near=Math.min(30,...opp.map(q=>dist(p,q))),options=passOptions(s,p),best=options[0];
  const quality=clamp(.12+p.finishing*.021+p.decision*.004+(21-distance)*.012-Math.max(0,4-near)*(.075-.002*p.composure),.10,.80);
  if(p.pos!=='GK'&&distance<21&&s.tick-s.possessedSince>=7&&rand(s)<quality*.105*(s.teams[p.team].mentality==='attack'?1.12:s.teams[p.team].mentality==='defense'?.88:1)*roleProfile(p)[5]*clamp(.72+chanceQuality(s,p)*1.5,.72,1.25)){
   // Aim is chosen before the flight; only crossing the goal line scores.
   const xg=chanceQuality(s,p),spread=shotSpread(p,distance,near)*clamp(.98-xg*.70,.68,.98),ty=H/2+(rand(s)*2-1)*spread;
   kick(s,p,g.x+(p.dir===1?1:-1),ty,'shot');return
  }
  const wide=['WB','W','FB'].includes(p.role)&&Math.abs(p.y-H/2)>19&&Math.abs(g.x-p.x)<31;
  const cut=wide&&Math.abs(g.x-p.x)<12?options.find(o=>(p.x-o.q.x)*p.dir>=2&&Math.abs(o.q.y-H/2)<12&&Math.abs(g.x-o.q.x)<20&&o.lane>2):null;
   if(cut&&rand(s)<.38){kick(s,p,cut.tx,cut.ty,'pass',cut.q.key,'cutback');return}
   const through=throughOption(s,p,options);if(through&&rand(s)<(transitionPhase(s,p.team)==='counter'?.48:.25)){kick(s,p,through.tx,through.ty,'pass',through.q.key,'through');return}
   const cross=wide?options.filter(o=>Math.abs(g.x-o.q.x)<20&&Math.abs(o.q.y-H/2)<14&&o.d>=10).sort((a,b)=>b.q.heading-a.q.heading||b.score-a.score)[0]:null;
  if(cross&&rand(s)<.22){const error=passError(p,cross.d,near),ty=clamp(cross.ty+(rand(s)*2-1)*error,1,H-1);kick(s,p,cross.tx,ty,'pass',cross.q.key,'cross');return}
  if(best&&(near<3.5||s.tick-s.possessedSince>20||best.score>27||p.pos==='GK')){
   const error=passError(p,best.d,near),[dx,dy]=norm(best.tx-p.x,best.ty-p.y),offset=(rand(s)*2-1)*error,tx=clamp(best.tx-dy*offset,0,W),ty=clamp(best.ty+dx*offset,0,H);
   const long=s.teams[p.team].build==='direct'&&best.d>=29&&best.lane<5&&rand(s)<.38; kick(s,p,tx,ty,'pass',best.q.key,long?'longBall':'ground');return
  }
  s.decisionTick=s.tick+decisionDelay(p,s.teams[p.team].tempo);
 }
 function inPenaltyArea(s,defending,x,y){const gx=attackEnd(s,1-defending);return Math.abs(x-gx)<=16.5&&Math.abs(y-H/2)<=20.16}
  function injuryRisk(victim,severity){return severity<.7?0:clamp((severity-.7)*.10+(100-victim.fitness)*.00055,0,.065)}
 function injure(s,p,level){
  if(!s.players.includes(p)||p.injuryLevel>=level)return false;
  p.injuryLevel=level;p.fitness=Math.max(30,p.fitness-(level===2?18:7));
  const row=s.performance[p.key];if(row){row.injuryLevel=level;row.fitness=p.fitness}
  s.stats[p.team].injuries++;emit(s,'injury',p,{level});return true
 }
 function recallAdvantage(s){
  const a=s.advantage;if(!a)return false;s.advantage=null;
  emit(s,'advantageRecall',null,{team:a.team});
  stop(s,'freeKick',a.team,a.x,a.y,s.players.find(p=>p.key===a.offender));return true
 }
 function checkAdvantage(s){
  const a=s.advantage;if(!a)return false;const p=owner(s),team=p?.team??(s.ball.flight?.kind==='pass'?s.ball.flight.team:null);
  if(team!==a.team)return recallAdvantage(s);
  if((s.ball.x-a.x)*a.dir>=5){s.advantage=null;s.stats[a.team].advantages++;emit(s,'advantagePlayed',null,{team:a.team});return false}
  if(s.tick>=a.until)return recallAdvantage(s);return false
 }
 function foul(s,offender,victim,severity,allowAdvantage=false){
  if(!offender||!victim||offender.team===victim.team||!s.players.includes(offender)||!s.players.includes(victim))return false;
  const stats=s.stats[offender.team],penalty=inPenaltyArea(s,offender.team,offender.x,offender.y);stats.fouls++;emit(s,'foul',offender,{victim:victim.id,penalty});
  const yellow=severity>=.63,red=severity>=.96;
  if(yellow&&!red){offender.yellow++;stats.yellows++;emit(s,'yellow',offender)}
  if(red||offender.yellow>=2){stats.reds++;emit(s,'red',offender,{secondYellow:!red});s.dismissed.push({...offender});s.players=s.players.filter(q=>q!==offender);if(s.players.filter(q=>q.team===offender.team).length<7){s.finished=true;emit(s,'abandoned',null,{team:offender.team});s.ball.owner=null;s.ball.flight=null;return true}}
  const injured=allowAdvantage&&rand(s)<injuryRisk(victim,severity)&&injure(s,victim,severity>.91?2:1);
  if(allowAdvantage&&!s.advantage&&!penalty&&!yellow&&!red&&!injured&&severity<.63&&s.ball.owner===victim.key&&(victim.dir===1?victim.x:W-victim.x)>W*.48&&s.players.some(q=>q.team===victim.team&&q!==victim&&(q.x-victim.x)*victim.dir>3&&dist(q,victim)<24)){s.advantage={team:victim.team,offender:offender.key,x:offender.x,y:offender.y,dir:victim.dir,until:s.tick+15};emit(s,'advantage',victim);return true}
  if(penalty)s.stats[victim.team].penalties++;
  const gx=attackEnd(s,victim.team);stop(s,penalty?'penalty':'freeKick',victim.team,penalty?(gx===W?W-11:11):offender.x,penalty?H/2:offender.y,offender);return true
 }
 function stop(s,kind,team,x,y,scorer=null){s.lastPass=null;if(s.advantage){if(kind==='goal'&&team===1-s.advantage.team){s.stats[s.advantage.team].advantages++;s.advantage=null}else if(kind!=='goal'){const a=s.advantage;s.advantage=null;kind='freeKick';team=a.team;x=a.x;y=a.y;emit(s,'advantageRecall',null,{team})}else s.advantage=null}if(kind==='corner'){x=attackEnd(s,team);y=y<H/2?0:H;s.stats[team].corners++}else if(kind==='freeKick')s.stats[team].freeKicks++;else if(kind==='throw')s.stats[team].throws++;s.transition.team=null;s.ball.owner=null;s.ball.flight=null;s.ball.vx=0;s.ball.vy=0;s.ball.z=0;s.ball.vz=0;s.restart={id:++s.restartSerial,started:s.tick,kind,team,x:clamp(x,0,W),y:clamp(y,0,H),at:s.tick+(kind==='goal'?55:kind==='penalty'?65:kind==='throw'?25:kind==='goalKick'?40:35)};if(kind!=='goal')emit(s,kind,scorer,{nextTeam:team})}
 // Only active eligible players may take a restart; preference order survives substitutions.
 function setPieceTaker(s,r){
  const active=s.players.filter(p=>p.team===r.team),key={penalty:'penalty',freeKick:'freekick',corner:'corner'}[r.kind],preferred=key?s.teams[r.team].priorities[key]:[];
  for(const id of preferred){const p=active.find(p=>p.id===id&&p.pos!=='GK');if(p)return p}
  const score=p=>r.kind==='penalty'?p.finishing*.6+p.composure*.25+p.setpiece*.15:r.kind==='corner'||r.kind==='freeKick'?p.setpiece*.7+p.passing*.2+p.composure*.1:0;
  return active.sort((a,b)=>(r.kind==='goalKick'?Number(b.pos==='GK')-Number(a.pos==='GK'):key?Number(a.pos==='GK')-Number(b.pos==='GK')||score(b)-score(a):0)||dist(a,r)-dist(b,r)||a.id-b.id)[0]||null
 }
 function restartSpot(s,r){
  const gx=attackEnd(s,r.team),dir=gx===W?1:-1;
  if(r.kind==='goalKick')return {x:gx===W?5.5:W-5.5,y:H/2};
  if(r.kind==='corner')return {x:gx-dir*.6,y:r.y<H/2?.6:H-.6};
  if(r.kind==='penalty')return {x:gx-dir*11,y:H/2};
  return {x:clamp(r.x,.6,W-.6),y:clamp(r.y,.6,H-.6)}
 }
 function setPiecePlan(s,r,taker){
  const gx=attackEnd(s,r.team),dir=gx===W?1:-1,spot=restartSpot(s,r),plan=new Map([[taker.key,spot]]);
  const own=s.players.filter(p=>p.team===r.team&&p!==taker&&p.pos!=='GK'),opp=s.players.filter(p=>p.team!==r.team),keeper=opp.find(p=>p.pos==='GK');
  const direct=r.kind==='freeKick'&&Math.hypot(gx-spot.x,H/2-spot.y)<=29&&Math.abs(spot.y-H/2)<=21;
  if(r.kind==='penalty'){
   if(keeper)plan.set(keeper.key,{x:gx-dir,y:H/2});
   for(const p of s.players)if(p!==taker&&p!==keeper)plan.set(p.key,{x:gx-dir*22,y:clamp(p.ay,2,H-2)});
  }else if(r.kind==='corner'){
   const attackers=own.slice().sort((a,b)=>b.heading-a.heading||a.id-b.id).slice(0,5),ys=[29,35,41,23,46];
   attackers.forEach((p,k)=>plan.set(p.key,{x:gx-dir*(7+k%3*3),y:ys[k]}));
   const defenders=opp.filter(p=>p.pos!=='GK').sort((a,b)=>b.positioning-a.positioning||a.id-b.id).slice(0,6);
   defenders.forEach((p,k)=>plan.set(p.key,{x:gx-dir*(5+k%3*3),y:ys[k%5]+(k===5?5:1.8)}));if(keeper)plan.set(keeper.key,{x:gx-dir*2,y:H/2});
  }else if(direct){
   const [dx,dy]=norm(gx-spot.x,H/2-spot.y),wall=opp.filter(p=>p.pos!=='GK').sort((a,b)=>dist(a,spot)-dist(b,spot)||a.id-b.id).slice(0,4);
   wall.forEach((p,k)=>{const offset=(k-(wall.length-1)/2)*1.05;plan.set(p.key,{x:clamp(spot.x+dx*9.35-dy*offset,1,W-1),y:clamp(spot.y+dy*9.35+dx*offset,1,H-1)})});
   if(keeper)plan.set(keeper.key,{x:gx-dir*1.5,y:clamp(H/2+(spot.y-H/2)*.15,H/2-3,H/2+3)});
  }
  return {spot,plan,direct}
 }
 function executeSetPiece(s,r,p,layout){
  const gx=attackEnd(s,r.team),dir=gx===W?1:-1;
  if(r.kind==='penalty'){
   const spread=3.2+(20-p.finishing)*.13+(20-p.composure)*.055;
   kick(s,p,gx+dir,H/2+(rand(s)*2-1)*spread,'shot',null,'ground',0,'penalty');
  }else if(r.kind==='freeKick'&&layout.direct&&p.setpiece>=9&&rand(s)<.70){
   const spread=4.4+(20-p.setpiece)*.35;
   kick(s,p,gx+dir,H/2+(rand(s)*2-1)*spread,'shot',null,'ground',0,'freeKick');
   // Controlled loft above the wall; the eventual goal still requires a legal crossing height.
   const travel=Math.hypot(gx+dir-p.x,s.ball.flight.ty-p.y)/24;
   s.ball.vz=clamp(G*travel/2+1.1/Math.max(.1,travel),4,9);
  }else{
   const candidates=s.players.filter(q=>q.team===p.team&&q!==p&&q.pos!=='GK');
   const target=candidates.sort((a,b)=>r.kind==='corner'?Number(layout.plan.has(b.key))-Number(layout.plan.has(a.key))||b.heading-a.heading||a.id-b.id:dist(a,p)-dist(b,p)||a.id-b.id)[0];
   if(!target)return;
   const delivery=r.kind==='corner'?'cross':r.kind==='goalKick'&&s.teams[p.team].build==='direct'?'longBall':'ground';
   kick(s,p,target.x,target.y,'pass',target.key,delivery);
   if(['corner','throw','goalKick'].includes(r.kind))s.ball.flight.offsideKeys=[];
  }
  if(s.ball.flight)s.ball.flight.setPiece=r.kind;
 }
 function restart(s){
  const r=s.restart;if(!r)return;
  if(!r.coached){r.coached=true;processSubstitutions(s);for(let i=0;i<2;i++)if(s.teams[i].autoSubs)autoSubstitute(s,i)}
  if(r.kind==='goal'){
   const eligible=s.players.filter(p=>p.team===r.team),taker=eligible.find(p=>p.key===r.taker)||eligible.sort((a,b)=>Number(a.pos==='GK')-Number(b.pos==='GK')||Math.hypot(a.ax-W/2,a.ay-H/2)-Math.hypot(b.ax-W/2,b.ay-H/2)||a.id-b.id)[0];if(!taker){s.finished=true;return}r.taker=taker.key;
   let ready=true;for(const p of s.players){const ownHalf=p.dir===1?Math.min(p.ax,W/2-1):Math.max(p.ax,W/2+1),x=p===taker?W/2:p.team!==r.team?(p.dir===1?Math.min(ownHalf,W/2-9.3):Math.max(ownHalf,W/2+9.3)):ownHalf,y=p===taker?H/2:p.ay;move(p,{x,y});if(dist(p,{x,y})>1.1)ready=false}
   if(s.tick<r.at||!ready)return;
   for(const p of s.players){p.vx=0;p.vy=0}take(s,taker);s.restart=null;s.lastPass=null;emit(s,'kickoff',taker);return
  }
  const taker=s.players.find(p=>p.key===r.taker&&p.team===r.team)||setPieceTaker(s,r);
  if(!taker){s.finished=true;emit(s,'abandoned',null);return}r.taker=taker.key;
  const layout=setPiecePlan(s,r,taker);let ready=true;
  for(const q of s.players){const target=layout.plan.get(q.key);if(!target)continue;if(dist(q,target)>1.05){move(q,target);if(dist(q,target)>1.05)ready=false}else{q.vx=0;q.vy=0}}
  if(!ready||s.tick<r.at)return;
  take(s,taker);s.restart=null;emit(s,'restart',taker,{kind:r.kind});executeSetPiece(s,r,taker,layout);
 }
 // Loose balls keep their actual last touch, independent of the original shot/pass.
 function deflect(s,p,hit,f){s.lastPass=null;
  const b=s.ball,contact={x:b.x+b.vx*DT*hit.t,y:b.y+b.vy*DT*hit.t},speed=Math.hypot(b.vx,b.vy);
  const angle=rand(s),lateral=Math.abs(b.vy)>.7?Math.sign(b.vy):p.y!==H/2?Math.sign(p.y-H/2):angle<.5?-1:1;
   // A save or block can redirect the ball behind the defender or wide; do not force every rebound upfield.
   const longitudinal=p.pos==='GK'?(angle<.40?-.42:.22):(.95-angle*1.65);
   const [dx,dy]=norm(p.dir*longitudinal,lateral*(.85+Math.abs(b.vy)*.035)),pace=clamp(speed*.48,3,14);
  b.owner=null;b.x=contact.x;b.y=contact.y;b.z=Math.max(0,hit.z);b.vz=hit.z>.3?1.6:0;b.vx=dx*pace;b.vy=dy*pace;
  b.flight={kind:'loose',team:p.team,from:p.key,receiver:null,tx:b.x+dx*pace,ty:b.y+dy*pace,remaining:0,launchTick:s.tick,rebound:true};
  s.transition.team=null;
 }
 function rollBall(b,dt){const speed=Math.hypot(b.vx,b.vy),next=Math.max(0,speed-2.1*dt),ratio=speed?next/speed:0;b.vx*=ratio;b.vy*=ratio}
 function verticalStep(b,dt){
  let z=finite(b.z,0),vz=finite(b.vz,0);if(z<=0&&vz<=0)return {z:0,vz:0,bounced:false};
  const landing=(vz+Math.sqrt(vz*vz+2*G*Math.max(0,z)))/G;
  if(landing>dt)return {z:Math.max(0,z+vz*dt-G*dt*dt/2),vz:vz-G*dt,bounced:false};
  const rebound=(G*landing-vz)*.38,rest=dt-Math.max(0,landing);
  if(rebound<1.1)return {z:0,vz:0,bounced:false};
  return {z:Math.max(0,rebound*rest-G*rest*rest/2),vz:rebound-G*rest,bounced:true};
 }
 function looseChasers(s){
  const b=s.ball;if(b.owner||b.flight?.kind!=='loose')return new Set();
  const point={x:clamp(b.x+b.vx*.35,1,W-1),y:clamp(b.y+b.vy*.35,1,H-1)},keys=[];
  for(let i=0;i<2;i++){const options=s.players.filter(p=>p.team===i&&(p.pos!=='GK'||inPenaltyArea(s,i,b.x,b.y))).sort((a,b)=>dist(a,point)/Math.max(1,speed(a))-dist(b,point)/Math.max(1,speed(b))||a.id-b.id);if(options[0])keys.push(options[0].key)}
  return new Set(keys)
 }
 function markOnTarget(s,f,goal=false){s.stats[f.team].onTarget++;const row=s.performance[f.from];if(row)row.onTarget++;const shot=s.shotRecords[f.shotIndex];if(shot){shot.on=true;shot.goal=goal}}
 function keeperHoldChance(p,pace,z){return clamp(.77+(clamp(finite(p.handling,skill(p,'control')),1,20)-10)*.019+(p.anticipation-10)*.012-(pace-18)*.018-z*.07,.24,.86)}
 function flight(s){
  const b=s.ball,f=b.flight,a={x:b.x,y:b.y};if(!f)return;
  // Brake deliberate passes into their intended receiving area; a missed reception is still a loose ball.
  if(f.kind==='pass'&&f.controlledDelivery&&['ground','through','cutback'].includes(f.delivery)){const distance=Math.hypot(f.tx-b.x,f.ty-b.y),pace=Math.hypot(b.vx,b.vy),limit=Math.sqrt(2*6*distance+2.25);if(pace>limit){b.vx*=limit/pace;b.vy*=limit/pace}}
  // Air resistance is applied continuously; ground shots and uncontrolled balls lose pace to turf.
  const inAir=finite(b.z,0)>.01||finite(b.vz,0)>0;
  if(inAir){const drag=Math.exp(-.045*DT);b.vx*=drag;b.vy*=drag}
  else if(f.kind==='shot'||f.kind==='loose'){rollBall(b,DT)}
  const next={x:b.x+b.vx*DT,y:b.y+b.vy*DT};let arrived=false;
  if(f.kind==='pass'&&f.controlledDelivery){const dx=f.tx-b.x,dy=f.ty-b.y,travel=Math.hypot(next.x-b.x,next.y-b.y);if(Math.hypot(dx,dy)<=travel+1e-8&&dx*b.vx+dy*b.vy>=0){next.x=f.tx;next.y=f.ty;arrived=true}}
  const airborne=finite(b.z,0)>0||finite(b.vz,0)>0,atHeight=t=>airborne?ballHeight(b,t*DT):0;
  // Evaluate chronological intersections along this step, including the goal line.
  const hits=[];
  for(const p of s.players){
   if(p.key===f.from&&(f.remaining>.35||s.tick-(f.launchTick??-100)<4))continue;
   const dx=next.x-a.x,dy=next.y-a.y,l=dx*dx+dy*dy;if(l<1e-9)continue;
   const t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/l,0,1),d=segmentDistance(p,a,next),radius=reactionRadius(p,f.kind)+(f.kind==='pass'&&f.receiver===p.key?.18+.012*p.control:0);
   const z=atHeight(t),reachable=z<=.85||z<=aerialReach(p)&&finite(b.vz,0)<0;
   if(d<=radius&&reachable&&(f.kind!=='shot'||p.team!==f.team))hits.push({p,t,z})
  }
  let boundary=null;
  for(const [axis,lo,hi] of [['x',0,W],['y',0,H]]){const d=next[axis]-a[axis];if(!d)continue;const edge=next[axis]<lo?lo:next[axis]>hi?hi:null;if(edge===null)continue;const t=(edge-a[axis])/d;if(t>=0&&t<=1&&(!boundary||t<boundary.t))boundary={axis,edge,t,x:a.x+(next.x-a.x)*t,y:a.y+(next.y-a.y)*t}}
  hits.sort((a,b)=>a.t-b.t||a.p.id-b.p.id);
  // Nearby descending-ball contenders compete by heading and anticipation, not array order.
  if(hits[0]?.z>.85){const first=hits[0],near=hits.filter(h=>Math.abs(h.t-first.t)<=.22&&h.z>.85&&(!boundary||h.t<=boundary.t));near.sort((a,b)=>(b.p.heading+b.p.anticipation*.4)-(a.p.heading+a.p.anticipation*.4)||a.t-b.t||a.p.id-b.p.id);if(near.length){const winner=near[0];hits.splice(hits.indexOf(winner),1);hits.unshift(winner)}}
  const hit=hits.find(h=>!boundary||h.t<=boundary.t);
  if(hit){const p=hit.p;
   if((f.kind==='pass'||f.originalKind==='pass')&&p.team===f.team&&f.offsideKeys?.includes(p.key)){s.stats[p.team].offsides++;stop(s,'offside',1-p.team,p.x,p.y,p);return}
   if((f.kind==='pass'||f.kind==='loose'&&f.originalKind==='pass')&&p.team===f.team&&p.key!==f.from){recordReception(s,p,f)}
   else if((f.kind==='pass'||f.kind==='loose'&&f.originalKind==='pass')&&p.team!==f.team){s.stats[p.team].interceptions++;emit(s,'interception',p,{from:f.from})}
   else if(f.kind==='shot'){
    if(p.pos==='GK'&&inPenaltyArea(s,p.team,p.x,p.y)){
     const goalX=attackEnd(s,f.team),travel=b.vx?(goalX-b.x)/b.vx:Infinity,projected=b.y+b.vy*travel;
     const onTarget=travel>=0&&Math.abs(projected-H/2)<=GOAL/2&&ballHeight(b,travel)<=2.44;
     if(onTarget){s.stats[p.team].saves++;markOnTarget(s,f);emit(s,'save',p);
      const hold=keeperHoldChance(p,Math.hypot(b.vx,b.vy),hit.z);
      if(rand(s)>hold){s.stats[p.team].parries++;emit(s,'parry',p);deflect(s,p,hit,f);return}
     }else emit(s,'claim',p)
    }else{s.stats[p.team].blocks++;emit(s,'block',p);deflect(s,p,hit,f);return}
   }else{s.stats[p.team].recoveries++;emit(s,'recover',p)}
   if(hit.z>.85){s.stats[p.team].aerialsWon++;emit(s,'aerialWon',p);if(f.kind==='pass'&&f.delivery==='cross'&&p.team===f.team&&p.pos!=='GK'&&Math.abs(attackEnd(s,p.team)-p.x)<17&&Math.abs(p.y-H/2)<15){const gx=attackEnd(s,p.team),spread=4+(20-p.heading)*.42;take(s,p);kick(s,p,gx+(gx===W?1:-1),H/2+(rand(s)*2-1)*spread,'shot',null,'header',Math.min(hit.z,2.1));return}}
   take(s,p);return
  }
  if(boundary){b.x=boundary.x;b.y=boundary.y;const goal=boundary.axis==='x'&&Math.abs(boundary.y-H/2)<=GOAL/2&&atHeight(boundary.t)<=2.44,scorer=s.players.find(p=>p.key===f.from);
   if(goal){const team=attackEnd(s,0)===boundary.edge?0:1;if(['throw','offside'].includes(f.setPiece)){const defending=1-team,kind=f.team===team?'goalKick':'corner';stop(s,kind,kind==='corner'?team:defending,boundary.x,boundary.y,scorer);return}s.score[team]++;s.stats[team].goals++;if(f.kind==='shot'&&team===f.team)markOnTarget(s,f,true);const assist=awardAssist(s,f,team);emit(s,'goal',scorer,{scoringTeam:team,assist});stop(s,'goal',1-team,W/2,H/2,scorer);return}
   const last=f.team,defending=attackEnd(s,0)===boundary.edge?1:0,kind=boundary.axis==='y'?'throw':last===defending?'corner':'goalKick',team=kind==='throw'?1-last:kind==='corner'?1-defending:defending;
   stop(s,kind,team,boundary.x,boundary.y,scorer);return
  }
  b.x=next.x;b.y=next.y;const vertical=verticalStep(b,DT);b.z=vertical.z;b.vz=vertical.vz;if(vertical.bounced){b.vx*=.76;b.vy*=.76;}f.remaining-=DT;
  if(arrived){const pace=Math.hypot(b.vx,b.vy);if(pace>1.5){b.vx*=1.5/pace;b.vy*=1.5/pace}f.remaining=0;b.flight={...f,originalKind:'pass',kind:'loose',remaining:0};}
  if(f.remaining<=0&&b.z<=.01&&b.vz<=0&&(f.kind!=='pass'||!f.controlledDelivery||arrived)){// Loose ball is recovered only by physical proximity.
   if(f.kind!=='loose'&&f.kind!=='shot')rollBall(b,DT);f.remaining=0;
   const nearest=s.players.filter(p=>p.key!==f.from||s.tick-(f.launchTick??-100)>=4).sort((p,q)=>dist(p,b)-dist(q,b)||p.id-q.id)[0];if(nearest&&dist(nearest,b)<=1.4){if((f.kind==='pass'||f.originalKind==='pass')&&nearest.team===f.team&&f.offsideKeys?.includes(nearest.key)){s.stats[nearest.team].offsides++;stop(s,'offside',1-nearest.team,nearest.x,nearest.y,nearest);return}if((f.kind==='pass'||f.kind==='loose'&&f.originalKind==='pass')&&nearest.team===f.team&&nearest.key!==f.from){recordReception(s,nearest,f)}else if((f.kind==='pass'||f.kind==='loose'&&f.originalKind==='pass')&&nearest.team!==f.team){s.stats[nearest.team].interceptions++;emit(s,'interception',nearest,{from:f.from})}else{s.stats[nearest.team].recoveries++;emit(s,'recover',nearest)}take(s,nearest)}else{b.flight={...f,originalKind:f.originalKind||f.kind,kind:'loose',remaining:0};if(Math.hypot(b.vx,b.vy)<.15){b.vx=0;b.vy=0}}}
 }
 // Regulation and extra-time periods use independent clocks; shootout is not match time.
 const periodLength=half=>half<=2?HALF:4500;
 const periodBase=half=>[0,45,90,105][half-1]*60;
 function setKnockout(s,enabled){if(s.tick!==0||s.finished||s.halfTime)return false;s.knockout=enabled===true;return true}
 function resume(s){
  if(!s.halfTime||s.finished||s.shootout||s.half>=4)return false;
  processSubstitutions(s);for(let i=0;i<2;i++)if(s.teams[i].autoSubs)autoSubstitute(s,i);
  s.halfTime=false;s.half++;s.clock.firstExtra=Math.max(0,s.clock.start===0?s.tick-HALF:s.clock.firstExtra);s.clock.start=s.tick;s.clock.stopped=0;s.clock.announced=null;s.advantage=null;
  for(const p of s.players){p.dir=-p.dir;p.ax=W-p.ax;p.ay=H-p.ay}kickoff(s,s.half%2===1?0:1);return true
 }
 function matchSecond(s){return periodBase(s.half)+(s.tick-s.clock.start)*DT}
 function eventClock(s){const period=s.half,base=periodBase(period)/60,end=[45,90,105,120][period-1],minute=Math.max(base+1,Math.ceil(matchSecond(s)/60));return {period,minute:Math.min(end,minute),addedMinute:Math.max(0,minute-end)}}
 function addedTicks(stopped){return clamp(Math.ceil(stopped*.55/300)*300,0,1800)}
 function periodBoundary(s){const elapsed=s.tick-s.clock.start,length=periodLength(s.half);if(elapsed<length)return false;if(s.clock.announced===null){s.clock.announced=s.clock.added?addedTicks(s.clock.stopped):0;if(s.clock.announced)emit(s,'addedTime',null,{minutes:s.clock.announced/300})}return elapsed>=length+s.clock.announced}
 function penaltySkill(p){return p.finishing*.48+p.composure*.32+p.setpiece*.20}
 function beginShootout(s){
  if(!s.knockout||s.shootout||s.score[0]!==s.score[1]||s.half!==4)return false;
  const count=Math.min(...[0,1].map(team=>s.players.filter(p=>p.team===team).length));if(count<1)return false;
  const orders=[0,1].map(team=>{
   const pref=s.teams[team].priorities.penalty,active=s.players.filter(p=>p.team===team).sort((a,b)=>{
    const pa=pref.indexOf(a.id),pb=pref.indexOf(b.id);return (pa<0?99:pa)-(pb<0?99:pb)||penaltySkill(b)-penaltySkill(a)||a.id-b.id});
   const keeper=active.find(p=>p.pos==='GK');const eligible=active.slice(0,count);
   if(keeper&&!eligible.includes(keeper))eligible[eligible.length-1]=keeper;
   return eligible.map(p=>p.key)
  });
  s.shootout={orders,score:[0,0],attempts:[0,0],kicks:[],next:rand(s)<.5?0:1,winner:null};s.halfTime=true;s.restart=null;s.advantage=null;s.ball.owner=null;s.ball.flight=null;s.ball.vx=s.ball.vy=s.ball.vz=s.ball.z=0;emit(s,'shootoutStart',null);return true
 }
 // Isolated penalty resolution, separate from live ball and match goal statistics.
 function shootoutKick(s){
  const q=s.shootout;if(!q||s.finished||q.winner!==null)return false;
  const team=q.next,other=1-team,order=q.orders[team],key=order[q.attempts[team]%order.length],p=s.players.find(p=>p.key===key);
  const defenders=q.orders[other].map(k=>s.players.find(p=>p.key===k)).filter(Boolean),keeper=defenders.find(p=>p.pos==='GK')||defenders[0];if(!p||!keeper)return false;
  const quality=penaltySkill(p),miss=clamp(.16-(quality-10)*.009+(100-p.fitness)*.0007,.045,.30),save=clamp( .20+(clamp(finite(keeper.reflexes,keeper.anticipation),1,20)+keeper.positioning-20)*.007-(quality-10)*.007,.08,.36);
  const roll=rand(s),result=roll<miss?'miss':roll<miss+save?'save':'goal';q.attempts[team]++;if(result==='goal')q.score[team]++;
  q.kicks.push({team,player:p.id,keeper:keeper.id,result,round:q.attempts[team]});emit(s,'shootoutKick',p,{result,round:q.attempts[team]});
  const [a,b]=q.attempts,[x,y]=q.score;
  if(a<=5&&b<=5&&(x>y+5-b||y>x+5-a))q.winner=x>y?0:1;
  else if(a===b&&a>=5&&x!==y)q.winner=x>y?0:1;
  if(q.winner!==null){s.winner=q.winner;s.finished=true;s.halfTime=false;emit(s,'shootoutEnd',null,{team:q.winner});emit(s,'fullTime',null)}
  else q.next=other;return true
 }
 function endPeriod(s){
  s.advantage=null;
  if(s.half===1||s.half===3){s.halfTime=true;emit(s,'halfTime',null);return}
  if(s.half===2&&s.knockout&&s.score[0]===s.score[1]){s.halfTime=true;emit(s,'extraTime',null);return}
  if(s.half===4&&s.knockout&&s.score[0]===s.score[1]&&beginShootout(s))return;
  s.finished=true;s.winner=s.score[0]===s.score[1]?null:s.score[0]>s.score[1]?0:1;emit(s,'fullTime',null)
 }
 function stepCore(s){
  if(s.finished||s.halfTime||s.shootout)return s;
  s.tick++;if(s.restart&&s.clock.added){const r=s.restart,ordinary={throw:35,corner:65,goalKick:50,freeKick:60,offside:45,goal:0,penalty:0}[r.kind]??0;const elapsed=s.tick-(r.started??s.tick);if(elapsed>ordinary)s.clock.stopped++}if(s.tick%1500===0)for(let team=0;team<2;team++)if(s.teams[team].autoTactics)coachAdapt(s,team);for(const q of s.players){const row=s.performance[q.key];if(row)row.seconds+=DT}if(periodBoundary(s)){endPeriod(s);return s}if(checkAdvantage(s))return s;if(s.restart){restart(s);return s}
  let p=owner(s);if(p){s.possessionSeconds[p.team]+=DT;s.performance[p.key].possessionSeconds+=DT}const press=pressers(s,p),marks=markingAssignments(s,p,press);
  const loose=looseChasers(s),prior=new Map(s.players.map(q=>[q.key,{x:q.x,y:q.y,speed:speed(q),pace:Math.hypot(q.vx,q.vy)}]));
  // Compute all tactical targets from the same pre-movement state.
  const run=runPlan(s,p),defence=defensivePlan(s,p,press),targets=s.players.map(q=>loose.has(q.key)?{x:clamp(s.ball.x+s.ball.vx*.25,1,W-1),y:clamp(s.ball.y+s.ball.vy*.25,1,H-1)}:target(s,q,p,press,marks,run,defence));
  for(let i=0;i<s.players.length;i++)move(s.players[i],targets[i]);
  contactPositions(s.players,prior,p?.key);
  for(const q of s.players){const old=prior.get(q.key),row=s.performance[q.key];
   q.vx=(q.x-old.x)/DT;q.vy=(q.y-old.y)/DT;
   if(row){row.distance+=Math.hypot(q.x-old.x,q.y-old.y);if(s.tick%5===0){const col=clamp(Math.floor((q.dir===1?q.x:W-q.x)/W*8),0,7),r=clamp(Math.floor((q.dir===1?q.y:H-q.y)/H*6),0,5);row.heat[r*8+col]++}}
   q.fitness=Math.max(30,q.fitness-DT*(.0014+.0022*old.pace/old.speed)*(1.12-.012*q.workrate)*roleProfile(q)[6]*(s.teams[q.team].press==='high'?1.16:1));
   const max=speed(q),pace=Math.hypot(q.vx,q.vy);if(pace>max){q.vx*=max/pace;q.vy*=max/pace}if(row)row.fitness=q.fitness
  }
  if(p){s.ball.x=p.x;s.ball.y=p.y;
   const rival=s.players.filter(q=>q.team!==p.team&&dist(q,p)<1.25).sort((a,b)=>dist(a,p)-dist(b,p))[0];
   if(rival&&rand(s)<tackleChance(rival,p)){if(rand(s)<shieldChance(p,rival)){s.stats[p.team].shields++;s.stats[p.team].duelsWon++;emit(s,'shield',p);emit(s,'duelWon',p);s.decisionTick=Math.min(s.decisionTick,s.tick+2);return s}const style=s.teams[rival.team].tackle,risk=contactFoulRisk(rival,p,style,inPenaltyArea(s,rival.team,rival.x,rival.y));if(rand(s)<risk){foul(s,rival,p,challengeSeverity(rival,style,rand(s)),true);return s}s.stats[rival.team].tackles++;s.stats[rival.team].duelsWon++;emit(s,'duelWon',rival);emit(s,'tackle',rival,{from:p.key});take(s,rival);return s}
   if(s.tick>=s.decisionTick)decision(s,p)
  }else if(s.ball.flight)flight(s);
  return s
 }
 function step(s){const result=stepCore(s);processSubstitutions(result);return result}
 // Apply only supported instructions to the independent match state.
 const instructions=Object.freeze({mentality:['defense','balanced','attack'],press:['low','normal','high'],width:['low','normal','high'],tempo:['low','normal','high'],line:['low','normal','high'],build:['short','mixed','direct'],marking:['zonal','man'],tackle:['easy','normal','hard']});
 function setTactic(s,team,key,value){
  if(s.finished||s.shootout||!Number.isInteger(team)||team<0||team>1||!Object.hasOwn(instructions,key)||!instructions[key].includes(value)||!s.teams[team])return false;
  if(s.teams[team][key]===value)return true;
  s.teams[team][key]=value;emit(s,'tactic',null,{team,key,value});return true
 }
 // Opponent only, at five-minute intervals, one adjustment per review, based on actual match evidence.
 function coachAdapt(s,team){
  const t=s.teams[team];if(!t?.autoTactics||s.finished||s.tick<6000||s.tick-t.coachTick<1500)return false;
  const minute=s.tick*DT/60,gap=s.score[team]-s.score[1-team],own=s.stats[team],other=s.stats[1-team],actors=s.players.filter(p=>p.team===team),opp=s.players.filter(p=>p.team!==team);
  const fitness=actors.reduce((a,p)=>a+p.fitness,0)/Math.max(1,actors.length);let choice=null;
  if(actors.length<opp.length&&gap>=0&&t.line!=='low')choice=['line','low','Sayısal eksik: savunma çizgisi geri çekildi'];
  else if(minute>=65&&gap<0&&t.tempo!=='high')choice=['tempo','high','Skor geride: tempo artırıldı'];
  else if(minute>=75&&gap<0&&fitness>=69&&t.press!=='high')choice=['press','high','Son bölümde gol aranıyor: pres artırıldı'];
  else if(minute>=70&&gap>0&&t.press==='high'&&fitness<78)choice=['press','normal','Skor avantajı ve yorgunluk: pres azaltıldı'];
  else if(minute>=35&&own.passes>=40&&own.completed/own.passes<.59&&t.build!=='short')choice=['build','short','Pas isabeti düşük: kısa pas tercih edildi'];
  else if(minute>=35&&other.shots>=own.shots+5&&t.line==='high')choice=['line','normal','Rakip daha fazla şut üretiyor: savunma çizgisi dengelendi'];
  if(!choice)return false;const [key,value,reason]=choice;if(!setTactic(s,team,key,value))return false;
  t.coachTick=s.tick;s.coachLog.push({tick:s.tick,team,key,value,reason});if(s.coachLog.length>32)s.coachLog.shift();emit(s,'coach',null,{team,key,value,reason});return true
 }
 function canRequestSubstitution(s,team,outId,inId){
  if(s.finished||s.shootout||!s.substitutions?.[team])return false;
  const sub=s.substitutions[team],out=s.players.find(p=>p.team===team&&p.id===outId),incoming=sub.bench.find(p=>p.id===inId);
  if(!out||!incoming||sub.count>=5||sub.used.includes(inId)||s.players.some(p=>p.team===team&&p.id===inId)||s.dismissed.some(p=>p.team===team&&p.id===inId)||!incoming.eligiblePositions.includes(out.pos))return false;
  return true
 }
 function canSubstitute(s,team,outId,inId){
  if(!canRequestSubstitution(s,team,outId,inId)||!(s.tick===0||s.halfTime||s.restart))return false;
  const sub=s.substitutions[team];
  return s.tick===0||s.halfTime||sub.lastWindow===(s.restart?.id??s.tick)||sub.windows<3
 }
 // A manager may schedule one change without having to catch a stoppage.
 // All limits and eligibility are rechecked at execution; no simulation time is skipped.
 function canQueueSubstitution(s,team,outId,inId){
  if(!canRequestSubstitution(s,team,outId,inId)||s.substitutions[team].pending)return false;
  return canSubstitute(s,team,outId,inId)||s.substitutions[team].windows<3||s.half===1||(s.knockout&&s.half<4)
 }
 function requestSubstitution(s,team,outId,inId){
  if(!canQueueSubstitution(s,team,outId,inId))return false;
  const sub=s.substitutions[team];
  if(canSubstitute(s,team,outId,inId))return substitute(s,team,outId,inId);
  sub.pending={out:outId,in:inId};return true
 }
 function cancelSubstitution(s,team){
  const sub=s.substitutions?.[team];if(!sub?.pending)return false;delete sub.pending;return true
 }
 function processSubstitutions(s){
  for(let team=0;team<2;team++){const sub=s.substitutions[team],p=sub.pending;if(!p)continue;
   if(!canRequestSubstitution(s,team,p.out,p.in)){delete sub.pending;continue}
   if(canSubstitute(s,team,p.out,p.in)){delete sub.pending;substitute(s,team,p.out,p.in)}
  }
 }
 function substitute(s,team,outId,inId){
  if(!canSubstitute(s,team,outId,inId))return false;
  const sub=s.substitutions[team],i=s.players.findIndex(p=>p.team===team&&p.id===outId),out=s.players[i],incoming=sub.bench.find(p=>p.id===inId);
  const p=makeActor({...incoming,naturalPos:incoming.pos,formationFamiliarity:s.teams[team].formationFamiliarity,familiarity:positionFit(incoming,out.pos),pos:out.pos,role:out.role,duty:out.duty},team,out.club,out.dir,out.ax,out.ay);
  p.x=out.x;p.y=out.y;p.enteredTick=s.tick;s.players[i]=p;s.performance[p.key]=performanceRow(p);s.replaced.push({...out,exitTick:s.tick});sub.count++;sub.used.push(inId);
  if(s.tick!==0&&!s.halfTime&&sub.lastWindow!==(s.restart?.id??s.tick)){sub.windows++;sub.lastTick=s.tick;sub.lastWindow=s.restart?.id??s.tick}
  if(s.restart?.taker===out.key)delete s.restart.taker;
  if(s.ball.owner===out.key)take(s,p);
  emit(s,'substitution',p,{out:out.id});return true
 }
 // Automatic changes use the same legal manager-side mechanism, never a separate allowance.
 function substitutionAdvice(s,team,queue=false){
  const sub=s.substitutions[team];if(!sub||sub.pending||s.finished||sub.count>=5)return null;
  const minute=s.tick*DT/60,rows=[];
  for(const out of s.players.filter(p=>p.team===team&&(p.injuryLevel>0||p.pos!=='GK'&&s.tick>=HALF&&s.tick-p.enteredTick>=3000))){
   for(const incoming of sub.bench){
    if(!(queue?canQueueSubstitution(s,team,out.id,incoming.id):canSubstitute(s,team,out.id,incoming.id)))continue;
    const fresh=clamp(finite(incoming.fitness,90),0,100),ability=clamp(finite(incoming.ability,60),1,100)*(.65+.35*positionFit(incoming,out.pos)),loss=out.ability*(.65+.35*out.familiarity)-ability;
    const tired=out.fitness<=Math.max(66,78-(90-minute)*.22),upgrade=ability>=out.ability+7&&fresh>=out.fitness+4;
    if(!out.injuryLevel&&!tired&&!upgrade&&!(out.yellow&&out.fitness<76))continue;
    if(!out.injuryLevel&&loss>13&&out.fitness>60)continue;
    const gain=ability*(.65+.0035*fresh)-out.ability*(.65+.35*out.familiarity)*(.65+.0035*out.fitness);
    const priority=gain+(100-out.fitness)*.13+(out.yellow?2:0);
    if(out.injuryLevel||gain>=-1&&priority>=5)rows.push({out:out.id,in:incoming.id,priority:priority+out.injuryLevel*20,gain});
   }
  }
  return rows.sort((a,b)=>b.priority-a.priority||b.gain-a.gain||a.out-b.out||a.in-b.in)[0]||null
 }
 function autoSubstitute(s,team){
  let made=0;for(let i=0;i<2;i++){const q=substitutionAdvice(s,team);if(!q||!substitute(s,team,q.out,q.in))break;made++}return made
 }
 // One rating model for live performance and the final career report. Brief appearances are rated only at full time.
 function playerRating(p,final=false){
  if(!p||(!final&&p.seconds<600))return null;
  const defensive=['CB','LB','RB','DM'].includes(p.pos),attacking=['ST','LW','RW','AM'].includes(p.pos);
  const attempts=p.passes||0,completed=p.completed||0;
  const passing=attempts>=5?clamp((completed/attempts-.72)*1.8,-.85,.55):0;
  const defensiveImpact=(p.tackles*.13+p.interceptions*.075)*(defensive?1.35:attacking?.75:1);
  const attackingImpact=p.goals*.85+Math.min(1.5,(p.assists||0)*.65+(p.keyPasses||0)*.06)+Math.min(.35,p.shots*.04)*(attacking?1.2:.8);
  const keeperImpact=p.pos==='GK'?Math.min(1.6,p.saves*.22):0;
  const discipline=p.fouls*.055+p.yellows*.35+p.reds*1.45;
  return Math.round(clamp(6.35+passing+defensiveImpact+attackingImpact+keeperImpact-discipline,3,10)*10)/10
 }
 function teamAnalysis(s,team){
  const heat=Array(48).fill(0),players=Object.entries(s.performance).filter(([,p])=>p.team===team);
  for(const [,p] of players)for(let i=0;i<48;i++)heat[i]+=p.heat[i];
  const total=s.possessionSeconds.reduce((a,b)=>a+b,0),connections=Object.entries(s.connections).map(([key,count])=>{const [from,to]=key.split('>');return {from,to,count}}).filter(q=>s.performance[q.from]?.team===team&&s.performance[q.to]?.team===team).sort((a,b)=>b.count-a.count||a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
  return {heat,xg:s.stats[team].xg,bigChances:s.stats[team].bigChances,connections:connections.slice(0,8),possession:total?Math.round(s.possessionSeconds[team]*100/total):null}
 }
 function managerAdvice(s,team){
  if(s.finished||!s.teams[team])return [];
  const minute=s.tick*DT/60,own=s.stats[team],other=s.stats[1-team],gap=s.score[team]-s.score[1-team],out=[];
  const sub=substitutionAdvice(s,team,true);if(sub){const player=s.players.find(p=>p.team===team&&p.id===sub.out);out.push({kind:'sub',out:sub.out,in:sub.in,reason:player.injuryLevel?'Sakatlık ve uygun yedek':player.yellow?'Kart riski ve uygun yedek':player.fitness<76?'Kondisyon düşüşü ve uygun yedek':'Daha etkili yedek seçeneği'})}
  if(minute>=65&&gap<0&&s.teams[team].tempo!=='high'&&own.shots<=other.shots)out.push({kind:'tactic',key:'tempo',value:'high',reason:'Skor geride, şut üretimi yetersiz; tempoyu artırmayı değerlendir.'});
  if(minute>=75&&gap>0&&s.teams[team].press==='high'&&s.players.filter(p=>p.team===team).reduce((a,p)=>a+p.fitness,0)/Math.max(1,s.players.filter(p=>p.team===team).length)<73)out.push({kind:'tactic',key:'press',value:'normal',reason:'Skor önde ve kondisyon düşüyor; pres yükünü azaltmayı değerlendir.'});
  if(minute>=30&&own.passes>=35&&own.completed/own.passes<.58&&s.teams[team].build!=='short')out.push({kind:'tactic',key:'build',value:'short',reason:'Pas isabeti düşük; kısa pasla top kaybını azaltmayı değerlendir.'});
  return out
 }
 function performanceReport(s,team){return Object.entries(s.performance).filter(([,p])=>p.team===team).map(([key,p])=>({...p,heat:p.heat.slice(),rating:playerRating(p,s.finished),key,active:s.players.some(q=>q.key===key),minutes:Math.floor((p.seconds+1e-6)/60),distanceKm:Math.round(p.distance/10)/100,passRate:p.passes?Math.round(100*p.completed/p.passes):null})).sort((a,b)=>Number(b.active)-Number(a.active)||b.seconds-a.seconds||a.id-b.id)}
 function fromMatch(m,seed=1,options={}){
  if(!m||!Array.isArray(m.sides)||m.sides.length!==2)throw Error('Invalid match snapshot');
  return create(m.sides.map(s=>({id:s.id,formationFamiliarity:s.formationFamiliarity,mentality:s.tactic,autoSubs:!s.mine||(typeof options.autoManager==='boolean'?options.autoManager:s.autoSubs===true),autoTactics:!s.mine,priorities:Object.fromEntries(['penalty','freekick','corner'].map(k=>[k,s.priorities?.[k]?.length?s.priorities[k]:[s.setpieces?.[k]].filter(Number.isInteger)])),press:s.instructions?.press,width:s.instructions?.width,tempo:s.instructions?.tempo,line:s.team?.line==='deep'?'low':s.team?.line,build:s.team?.build,marking:s.team?.marking,tackle:s.team?.tackle,bench:(s.bench||[]).flatMap(id=>{const p=s.players[id];if(!p||p.injury||p.red||s.line.includes(id))return [];const positionFits=Object.fromEntries([...new Set(s.slots)].map(pos=>[pos,typeof fit==='function'?fit(pos,p):Number(pos===p.pos)]));return [{...p,positionFits,eligiblePositions:Object.keys(positionFits).filter(pos=>positionFits[pos]>0)}]}),players:s.line.flatMap((id,i)=>{
   const p=s.players[id];if(!p||p.red||p.injury)return [];
   const [x,y]=fdPitchXY(s,i);return [{...p,naturalPos:p.pos,familiarity:typeof fit==='function'?fit(s.slots[i],p):Number(s.slots[i]===p.pos),pos:s.slots[i],role:s.roles?.[i]?.role,duty:s.roles?.[i]?.duty,x:x*W/100,y:y*H/100}]
  })})),seed,{addedTime:true,knockout:options.knockout===true})
 }
 return Object.freeze({W,H,DT,HALF,FULL,create,step,resume,fromMatch,passOptions,runPlan,throughOption,defensivePlan,keeperTarget,speed,offside,segmentDistance,markingAssignments,inPenaltyArea,foul,setTactic,instructions,canRequestSubstitution,canQueueSubstitution,requestSubstitution,cancelSubstitution,canSubstitute,substitute,substitutionAdvice,autoSubstitute,performanceReport,playerRating,teamAnalysis,managerAdvice,passError,shotSpread,chanceQuality,tackleChance,contactFoulRisk,challengeSeverity,reactionRadius,keeperHoldChance,positionFit,decisionDelay,roleShape,roleProfile,transitionPhase,transitionShape,pressers,pressTarget,coachAdapt,loft,ballHeight,aerialReach,kick,verticalStep,rollBall,looseChasers,setPieceTaker,setPiecePlan,restartSpot,stop,contactPositions,shieldChance,injure,injuryRisk,checkAdvantage,matchSecond,eventClock,addedTicks,setKnockout,beginShootout,shootoutKick,penaltySkill});
})();
if(typeof module!=='undefined'&&module.exports)module.exports=FDSpatial;
