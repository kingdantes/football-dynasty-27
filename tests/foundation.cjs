const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console});const run=s=>vm.runInContext(s,ctx,{timeout:2000});
run('let S=null;let playerProfile=()=>{},offerDialog=()=>{},move=()=>{},advance=()=>{},fdMatchReport=()=>{},endSeason=()=>{},fdRolesPage=()=>null,fdEliteDashboard=()=>null,fdSquadMoodPanel=()=>null');
run(fs.readFileSync('public/foundation.js','utf8'));
const html=fs.readFileSync('public/index.html','utf8');run(html.slice(html.indexOf('function fdMarketNameKey('),html.indexOf('function fdMarketSortRows(')));
assert.equal(run('fdFoundationSystems.length'),41);
assert.equal(run('new Set(fdFoundationSystems.map(x=>x.id)).size'),41);
assert(run('fdFoundationSystems.every(x=>x.title&&x.scope.length>=3&&x.gate&&["partial","planned","gate"].includes(x.state))'));
assert(run('fdFoundationSystems.every(x=>Object.isFrozen(x)&&Object.isFrozen(x.scope))'));
for(const x of JSON.parse(run('JSON.stringify(fdFoundationSystems)')))if(x.page)assert(html.includes("['"+x.page+"',"),x.id+' has valid route');
run("const fixture=[{id:1,name:'İlkay Gündoğan',pos:'CM',age:20,fitness:95,morale:90,contract:1,wage:1000,ability:80},{id:2,name:'João Félix',pos:'ST',age:25,fitness:65,morale:70,injury:1,contract:2,wage:2000,ability:85}];const c={id:1,name:'Galatasaray',cash:100000,budget:50000,debt:20000,revenue:1000000,stats:{p:3,w:2,pts:7}};const m={club:1,salary:3000,cash:100,savings:200,assets:[{value:300}]};");
assert.deepEqual(JSON.parse(run('JSON.stringify(fdFoundationSummary(fixture,c,m,2026,1))')),{year:2026,week:1,club:1,players:2,fitness:80,morale:80,injured:1,tired:0,expiring:1,young:1,cash:100000,budget:50000,debt:20000,revenue:1000000,payroll:72000,points:7,games:3,wins:2,wealth:600});
assert(run('fdFoundationSummary([],null,m,2026,1).fitness===0'));
assert(run('fdFoundationNeeds(fixture,["ST","ST","CM"])[0].gap===2'));
assert(run('fdFoundationAlerts(fdFoundationSummary(fixture,c,m,2026,1),fixture,c).some(x=>x.page==="deals")'));
assert(run('fdFoundationAlerts(fdFoundationSummary([],null,m,2026,1),[],null)[0].page==="personal"'));
assert(run('fdFoundationSearch(fixture,[c],"gundogan ilkay").players[0].id===1'));
assert(run('fdFoundationSearch(fixture,[c],"galatasaray").clubs[0].id===1'));
assert(run('fdFoundationSearch(fixture,[c],"g").clubs.length===0'));
assert(run('(()=>{const s={},q=fdFoundationSummary(fixture,c,m,2026,1);fdFoundationStore(s,q);fdFoundationStore(s,{...q,points:9});return s.fdFoundation.reports.length===1&&s.fdFoundation.reports[0].points===9})()'));
assert(run('(()=>{const s={};for(let i=0;i<120;i++)fdFoundationStore(s,{year:2026+Math.floor(i/52),week:i%52+1});return s.fdFoundation.reports.length===104&&s.fdFoundation.reports[0].week===17})()'));
assert(run('(()=>{const s={fdShared:true};return !fdFoundationStore(s,{year:2026,week:1})&&!s.fdFoundation})()'));
assert(run('(()=>{const s={fdFoundation:{version:2,reports:[]}};return !fdFoundationStore(s,{year:2026,week:1})&&s.fdFoundation.version===2})()'));
assert(run('(()=>{const raw=JSON.stringify(fixture);fdFoundationSummary(fixture,c,m,2026,1);fdFoundationNeeds(fixture,["CM"]);fdFoundationSearch(fixture,[c],"felix");return JSON.stringify(fixture)===raw})()'));
console.log('Foundation: 41 unique systems, routes, actual summaries, needs, alerts, search, bounded archive, isolation and read-only selectors passed');

