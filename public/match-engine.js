'use strict';
// All match events, cards, referee traits and xG are fictional simulation values.
let fdLive=null,fdPendingMatch=null,fdExactResult=null;
const fdReferees=['Deniz Acar','Mert Yalçın','Alex Morgan','Luca Costa','Nicolas Martin','Emil Weber','Rui Silva','Leo Jensen'];
function fdReferee(a,b){let n=(a.id*17+b.id*13+S.week*7+S.year)%fdReferees.length;return {name:fdReferees[n],strict:35+(n*17)%60}}
const fdReadyV08=fdReady;
fdReady=function(p){return fdReadyV08(p)&&!(p.fdBan>0)};
// Optional competition-specific squad policies use the same optimizer, eligibility and manual pins.
const fdCompetitionModes=['current','best','rotation','young','potential','value','form','balanced','fitness','cup'];
function fdCompetitionMode(base,context,competitions,plan){
 if(context==='league'||!plan)return base;
 const kind=(Array.isArray(competitions)?competitions:[]).find(q=>q.name===context)?.kind,key=kind==='domestic'?'domestic':kind==='continental'?'continental':null,v=key&&plan[key];
 return v&&v!=='current'&&fdCompetitionModes.includes(v)?v:base;
}
function fdCompetitionPolicy(c,context){
 return !S.fdShared&&c.id===S.manager.club?fdCompetitionMode(S.mode,context,S.fdCups?.competitions,c.fdCompetitionPlan):'best';
}
function fdCompetitionPlanSet(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const domestic=form.elements.namedItem('domestic')?.value,continental=form.elements.namedItem('continental')?.value;
 if(!fdCompetitionModes.includes(domestic)||!fdCompetitionModes.includes(continental))return;
 c.fdCompetitionPlan={domestic,continental};commit('Turnuva bazlı kadro planı kaydedildi.');
}
function fdCompetitionPlanPanel(c){
 if(!c||S.fdShared)return '';
 const q=c.fdCompetitionPlan||{},select=key=>'<select name="'+key+'">'+fdCompetitionModes.map(k=>'<option value="'+k+'" '+((q[key]||'current')===k?'selected':'')+'>'+esc(k==='current'?'Mevcut kadro stratejisi':modes[k])+'</option>').join('')+'</select>';
 return '<section class="card" id="fdCompetitionPlan"><h3>Turnuva bazlı kadro otomasyonu</h3><p class="muted">Lig mevcut stratejiyi kullanır. Ulusal ve kıtasal kupalarda ayrı otomatik tercih seçebilirsin. Manuel mevki tercihleri, kilitli oyuncular, sakatlık, ceza ve yedek kaleci tercihi korunur; kupa sonuçlarına müdahale edilmez.</p><form class="toolbar" onsubmit="event.preventDefault();fdCompetitionPlanSet(this)"><label>Ulusal kupa '+select('domestic')+'</label><label>Kıtasal kupa '+select('continental')+'</label><button type="submit">Turnuva planını kaydet</button></form></section>';
}
function fdMatchSide(c,home,rival=null){
 let mine=c.id===S.manager.club,formation=mine?S.formation:'4-3-3',slots=formationMap[formation]||POS;
 const mode=mine?(S.fdShared?S.mode:fdCompetitionPolicy(c,typeof fdCompetitionContext==='string'?fdCompetitionContext:'league')):'best';
 let line=choose(c,mode,formation,mine,false,rival),bench=chooseBench(c,line,mode,formation,null,rival).map(playerById).filter(Boolean);
 let players={};for(let p of line.map(playerById).filter(Boolean).concat(bench))players[p.id]={id:p.id,name:p.name,pos:p.pos,fdSecondary:p.fdSecondary?{...p.fdSecondary}:undefined,ability:p.ability,fitness:p.fitness,form:p.form,morale:p.morale,finishing:p.attrs?.Bitiricilik||10,passing:p.attrs?.Pas||10,decision:p.attrs?.['Karar alma'],vision:p.attrs?.['Oyun görüşü'],control:p.attrs?.['İlk kontrol'],composure:p.attrs?.Soğukkanlılık,anticipation:p.attrs?.Öngörü,positioning:p.attrs?.['Pozisyon alma'],reflexes:p.attrs?.Refleks,handling:p.attrs?.['Top tutma'],oneOnOne:p.attrs?.['Bire bir'],aerialCommand:p.attrs?.['Hava hakimiyeti'],rushingOut:p.attrs?.Çıkışlar,dribbling:p.attrs?.['Top sürme'],acceleration:p.attrs?.Hızlanma,workrate:p.attrs?.Çalışkanlık,strength:p.attrs?.Güç,balance:p.attrs?.Denge,setpiece:p.attrs?.['Duran top']||10,heading:p.attrs?.['Kafa vuruşu']||10,tackling:p.attrs?.['Top kapma']||10,minutes:0,goals:0,assists:0,yellow:0,red:0,injury:0,started:line.includes(p.id),used:line.includes(p.id)};
 let instructions=mine?{...fdInstructions()}:{press:'normal',tempo:'normal',width:'normal'};
 return {id:c.id,name:c.name,home,mine,...(!S.fdShared?{autoSubs:!mine||S.subAuto===true}:{}),formationFamiliarity:clamp(c.fdTacticalFamiliarity?.formations?.[formation]??50,0,100),formation,slots:slots.slice(),line:line.slice(),bench:bench.map(p=>p.id),players,subs:0,goals:0,shots:0,onTarget:0,xg:0,possession:0,fouls:0,yellows:0,reds:0,corners:0,tactic:mine?S.tactic:fdCoach(c).tactic||'balanced',instructions,staff:mine?(fdStaff(c).find(x=>x.role==='assistant')?.rating||50):fdCoach(c).rating};
}
function fdCreateMatch(a,b,interactive=false){return {telemetry:!S.fdShared&&S.worldVersion===5&&[a.id,b.id].includes(S.manager.club)?{version:1,model:'chain',movement:'role-targets',teams:{}}:null,a:a.id,b:b.id,year:S.year,week:S.week,minute:0,interactive,ref:fdReferee(a,b),sides:[fdMatchSide(a,true,b),fdMatchSide(b,false,a)],events:[],shotLog:!S.fdShared&&[a.id,b.id].includes(S.manager.club)?[]:null,finished:false}}
function fdActive(s){return s.line.map(id=>s.players[id]).filter(p=>p&&!p.red&&!p.injury)}
function fdPower(s){
 let total=0;for(let i=0;i<s.line.length;i++){let p=s.players[s.line[i]];if(!p||p.red||p.injury)continue;total+=p.ability*(.56+.44*fit(s.slots[i],p))*(.72+.0028*p.fitness)*(.91+.001*p.morale)}
 const captain=s.priorities?.captain?.length&&typeof fdMatchCaptain==='function'?fdMatchCaptain(s):null;
 return total/11+(s.staff-50)*.035+(captain?((captain.leadership||10)-10)*.10:fdActive(s).some(p=>p.id===s.captain)?((s.leadership||10)-10)*.10:0);
}
function fdEvent(m,s,kind,p,detail=''){if(m.events.length<170)m.events.push({minute:m.minute,team:s.id,kind,player:p?.name||'',detail})}
function fdWeighted(arr,weight){if(!arr.length)return null;let total=arr.reduce((n,p)=>n+Math.max(.01,weight(p)),0),x=Math.random()*total;for(let p of arr){x-=Math.max(.01,weight(p));if(x<=0)return p}return arr[arr.length-1]}
function fdCanSub(s,slot,id){let p=s.players[id],out=s.players[s.line[slot]];return s.subs<(s.subLimit||5)&&((s.clock||0)===0||s.clock===45||s.lastSubMinute===s.clock||(s.subWindows||0)<3)&&Number.isInteger(slot)&&slot>=0&&slot<s.slots.length&&s.bench.includes(id)&&p&&!p.used&&!p.injury&&!p.red&&out&&!out.red&&fit(s.slots[slot],p)>0}
function fdSub(m,s,slot,id){if(!fdCanSub(s,slot,id))return false;let out=s.players[s.line[slot]],p=s.players[id];s.line[slot]=id;p.used=true;s.subs++;if(m.minute!==0&&m.minute!==45&&s.lastSubMinute!==m.minute){s.subWindows=(s.subWindows||0)+1;s.lastSubMinute=m.minute}fdEvent(m,s,'sub',p,out.name+' çıktı');return true}
// Choose an actual improvement, not simply the least fit player at minute 75.
function fdSubQuality(p,pos,active=false){
 const condition=Math.max(0,Math.min(100,p.fitness??100)),ability=p.ability??0;
 const base=ability*(.48+.52*fit(pos,p))*(.48+.0052*condition)+2*((p.form??6.8)-6.8);
 const impact=active?Math.min(12,(p.goals||0)*6+(p.assists||0)*3+(p.saves||0)*.8):0;
 return base+impact-(active&&p.yellow?5:0);
}
function fdAutoSub(m,s){
 if(s.subs>=(s.subLimit||5))return false;
 let best=null;
 for(let i=0;i<s.line.length;i++){
  const out=s.players[s.line[i]],pos=s.slots[i];
  if(!out||out.red)continue;
  const condition=out.fitness??100,injured=!!out.injury;
  if(pos==='GK'&&!injured&&condition>=35)continue;
  for(const id of s.bench){
   if(!fdCanSub(s,i,id))continue;
   const incoming=s.players[id],compat=fit(pos,incoming);
   // Emergency: any legal outfield replacement is better than playing injured or without a man.
   if(!injured&&compat<.5)continue;
   const gain=fdSubQuality(incoming,pos)-fdSubQuality(out,pos,true);
   const risk=Math.max(0,78-condition)*.36+(out.yellow?3:0);
   const priority=injured?1000+fdSubQuality(incoming,pos):gain+risk;
   const threshold=m.minute>=70?5:8;
   if(!injured&&(m.minute<45||gain<-12||priority<threshold))continue;
   if(!best||priority>best.priority||(priority===best.priority&&id<best.id))best={i,id,priority};
  }
 }
 return best?fdSub(m,s,best.i,best.id):false;
}
// v1.8 solo match intelligence. Modelled shot locations are estimates, not tracking data.
function fdShotLocation(kind,quality,player,minute,index){
 const jitter=((Math.abs((player||0)*31+minute*17+index*13)%101)/100-.5);
 const x=kind==='penalty'?88:kind==='freekick'?72:kind==='corner'?87:quality>=.18?89:quality>=.10?83:72;
 const spread=kind==='penalty'?0:kind==='corner'?24:kind==='freekick'?32:quality>=.18?22:44;
 return {x,y:Math.round(50+jitter*spread)};
}
function fdRecordShot(m,s,p,creator,kind,quality,on,goal){
 if(!p||!Number.isFinite(quality))return;
 const q=Math.max(0,Math.min(1,quality));p.xg=(p.xg||0)+q;
 if(creator&&creator.id!==p.id)creator.xa=(creator.xa||0)+q;
 if(!m.sides.some(z=>z.mine))return;
 const log=m.shotLog||(m.shotLog=[]);if(log.length>=160){m.shotsTruncated=true;return}
 log.push({minute:m.minute,team:s.id,player:p.name,creator:creator&&creator.id!==p.id?creator.name:'',kind,xg:q,on:!!on,goal:!!goal,...(kind==='open'&&m.fdChain?.team===s.id&&m.fdChain.carrier===p.id&&!m.fdChain.turnover?fdChainShotLocation(s,m.fdChain):fdShotLocation(kind,q,p.id,m.minute,log.length))});
 // Interactive-only identity lookup; no new saved shot-log fields or RNG.
 if(m.interactive){if(!m.fdPresentationShots||m.fdPresentationShots.minute!==m.minute)m.fdPresentationShots={minute:m.minute,ids:{}};m.fdPresentationShots.ids[log.length-1]=p.id;}
}
function fdMatchRating(x,goalDifference){
 const minutes=Math.max(0,Math.min(90,x.minutes||0));if(!minutes)return null;
 const goals=x.goals||0,assists=x.assists||0,shots=x.shots||0,passes=x.passes||0;
 const passing=passes>=5?((x.completed||0)/passes-.65)*.65:0;
 const contribution=goals*.88+assists*.58+(x.saves||0)*.09+(x.tackles||0)*.08+passing;
 const miss=Math.max(0,(x.xg||0)-goals)*.18+Math.max(0,shots-(x.onTarget||0))*.025;
 const discipline=(x.red?1.35:0)+(x.yellow||0)*.14;
 return Math.round(Math.max(3,Math.min(10,6.2+Math.max(-3,Math.min(3,goalDifference))*.13*minutes/90+contribution-miss-discipline))*10)/10;
}
function fdScoreResponse(s,other,minute){
 if(![46,71,81].includes(minute)||s.mine)return null;
 const gap=s.goals-other.goals,active=fdActive(s);
 if(active.length<9)return {tactic:'defense',press:'low',tempo:'low'};
 const condition=active.length?active.reduce((n,p)=>n+p.fitness,0)/active.length:0;
 if(gap<0&&(minute>=71||gap<=-2))return {tactic:'attack',press:condition>=65?'high':'normal',tempo:'high'};
 if(gap>0&&minute>=71)return {tactic:'defense',press:'normal',tempo:'low'};
 return null;
}
// v2.6 solo AI: decisions are deterministic, based only on the current match.
function fdCoachSnapshot(s){
 return {tactic:s.tactic||'balanced',press:s.instructions?.press||'normal',tempo:s.instructions?.tempo||'normal',width:s.instructions?.width||'normal',line:s.team?.line||'normal',build:s.team?.build||'mixed'};
}
function fdAdaptiveCoachPlan(s,other,minute){
 if(s.mine)return null;
 const active=fdActive(s),opponents=fdActive(other),gap=s.goals-other.goals,men=active.length-opponents.length;
 const condition=active.length?active.reduce((n,p)=>n+(p.fitness??100),0)/active.length:0;
 const base=s.fdCoachBase||fdCoachSnapshot(s),p={...base};
 const finish=(reason)=>({...p,reason});
 // A deficit in numbers and fatigue must not be treated as unlimited pressing capacity.
 if(active.length<=8||men<=-2){Object.assign(p,{tactic:'defense',press:'low',tempo:'low',line:'deep',build:'direct'});return finish('Sayısal eksiklik · kompakt savunma')}
 if(gap<0&&(minute>=65||gap<=-2&&minute>=46)){
  Object.assign(p,{tactic:'attack',press:condition>=70&&men>=0?'high':condition<55?'low':'normal',tempo:condition>=58?'high':'normal',line:men<0?'normal':'high',build:'direct',width:men<0?'normal':'high'});
  return finish('Skor açığı · gol arayışı');
 }
 if(gap>0&&minute>=70){
  Object.assign(p,{tactic:'defense',press:condition<65?'low':'normal',tempo:'low',line:'deep',build:'mixed',width:'normal'});
  return finish('Skor avantajı · kontrollü oyun');
 }
 if(condition<58){Object.assign(p,{press:'low',tempo:'low',line:'normal'});return finish('Kondisyon düşüşü · enerji yönetimi')}
 if(men>0&&gap<=0&&minute>=35){Object.assign(p,{tactic:'attack',press:condition>=72?'high':'normal',tempo:'normal',width:'high'});return finish('Sayısal üstünlük · alan kullanımı')}
 return finish('Başlangıç planına dönüş');
}
// Reorganize only the existing eleven, never insert a bench player or resurrect a dismissal.
function fdFormationPlan(s,formation){
 if(s.mine||!s.slots||!s.roles||!Object.hasOwn(formationMap,formation))return null;
 const slots=formationMap[formation],ids=s.line.slice();
 if(ids.length!==11||slots.length!==11||new Set(ids).size!==11||ids.some(id=>!id||!s.players[id]||s.players[id].red||s.players[id].injury))return null;
 const players=ids.map(id=>s.players[id]);
 const weights=slots.map(pos=>players.map(p=>{const f=fit(pos,p);return f>=.5?f*100:-10000}));
 const assignment=fdAssignment(weights),line=assignment.map(i=>ids[i]),fits=assignment.map((j,i)=>weights[i][j]/100);
 if(fits.some(v=>v<.5)||new Set(line).size!==11)return null;
 const roles=line.map((id,i)=>{const prev=s.roles[ids.indexOf(id)],pos=slots[i];return prev&&fdRoleDefs[prev.role]?.pos.includes(pos)?{...prev}:fdSlotRole(null,formation,i,pos)});
 return {formation,slots:slots.slice(),line,roles,mean:fits.reduce((n,v)=>n+v,0)/11};
}
function fdFormationResponse(m,s,other){
 if(s.mine||!s.formation||!s.slots||!s.roles||s.line.length!==11||fdActive(s).length!==11)return false;
 const now=m.minute,gap=s.goals-other.goals;
 if(now<46||now-(s.fdShapeLast??-20)<12)return false;
 if(!s.fdShapeBase)s.fdShapeBase=s.formation;
 const base=s.fdShapeBase,targets=gap<0&&now>=65?['3-5-2','4-4-2']:gap>0&&now>=70?['4-2-3-1']: [base];
 if(targets.includes(s.formation))return false;
 const current=s.line.reduce((n,id,i)=>n+fit(s.slots[i],s.players[id]),0)/11;
 const options=targets.filter(v=>v!==s.formation).map(v=>fdFormationPlan(s,v)).filter(p=>p&&p.mean>=Math.max(.70,current-.065));
 options.sort((a,b)=>b.mean-a.mean||targets.indexOf(a.formation)-targets.indexOf(b.formation));
 const q=options[0];if(!q)return false;
 const previous=s.formation;s.formation=q.formation;s.slots=q.slots;s.line=q.line;s.roles=q.roles;s.fdShapeLast=now;
 fdEvent(m,s,'tactic',null,previous+' → '+q.formation+' · '+(q.formation===base?'Başlangıç dizilişi':gap<0?'Gol arayışı':'Skoru koruma'));
 return true;
}
function fdAdaptiveCoachAdjust(m,s,other){
 if(s.mine)return;
 const now=m.minute,events=m.events||[];let incident=false;
 for(let i=events.length-1;i>=0&&events[i].minute>=now-1;i--)if(events[i].minute===now-1&&['goal','red'].includes(events[i].kind)){incident=true;break}
 if(![20,35,46,60,70,80,85].includes(now)&&!incident)return;
 const urgent=fdActive(s).length<=8||fdActive(other).length-fdActive(s).length>=2;
 if(!urgent&&now-(s.fdCoachLastChange??-10)<5)return;
 if(!s.fdCoachBase)s.fdCoachBase=fdCoachSnapshot(s);
 const q=fdAdaptiveCoachPlan(s,other,now),before=fdCoachSnapshot(s);
 if(q&&!Object.keys(before).every(k=>q[k]===before[k])){
  s.tactic=q.tactic;Object.assign(s.instructions,{press:q.press,tempo:q.tempo,width:q.width});
  if(s.team)Object.assign(s.team,{line:q.line,build:q.build});
  s.fdCoachLastChange=now;s.fdCoachReason=q.reason;
  fdEvent(m,s,'tactic',null,q.reason);
 }
 fdFormationResponse(m,s,other);
}
function fdScoreAdjust(m,s,other){
 if(S.worldVersion===5){fdAdaptiveCoachAdjust(m,s,other);return}

 const q=fdScoreResponse(s,other,m.minute);if(!q)return;
 if(s.tactic===q.tactic&&s.instructions.press===q.press&&s.instructions.tempo===q.tempo)return;
 s.tactic=q.tactic;s.instructions.press=q.press;s.instructions.tempo=q.tempo;
 fdEvent(m,s,'tactic',null,'Skora göre '+(q.tactic==='attack'?'hücum':'savunma')+' planı');
}
function fdLeagueExposureStep(p,clubId,minutes){
 const old=p.fdLeagueSample,valid=old&&old.club===clubId&&Number.isFinite(old.games)&&Number.isFinite(old.minutes);
 p.fdLeagueSample={club:clubId,games:(valid?old.games:0)+1,minutes:(valid?old.minutes:0)+Math.max(0,Math.min(90,minutes||0))};
}
// Presets describe actual editable instructions; match effects are derived from those instructions.
const fdPhilosophies=Object.freeze({
 balanced:{name:'Dengeli',tactic:'balanced',press:'normal',tempo:'normal',width:'normal',line:'normal',build:'mixed'},
 gegen:{name:'Gegenpress',tactic:'attack',press:'high',tempo:'high',width:'normal',line:'high',build:'mixed'},
 tiki:{name:'Tiki-taka',tactic:'balanced',press:'normal',tempo:'low',width:'normal',line:'normal',build:'short'},
 counter:{name:'Kontra atak',tactic:'defense',press:'low',tempo:'high',width:'normal',line:'deep',build:'direct'},
 block:{name:'Düşük blok',tactic:'defense',press:'low',tempo:'low',width:'low',line:'deep',build:'mixed'},
 wing:{name:'Kanat oyunu',tactic:'attack',press:'normal',tempo:'normal',width:'high',line:'normal',build:'mixed'},
 direct:{name:'Direkt futbol',tactic:'balanced',press:'normal',tempo:'high',width:'normal',line:'normal',build:'direct'}
});
function fdPhilosophyName(s){
 const p=fdCoachSnapshot(s);return Object.values(fdPhilosophies).find(q=>Object.keys(p).every(k=>p[k]===q[k]))?.name||'Özel taktik';
}
function fdTacticalProfile(s){
 const a=fdActive(s),n=Math.max(1,a.length),sum=k=>a.reduce((v,p)=>v+(Number.isFinite(p[k])?p[k]:k==='fitness'?70:10),0)/n;
 const p=fdCoachSnapshot(s);
 return {...p,condition:sum('fitness'),passing:sum('passing'),familiarity:clamp(s.formationFamiliarity??50,0,100),wide:a.filter(p=>['LB','RB','LM','RM','LW','RW'].includes(p.pos)).length,target:a.some(p=>p.pos==='ST'&&(p.heading||0)>=13)};
}
function fdTacticalEdge(a,b){
 const cap=(x,n)=>Math.max(-n,Math.min(n,x));
 let possession=0,chance=0,quality=0;
 // Familiarity rewards continuity modestly; it never overwhelms player quality or tactical matchups.
 const familiarity=clamp(((Number.isFinite(a.familiarity)?a.familiarity:50)-50)/50,-1,1);possession+=familiarity*.012;chance+=familiarity*.008;
 const fresh=cap((a.condition-65)/30,1);
 if(a.press==='high'){possession+=.012*fresh;if(b.build==='short')chance+=.012*fresh;}
 if(a.build==='short'){
  possession+=cap((a.passing-10)*.003,.022)+(b.press==='low'?.012:b.press==='high'?-.012:0);
  if(b.line==='deep')chance-=.008;
 }
 if(a.build==='direct'){
  possession-=.01;
  if(b.line==='high'){chance+=.018;quality+=.008}
  if(a.target)quality+=.004;
 }
 if(a.width==='high'){
  chance+=a.wide>=4?(b.width==='low'?.018:.006):-.012;
  if(a.wide<3)quality-=.004;
 }
 if(b.line==='deep'){chance-=.012;quality-=.006}
 if(b.press==='high'&&b.condition<58)chance+=.008;
 if(a.line==='deep'&&a.build==='direct'&&a.tempo==='high'&&b.tactic==='attack'){chance+=.012;quality+=.006}
 return {possession:cap(possession,.035),chance:cap(chance,.035),quality:cap(quality,.015)};
}
// Compact telemetry only for new solo matches involving the managed club.
function fdTelemetryTeam(m,s){
 if(!m.telemetry)return null;
 return m.telemetry.teams[s.id]||(m.telemetry.teams[s.id]={nodes:{},edges:{},zones:Array(24).fill(0),samples:0,completed:0,unlinked:0});
}
// Attribute effects are centered on 10; missing/invalid estimates remain neutral.
function fdDecisionAttr(p,k){const v=p?.[k];return Number.isFinite(v)&&v>=1&&v<=20?v:10}
function fdPassDecision(p,style){
 const a=k=>fdDecisionAttr(p,k)-10;
 const extra=clamp(a('decision')*.003+a('vision')*(style==='direct'?.004:.002)+a('control')*.002,-.055,.055);
 return clamp(.65+a('passing')*.012+(style==='short'?.07:style==='direct'?-.08:0)+extra,.45,.95);
}
function fdReceiverDecision(p,passer,forward){
 const a=k=>fdDecisionAttr(p,k)-10,vision=fdDecisionAttr(passer,'vision')-10;
 return clamp(1+a('control')*.018+a('anticipation')*.012+a('positioning')*.009+(forward>10?vision*.012+a('acceleration')*.006:0),.65,1.4);
}
function fdShotDecision(p){
 const a=k=>fdDecisionAttr(p,k)-10;
 return {frequency:clamp(1+a('decision')*.008+a('positioning')*.009+a('anticipation')*.006,.8,1.22),quality:clamp(a('composure')*.0015+a('control')*.0008,-.018,.018)};
}
function fdPressDecision(p){return clamp(1+(fdDecisionAttr(p,'workrate')-10)*.024+(fdDecisionAttr(p,'anticipation')-10)*.012,.65,1.4)}
// Deterministic role-aware target positions, normalized to the attacking direction.
function fdRoleMovement(s,i,attacking,minute=0){
 const [x,y]=fdPitchXY(s,i),pos=s.slots[i],dir=s.home===false?-1:1,p=s.players?.[s.line?.[i]],role=s.roles?.[i]?.role,duty=s.roles?.[i]?.duty;
 if(!p||p.red||p.injury||pos==='GK')return [x,y];
 const fitScale=clamp(((Number.isFinite(p.fitness)?p.fitness:85)-35)/50,.35,1);
 const pace=clamp(1+(fdDecisionAttr(p,'acceleration')-10)*.025,.75,1.25);
 const read=clamp(1+(fdDecisionAttr(p,'anticipation')-10)*.02,.8,1.2);
 const scale=fitScale*pace*read;
 const phase=.65+.35*Math.sin(minute*.31+i*1.57);
 const wide=['LB','RB','LM','RM','LW','RW'].includes(pos);
 let depth=0,inward=0;
 if(attacking){
  switch(role){
   case 'WB':depth=12;inward=-.10;break;
   case 'IF':depth=8;inward=.48;break;
   case 'AF':depth=10*phase;break;
   case 'F9':depth=-8;inward=.12;break;
   case 'W':depth=5;inward=-.14;break;
   case 'BBM':depth=6*phase;break;
   case 'AP':depth=4;inward=.15;break;
   case 'DLP':depth=-3;break;
   case 'AN':depth=-4;break;
   case 'FB':depth=3;break;
   case 'BPD':depth=2;break;
   case 'TM':depth=5;break;
   case 'PF':depth=5;break;
  }
  depth+=(duty==='attack'?3:duty==='defend'?-3:0);
 }else{
  depth=role==='PF'?5:role==='AN'?-5:role==='WB'?-6:role==='IF'?-3:role==='BBM'?-4:0;
  inward=wide?.16:.07;
  depth+=duty==='defend'?-2:duty==='attack'?2:0;
 }
 return [clamp(x+dir*depth*scale,3,97),clamp(y+(50-y)*inward*fitScale,7,93)];
}
// Approximate opponent proximity using the same role-aware target coordinates.
function fdReceiverSpace(px,py,opponents){
 const nearest=opponents.reduce((d,p)=>Math.min(d,Math.hypot(px-p[0],py-p[1])),Infinity);
 return clamp(.65+nearest*.035,.65,1.25);
}
// Defenders near the interior of a passing segment discourage that passing option.
function fdPassLaneWeight(x,y,px,py,opponents){
 const dx=px-x,dy=py-y,len=dx*dx+dy*dy;if(len<1)return 1;
 let risk=0;
 for(const [ox,oy] of opponents){
  const t=((ox-x)*dx+(oy-y)*dy)/len;if(t<=.12||t>=.88)continue;
  const distance=Math.hypot(ox-x-t*dx,oy-y-t*dy);
  risk=Math.max(risk,Math.max(0,1-distance/7));
 }
 return 1-.35*risk;
}
function fdInterceptionChance(x,y,px,py,defenders){
 const dx=px-x,dy=py-y,len=dx*dx+dy*dy;if(len<1)return 0;
 let best=0;
 for(const d of defenders){
  const t=((d.x-x)*dx+(d.y-y)*dy)/len;if(t<=.12||t>=.88)continue;
  const gap=Math.hypot(d.x-x-t*dx,d.y-y-t*dy);
  const skill=(fdDecisionAttr(d.p,'anticipation')+fdDecisionAttr(d.p,'positioning')+fdDecisionAttr(d.p,'tackling'))/60;
  best=Math.max(best,Math.max(0,1-gap/7)*(.04+.16*skill));
 }
 return clamp(best,0,.20);
}
// Bounded zonal marking: each defender tracks at most one nearby attacker.
function fdMarkingTargets(defenders,attackers,dir){
 const used=new Set();
 return defenders.map(d=>{
  if(d.p.pos==='GK')return d;
  const candidates=attackers.filter(a=>!used.has(a.p.id)&&a.p.pos!=='GK').map(a=>({a,distance:Math.hypot(a.x-d.x,a.y-d.y)})).sort((a,b)=>a.distance-b.distance||a.a.p.id-b.a.p.id);
  const target=candidates[0];if(!target||target.distance>18)return d;
  used.add(target.a.p.id);
  const skill=(fdDecisionAttr(d.p,'positioning')+fdDecisionAttr(d.p,'anticipation'))/40;
  const tx=target.a.x+dir*3,ty=target.a.y,dx=tx-d.x,dy=ty-d.y;
  const scale=Math.min(.25+.25*skill,6/Math.max(1,Math.hypot(dx,dy)));
  return {...d,x:clamp(d.x+dx*scale,3,97),y:clamp(d.y+dy*scale,7,93)};
 });
}
// Back line shifts together toward the ball, preserving the goalkeeper and bounded spacing.
function fdDefensiveBlock(defenders,ballX,ballY,dir,line='normal',press='normal'){
 const back=defenders.filter(d=>['CB','LB','RB'].includes(d.p.pos));if(!back.length)return defenders;
 const center=back.reduce((n,d)=>n+d.x,0)/back.length;
 const shift=clamp((ballX-center)*.12,-5,5)+(line==='high'?-dir*3:line==='deep'?dir*3:0);
 const lateral=clamp((ballY-50)*.16,-6,6),compact=press==='high'?.88:press==='low'?.97:.93;
 return defenders.map(d=>['CB','LB','RB'].includes(d.p.pos)?{...d,x:clamp(d.x+shift,3,97),y:clamp(50+(d.y-50)*compact+lateral,7,93)}:d);
}
// Offside position at the instant of the pass, in the attacking direction.
function fdPassOffside(ballX,receiverX,defenders,dir){
 const ordered=defenders.map(d=>dir*d.x).sort((a,b)=>b-a);
 if(ordered.length<2)return false;
 const receiver=dir*receiverX;
 return receiver>dir*50&&receiver>dir*ballX+.15&&receiver>ordered[1]+.15;
}
// Coordinated pressure is limited to nearby outfield players and scaled by fatigue.
function fdPressBlock(defenders,x,y,press='normal'){
 const count=press==='high'?3:press==='low'?1:2,radius=press==='high'?23:press==='low'?9:16;
 const nearest=defenders.filter(d=>d.p.pos!=='GK').map(d=>({d,dist:Math.hypot(d.x-x,d.y-y)})).filter(q=>q.dist<=radius).sort((a,b)=>a.dist-b.dist||a.d.p.id-b.d.p.id).slice(0,count);
 const selected=new Set(nearest.map(q=>q.d.p.id));
 return defenders.map(d=>{
  if(!selected.has(d.p.id))return d;
  const dx=x-d.x,dy=y-d.y,dist=Math.hypot(dx,dy);
  const fitness=clamp((Number.isFinite(d.p.fitness)?d.p.fitness:85)/100,.2,1);
  const step=Math.min(Math.max(0,dist-2), (press==='high'?5:press==='low'?2:3.5)*fitness*fdPressDecision(d.p));
  return {...d,x:clamp(d.x+dx*step/Math.max(1,dist),3,97),y:clamp(d.y+dy*step/Math.max(1,dist),7,93)};
 });
}
function fdDuelChance(carrier,defender){
 const avg=(p,keys)=>keys.reduce((n,k)=>n+fdDecisionAttr(p,k),0)/keys.length;
 const attack=avg(carrier,['dribbling','control','balance','strength','composure']);
 const defense=avg(defender,['tackling','positioning','strength','anticipation','balance']);
 return clamp(.5+(attack-defense)*.035,.15,.85);
}
// Close-contact pressure duel during an attempted pass.
function fdDuelLossChance(attacker,defender,distance){
 if(distance>=7)return 0;
 const mean=(p,keys)=>keys.reduce((n,k)=>n+fdDecisionAttr(p,k),0)/keys.length;
 const attack=mean(attacker,['dribbling','control','balance','strength','composure']);
 const defense=mean(defender,['tackling','positioning','strength','anticipation']);
 const fatigue=p=>clamp((Number.isFinite(p.fitness)?p.fitness:85)/100,.2,1);
 return clamp((1-distance/7)*(.12+(defense*fatigue(defender)-attack*fatigue(attacker))*.012),0,.30);
}
function fdTelemetryPass(m,s,passer,active,index,random=null){
 const t=fdTelemetryTeam(m,s);if(!t)return;
 const origin=s.line.indexOf(passer.id),[x,y]=fdRoleMovement(s,origin,true,m.minute),direct=s.team?.build==='direct';
 const rival=random?m.sides?.find(q=>q.id!==s.id):null,targets=rival?active.map(p=>{const [x,y]=fdRoleMovement(s,s.line.indexOf(p.id),true,m.minute);return {x,y,p}}):[],defenders=rival?fdPressBlock(fdMarkingTargets(fdDefensiveBlock(fdActive(rival).map(p=>{const [x,y]=fdRoleMovement(rival,rival.line.indexOf(p.id),false,m.minute);return {x,y,p}}),x,y,s.home?1:-1,rival.team?.line,rival.instructions?.press),targets,s.home?1:-1),x,y,rival.instructions?.press):[],opponents=defenders.map(d=>[d.x,d.y]);
 if(random&&rival){const close=defenders.filter(d=>d.p.pos!=='GK').map(d=>({d,gap:Math.hypot(d.x-x,d.y-y)})).sort((a,b)=>a.gap-b.gap||a.d.p.id-b.d.p.id)[0];if(close&&close.gap<5&&random()<.30*(1-close.gap/5)){s.duels=(s.duels||0)+1;rival.duels=(rival.duels||0)+1;if(random()>=fdDuelChance(passer,close.d.p)){rival.duelsWon=(rival.duelsWon||0)+1;rival.tackles=(rival.tackles||0)+1;close.d.p.tackles=(close.d.p.tackles||0)+1;return null}s.duelsWon=(s.duelsWon||0)+1}}
 if(random&&rival){const nearest=defenders.filter(d=>d.p.pos!=='GK').map(d=>({d,dist:Math.hypot(d.x-x,d.y-y)})).sort((a,b)=>a.dist-b.dist||a.d.p.id-b.d.p.id)[0];if(nearest&&nearest.dist<7&&random()<fdDuelLossChance(passer,nearest.d.p,nearest.dist)){rival.tackles=(rival.tackles||0)+1;nearest.d.p.tackles=(nearest.d.p.tackles||0)+1;return null}}
 const candidates=active.filter(p=>p.id!==passer.id).map(p=>{
  const [px,py]=fdRoleMovement(s,s.line.indexOf(p.id),true,m.minute),distance=Math.hypot(px-x,py-y),forward=(px-x)*(s.home?1:-1);
  return {p,w:Math.max(1,(direct?18+forward*.35-distance*.08:28-distance*.32)*fdReceiverDecision(p,passer,forward)*(opponents.length?fdReceiverSpace(px,py,opponents)*fdPassLaneWeight(x,y,px,py,opponents):1))};
 });
 if(!candidates.length){if(!random){t.completed++;t.unlinked++}return}
 // Recipient is a deterministic model allocation, not a physical ball trajectory.
 let hash=Math.imul((m.minute||0)+1,16777619)^Math.imul(passer.id,31)^Math.imul(index+1,2654435761)^s.id;
 hash=Math.imul(hash^(hash>>>16),0x45d9f3b);hash^=hash>>>16;
 let roll=(hash>>>0)/4294967296*candidates.reduce((n,q)=>n+q.w,0),receiver=candidates[candidates.length-1].p;
 for(const q of candidates){roll-=q.w;if(roll<0){receiver=q.p;break}}
 if(random&&rival){const [px,py]=fdRoleMovement(s,s.line.indexOf(receiver.id),true,m.minute);if(fdPassOffside(x,px,defenders,s.home?1:-1)){s.offsides=(s.offsides||0)+1;if(m.interactive)fdEvent(m,s,'offside',receiver,'Ofsayt');return null}if(random()<fdInterceptionChance(x,y,px,py,defenders.filter(d=>d.p.pos!=='GK'))){rival.interceptions=(rival.interceptions||0)+1;return null}}
 t.completed++;
 for(const p of [passer,receiver])if(!t.nodes[p.id])t.nodes[p.id]={name:p.name,pos:p.pos};
 const key=passer.id+':'+receiver.id;t.edges[key]=(t.edges[key]||0)+1;return receiver;
}
// A bounded possession sequence: the receiver of a completed pass becomes the next passer.
function fdChainPasses(m,s,active,first,budget,random=Math.random){
 const style=s.team?.build||'mixed',chain={team:s.id,carrier:first.id,creator:null,completed:0,attempts:0,turnover:false,links:[]};
 let carrier=first;
 const limit=Math.min(Math.max(0,budget),style==='short'?4:style==='direct'?2:3);
 for(let i=0;i<limit&&active.length>1;i++){
  chain.attempts++;s.passes=(s.passes||0)+1;carrier.passes=(carrier.passes||0)+1;
  const accuracy=fdPassDecision(carrier,style);
  if(random()>=accuracy){chain.turnover=true;break}
  const receiver=fdTelemetryPass(m,s,carrier,active,i,random);if(!receiver){chain.turnover=true;break}
  s.completed=(s.completed||0)+1;carrier.completed=(carrier.completed||0)+1;
  chain.completed++;chain.creator=carrier.id;chain.carrier=receiver.id;chain.links.push([carrier.id,receiver.id]);
  carrier=receiver;
  // A promising attacking recipient can end the buildup before another pass is attempted.
  if(carrier.pos!=='GK'&&chain.completed>=1&&['ST','AM','LW','RW'].includes(s.slots[s.line.indexOf(carrier.id)]))break;
 }
 s.fdLastPasser=chain.creator;return chain;
}
// A minute aggregates several bounded buildups; each loss ends its own sequence.
function fdMinuteBuildup(m,s,active,first,budget){
 let remaining=Math.min(12,Math.max(0,budget)),carrier=first,last=null,eligible=null;
 for(let j=0;j<12&&remaining>0&&active.length>1;j++){
  const q=fdChainPasses(m,s,active,carrier,remaining);
  if(!q.attempts)break;
  remaining-=q.attempts;last=q;
  if(!q.turnover&&q.completed>0&&s.players[q.carrier]?.pos!=='GK')eligible=q;
  carrier=q.turnover?fdWeighted(active,p=>(p.passing+3)*fdRoleEffect(s,p,'create')):s.players[q.carrier];
 }
 // Select the most recent successful shot-eligible buildup, not a failed sequence.
 const result=eligible||last||{team:s.id,carrier:first.id,creator:null,completed:0,attempts:0,turnover:false,links:[]};
 // Snapshot the selected sequence before later substitutions or dismissals change its participants.
 if(m.interactive&&result.links.length){
  const ids=[result.links[0][0],...result.links.map(q=>q[1])];
  result.display={minute:m.minute,ids:ids.slice(),points:ids.map(id=>{const [x,y]=fdRoleMovement(s,s.line.indexOf(id),true,m.minute);return [x,y]}),names:ids.map(id=>s.players[id]?.name||'—')};
 }
 s.fdLastPasser=result.creator;return result;
}
function fdChainShotLocation(s,chain){
 const slot=s.line.indexOf(chain.carrier),[x,y]=fdRoleMovement(s,slot,true,s.clock||0),nx=s.home?x:100-x,ny=s.home?y:100-y;
 return {x:Math.round(clamp(68+(nx-50)*.55+Math.min(8,chain.completed*1.5),60,92)),y:Math.round(clamp(50+(ny-50)*.55,15,85))};
}
function fdTelemetryZones(m,attack){
 if(!m.telemetry)return;
 for(const s of m.sides){
  const t=fdTelemetryTeam(m,s);
  for(let i=0;i<s.line.length;i++){
   const p=s.players[s.line[i]];if(!p||p.red||p.injury)continue;
   // Role-aware positions sampled before buildup; not physical tracking.
   const [x,y]=fdRoleMovement(s,i,s.id===attack?.id,m.minute),nx=s.home?x:100-x,ny=s.home?y:100-y;
   const col=Math.max(0,Math.min(5,Math.floor(nx/100*6))),row=Math.max(0,Math.min(3,Math.floor(ny/100*4)));
   t.zones[row*6+col]++;t.samples++;
  }
 }
}
// Optional halftime intervention: match-local morale only, no extra random draws or permanent player edits.
const fdHalfTalkLabels={encourage:'Cesaretlendir',calm:'Sakinleştir',praise:'Öv',demand:'Daha fazlasını iste'};
function fdHalfTalkEffect(p,gap,choice){
 const morale=Number.isFinite(p.morale)?p.morale:80;
 let delta=choice==='encourage'?(gap<=0?3:1):choice==='calm'?(gap<0||morale<65?2:1):choice==='praise'?(gap>0?3:gap===0?1:-2):choice==='demand'?(gap<0&&morale>=60?2:morale<60?-2:gap>0?-1:1):0;
 return Math.max(20,Math.min(100,morale+delta))-morale;
}
function fdHalfTalkApply(m,choice){
 if(!m?.interactive||m.finished||m.minute!==45||m.fdHalfTalk||!Object.hasOwn(fdHalfTalkLabels,choice))return null;
 const s=m.sides?.find(q=>q.mine),other=m.sides?.find(q=>q!==s);if(!s||!other)return null;
 const active=fdActive(s);if(!active.length)return null;
 const gap=s.goals-other.goals;let total=0;
 for(const p of active){const base=Number.isFinite(p.morale)?p.morale:80,delta=fdHalfTalkEffect(p,gap,choice);p.morale=base+delta;total+=delta}
 const q={choice,players:active.length,average:Math.round(total/active.length*10)/10};m.fdHalfTalk=q;fdEvent(m,s,'talk',null,fdHalfTalkLabels[choice]+' · maç içi moral '+(q.average>0?'+':'')+q.average);return q;
}
function fdLiveHalfTalk(choice){
 if(!S||S.fdShared||!fdLive)return;fdLivePauseForDecision();
 if(fdHalfTalkApply(fdLive,choice))fdLiveRender();
}
function fdMinute(m){
 if(m.finished)return;m.minute++;for(let s of m.sides)s.clock=m.minute;let [a,b]=m.sides;if(!S.fdShared){fdScoreAdjust(m,a,b);fdScoreAdjust(m,b,a)}let ap=fdPower(a),bp=fdPower(b);
 for(let s of m.sides)for(let p of fdActive(s)){p.minutes++;p.fitness=clamp(p.fitness-(s.instructions.press==='high'?.27:s.instructions.press==='low'?.13:.20)-(s.instructions.tempo==='high'?.055:0)-.12*(fdRoleEffect(s,p,'work')-1),20,100)}
 const advanced=!S.fdShared&&S.worldVersion===5,pa=advanced?fdTacticalProfile(a):null,pb=advanced?fdTacticalProfile(b):null,ea=advanced?fdTacticalEdge(pa,pb):null,eb=advanced?fdTacticalEdge(pb,pa):null;
 const share=clamp(.5+(ea?ea.possession-eb.possession:0)+(ap-bp)*.006+(a.home?.025:0)+(a.instructions.press==='high'?.02:0)-(b.instructions.press==='high'?.02:0),.24,.76);
 let attack=Math.random()<share?a:b,defend=attack===a?b:a;attack.possession++;fdTelemetryZones(m,attack);m.fdChain=null;let offside=fdRoleMinute(m,attack,defend);const chain=m.fdChain;if(m.interactive){const progress=attack.home?1:-1;m.visual={team:attack.id,x:clamp(50+progress*(9+Math.random()*24),5,95),y:12+Math.random()*76,kind:'possession'};if(chain){const i=attack.line.indexOf(chain.carrier),[x,y]=fdRoleMovement(attack,i,true,m.minute);m.visual={team:attack.id,x,y,kind:chain.turnover?'turnover':'possession',carrier:chain.turnover?null:chain.carrier}}}
 let aa=attack===a?ap:bp,dd=attack===a?bp:ap;
 const edge=attack===a?ea:eb;
 let chance=clamp(.23+(edge?.chance||0)+(aa-dd)*.0025+(attack.tactic==='attack'?.045:attack.tactic==='defense'?-.04:0)+(attack.instructions.tempo==='high'?.035:attack.instructions.tempo==='low'?-.025:0)+(attack.instructions.width==='high'?.012:0)+(fdRoleChance(attack)-1)*.03-(fdRoleDefense(defend)-1)*.03+(attack.team?.build==='direct'?.015:0),.07,.46);
 const ready=chain?(!chain.turnover&&chain.completed>0&&attack.players[chain.carrier]?.pos!=='GK'):true;
 const individual=chain?fdShotDecision(attack.players[chain.carrier]):{frequency:1,quality:0};
 if(!offside&&ready&&Math.random()<(chain?Math.min(.55,chance*1.10*individual.frequency):chance)){
  let attackers=fdActive(attack).filter(p=>p.pos!=='GK'),shooter=chain?attack.players[chain.carrier]:fdWeighted(attackers,p=>(['ST','LW','RW','AM'].includes(p.pos)?3:1)*(p.finishing+5)*fdRoleEffect(attack,p,'shot'));if(shooter){attack.shots++;shooter.shots=(shooter.shots||0)+1;if(m.interactive){m.visual={team:attack.id,x:attack.home?83:17,y:28+Math.random()*44,kind:'shot'};if(chain){const loc=fdChainShotLocation(attack,chain);m.visual={team:attack.id,x:attack.home?loc.x:100-loc.x,y:attack.home?loc.y:100-loc.y,kind:'shot',carrier:shooter.id}}}
   let keeper=fdActive(defend).find(p=>p.pos==='GK'),quality=clamp(.075+(edge?.quality||0)+individual.quality+(shooter.finishing-10)*.006+(aa-dd)*.0016+(keeper?-(keeper.ability-55)*.0007:.12)+Math.random()*.075,.025,.45);
   attack.xg+=quality;const creator=!S.fdShared?attack.players[attack.fdLastPasser]:null;const chanceCreator=creator&&creator.id!==shooter.id&&creator.pos!=='GK'&&!creator.red&&!creator.injury?creator:null;let goal=Math.random()<quality;
   let on=goal||Math.random()<.31;if(on){attack.onTarget++;shooter.onTarget=(shooter.onTarget||0)+1}if(on&&!goal&&keeper){defend.saves++;keeper.saves=(keeper.saves||0)+1}if(!S.fdShared)fdRecordShot(m,attack,shooter,chanceCreator,'open',quality,on,goal);
   if(goal){if(m.interactive)m.visual={team:attack.id,x:attack.home?98:2,y:50,kind:'goal'};attack.goals++;shooter.goals++;let assist=S.fdShared?fdWeighted(attackers.filter(p=>p.id!==shooter.id),p=>(p.passing+2)*fdRoleEffect(attack,p,'create')):chanceCreator;let credited=assist&&Math.random()<.78;if(credited)assist.assists++;fdEvent(m,attack,'goal',shooter,credited?('Asist: '+assist.name):'');}
   else if(Math.random()<.15){attack.corners++;if(m.interactive)fdEvent(m,attack,'corner',fdSetPiecePlayer(attack,'corner'),'Korner');if(Math.random()<.35)fdSetPieceAttempt(m,attack,defend,'corner');}
  }
 }
 if(Math.random()<.22){let p=fdWeighted(fdActive(defend).filter(x=>x.pos!=='GK'),x=>x.yellow?0.8:1);if(p){defend.fouls++;if(Math.random()<.014)fdSetPieceAttempt(m,attack,defend,'penalty');else if(Math.random()<.09)fdSetPieceAttempt(m,attack,defend,'freekick');let cardChance=.12+m.ref.strict*.0013+(defend.instructions.press==='high'?.04:0)+(defend.team?.tackle==='hard'?.07:defend.team?.tackle==='easy'?-.04:0);
  if(Math.random()<cardChance){p.yellow++;defend.yellows++;fdEvent(m,defend,'yellow',p);if(p.yellow>=2){p.red=1;defend.reds++;fdEvent(m,defend,'red',p,'İkinci sarı kart');}}
  else if(Math.random()<.006){p.red=1;defend.reds++;fdEvent(m,defend,'red',p,'Doğrudan kırmızı kart');}
 }}
 for(let s of m.sides){if(Math.random()<.0018){let p=fdWeighted(fdActive(s),x=>100-x.fitness+10);if(p){p.injury=rnd(1,4);fdEvent(m,s,'injury',p,'Oyuna devam edemiyor');if(!s.mine||S.subAuto)fdAutoSub(m,s)}}if([55,65,75].includes(m.minute)&&(!s.mine||S.subAuto)){fdAutoSub(m,s);if(m.minute>=65)fdAutoSub(m,s)}}
 if(m.minute===45)fdEvent(m,a,'half',null,'Devre arası');if(m.minute>=90)m.finished=true;
}
function fdRunMatch(m,to=90){while(m.minute<to&&!m.finished)fdMinute(m);return m}
function fdApplyMatch(m,a,b){
 if(!m.finished)throw Error('Maç tamamlanmadı');
 for(let s of m.sides){let c=club(s.id),other=m.sides.find(x=>x.id!==s.id),g=s.goals,h=other.goals,stats=c.stats;stats.p++;stats.gf+=g;stats.ga+=h;stats.w+=Number(g>h);stats.d+=Number(g===h);stats.l+=Number(g<h);stats.pts+=g>h?3:g===h?1:0;
  c.power=fdPower(s);
  for(let p of roster(c.id)){
   const wasSuspended=p.fdBan>0;
   if(wasSuspended)p.fdBan--;
   let x=s.players[p.id];if(!S.fdShared&&c.id===S.manager.club&&typeof fdRecentLoadRecord==='function')fdRecentLoadRecord(p,c.id,S.year*52+S.week,x?.minutes||0);if(typeof fdDevMarkSenior==='function')fdDevMarkSenior(p,c,x?.minutes||0);if(!S.fdShared&&typeof fdCompetitionContext!=='undefined'&&fdCompetitionContext==='league')fdLeagueExposureStep(p,c.id,x?.minutes||0);
   const eligible=!wasSuspended&&!p.injury&&!x?.injury&&(p.fitness>=70||x?.minutes>=45);
   const concern=fdRoleMatch(p,x?.minutes||0,eligible);
   if(!S.fdShared&&c.id===S.manager.club&&typeof fdCompletionRequestStep==='function'){
    const request=fdCompletionRequestStep(p,concern,eligible,S.year*52+S.week);
    if(request==='requested')log(p.name+' sürekli forma süresi endişesi nedeniyle transfer talebinde bulundu.');
    else if(request==='withdrawn')log(p.name+' transfer talebini geri çekti.');
   }
   if(concern?.newConcern&&c.id===S.manager.club)log(p.name+' sözleşmesindeki oynama süresi beklentisinden memnun değil.');
   if(concern?.resolved&&c.id===S.manager.club)log(p.name+' forma süresi endişesini geride bıraktı.');
   if(!x||!x.minutes){if(!p.fdTerm?.role&&p.ability>=c.quality&&!p.injury&&!wasSuspended)p.morale=clamp(p.morale-1,20,100);continue}
   for(let [a,b] of [['fdPasses','passes'],['fdCompleted','completed'],['fdShots','shots'],['fdOnTarget','onTarget'],['fdTackles','tackles'],['fdSaves','saves']])if(x[b])p[a]=(p[a]||0)+x[b];p.apps++;if(x.started)p.starts++;p.goals+=x.goals;p.fdAssists=(p.fdAssists||0)+x.assists;p.fdMinutes=(p.fdMinutes||0)+x.minutes;
   if(!S.fdShared&&typeof fdClubSeasonRecord==='function')fdClubSeasonRecord(p,c.id,S.year,x,c.id===S.manager.club);
   p.fitness=Math.min(p.fitness,Math.round(x.fitness));p.morale=clamp(p.morale+(g>h?2:g<h?-3:0),20,100);
   if(!S.fdShared){x.matchRating=m.engineModel==='spatial-v1'&&Number.isFinite(x.matchRating)&&x.matchRating>=3&&x.matchRating<=10?x.matchRating:fdMatchRating(x,g-h);p.form=clamp(p.form*.45+x.matchRating*.55,4,10);p.fdXg=(p.fdXg||0)+(x.xg||0);p.fdXa=(p.fdXa||0)+(x.xa||0);p.fdRatingSum=(p.fdRatingSum||0)+x.matchRating;p.fdRatingGames=(p.fdRatingGames||0)+1}else p.form=clamp(p.form*.45+(6.3+(g-h)*.18+x.goals*.65+x.assists*.35-x.red*.9+rnd(-6,7)/10)*.55,4,10);
   p.fdYellow=(p.fdYellow||0)+x.yellow;p.fdRed=(p.fdRed||0)+x.red;
   if(x.red)p.fdBan=Math.max(p.fdBan||0,x.yellow>=2?1:2);
   else if(x.yellow&&p.fdYellow%4===0)p.fdBan=Math.max(p.fdBan||0,1);
   if(x.injury){if(!S.fdShared&&m.engineModel==='spatial-v1'&&x.injury>=(p.injury||0))p.fdInjury={type:x.injury>=3?'Ağır maç sakatlığı (simülasyon)':'Hafif maç sakatlığı (simülasyon)',year:S.year,week:S.week,original:x.injury};p.injury=Math.max(p.injury||0,x.injury);}
  }
 }
 let [x,y]=m.sides;const r={a:a.id,b:b.id,g1:x.goals,g2:y.goals,week:S.week};S.last.unshift(r);S.last=S.last.slice(0,100);if([a.id,b.id].includes(S.manager.club))log(a.name+' '+x.goals+'–'+y.goals+' '+b.name);
 fdExactResult=m;
}
function fdLeagueFixtureNow(c){if(!c||S.deferForeign===S.year&&c.country!=='Türkiye')return null;let f=fixtures(c.tier,c.country),idx=matchIndex(S.week,f.length);return f[idx]?.find(x=>x.includes(c.id))||null}
// Development-only session switch. Browser preference stays outside the career save.
function fdSpatialReadPreference(){try{return typeof localStorage!=='undefined'&&localStorage.getItem('fd-spatial-engine-v1')==='physical'}catch{return false}}
function fdSpatialWritePreference(value){try{if(typeof localStorage!=='undefined')localStorage.setItem('fd-spatial-engine-v1',value?'physical':'classic')}catch{/* storage disabled */}}
let fdSpatialCareerEnabled=fdSpatialReadPreference(),fdSpatialCupContext=false,fdSpatialCupIdentity=null;
// Live matches use the integrated spatial view by default; the classic path remains for compatibility and engine tests.
let fdSpatialLiveEnabled=true;
let fdSpatialStrict=false,fdSpatialAudit={attempts:0,successes:0,fallbacks:0};
function fdSpatialCareerSetEnabled(value,strict=false){fdSpatialCareerEnabled=value===true;fdSpatialLiveEnabled=fdSpatialCareerEnabled;fdSpatialStrict=fdSpatialCareerEnabled&&strict===true;fdSpatialAudit={attempts:0,successes:0,fallbacks:0};return fdSpatialCareerEnabled}
function fdSpatialCareerAudit(){return {...fdSpatialAudit}}
function fdSpatialCareerSupported(){return !!S&&S.worldVersion===5&&!S.fdShared&&!S.manager.retired}
function fdSpatialCareerToggle(){
 if(!fdSpatialCareerSupported()||fdLive||fdPendingMatch)return false;
 fdSpatialCareerSetEnabled(!fdSpatialCareerEnabled);fdSpatialWritePreference(fdSpatialCareerEnabled);render();return true
}
function fdSpatialCareerPanel(){
 if(!fdSpatialCareerSupported())return '';
 return '<section class="card" id="fdEngineChoice"><h3>Maç motoru</h3><p class="muted">'+(fdSpatialCareerEnabled?'Fiziksel motor (ön izleme) etkin. Uygun lig ve kupa maçlarında kullanılır.':'Klasik motor etkin. Fiziksel motoru seçerek deneyebilirsin.')+' Tercih bu tarayıcıda hatırlanır; kariyer dosyasına yazılmaz.</p><button type="button" aria-pressed="'+fdSpatialCareerEnabled+'" onclick="fdSpatialCareerToggle()">'+(fdSpatialCareerEnabled?'Klasik motora dön':'Fiziksel motoru dene')+'</button></section>'
}
function fdSpatialLeagueResult(m){
 if(!fdSpatialCareerEnabled||S.fdShared||S.worldVersion!==5||(fdCompetitionContext!=='league'&&!fdSpatialCupContext)||m.interactive||m.minute!==0||m.finished||!m.sides.some(s=>s.mine) )return null;
 fdSpatialAudit.attempts++;
 try{
  if(typeof FDSpatialCareer==='undefined'||typeof FDSpatial==='undefined')throw Error('Spatial engine unavailable');
  const seed=FDSpatialCareer.seedFor(m);
  const result=FDSpatialCareer.simulate(m,FDSpatial,seed,{autoManager:S.subAuto===true,knockout:fdSpatialCupContext});fdSpatialAudit.successes++;return result;
 }catch(error){fdSpatialAudit.fallbacks++;if(fdSpatialStrict)throw error;console.warn('Spatial league trial rejected; original match engine retained',error);return null}
}
function fdReportMinute(e){return String(Number.isInteger(e?.minute)?e.minute:0)+(Number.isInteger(e?.addedMinute)&&e.addedMinute>0?'+'+e.addedMinute:'')}
function fdPendingMatches(m,a,b,year,week,identity){return !!m&&m.year===year&&m.week===week&&m.a===a&&m.b===b&&(m.cupId?!!identity&&m.cupId===identity.id&&m.cupRound===identity.round:!identity)}
function fdMatchBase(a,b){
 let m=fdPendingMatch;
 if(fdPendingMatches(m,a.id,b.id,S.year,S.week,fdSpatialCupIdentity)){fdApplyMatch(m,a,b);fdPendingMatch=null;return}
 const fresh=fdCreateMatch(a,b),result=fdSpatialLeagueResult(fresh)||fdRunMatch(fresh);fdApplyMatch(result,a,b);
}
function fdLiveFixtureCurrent(m){
 if(!m||!S||S.manager.retired||m.year!==S.year||m.week!==S.week||fdPendingMatch)return false;
 if(m.cupId){if(S.fdShared||S.worldVersion!==5)return false;const cup=fdSpatialCupFixture(m.cupId);return !!cup&&cup.round===m.cupRound&&cup.pair[0]===m.a&&cup.pair[1]===m.b}
 const f=fdLeagueFixtureNow(me());return !!f&&f[0]===m.a&&f[1]===m.b
}
function fdSpatialLiveCurrent(m,career){return fdLive===m&&S===career&&!S.fdShared&&S.worldVersion===5&&fdLiveFixtureCurrent(m)}
function fdSpatialOpenLive(m){
 if(!fdSpatialLiveEnabled||!fdSpatialCareerSupported())return false;
 const career=S;
 try{if(typeof FDSpatialView==='undefined'||typeof FDSpatialCareer==='undefined'||typeof FDSpatial==='undefined')throw Error('Spatial live engine unavailable');
 const opened=FDSpatialView.openCareer(m,{current:()=>fdSpatialLiveCurrent(m,career),finish:result=>{if(!fdSpatialLiveCurrent(m,career))throw Error('Maç artık geçerli değil');fdLive=result;fdLiveFinish()},cancel:()=>{if(fdLive===m)fdLiveCancel()}});if(!opened)throw Error('Spatial live dialog refused to open');return true}
 catch(error){if(fdSpatialStrict)throw error;console.warn('Spatial live trial could not start',error);return false}
}
function fdLiveStart(){
 let c=me(),f=fdLeagueFixtureNow(c);if(!f||S.manager.retired||fdLive)return;
 fdLiveStartFixture(f,null);
}
function fdLiveCupStart(id){if(!fdSpatialLiveEnabled||S.fdShared||S.worldVersion!==5||S.manager.retired||fdLive)return;const cup=fdSpatialCupFixture(id);if(cup)fdLiveStartFixture(cup.pair,cup)}
// Kickoff preparation may lazily initialize club staff or tactical records.
function fdLivePrepare(f,cup){
 const career=S,isolated=!S.fdShared&&S.worldVersion===5,priorContext=fdCompetitionContext;
 if(isolated){S=JSON.parse(JSON.stringify(career));invalidateRoster()}
 let original=[];
 try{
  const a=club(f[0]),b=club(f[1]),pool=roster(a.id).concat(roster(b.id)),recovery={};
  original=pool.map(p=>[p,p.fitness,p.injury]);if(cup)fdCompetitionContext=cup.name;
  for(const p of pool){p.fitness=clamp(p.fitness+rnd(8,15),0,100);p.injury=Math.max(0,p.injury-1);recovery[p.id]=[p.fitness,p.injury]}
  const match=fdCreateMatch(a,b,true);match.recovery=recovery;if(cup){match.cupId=cup.id;match.cupRound=cup.round}return match
 }finally{
  fdCompetitionContext=priorContext;
  if(isolated){S=career;invalidateRoster()}else for(const [p,fitness,injury] of original){p.fitness=fitness;p.injury=injury}
 }
}
function fdLiveStartFixture(f,cup){
 fdLive=fdLivePrepare(f,cup);
 let opened=false;try{opened=fdSpatialOpenLive(fdLive)}catch(error){fdLive=null;throw error}
 if(!opened){if(cup){fdLive=null;alert('Fiziksel kupa maçı açılamadı. Haftayı normal şekilde ilerletebilirsin.');return}fdLiveRender()}
}
function fdLiveSubChoices(s,slot){
 if(!Number.isInteger(slot)||slot<0||slot>=s.slots.length)return [];
 const out=s.players[s.line[slot]];if(!out)return [];
 return s.bench.filter(id=>fdCanSub(s,slot,id)).map(id=>{const p=s.players[id];return {id,name:p.name,pos:p.pos,fitness:Math.round(p.fitness),fit:Math.round(fit(s.slots[slot],p)*100),gain:Math.round(fdSubQuality(p,s.slots[slot])-fdSubQuality(out,s.slots[slot],true))}}).sort((a,b)=>b.gain-a.gain||b.fit-a.fit||a.id-b.id);
}
// Advisory only: choose legal replacements based on the actual live match, not pre-match form alone.
function fdLiveDecisionRows(m,s){
 if(!m||m.finished||!s)return [];
 const other=m.sides?.find(q=>q.id!==s.id),gap=s.goals-(other?.goals||0);
 return s.line.flatMap((id,slot)=>{
  const p=s.players[id],pos=s.slots[slot];if(!p||p.red)return [];
  const injured=!!p.injury,fitness=Math.round(p.fitness??100),rating=fdMatchRating(p,gap);
  if(pos==='GK'&&!injured&&fitness>=35)return [];
  const choices=fdLiveSubChoices(s,slot).filter(q=>injured||q.fit>=50);
  if(!choices.length)return [];
  const q=choices[0],reasons=[];
  if(injured)reasons.push('Sakatlık');
  if(fitness<70)reasons.push('Yorgunluk');
  if(p.yellow)reasons.push('Sarı kart');
  if(p.minutes>=25&&rating!==null&&rating<6.1)reasons.push('Düşük maç puanı');
  if(q.gain>=8)reasons.push('Tahmini katkı artışı');
  if(!injured&&(m.minute<25||!reasons.length||q.gain< -12))return [];
  const priority=injured?1000+q.gain:q.gain+Math.max(0,78-fitness)*.4+(p.yellow?5:0)+(p.minutes>=25&&rating!==null?Math.max(0,6.3-rating)*8:0);
  if(!injured&&priority<5)return [];
  return [{slot,out:id,outName:p.name,inId:q.id,inName:q.name,fitness,rating,gain:q.gain,reasons,priority}];
 }).sort((a,b)=>b.priority-a.priority||a.slot-b.slot||a.inId-b.inId).slice(0,3);
}

