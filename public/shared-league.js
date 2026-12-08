'use strict';
// Isolated shared league beta, only runs while no solo career is active.
// Shared league rounds use the real minute engine. National teams are not resolved here. Club economy and season rollover are shared.
function fdSharedPlan(world,clubId,revision,command){
 if(!command||command.revision!==revision||command.club!==clubId||command.ready!==true)throw Error('Güncel ve yetkili hazır komutu gerekli');
 if(!Object.hasOwn(formationMap,command.formation)||!Object.hasOwn(modes,command.mode)||!['balanced','attack','defense'].includes(command.tactic))throw Error('Geçersiz taktik');
 const instructions={};for(const k of ['press','tempo','width']){const v=command.instructions?.[k]||'normal';if(!['low','normal','high'].includes(v))throw Error('Geçersiz takım talimatı');instructions[k]=v}
 const slots=formationMap[command.formation],line=command.lineup??(command.xi?slots.map((_,i)=>command.xi[String(i)]??null):Array(slots.length).fill(null)),byId=new Map(world.players.map(p=>[p.id,p])),seen=new Set();
 if(command.xi&&(!Object.keys(command.xi).every(k=>/^(0|[1-9]|10)$/.test(k)&&Number(k)<slots.length)||command.lineup))throw Error('Geçersiz kadro alanı');
 if(!Array.isArray(line)||line.length!==slots.length)throw Error('Geçersiz kadro uzunluğu');
 for(let i=0;i<line.length;i++){const id=line[i];if(id===null)continue;const p=byId.get(id);if(!Number.isSafeInteger(id)||seen.has(id)||!p||p.club!==clubId||!fit(slots[i],p)||p.injury>1||p.fdBan>0)throw Error('Oyuncu bu kadroda kullanılamaz');seen.add(id)}
 const halftime=command.halftime||'none';if(!['none','adaptive','attack','defense','balanced'].includes(halftime))throw Error('Geçersiz devre arası planı');
 const management=fdSharedManagementShape(command.management,world,clubId);
 return {management,halftime,formation:command.formation,mode:command.mode,tactic:command.tactic,instructions,lineup:line.slice(),benchGK:command.benchGK===true};
}
function fdSharedLeagueResolve(room,uid,revision,commands,seed,proposals={}){
 if(!room?.accepted||room.phase!=='career'||uid!==room.meta.owner||room.save?.revision!==revision)throw Error('Oda yetkisi veya sürümü geçersiz');
 const original=room.save.world,ids=room.save.clubs,users=[room.meta.owner,room.meta.guest];
 if(!original?.fdShared||Object.hasOwn(original,'manager')||original.week>53||original.worldVersion!==5||new Set(users.map(u=>ids[u])).size!==2)throw Error('Ortak lig dünyası geçersiz veya sezon geçişi gerekiyor');
 if(S!==null)throw Error('Çözümleyici özel kariyer oturumunda çalıştırılamaz');
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Geçersiz simülasyon tohumu');
 const plans=new Map(users.map(u=>[ids[u],fdSharedSafePlan(original,ids[u],revision,commands?.[u])]));
 for(const id of plans.keys())if(!original.clubs.some(c=>c.id===id))throw Error('Kulüp bulunamadı');
 const copy=JSON.parse(JSON.stringify(original)),oldRandom=Math.random,oldSide=fdMatchSide;
 let rng=seed>>>0;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
 try{
  S=copy;S.manager={club:0,age:30,retired:false,reputation:45,salary:0,cash:0,savings:0,assets:[]};S.mode='best';S.formation='4-3-3';S.tactic='balanced';S.subAuto=true;invalidateRoster();configureWorld(false,S.leagueConfig);
  if(S.week===53){
   fdSharedSeasonEnd(ids);
   delete S.manager;delete S.manualXI;delete S.fdInstructions;delete S.lineup;
   return {world:JSON.parse(JSON.stringify(S)),ready:Object.fromEntries(users.map(u=>[u,revision])),matches:0,reports:[]};
  }
  for(const p of S.players){p.fitness=clamp(p.fitness+rnd(8,15),0,100);p.injury=Math.max(0,p.injury-1);updateValue(p)}
  fdSharedResolveTransfers(ids,revision,commands,proposals);
  fdSharedAITurn(ids);
  fdSharedClubWeek(plans);
  for(const [id,plan] of plans)plan.lineup=plan.lineup.map(pid=>playerById(pid)?.club===id?pid:null);
  fdMatchSide=function(c,home){const plan=plans.get(c.id);if(!plan)return oldSide(c,home);let snapshot={manager:S.manager,formation:S.formation,mode:S.mode,tactic:S.tactic,fdInstructions:S.fdInstructions,manualXI:S.manualXI,benchGK:S.benchGK};try{
   S.manager={...snapshot.manager,club:c.id};S.formation=plan.formation;S.mode=plan.mode;S.tactic=plan.tactic;S.fdInstructions=plan.instructions;S.manualXI={club:c.id,formation:plan.formation,slots:plan.lineup};S.benchGK=plan.benchGK;
   return oldSide(c,home);
  }finally{Object.assign(S,snapshot)}};
  const reports=[],played=new Set();
  for(const [country,tier] of leagueDefs){const f=fixtures(tier,country),idx=matchIndex(S.week,f.length);if(idx<0)continue;for(const [a,b] of f[idx]||[]){if(played.has(a)||played.has(b))throw Error('Aynı kulüp iki kez fikstürde');played.add(a);played.add(b);const m=fdSharedPlayMatch(club(a),club(b),plans);fdApplyMatch(m,club(a),club(b));fdSharedClubReaction(m,plans);if(plans.has(a)||plans.has(b))reports.push({a,b,competition:'Lig',year:S.year,week:S.week,g1:m.sides[0].goals,g2:m.sides[1].goals,sides:m.sides.map(s=>({id:s.id,...fdSharedSideReport(s)})),events:m.events});}}
  fdSharedCupTick(plans,reports);
  fdSharedFinances();
  S.fdSharedReports=(reports.concat(S.fdSharedReports||[])).slice(0,48);S.week++;delete S.manager;delete S.manualXI;delete S.fdInstructions;delete S.lineup;
  const next=JSON.parse(JSON.stringify(S));return {world:next,ready:Object.fromEntries(users.map(u=>[u,revision])),matches:played.size/2,reports};
 }finally{fdMatchSide=oldSide;Math.random=oldRandom;S=null;invalidateRoster();configureWorld(false)}
}

