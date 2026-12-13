'use strict';
// V07: all numerical assessments are simulation, not real medical or scouting data.
Object.assign(formationMap,{
 '4-1-4-1':['GK','LB','CB','CB','RB','DM','LM','CM','CM','RM','ST'],
 '4-3-3 DM':['GK','LB','CB','CB','RB','DM','CM','CM','LW','RW','ST'],
 '4-2-2-2':['GK','LB','CB','CB','RB','DM','DM','AM','AM','ST','ST'],
 '3-4-3':['GK','CB','CB','CB','LM','CM','CM','RM','LW','ST','RW'],
 '5-3-2':['GK','LB','CB','CB','CB','RB','DM','CM','CM','ST','ST'],
 '4-4-2 Elmas':['GK','LB','CB','CB','RB','DM','CM','CM','AM','ST','ST']
});
const fdPositions=['GK','LB','CB','RB','DM','LM','CM','RM','AM','LW','ST','RW'];
const fdPosNames={GK:'Kaleci',LB:'Sol bek',CB:'Stoper',RB:'Sağ bek',DM:'Ön libero',LM:'Sol orta saha',CM:'Merkez orta saha',RM:'Sağ orta saha',AM:'On numara',LW:'Sol kanat',ST:'Santrafor',RW:'Sağ kanat'};
const fdNear={GK:{},LB:{LM:.86,CB:.68,LW:.58,RB:.55,DM:.52},CB:{DM:.80,LB:.63,RB:.63},RB:{RM:.86,CB:.68,RW:.58,LB:.55,DM:.52},DM:{CM:.88,CB:.77,AM:.60,LB:.51,RB:.51},LM:{LW:.91,LB:.76,CM:.66,RM:.57,AM:.60},CM:{DM:.86,AM:.85,LM:.67,RM:.67},RM:{RW:.91,RB:.76,CM:.66,LM:.57,AM:.60},AM:{CM:.86,ST:.75,LW:.70,RW:.70,LM:.62,RM:.62,DM:.55},LW:{LM:.90,RW:.75,ST:.70,AM:.72,LB:.50},RW:{RM:.90,LW:.75,ST:.70,AM:.72,RB:.50},ST:{AM:.73,LW:.65,RW:.65}};
fit=function(pos,p){
 if(!p)return 0;if(pos===p.pos)return 1;
 if(pos==='GK'||p.pos==='GK')return 0;
 const base=fdNear[p.pos]?.[pos]??.25;return typeof fdSportPositionFit==='function'?fdSportPositionFit(p,pos,base):base;
};
function fdFitColor(v){return v>=.99?'natural':v>=.74?'good':v>=.50?'medium':'poor'}
function fdFitName(v){return v>=.99?'Doğal':v>=.74?'İyi':v>=.50?'Orta':'Düşük'}
function fdStars(v){let n=clamp(Math.round(Number(v||0)/20*2)/2,0,5),full=Math.floor(n),half=n-full>=.5;return '<span class="fd-stars" title="'+n.toFixed(1)+'/5"><span aria-hidden="true">'+'★'.repeat(full)+(half?'◐':'')+'☆'.repeat(5-full-(half?1:0))+'</span><small>'+n.toFixed(1)+'</small></span>'}
function fdReady(p){return !!p&&!p.injury}
function fdNaturalScore(p,pos){const f=fit(pos,p);return p.pos===pos?22:f>=.88?12:f>=.74?3:f>=.5?-12:-45}
// Store only four recent weeks for the managed solo squad, independently of lifetime starts.
function fdRecentLoadRecord(p,clubId,when,minutes){
 if(!p||p.club!==clubId||!Number.isSafeInteger(when)||!Number.isFinite(minutes)||minutes<0)return false;
 const old=p.fdRecentLoad,rows=old?.club===clubId&&Array.isArray(old.rows)?old.rows.filter(q=>Array.isArray(q)&&Number.isSafeInteger(q[0])&&q[0]>=when-3&&q[0]<=when&&Number.isFinite(q[1])):[];
 const prior=rows.find(q=>q[0]===when)?.[1]||0;
 p.fdRecentLoad={club:clubId,rows:rows.filter(q=>q[0]!==when).concat([[when,Math.min(360,prior+Math.min(120,minutes))]]).sort((a,b)=>a[0]-b[0]).slice(-4)};
 return true;
}
function fdRecentLoadScore(p,when){
 const q=p?.fdRecentLoad;if(q?.club!==p?.club||!Array.isArray(q?.rows)||!Number.isSafeInteger(when))return null;
 const weights=[1,.9,.65,.4];
 return Math.min(22,q.rows.reduce((n,row)=>{const age=when-row?.[0];return n+(Number.isInteger(age)&&age>=0&&age<4&&Number.isFinite(row[1])?Math.max(0,Math.min(360,row[1]))/90*6*weights[age]:0)},0));
}
// Older careers fall back to the season workload until actual recent match minutes exist.
function fdRotationLoad(p){
 if(typeof S!=='undefined'&&S&&!S.fdShared&&p.club===S.manager.club){const recent=fdRecentLoadScore(p,S.year*52+S.week);if(recent!==null)return recent;}
 const starts=Math.max(0,Number(p.starts)||0),apps=Math.max(0,Number(p.apps)||0);
 const minutes=p.fdMinutes;
 if(!Number.isFinite(minutes)||minutes<0||apps===0)return Math.min(12,starts)*1.3;
 const average=Math.min(120,minutes/apps),exposure=Math.min(1,apps/8);
 return Math.min(12,starts)*.65+average/90*8*exposure;
}
// Prefer development opportunities without ignoring current ability or positional fit.
function fdYouthSelectionBonus(p){
 const age=Number.isFinite(p.age)?p.age:25,ability=Number.isFinite(p.ability)?p.ability:50;
 const potential=Number.isFinite(p.potential)?p.potential:ability;
 const youth=Math.max(-16,Math.min(24,(25-age)*3));
 const runway=Math.max(0,Math.min(40,potential-ability));
 return youth+Math.max(0,Math.min(1,(25-age)/7))*runway*.35;
}
function fdGrade(p,pos,mode){
 const f=fit(pos,p);if(!f)return -100000;
 const a=p.ability,fitness=p.fitness??100,form=p.form??6.8,morale=p.morale??80;
 // In best mode, ability and position dominate. Fitness/form only separate comparable players.
 const perf=a*(.53+.47*f)*(0.70+0.003*fitness)+2*(form-6.8)+.045*(morale-80);
 // Natural position dominates; trained alternatives are viable, weak out-of-role options are emergency only.
 const native=fdNaturalScore(p,pos),base=perf+native;
 if(['best','opponent'].includes(mode))return a*(.25+.75*f)+native+.055*(fitness-85)+1.2*(form-6.8)+.022*(morale-80)-(fitness<55?(55-fitness)*.8:0);
 if(mode==='rotation')return base+fitness*.38-fdRotationLoad(p);
 if(mode==='cup')return base+fitness*.22+Math.max(-10,(24-p.age)*2.2)-Math.min(16,p.starts||0)*1.1;
 if(mode==='young')return base+fdYouthSelectionBonus(p);
 if(mode==='potential')return base*.70+(p.potential||a)*.48+Math.max(0,25-p.age);
 if(mode==='value')return base+Math.log10(Math.max(1,p.value))*5;
 if(mode==='form')return base+(form-6.8)*9;
 if(mode==='fitness')return base+fitness*.55;
 if(mode==='balanced')return base-Math.abs(25-p.age)*.7;
 return base;
}
score=fdGrade;
// Rectangular Hungarian assignment: global maximum total score, no repeated footballer.
// Dummy columns permit empty slots when nobody can play; never silently choose an injured player.
function fdAssignment(weights){
 const n=weights.length;if(!n)return [];
 const m=weights[0].length;if(m<n)throw Error('assignment requires columns >= rows');
 if(weights.some(row=>!Array.isArray(row)||row.length!==m||row.some(v=>!Number.isFinite(v))))throw Error('assignment requires a finite rectangular matrix');
 const u=new Float64Array(n+1),v=new Float64Array(m+1),p=new Int32Array(m+1),way=new Int32Array(m+1);
 for(let i=1;i<=n;i++){
  p[0]=i;let j0=0;const min=new Float64Array(m+1).fill(Infinity),used=new Uint8Array(m+1);
  do{used[j0]=1;let i0=p[j0],delta=Infinity,j1=0;
   for(let j=1;j<=m;j++)if(!used[j]){const cur=-weights[i0-1][j-1]-u[i0]-v[j];if(cur<min[j]){min[j]=cur;way[j]=j0}if(min[j]<delta){delta=min[j];j1=j}}
   for(let j=0;j<=m;j++){if(used[j]){u[p[j]]+=delta;v[j]-=delta}else min[j]-=delta}
   j0=j1;
  }while(p[j0]!==0);
  do{const j1=way[j0];p[j0]=p[j1];j0=j1}while(j0);
 }
 const out=Array(n).fill(-1);for(let j=1;j<=m;j++)if(p[j])out[p[j]-1]=j-1;return out;
}
function fdManual(c,honor,formation){
 return honor&&c.id===S.manager.club&&S.manualXI?.club===c.id&&S.manualXI.formation===formation?S.manualXI.slots:null;
}
// Opponent-specific selection uses actual available rival players. It does not alter the tactic or predict the result.
function fdOpponentThreat(team,ready){
 const avg=(positions,key)=>{const q=team.filter(p=>ready(p)&&positions.includes(p.pos)).sort((a,b)=>b.ability-a.ability||a.id-b.id).slice(0,3),v=q.map(p=>p.attrs?.[key]).filter(Number.isFinite);return v.length?v.reduce((a,b)=>a+b,0)/v.length:10};
 return {pace:avg(['LW','RW','LM','RM','ST'],'Hız'),finishing:avg(['ST','AM','LW','RW'],'Bitiricilik'),press:avg(['DM','CM','AM'],'Çalışkanlık'),defense:avg(['CB','LB','RB','DM'],'Top kapma')};
}
function fdOpponentSelectionBonus(p,pos,threat){
 if(!threat||!p)return 0;
 const attr=k=>Number.isFinite(p.attrs?.[k])?p.attrs[k]:10,weight=v=>Math.max(0,Math.min(1,(v-10)/8));
 let n=0;
 if(['CB','LB','RB','DM'].includes(pos))n=(attr('Hız')-10)*weight(threat.pace)*.65+(attr('Pozisyon alma')-10)*weight(threat.finishing)*.65;
 else if(['CM','AM','LM','RM'].includes(pos))n=(attr('İlk kontrol')-10)*weight(threat.press)*.55+(attr('Pas')-10)*weight(threat.press)*.55;
 else if(['ST','LW','RW'].includes(pos))n=(attr('Top sürme')-10)*weight(threat.defense)*.55+(attr('Bitiricilik')-10)*weight(threat.defense)*.55;
 else if(pos==='GK')n=(attr('Refleks')-10)*weight(threat.finishing)*.7;
 return Math.max(-10,Math.min(10,n));
}
function fdOpponentAdvice(threat){
 if(!threat)return [];
 const rules=[
 ['pace','Hızlı hücumcular','Savunma arkasındaki boşluğu azalt; hızlı stoperleri değerlendir.'],
 ['finishing','Güçlü bitiricilik','Ceza sahası önünde alan bırakma; pozisyon alma becerisine öncelik ver.'],
 ['press','Çalışkan orta saha','Pres altında pas seçeneklerini artır; kısa pas bağlantıları kur.'],
 ['defense','Güçlü top kapma','Tek kanala bağımlı kalma; genişlik ve topsuz koşuları değerlendir.']];
 return rules.filter(([key])=>Number.isFinite(threat[key])&&threat[key]>=13).sort((a,b)=>threat[b[0]]-threat[a[0]]).map(([key,label,advice])=>({key,label,advice,value:Math.round(threat[key]*10)/10}));
}
function fdOpponentAdvicePanel(c){
 const context=fdOpponentSelectionContext(c,'opponent',true);
 if(!context)return '';
 const advice=fdOpponentAdvice(context.threat);
 return '<section class="card" id="fdOpponentAdvice"><h3>Rakip analiz raporu · '+esc(context.name)+' · '+esc(context.competition==='league'?'Lig':context.competition)+'</h3><p class="muted">Hazır rakip oyuncularının özellik ortalamalarına dayalı öneriler; gerçek maç gözlemi veya sonuç tahmini değildir.</p>'+ (advice.length?advice.map(a=>'<p><b>'+esc(a.label)+' · '+a.value+'/20</b><br>'+esc(a.advice)+'</p>').join(''):'<p>Belirgin yüksek özellik sinyali yok.</p>')+'</section>';
}
// Preview follows the actual weekly order: league first, then scheduled cup rounds.
function fdOpponentFixture(c){
 if(!c||!S||typeof fdLeagueFixtureNow!=='function')return null;
 const league=fdLeagueFixtureNow(c);
 if(league)return {pair:league,name:'Lig'};
 const cups=S.fdCups;
 if(cups?.year===S.year&&typeof fdCupNextWeek==='function'&&typeof fdCupDraw==='function'){
  for(const comp of cups.competitions||[]){if(fdCupNextWeek(comp,S.week)!==S.week)continue;const pair=fdCupDraw(comp).pairs.find(q=>q.includes(c.id));if(pair)return {pair,name:comp.name}}
 }
 return null;
}
function fdOpponentSelectionContext(c,mode,honor,actualRival=null){
 if(mode!=='opponent'||!honor||!S||S.fdShared||c.id!==S.manager.club)return null;
 const fixture=actualRival?null:fdOpponentFixture(c),rival=actualRival||(fixture&&club(fixture.pair.find(id=>id!==c.id)));
 return rival&&rival.id!==c.id?{name:rival.name,competition:actualRival?(typeof fdCompetitionContext==='string'?fdCompetitionContext:'league'):fixture.name,threat:fdOpponentThreat(roster(rival.id),p=>fdReady(p)&&!p.fdBan)}:null;
}
choose=function(c,mode='best',formation='4-3-3',honor=false,ignoreManual=false,actualRival=null){
 const slots=formationMap[formation]||POS, basePool=roster(c.id).filter(p=>fdReady(p)&&(typeof fdMegaEligible!=='function'||fdMegaEligible(c,p,honor))),pool=typeof fdDevSeniorPool==='function'?fdDevSeniorPool(c,basePool,honor):basePool, manual=ignoreManual?null:fdManual(c,honor,formation);
 const selected=Array(slots.length).fill(null), used=new Set();
 if(manual)for(let i=0;i<slots.length;i++){const p=playerById(manual[i]);if(fdReady(p)&&pool.some(q=>q.id===p.id)&&p.club===c.id&&!used.has(p.id)&&fit(slots[i],p)>0){selected[i]=p.id;used.add(p.id)}}
 const vacant=slots.map((_,i)=>i).filter(i=>selected[i]===null), remaining=pool.filter(p=>!used.has(p.id));
 const context=fdOpponentSelectionContext(c,mode,honor,actualRival);
 const w=vacant.map(i=>remaining.map(p=>(typeof fdRoleGrade==='function'?fdRoleGrade(c,p,slots[i],i,formation,mode):fdGrade(p,slots[i],mode))+(honor&&p.locked&&fit(slots[i],p)>=.74?500:0)+fdOpponentSelectionBonus(p,slots[i],context?.threat)).concat(Array(vacant.length).fill(-500)));
 const assignment=fdAssignment(w);
 vacant.forEach((i,k)=>{const j=assignment[k];if(j>=0&&j<remaining.length&&w[k][j]>-500)selected[i]=remaining[j].id});
 return selected;
};