/* Pair planning is advisory: both slots and incoming players must be distinct. */
function fdLivePairPick(rows,choicesFor,remaining){
 if(remaining<2||!Array.isArray(rows))return null;
 let best=null;
 for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
  const a=rows[i],b=rows[j];if(a.slot===b.slot||a.out===b.out)continue;
  for(const x of choicesFor(a.slot))for(const y of choicesFor(b.slot)){
   if(x.id===y.id||x.id===a.out||x.id===b.out||y.id===a.out||y.id===b.out)continue;
   if((!a.reasons.includes('Sakatlık')&&(x.fit<50||x.gain< -12))||(!b.reasons.includes('Sakatlık')&&(y.fit<50||y.gain< -12)))continue;
   const score=a.priority+b.priority+x.gain-a.gain+y.gain-b.gain;
   if(!best||score>best.score)best={score,moves:[{slot:a.slot,out:a.out,outName:a.outName,inId:x.id,inName:x.name,gain:x.gain},{slot:b.slot,out:b.out,outName:b.outName,inId:y.id,inName:y.name,gain:y.gain}]};
  }
 }
 return best;
}
function fdLivePairAdvice(m,s,rows){
 if(!m||m.finished||!s)return null;
 return fdLivePairPick(rows,slot=>fdLiveSubChoices(s,slot),(s.subLimit||5)-s.subs);
}
function fdLivePairHTML(m,s,rows){
 const pair=fdLivePairAdvice(m,s,rows);if(!pair)return '';
 return '<aside class="fd-live-pair"><h4>Birlikte uygulanabilir iki değişiklik</h4><p class="muted">İki ayrı yedek, aynı oyun duruşunda. Her işlemi ayrı onayla; ilk işlemden sonra öneriler yeniden hesaplanır.</p>'+pair.moves.map(q=>'<div><b>'+esc(q.outName)+' → '+esc(q.inName)+'</b><small>Katkı farkı '+(q.gain>0?'+':'')+q.gain+'</small><button type="button" onclick="fdLiveDecisionSelect('+q.slot+','+q.inId+')">Bu değişikliği hazırla</button></div>').join('')+'</aside>';
}