function fdOnlineCatalog(){return realClubs.map((c,i)=>({id:i+1,name:c.name,country:c.country,tier:c.tier,league:c.league}))}
function fdOnlineWorld(a,b,legacySingle=false){
 if(S!==null)throw Error('Önce tek kişilik kariyerden çık.');
 const x=realClubs[a-1],y=realClubs[b-1];if(!x||!y||a===b||legacySingle&&(x.country!==y.country||x.tier!==y.tier))throw Error('İki farklı kulüp seçilmeli.');
 const countries=new Set([x.country,y.country]),leagues=activeWorld.filter(l=>countries.has(l.country)&&(!legacySingle||l.tier===x.tier)),included=new Set(leagues.map(l=>l.code));if(!leagues.length)throw Error('Lig bulunamadı.');if(leagues.reduce((n,l)=>n+l.clubs.length,0)>100)throw Error('Bu ülke birleşimi beta dünya sınırını aşıyor.');
 const before=window.fdCreatingReal;try{
 configureWorld(true);window.fdCreatingReal=true;
 S={fdShared:true,worldVersion:5,version:1,year:2026,week:1,nextId:1,clubs:[],players:[],news:[],history:[],last:[],transferHistory:[],leagueConfig:leagues.map(l=>[l.country,l.tier,l.name]),fdSharedCountries:[...countries],dataRelease:sourceWorld.asOf,mode:'best',formation:'4-3-3',tactic:'balanced',subAuto:true,manager:{club:0}};
 invalidateRoster();
 for(let i=0;i<realClubs.length;i++)if(included.has(realClubs[i].league))S.clubs.push(buildClub(defs[i],i));
 for(const c of S.clubs)seedRoster(c);
 delete S.manager;return JSON.parse(JSON.stringify(S));
 }finally{S=null;invalidateRoster();window.fdCreatingReal=before;configureWorld(false)}
}