assert(run('fdMegaPer90(5,450)===1&&fdMegaPer90(1,20)===null'));
assert(run('(()=>{const s={};return fdMegaState(s)===null&&fdMegaClub(s,1,true).templates.length===0&&fdMegaClub(s,2)===null})()'));
assert(run('fdMegaState({fdShared:true},true)===null&&fdMegaState({fdMega:{version:2}},true)===null'));
assert(run('(()=>{const t={templates:[]},q={slot:1,name:"A",line:Array(11).fill(null)};fdMegaTemplateStore(t,q);fdMegaTemplateStore(t,{...q,name:"B"});return t.templates.length===1&&t.templates[0].name==="B"&&!fdMegaTemplateStore(t,{...q,slot:5})})()'));
assert(run('JSON.stringify(fdMegaCleanSlots([1,1,2,99],["CM","CM","ST","CB"],fixture,[],p=>!p.injury,(pos,p)=>pos===p.pos?1:0))==="[1,null,null,null]"'));
assert(run('fdMegaCleanSlots([1],["CM"],fixture,[1])[0]===null'));
assert(run('fdMegaAgent(fixture[0]).wage>=fixture[0].wage&&fdMegaAgent(fixture[0]).agent>0&&JSON.stringify(fdMegaAgent(fixture[0]))===JSON.stringify(fdMegaAgent(fixture[0]))'));
assert(run('(()=>{const m={license:"Lisans yok",cash:1200};if(!fdMegaStartCourse(m)||m.cash!==0||fdMegaStartCourse(m))return false;for(let i=0;i<7;i++)if(fdMegaCourseTick(m))return false;return fdMegaCourseTick(m)&&m.license==="Ulusal C"&&!m.fdCourse})()'));
assert(run('!fdMegaStartCourse({license:"UEFA Pro",cash:1e6})&&!fdMegaStartCourse({license:"Lisans yok",cash:1199})'));
assert(run('fdMegaClauseFee(10000000)===9500000&&fdMegaClausePayout({holder:2,beneficiary:1,rate:.1},2,12000000)===1200000'));
assert(run('fdMegaClausePayout({holder:2,beneficiary:1,rate:.1},3,12000000)===0&&fdMegaClausePayout({holder:2,beneficiary:1,rate:.1},2,0)===0'));
assert(run('(()=>{const s={};for(let i=0;i<55;i++)fdMegaSeasonStore(s,{year:2026+i});return s.fdMega.seasons.length===50&&s.fdMega.seasons[0].year===2031})()'));
assert(run('fdMegaStopReason({club:1,year:2026,injured:0},{club:1,year:2026,injured:1},"important")==="Yeni sakatlık gündemi."'));
assert(run('fdMegaStopReason({club:1,year:2026},{club:2,year:2026},"season")!==""&&fdMegaStopReason({club:1,year:2026},{club:1,year:2027},"season")!==""'));
console.log('Career systems: templates, exclusion, per-90, fictional agents, licences, sell-on math, seasonal retention and controlled advance passed');

