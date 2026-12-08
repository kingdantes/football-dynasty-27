const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{fdRoomCreate,fdRoomAccept,fdRoomInitialSave,fdRoomAdvance}=require('../prototypes/shared-room.cjs');
const nodes=new Map();function get(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return null},insertAdjacentHTML(){}});return nodes.get(id)}
const ctx=vm.createContext({console,document:{getElementById:get,querySelectorAll(){return [{value:'Türkçe'}]}},alert:m=>{throw Error(m)},URL,Blob,Intl,CompressionStream,DecompressionStream,setInterval,clearInterval});ctx.window=ctx;
const html=fs.readFileSync('public/index.html','utf8');new vm.Script(html.match(/<script>([\s\S]*?)<\/script>/)[1]).runInContext(ctx);
for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js','public/match-engine.js','public/club-life.js','public/national.js','public/world-depth.js','public/football-depth.js','public/shared-league.js'])new vm.Script(fs.readFileSync(p,'utf8'),{filename:p}).runInContext(ctx);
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
const subset=run('fdOnlineWorld(sharedPair[0],sharedPair[1])');assert(subset.clubs.length>=8&&subset.clubs.length<=24);assert(subset.players.length>=100);assert.equal(subset.leagueConfig.length,1);assert(!Object.hasOwn(subset,'manager'));assert.equal(run('S===null'),true);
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