function fdSharedFinances(){
 // Base club ledger only; do not invoke the solo-only cup/national/board wrappers.
 previousFinances();
 fdSharedClubExpenses();
 for(const x of fdContracts().loans){const p=playerById(x.player),parent=club(x.parent);if(p&&parent&&p.club===x.buyer)record(parent,'Kiralık oyuncu maaş payı',-Math.max(0,x.wage-p.wage)*12/52)}
 for(const c of S.clubs){
  if(c.cash<0){let borrowed=-c.cash;c.debt+=borrowed;record(c,'Acil borçlanma',borrowed)}
  c.budget=Math.max(0,Math.min(c.budget,c.cash*.85));
 }
 S.fdSharedEconomyWeeks=(S.fdSharedEconomyWeeks||0)+1;
}
function fdSharedSeasonEnd(ids){
 const oldYear=S.year,leagues=S.leagueConfig.map(([country,tier,name])=>({country,tier,name,rows:rankings(tier,country)})).filter(l=>l.rows.length);
 if(!leagues.length)throw Error('Lig tablosu bulunamadı.');
 const summary={year:oldYear,champion:leagues[0].rows[0].name,championId:leagues[0].rows[0].id,economyWeeks:S.fdSharedEconomyWeeks||0,leagues:leagues.map(l=>({country:l.country,tier:l.tier,name:l.name,champion:l.rows[0].name,championId:l.rows[0].id})),clubs:leagues.flatMap(l=>l.rows.map((c,i)=>({id:c.id,name:c.name,country:l.country,tier:l.tier,league:l.name,rank:i+1,points:c.stats.pts,played:c.stats.p,cash:c.cash,debt:c.debt,ledger:{...c.ledger}})))};
 const oldTiers=new Map(S.clubs.map(c=>[c.id,c.tier]));
 summary.cups=(S.fdSharedCups?.competitions||[]).filter(c=>c.winner).map(c=>({id:c.id,name:c.name,winner:c.winner,champion:club(c.winner)?.name,prize:c.prize||0,matches:c.matches.length}));
 for(const c of S.clubs)c.fdLastRank=summary.clubs.find(x=>x.id===c.id)?.rank||0;
 for(const p of S.players){if(p.fdSharedCupStats){let totals=p.fdSharedCupCareer||(p.fdSharedCupCareer={});for(const [key,val] of Object.entries(p.fdSharedCupStats))totals[key]=(totals[key]||0)+val;}p.fdSharedCupStats={}}
 const prior=new Map(S.players.map(p=>[p.id,{assists:p.fdAssists||0,minutes:p.fdMinutes||0,yellow:p.fdYellow||0,red:p.fdRed||0}]));
 fdAwardSeason();
 // The base season engine handles age, retirement, contracts, prizes and newgens.
 // Adjacent playable tiers in the selected countries use the existing promotion engine.
 const deals=fdContracts(),pre=deals.pre.slice(),protectedPlayers=[];
 for(const x of deals.loans){let p=playerById(x.player),parent=club(x.parent);if(p&&parent&&p.club===x.buyer){fdRosterMove(p,parent.id);p.wage=x.wage;p.contract=x.contract;if(x.term)p.fdTerm=x.term;else delete p.fdTerm;p.locked=false;log(p.name+' kiralıktan döndü.')}}deals.loans=[];
 for(const x of pre){let p=playerById(x.player);if(p&&p.club===x.seller&&p.contract===1){protectedPlayers.push([p.id,p.morale]);p.morale=0}}
 fdPreviousEnd();
 fdSharedClubRenewSeason();
 summary.movements=S.clubs.filter(c=>c.tier!==oldTiers.get(c.id)).map(c=>({id:c.id,name:c.name,country:c.country,from:oldTiers.get(c.id),to:c.tier}));
 deals.pre=[];
 for(const [id,morale] of protectedPlayers){let p=playerById(id);if(p)p.morale=morale}
 for(const x of pre){let p=playerById(x.player),c=club(x.buyer),ok=!!(p&&c&&!p.club&&roster(c.id).length<35&&fdSharedAffordable(c,0,x.terms.wage));if(ok)move(p,c,0,x.terms.wage,x.terms.years);
 S.fdSharedTransferResults=[{year:S.year,week:1,kind:'pre',club:x.buyer,seller:x.seller,player:x.player,name:p?.name||'Emekli oyuncu',fee:0,wage:x.terms.wage,years:x.terms.years,ok,reason:ok?'Ön sözleşme ile katıldı':'Ön sözleşme gerçekleşmedi (emeklilik, kadro veya mali limit)'},...(S.fdSharedTransferResults||[])].slice(0,100)
 }
 for(let p of S.players){let old=prior.get(p.id);if(old){p.fdCareerAssists=(p.fdCareerAssists||0)+old.assists;p.fdCareerMinutes=(p.fdCareerMinutes||0)+old.minutes;p.fdCareerYellow=(p.fdCareerYellow||0)+old.yellow;p.fdCareerRed=(p.fdCareerRed||0)+old.red}
 for(const k of ['fdAssists','fdMinutes','fdYellow','fdRed','fdCompleted','fdPasses','fdShots','fdOnTarget','fdTackles','fdSaves'])p[k]=0}
 S.fdSharedSeasons=[summary,...(S.fdSharedSeasons||[])].slice(0,40);
 S.fdSharedEconomyWeeks=0;
 fdSharedCupInit();
 if(S.year!==oldYear+1||S.week!==1||Object.values(ids).some(id=>!club(id)))throw Error('Sezon geçişi başarısız.');
}