run('const fdPositions=["GK","CM","DM","AM","ST","CB"];const fdNear={CM:{DM:.86,AM:.85},ST:{AM:.73},GK:{}}');
assert(run('fdSportPositionAllowed({pos:"CM"},"DM")&&!fdSportPositionAllowed({pos:"CM"},"GK")&&!fdSportPositionAllowed({pos:"ST"},"CB")'));
assert(run('fdSportPositionFit({pos:"CM",fdSecondary:{DM:.99}},"DM",.86)===.92'));
assert(run('(()=>{let p={pos:"CM",age:20,club:1,fitness:100,fdPositionCourse:{club:1,pos:"DM"}};const before=p.fitness;for(let i=0;i<10&&p.fdPositionCourse;i++)fdSportPositionProgress(p,80);return !p.fdPositionCourse&&p.fdSecondary.DM===.92&&p.fitness<before})()'));
assert(run('(()=>{let p={pos:"CM",age:20,club:1,fitness:60,fdPositionCourse:{club:1,pos:"DM"}};fdSportPositionProgress(p,90);return !p.fdSecondary&&p.fitness===60})()'));
assert(run('fdSportData({fdShared:true},true)===null&&fdSportData({fdSport:{version:2}},true)===null'));
assert(run('(()=>{let s={};fdSportRecord(s,1,fixture,2026,1);fdSportRecord(s,1,fixture,2026,1);return s.fdSport.history.length===2&&s.fdSport.history.every(x=>x.points.length===1)})()'));
assert(run('(()=>{let s={};for(let y=2026;y<2030;y++)for(let w=1;w<=52;w++)fdSportRecord(s,1,fixture,y,w);return s.fdSport.history.every(x=>x.points.length===28)})()'));
assert(run('fdSportAcademyRows([{id:1,potential:80,fdAcademyOrigin:{club:1}},{id:2,potential:90,fdAcademyOrigin:{club:2}}],1).length===1'));
assert(run('(()=>{let x={listed:[1,2,3,4],offers:[],cursor:0},team=[1,2,3,4].map(id=>({id})),q=()=>[{buyer:5,fee:100,wage:10}];fdSportRefreshInbox(x,team,1,q,true);if(x.offers.length!==3||x.cursor!==3)return false;fdSportRefreshInbox(x,team,2,q,true);return x.offers.length===4})()'));
assert(run('(()=>{let x={listed:[1],offers:[{player:1,buyer:2,until:2}],cursor:0};fdSportRefreshInbox(x,[{id:1}],3,()=>[],false);return x.offers.length===0})()'));
assert(run('(()=>{let x={listed:[1,2],offers:[{player:2,buyer:3,until:8}],cursor:0};fdSportRefreshInbox(x,[{id:1}],1,()=>[],true);return x.listed.length===1&&x.offers.length===0})()'));
assert(run('fdSportScoutConfig({mode:"on",age:23,fee:1e7,cap:5000,pos:"ST"}).cap===5000&&!fdSportScoutConfig({mode:"on",age:15,fee:0,cap:1,pos:""})&&!fdSportScoutConfig({mode:"on",age:23,fee:0,cap:-1,pos:""})'));
assert(run('fdSportRenewalCandidates(fixture).length===1&&fdSportRenewalCandidates(fixture)[0].id===1'));
console.log('Sporting director: secondary positions, development sampling, academy origin, expiring inbox, scouting limits and renewal priorities passed');

// Development competition and contracts, no account or network.
assert(run('(()=>{const rounds=fdDevSchedule([1,2,3,4,5,6,7,8]),pairs=rounds.flat().map(([a,b])=>a+":"+b);return rounds.length===14&&new Set(pairs).size===56&&rounds.every(r=>new Set(r.flat()).size===8)})()'));
assert(run('fdDevSchedule([1,2,3]).length===0&&fdDevSchedule([1,1,2,3]).length===0'));
assert(run('fdDevPool([{id:1,age:20,fitness:90,fdDevSeniorWeek:5},{id:2,age:24,fitness:90},{id:3,age:20,fitness:90},{id:4,age:20,fitness:50}],null,5).map(p=>p.id).join() === "3"'));
assert(run('(()=>{const team=Array.from({length:9},(_,i)=>({id:i+1,pos:i===0?"GK":"ST",ability:70,fitness:100}));const q=fdDevSide(team);return q.selected.length===7&&q.selected[0].pos==="GK"&&Math.abs(q.power-70)<1e-8})()'));
assert(run('fdDevScore({selected:[],power:0},{selected:Array(7).fill({}),power:60},1).g2===3'));
assert(run('(()=>{const a={selected:Array(7).fill({}),power:70},b={selected:Array(7).fill({}),power:60};return JSON.stringify(fdDevScore(a,b,25))===JSON.stringify(fdDevScore(a,b,25))})()'));
assert(run('(()=>{const r={1:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0},2:{p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}};fdDevTableUpdate(r,1,2,{g1:3,g2:1});return r[1].pts===3&&r[2].ga===3&&r[1].p===1})()'));
assert(run('fdDevData({fdShared:true},true)===null&&fdDevData({fdDev:{version:2}},true)===null'));
assert(run('(()=>{const team=Array.from({length:12},(_,i)=>({id:i+1,pos:i===0?"GK":"ST"}));return fdDevCanAssign(team,[12])&&!fdDevCanAssign(team,[1])})()'));
assert(run('(()=>{const clubs=[1,2,3,4].map(id=>({id,country:"T"})),rs=id=>Array.from({length:20},(_,i)=>({id:id*100+i,age:i<9?20:30,pos:i===19?"GK":"ST"}));const q=fdDevBuild({year:2026,week:1},clubs[0],rs(1).slice(0,7).map(p=>p.id),clubs,rs);return q.teams.length===4&&q.schedule.length===6&&q.assigned.length===7&&!fdDevBuild({year:2026,week:50},clubs[0],q.assigned,clubs,rs)})()'));
assert(run('fdV19BonusAmount({bonus:100,appearanceBonus:50,assistBonus:25,cleanBonus:100},{pos:"CB",minutes:90,goals:1,assists:2,against:0})===300'));
assert(run('fdV19BonusAmount({appearanceBonus:50},{minutes:0})===0&&fdV19BonusAmount({cleanBonus:100},{pos:"ST",minutes:90,against:0})===0&&fdV19BonusAmount({cleanBonus:100},{pos:"GK",minutes:59,against:0})===0'));
assert(run('(()=>{const p={club:1,wage:1000,value:1e6,potential:80,ability:70,contract:3},q=fdV19LoanQuote(p);return q.fee>1e6&&q.wage===1200&&q.years===3})()'));
assert(run('(()=>{const p={club:1,wage:1000},c={id:1,cash:1e6,budget:1e6,revenue:1e6},l={buyer:1,parent:2,option:{fee:1e5,wage:2000,years:3}};return fdV19LoanCheck(p,c,l,0,50000)===""&&fdV19LoanCheck(p,{...c,budget:1},l,0,50000)!==""&&fdV19LoanCheck(p,c,l,0,699999)!==""})()'));
console.log('Development league: fixtures, eligibility, deterministic score, forfeits, senior depth and loan/bonus rules passed');