/* Optional bench coverage policy. Pure, deterministic and bounded to seven substitutions. */
function fdBenchLegacy(sorted,keeper){
 let bench=sorted.slice(0,7);
 if(keeper&&!bench.some(p=>p.pos==='GK')){const g=sorted.find(p=>p.pos==='GK');if(g){bench=bench.slice(0,6);bench.push(g)}}
 return bench;
}
function fdBenchOptimize(sorted,slots,keeper,compatible){
 const baseline=fdBenchLegacy(sorted,keeper),out=slots.filter(p=>p!=='GK'),rank=new Map(sorted.map((p,i)=>[p.id,sorted.length-i])),masks=new Map(sorted.map(p=>[p.id,out.reduce((m,pos,i)=>m|(compatible(pos,p)>=.5?1<<i:0),0)]));
 const pairs=[];for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++)pairs.push([1<<i,1<<j]);
 const score=list=>{
  const counts=out.map((_,i)=>list.reduce((n,p)=>n+Number(!!(masks.get(p.id)&(1<<i))),0));
  const covered=pairs.reduce((n,[a,b])=>{let first=0,second=0,both=0;for(const p of list){const mask=masks.get(p.id);if(mask&a)first++;if(mask&b)second++;if((mask&a)&&(mask&b))both++}return n+Number(first>0&&second>0&&(first*second>both))},0);
  // Prefer genuinely trained replacements over emergency-only cover when coverage is equal.
  const trained=out.reduce((n,pos)=>n+Number(list.some(p=>compatible(pos,p)>=.74)),0);
  return [covered,counts.filter(n=>n>0).length,trained,counts.reduce((n,x)=>n+Math.min(x,2),0),list.reduce((n,p)=>n+rank.get(p.id),0)];
 };
 const better=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]>b[i];return false};
 const chosen=[],g=keeper&&sorted.find(p=>p.pos==='GK');if(g)chosen.push(g);
 while(chosen.length<baseline.length){
  let pick=null,best=null;
  for(const p of sorted){if(chosen.includes(p))continue;const s=score([...chosen,p]);if(!best||better(s,best)){pick=p;best=s}}
  if(!pick)break;chosen.push(pick);
 }
 // A bounded improving exchange escapes simple greedy ordering; never degrade legacy coverage.
 let best=score(chosen);
 for(let i=0;i<chosen.length;i++){if(chosen[i]===g)continue;for(const p of sorted){if(chosen.includes(p))continue;const trial=chosen.slice();trial[i]=p;const s=score(trial);if(better(s,best)){chosen[i]=p;best=s}}}
 return better(best,score(baseline))?chosen.sort((a,b)=>rank.get(b.id)-rank.get(a.id)):baseline;
}