// Domestic knockout + cross-country invitational cup; deliberately not official
// federation/UEFA formats. Uses the same simulation, never alters league standings.
const fdSharedDomesticWeeks=[6,12,18,24,30,36,42,48],fdSharedInternationalWeeks=[9,17,25,33,41,47];
const fdSharedCupCounters=['apps','starts','goals','fdAssists','fdMinutes','fdCompleted','fdPasses','fdShots','fdOnTarget','fdTackles','fdSaves'];
function fdSharedCupInit(){
 // Large old test worlds are intentionally not expanded into a cup competition.
 // All real shared rooms have <=100 clubs.
 if(S.clubs.length>100)return S.fdSharedCups={year:S.year,competitions:[],deferred:true};
 const countries=new Map(),competitions=[];
 for(const c of S.clubs){if(!countries.has(c.country))countries.set(c.country,[]);countries.get(c.country).push(c)}
 const make=(id,name,kind,teams)=>({id,name,kind,entrants:teams.map(c=>c.id),teams:fdShuffle(teams.map(c=>c.id)),matches:[],round:0,winner:0,prize:0,deferred:S.week>(kind==='domestic'?6:9)});
 for(const [country,clubs] of countries)if(clubs.length>1)competitions.push(make('dom-'+country,country+' Ulusal Kupası','domestic',clubs));
 if(countries.size>1){const teams=[];for(const clubs of countries.values()){const top=Math.min(...clubs.map(c=>c.tier));teams.push(...clubs.filter(c=>c.tier===top).sort((a,b)=>(a.fdLastRank||999)-(b.fdLastRank||999)||b.rep-a.rep||a.id-b.id).slice(0,4))}
 if(teams.length>1)competitions.push(make('international','Uluslararası Kulüpler Kupası','international',teams))}
 return S.fdSharedCups={year:S.year,competitions};
}
function fdSharedCupTick(plans,reports){
 if(S.clubs.length>100)return;
 const cups=S.fdSharedCups?.year===S.year?S.fdSharedCups:fdSharedCupInit();
 for(const comp of cups.competitions){
  if(comp.deferred||comp.winner||!(comp.kind==='domestic'?fdSharedDomesticWeeks:fdSharedInternationalWeeks).includes(S.week))continue;
  if(comp.teams.length<2)throw Error('Kupa katılımcı sayısı geçersiz');
  comp.round++;let teams=comp.teams.slice(),next=[],target=2**Math.floor(Math.log2(teams.length)),byes=teams.length===target?0:2*target-teams.length;
  next.push(...teams.splice(0,byes));
  for(let i=0;i<teams.length;i+=2){
   let a=club(teams[i]),b=club(teams[i+1]);if(!a||!b||a.id===b.id)throw Error('Geçersiz kupa fikstürü');
   let ast={...a.stats},bst={...b.stats},pool=roster(a.id).concat(roster(b.id)),prior=new Map(pool.map(p=>[p.id,fdSharedCupCounters.map(k=>p[k]||0)]));
   // Partial rest between league and midweek cup matches; injuries/bans persist.
   for(const p of pool)p.fitness=clamp(p.fitness+8,0,100);
   let m=fdSharedPlayMatch(a,b,plans);fdApplyMatch(m,a,b);a.stats=ast;b.stats=bst;fdSharedClubReaction(m,plans);
   for(const p of pool){const before=prior.get(p.id),stats=p.fdSharedCupStats||(p.fdSharedCupStats={});for(let j=0;j<fdSharedCupCounters.length;j++){let k=fdSharedCupCounters[j],delta=(p[k]||0)-before[j];if(delta)stats[k]=(stats[k]||0)+delta;p[k]=before[j]}}
   let [x,y]=m.sides,tie=x.goals===y.goals,winner=tie?(Math.random()<.5?a.id:b.id):x.goals>y.goals?a.id:b.id;
   let report={a:a.id,b:b.id,year:S.year,week:S.week,competition:comp.name,round:comp.round,g1:x.goals,g2:y.goals,winner,penalty:tie};
   comp.matches.push(report);next.push(winner);
   if(plans.has(a.id)||plans.has(b.id))reports.push({...report,sides:m.sides.map(s=>({id:s.id,...fdSharedSideReport(s)})),events:m.events});
  }
  comp.teams=next;
  if(next.length===1){comp.winner=next[0];const c=club(comp.winner);comp.prize=Math.round(comp.kind==='international'?Math.max(500000,c.revenue*.05):Math.max(100000,c.revenue*.025));record(c,'Kupa ödülü',comp.prize);c.fdCupTitles=(c.fdCupTitles||0)+1;log(comp.name+' şampiyonu: '+c.name)}
 }
}