assert(run('fdEliteSeries([{year:2026,week:1,cash:20},{year:2026,week:2,cash:NaN}],"cash").length===1'));
assert(run('fdEliteSeries(Array.from({length:30},(_,i)=>({year:2026,week:i+1,cash:i})),"cash").length===24'));
console.log('Elite history chart series: finite values and bounded data passed');

assert(run('fdCompletionItems(fdFoundationSystems).length===498&&new Set(fdCompletionItems(fdFoundationSystems).map(x=>x.id)).size===498&&fdCompletionItems(fdFoundationSystems).filter(x=>x.state==="excluded").length===6'));
assert(run('(()=>{const t=[{id:1,pos:"CM",locked:true},{id:2,pos:"ST"},{id:3,pos:"GK"},{id:4,pos:"CB",injury:1},{id:5,pos:"LW"},{id:6,pos:"RB"}],before=JSON.stringify(t),r=fdCompletionSelectionReasons(t,[1],[2],[1],[5],p=>!p.injury,()=>1,false);return r.map(x=>x.code).join(",")==="start,bench,reserve,unavailable,excluded,reserve"&&r[0].detail.includes("manuel")&&r[2].detail.includes("kaleci")&&JSON.stringify(t)===before})()'));

assert(run('(()=>{const c={id:1,cash:1e6,budget:5e5,revenue:1e6},a={id:2,club:3,fee:1e5,wage:1000,interest:80,sellerSize:17},b={...a,id:3},before=JSON.stringify([c,a,b]),q=fdCompletionTransferPlan([a,b],c,600000,20000,true);return q.ok&&q.fee===200000&&q.annual===24000&&q.threeYear===272000&&Math.abs(q.payrollRoom-56000)<.001&&JSON.stringify([c,a,b])===before})()'));
assert(run('(()=>{const c={id:1,cash:1e6,budget:150000,revenue:1e6},a={id:2,club:3,fee:1e5,wage:1000,interest:50,sellerSize:16},b={...a,id:3,interest:80};const q=fdCompletionTransferPlan([a,b],c,680000,0,false);return !q.ok&&q.issues.length===3&&q.checks[0].issues.length===2&&q.checks[1].issues.length===1&&fdCompletionTransferPlan([a,a],c,0,0,true)===null})()'));
console.log('Completion: portfolio cost, aggregate seller depth, individual interest, budget/payroll and read-only plan passed');

