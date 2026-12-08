'use strict';
// Isolated shared league beta, only runs while no solo career is active.
// Shared league rounds use the real minute engine. Cups, staff and national teams are not resolved here. Club economy and season rollover are shared.
function fdSharedPlan(world,clubId,revision,command){
 if(!command||command.revision!==revision||command.club!==clubId||command.ready!==true)throw Error('Güncel ve yetkili hazır komutu gerekli');
 if(!Object.hasOwn(formationMap,command.formation)||!Object.hasOwn(modes,command.mode)||!['balanced','attack','defense'].includes(command.tactic))throw Error('Geçersiz taktik');
 const instructions={};for(const k of ['press','tempo','width']){const v=command.instructions?.[k]||'normal';if(!['low','normal','high'].includes(v))throw Error('Geçersiz takım talimatı');instructions[k]=v}
 const slots=formationMap[command.formation],line=command.lineup??Array(slots.length).fill(null),byId=new Map(world.players.map(p=>[p.id,p])),seen=new Set();
 if(!Array.isArray(line)||line.length!==slots.length)throw Error('Geçersiz kadro uzunluğu');
 for(let i=0;i<line.length;i++){const id=line[i];if(id===null)continue;const p=byId.get(id);if(!Number.isSafeInteger(id)||seen.has(id)||!p||p.club!==clubId||!fit(slots[i],p)||p.injury>1||p.fdBan>0)throw Error('Oyuncu bu kadroda kullanılamaz');seen.add(id)}
 return {formation:command.formation,mode:command.mode,tactic:command.tactic,instructions,lineup:line.slice(),benchGK:command.benchGK===true};
}
function fdSharedLeagueResolve(room,uid,revision,commands,seed,proposals={}){
 if(!room?.accepted||room.phase!=='career'||uid!==room.meta.owner||room.save?.revision!==revision)throw Error('Oda yetkisi veya sürümü geçersiz');
 const original=room.save.world,ids=room.save.clubs,users=[room.meta.owner,room.meta.guest];
 if(!original?.fdShared||Object.hasOwn(original,'manager')||original.week>53||original.worldVersion!==5||new Set(users.map(u=>ids[u])).size!==2)throw Error('Ortak lig dünyası geçersiz veya sezon geçişi gerekiyor');
 if(S!==null)throw Error('Çözümleyici özel kariyer oturumunda çalıştırılamaz');
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Geçersiz simülasyon tohumu');
 const plans=new Map(users.map(u=>[ids[u],fdSharedPlan(original,ids[u],revision,commands?.[u])]));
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
  for(const [id,plan] of plans)plan.lineup=plan.lineup.map(pid=>playerById(pid)?.club===id?pid:null);
  fdMatchSide=function(c,home){const plan=plans.get(c.id);if(!plan)return oldSide(c,home);let snapshot={manager:S.manager,formation:S.formation,mode:S.mode,tactic:S.tactic,fdInstructions:S.fdInstructions,manualXI:S.manualXI,benchGK:S.benchGK};try{
   S.manager={...snapshot.manager,club:c.id};S.formation=plan.formation;S.mode=plan.mode;S.tactic=plan.tactic;S.fdInstructions=plan.instructions;S.manualXI={club:c.id,formation:plan.formation,slots:plan.lineup};S.benchGK=plan.benchGK;
   return oldSide(c,home);
  }finally{Object.assign(S,snapshot)}};
  const reports=[],played=new Set();
  for(const [country,tier] of leagueDefs){const f=fixtures(tier,country),idx=matchIndex(S.week,f.length);if(idx<0)continue;for(const [a,b] of f[idx]||[]){if(played.has(a)||played.has(b))throw Error('Aynı kulüp iki kez fikstürde');played.add(a);played.add(b);const m=fdRunMatch(fdCreateMatch(club(a),club(b)));fdApplyMatch(m,club(a),club(b));if(plans.has(a)||plans.has(b))reports.push({a,b,year:S.year,week:S.week,g1:m.sides[0].goals,g2:m.sides[1].goals,sides:m.sides.map(s=>({id:s.id,formation:s.formation,tactic:s.tactic,line:s.line.slice(),starting:Object.values(s.players).filter(p=>p.started).map(p=>p.id),goals:s.goals,shots:s.shots,xg:s.xg})),events:m.events});}}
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
 const prior=new Map(S.players.map(p=>[p.id,{assists:p.fdAssists||0,minutes:p.fdMinutes||0,yellow:p.fdYellow||0,red:p.fdRed||0}]));
 fdAwardSeason();
 // The base season engine handles age, retirement, contracts, prizes and newgens.
 // Adjacent playable tiers in the selected countries use the existing promotion engine.
 const deals=fdContracts(),pre=deals.pre.slice(),protectedPlayers=[];
 for(const x of deals.loans){let p=playerById(x.player),parent=club(x.parent);if(p&&parent&&p.club===x.buyer){fdRosterMove(p,parent.id);p.wage=x.wage;p.contract=x.contract;if(x.term)p.fdTerm=x.term;else delete p.fdTerm;p.locked=false;log(p.name+' kiralıktan döndü.')}}deals.loans=[];
 for(const x of pre){let p=playerById(x.player);if(p&&p.club===x.seller&&p.contract===1){protectedPlayers.push([p.id,p.morale]);p.morale=0}}
 fdPreviousEnd();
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
 if(S.year!==oldYear+1||S.week!==1||Object.values(ids).some(id=>!club(id)))throw Error('Sezon geçişi başarısız.');
}