chooseBench=function(c,line,mode='best',formation=S.formation,previewPolicy=null,actualRival=null){
 const available=roster(c.id).filter(p=>fdReady(p)&&(typeof fdMegaEligible!=='function'||fdMegaEligible(c,p,true))),pool=typeof fdDevSeniorPool==='function'?fdDevSeniorPool(c,available,true):available,candidates=pool.filter(p=>!line.includes(p.id)&&(c.id!==S.manager.club||S.benchGK!==false||p.pos!=='GK'));
 const context=fdOpponentSelectionContext(c,mode,true,actualRival),grade=p=>fdGrade(p,p.pos,mode)+fdOpponentSelectionBonus(p,p.pos,context?.threat);
 const sorted=candidates.sort((a,b)=>grade(b)-grade(a)||b.ability-a.ability||b.value-a.value||a.id-b.id);
 const keeper=c.id!==S.manager.club||S.benchGK!==false,policy=!S.fdShared&&c.id===S.manager.club?(previewPolicy??(typeof fdMegaClub==='function'?fdMegaClub(S,c.id)?.benchPolicy:null)):null;
 return (policy==='coverage'?fdBenchOptimize(sorted,formationMap[formation]||POS,keeper,fit):fdBenchLegacy(sorted,keeper)).map(p=>p.id);
};
let fdSelected=null;
function fdClearManual(){delete S.manualXI;fdSelected=null}
setMode=function(v){if(!Object.hasOwn(modes,v))return;if(S.manualXI&&!confirm('Bu kadro stratejisi manuel mevki tercihlerini kaldıracak. Devam edilsin mi?')){render();return}S.mode=v;fdClearManual();autoLineup();commit('Kadro yeniden optimize edildi.')}
setFormation=function(v){if(!Object.hasOwn(formationMap,v)||v===S.formation)return;if(S.manualXI&&!confirm('Diziliş değişirse manuel mevki tercihleri kaldırılacak. Devam edilsin mi?')){render();return}S.formation=v;fdClearManual();autoLineup();commit('Diziliş değiştirildi.')}
function fdAuto(){fdSelected=null;autoLineup();commit('Manuel tercihler korunarak kadro yeniden hesaplandı.')}
function fdResetManual(){if(!S.manualXI||!confirm('Manuel mevki tercihleri kaldırılsın mı? Oyuncu sabitlemeleri korunacak.'))return;fdClearManual();autoLineup();commit('Manuel tercihler kaldırıldı.')}
function fdReleaseSlot(slot){
 const c=me(),pins=c&&fdManual(c,true,S.formation);
 if(!pins||!Number.isInteger(slot)||slot<0||slot>=pins.length||pins[slot]==null)return;
 const next=pins.slice();next[slot]=null;
 if(next.some(id=>id!=null))S.manualXI={club:c.id,formation:S.formation,slots:next};else fdClearManual();
 fdSelected=null;autoLineup();commit('Mevki yeniden otomatik seçime bırakıldı.');
}
function fdPinMove(pins,current,positions,slot,id,canPlay){
 const next=positions.map((_,i)=>pins?.[i]??null),other=current.indexOf(id),displaced=current[slot];
 if(other===slot)return next;
 for(let i=0;i<next.length;i++)if(next[i]===id||i===slot||i===other)next[i]=null;
 next[slot]=id;
 if(other>=0&&displaced!=null&&displaced!==id&&canPlay(positions[other],displaced)){for(let i=0;i<next.length;i++)if(next[i]===displaced)next[i]=null;next[other]=displaced}
 return next;
}
function fdSelect(id){const p=playerById(id);if(!p||p.club!==S.manager.club)return;fdSelected=fdSelected===id?null:id;render()}
function fdPlace(slot){
 const c=me(),p=playerById(fdSelected),positions=formationMap[S.formation];
 if(!c||!fdReady(p)||(typeof fdMegaEligible==='function'&&!fdMegaEligible(c,p,true))||p.club!==c.id||!Number.isInteger(slot)||slot<0||slot>=positions.length){message='Önce sağlıklı bir futbolcu seç.';render();return}
 if(!fit(positions[slot],p)){message='Kaleci ve saha oyuncusu mevkileri birbirine atanamaz.';render();return}
 const current=choose(c,S.mode,S.formation,true);if(current[slot]===p.id){fdSelected=null;render();return}
 const pins=fdManual(c,true,S.formation),next=fdPinMove(pins,current,positions,slot,p.id,(pos,id)=>{const old=playerById(id);return fdReady(old)&&old.club===c.id&&fit(pos,old)>0});
 S.manualXI={club:c.id,formation:S.formation,slots:next};fdSelected=null;autoLineup();commit('Yalnızca elle değiştirilen mevkiler sabitlendi.');
}
// Drag/drop uses exactly the same manual placement path as touch and keyboard selection.
function fdDragEligible(p,c){
 return !!c&&!!p&&p.club===c.id&&fdReady(p)&&(typeof fdMegaEligible!=='function'||fdMegaEligible(c,p,true));
}
function fdDragStart(e,id){
 const c=me(),p=playerById(id);if(!e.dataTransfer||!S||S.fdShared||S.manager.retired||fdEliteBlocked()||!fdDragEligible(p,c)){e.preventDefault();return}
 e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('application/x-fd27-player',String(id));
}
function fdDragOver(e){if(!S||S.fdShared||S.manager.retired||fdEliteBlocked()||!Array.from(e.dataTransfer?.types||[]).includes('application/x-fd27-player'))return;e.preventDefault();e.dataTransfer.dropEffect='move'}
function fdDragDrop(e,slot){
 if(!S||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const raw=e.dataTransfer?.getData('application/x-fd27-player');if(!/^\d+$/.test(raw||''))return;
 e.preventDefault();const c=me(),p=playerById(Number(raw)),pos=formationMap[S.formation]?.[slot];
 if(!pos||!fdDragEligible(p,c)||fit(pos,p)<=0)return;
 fdSelected=p.id;fdPlace(slot);
}
function fdShirtNumber(p){
 const q=p?.fdSquadNumber;if(q&&q.club===p.club&&Number.isInteger(q.number)&&q.number>=1&&q.number<=99)return q.number;
 const raw=String(p?.shirt??'');return /^\d{1,2}$/.test(raw)&&Number(raw)>=1&&Number(raw)<=99?Number(raw):null;
}
function fdShirtEvaluation(team,id,number,clubId){
 if(!Number.isInteger(number)||number<1||number>99)return {ok:false,reason:'Forma numarası 1–99 arasında tam sayı olmalı.'};
 const p=team.find(q=>q.id===id&&q.club===clubId);if(!p)return {ok:false,reason:'Oyuncu mevcut kulübün kadrosunda değil.'};
 const other=team.find(q=>q.id!==id&&q.club===clubId&&fdShirtNumber(q)===number);
 return other?{ok:false,reason:'Bu numara başka bir futbolcuya ait.'}:{ok:true};
}
function fdShirtAssign(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const id=Number(form.elements.namedItem('player')?.value),number=Number(form.elements.namedItem('number')?.value),q=fdShirtEvaluation(roster(c.id),id,number,c.id);
 if(!q.ok){$('fdShirtMessage').textContent=q.reason;return}
 playerById(id).fdSquadNumber={club:c.id,number};commit('Forma numarası güncellendi.');
}
function fdShirtPanel(c,players){
 if(!c||S.fdShared||!players.length)return '';
 return '<details class="card" id="fdShirtPanel"><summary><b>Forma numaraları</b></summary><p class="muted">Mevcut kulüpte 1–99 arasında kullanılmayan bir numara ata. Kaynak veri değiştirilmez; başka kulübe geçince bu atama geçerli olmaz.</p><form class="toolbar" onsubmit="event.preventDefault();fdShirtAssign(this)"><label>Futbolcu <select name="player">'+players.map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+(fdShirtNumber(p)??'—')+'</option>').join('')+'</select></label><label>Forma numarası <input name="number" type="number" min="1" max="99" step="1" required></label><button type="submit">Numarayı ata</button></form><p id="fdShirtMessage" role="status"></p>'+table(['Oyuncu','Numara'],players.map(p=>({cells:[esc(p.name),fdShirtNumber(p)??'—']})))+'</details>';
}
function fdPosChips(p){return '<div class="fd-pos-grid">'+fdPositions.map(pos=>{const q=fit(pos,p);return '<span class="fd-pos '+fdFitColor(q)+'" title="'+fdPosNames[pos]+' · '+fdFitName(q)+'">'+pos+' <small>'+fdFitName(q)+'</small></span>'}).join('')+'</div>'}
function fdPlayerKit(p){
 const n=String(fdShirtNumber(p)??p.pos??''),d=fdClubIdentity(club(p.club));
 const keeper=p.pos==='GK',base=keeper?'#493a58':d.base,accent=keeper?'#e7cf94':d.accent;
 const pattern=['M19 23H45 M19 27H45','M18 13 46 34','M24 12V52 M40 12V52','M19 16H45V23H19Z'][d.pattern];
 return '<svg class="fd-player-kit fd-club-kit" viewBox="0 0 64 58" role="img" aria-label="Temsili forma"><path d="M18 5 7 11 1 25 12 31 17 23V55H47V23L52 31 63 25 57 11 46 5 38 9Q32 16 26 9Z" fill="'+base+'" stroke="'+accent+'" stroke-width="1.5"/><path d="'+pattern+'" stroke="'+accent+'" stroke-width="3" fill="none" opacity=".75"/><path d="M18 5 26 9Q32 16 38 9L46 5M3 24 12 28M52 28 61 24" stroke="'+accent+'" stroke-width="2" fill="none"/><rect x="20" y="29" width="24" height="18" rx="3" fill="'+base+'"/><text x="32" y="42" text-anchor="middle" font-size="13" fill="#fff" font-weight="900">'+esc(n)+'</text></svg>';
}
function fdPitch(slots,line,selected){
 const rows={GK:0,LB:1,CB:1,RB:1,DM:2,LM:3,CM:3,RM:3,AM:4,LW:5,ST:5,RW:5};
 // Compress empty horizontal bands, leaving a conventional top-to-bottom pitch.
 const bands=[...new Set(slots.map(p=>rows[p]))].sort((a,b)=>b-a),c=me(),pins=c?fdManual(c,true,S.formation):null;
 return '<div class="fd-pitch" aria-label="Taktik sahası">'+bands.map(r=>{
 const indexes=slots.map((p,i)=>rows[p]===r?i:-1).filter(i=>i>=0);
 return '<div class="fd-pitch-row">'+indexes.map(i=>{
  const pos=slots[i],p=playerById(line[i]),f=selected?fit(pos,selected):p?fit(pos,p):0, state=fdFitColor(f),pin=pins?.[i];
  return '<div class="fd-slot '+state+(selected&&p?.id===selected.id?' picked':'')+'" data-slot="'+i+'" ondragover="fdDragOver(event)" ondrop="fdDragDrop(event,'+i+')"><button class="fd-slot-main" '+(p&&fdDragEligible(p,c)&&!S.fdShared?'draggable="true" ondragstart="fdDragStart(event,'+p.id+')"':'')+' onclick="'+(selected?'fdPlace('+i+')':p?'fdSelect('+p.id+')':'void(0)')+'" title="'+fdPosNames[pos]+' · '+fdFitName(f)+'"><small class="fd-card-position">'+pos+' · '+fdFitName(f)+'</small>'+(p?fdPlayerKit(p):'')+'<strong>'+esc(p?.name||'Boş')+'</strong><span class="fd-card-rating">'+(p?Math.round(p.ability)+' YT · '+Math.round(p.fitness)+'%':'—')+'</span>'+(p?'<progress aria-label="Kondisyon" max="100" value="'+p.fitness+'"></progress>':'')+'</button>'+(p?'<button class="fd-info" onclick="playerProfile('+p.id+')" aria-label="'+esc(p.name)+' profili">Profil ↗</button>':'')+(pin!=null?'<button class="fd-pin-release" onclick="fdReleaseSlot('+i+')" aria-label="'+esc(pos)+' manuel tercihini kaldır">'+(pin===p?.id?'Sabit · Çöz':'Geçici yedek · Çöz')+'</button>':'')+'</div>';
 }).join('')+'</div>';
 }).join('')+'</div>';
}
function fdInjuryRisk(p,c){if(p.injury)return 'Sakat';let n=(100-(p.fitness??100))+(20-(c?.facilities?.medical||10))*1.2;return n>=43?'Yüksek':n>=24?'Orta':'Düşük'}
function fdInjuryName(p){return p.injury?(p.fdInjury?.type||'Türü kaydedilmemiş sakatlık'):'Sakatlık yok'}
function fdPlayerHealth(p){const c=club(p.club);return '<div class="card"><h3>Sağlık ve maç uygunluğu</h3><div class="cards">'+metric('Kondisyon',p.fitness+'%')+metric('Moral',p.morale+'%')+metric('Form',p.form.toFixed(1))+metric('Sakatlık riski',fdInjuryRisk(p,c))+'</div><p><b>Durum:</b> '+esc(fdInjuryName(p))+' · '+(p.injury?p.injury+' hafta tahmini dönüş':'Maça uygun')+'</p><p>Maç: '+p.apps+' · İlk 11: '+p.starts+' · Gol: '+p.goals+' · Sözleşme: '+p.contract+' yıl</p><p>Sağlık tesisleri: '+(c?.facilities?.medical||'—')+'/20</p><small>Bu sağlık bilgileri oyun simülasyonudur; gerçek futbolcunun tıbbi durumu değildir.</small></div>'}
const fdOldProfile=playerProfile;
playerProfile=function(id){
 fdOldProfile(id);const p=playerById(id);if(!p)return;
 const hero=$('modalContent').querySelector('.fd-player-hero'),d=fdCardIdentity(p);
 if(hero){hero.dataset.role=d.role;hero.dataset.tier=d.tier;hero.querySelector('.fd-player-avatar')?.insertAdjacentHTML('beforeend',fdAvatarArt(p));hero.querySelector('.fd-player-identity')?.insertAdjacentHTML('beforeend','<small class="fd-profile-avatar-label">Temsili avatar · gerçek futbolcu fotoğrafı değildir.</small>')}
 $('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Yetenek ve mevki raporu</h3><p>Mevcut '+fdStars(p.ability)+' · Potansiyel '+fdStars(p.potential)+'</p>'+fdPosChips(p)+'<small>Yıldızlar 0–100 oyun puanlarının 0–5 ölçeğine dönüşümüdür. Mevki uyumu simülasyon tahminidir.</small></div>'+fdPlayerHealth(p)+(p.club===S.manager.club?'<button onclick="closeModal();fdSelect('+p.id+')">Taktik sahası için seç</button>':''));
};
function fdInstructions(){return S.fdInstructions||(S.fdInstructions={press:'normal',tempo:'normal',width:'normal'})}
function fdSetInstruction(k,v){if(!['press','tempo','width'].includes(k)||!['low','normal','high'].includes(v))return;fdInstructions()[k]=v;commit('Takım talimatı güncellendi.')}
function fdInstructionSelect(k,title,labels){const i=S.fdInstructions||{press:'normal',tempo:'normal',width:'normal'};return '<label>'+title+' <select onchange="fdSetInstruction(\''+k+'\',this.value)">'+['low','normal','high'].map((v,j)=>'<option value="'+v+'" '+(i[k]===v?'selected':'')+'>'+labels[j]+'</option>').join('')+'</select></label>'}