function fdSharedPlayMatch(a,b,plans){
 const m=fdCreateMatch(a,b);
 for(const s of m.sides){s.fdStartTactic=s.tactic;s.fdStartLine=s.line.slice()}
 fdRunMatch(m,45);
 for(const s of m.sides){
  const plan=plans.get(s.id),opponent=m.sides.find(x=>x.id!==s.id);if(!plan||!plan.halftime||plan.halftime==='none')continue;
  const before=s.tactic,next=plan.halftime==='adaptive'?(s.goals<opponent.goals?'attack':s.goals>opponent.goals?'defense':'balanced'):plan.halftime;
  if(next!==before){s.tactic=next;fdEvent(m,s,'tactic',null,'Devre arası: '+({attack:'Hücum',defense:'Savunma',balanced:'Dengeli'})[next]);}
 }
 return fdRunMatch(m,90);
}
function fdSharedSideReport(s){
 return {formation:s.formation,tactic:s.tactic,startTactic:s.fdStartTactic||s.tactic,line:s.line.slice(),startLine:s.fdStartLine||s.line.slice(),starting:Object.values(s.players).filter(p=>p.started).map(p=>p.id),goals:s.goals,shots:s.shots,onTarget:s.onTarget||0,xg:s.xg,possession:s.possession||0,passes:s.passes||0,completed:s.completed||0,tackles:s.tackles||0,saves:s.saves||0,subs:s.subs||0,players:Object.values(s.players).filter(p=>p.minutes).map(p=>({id:p.id,name:p.name,pos:p.pos,minutes:p.minutes,goals:p.goals,assists:p.assists,yellow:p.yellow,red:p.red,fitness:Math.round(p.fitness),started:p.started}))};
}
function fdOnlinePreview(world,clubId,command){
 if(S!==null)throw Error('Önce kişisel kariyerden çık.');
 const plan=fdSharedPlan(world,clubId,command.revision,command);
 try{S={...world,clubs:JSON.parse(JSON.stringify(world.clubs)),manager:{club:clubId},formation:plan.formation,mode:plan.mode,tactic:plan.tactic,manualXI:{club:clubId,formation:plan.formation,slots:plan.lineup},benchGK:plan.benchGK};invalidateRoster();const c=club(clubId);if(!c)throw Error('Kulüp bulunamadı');let line=choose(c,plan.mode,plan.formation,true);return {line,bench:chooseBench(c,line,plan.mode)}}
 finally{S=null;invalidateRoster()}
}

