const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{fdRoomCreate,fdRoomAccept,fdRoomInitialSave,fdRoomAdvance}=require('../prototypes/shared-room.cjs');
const nodes=new Map();function get(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return null},insertAdjacentHTML(){}});return nodes.get(id)}
const ctx=vm.createContext({console,document:{getElementById:get,querySelectorAll(){return [{value:'Türkçe'}]}},alert:m=>{throw Error(m)},URL,Blob,Intl,CompressionStream,DecompressionStream,setInterval,clearInterval});ctx.window=ctx;
const html=fs.readFileSync('public/index.html','utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]).runInContext(ctx);
for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js','public/match-engine.js','public/club-life.js','public/national.js','public/world-depth.js','public/football-depth.js','public/foundation.js','public/shared-league.js','public/online-transfers.js'])new vm.Script(fs.readFileSync(p,'utf8'),{filename:p}).runInContext(ctx);
for(const [k,v] of Object.entries({managerName:'Test fixture',managerBirth:'1996-02-10',managerNation:'Türkiye',managerBirthplace:'İstanbul',managerGender:'Erkek',managerLicense:'UEFA Pro',careerType:'club',clubChoice:'1'}))get(k).value=v;
const run=code=>vm.runInContext(code,ctx,{timeout:180000});
run('configureWorld(true);newGame();let sharedPair,sharedWeek;for(let w=3;w<=48&&!sharedPair;w++){for(let [country,tier] of leagueDefs){let f=fixtures(tier,country),idx=matchIndex(w,f.length);if(f[idx]?.length){sharedPair=f[idx][0];sharedWeek=w;break}}}');
let pair=JSON.parse(run('JSON.stringify(sharedPair)'));let week=run('sharedWeek');
const initial=JSON.parse(run('JSON.stringify(S)'));delete initial.manager;initial.fdShared=true;initial.week=week;
let room=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Test room',1),'guest'),'host',initial,{host:pair[0],guest:pair[1]});
ctx.room=room;
const commands={host:{revision:1,club:pair[0],ready:true,formation:'4-4-2',mode:'best',tactic:'attack',instructions:{press:'high'}},guest:{revision:1,club:pair[1],ready:true,formation:'3-5-2',mode:'rotation',tactic:'defense',instructions:{tempo:'low'}}};
ctx.commands=commands;
assert.throws(()=>run('fdSharedLeagueResolve(room,"host",1,commands,42)'),/özel kariyer/);
run('gameCloud.clear()');
assert.throws(()=>run('fdSharedLeagueResolve(room,"guest",1,commands,42)'),/yetkisi/);
assert.throws(()=>run('fdSharedLeagueResolve(room,"host",2,commands,42)'),/sürümü/);
assert.throws(()=>run('fdSharedLeagueResolve(room,"host",1,{host:commands.host},42)'),/hazır komutu/);
assert.throws(()=>run('fdSharedLeagueResolve(room,"host",1,{...commands,guest:{...commands.guest,club:commands.host.club}},42)'),/yetkili/);
const gk=initial.players.find(p=>p.club===pair[0]&&p.pos==='GK');assert(gk);
ctx.badLine=[gk.id,...Array(10).fill(null)];
assert.throws(()=>run('fdSharedLeagueResolve(room,"host",1,{...commands,guest:{...commands.guest,lineup:badLine}},42)'),/kadroda/);
ctx.commands.host.lineup=[gk.id,...Array(10).fill(null)];
const subset=run('fdOnlineWorld(sharedPair[0],sharedPair[1],true)');assert(subset.clubs.length>=8&&subset.clubs.length<=24);assert(subset.players.length>=100);assert.equal(subset.leagueConfig.length,1);assert(!Object.hasOwn(subset,'manager'));assert.equal(run('S===null'),true);
let result=run('fdSharedLeagueResolve(room,"host",1,commands,42)');
assert.equal(result.world.week,week+1);assert(!Object.hasOwn(result.world,'manager'));assert(result.matches>0);assert.equal(initial.week,week);assert(initial.clubs.every(c=>c.stats.p===0));assert.equal(result.world.clubs.reduce((n,c)=>n+c.stats.p,0),result.matches*2);
let match=result.reports.find(r=>r.a===pair[0]&&r.b===pair[1]);assert(match);assert.equal(match.sides[0].formation,'4-4-2');assert.equal(match.sides[1].formation,'3-5-2');assert.equal(match.sides[0].tactic,'attack');assert.equal(match.sides[1].tactic,'defense');assert(match.sides[0].starting.includes(gk.id));assert.equal(match.sides[0].goals,match.g1);assert.equal(match.sides[1].goals,match.g2);
let next=fdRoomAdvance(room,'host',1,result.world,result.ready);assert.equal(next.save.revision,2);assert.equal(next.save.world.week,week+1);assert.throws(()=>fdRoomAdvance(next,'host',1,result.world,result.ready));assert.equal(run('S===null'),true);
let repeated=run('fdSharedLeagueResolve(room,"host",1,commands,42)');assert.deepEqual(JSON.parse(JSON.stringify(repeated.reports)),JSON.parse(JSON.stringify(result.reports)));console.log('Shared league engine: actual '+result.matches+' matches, two distinct manager formations and tactics in one match, manual keeper, readiness and ownership validation, immutable input, seeded replay, single revision advance passed');

ctx.room=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Subset',1),'guest'),'host',{...subset,week}, {host:pair[0],guest:pair[1]});ctx.commands.host.lineup=undefined;const subsetResult=run('fdSharedLeagueResolve(room,"host",1,commands,42)');assert(subsetResult.matches>0&&subsetResult.matches<=12);assert.equal(subsetResult.world.week,week+1);assert.equal(subsetResult.world.clubs.length,subset.clubs.length);console.log('One-league beta world generated and resolved without touching solo saves');

let multi=fdOnlineMakeTestRoom();
function fdOnlineMakeTestRoom(){return fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Multi-season',1),'guest'),'host',JSON.parse(JSON.stringify(subset)),{host:pair[0],guest:pair[1]})}
ctx.multi=multi;let years=[],played=0;
for(let i=0;i<106;i++){
 ctx.commands.host.revision=multi.save.revision;ctx.commands.guest.revision=multi.save.revision;
 let result=run('fdSharedLeagueResolve(multi,"host",multi.save.revision,commands,42+multi.save.revision)');
 let w=result.world,old=multi.save.world;
 if(old.week===53){assert.equal(w.year,old.year+1);assert.equal(w.week,1);assert(w.clubs.every(c=>c.stats.p===0));assert(w.players.every(p=>p.apps===0&&p.fdAssists===0));assert(w.clubs.every(c=>w.players.filter(p=>p.club===c.id&&p.pos==='GK').length>=2));assert(w.fdSharedSeasons[0].clubs.every(c=>c.played===2*(w.clubs.length-1)));assert.equal(w.fdSharedSeasons[0].economyWeeks,52);years.push(w.year)}
 else{assert.equal(w.week,old.week+1);assert(w.clubs.every(c=>Number.isFinite(c.cash)&&c.cash>=0&&Number.isFinite(c.debt)&&c.budget>=0));assert.equal(w.fdSharedEconomyWeeks,(old.fdSharedEconomyWeeks||0)+1);played+=result.matches}
 assert(!Object.hasOwn(w,'manager'));assert.equal(run('S===null'),true);
 multi={...multi,save:{...multi.save,revision:multi.save.revision+1,world:w,year:w.year,week:w.week}};ctx.multi=multi;
}
assert.deepEqual(years,[2027,2028]);assert.equal(multi.save.world.fdSharedSeasons.length,2);assert.equal(multi.save.revision,107);console.log('Online two complete seasons: '+played+' league matches, 106 ready-gated revisions, accounts isolated, finances, prize and youth rollover passed');

ctx.transferFixture=JSON.parse(JSON.stringify(subset));
run('let tf=transferFixture;let ta=tf.clubs.find(c=>c.id===sharedPair[0]),tb=tf.clubs.find(c=>c.id===sharedPair[1]),tc=tf.clubs.find(c=>c.id!==ta.id&&c.id!==tb.id);for(let c of tf.clubs){c.cash=1e9;c.budget=1e9;c.revenue=1e10;c.ban=0;c.rep=99}let tp=tf.players.find(p=>p.club===tc.id&&p.pos!=="GK"),hp=tf.players.find(p=>p.club===tb.id&&p.pos!=="GK");for(let p of [tp,hp]){p.loyalty=0;p.ambition=45;p.wage=1000;p.ability=60;p.value=100000;p.contract=2}tf.week=1');
let tf=ctx.transferFixture;let tp=JSON.parse(run('JSON.stringify(tp)')),hp=JSON.parse(run('JSON.stringify(hp)'));
const offer=(club,p,fee)=>({revision:1,club,player:p.id,seller:p.club,fee,wage:10000,years:3});
ctx.testRoom=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Transfers',1),'guest'),'host',tf,{host:pair[0],guest:pair[1]});ctx.commands.host.revision=1;ctx.commands.guest.revision=1;ctx.commands.host.lineup=undefined;ctx.commands.guest.approve=false;
ctx.bids={host:offer(pair[0],tp,20000000),guest:offer(pair[1],tp,30000000)};
let tr=run('fdSharedLeagueResolve(testRoom,"host",1,commands,42,bids)').world;
assert.equal(tr.players.find(p=>p.id===tp.id).club,pair[1]);assert.equal(tr.fdSharedTransferResults.filter(x=>x.ok).length,1);assert.equal(tr.clubs.find(c=>c.id===tp.club).ledger['Oyuncu satışları']>=30000000,true);assert.equal(tr.clubs.find(c=>c.id===pair[1]).ledger['Bonservis ödemeleri'],-30000000);
ctx.bids={host:offer(pair[0],hp,200000)};
tr=run('fdSharedLeagueResolve(testRoom,"host",1,commands,42,bids)').world;assert(!tr.fdSharedTransferResults[0].ok);assert.equal(tr.players.find(p=>p.id===hp.id).club,pair[1]);
ctx.commands.guest.approve=true;tr=run('fdSharedLeagueResolve(testRoom,"host",1,commands,42,bids)').world;assert(tr.fdSharedTransferResults[0].ok);assert.equal(tr.players.find(p=>p.id===hp.id).club,pair[0]);assert.equal(tr.players.find(p=>p.id===hp.id).contract,3);
ctx.bids.host.fee=1000000000;ctx.testRoom.save.world.clubs.find(c=>c.id===pair[0]).budget=0;tr=run('fdSharedLeagueResolve(testRoom,"host",1,commands,42,bids)').world;assert(!tr.fdSharedTransferResults[0].ok);
assert.equal(tf.players.find(p=>p.id===hp.id).club,pair[1]);assert.equal(run('S===null'),true);
console.log('Shared transfers: rival consent, competing bids, budget rejection, ledger accounting and input isolation passed');

let contractWorld=JSON.parse(JSON.stringify(tf));contractWorld.clubs.find(c=>c.id===pair[0]).budget=1e9;let target=contractWorld.players.find(p=>p.id===hp.id);target.wage=10000;target.contract=3;target.age=24;
ctx.contractRoom=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Contracts',1),'guest'),'host',contractWorld,{host:pair[0],guest:pair[1]});ctx.commands.guest.approve=true;ctx.commands.guest.approveKind='loan';
ctx.bids={host:{...offer(pair[0],target,100000),kind:'loan',wage:6000,years:1}};
let loan=run('fdSharedLeagueResolve(contractRoom,"host",1,commands,51,bids)').world;
assert(loan.fdSharedTransferResults[0].ok,loan.fdSharedTransferResults[0].reason);assert.equal(loan.players.find(p=>p.id===hp.id).club,pair[0]);assert.equal(loan.fdDeals.loans.length,1);assert(Math.abs(loan.clubs.find(c=>c.id===pair[1]).ledger['Kiralık oyuncu maaş payı']+4000*12/52)<.01);
ctx.contractRoom.save.world=loan;ctx.contractRoom.save.world.week=53;ctx.contractRoom.save.week=53;
let returned=run('fdSharedLeagueResolve(contractRoom,"host",1,commands,52,{})').world;let rp=returned.players.find(p=>p.id===hp.id);assert.equal(rp.club,pair[1]);assert.equal(rp.wage,10000);assert.equal(rp.contract,2);assert.equal(returned.fdDeals.loans.length,0);
contractWorld.week=30;target.contract=1;target.wage=1000;ctx.contractRoom.save.world=contractWorld;ctx.contractRoom.save.week=30;ctx.commands.guest.approveKind='pre';ctx.bids={host:{...offer(pair[0],target,0),kind:'pre'}};
let signed=run('fdSharedLeagueResolve(contractRoom,"host",1,commands,53,bids)').world;assert(signed.fdSharedTransferResults[0].ok,signed.fdSharedTransferResults[0].reason);assert.equal(signed.fdDeals.pre.length,1);assert.equal(signed.players.find(p=>p.id===hp.id).club,pair[1]);
ctx.contractRoom.save.world=signed;ctx.contractRoom.save.world.week=53;ctx.contractRoom.save.week=53;
let joined=run('fdSharedLeagueResolve(contractRoom,"host",1,commands,54,{})').world;assert.equal(joined.players.find(p=>p.id===hp.id).club,pair[0]);assert.equal(joined.fdDeals.pre.length,0);
ctx.contractRoom.save.world=joined;ctx.contractRoom.save.week=1;ctx.commands.guest.approve=false;ctx.bids={host:{revision:1,kind:'renew',club:pair[0],seller:pair[0],player:hp.id,fee:0,wage:20000,years:5}};
let renewed=run('fdSharedLeagueResolve(contractRoom,"host",1,commands,55,bids)').world;assert(renewed.fdSharedTransferResults[0].ok,renewed.fdSharedTransferResults[0].reason);assert.equal(renewed.players.find(p=>p.id===hp.id).contract,5);
assert.equal(run('S===null'),true);console.log('Online loans, wage sharing, season return, reserved precontract, arrival and renewal passed');

ctx.aiFixture=JSON.parse(JSON.stringify(tf));run('let ai=aiFixture;let aiHumans=new Set(sharedPair),aiBuyer=ai.clubs.find(c=>!aiHumans.has(c.id)),aiSeller=ai.clubs.find(c=>!aiHumans.has(c.id)&&c.id!==aiBuyer.id);for(let c of ai.clubs)c.ban=c.id===aiBuyer.id?0:1;aiBuyer.rep=99;aiBuyer.quality=40;for(let p of ai.players.filter(p=>p.club===aiBuyer.id).slice(24))p.club=0;aiSeller.rep=40;let aiPos=POS[0],aiTarget=ai.players.find(p=>p.club===aiSeller.id&&p.pos===aiPos);for(let p of ai.players){if(p.club===aiBuyer.id&&p.pos===aiPos)p.ability=35;if(p.club===aiSeller.id&&p.id!==aiTarget.id&&p.pos!==aiPos&&ai.players.filter(x=>x.club===aiSeller.id&&x.pos===aiPos).length<3)p.pos=aiPos;}for(let p of ai.players)if(p.id!==aiTarget.id&&!aiHumans.has(p.club))p.age=31;aiTarget.ability=95;aiTarget.potential=95;aiTarget.age=24;aiTarget.value=100000;aiTarget.wage=1000;aiTarget.loyalty=0;aiTarget.ambition=45;ai.week=1;ai.fdDeals={pre:[],loans:[],shortlist:[],reports:[],installments:[]};ai.manager={club:0,salary:0};');
run('S=aiFixture;configureWorld(false,S.leagueConfig);invalidateRoster();let aiHumanBefore=S.players.filter(p=>aiHumans.has(p.club)).map(p=>[p.id,p.club]);let previousRandom=Math.random;try{Math.random=()=>0;fdSharedAITurn({host:sharedPair[0],guest:sharedPair[1]})}finally{Math.random=previousRandom}');
assert(run('aiHumanBefore.every(([id,c])=>playerById(id).club===c)'));assert(run('playerById(aiTarget.id).club===aiBuyer.id'),'Isolated legal NPC target must transfer');run('S=null;invalidateRoster();configureWorld(false)');console.log('AI market: controlled valid NPC transaction and protected human club players passed');

let international=run('(()=>{let cat=fdOnlineCatalog(),counts=new Map();for(let c of cat)counts.set(c.country,(counts.get(c.country)||0)+1);let first=cat.find(c=>activeWorld.some(l=>l.country===c.country&&l.tier===c.tier+1)&&counts.get(c.country)<=76),second=cat.find(c=>c.country!==first.country&&counts.get(first.country)+counts.get(c.country)<=100);return {a:first.id,b:second.id,world:fdOnlineWorld(first.id,second.id)}})()');
let iw=international.world;assert(iw.leagueConfig.length>=3);assert.equal(new Set(iw.clubs.map(c=>c.country)).size,2);assert(iw.clubs.length<=100);
ctx.intRoom=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','International',1),'guest'),'host',iw,{host:international.a,guest:international.b});
ctx.intCommands={host:{...commands.host,club:international.a,lineup:undefined,approve:false},guest:{...commands.guest,club:international.b,lineup:undefined,approve:false}};
const beforeTiers=iw.clubs.map(c=>[c.id,c.country,c.tier]);let imatches=0;let ilens=Object.fromEntries(iw.leagueConfig.map(([c,t])=>[c+'|'+t,iw.clubs.filter(x=>x.country===c&&x.tier===t).length]));
for(let i=0;i<53;i++){const rr=ctx.intRoom;ctx.intCommands.host.revision=rr.save.revision;ctx.intCommands.guest.revision=rr.save.revision;let result=run('fdSharedLeagueResolve(intRoom,"host",intRoom.save.revision,intCommands,123+intRoom.save.revision)');imatches+=result.matches;ctx.intRoom={...rr,save:{...rr.save,revision:rr.save.revision+1,world:result.world}};assert(!Object.hasOwn(result.world,'manager'))}
let end=ctx.intRoom.save.world,archive=end.fdSharedSeasons[0];assert.equal(end.year,2027);assert.equal(archive.clubs.length,iw.clubs.length);assert.equal(archive.leagues.length,iw.leagueConfig.length);assert(archive.clubs.every(c=>c.played===2*(ilens[c.country+'|'+c.tier]-1)));assert(archive.movements.length>=2);assert.equal(end.clubs.length,iw.clubs.length);assert.equal(imatches,Object.values(ilens).reduce((s,n)=>s+n*(n-1),0));assert(end.clubs.every(c=>end.players.filter(p=>p.club===c.id&&p.pos==='GK').length>=2));assert(end.clubs.every(c=>beforeTiers.find(x=>x[0]===c.id)?.[1]===c.country));assert.equal(run('S===null'),true);
console.log('International world: '+iw.clubs.length+' clubs, '+iw.leagueConfig.length+' leagues, '+imatches+' matches, '+archive.movements.length+' promotions/relegations; complete season and independent league tables passed');

assert.equal(archive.cups.length,3);
for(const c of archive.cups){assert(c.winner&&c.prize>0);assert(c.matches>0);assert.equal(archive.clubs.find(x=>x.id===c.winner)?.id,c.winner)}
assert(end.fdSharedCups.year===2027);assert(end.fdSharedCups.competitions.every(c=>!c.winner&&!c.round&&!c.matches.length));assert(end.players.some(p=>p.fdSharedCupCareer?.apps>0));assert(end.players.every(p=>!p.fdSharedCupStats?.apps));
assert.equal(end.fdSharedCups.competitions.filter(c=>c.kind==='international').length,1);
console.log('Shared cups: 3 champions, preserved league match totals, player cup career totals, prizes and next season draw passed');
// Independent knockout run: fixture results must never change league scores or counts.
ctx.cupFixture=JSON.parse(JSON.stringify(iw));
run('S=cupFixture;S.manager={club:0,salary:0};configureWorld(false,S.leagueConfig);invalidateRoster();fdSharedCupInit();let cupBefore=JSON.stringify(S.clubs.map(c=>c.stats)),cupReports=[];let cupPlans=new Map();for(let w=1;w<=52;w++){S.week=w;for(let p of S.players){p.fitness=100;p.injury=0}fdSharedCupTick(cupPlans,cupReports)}');
assert(run('JSON.stringify(S.clubs.map(c=>c.stats))===cupBefore'));
assert(run('S.players.every(p=>p.apps===0&&p.goals===0)&&S.players.some(p=>p.fdSharedCupStats?.apps>0)'));
assert(run('S.fdSharedCups.competitions.every(c=>c.winner&&c.matches.length===c.entrants.length-1&&new Set(c.entrants).size===c.entrants.length&&c.matches.every(m=>m.a!==m.b&&(m.winner===m.a||m.winner===m.b)))'));
assert(run('S.clubs.reduce((sum,c)=>sum+(c.ledger["Kupa ödülü"]||0),0)===S.fdSharedCups.competitions.reduce((sum,c)=>sum+c.prize,0)'));
run('S=null;invalidateRoster();configureWorld(false)');console.log('Knockout invariant: n−1 matches, no league contamination, separate player counters and prize ledger passed');

ctx.xiWorld=JSON.parse(JSON.stringify(subset));let chosen=run('xiWorld.players.filter(p=>p.club===sharedPair[0]&&p.pos==="GK").sort((a,b)=>a.ability-b.ability)[0].id');
ctx.xiCommand={...commands.host,revision:1,lineup:undefined,xi:{0:chosen},halftime:'defense',tactic:'attack',benchGK:false};
ctx.xiWorld.week=week;
ctx.xiGuest={...commands.guest,revision:1,lineup:undefined,halftime:'attack',tactic:'defense'};
ctx.xiRoom=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Tactics',1),'guest'),'host',ctx.xiWorld,{host:pair[0],guest:pair[1]});
let previousWorld=JSON.stringify(ctx.xiWorld);let preview=run('fdOnlinePreview(xiWorld,sharedPair[0],xiCommand)');assert.equal(preview.line[0],chosen);assert.equal(new Set(preview.line.filter(Boolean)).size,preview.line.filter(Boolean).length);assert(preview.bench.every(id=>ctx.xiWorld.players.find(p=>p.id===id).pos!=='GK'));assert.equal(JSON.stringify(ctx.xiWorld),previousWorld);assert.equal(run('S===null'),true);
let detailed=run('fdSharedLeagueResolve(xiRoom,"host",1,{host:xiCommand,guest:xiGuest},42)');let report=detailed.reports.find(r=>r.competition==='Lig'&&r.sides.some(s=>s.id===pair[0]));assert(report);let hs=report.sides.find(s=>s.id===pair[0]);assert.equal(hs.startLine[0],chosen);assert.equal(hs.startTactic,'attack');assert.equal(hs.tactic,'defense');assert(report.events.some(x=>x.team===pair[0]&&x.kind==='tactic'&&x.minute===45));assert(hs.players.some(p=>p.id===chosen&&p.started&&p.minutes>0));assert(hs.completed<=hs.passes);assert(hs.subs<=5);
ctx.xiCommand.xi={0:initial.players.find(p=>p.club===pair[1]&&p.pos==='GK').id};assert.throws(()=>run('fdOnlinePreview(xiWorld,sharedPair[0],xiCommand)'),/kadroda/);let fallback=run('fdSharedLeagueResolve(xiRoom,"host",1,{host:xiCommand,guest:xiGuest},42)');assert(fallback.reports.find(r=>r.competition==='Lig'&&r.sides.some(s=>s.id===pair[0])).sides.find(s=>s.id===pair[0]).startLine[0]!==ctx.xiCommand.xi[0]);assert.equal(run('S===null'),true);
console.log('Shared tactical XI: non-default keeper, bench exclusion, immutable preview, 45-minute change, detailed report and foreign player fallback passed');

ctx.manageWorld=JSON.parse(JSON.stringify(subset));run('let mc=manageWorld.clubs.find(c=>c.id===sharedPair[0]);mc.cash=1e9;mc.budget=1e8;mc.revenue=1e8;mc.ban=0;mc.facilities.training=10;mc.fdStaff=[{id:"coach-test",name:"Test coach",role:"coach",rating:65,wage:1000,age:40,years:2}];let mp=manageWorld.players.find(p=>p.club===mc.id&&!p.injury);let foreign=manageWorld.players.find(p=>p.club===sharedPair[1]);');
let mpid=run('mp.id'),foreignid=run('foreign.id'),mcid=pair[0];
ctx.manageRoom=fdRoomInitialSave(fdRoomAccept(fdRoomCreate('host','guest','Management',1),'guest'),'host',ctx.manageWorld,{host:pair[0],guest:pair[1]});
ctx.manageCommands={host:{...commands.host,revision:1,lineup:undefined,management:{focus:'recovery',intensity:'low',individual:mpid,individualFocus:'passing',facility:'training',staff:'coach'}},guest:{...commands.guest,revision:1,lineup:undefined,management:{focus:'recovery',intensity:'low',individual:foreignid===mpid?mpid:mpid,individualFocus:'physical'}}};
let initialManage=JSON.stringify(ctx.manageWorld),res=run('fdSharedLeagueResolve(manageRoom,"host",1,manageCommands,42)'),managed=res.world.clubs.find(c=>c.id===mcid),guestManaged=res.world.clubs.find(c=>c.id===pair[1]);
assert.equal(managed.fdTraining.focus,'recovery');assert.equal(managed.fdTraining.individual[mpid],'passing');assert(!Object.hasOwn(guestManaged.fdTraining.individual,String(mpid)));assert(managed.fdTraining.last&&managed.fdTraining.last.fitness>=0);assert.equal(managed.facilityProject.key,'training');assert.equal(managed.facilityProject.weeks,16);assert(managed.ledger['Tesis yatırımı']<0);assert.equal(managed.ledger['Personel tazminatı'],-3000);assert.equal(managed.fdStaff.find(x=>x.role==='coach').rating,70);assert(managed.ledger['Teknik ekip maaşları']<0);assert(managed.fdSharedManagement.actions.every(x=>x.ok));assert.equal(JSON.stringify(ctx.manageWorld),initialManage);
let mg=res.world;for(let i=0;i<16;i++){ctx.manageRoom.save.world=mg;ctx.manageRoom.save.revision=i+2;for(const c of Object.values(ctx.manageCommands)){c.revision=i+2;delete c.management}mg=run('fdSharedLeagueResolve(manageRoom,"host",manageRoom.save.revision,manageCommands,123+manageRoom.save.revision)').world}
managed=mg.clubs.find(c=>c.id===mcid);assert.equal(managed.facilities.training,11);assert(!managed.facilityProject);assert.equal(managed.fdTraining.individual[mpid],'passing');assert(managed.fdTraining.last.week===17);assert(managed.fdFans&&managed.fdFans.results.length>0);
ctx.manageRoom.save.world=mg;ctx.manageRoom.save.world.week=53;ctx.manageRoom.save.revision=18;for(const c of Object.values(ctx.manageCommands))c.revision=18;let season=run('fdSharedLeagueResolve(manageRoom,"host",18,manageCommands,777)').world;assert.equal(season.year,2027);assert.equal(season.clubs.find(c=>c.id===mcid).facilities.training,11);assert.equal(new Set(season.clubs.find(c=>c.id===mcid).fdStaff.map(p=>p.role)).size,5);assert.equal(run('S===null'),true);
console.log('Shared management: training, own-player isolation, facility debit and 17-week completion, staff compensation/payroll, fan response and annual staff continuity passed');