function fdLiveDecisionHTML(m,s){
 const rows=fdLiveDecisionRows(m,s);
 return rows.length?rows.map(q=>'<div class="fd-sub-advice"><b>'+esc(q.outName)+' → '+esc(q.inName)+'</b><p>'+esc(q.reasons.join(' · '))+' · '+q.fitness+'% · Maç puanı '+(q.rating??'—')+' · Katkı farkı '+(q.gain>0?'+':'')+q.gain+'</p><button type="button" onclick="fdLiveDecisionSelect('+q.slot+','+q.inId+')">Değişikliği hazırla</button></div>').join('')+fdLivePairHTML(m,s,rows):'<p class="muted">Şu anda güçlü bir değişiklik önerisi yok.</p>';
}
function fdLiveDecisionSelect(slot,id){
 const m=fdLive,s=m?.sides.find(q=>q.mine);if(!m||m.finished||!s||!fdCanSub(s,slot,id)||!$('fdSubOut')||!$('fdSubIn'))return;
 fdLivePauseForDecision();$('fdSubOut').value=String(slot);fdLiveRefreshSub(true);$('fdSubIn').value=String(id);
}
function fdLiveOutLabel(s,i){const p=s.players[s.line[i]];return (p?.name||'Boş')+' · '+s.slots[i]+' · '+Math.round(p?.fitness||0)+'%'+(p?.red?' · Kırmızı':p?.injury?' · Sakat':'')+(p?.yellow&&!p.red?' · Sarı':'')}
function fdLiveSubPanel(s){return '<section class="card fd-sub-panel"><div class="fd-elite-eyebrow">MAÇ İÇİ KARAR</div><h3 id="fdSubHeading">Oyuncu değişikliği</h3><p>Mevki uyumu, kondisyon ve tahmini katkı farkına göre sıralanan yasal seçenekler.</p><div class="fd-sub-fields"><label>Çıkacak oyuncu<select id="fdSubOut" onchange="fdLiveRefreshSub(true)" onfocus="fdLivePauseForDecision()">'+s.line.map((id,i)=>'<option value="'+i+'">'+esc(fdLiveOutLabel(s,i))+'</option>').join('')+'</select></label><label>Girecek oyuncu<select id="fdSubIn" onfocus="fdLivePauseForDecision()"></select></label></div><div id="fdSubAdvice" class="fd-sub-advice"></div><h4>Asistanın maç içi önerileri</h4><p class="muted">Canlı kondisyon, maç puanı, kart ve mevki uyumuna göre. Seçim yalnızca formu hazırlar; değişiklik için onayın gerekir.</p><div id="fdLiveDecisions"></div><button id="fdSubConfirm" class="primary" onclick="fdLiveSub()">Değiştir</button><p id="fdLiveError" class="warn"></p></section>'}
function fdLiveRefreshSub(reset=false){
 const m=fdLive,s=m?.sides.find(x=>x.mine),out=$('fdSubOut'),incoming=$('fdSubIn');if(!s||!out||!incoming)return;
 for(const opt of out.options){const i=Number(opt.value),p=s.players[s.line[i]];opt.textContent=fdLiveOutLabel(s,i);opt.disabled=!p||!!p.red}
 const heading=$('fdSubHeading');if(heading)heading.textContent='Oyuncu değişikliği · '+s.subs+'/'+(s.subLimit||5)+' · Duruş '+(s.subWindows||0)+'/3';
 const previous=reset?'':incoming.value,slot=Number(out.value),choices=out.value===''?[]:fdLiveSubChoices(s,slot);
 incoming.innerHTML=choices.map(q=>'<option value="'+q.id+'">'+esc(q.name)+' · '+q.pos+' · '+q.fitness+'% · uyum '+q.fit+'% · '+(q.gain>0?'+':'')+q.gain+'</option>').join('');
 if(choices.some(q=>String(q.id)===previous))incoming.value=previous;
 incoming.disabled=!choices.length;$('fdSubConfirm').disabled=!choices.length;
 const decision=$('fdLiveDecisions');if(decision){const html=fdLiveDecisionHTML(m,s);if(decision.innerHTML!==html)decision.innerHTML=html}
 $('fdSubAdvice').textContent=choices.length?'Öneri: '+choices[0].name+' · '+(choices[0].gain>0?'+':'')+choices[0].gain+' tahmini katkı puanı. Kesin performans garantisi değildir.':'Bu mevki için şu anda geçerli değişiklik yok.';
}
function fdLivePauseForDecision(){if(typeof fdAutoTimer!=='undefined'&&fdAutoTimer!==null){fdStopAuto();const button=document.querySelector('.fd-broadcast-field button[onclick="fdToggleAuto()"]');if(button)button.textContent='▶ Otomatik oynat'}}
function fdLiveRender(){
 let m=fdLive;if(!m)return;let [a,b]=m.sides,s=m.sides.find(x=>x.mine);
 // Live presentation uses the actual event stream and current side state.
 showModal('<h2>Canlı maç · '+m.minute+'\'</h2>' +fdEliteScoreboard(m)+'<div class="fd-broadcast-layout"><section class="fd-broadcast-field">'+fdVisualPitch(m)+fdAutoControls(m)+fdStudioControls(m)+'<small>Hakem: '+esc(m.ref.name)+' (simülasyon)</small></section><aside class="fd-broadcast-analysis">'+fdStudioEventPanel(m)+'<details class="fd-optional-detail" '+(m.finished?'open':'')+'><summary>Maç istatistikleri</summary>'+fdStudioStats(m)+'</details></aside></div>'+fdStudioSquad(m)+(m.finished?'<button class="primary" onclick="fdLiveFinish()">Maçı kaydet ve haftayı tamamla</button>':'<div class="toolbar"><button onclick="fdLiveStep(1)">1 dakika</button><button onclick="fdLiveStep(5)">5 dakika</button><button onclick="fdLiveStep(15)">15 dakika</button><button onclick="fdLiveStep(45)">Devre / maç sonu</button></div><h3>Maç içi taktik</h3><div class="toolbar"><select onchange="fdLiveTactic(this.value)">'+[['balanced','Dengeli'],['attack','Hücum'],['defense','Savunma']].map(([k,v])=>'<option value="'+k+'" '+(s.tactic===k?'selected':'')+'>'+v+'</option>').join('')+'</select><label>Pres <select onchange="fdLiveInstruction(\'press\',this.value)">'+['low','normal','high'].map(v=>'<option value="'+v+'" '+(s.instructions.press===v?'selected':'')+'>'+({low:'Düşük',normal:'Normal',high:'Yoğun'})[v]+'</option>').join('')+'</select></label>'+fdLiveExtraControls(s)+'</div>'+fdLiveSubPanel(s)+'<button onclick="fdLiveCancel()">Maçı iptal et (kayıt değişmez)</button>')+'<p class="muted">Oyun içi simülasyon; maç tamamlanana kadar kariyer kaydedilmez. Sayfayı kapatırsan maç başlangıcına dönersin.</p>');
}
function fdLiveStep(n){if(!fdLive)return;let end=fdLive.minute<45&&fdLive.minute+n>=45?45:Math.min(90,fdLive.minute+n);fdRunMatch(fdLive,end);fdLiveRender()}
function fdLiveTactic(v){if(fdLive&&['balanced','attack','defense'].includes(v)){fdLive.sides.find(x=>x.mine).tactic=v;fdLiveRender()}}
function fdLiveInstruction(k,v){if(fdLive&&['press','tempo','width'].includes(k)&&['low','normal','high'].includes(v)){fdLive.sides.find(x=>x.mine).instructions[k]=v;fdLiveRender()}}
function fdLiveSub(){let m=fdLive;if(!m||m.finished)return;let s=m.sides.find(x=>x.mine);if($('fdSubOut').value!==''&&$('fdSubIn').value!==''&&fdSub(m,s,Number($('fdSubOut').value),Number($('fdSubIn').value)))fdLiveRender();else $('fdLiveError').textContent='Geçersiz değişiklik: mevki, kırmızı kart, değişiklik veya oyun duruşu hakkı.'}
const fdDisciplineSeason=endSeason;
endSeason=function(){for(let p of S.players){if(p.fdYellow){p.fdCareerYellow=(p.fdCareerYellow||0)+p.fdYellow;p.fdYellow=0}if(p.fdRed){p.fdCareerRed=(p.fdCareerRed||0)+p.fdRed;p.fdRed=0}}fdDisciplineSeason()};
const fdPriorClose=closeModal;
closeModal=function(){if(fdLive)return;fdPriorClose()};
function fdLiveCancel(){fdLive=null;fdPriorClose();render()}
// A local solo-career transaction. Cloud transport acknowledgement remains asynchronous.
function fdLiveCommitWeek(m){
 const snapshot=JSON.stringify(S),priorSave=save,priorExact=fdExactResult,priorMessage=message;
 const nextYear=m.week===52?m.year+1:m.year,nextWeek=m.week===52?1:m.week+1;
 fdPendingMatch=m;fdLive=null;save=()=>{};
 try{
  fdPriorClose();advance(1);
  if(fdPendingMatch!==null)throw Error('Tamamlanan maç sonucu fikstürde kullanılmadı.');
  if(S.year!==nextYear||S.week!==nextWeek)throw Error('Kariyer haftası beklenen şekilde ilerlemedi.');
  if(!valid(S))throw Error('Hafta sonu kariyer bütünlüğü doğrulanamadı.');
 }catch(error){
  S=JSON.parse(snapshot);fdExactResult=priorExact;message=priorMessage;fdPendingMatch=null;
  invalidateRoster();
  try{render()}catch(renderError){console.error('Kariyer geri yüklendi; ekran yenilenemedi',renderError)}
  if(fdSpatialStrict)throw error;
  console.error('Canlı maç işlemi geri alındı',error);alert('Maç kaydedilemedi; hafta öncesi kariyer geri yüklendi. Maçı yeniden başlatabilirsin.');return false
 }finally{save=priorSave;fdPendingMatch=null}
 // Never roll back after dispatch: the cloud layer may already have queued this complete state.
 try{priorSave()}catch(error){console.error('Tamamlanan kariyer kaydı gönderilemedi',error);if(fdSpatialStrict)throw error;alert('Maç tamamlandı ancak kayıt gönderilemedi. Sayfayı kapatmadan kaydı kontrol et.');return false}
 return true
}
function fdLiveFinish(){
 if(!fdLive?.finished)return false;const m=fdLive;
 if(!fdLiveFixtureCurrent(m)){fdLiveCancel();alert('Maç artık geçerli fikstüre ait değil; sonuç kaydedilmedi.');return false}
 if(!S.fdShared&&S.worldVersion===5)return fdLiveCommitWeek(m);
 fdPendingMatch=m;fdLive=null;fdPriorClose();
 try{
  advance(1);
  if(fdPendingMatch===m){const reason='Tamamlanan maç sonucu haftanın fikstüründe kullanılmadı. Kaydı kontrol et.';if(fdSpatialStrict)throw Error(reason);console.error(reason);alert(reason);return false}
  return true
 }finally{fdPendingMatch=null}
}
const fdPriorAdvance=advance;
advance=function(n){if(fdLive)return;fdPriorAdvance(n)};
const fdPriorAI=aiTransfers;
aiTransfers=function(){if(!fdPendingMatch){fdPriorAI();return} // no opposing roster transfers between kickoff and finalization
 let prior=willingness;willingness=function(p,c,w){if([fdPendingMatch.a,fdPendingMatch.b].includes(p.club)||[fdPendingMatch.a,fdPendingMatch.b].includes(c.id))return 0;return prior(p,c,w)};try{fdPriorAI()}finally{willingness=prior}
};
function fdCalendarRows(id,start,leagueFixtures,indexFor,cups,domesticWeeks,continentalWeeks){
 const rows=[];
 for(let w=start;w<=52;w++){const idx=indexFor(w,leagueFixtures.length),pair=leagueFixtures[idx]?.find(x=>x.includes(id));if(pair)rows.push({week:w,kind:'league',name:'Lig',pair});
  for(const comp of cups||[]){if(comp.deferred||comp.winner||!Array.isArray(comp.teams)||comp.teams.length<2||!comp.teams.includes(id))continue;
   const weeks=comp.kind==='continental'?continentalWeeks:domesticWeeks;
   if(weeks.includes(w)){const first=weeks.find(k=>k>=start),draw=w===first&&typeof fdCupDraw==='function'?fdCupDraw(comp):null,bye=!!draw?.byes.includes(id),pair=draw?.pairs.find(q=>q.includes(id))||null;if(!bye)rows.push({week:w,kind:comp.kind,name:comp.name,pair});}
  }
  if(rows.length>=20)break;
 }
 return rows.slice(0,20);
}