// The compressed world is not visible to database rules. A bad numeric XI ID
// must not deadlock an immutable ready command; discard only invalid picks.
function fdSharedSafePlan(world,id,revision,command){
 if(!command?.xi)return fdSharedPlan(world,id,revision,command);
 let safe={...command,xi:{}},slots=formationMap[command.formation]||[],seen=new Set(),players=new Map(world.players.map(p=>[p.id,p]));
 for(let i=0;i<slots.length;i++){let pid=command.xi[i],p=players.get(pid);if(Number.isSafeInteger(pid)&&p&&p.club===id&&!seen.has(pid)&&fit(slots[i],p)>0&&p.injury<=1&&!(p.fdBan>0)){seen.add(pid);safe.xi[i]=pid}}
 return fdSharedPlan(world,id,revision,safe);
}

const fdSharedManagementFields=['focus','intensity','individual','individualFocus','facility','staff'];
function fdSharedManagementShape(raw,world,id){
 if(raw==null)return null;
 if(typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!fdSharedManagementFields.includes(k)))throw Error('Geçersiz kulüp yönetim planı');
 if(!Object.hasOwn(fdTrainingFocus,raw.focus)||!['low','normal','high'].includes(raw.intensity))throw Error('Geçersiz antrenman');
 if(raw.facility!=null&&!facilityKeys.includes(raw.facility)||raw.staff!=null&&!Object.hasOwn(fdRoles,raw.staff))throw Error('Geçersiz yatırım veya personel');
 if(raw.individual!=null&&(!Number.isSafeInteger(raw.individual)||raw.individual<=0||!Object.hasOwn(fdTrainingFocus,raw.individualFocus)))throw Error('Geçersiz bireysel antrenman');
 // A transferred or stale numeric player ID never grants control over another club.
 const p=world.players.find(p=>p.id===raw.individual&&p.club===id);
 return {...raw,individual:p?.id||null};
}
function fdSharedStaffQuote(c,role){
 let current=c.fdStaff?.find(x=>x.role===role),rating=Math.min(96,Math.max(35,current?current.rating+5:Math.round(c.rep*.85)+5));
 let wage=Math.max(500,Math.round(c.revenue*(.0004+rating*.000012)/12/100)*100);
 return {rating,wage,cost:current?current.wage*3:0,available:!current||current.rating<96};
}
function fdSharedClubWeek(plans){
 if(S.clubs.length>100)return;
 for(const [id,plan] of plans){
  const c=club(id),raw=plan.management,t=fdTraining(c),staff=fdStaff(c);c.facilities=c.facilities||facilities(c);
  const actions=[];
  if(raw){
   t.focus=raw.focus;t.intensity=raw.intensity;
   if(raw.individual&&playerById(raw.individual)?.club===id){
    if(raw.individualFocus==='balanced')delete t.individual[raw.individual];else t.individual[raw.individual]=raw.individualFocus;
   }
   if(raw.facility){const ok=queueFacility(c,raw.facility);actions.push({kind:'facility',key:raw.facility,ok,text:ok?'Tesis projesi başladı':'Tesis yatırımı reddedildi: nakit, yasak, mevcut proje veya azami seviye'})}
   if(raw.staff){let q=fdSharedStaffQuote(c,raw.staff),old=staff.find(p=>p.role===raw.staff),newPayroll=staff.reduce((n,p)=>n+p.wage,0)-(old?.wage||0)+q.wage;
    let ok=q.available&&!c.ban&&c.cash-q.cost-q.wage*3>=c.revenue*.04&&(newPayroll*12+fdSharedWage(c))<=c.revenue*.75;
    if(ok){if(q.cost)record(c,'Personel tazminatı',-q.cost);const p=fdMakeStaff(c,raw.staff);Object.assign(p,{rating:q.rating,wage:q.wage});c.fdStaff=c.fdStaff.filter(x=>x.role!==raw.staff).concat(p)}
    actions.push({kind:'staff',key:raw.staff,ok,text:ok?'Yeni personel göreve başladı':'Personel değişimi reddedildi: mali sınır veya azami seviye'})
   }
  }
  const manager=S.manager;try{S.manager={...manager,club:id};fdTrainWeek()}finally{S.manager=manager}
  c.fdSharedManagement={year:S.year,week:S.week,actions};
 }
}
function fdSharedClubReaction(m,plans){
 if(S.clubs.length>100)return;
 for(const s of m.sides){const c=club(s.id),other=m.sides.find(x=>x.id!==s.id);if(!plans.has(c.id))continue;
  fdUpdateSupport(c,club(other.id),s.goals,other.goals);
  const medical=c.fdStaff?.find(x=>x.role==='doctor');
  for(const x of Object.values(s.players)){let p=playerById(x.id);if(x.injury&&p?.club===c.id){p.fdInjury={type:'Maç sakatlığı (simülasyon)',year:S.year,week:S.week,original:p.injury};if(p.injury>=2&&medical?.rating>=75&&Math.random()<.3)p.injury--}}
 }
}
function fdSharedClubExpenses(){
 if(S.clubs.length>100)return;
 for(const c of S.clubs){
  if(Array.isArray(c.fdStaff)){const cost=c.fdStaff.reduce((n,p)=>n+p.wage,0)*12/52;if(cost)record(c,'Teknik ekip maaşları',-cost)}
  if(c.facilityProject&&--c.facilityProject.weeks<=0){const k=c.facilityProject.key;c.facilities[k]=Math.min(20,c.facilities[k]+1);delete c.facilityProject;log(c.name+' tesis yatırımı tamamlandı.')}
  if(c.fdSharedManagement&&S.week%4===0&&c.stats.p>=6){const b=fdBoard(c),f=fdFans(c),rank=rankings(c.tier,c.country).findIndex(x=>x.id===c.id)+1;
   f.board=clamp(f.board+(rank<=b.target?2:rank>b.target+3?-3:0),0,100);if(f.board<25)b.warnings++;else if(f.board>=50)b.warnings=Math.max(0,b.warnings-1);
  }
 }
}
function fdSharedClubRenewSeason(){
 if(S.clubs.length>100)return;
 for(const c of S.clubs){if(Array.isArray(c.fdStaff)){for(const p of c.fdStaff){p.years--;p.age++}c.fdStaff=c.fdStaff.filter(p=>p.years>0);for(const role of Object.keys(fdRoles))if(!c.fdStaff.some(p=>p.role===role))c.fdStaff.push(fdMakeStaff(c,role));}
  if(c.fdTraining){for(const id of Object.keys(c.fdTraining.individual||{}))if(playerById(Number(id))?.club!==c.id)delete c.fdTraining.individual[id];}
 }
}
