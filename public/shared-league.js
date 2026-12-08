'use strict';
// Isolated shared league beta, only runs while no solo career is active.
// Shared league rounds use the real minute engine. Transfers, economy, cups,
// staff, national teams and season rollover are deliberately not resolved here.
function fdSharedPlan(world,clubId,revision,command){
 if(!command||command.revision!==revision||command.club!==clubId||command.ready!==true)throw Error('Güncel ve yetkili hazır komutu gerekli');
 if(!Object.hasOwn(formationMap,command.formation)||!Object.hasOwn(modes,command.mode)||!['balanced','attack','defense'].includes(command.tactic))throw Error('Geçersiz taktik');
 const instructions={};for(const k of ['press','tempo','width']){const v=command.instructions?.[k]||'normal';if(!['low','normal','high'].includes(v))throw Error('Geçersiz takım talimatı');instructions[k]=v}
 const slots=formationMap[command.formation],line=command.lineup??Array(slots.length).fill(null),byId=new Map(world.players.map(p=>[p.id,p])),seen=new Set();
 if(!Array.isArray(line)||line.length!==slots.length)throw Error('Geçersiz kadro uzunluğu');
 for(let i=0;i<line.length;i++){const id=line[i];if(id===null)continue;const p=byId.get(id);if(!Number.isSafeInteger(id)||seen.has(id)||!p||p.club!==clubId||!fit(slots[i],p)||p.injury>1||p.fdBan>0)throw Error('Oyuncu bu kadroda kullanılamaz');seen.add(id)}
 return {formation:command.formation,mode:command.mode,tactic:command.tactic,instructions,lineup:line.slice(),benchGK:command.benchGK===true};
}
function fdSharedLeagueResolve(room,uid,revision,commands,seed){
 if(!room?.accepted||room.phase!=='career'||uid!==room.meta.owner||room.save?.revision!==revision)throw Error('Oda yetkisi veya sürümü geçersiz');
 const original=room.save.world,ids=room.save.clubs,users=[room.meta.owner,room.meta.guest];
 if(!original?.fdShared||Object.hasOwn(original,'manager')||original.week>=53||original.worldVersion!==5||new Set(users.map(u=>ids[u])).size!==2)throw Error('Ortak lig dünyası geçersiz veya sezon geçişi gerekiyor');
 if(S!==null)throw Error('Çözümleyici özel kariyer oturumunda çalıştırılamaz');
 if(!Number.isSafeInteger(seed)||seed<0||seed>0xffffffff)throw Error('Geçersiz simülasyon tohumu');
 const plans=new Map(users.map(u=>[ids[u],fdSharedPlan(original,ids[u],revision,commands?.[u])]));
 for(const id of plans.keys())if(!original.clubs.some(c=>c.id===id))throw Error('Kulüp bulunamadı');
 const copy=JSON.parse(JSON.stringify(original)),oldRandom=Math.random,oldSide=fdMatchSide;
 let rng=seed>>>0;Math.random=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
 try{
  S=copy;S.manager={club:0,retired:false,reputation:45,salary:0,assets:[]};S.mode='best';S.formation='4-3-3';S.tactic='balanced';S.subAuto=true;invalidateRoster();configureWorld(false,S.leagueConfig);
  for(const p of S.players){p.fitness=clamp(p.fitness+rnd(8,15),0,100);p.injury=Math.max(0,p.injury-1)}
  fdMatchSide=function(c,home){const plan=plans.get(c.id);if(!plan)return oldSide(c,home);let snapshot={manager:S.manager,formation:S.formation,mode:S.mode,tactic:S.tactic,fdInstructions:S.fdInstructions,manualXI:S.manualXI,benchGK:S.benchGK};try{
   S.manager={...snapshot.manager,club:c.id};S.formation=plan.formation;S.mode=plan.mode;S.tactic=plan.tactic;S.fdInstructions=plan.instructions;S.manualXI={club:c.id,formation:plan.formation,slots:plan.lineup};S.benchGK=plan.benchGK;
   return oldSide(c,home);
  }finally{Object.assign(S,snapshot)}};
  const reports=[],played=new Set();
  for(const [country,tier] of leagueDefs){const f=fixtures(tier,country),idx=matchIndex(S.week,f.length);if(idx<0)continue;for(const [a,b] of f[idx]||[]){if(played.has(a)||played.has(b))throw Error('Aynı kulüp iki kez fikstürde');played.add(a);played.add(b);const m=fdRunMatch(fdCreateMatch(club(a),club(b)));fdApplyMatch(m,club(a),club(b));if(plans.has(a)||plans.has(b))reports.push({a,b,week:S.week,g1:m.sides[0].goals,g2:m.sides[1].goals,sides:m.sides.map(s=>({id:s.id,formation:s.formation,tactic:s.tactic,line:s.line.slice(),starting:Object.values(s.players).filter(p=>p.started).map(p=>p.id),goals:s.goals,shots:s.shots,xg:s.xg})),events:m.events});}}
  S.fdSharedReports=(reports.concat(S.fdSharedReports||[])).slice(0,48);S.week++;delete S.manager;delete S.manualXI;delete S.fdInstructions;
  const next=JSON.parse(JSON.stringify(S));return {world:next,ready:Object.fromEntries(users.map(u=>[u,revision])),matches:played.size/2,reports};
 }finally{fdMatchSide=oldSide;Math.random=oldRandom;S=null;invalidateRoster();configureWorld(false)}
}

function fdOnlineCatalog(){return realClubs.map((c,i)=>({id:i+1,name:c.name,country:c.country,tier:c.tier,league:c.league}))}
function fdOnlineWorld(a,b){
 if(S!==null)throw Error('Önce tek kişilik kariyerden çık.');
 const x=realClubs[a-1],y=realClubs[b-1];if(!x||!y||a===b||x.country!==y.country||x.tier!==y.tier)throw Error('Aynı ligden iki farklı kulüp seçilmeli.');
 const league=activeWorld.find(l=>l.country===x.country&&l.tier===x.tier);if(!league)throw Error('Lig bulunamadı.');
 const before=window.fdCreatingReal;try{
 configureWorld(true);window.fdCreatingReal=true;
 S={fdShared:true,worldVersion:5,version:1,year:2026,week:1,nextId:1,clubs:[],players:[],news:[],history:[],last:[],transferHistory:[],leagueConfig:[[league.country,league.tier,league.name]],dataRelease:sourceWorld.asOf,mode:'best',formation:'4-3-3',tactic:'balanced',subAuto:true,manager:{club:0}};
 invalidateRoster();
 for(let i=0;i<realClubs.length;i++)if(realClubs[i].country===x.country&&realClubs[i].tier===x.tier)S.clubs.push(buildClub(defs[i],i));
 for(const c of S.clubs)seedRoster(c);
 delete S.manager;return JSON.parse(JSON.stringify(S));
 }finally{S=null;invalidateRoster();window.fdCreatingReal=before;configureWorld(false)}
}