/* Week-based workload: exact fixtures and contingent rounds kept distinct. */
function fdFixtureLoad(items,start,horizon=6){
 if(!Number.isInteger(start)||start<1||start>52)return [];
 const last=Math.min(52,start+Math.max(1,Math.min(12,horizon))-1),rows=[];
 for(let w=start;w<=last;w++){
  const games=(Array.isArray(items)?items:[]).filter(q=>q&&q.week===w),confirmed=games.filter(q=>Array.isArray(q.pair)&&q.pair.length===2),possible=games.filter(q=>!confirmed.includes(q));
  rows.push({week:w,confirmed:confirmed.length,possible:possible.length,home:confirmed.filter(q=>q.home===true).length,away:confirmed.filter(q=>q.home===false).length,kind:confirmed.length>=2?'busy':confirmed.length+possible.length>=2?'potential':confirmed.length?'normal':'free'});
 }
 return rows;
}
function fdFixtureLoadPanel(c,items){
 if(S.fdShared)return '';
 const rows=fdFixtureLoad(items.map(q=>({...q,home:q.pair?q.pair[0]===c.id:null})),S.week),confirmed=rows.reduce((n,q)=>n+q.confirmed,0),possible=rows.reduce((n,q)=>n+q.possible,0),busy=rows.filter(q=>q.kind==='busy').length;
 const labels={busy:'Yoğun',potential:'Olası yoğunluk',normal:'Tek maç',free:'Kesin maç yok'};
 return '<section class="card fd-fixture-load" id="fdFixtureLoad"><div class="fd-kicker">ROTASYON TAKVİMİ</div><h3>Önümüzdeki '+rows.length+' hafta</h3><div class="cards">'+metric('Kesin maç',confirmed)+metric('Olası ek maç',possible)+metric('Çift maç haftası',busy)+'</div><div class="fd-fixture-week-grid">'+rows.map(q=>'<article class="fd-fixture-week fd-fixture-'+q.kind+'"><small>H'+q.week+'</small><strong>'+q.confirmed+(q.possible?' + '+q.possible+'?':'')+'</strong><span>'+labels[q.kind]+'</span><small>'+q.home+' iç saha · '+q.away+' depl.</small></article>').join('')+'</div><p class="muted">Haftalık takvim yoğunluğu; dinlenme günü veya sakatlık tahmini değildir. Kesinleşmemiş kupa turları ayrı gösterilir. Yoğun haftalarda rotasyon ve antrenman planını gözden geçir.</p><div class="toolbar"><button type="button" onclick="go(\'squad\')">Rotasyon kadrosunu incele</button><button type="button" onclick="go(\'training\')">Antrenman planını incele</button></div></section>';
}