assert(run('(()=>{const p={id:1,club:1,fdTerm:{role:"star"},morale:60,ambition:80,loyalty:50},bad={status:{unhappy:true}},good={status:{unhappy:false}};for(let i=0;i<3;i++)if(fdCompletionRequestStep(p,bad,true,100+i))return false;const before=JSON.stringify(p);if(fdCompletionRequestStep(p,bad,false,104)!==null||JSON.stringify(p)!==before)return false;if(fdCompletionRequestStep(p,bad,true,105)!=="requested"||fdCompletionActiveRequests([p]).length!==1)return false;if(fdCompletionRequestStep(p,bad,true,106)!==null)return false;for(let i=0;i<2;i++)if(fdCompletionRequestStep(p,good,true,107+i))return false;return fdCompletionRequestStep(p,good,true,109)==="withdrawn"&&!p.fdTransferRequest})()'));
assert(run('(()=>{const p={id:1,club:1,fdTerm:{role:"star"},morale:80,ambition:60,loyalty:90},bad={status:{unhappy:true}};for(let i=0;i<8;i++)fdCompletionRequestStep(p,bad,true,100+i);if(fdCompletionActiveRequests([p]).length)return false;p.morale=55;if(fdCompletionRequestStep(p,bad,true,110)!=="requested")return false;p.club=2;return fdCompletionActiveRequests([p]).length===0})()'));
assert(run('(()=>{const p={wage:1000},b={wage:1200,agent:800,years:3,role:"starter"},raw=JSON.stringify([p,b]),q=fdCompletionAgentPackages(p,b);return q.length===3&&q[0].total===44000&&q[1].agent<q[0].agent&&q[2].years===4&&q[2].wage<=q[0].wage&&q.every(x=>x.total===x.wage*12*x.years+x.agent)&&JSON.stringify([p,b])===raw})()'));
console.log('Completion: sustained match-based transfer requests, recovery, club isolation and fictional agent packages passed');

assert(run('(()=>{const s={worldVersion:5},x=fdRaceData(s,true),p={id:10,club:2};x.watch=[10];if(!fdRaceBidAdd(x,p,{id:3},1000,800,5)||!fdRaceBidAdd(x,p,{id:4},2000,900,5)||fdRaceBidAdd(x,p,{id:4},3000,900,5)||fdRaceDue(x,5).length!==0||fdRaceDue(x,6)[0].buyer!==4)return false;const result=fdRaceRunDue(x,6,id=>p,id=>({id}),()=>true,(p,b)=>p.club=b.id);return p.club===4&&result.players.size===1&&result.buyers.size===1&&x.bids.length===0&&!fdRaceData({fdShared:true,worldVersion:5},true)})()'));
assert(run('(()=>{const x={watch:[1],bids:[]},p={id:1,club:2};for(let i=3;i<6;i++)if(!fdRaceBidAdd(x,p,{id:i},1000,800,9))return false;if(fdRaceBidAdd(x,p,{id:6},1000,800,9))return false;let calls=0;const r=fdRaceRunDue(x,10,()=>p,id=>({id}),()=>false,()=>calls++);return calls===0&&r.players.size===0&&x.bids.length===0})()'));
assert(run('(()=>{const x={watch:[1],bids:[]},p={id:1,club:2};fdRaceBidAdd(x,p,{id:3},1000,800,9);fdRaceBidAdd(x,p,{id:4},2000,900,9);fdRaceRunDue(x,10,()=>p,id=>({id}),()=>true,(p,b)=>p.club=b.id);const h=fdRaceHistoryRows(x);return h.length===2&&h[0].state==="outbid"&&h[1].state==="won"&&h[1].buyer===4&&p.club===4})()'));
assert(run('(()=>{const x={},q={player:1,buyer:2,seller:3,fee:500,wage:800};for(let i=1;i<=40;i++)fdRaceRecord(x,q,i,"invalid");const before=JSON.stringify(x);return fdRaceHistoryRows(x).length===30&&fdRaceHistoryRows(x)[0].when===40&&fdRaceHistoryRows(x)[29].when===11&&JSON.stringify(x)===before&&fdRaceHistoryRows({history:[null,{state:"bad"}]}).length===0})()'));
console.log('Completion: bounded actual AI tenders, next-turn resolution, expiry, buyer uniqueness and shared isolation passed');

assert(run('(()=>{const x={watch:[4,2,3,2,1],bids:[{player:2,buyer:7,fee:1000}]},before=JSON.stringify(x),ps={1:{id:1,club:9},2:{id:2,club:8},3:{id:3,club:7}};const rows=fdRaceDeskRows(x,9,id=>ps[id],p=>p.id===2?x.bids:[]);return JSON.stringify(x)===before&&rows.map(r=>r.id).join(",")==="2,1,3,4"&&rows[1].state==="owned"&&rows[3].state==="missing"&&rows[0].bids.length===1})()'));
assert(run('(()=>{const x={watch:[2,2,3],bids:[{player:2,buyer:7}]},b=JSON.stringify(x.bids);return fdRaceRemoveWatch(x,2)&&x.watch.join(",")==="3"&&JSON.stringify(x.bids)===b&&!fdRaceRemoveWatch(x,2)&&!fdRaceRemoveWatch(x,-1)&&fdRaceDeskRows(null,1,()=>null,()=>[]).length===0})()'));
console.log('Completion: transfer race overview, stale target removal and bid preservation passed');