/* Compact roster desk. View preferences are not written into the career save. */
let fdRosterFilter='all',fdRosterView='cards',fdRosterQuery='',fdRosterPosition='all',fdRosterSort='lineup';
const fdRosterSortLabels={lineup:'Kadro sırası',ability:'Yetenek (yüksek)',potential:'Potansiyel (yüksek)',fitness:'Kondisyon (düşük)',morale:'Moral (düşük)',age:'Yaş (genç)',value:'Piyasa değeri (yüksek)',contract:'Sözleşme (kısa)'};
const fdRosterPositions={all:'Tüm mevkiler',GK:'Kaleci',LB:'Sol bek',CB:'Stoper',RB:'Sağ bek',DM:'Ön libero',LM:'Sol orta saha',CM:'Merkez orta saha',RM:'Sağ orta saha',AM:'Ofansif orta saha',LW:'Sol kanat',ST:'Forvet',RW:'Sağ kanat'};
function fdRosterOrder(rows,order,position){
 const result=rows.filter(p=>position==='all'||p.pos===position);
 if(order==='lineup'||!Object.hasOwn(fdRosterSortLabels,order))return result;
 const ascending=['fitness','morale','age','contract'].includes(order),sign=ascending?1:-1;
 return result.sort((a,b)=>{const av=Number.isFinite(a[order]),bv=Number.isFinite(b[order]);return Number(bv)-Number(av)||(av&&bv?sign*(a[order]-b[order]):0)||a.id-b.id});
}
function fdRosterSetSort(v){if(Object.hasOwn(fdRosterSortLabels,v)){fdRosterSort=v;render()}}
function fdRosterSetPosition(v){if(Object.hasOwn(fdRosterPositions,v)){fdRosterPosition=v;render()}}
function fdRosterGroup(p,line,bench){
 if(!fdReady(p))return 'unavailable';
 return line.includes(p.id)?'start':bench.includes(p.id)?'bench':'reserve';
}
function fdRosterStatus(p,line,bench){
 return ({start:'İlk 11',bench:'Yedek',reserve:'Kadro dışı',unavailable:p.fdBan?'Cezalı · '+p.fdBan+' maç':'Sakat · '+p.injury+' h'})[fdRosterGroup(p,line,bench)];
}
function fdRosterChoose(v){if(['all','start','bench','reserve','unavailable'].includes(v)){fdRosterFilter=v;render()}}
function fdRosterViewSet(v){if(['cards','table'].includes(v)){fdRosterView=v;render()}}
function fdRosterSearch(form){fdRosterQuery=String(form.elements.namedItem('q')?.value||'').slice(0,100);render()}
function fdRosterReset(){fdRosterQuery='';fdRosterFilter='all';fdRosterPosition='all';fdRosterSort='lineup';render()}
// A visual classification, not an extra player rating. Never writes to the career.
function fdCardIdentity(p){
 const role=p.pos==='GK'?'keeper':['CB','LB','RB'].includes(p.pos)?'defense':['ST','LW','RW'].includes(p.pos)?'attack':'midfield';
 const ability=Number.isFinite(p.ability)?Math.max(0,Math.min(100,Math.round(p.ability))):null;
 const potential=Number.isFinite(p.potential)?Math.max(0,Math.min(100,Math.round(p.potential))):null;
 const tier=ability===null?'unknown':ability>=85?'elite':ability>=70?'advanced':ability>=55?'established':'development';
 return {role,ability,potential,tier,label:{keeper:'KALECİ',defense:'SAVUNMA',midfield:'ORTA SAHA',attack:'HÜCUM'}[role]};
}
// Fictional shared avatars, selected only from a stable game identity, never ethnicity, nationality or real appearance.
function fdAvatarIndex(p){
 const key=String(p.sourceKey||('game:'+p.id));let h=2166136261;
 for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);
 h^=h>>>16;return ((h>>>0)%12)+1;
}
function fdAvatarArt(p){
 const n=String(fdAvatarIndex(p)).padStart(2,'0');
 return '<span class="fd-avatar-art" data-avatar="'+n+'" aria-hidden="true" style="background-image:url(assets/avatars/avatar-'+n+'.webp)"></span>';
}
function fdCardShowcase(p,d){
 return '<div class="fd-card-showcase"><div class="fd-card-score"><small>YETENEK</small><strong>'+ (d.ability??'—')+'</strong><span>PT '+(d.potential??'—')+'</span></div><div class="fd-avatar-frame">'+fdPlayerKit(p)+fdAvatarArt(p)+'</div><div class="fd-card-role"><strong>'+esc(p.pos||'—')+'</strong><small>'+d.label+'</small></div><small class="fd-avatar-disclaimer">TEMSİLİ AVATAR</small></div>';
}
function fdRosterDesk(c,players,line,bench){
 const groups=['start','bench','reserve','unavailable'],counts=Object.fromEntries(groups.map(k=>[k,players.filter(p=>fdRosterGroup(p,line,bench)===k).length]));
 const shown=fdRosterOrder(players.filter(p=>(fdRosterFilter==='all'||fdRosterGroup(p,line,bench)===fdRosterFilter)&&(!fdRosterQuery||fdMarketNameMatches(p.name+' '+p.pos,fdRosterQuery))),fdRosterSort,fdRosterPosition);
 const pins=fdManual(c,true,S.formation)||[],avg=line.map(playerById).filter(Boolean),rating=avg.length?Math.round(avg.reduce((n,p)=>n+p.ability,0)/avg.length):0;
 const cards=shown.map(p=>{const group=fdRosterGroup(p,line,bench),status=fdRosterStatus(p,line,bench),d=fdCardIdentity(p);
 return '<article class="fd-roster-player card fd-collectible" data-group="'+group+'" data-role="'+d.role+'" data-tier="'+d.tier+'" data-player="'+p.id+'" '+(fdDragEligible(p,c)&&!S.fdShared?'draggable="true" ondragstart="fdDragStart(event,'+p.id+')"':'')+'>'+fdCardShowcase(p,d)+'<div class="fd-roster-identity"><div><button class="fd-roster-name" onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button><small>'+esc(fdPosNames[p.pos]||p.pos)+' · '+p.age+' yaş</small></div><span class="fd-roster-state">'+esc(status)+'</span></div><div class="fd-roster-metrics"><div><small>Moral</small><b>'+Math.round(p.morale||0)+'%</b></div><div><small>Form</small><b>'+Number(p.form||0).toFixed(1)+'</b></div><div><small>Değer</small><b>'+money(p.value)+'</b></div></div><div class="fd-roster-condition"><small>Kondisyon</small><b>'+Math.round(p.fitness)+'%</b><progress max="100" value="'+p.fitness+'"></progress></div><div class="fd-roster-actions"><button '+(!fdReady(p)?'disabled':'')+' class="'+(fdSelected===p.id?'primary':'')+'" onclick="fdSelect('+p.id+')">'+(fdSelected===p.id?'Seçili':'Seç')+'</button><button onclick="toggleLock('+p.id+')">'+(p.locked?'Çöz':'Sabitle')+'</button><button onclick="sellDialog('+p.id+')">Sat</button></div></article>'}).join('');
 const list=fdRosterView==='cards'?'<div class="fd-roster-grid">'+cards+'</div>':table(['Durum','Oyuncu','Mevki','Yaş','Yetenek','Potansiyel','Kondisyon','Form','Değer','İşlem'],shown.map(p=>({mine:fdSelected===p.id||line.includes(p.id),cells:[esc(fdRosterStatus(p,line,bench)),'<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',p.pos,p.age,fdStars(p.ability),fdStars(p.potential),p.fitness+'%',p.form.toFixed(1),money(p.value),'<button '+(!fdReady(p)?'disabled':'')+' onclick="fdSelect('+p.id+')">Seç</button> <button onclick="toggleLock('+p.id+')">'+(p.locked?'Çöz':'Sabitle')+'</button> <button onclick="sellDialog('+p.id+')">Sat</button>']})));
 return '<section class="card fd-roster-desk"><div class="fd-section-top"><div><div class="fd-elite-eyebrow">KADRO / OYUNCU DOSYALARI</div><h3>Futbolcular</h3></div><small>'+shown.length+' / '+players.length+'</small></div><div class="fd-roster-summary"><div><small>İlk 11 yetenek ort.</small><strong>'+rating+'</strong></div><div><small>Hazır ilk 11</small><strong>'+counts.start+'/11</strong></div><div><small>Manuel mevki</small><strong>'+pins.filter(id=>id!=null).length+'/11</strong></div></div><div class="fd-roster-tabs" role="group" aria-label="Kadro filtresi">'+[['all','Tümü',players.length],['start','İlk 11',counts.start],['bench','Yedekler',counts.bench],['reserve','Kadro dışı',counts.reserve],['unavailable','Müsait değil',counts.unavailable]].map(([k,t,n])=>'<button aria-pressed="'+(fdRosterFilter===k)+'" onclick="fdRosterChoose(\''+k+'\')">'+t+' · '+n+'</button>').join('')+'</div><form class="fd-roster-search" onsubmit="event.preventDefault();fdRosterSearch(this)"><input name="q" aria-label="Kadrodaki oyuncuyu ara" value="'+esc(fdRosterQuery)+'" placeholder="Oyuncu veya mevki"><button type="submit">Ara</button><button type="button" onclick="fdRosterReset()">Temizle</button></form><div class="toolbar fd-roster-order"><label>Mevki <select id="fdRosterPosition" onchange="fdRosterSetPosition(this.value)">'+Object.entries(fdRosterPositions).map(([v,l])=>'<option value="'+v+'" '+(fdRosterPosition===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label><label>Sırala <select id="fdRosterSort" onchange="fdRosterSetSort(this.value)">'+Object.entries(fdRosterSortLabels).map(([v,l])=>'<option value="'+v+'" '+(fdRosterSort===v?'selected':'')+'>'+esc(l)+'</option>').join('')+'</select></label></div><div class="fd-roster-tabs"><button aria-pressed="'+(fdRosterView==='cards')+'" onclick="fdRosterViewSet(\'cards\')">Oyuncu kartları</button><button aria-pressed="'+(fdRosterView==='table')+'" onclick="fdRosterViewSet(\'table\')">Kadro tablosu</button></div>'+(shown.length?list:'<p class="muted">Bu filtrede futbolcu bulunamadı.</p>')+'</section>';
}
squad=function(){
 const c=me();if(!c)return '<h2>Kadro</h2><p>Önce bir kulüple sözleşme imzala.</p>';
 const lineup=choose(c,S.mode,S.formation,true);let bench=chooseBench(c,lineup,S.mode),selected=playerById(fdSelected);if(selected?.club!==c.id){fdSelected=null;selected=null}
 const players=roster(c.id).sort((a,b)=>Number(lineup.includes(b.id))-Number(lineup.includes(a.id))||Number(bench.includes(b.id))-Number(bench.includes(a.id))||b.ability-a.ability);
 return '<h2>Kadro ve taktikler</h2><section class="fd-lineup-hero card"><div class="fd-lineup-heading">'+fdVisualEmblem(c)+'<div><small>TAKIM YÖNETİMİ</small><h3>'+esc(c.name)+' · '+esc(S.formation)+'</h3></div></div><div class="fd-lineup-modes">'+[['best','En iyi ilk 11'],['rotation','Rotasyon kadro'],['young','Genç kadro']].map(([k,t])=>'<button class="'+(S.mode===k?'primary':'')+'" onclick="setMode(\''+k+'\')">'+t+'</button>').join('')+'</div><p>Doğal mevkiler öncelikli; sakat ve cezalı oyuncular seçilmez. Otomatik yenileme manuel mevki tercihlerini korur. Strateji veya diziliş değişiminde onay istenir.</p></section>'+'<div class="card"><div class="toolbar"><label>Kadro stratejisi <select onchange="setMode(this.value)">'+Object.entries(modes).map(([v,t])=>'<option value="'+v+'" '+(S.mode===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Diziliş <select onchange="setFormation(this.value)">'+Object.keys(formationMap).map(v=>'<option '+(v===S.formation?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Oyun anlayışı <select onchange="S.tactic=this.value;commit()">'+[['balanced','Dengeli'],['attack','Hücum'],['defense','Savunma']].map(([v,t])=>'<option value="'+v+'" '+(S.tactic===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label><button onclick="fdAuto()">Otomatik yenile</button>'+(S.manualXI?'<button onclick="fdResetManual()">Manuel tercihleri kaldır</button>':'')+'</div><div class="toolbar">'+fdInstructionSelect('press','Pres',['Düşük','Normal','Yoğun'])+fdInstructionSelect('tempo','Tempo',['Yavaş','Normal','Hızlı'])+fdInstructionSelect('width','Genişlik',['Dar','Normal','Geniş'])+'</div><label><input type="checkbox" '+(S.subAuto?'checked':'')+' onchange="S.subAuto=this.checked;commit()"> Otomatik maç içi rotasyon</label><label><input type="checkbox" '+(S.benchGK!==false?'checked':'')+' onchange="S.benchGK=this.checked;commit()"> Yedek kaleci seç</label><p class="muted">'+(S.manualXI?'Manuel tercihler: '+S.manualXI.slots.filter(id=>id!=null).length+'/11. Diğer mevkiler otomatik seçilir; uygun olmayan oyuncunun yerine geçici alternatif kullanılır.':'Otomatik kadro bütün mevkileri birlikte optimize eder; yetenek, uyum, kondisyon ve form hesaba katılır. Forma renkleri temsili oyun tasarımıdır.')+'</p></div><div class="fd-tactics-layout"><div>'+fdPitch(formationMap[S.formation],lineup,selected)+'</div><div class="card fd-selection"><h3>Mevki uyumu</h3><div class="fd-legend"><span class="fd-pos natural">Doğal</span><span class="fd-pos good">İyi</span><span class="fd-pos medium">Orta</span><span class="fd-pos poor">Düşük</span></div>'+(selected?'<h3>'+esc(selected.name)+'</h3><p>'+fdStars(selected.ability)+' · '+esc(fdInjuryName(selected))+'</p>'+fdPosChips(selected)+'<p>Sahada bir mevkiye dokunarak oyuncuyu yerleştir.</p><button onclick="fdSelect('+selected.id+')">Seçimi kaldır</button>':'<p>Oyuncuyu sürükleyip bir mevkiye bırak veya dokunarak seç. Renkler seçtiğin futbolcunun mevki uyumunu gösterecek.</p>')+'<h3>Yedekler</h3>'+bench.map(id=>{let p=playerById(id);return '<div class="fd-bench-player" '+(!S.fdShared&&fdDragEligible(p,c)?'draggable="true" ondragstart="fdDragStart(event,'+id+')"':'')+'>'+fdPlayerKit(p)+'<div><button onclick="fdSelect('+id+')">'+esc(p.name)+'</button><small>'+p.pos+' · '+Math.round(p.ability)+' YT · '+p.fitness+'%</small></div></div>'}).join('')+'</div></div>'+fdRosterDesk(c,players,lineup,bench)+'<details class="card fd-optional-detail"><summary>Kadro analizleri ve gelişmiş seçenekler</summary>'+fdLineupPreviewPanel(c,lineup)+fdOpponentAdvicePanel(c)+fdSelectionRationalePanel(c,lineup,bench)+fdFormationComparePanel(c,lineup)+fdBenchCoveragePanel(c,bench)+fdDepthWorkspace(c,lineup,bench)+fdBenchPolicyPanel(c,lineup)+fdShirtPanel(c,players)+fdMinutesPanel(c,players,lineup,bench)+'</details>';
};
const fdOldJoin=join,fdOldResign=resign;
join=function(id){if(S&&club(id)&&club(id).id!==S.manager.club)fdClearManual();fdOldJoin(id)};
resign=function(){fdClearManual();fdOldResign()};
const fdOldMigrate=migrateWorld;
migrateWorld=function(){fdOldMigrate();fdSelected=null;if(S?.manualXI&&(S.manualXI.club!==S.manager.club||S.manualXI.formation!==S.formation||!Array.isArray(S.manualXI.slots)))delete S.manualXI};
const fdOldStrength=strength;
strength=function(c,line){let power=fdOldStrength(c,line);if(c.id===S.manager.club){let assistant=fdStaff(c).find(x=>x.role==='assistant');power+=(assistant?.rating||50)*.025-1.25} else {power+=(fdCoach(c).rating-50)*.035}return power};
const fdOldGoals=teamGoals;
teamGoals=function(c,other,h){let base=fdOldGoals(c,other,h);if(c.id!==S.manager.club)return base;let t=fdInstructions(),width=t.width==='high'?.08:t.width==='low'?-.04:0;return clamp(base+(t.press==='high'?.09:t.press==='low'?-.05:0)+(t.tempo==='high'?.12:t.tempo==='low'?-.08:0)+width,.12,4.6)};

const fdMegaSquadBefore=squad;
squad=function(){return fdMegaSquadBefore()+(typeof fdMegaSquadPanel==='function'?fdMegaSquadPanel(me()):'')};


/* Preview the same optimizer used by setMode, without changing saved strategy or manual pins. */
// Read-only bench coverage: each slot is assessed independently, not a promise of simultaneous replacements.
function fdMinutesRows(team,line,bench,clubId=null,year=null){
 const first=new Set(line),subs=new Set(bench);
 return team.map(p=>{
  const scoped=clubId!==null&&Number.isInteger(year)&&typeof fdClubRecordedRow==='function',row=scoped?fdClubRecordedRow(p,clubId,year):null;
  const played=scoped?row?.[3]??null:Number.isFinite(p.fdMinutes)&&p.fdMinutes>=0?p.fdMinutes:null,starts=scoped?row?.[2]??null:Number.isFinite(p.starts)&&p.starts>=0?p.starts:null,apps=scoped?row?.[1]??null:Number.isFinite(p.apps)&&p.apps>=0?p.apps:null;
  return {id:p.id,name:p.name,pos:p.pos,age:p.age,played,starts,apps,perApp:played!==null&&apps>0?Math.round(played/apps):null,fitness:p.fitness,role:p.fdTerm?.role||'',status:first.has(p.id)?'start':subs.has(p.id)?'bench':'reserve'};
 }).sort((a,b)=>(b.played??-1)-(a.played??-1)||a.id-b.id);
}
function fdMinutesPanel(c,team,line,bench){
 if(!c||S.fdShared)return '';
 const scoped=typeof fdClubRecordedRow==='function',rows=fdMinutesRows(team,line,bench,scoped?c.id:null,S.year),played=rows.filter(p=>p.played!==null),total=played.reduce((a,p)=>a+p.played,0),youth=played.filter(p=>p.age<=21).reduce((a,p)=>a+p.played,0);
 const states={start:'İlk 11',bench:'Yedek',reserve:'Diğer'};
 return '<details class="card fd-minutes-panel" id="fdMinutesPanel"><summary><b>Forma süresi ve rotasyon raporu</b></summary><p class="muted">Mevcut kadronun bu kulüp için kaydedilmiş sezon maçları. Başka kulüpteki süreler dahil edilmez. Kayıt başlangıcından önceki maçlar bilinmez; boş hücre sıfır anlamına gelmez.</p><div class="cards">'+metric('Kayıtlı toplam dakika',played.length?total:'—')+metric('U21 dakika payı',total?Math.round(youth/total*100)+'%':'—')+metric('Dakika verisi olan',played.length+'/'+rows.length)+'</div>'+table(['Oyuncu','Yaş','Maç','İlk 11','Dakika','Dakika/maç','Kondisyon','Güncel seçim'],rows.map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',p.age,p.apps??'—',p.starts??'—',p.played??'—',p.perApp??'—',Number.isFinite(p.fitness)?Math.round(p.fitness)+'%':'—',states[p.status]]})))+'</details>';
}
function fdBenchCoverage(slots,bench,find,compatible){
 const players=[...new Set(bench)].map(find).filter(Boolean);
 return [...new Set(slots)].map(pos=>{
  const options=players.map(p=>({p,fit:compatible(pos,p)})).filter(q=>Number.isFinite(q.fit)&&q.fit>0).sort((a,b)=>b.fit-a.fit||b.p.ability-a.p.ability||b.p.fitness-a.p.fitness||a.p.id-b.p.id);
  return {pos,slots:slots.filter(x=>x===pos).length,natural:options.filter(q=>q.fit>=.99).length,good:options.filter(q=>q.fit>=.74).length,viable:options.filter(q=>q.fit>=.5).length,best:options[0]||null};
 });
}

/* Read-only squad planning: compatible distinct replacements, never fabricated depth. */
function fdDepthPairCoverage(slots,bench,find,compatible){
 const pool=[...new Set(bench)].map(find).filter(Boolean),options=slots.map(pos=>pool.filter(p=>compatible(pos,p)>=.5).map(p=>p.id)),pairs=[];
 for(let i=0;i<slots.length;i++)for(let j=i+1;j<slots.length;j++){
  if(slots[i]==='GK'||slots[j]==='GK')continue;
  const feasible=options[i].some(a=>options[j].some(b=>a!==b));
  pairs.push({i,j,a:slots[i],b:slots[j],feasible,shared:!feasible&&options[i].length>0&&options[j].length>0});
 }
 return {pairs,covered:pairs.filter(q=>q.feasible).length,total:pairs.length,uncovered:options.map((q,i)=>q.length?null:i).filter(i=>i!==null)};
}
function fdDepthAlternate(slots,team,starting,ready,compatible,grade,assignment){
 const first=new Set(starting.filter(Boolean)),seen=new Set(),pool=team.filter(p=>p&&!first.has(p.id)&&!seen.has(p.id)&&ready(p)&&seen.add(p.id)).slice().sort((a,b)=>a.id-b.id);
 const matrix=slots.map(pos=>pool.map(p=>compatible(pos,p)>=.5?100000+Math.max(-1000,Math.min(1000,Number.isFinite(grade(p,pos))?grade(p,pos):0)):-100000).concat(Array(slots.length).fill(0)));
 return assignment(matrix).map((j,i)=>j>=0&&j<pool.length&&matrix[i][j]>0?{id:pool[j].id,pos:slots[i],fit:compatible(slots[i],pool[j])}:null);
}
function fdDepthNeeds(slots,team,ready,compatible){
 return [...new Set(slots)].map(pos=>{
  const required=slots.filter(p=>p===pos).length,all=team.filter(p=>compatible(pos,p)>=.5),available=all.filter(ready),natural=available.filter(p=>compatible(pos,p)>=.99);
  const deficit=Math.max(0,required*2-available.length),immediate=Math.max(0,required-available.length);
  return {pos,required,available:available.length,natural:natural.length,unavailable:all.length-available.length,deficit,immediate};
 }).sort((a,b)=>b.immediate-a.immediate||b.deficit-a.deficit||a.natural-b.natural||a.pos.localeCompare(b.pos));
}


function fdBenchPolicySet(value){
 const c=me();if(!c||S.fdShared||!['quality','coverage'].includes(value))return;
 const x=fdMegaClub(S,c.id,true);if(!x)return;x.benchPolicy=value;commit('Yedek kulübesi stratejisi kaydedildi.');
}
function fdBenchPolicyPanel(c,line){
 if(!c||S.fdShared||c.id!==S.manager.club)return '';
 const mode=fdMegaClub(S,c.id)?.benchPolicy==='coverage'?'coverage':'quality',slots=formationMap[S.formation]||POS;
 const rows=['quality','coverage'].map(k=>{const bench=chooseBench(c,line,S.mode,S.formation,k),q=fdDepthPairCoverage(slots,bench,playerById,fit),players=bench.map(playerById).filter(Boolean),avg=players.length?Math.round(players.reduce((n,p)=>n+p.ability,0)/players.length):null;return {k,bench,q,avg}});
 return '<section class="card fd-bench-policy" id="fdBenchPolicy"><div class="fd-kicker">YEDEK KULÜBESİ STRATEJİSİ</div><h3>Otomatik yedek seçimi</h3><p>Kalite önceliği mevcut sıralamayı korur. Mevki güvencesi iki ayrı oyuncu gerektiren değişiklik senaryolarını ve mevki alternatiflerini önceleyerek seçim yapar. Tercih gerçek lig ve kupa maçlarında kullanılır.</p><div class="fd-bench-options">'+rows.map(r=>'<article class="fd-bench-option '+(mode===r.k?'fd-bench-current':'')+'"><h4>'+(r.k==='quality'?'Kalite önceliği':'Mevki güvencesi')+'</h4><div class="cards">'+metric('İkili kapsam',r.q.covered+'/'+r.q.total)+metric('Ort. yetenek',r.avg??'—')+'</div><p class="muted">'+(r.bench.map(id=>esc(playerById(id)?.name||'—')).join(' · ')||'Uygun yedek yok')+'</p><button type="button" class="'+(mode===r.k?'primary':'')+'" '+(mode===r.k?'disabled':'')+' onclick="fdBenchPolicySet(\''+r.k+'\')">'+(mode===r.k?'Etkin strateji':'Stratejiyi seç')+'</button></article>').join('')+'</div><p class="muted">Yedek kaleci tercihin ve oyuncu uygunluk kuralları korunur. Kapsam öncelikli seçim en iyi küresel çözüm garantisi değil, sınırlı ve deterministik bir iyileştirmedir.</p></section>';
}

function fdDepthWorkspace(c,line,bench){
 if(!c||!S||S.fdShared||c.id!==S.manager.club)return '';
 const slots=formationMap[S.formation]||POS,team=roster(c.id),eligible=p=>fdReady(p)&&!p.fdBan&&(typeof fdMegaEligible!=='function'||fdMegaEligible(c,p,true)),pool=team.filter(eligible),senior=typeof fdDevSeniorPool==='function'?fdDevSeniorPool(c,pool,true):pool;
 const allowed=new Set(senior.map(p=>p.id)),ready=p=>allowed.has(p.id),find=id=>team.find(p=>p.id===id&&ready(p));
 const safety=fdDepthPairCoverage(slots,bench,find,fit),alt=fdDepthAlternate(slots,team,line,ready,fit,(p,pos)=>fdGrade(p,pos,'best'),fdAssignment),needs=fdDepthNeeds(slots,team,ready,fit);
 const name=pos=>esc(fdPosNames[pos]||pos),missing=alt.filter(x=>!x).length,failed=safety.pairs.filter(x=>!x.feasible),pct=safety.total?Math.round(safety.covered/safety.total*100):0;
 return '<section class="card fd-depth-workspace" id="fdDepthWorkspace"><div class="fd-kicker">KADRO PLANLAMA MERKEZİ</div><h3>Sezon boyu kadro güvencesi</h3><p class="muted">Güncel ilk 11, uygun oyuncular ve mevcut yedekler üzerinden hesaplanır. Asıl kadroyu veya maç sonucunu değiştirmez.</p><div class="cards">'+metric('İki değişiklik güvencesi',safety.total?pct+'%':'—')+metric('Bağımsız alternatif XI',(slots.length-missing)+'/'+slots.length)+metric('Hazır kıdemli oyuncu',senior.length)+metric('İlk 11 için eksik mevki',needs.filter(q=>q.immediate).length)+'</div><div class="fd-depth-meter" role="img" aria-label="İki değişiklik kapsama oranı '+pct+'%"><span style="width:'+pct+'%"></span></div><p class="muted">Kaleci hariç iki farklı mevki aynı anda boşaldığında, iki ayrı uygun yedek bulunabilen '+safety.covered+'/'+safety.total+' senaryo. Mevcut değişiklik hakkı veya maç içi kondisyon tahmini değildir.</p><details id="fdDepthRisks"><summary><b>Riskli çift değişiklikler ('+failed.length+')</b></summary>'+(failed.length?table(['Mevkiler','Risk'],failed.map(q=>({cells:[name(q.a)+' · '+name(q.b),q.shared?'Aynı yedeğe bağımlı':'Uygun ayrı yedek yok']}))):'<p>Her incelenen çift için iki ayrı uygun yedek bulunuyor.</p>')+'</details><details id="fdDepthAlternate"><summary><b>Alternatif ilk 11 · '+(slots.length-missing)+'/11</b></summary><p class="muted">Asıl ilk 11 dışında kalan uygun oyuncular, tekil ve küresel eşleştirmeyle dağıtılır. Düşük uyumlu oyuncu sırf boşluk dolsun diye eklenmez; otomatik rotasyon kadronu değiştirmez.</p>'+table(['Mevki','Alternatif oyuncu','Uyum'],slots.map((pos,i)=>{const q=alt[i],p=q&&find(q.id);return {cells:[name(pos),p?'<button type="button" onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>':'<span class="warn">Boş</span>',q?Math.round(q.fit*100)+'%':'—']}}))+'</details><details id="fdDepthRecruit"><summary><b>Mevki ve transfer öncelikleri</b></summary><p class="muted">Hedef her taktik yuvasına iki uygun futbolcu. Bir oyuncu birden fazla mevkiyi kapsayabilir; sayılar eşzamanlı kadro garantisi değildir. Sakatlık, ceza, kadro dışı ve kıdemli takım kısıtları dikkate alınır.</p>'+table(['Mevki','Yuva','Hazır / doğal','Uygun değil','Derinlik eksiği','Öncelik'],needs.map(q=>({cells:[name(q.pos),q.required,q.available+' / '+q.natural,q.unavailable,q.deficit,q.immediate?'<span class="bad">Acil</span>':q.deficit?'<span class="warn">Derinlik</span>':'Yeterli']})))+'</details></section>';
}

function fdBenchCoveragePanel(c,bench){
 if(!c||S.fdShared)return '';
 const slots=formationMap[S.formation]||POS,rows=fdBenchCoverage(slots,bench,playerById,fit),gaps=rows.filter(r=>r.viable===0),thin=rows.filter(r=>r.viable>0&&r.viable<r.slots);
 return '<section class="card" id="fdBenchCoverage"><h3>Yedek kulübesi · Mevki güvencesi</h3><p class="muted">Mevcut yedekler değerlendirilir. Bir futbolcu birden fazla mevkiyi kapsayabilir; sayılar eşzamanlı değişiklik garantisi değildir.</p><div class="cards">'+metric('Alternatifsiz mevki',gaps.length)+metric('Sınırlı alternatif',thin.length)+metric('Yedek oyuncu',bench.length)+'</div>'+(S.benchGK===false?'<p class="muted">Yedek kaleci seçimi kapalı. Kaleci için alternatif olmaması tercihinle uyumludur.</p>':'')+(gaps.length?'<p class="warn">Uygun alternatif yok: '+gaps.map(r=>esc(fdPosNames[r.pos]||r.pos)).join(', ')+'</p>':'<p>Her mevcut mevki için en az bir orta veya daha iyi uyumlu yedek var.</p>')+table(['Mevki','Doğal / iyi / orta+','En uygun yedek','Uyum'],rows.map(r=>({cells:[esc(fdPosNames[r.pos]||r.pos)+' ×'+r.slots,r.natural+' / '+r.good+' / '+r.viable,r.best?'<button type="button" onclick="playerProfile('+r.best.p.id+')">'+esc(r.best.p.name)+'</button>':'—',r.best?esc(fdFitName(r.best.fit))+' · '+Math.round(r.best.fit*100)+'%':'—']})))+'</section>';
}
function fdLineupPreviewSummary(line,bench,current,find,slots,compatible){
 const starters=line.map((id,i)=>({p:id==null?null:find(id),pos:slots[i]})),players=starters.filter(q=>q.p).map(q=>q.p),avg=k=>players.length?Math.round(players.reduce((n,p)=>n+p[k],0)/players.length*10)/10:null;
 const old=new Set(current.filter(id=>id!=null));
 return {filled:players.length,ability:avg('ability'),fitness:avg('fitness'),age:avg('age'),young:players.filter(p=>p.age<=21).length,changed:players.filter(p=>!old.has(p.id)).length,natural:starters.filter(q=>q.p&&compatible(q.pos,q.p)>=.99).length,starters,bench:bench.map(find).filter(Boolean)};
}
let fdLineupCompareAll=false;
function fdToggleLineupCompare(){fdLineupCompareAll=!fdLineupCompareAll;render()}
function fdLineupPreviews(c,current,all=false){
 if(!c||!S||S.fdShared||c.id!==S.manager.club)return [];
 const slots=formationMap[S.formation]||POS;
 const keys=all?Object.keys(modes):['best','rotation','young'];
 return keys.map(mode=>{
  const line=choose(c,mode,S.formation,true,true),bench=chooseBench(c,line,mode);
  return {mode,line,bench,...fdLineupPreviewSummary(line,bench,current,playerById,slots,fit),benchIds:bench};
 });
}
// Explain notable players outside the matchday squad using the same position,
 // eligibility and role scoring as the selection engine. Transfer value is context only.
function fdSelectionRationalePanel(c,line,bench){
 if(!c||S.fdShared)return '';
 const team=roster(c.id),slots=formationMap[S.formation]||POS,selected=new Set([...line,...bench]);
 const eligiblePool=team.filter(p=>fdReady(p)&&!p.fdBan&&(typeof fdMegaEligible!=='function'||fdMegaEligible(c,p,true)));
 const senior=typeof fdDevSeniorPool==='function'?fdDevSeniorPool(c,eligiblePool,true):eligiblePool,seniorIds=new Set(senior.map(p=>p.id));
 const omitted=team.filter(p=>!selected.has(p.id)).sort((a,b)=>b.ability-a.ability||b.potential-a.potential||b.value-a.value||a.id-b.id).slice(0,8);
 if(!omitted.length)return '';
 const note=p=>{
  if(p.injury)return 'Sakatlık · '+p.injury+' sa';
  if(p.fdBan)return 'Ceza · '+p.fdBan+' maç';
  if(!eligiblePool.some(q=>q.id===p.id))return 'Bu maçın kadro uygunluk kuralına takılıyor';
  if(!seniorIds.has(p.id))return 'A takım seçim havuzunda değil';
  let best=null;
  for(let i=0;i<slots.length;i++){
   const pos=slots[i],f=fit(pos,p);if(!f)continue;
   const grade=typeof fdRoleGrade==='function'?fdRoleGrade(c,p,pos,i,S.formation,S.mode):fdGrade(p,pos,S.mode),incumbent=playerById(line[i]);
   const incumbentGrade=incumbent?(typeof fdRoleGrade==='function'?fdRoleGrade(c,incumbent,pos,i,S.formation,S.mode):fdGrade(incumbent,pos,S.mode)):-Infinity;
   if(!best||grade>best.grade||grade===best.grade&&f>best.fit)best={pos,fit:f,grade,incumbent,gap:incumbent?Math.round((incumbentGrade-grade)*10)/10:null};
  }
  if(!best)return 'Mevcut dizilişte uygun mevki bulunamadı';
  const fitText=fdFitName(best.fit)+' uyum · '+Math.round(best.fit*100)+'%';
  return best.incumbent?'En yakın mevki: '+(fdPosNames[best.pos]||best.pos)+' · '+esc(best.incumbent.name)+' seçildi; '+fitText+(best.gap!==null?' · rol puanı farkı '+(best.gap>=0?'+':'')+best.gap:''):'En yakın mevki: '+(fdPosNames[best.pos]||best.pos)+' · '+fitText;
 };
 return '<details class="card fd-selection-rationale"><summary><b>Seçilmeyen oyuncular · seçim gerekçeleri</b></summary><p class="muted">İlk 11 ve yedekler dışında kalan, yetenek/potansiyel bakımından öne çıkan isimlerin en yakın mevki karşılaştırması. Piyasa değeri tek başına kadro puanı değildir; mevki uyumu ve müsaitlik hesaba katılır.</p>'+table(['Oyuncu','Yetenek','Potansiyel','Değer','Seçim notu'],omitted.map(p=>({cells:['<button type="button" onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',fdStars(p.ability),fdStars(p.potential),money(p.value),note(p)]})))+'</details>';
}
let fdFormationCompareOpen=false;
function fdToggleFormationCompare(){fdFormationCompareOpen=!fdFormationCompareOpen;render()}
function fdFormationCompareRows(c,current){
 if(!c||!S||S.fdShared||c.id!==S.manager.club)return [];
 return Object.keys(formationMap).map(formation=>{
  const line=choose(c,S.mode,formation,true,true),bench=chooseBench(c,line,S.mode,formation),slots=formationMap[formation];
  return {formation,line,...fdLineupPreviewSummary(line,bench,current,playerById,slots,fit)};
 }).sort((a,b)=>b.filled-a.filled||b.natural-a.natural||(b.ability??0)-(a.ability??0)||a.formation.localeCompare(b.formation));
}
function fdFormationComparePanel(c,current){
 if(!c||S.fdShared)return '';
 return '<section class="card" id="fdFormationCompare"><h3>Diziliş karşılaştırması</h3><p class="muted">Mevcut kadro stratejisiyle bütün dizilişleri hesaplar. Sıralama önce dolu mevki, sonra doğal mevki ve yetenek ortalamasına göredir. Maç sonucu tahmini değildir.</p><button type="button" aria-expanded="'+fdFormationCompareOpen+'" onclick="fdToggleFormationCompare()">'+(fdFormationCompareOpen?'Karşılaştırmayı gizle':'Dizilişleri karşılaştır')+'</button>'+(fdFormationCompareOpen?table(['Diziliş','Hazır','Doğal mevki','Yetenek','Kondisyon','Yeni oyuncu','İşlem'],fdFormationCompareRows(c,current).map(r=>({cells:[esc(r.formation)+(r.formation===S.formation?' · Mevcut':''),r.filled+'/11',r.natural+'/11',r.ability??'—',r.fitness==null?'—':r.fitness+'%',r.changed,r.formation===S.formation?'Mevcut':'<button type="button" onclick="setFormation(\''+r.formation+'\')">Dizilişi uygula</button>']}))):'')+'</section>';
}
function fdLineupPreviewPanel(c,current){
 const rows=fdLineupPreviews(c,current,fdLineupCompareAll);if(!rows.length)return '';
 const n=v=>v==null?'—':String(v).replace('.',','),opponent=fdOpponentSelectionContext(c,'opponent',true);
 return '<section class="card fd-strategy-preview"><div class="fd-kicker">AKILLI KADRO</div><h3>'+ (fdLineupCompareAll?'Tüm kadro stratejileri':'Üç kadroyu karşılaştır')+'</h3><button type="button" aria-expanded="'+fdLineupCompareAll+'" onclick="fdToggleLineupCompare()">'+(fdLineupCompareAll?'Temel üç stratejiyi göster':'Tüm stratejileri karşılaştır')+'</button><p class="muted">Bunlar gerçek seçim motorunun ön izlemeleridir. Sabitlenen oyuncular, kadro dışı kararları, sakatlık ve cezalar korunur. Stratejiyi uygularsan manuel mevki seçimleri varsa onayla temizlenir; genç ve kupa stratejileri yaş sınırı değil, öncelik uygular.</p>'+(fdLineupCompareAll?'<p class="muted">Rakibe özel: '+(opponent?esc(opponent.name)+' takımının hazır oyuncularından hesaplanan sınırlı özellik önceliği.':'Lig rakibi yok; en iyi kadro puanına döner.')+' Kupa rotasyonu elle seçilir; turnuvaya göre otomatik geçiş yapmaz.</p>':'')+'<div class="fd-strategy-grid">'+rows.map(r=>'<article class="fd-strategy-card"><h4>'+esc(modes[r.mode])+(S.mode===r.mode?' · Mevcut':'')+'</h4><div class="fd-strategy-metrics"><div><small>Yetenek</small><strong>'+n(r.ability)+'</strong></div><div><small>Kondisyon</small><strong>'+n(r.fitness)+'%</strong></div><div><small>Yaş</small><strong>'+n(r.age)+'</strong></div><div><small>Yeni ilk 11 oyuncusu</small><strong>'+r.changed+'</strong></div></div><p>'+r.filled+'/11 hazır · '+r.natural+' doğal mevki · '+r.young+' U21</p><details><summary>İlk 11 ve yedekleri gör</summary><ol>'+r.starters.map(q=>'<li>'+esc(q.pos)+' · '+(q.p?esc(q.p.name):'Boş')+'</li>').join('')+'</ol><p><b>Yedekler:</b> '+(r.bench.length?r.bench.map(p=>esc(p.name)).join(', '):'Yok')+'</p></details><button type="button" onclick="setMode(\''+r.mode+'\')">Bu stratejiyi uygula</button></article>').join('')+'</div></section>';
}