function fdFixtureCalendar(c){
 if(!c)return '';const f=S.deferForeign===S.year&&c.country!=='Türkiye'?[]:fixtures(c.tier,c.country),cups=S.fdShared?[]:S.fdCups?.year===S.year?S.fdCups.competitions:[];
 const items=fdCalendarRows(c.id,S.week,f,matchIndex,cups,fdCupWeeks,fdContWeeks);
 return fdFixtureLoadPanel(c,items)+'<section class="card" id="fdMatchCalendar"><h3>Yaklaşan müsabaka takvimi</h3><p class="muted">Kesin lig fikstürü, sıradaki kesin kupa eşleşmeleri ve olası sonraki tur haftaları. Sonraki turlar sonuçlarla kesinleşir.</p>'+table(['Hafta','Ev sahibi','Deplasman','Turnuva'],items.map(q=>({cells:['H'+q.week+(q.week===S.week?' · Bu hafta':''),q.pair?esc(club(q.pair[0])?.name):'Olası kupa turu',q.pair?esc(club(q.pair[1])?.name):'Henüz kesin değil',esc(q.name)]})))+'</section>';
}
function fdQuickLeagueResult(){
 const c=me(),f=fdLeagueFixtureNow(c);if(!f||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const career=S,y=S.year,w=S.week;
 if(!confirm('Lig maçı otomatik oynanacak ve bu haftanın tüm işlemleri tamamlanacak. Devam edilsin mi?'))return;
 advance(1);if(S!==career)return;
 const i=(S.fdMatchReports||[]).findIndex(r=>r.year===y&&r.week===w&&r.a===f[0]&&r.b===f[1]&&r.competition==='league');
 if(i>=0)fdMatchReport(i);
}
function fdMatchdayPanel(c,f){
 if(!c||S.fdShared)return '';
 if(!f)return '<section class="card" id="fdMatchday"><h3>Bu hafta canlı lig maçı yok</h3><p>Haftayı ilerlet veya yaklaşan fikstürü kontrol et.</p><button onclick="go(\'squad\')">Kadroyu düzenle</button></section>';
 const a=club(f[0]),b=club(f[1]),line=choose(c,S.mode,S.formation,true),bench=chooseBench(c,line,S.mode),slots=formationMap[S.formation]||POS,players=line.map(playerById).filter(Boolean),avg=players.length?Math.round(players.reduce((n,p)=>n+p.fitness,0)/players.length):null;
 const rows=slots.map((pos,i)=>{const p=playerById(line[i]);return '<div class="fd-matchday-player"><small>'+esc(pos)+'</small><b>'+esc(p?.name||'Boş')+'</b><span>'+(p?Math.round(p.fitness)+'% · '+Math.round(fit(pos,p)*100)+'% uyum':'—')+'</span></div>'}).join('');
 return '<section class="card fd-matchday-hero" id="fdMatchday"><div class="fd-kicker">MAÇ GÜNÜ · H'+S.week+'</div><h3>Bu haftanın lig maçı</h3><div class="fd-matchday-teams">'+fdHomeTeam(a)+'<div><small>'+esc(leagueName(c.country,c.tier))+'</small><strong>VS</strong><small>'+esc(S.formation)+'</small></div>'+fdHomeTeam(b)+'</div><div class="cards">'+metric('İlk 11',players.length+'/11')+metric('Yedek',bench.length)+metric('Kondisyon',avg===null?'—':avg+'%')+metric('Strateji',esc(modes[S.mode]))+'</div><div class="toolbar"><button class="primary" onclick="fdLiveStart()">Canlı maçı başlat</button><button onclick="fdQuickLeagueResult()">Hızlı sonucu simüle et</button><button onclick="go(\'squad\')">Kadroyu düzenle</button><button onclick="go(\'roles\')">Roller & talimatlar</button></div><details><summary>Maç kadrosu</summary><div class="fd-matchday-line">'+rows+'</div><p class="muted">Yedekler: '+(bench.map(id=>esc(playerById(id)?.name||'—')).join(' · ')||'—')+'</p></details></section>';
}
// Pre-match estimates use today's eligible players, not randomized kickoff recovery.
function fdPrepSide(c,mine){
 const formation=mine?S.formation:'4-3-3',slots=formationMap[formation]||POS;
 const line=choose(c,mine?S.mode:'best',formation,mine),players={};
 for(const id of line){const p=playerById(id);if(p)players[id]={id,name:p.name,pos:p.pos,ability:p.ability,fitness:p.fitness,passing:p.attrs?.Pas??10,heading:p.attrs?.['Kafa vuruşu']??10,fdSecondary:p.fdSecondary};}
 return {id:c.id,name:c.name,mine,formation,slots,line,players,tactic:mine?S.tactic:c.fdCoach?.tactic||['balanced','attack','defense'][c.id%3],instructions:mine?{...S.fdInstructions}:{press:'normal',tempo:'normal',width:'normal'},team:{build:'mixed',line:'normal',...(c.fdTacticalRoles?.team||{})}};
}
function fdPrepSummary(s){
 const active=fdActive(s),n=active.length,avg=k=>n?active.reduce((v,p)=>v+(Number.isFinite(p[k])?p[k]:0),0)/n:0;
 const fitMean=s.line.reduce((v,id,i)=>v+(s.players[id]?fit(s.slots[i],s.players[id]):0),0)/11;
 const danger=active.filter(p=>p.pos!=='GK').sort((a,b)=>b.ability-a.ability||a.id-b.id).slice(0,3);
 return {count:n,ability:Math.round(avg('ability')),fitness:Math.round(avg('fitness')),fit:Math.round(fitMean*100),danger};
}
function fdPrepRecommendations(own,rival){
 const a=fdTacticalProfile(own),b=fdTacticalProfile(rival),x=fdPrepSummary(own),y=fdPrepSummary(rival);
 if(x.count<11||y.count<11)return [];
 const gap=x.ability-y.ability;
 const scores=Object.entries(fdPhilosophies).map(([key,p])=>{
  const q={...a,...p},e=fdTacticalEdge(q,b),r=fdTacticalEdge(b,q);
  let score=(e.possession-r.possession)*35+(e.chance-r.chance)*45+(e.quality-r.quality)*75;
  // Readiness/risk preference, not a calibrated victory probability.
  if(p.press==='high')score+=(a.condition-75)*.09;
  if(p.tactic==='attack')score+=Math.max(-2,Math.min(2,gap*.12));
  if(p.tactic==='defense')score+=Math.max(-2,Math.min(2,-gap*.12));
  if(key==='tiki')score+=(a.passing-10)*.18;
  if(key==='wing'&&a.wide<4)score-=1.25;
  const reasons={balanced:'Düşük taktiksel risk',gegen:'Pres için kondisyon '+x.fitness+'%',tiki:'Ortalama pas '+a.passing.toFixed(1)+'/20',counter:'Rakibin hücum ve savunma hattına bağlı geçiş oyunu',block:'Rakibin şut kalitesini sınırlama',wing:'Kadroda '+a.wide+' geniş alan oyuncusu',direct:a.target?'Hava toplarına uygun santrfor mevcut':'Hedef santrfor desteği sınırlı'};
  return {key,name:p.name,score,reason:reasons[key]};
 });
 return scores.sort((a,b)=>b.score-a.score||a.key.localeCompare(b.key)).slice(0,3);
}

/* Scouting evidence from the current league table and recorded direct encounters only. */
function fdRivalSeasonStats(stats){
 const valid=Number.isInteger(stats?.p)&&stats.p>0&&['w','d','l','gf','ga','pts'].every(k=>Number.isFinite(stats[k])&&stats[k]>=0)&&stats.w+stats.d+stats.l===stats.p;
 return valid?{games:stats.p,ppg:stats.pts/stats.p,attack:stats.gf/stats.p,defense:stats.ga/stats.p,win:100*stats.w/stats.p,difference:stats.gf-stats.ga}:null;
}
function fdRivalHeadToHead(reports,id,rival,limit=5){
 if(id===rival)return [];
 return (Array.isArray(reports)?reports:[]).map((r,index)=>({r,index})).filter(({r})=>r&&((r.a===id&&r.b===rival)||(r.b===id&&r.a===rival))&&Number.isInteger(r.g1)&&r.g1>=0&&Number.isInteger(r.g2)&&r.g2>=0).slice(0,Math.max(0,Math.min(10,limit))).map(({r,index})=>({index,year:r.year,week:r.week,competition:r.competition,home:r.a===id,gf:r.a===id?r.g1:r.g2,ga:r.a===id?r.g2:r.g1}));
}
function fdRivalEvidencePanel(c,rival){
 if(!c||!rival||S.fdShared)return '';
 const a=fdRivalSeasonStats(c.stats),b=fdRivalSeasonStats(rival.stats),h=fdRivalHeadToHead(S.fdMatchReports,c.id,rival.id),n=(q,k,suffix='')=>q?q[k].toFixed(k==='win'?0:2)+suffix:'—';
 return '<section class="card fd-rival-evidence" id="fdRivalEvidence"><div class="fd-kicker">RAKİP DOSYASI · KAYITLI VERİ</div><h3>Lig performansı ve geçmiş karşılaşmalar</h3><p class="muted">Güncel lig istatistikleri; kupa performansı ve tahmini kazanma yüzdesi değildir.</p>'+table(['Ölçüt',esc(c.name),esc(rival.name)],[{cells:['Lig maçı',a?.games??'—',b?.games??'—']},{cells:['Maç başı puan',n(a,'ppg'),n(b,'ppg')]},{cells:['Maç başı atılan gol',n(a,'attack'),n(b,'attack')]},{cells:['Maç başı yenilen gol',n(a,'defense'),n(b,'defense')]},{cells:['Galibiyet oranı',n(a,'win','%'),n(b,'win','%')]},{cells:['Averaj',a?.difference??'—',b?.difference??'—']}])+'<h4>Son kayıtlı doğrudan karşılaşmalar</h4>'+(h.length?'<div class="fd-h2h-strip">'+h.map(q=>'<button type="button" class="fd-h2h-result '+(q.gf>q.ga?'good':q.gf<q.ga?'bad':'muted')+'" onclick="fdMatchReport('+q.index+')"><small>'+esc(q.year??'—')+' · H'+esc(q.week??'—')+'</small><strong>'+q.gf+'–'+q.ga+'</strong><small>'+esc(q.competition==='league'?'Lig':q.competition||'—')+' · '+(q.home?'İç saha':'Deplasman')+'</small></button>').join('')+'</div>':'<p>Bu rakiple kayıtlı maç raporu bulunmuyor.</p>')+'<p class="muted">Yalnızca saklanan son 24 kariyer raporu içinden en fazla beş doğrudan maç. Eşit skor, penaltı turu sonucunu temsil etmez.</p></section>';
}

function fdOppositionPanel(c,rival){
 if(!c||!rival||S.fdShared||S.worldVersion!==5)return '';
 const a=fdPrepSide(c,true),b=fdPrepSide(rival,false),x=fdPrepSummary(a),y=fdPrepSummary(b),rec=fdPrepRecommendations(a,b);
 const lineup=s=>'<div class="fd-prep-line"><h4>'+esc(s.name)+' · '+esc(s.formation)+'</h4>'+s.line.map((id,i)=>{const p=s.players[id];return '<div class="fd-prep-player"><b>'+esc(s.slots[i])+'</b><span>'+esc(p?.name||'Boş')+'</span><small>'+(p?p.ability+' · %'+Math.round(p.fitness):'—')+'</small></div>'}).join('')+'</div>';
 return '<section class="card fd-opposition"><div class="fd-elite-eyebrow">MAÇ ÖNCESİ HAZIRLIK</div><h3>Rakip analiz merkezi</h3><div class="fd-prep-heading">'+fdVisualEmblem(rival)+'<div><strong>'+esc(rival.name)+'</strong><p>'+esc(fdPhilosophyName(b))+' · Tahmini '+esc(b.formation)+'</p></div></div>'+
 table(['Ölçüt',esc(c.name),esc(rival.name)],[{cells:['Tahmini ilk 11',x.count,y.count]},{cells:['Yetenek ortalaması',x.ability,y.ability]},{cells:['Kondisyon',x.fitness+'%',y.fitness+'%']},{cells:['Mevki uyumu',x.fit+'%',y.fit+'%']}])+
 '<h4>Dikkat edilmesi gereken oyuncular</h4><p>'+y.danger.map(p=>esc(p.name)+' ('+esc(p.pos)+', '+p.ability+')').join(' · ')+'</p><h4>Taktik önerileri</h4>'+
 (rec.length?'<div class="fd-prep-recs">'+rec.map((r,i)=>'<div><b>'+String(i+1)+'. '+esc(r.name)+'</b><small>'+esc(r.reason)+'</small><button onclick="fdApplyPhilosophy(\''+r.key+'\')">Talimatları uygula</button></div>').join('')+'</div>':'<p>Eksik kadro nedeniyle otomatik taktik sıralaması yapılmadı.</p>')+
 '<details><summary>Tahmini ilk 11 karşılaştırması</summary><div class="fd-prep-lines">'+lineup(a)+lineup(b)+'</div></details><p class="muted">Mevcut oyun verisinden tahmin; maç öncesi iyileşme ve gerçek kadro değişiklikleri dahil değildir. Öneriler kazanma olasılığı değildir. Uygulama sadece altı takım talimatını değiştirir.</p></section>';
}
const fdMatchPageV08=fdMatchPage;
fdMatchPage=function(){let c=me(),f=fdLeagueFixtureNow(c);return (S.fdShared?(f?'<div class="card"><h3>Bu haftanın lig maçı</h3><p>'+esc(club(f[0]).name)+' – '+esc(club(f[1]).name)+'</p><button class="primary" onclick="fdLiveStart()">Canlı maçı başlat</button></div>':'<div class="card"><p>Bu hafta canlı yönetilebilecek lig maçı yok.</p></div>'):fdMatchdayPanel(c,f))+(f?fdOppositionPanel(c,club(f.find(id=>id!==c.id)))+fdRivalEvidencePanel(c,club(f.find(id=>id!==c.id))):'') +fdCompetitionPlanPanel(c)+fdFixtureCalendar(c)+fdMatchPageV08()};
const fdMatchReportV08=fdMatchReport;
fdMatchReport=function(i){fdMatchReportV08(i);let r=S.fdMatchReports?.[i];if(!r?.detail)return;let d=r.detail;let stats=d.sides; $('modalContent').insertAdjacentHTML('beforeend','<h3>Maç istatistikleri</h3><p>Hakem: '+esc(d.ref.name)+' · Oyun içi değerlendirme</p>'+table(['İstatistik',esc(club(r.a)?.name),esc(club(r.b)?.name)], [['Şut','shots'],['İsabet','onTarget'],['Faul','fouls'],['Sarı kart','yellows'],['Kırmızı kart','reds'],['Korner','corners'],['Topa sahip olma (dakika)','possession']].map(([n,k])=>({cells:[n,stats[0][k],stats[1][k]]})).concat([{cells:['xG',stats[0].xg.toFixed(2),stats[1].xg.toFixed(2)]}]))+'<h3>Maç olayları</h3>'+d.events.map(e=>'<div class="feed">'+fdReportMinute(e)+'\' '+esc(e.kind)+' '+esc(e.player)+' '+esc(e.detail)+'</div>').join(''))};
const fdDisciplineProfile=playerProfile;
playerProfile=function(id){fdDisciplineProfile(id);let p=playerById(id);if(!p)return;$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Disiplin</h3><p>Sarı kart: '+(p.fdYellow||0)+' · Kırmızı kart: '+(p.fdRed||0)+' · Ceza: '+(p.fdBan||0)+' maç</p><small>Simülasyon: dört sarı kartta bir maç, ikinci sarıda bir maç, doğrudan kırmızıda iki maç ceza. Turnuvaya özel resmi kurallar değil.</small></div>')};

function fdLiveExtraControls(s){return [['tempo','Tempo'],['width','Genişlik']].map(([k,name])=>'<label>'+name+' <select onchange="fdLiveInstruction(\''+k+'\',this.value)">'+['low','normal','high'].map(v=>'<option value="'+v+'" '+(s.instructions[k]===v?'selected':'')+'>'+({low:'Düşük',normal:'Normal',high:'Yüksek'})[v]+'</option>').join('')+'</select></label>').join('')}