// The audit ledger is evidence, not an arbitrary percentage. Keep the original stable scope in sync.
const completionLedger=JSON.parse(fs.readFileSync('docs/COMPLETION_498.json','utf8'));
const originalScope=JSON.parse(run('JSON.stringify(fdCompletionItems(fdFoundationSystems))'));
assert.equal(completionLedger.items.length,498);
assert.deepEqual(completionLedger.items.map(({id,system,label})=>({id,system,label})),originalScope.map(({id,system,label})=>({id,system,label})));
for(const item of completionLedger.items){
 assert(['verified','unverified','excluded'].includes(item.state),item.id);
 assert.equal(item.state==='excluded',item.system==='audio',item.id);
 if(item.state==='verified'){
  const e=item.evidence;
  assert(e&&/^[0-9a-f]{40}$/.test(e.commit)&&/^\d+$/.test(e.worldRun)&&/^\d+$/.test(e.onlineRun),item.id+' missing provenance');
  assert(typeof e.checks==='string'&&e.checks.length>20&&Array.isArray(e.files)&&e.files.some(p=>p.startsWith('tests/'))&&e.files.some(p=>p.startsWith('public/')||p.startsWith('online/')),item.id+' missing source or test');
  for(const p of e.files)assert(fs.existsSync(p),item.id+' nonexistent evidence path '+p);
 }else assert(!item.evidence,item.id+' unexpected evidence');
}
console.log('Completion ledger: stable scope, audio exclusion, source and test provenance structure passed');

assert(run('(()=>{const p={id:1,club:2},c={id:2},x={listed:[1,3],offers:[{player:1},{player:3}]};return fdSaleProtectionSet(p,c,x,true)&&fdSaleProtected(p,2)&&x.listed.join(",")==="3"&&x.offers.length===1&&!fdSaleProtected(p,3)&&fdSaleProtectionSet(p,c,x,false)&&!fdSaleProtected(p,2)&&!fdSaleProtectionSet(p,{id:3},x,true)})()'));
assert(run('(()=>{const p={id:1,club:2,fdSaleProtection:2},x={listed:[1],offers:[{player:1,buyer:3,until:9}],cursor:0};fdSportRefreshInbox(x,[p],1,()=>[{buyer:3,fee:100,wage:10}],true);return x.listed.length===0&&x.offers.length===0})()'));
console.log('Sale protection and pending offer cleanup passed');

assert(run('(()=>{const base={total:100000,costs:70000,payroll:40000,installments:10000,reserve:12000},c={cash:50000,revenue:100000,budget:20000},s={incomePct:-10,wagePct:10,fee:10000},raw=JSON.stringify([base,c,s]),q=fdFinanceScenario(base,c,s);return q.income===90000&&q.payroll===44000&&Math.abs(q.net+4000)<.001&&Math.abs(q.endCash-46000)<.001&&q.immediate&&fdFinanceScenario(base,c,{...s,fee:30000}).immediate===false&&fdFinanceScenario(base,c,{...s,incomePct:99})===null&&JSON.stringify([base,c,s])===raw})()'));
assert(run('(()=>{const q=fdFinanceLedgerRows({A:100,B:-70,C:20,D:-10,E:NaN});return q.inflow===120&&q.outflow===80&&q.net===40&&q.income[0][0]==="A"&&q.expense[0][0]==="B"})()'));
console.log('Financial scenarios and ledger breakdown passed');

assert(run('(()=>{const c={id:1,name:"A",stats:{p:20,w:12,d:5,l:3,pts:41,gf:30,ga:15},cash:100,debt:50,revenue:1000,ledger:{A:100,B:-40},fdBoard:{year:2026,target:3},fdFans:{board:80,support:90}},team=[{age:20,fdMinutes:90},{age:30,fdMinutes:210}],cups=[{name:"Kupa",winner:1},{name:"Başka",winner:2}],raw=JSON.stringify([c,team,cups]),r=fdSeasonReviewSnapshot(c,team,cups,2026,2,600);return r.review.met&&r.review.youthShare===30&&r.review.trophies.join(",")==="Kupa"&&r.review.inflow===100&&r.review.outflow===40&&r.review.games===20&&JSON.stringify([c,team,cups])===raw})()'));
console.log('Recorded end-season assessment and immutable archive data passed');
