// Standalone deterministic regression: no data download, account, network or DOM required.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console});
const src=fs.readFileSync('public/match-engine.js','utf8');
const tactic=fs.readFileSync('public/tactics.js','utf8');
const codec=fs.readFileSync('public/save-codec.js','utf8');
const slice=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert(i>=0&&j>i);return s.slice(i,j)};
const run=s=>vm.runInContext(s,ctx,{timeout:2000});
run("function fit(pos,p){return pos===p.pos?1:(pos==='GK'||p.pos==='GK'?0:.25)}");
run(slice(src,'function fdEvent(','function fdWeighted(')+slice(src,'function fdCanSub(','function fdMinute('));
run(slice(tactic,'function fdAssignment(','function fdManual('));
run(slice(codec,'function fdEncodeSave(','// Validate references'));
run(`function fixture(out={},incoming={},minute=75,pos='ST'){
 const a={id:1,name:'A',pos,ability:90,fitness:95,form:7,goals:2,used:true,...out};
 const b={id:2,name:'B',pos,ability:65,fitness:100,form:7,...incoming};
 return [{minute,events:[]},{id:10,line:[1],slots:[pos],bench:[2],players:{1:a,2:b},subs:0,clock:minute}];
 }
 function test(out,incoming,minute,pos){const [m,s]=fixture(out,incoming,minute,pos);return fdAutoSub(m,s)}
`);
assert.equal(run("test({}, {},75)"),false,'Do not waste a substitution on a fit star');
assert.equal(run("test({fitness:45,goals:0},{ability:84},65)"),true,'Fresh useful replacement');
assert.equal(run("test({injury:1},{pos:'CB'},30)"),true,'Emergency outfield injury');
assert.equal(run("test({red:1},{ability:99},75)"),false,'Cannot replace a sent-off player');
assert.equal(run("test({},{ability:99},75,'GK')"),false,'Preserve healthy goalkeeper');
assert.equal(run("test({injury:1},{},30,'GK')"),true,'Replace injured goalkeeper');
assert.equal(run("(()=>{let [m,s]=fixture({injury:1},{},70);s.subWindows=3;s.lastSubMinute=60;return fdAutoSub(m,s)})()"),false,'Respect substitution windows');
assert.equal(run("(()=>{let [m,s]=fixture({injury:1},{},70);s.subs=5;return fdAutoSub(m,s)})()"),false,'Respect substitution limit');
assert.deepEqual(JSON.parse(run("JSON.stringify(fdAssignment([[10,9],[10,0]]))")),[1,0]);
assert.throws(()=>run("fdAssignment([[NaN]])"),/finite/);
assert.throws(()=>run("fdAssignment([[1,2],[3]])"),/rectangular/);
assert.throws(()=>run("fdDecodeSave('null')"),/geçersiz/);
assert.throws(()=>run("fdDecodeSave(JSON.stringify({fdCodec:2}))"),/Desteklenmeyen/);
assert.throws(()=>run("fdDecodeSave(JSON.stringify({fdCodec:1,keys:[],attrKeys:[],rows:[],rest:[]}))"),/geçersiz/);
assert.deepEqual(JSON.parse(run("fdDecodeSave(fdEncodeSave(JSON.stringify({players:[{id:1,attrs:{Pas:9},extra:null},{id:2,attrs:{Pas:null}}],future:{a:1}})))")),{players:[{id:1,attrs:{Pas:9},extra:null},{id:2,attrs:{Pas:null}}],future:{a:1}});
console.log('Match intelligence, assignment safety and lossless save regressions passed');

// AI scouting uses position demand, not a random positional pick.
const world=fs.readFileSync('public/world-engine.js','utf8');
run("const POS=['GK','LB','CB','CB','RB','DM','CM','AM','LW','RW','ST'];");
run(slice(world,'const fdRecruitPositions=','const oldAI=aiTransfers;'));
run(`let S={players:[],clubs:[]};
 const roster=id=>S.players.filter(p=>p.club===id);
 const fdContracts=()=>({pre:S.pre||[],loans:S.loans||[]});
 const asking=p=>p.fee||0;
 const willingness=()=>100;
 const move=(p,b)=>{p.club=b.id};
 const buyer={id:1,quality:65,budget:1e7,cash:1e7,revenue:1e8};
 const person=(id,club,pos,ability,extra={})=>({id,club,pos,ability,potential:ability,age:23,wage:1000,...extra});
 function recruitFixture(){
  S.clubs=[buyer,{id:2,ban:1},{id:3,ban:1}];S.pre=[];S.loans=[];
  S.players=[person(1,1,'ST',80),person(2,1,'ST',77),person(3,1,'GK',40),
  person(4,0,'ST',81),person(5,0,'GK',82),person(6,3,'GK',99)];
 }
 function recruit(){let prior=Math.random;try{Math.random=()=>0;fdRecruitTurn(new Set([3]),1,()=>true,17)}finally{Math.random=prior}}
`);
assert(run("fdRecruitNeed(buyer,[person(1,1,'CB',70)],'CB').missing===2"));
assert(run("fdRecruitNeed(buyer,[person(1,1,'ST',80),person(2,1,'ST',77)],'ST').missing===0"));
run('recruitFixture();recruit()');assert.equal(run('S.players.find(p=>p.id===5).club'),1,'Recruit a missing keeper rather than an already strong striker');
assert.equal(run('S.players.find(p=>p.id===6).club'),3,'Human club protected');
run('recruitFixture();S.pre=[{player:5,buyer:2,terms:{wage:1000}}];recruit()');assert.equal(run('S.players.find(p=>p.id===5).club'),0,'Protect precontract');
run('recruitFixture();S.loans=[{player:5}];recruit()');assert.equal(run('S.players.find(p=>p.id===5).club'),0,'Protect loan');
run("S.players=Array.from({length:21},(_,i)=>person(i+1,2,i<2?'GK':'ST',60))");assert.equal(run('fdRecruitSellerSafe(S.players[0],17)'),false,'Do not strip seller keepers');
console.log('Needs-based recruitment and protected contracts passed');

const html=fs.readFileSync('public/index.html','utf8');
run(slice(html,'function fdMarketExposure(','function updateValue('));

const annualStart=html.indexOf('function fdAnnualAbility('),annualEnd=html.indexOf('return ability;\n}',annualStart);
assert(annualStart>=0&&annualEnd>annualStart);run(html.slice(annualStart,annualEnd+'return ability;\n}'.length));
run("let star={club:1,age:23,ability:85,potential:92,morale:80,form:7,professionalism:16,fdMinutes:0};");
assert(run('fdPlayerValue({...star,fdMinutes:1800},20)>fdPlayerValue(star,20)'),'Regular playing time increases demand');
assert(run('fdPlayerValue(star,20)>=fdPlayerValue({...star,fdMinutes:1800},20)*.70'),'Bench spell must not destroy all value');
assert(run('fdMarketExposure({...star,fdSeasonExposure:.8},0)===.8'),'No season reset shock');
assert(run('fdMarketExposure({...star,fdMinutes:10},20)<fdMarketExposure({...star,fdMinutes:900},20)'),'Cameos differ from regular minutes');
assert(run('fdAnnualAbility({...star,fdSeasonExposure:.8},16,2)>fdAnnualAbility({...star,fdSeasonExposure:.05},16,2)'));
assert.equal(run('fdAnnualAbility({...star,potential:80},16,4)'),85,'Potential below ability cannot trigger youth decline');
assert.equal(run('fdAnnualAbility({...star,age:35,ability:25},10,2)'),23,'Age decline cannot raise a weak player');
assert.equal(run('fdAnnualAbility({...star,potential:86},20,4)'),86,'Potential ceiling');
console.log('Market exposure and annual development regressions passed');

run(slice(html,'function fdEconomyIncome(','function fdEconomyCloseWorld('));
run("function record(c,k,v){c.cash+=v;c.ledger[k]=(c.ledger[k]||0)+v} function economyFixture(extra={}){return {cash:5e7,budget:1e7,revenue:1e8,debt:3e7,rep:65,stats:{p:0,w:0,d:0},ledger:{},...extra}}");
assert.equal(run("fdEconomyForecast(economyFixture()).total"),1e8,'Neutral club baseline preserved');
assert(run("fdEconomyForecast(economyFixture({fdFans:{support:90},stats:{p:20,w:18,d:1}})).total>fdEconomyForecast(economyFixture({fdFans:{support:30},stats:{p:20,w:2,d:1}})).total"),'Sport and support affect revenue');
assert(run("(()=>{const c=economyFixture();const before=c.cash-c.debt;const n=fdEconomyClose(c,3e7,2e6);return n>0&&Math.abs(c.cash-c.debt-before)<.001&&c.cash>=c.budget&&c.ledger['Planlı anapara geri ödemesi']===-n})()"),'Principal reduces debt and cash equally');
assert.equal(run("fdEconomyClose(economyFixture({cash:1.1e7}),3e7,2e6)"),0,'Protect cash reserve');
assert.equal(run("fdEconomyClose(economyFixture(),9e7,2e6)"),0,'Loss-making club avoids optional repayment');
assert(run("(()=>{const c=economyFixture({cash:-100,budget:1000});fdEconomyEnsureCash(c);return c.cash===0&&c.budget===0&&c.debt===30000100})()"),'Fine/expense liquidity correction');
assert.equal(run("fdEconomyClose(economyFixture({debt:0}),1e7)"),0,'No payment on zero debt');
assert.deepEqual(JSON.parse(run("JSON.stringify(fdEconomyObligations({id:1},{loans:[{parent:1,buyer:2,player:8,wage:4000}],installments:[{buyer:1,remaining:100000}]},()=>({club:2,wage:1000})))")),{loan:36000,installments:100000});
console.log('Dynamic club economy and cash/debt accounting regressions passed');

const life=fs.readFileSync('public/club-life.js','utf8');
run(slice(life,'function fdDelegatedTraining(','function fdSetDelegation('));
run("function trainingTeam(n,fitness,extra={}){return Array.from({length:n},()=>({fitness,age:22,potential:80,ability:65,injury:0,...extra}))}");
assert.equal(run("fdDelegatedTraining(trainingTeam(20,65),90,'development').focus"),'recovery');
assert.equal(run("fdDelegatedTraining(trainingTeam(20,95),90,'development').focus"),'passing');
assert.equal(run("fdDelegatedTraining(trainingTeam(20,95),50,'development').focus"),'balanced');
assert.equal(run("fdDelegatedTraining(trainingTeam(20,84),90,'balanced').intensity"),'low');
assert.equal(run("fdDelegatedTraining(trainingTeam(20,95),90,'balanced').intensity"),'normal');
assert.equal(run("fdDelegatedTraining(trainingTeam(20,95,{injury:1}),90,'development').focus"),'recovery');
assert.equal(run("fdDelegatedTraining([...trainingTeam(15,95),...trainingTeam(5,65)],90,'development').focus"),'recovery');
assert(run("(()=>{let t=trainingTeam(20,95),raw=JSON.stringify(t);fdDelegatedTraining(t,80,'development');return JSON.stringify(t)===raw})()"));
console.log('Delegated training workload, youth development and read-only decisions passed');

const contracts=fs.readFileSync('public/contracts.js','utf8');
run(slice(contracts,'const fdRoleTargets=','function fdRolePanel('));
run("function rolePlayer(extra={}){return {club:1,morale:80,fdTerm:{role:'star'},ambition:85,loyalty:60,professionalism:12,...extra}}");
assert.equal(run("fdRoleStatus(rolePlayer({fdTerm:undefined}))"),null);
assert(run("(()=>{let p=rolePlayer();fdRoleMatch(p,0,true);return p.morale===80&&fdRoleStatus(p).count===1})()"));
assert(run("(()=>{let p=rolePlayer();for(let i=0;i<4;i++)fdRoleMatch(p,0,true);return p.morale===78&&fdRoleStatus(p).unhappy})()"));
assert(run("(()=>{let p=rolePlayer();for(let i=0;i<8;i++)fdRoleMatch(p,0,false);return p.morale===80&&!p.fdRoleTrack})()"));
assert(run("(()=>{let p=rolePlayer();for(let i=0;i<6;i++)fdRoleMatch(p,90,true);return !fdRoleStatus(p).unhappy&&p.morale===80})()"));
assert(run("(()=>{let p=rolePlayer();for(let i=0;i<6;i++)fdRoleMatch(p,0,true);for(let i=0;i<6;i++)fdRoleMatch(p,90,true);return !fdRoleStatus(p).unhappy&&fdRoleStatus(p).count===6})()"));
assert(run("(()=>{let p=rolePlayer();for(let i=0;i<4;i++)fdRoleMatch(p,0,true);p.club=2;return fdRoleStatus(p).count===0&&!fdRoleStatus(p).unhappy})()"));
assert(run("(()=>{let p=rolePlayer();for(let i=0;i<4;i++)fdRoleMatch(p,0,true);p.fdTerm.role='backup';return fdRoleStatus(p).count===0&&!fdRoleStatus(p).unhappy})()"));
assert(run("(()=>{let p=rolePlayer({fdTerm:{role:'backup'}});for(let i=0;i<6;i++)fdRoleMatch(p,0,true);return !fdRoleStatus(p).unhappy})()"));
console.log('Contract role expectations, eligibility, bounded history, transfer reset and recovery passed');

run(slice(life,'function fdLeadershipScore(','function fdMentorAssign('));
run(slice(life,'function fdMentorWeek(','function fdMentorPanel('));
run("function mentorPerson(id,age,professionalism,extra={}){return {id,age,professionalism,club:1,fitness:95,injury:0,languages:{Türkçe:100},ambition:60,loyalty:60,...extra}}");
assert(run("fdMentorEligible(mentorPerson(1,31,18),mentorPerson(2,20,8))"));
assert(!run("fdMentorEligible(mentorPerson(1,26,18),mentorPerson(2,20,8))"));
assert(!run("fdMentorEligible(mentorPerson(1,31,14),mentorPerson(2,20,8))"));
assert(!run("fdMentorEligible(mentorPerson(1,31,18),mentorPerson(2,24,8))"));
assert(!run("fdMentorEligible(mentorPerson(1,31,18),mentorPerson(2,20,8,{club:2}))"));
assert.equal(run("fdMentorStep(mentorPerson(1,31,18),mentorPerson(2,20,8,{languages:{English:100}}),7).status"),'language');
assert.equal(run("fdMentorStep(mentorPerson(1,31,18),mentorPerson(2,20,8,{injury:1}),7).progress"),7);
assert.equal(run("fdMentorStep(mentorPerson(1,31,18),mentorPerson(2,20,8),22).gain"),1);
assert(run("(()=>{let c={id:1},m=mentorPerson(1,31,18),p=mentorPerson(2,20,8);return fdMentorAdd(c,m,p)&&!fdMentorAdd(c,m,p)&&fdMentorAdd(c,m,mentorPerson(3,20,8))&&!fdMentorAdd(c,m,mentorPerson(4,20,8))})()"));
assert(run("(()=>{let c={id:1},m=mentorPerson(1,31,18),p=mentorPerson(2,20,8);fdMentorAdd(c,m,p);const find=id=>id===1?m:p;for(let i=0;i<12;i++){fdMentorWeek(c,i,find);fdMentorWeek(c,i,find)}return p.professionalism===9&&c.fdMentoring.pairs[0].progress===0})()"));
assert(run("(()=>{let c={id:1},m=mentorPerson(1,31,18),p=mentorPerson(2,20,8);fdMentorAdd(c,m,p);p.club=2;fdMentorWeek(c,1,id=>id===1?m:p);return c.fdMentoring.pairs.length===0&&p.professionalism===8})()"));
assert.equal(run("fdSimPersonality(mentorPerson(2,20,16))"),'Profesyonel');
assert.equal(run("fdSimPersonality(mentorPerson(2,20,8))"),'Lakayit');
assert(run("fdLeadershipScore(mentorPerson(1,31,18))>fdLeadershipScore(mentorPerson(2,20,8))"));
console.log('Mentoring eligibility, language, workload, bounded groups, weekly idempotency and personality progression passed');

run(slice(html,'function fdCommercialDefaults(','function fdCommercialEnable('));
assert(run("(()=>{let c=economyFixture(),s=fdCommercialDefaults(c,19),q=fdCommercialQuote(c,s);return s.capacity>=1000&&s.capacity<=100000&&Math.abs(q.gate-c.revenue*.20)<c.revenue*.001})()"),'Neutral gate estimate is calibrated to old income');
assert(run("(()=>{let c=economyFixture(),s=fdCommercialDefaults(c),q=fdCommercialQuote(c,{...s,seasonShare:.6});return q.attendance<=s.capacity&&q.seasonSeats<=s.capacity*.6+1&&q.seasonPrice===q.price*s.homeGames*.8})()"),'No double selling seats; season discount');
assert(run("(()=>{let c=economyFixture(),s=fdCommercialDefaults(c);return fdCommercialQuote(c,{...s,priceFactor:1.5}).singleSeats<fdCommercialQuote(c,{...s,priceFactor:.7}).singleSeats})()"),'Ticket price affects demand');
assert(run("(()=>{let c=economyFixture(),s=fdCommercialDefaults(c);return fdCommercialQuote({...c,fdFans:{support:90}},s).attendance>fdCommercialQuote({...c,fdFans:{support:30}},s).attendance})()"));
assert(run("(()=>{let c=economyFixture();c.fdCommercial=fdCommercialDefaults(c);c.fdCommercial.sponsor={annual:1234567,weeks:2};return fdEconomyIncome(c).sponsor===1234567&&fdEconomyIncome(c).gate===fdCommercialQuote(c,c.fdCommercial).gate})()"),'Replace baseline income, never add twice');
assert(run("(()=>{let c=economyFixture();c.fdCommercial=fdCommercialDefaults(c);c.fdCommercial.sponsor={annual:1234567,weeks:2};fdCommercialTick(c,1);fdCommercialTick(c,1);return c.fdCommercial.sponsor.weeks===1})()"));
assert(run("(()=>{let c=economyFixture();c.fdCommercial=fdCommercialDefaults(c);c.fdCommercial.sponsor={annual:1234567,weeks:1};fdCommercialTick(c,1);return c.fdCommercial.sponsor===null&&fdEconomyIncome(c).sponsor===27000000})()"));
assert(run("(()=>{let c=economyFixture(),s=fdCommercialDefaults(c);return !fdCommercialCanExpand({...c,cash:1000},s,1e7)&&!fdCommercialCanExpand({...c,ban:1},s,0)&&!fdCommercialCanExpand(c,{...s,capacity:100000},0)})()"));
assert(run("(()=>{let c=economyFixture();c.fdCommercial=fdCommercialDefaults(c);const s=c.fdCommercial,initial=s.capacity;s.project={...fdCommercialProjectQuote(c,s),weeks:2};fdCommercialTick(c,1);fdCommercialTick(c,1);if(s.capacity!==initial)return false;fdCommercialTick(c,2);return s.capacity>initial&&!s.project})()"));
assert(run("(()=>{let c=economyFixture();let s=fdCommercialDefaults(c);const raw=JSON.stringify(s);fdCommercialQuote(c,s);fdSponsorOffers(c);return JSON.stringify(s)===raw})()"));
console.log('Commercial simulation, capacity, pricing, contracts and weekly idempotency passed');

run("const countryLanguages={Türkiye:'Türkçe',İngiltere:'İngilizce'}");
run(slice(html,'function fdManagerJobScore(','function fdManagerCareerPanel('));
run("function managerFixture(extra={}){return {club:1,reputation:55,license:'UEFA A',languages:{Türkçe:100},salary:1000,...extra}};function jobFixture(id,extra={}){return {id,country:'Türkiye',rep:50,revenue:120e6,...extra}}");
assert(run("fdManagerJobs(managerFixture(),Array.from({length:30},(_,i)=>jobFixture(i+1)),1).length===12"));
assert(run("fdManagerJobs(managerFixture(),[jobFixture(1),jobFixture(2,{rep:99}),jobFixture(3)],1).map(x=>x.id).join() === '3'"));
assert(run("fdManagerJobs(managerFixture({retired:true}),[jobFixture(2)],1).length===0"));
assert(run("fdManagerJobScore(managerFixture(),jobFixture(2))>fdManagerJobScore(managerFixture(),jobFixture(2,{country:'İngiltere'}))"));
assert(run("fdManagerTerms(managerFixture(),jobFixture(2),3,.2).salary===84000"));
assert.equal(run("fdManagerTerms(managerFixture(),jobFixture(2,{rep:70}),3,.2)"),null);
assert.equal(run("fdManagerTerms(managerFixture(),jobFixture(2),0,.1)"),null);
assert(run("(()=>{let m=managerFixture();fdManagerSetContract(m,{club:1,years:2,salary:4000},100);m.salary=1;fdManagerContractTick(m,152);return m.salary===4000&&fdManagerContractStatus(m,152)===52})()"));
assert(run("(()=>{let m=managerFixture();fdManagerSetContract(m,{club:1,years:1,salary:4000},100);return fdManagerContractTick(m,152)&&!m.fdEmployment})()"));
assert(run("(()=>{let m=managerFixture();fdManagerSetContract(m,{club:1,years:1,salary:4000},100);m.club=2;return fdManagerContractTick(m,101)&&!m.fdEmployment})()"));
assert(run("(()=>{let m=managerFixture(),c=[jobFixture(2)],raw=JSON.stringify([m,c]);fdManagerJobs(m,c,1);return JSON.stringify([m,c])===raw})()"));
console.log('Manager job shortlist, negotiation, fixed wage and contract expiry passed');

run(slice(contracts,'function fdScoutStatus(','function fdScoutTick(){'));
run(slice(contracts,'function fdScoutDiscover(','let fdScoutCriteria='));
run("function scoutFixture(id,extra={}){return {id,club:2,age:19,pos:'ST',ability:65,potential:85,value:1e6,wage:2000,injury:0,...extra}}");
assert.equal(run("fdScoutStatus({ready:10},9)"),'pending');
assert.equal(run("fdScoutStatus({ready:10},10)"),'legacy');
assert.equal(run("fdScoutStatus({ready:10,snapshot:{when:10}},17)"),'ready');
assert.equal(run("fdScoutStatus({ready:10,snapshot:{when:10}},18)"),'stale');
assert(run("(()=>{let p=scoutFixture(1),q=fdScoutSnapshot(p,90,10),r=fdScoutSnapshot(p,30,10);return q.ability[1]-q.ability[0]<r.ability[1]-r.ability[0]})()"));
assert(run("(()=>{let p=scoutFixture(1,{ability:99,potential:100}),q=fdScoutSnapshot(p,30,10);return q.ability[1]===100&&q.potential[1]===100})()"));
assert(run("(()=>{let p=scoutFixture(1),r={ready:10,club:1,player:1,level:80};fdScoutTickReports([r],9,()=>p,()=>({}),()=>90);if(r.snapshot)return false;fdScoutTickReports([r],10,()=>p,()=>({}),()=>90);let old=JSON.stringify(r.snapshot);p.value=2e6;p.ability=80;fdScoutTickReports([r],11,()=>p,()=>({}),()=>90);return old===JSON.stringify(r.snapshot)&&r.snapshot.level===80})()"));
assert(run("fdScoutDiscover([scoutFixture(1),scoutFixture(2,{club:1}),scoutFixture(3,{age:30}),scoutFixture(4,{pos:'GK'}),scoutFixture(5,{value:2e6})],{id:1},{position:'ST',maxAge:23,maxFee:1e6}).map(p=>p.id).join()==='1'"));
assert.equal(run("fdScoutDiscover(Array.from({length:30},(_,i)=>scoutFixture(i+1)),{id:1},{maxAge:23}).length"),12);
assert(run("(()=>{let ps=[scoutFixture(1),scoutFixture(2,{potential:95})],raw=JSON.stringify(ps);return fdScoutDiscover(ps,{id:1},{maxAge:23})[0].id===2&&JSON.stringify(ps)===raw})()"));
console.log('Scouting snapshots, report age, confidence, discovery filters and bounded results passed');

const deletionHubSource=fs.readFileSync('public/career-hub.js','utf8');
run(deletionHubSource.slice(deletionHubSource.indexOf('function fdDeletedSave(')));
assert(run("(()=>{let x=fdDeleteRecord({rev:8,id:'remote',state:'new'},{rev:3,id:'old'},'delete',1);return x.rev===9&&x.deleted&&!Object.hasOwn(x,'state')})()"));
assert(run("fdDeleteRecord(null,{rev:7},'delete',1).rev===8"));
assert(run("(()=>{let x=fdDeleteRecord({rev:8,state:'new'},{rev:3},'delete',1);return fdDeleteRecord(x,{rev:3},'other',2)===x})()"));
assert(run("fdDeleteRecord({rev:2,unknown:true},{rev:1},'delete',1)===undefined"));
assert(run("fdDiscardDeletedPending({rev:9,id:'delete',deleted:true},{base:8})"));
assert(!run("fdDiscardDeletedPending({rev:9,id:'delete',deleted:true},{base:9})"));
assert(!run("fdDiscardDeletedPending({rev:9,id:'new',state:'x'},{base:8})"));
console.log('Confirmed slot deletion overrides stale revision; idempotent tombstones and offline save guards passed');

run(slice(html,'function fdSaleQuote(','function fdSaleOptions('));
run("function salePlayer(extra={}){return {id:1,club:1,pos:'ST',ability:80,value:1e7,wage:5000,...extra}};function saleBuyer(extra={}){return {id:2,quality:75,rep:65,budget:3e7,cash:4e7,revenue:5e7,...extra}}");
assert(run("fdSaleQuote(salePlayer(),saleBuyer(),[],80).fee>fdSaleQuote(salePlayer(),saleBuyer(),[{id:2,pos:'ST',ability:78},{id:3,pos:'ST',ability:77}],80).fee"));
assert(run("fdSaleQuote(salePlayer(),saleBuyer({budget:7e6}),[],80).fee===7e6"));
assert.equal(run("fdSaleQuote(salePlayer(),saleBuyer({budget:1e6}),[],80)"),null);
assert.equal(run("fdSaleQuote(salePlayer(),saleBuyer({ban:1}),[],80)"),null);
assert.equal(run("fdSaleQuote(salePlayer(),saleBuyer(),[],51)"),null);
assert.equal(run("fdSaleQuote(salePlayer(),saleBuyer(),Array.from({length:28},()=>({pos:'CB'})),80)"),null);
assert.equal(run("fdSaleQuote(salePlayer(),saleBuyer(),[{id:2,pos:'ST',ability:95},{id:3,pos:'ST',ability:94}],80)"),null);
assert(run("(()=>{const p=salePlayer(),b=saleBuyer(),raw=JSON.stringify([p,b]);const a=fdSaleQuote(p,b,[],80),z=fdSaleQuote(p,b,[],80);return JSON.stringify(a)===JSON.stringify(z)&&JSON.stringify([p,b])===raw})()"));
console.log('Distinct sale bids, buyer need, solvency, willingness and deterministic quote tests passed');

run(slice(html,'function fdSaleCounterLimit(','function fdSaleOptions('));
assert(run("(()=>{const p=salePlayer(),b=saleBuyer(),q=fdSaleQuote(p,b,[],80);return fdSaleCounterLimit(p,b,q)>q.fee&&fdSaleCounterLimit(p,b,q)<=p.value*1.30})()"));
assert(run("(()=>{const p=salePlayer(),b=saleBuyer({budget:7e6}),q=fdSaleQuote(p,b,[],80);return fdSaleCounterLimit(p,b,q)===q.fee})()"));
assert(run("(()=>{const p=salePlayer(),b=saleBuyer(),q=fdSaleQuote(p,b,[],80);return fdSaleCounterCheck(p,b,q,q.fee)&&fdSaleCounterCheck(p,b,q,fdSaleCounterLimit(p,b,q))&&!fdSaleCounterCheck(p,b,q,fdSaleCounterLimit(p,b,q)+1000)})()"));
assert(run("(()=>{const p=salePlayer(),b=saleBuyer(),q=fdSaleQuote(p,b,[],80);return !fdSaleCounterCheck(p,b,q,NaN)&&!fdSaleCounterCheck(p,b,q,q.fee-1000)&&!fdSaleCounterCheck(p,b,q,q.fee+1)})()"));
assert(run("(()=>{const p=salePlayer(),b=saleBuyer(),q=fdSaleQuote(p,b,[],80);return !fdSaleCounterCheck(p,{...b,id:3},q,q.fee+1000)})()"));
assert(run("(()=>{const p=salePlayer(),b=saleBuyer(),q=fdSaleQuote(p,b,[],80),raw=JSON.stringify([p,b,q]);fdSaleCounterLimit(p,b,q);fdSaleCounterCheck(p,b,q,q.fee);return JSON.stringify([p,b,q])===raw})()"));
console.log('Sale counteroffer caps, validation, no mutation and buyer identity passed');

run(slice(html,'function fdMarketNameKey(','let fdMarketPageSize='));
assert(run("fdMarketNameMatches('Çağlar Söyüncü','caglar soyuncu')"));
assert(run("fdMarketNameMatches('İlkay Gündoğan','gundogan ilkay')"));
assert(run("fdMarketNameMatches('João Félix','joao felix')"));
assert(run("fdMarketNameMatches('Martin Ødegaard','odegaard')"));
assert(!run("fdMarketNameMatches('Martin Ødegaard','martin xyz')"));
assert(run("fdMarketPageInfo(0,9,50).index===0&&fdMarketPageInfo(0,9,50).from===0"));
assert(run("fdMarketPageInfo(101,9,50).index===2&&fdMarketPageInfo(101,9,50).from===101&&fdMarketPageInfo(101,9,50).to===101"));
assert(run("fdMarketPageInfo(100,-1,25).index===0&&fdMarketPageInfo(100,-1,25).count===4"));
assert(run("fdMarketSortRows([{id:3,value:50,age:20},{id:1,value:50,age:20},{id:2,value:100,age:20}],'age').map(p=>p.id).join()==='2,1,3'"));
console.log('Accent-insensitive player search, stable sort and bounded pagination passed');

// Shot and coaching helpers already loaded by the initial match-engine slice.
run('function fdActive(s){return s.line.map(id=>s.players[id]).filter(p=>p&&!p.red&&!p.injury)}');
assert(run('fdShotLocation("penalty",.75,5,10,0).x===88&&fdShotLocation("penalty",.75,5,10,0).y===50'));
assert(run('(()=>{const p={id:1,name:"P"},a={id:2,name:"A"},s={id:1,mine:true},m={minute:10,sides:[s]};fdRecordShot(m,s,p,a,"open",.2,true,false);return p.xg===.2&&a.xa===.2&&m.shotLog.length===1&&!m.shotLog[0].goal})()'));
assert(run('fdMatchRating({minutes:0},0)===null&&fdMatchRating({minutes:90,goals:2},1)>fdMatchRating({minutes:90,red:1},-1)'));
assert(run('fdMatchRating({minutes:90,goals:20},3)===10'));
assert(run('(()=>{const s={mine:false,goals:0,line:[1,2,3,4,5,6,7,8,9,10,11],players:Object.fromEntries(Array.from({length:11},(_,i)=>[i+1,{fitness:80}]))};return fdScoreResponse(s,{goals:2},71).tactic==="attack"&&fdScoreResponse({...s,mine:true},{goals:2},71)===null})()'));
assert(run('(()=>{const p={};fdLeagueExposureStep(p,1,90);fdLeagueExposureStep(p,1,0);fdLeagueExposureStep(p,2,20);return p.fdLeagueSample.games===1&&p.fdLeagueSample.minutes===20&&p.fdLeagueSample.club===2})()'));
assert(run('fdMarketExposure({...star,club:1,fdMinutes:4000,fdLeagueSample:{club:1,games:12,minutes:90}},12)<.1'));
const cupSrc=fs.readFileSync('public/competitions.js','utf8');
run(slice(cupSrc,'function fdShootout(','function fdCupMatch('));
run('function shootSide(id){const players=Object.fromEntries(Array.from({length:11},(_,i)=>[i+1,{id:i+1,name:"P"+i,pos:i===0?"GK":"ST",finishing:12,ability:70}]));return {id,line:Object.keys(players).map(Number),players,setpieces:{penalty:5}}}');
assert(run('(()=>{let i=0,q=fdShootout([shootSide(1),shootSide(2)],()=>i++%2===0?0:1);return q.winner===1&&q.scores[0]===3&&q.scores[1]===0&&q.kicks.length===6&&q.kicks[0].name==="P4"})()'));
assert(run('(()=>{let i=0,q=fdShootout([shootSide(1),shootSide(2)],()=>i++<10?0:i%2===0?1:0);return q.kicks.length>=12&&q.winner>0&&!q.capped})()'));
assert(run('(()=>{const q=fdShootout([shootSide(1),shootSide(2)],()=>0);return q.capped&&q.kicks.length===60&&q.scores[0]===30&&q.scores[1]===30})()'));
console.log('Matchday analytics, rating, league exposure, tactical reactions and shootout invariants passed');

const studioSrc=fs.readFileSync('public/world-depth.js','utf8');
run(slice(studioSrc,'const fdStudioMajor=','let fdStudioView='));
assert(run('fdStudioNextBoundary(40)===45&&fdStudioNextBoundary(75)===90&&fdStudioNextBoundary(0)===15'));
assert(run('fdStudioImportant([{kind:"yellow"},{kind:"goal"}],1)&&!fdStudioImportant([{kind:"goal"},{kind:"yellow"}],1)'));
assert(run('(()=>{const m={sides:[{id:1,mine:true},{id:2}],events:[{minute:3,kind:"injury",team:1},{minute:4,kind:"goal",team:2},{minute:4,kind:"red",team:2},{minute:4,kind:"red",team:1}]},raw=JSON.stringify(m);return fdAutoPauseEvent(m,1,"own").team===1&&fdAutoPauseEvent(m,1,"major").kind==="goal"&&fdAutoPauseEvent(m,1,"off")===null&&fdAutoPauseEvent(m,4,"major")===null&&JSON.stringify(m)===raw})()'));

assert(run('fdStudioRisk({id:1,fitness:50,yellow:1})==="Kritik kondisyon"&&fdStudioRisk({id:1,fitness:90,red:true})==="Kırmızı kart"'));
assert(run('fdStudioShare(0,0)===50&&fdStudioShare(3,1)===75'));
assert(run('fdStudioRate(0,0)===null&&fdStudioRate(0,4)===0&&fdStudioRate(3,4)===75&&fdStudioRate(5,4)===null&&fdStudioRate(-1,5)===null'));
assert(run('(()=>{const s={passes:10,completed:7,shots:5,onTarget:2,tackles:3,saves:4},before=JSON.stringify(s),q=fdStudioAdvanced(s);return q.passRate===70&&q.shotRate===40&&q.tackles===3&&q.saves===4&&JSON.stringify(s)===before&&fdStudioAdvanced({}).passRate===null})()'));

assert(run('(()=>{const s={line:[1,null],slots:["ST","CB"],goals:1,players:{1:{id:1,name:"A",pos:"ST",fitness:65,minutes:60,used:true},2:{id:2,name:"B",pos:"ST",fitness:100,minutes:0},3:{id:3,name:"C",pos:"CB",fitness:45,minutes:30,used:true}}},o={goals:0},raw=JSON.stringify(s),all=fdStudioParticipantRows(s,o,"all","fitness");return all.map(r=>r.id).join(",")==="3,1,2"&&fdStudioParticipantRows(s,o,"pitch").length===2&&fdStudioParticipantRows(s,o,"bench")[0].id===2&&fdStudioParticipantRows(s,o,"off")[0].id===3&&fdStudioParticipantRows(s,o,"rating").length===2&&fdStudioParticipantRows(s,o,"all","rating").at(-1).id===2&&JSON.stringify(s)===raw})()'));

console.log('Match Studio: highlight boundaries, event filter, live status and comparison bars passed');

const correctionSrc=fs.readFileSync('public/world-engine.js','utf8');
run(slice(correctionSrc,'function fdIdentityKey(','function facilities('));
assert(run('fdVerifiedPosition("Victor Osimhen").pos==="ST"&&fdVerifiedPosition("Roland Sallai").pos==="RB"'));
assert(run('position("Centre-Forward",1)==="ST"&&position("Right Winger",2)==="RW"&&position("Defensive Midfield",4)==="DM"'));
assert(run('(()=>{const p={name:"Victor Osimhen",dataSource:"real-source",pos:"RW",ability:73,potential:80};fdCorrectSourcePosition(p,false);return p.pos==="ST"&&p.ability===73})()'));
run(slice(tactic,'function fdNaturalScore(','score=fdGrade;'));
assert(run('fdGrade({pos:"ST",ability:86,fitness:85},"ST","best")>fdGrade({pos:"RW",ability:92,fitness:100},"ST","best")'));
console.log('Verified position mapping and natural-first XI selection passed');

assert(run('fdVerifiedPosition("V. Osimhen","Q25253293").pos==="ST"&&fdVerifiedPosition("R. Sallai","Q18217954").pos==="RB"'));
assert(run('fdVerifiedPosition("Victor Osimhen","Q99999999")===null&&fdVerifiedPosition("Osimhen")===null&&fdVerifiedPosition("Osimhen","","1998-12-29").pos==="ST"'));
console.log('Stable player identifiers and ambiguity guards passed');

run(slice(tactic,'function fdPinMove(','function fdSelect('));
assert(run('JSON.stringify(fdPinMove(null,[1,2,3],["ST","CM","CB"],1,8,()=>true))==="[null,8,null]"'));
assert(run('JSON.stringify(fdPinMove([1,null,3],[1,2,3],["ST","CM","CB"],1,1,()=>true))==="[2,1,3]"'));
assert(run('JSON.stringify(fdPinMove([1,null,3],[1,2,3],["ST","CM","CB"],1,1,()=>false))==="[null,1,3]"'));
run(slice(src,'function fdLiveSubChoices(','function fdLiveOutLabel('));
assert(run('(()=>{const [m,s]=fixture({fitness:45},{ability:84},65);return fdLiveSubChoices(s,0)[0].id===2&&fdLiveSubChoices(s,0)[0].gain>0})()'));
assert(run('(()=>{const [m,s]=fixture({red:1},{},65);return fdLiveSubChoices(s,0).length===0})()'));
assert(run('(()=>{const [m,s]=fixture({fitness:45,minutes:65},{ability:84},65);m.sides=[s,{id:99,goals:1}];s.goals=0;const raw=JSON.stringify([m,s]),rows=fdLiveDecisionRows(m,s);return rows.length===1&&rows[0].inId===2&&rows[0].reasons.includes("Yorgunluk")&&JSON.stringify([m,s])===raw})()'));
assert(run('(()=>{const [m,s]=fixture({injury:1},{},10);m.sides=[s];if(fdLiveDecisionRows(m,s)[0]?.reasons[0]!=="Sakatlık")return false;s.subs=5;return fdLiveDecisionRows(m,s).length===0})()'));
assert(run('(()=>{const [m,s]=fixture({red:1},{},70);m.sides=[s];return fdLiveDecisionRows(m,s).length===0})()'));

console.log('Partial manual pins and legal live substitution ranking passed');

 // Global attribute generation: real-world identity is not a measured skill rating.
 run("const attrGroups={'Teknik':['Bitiricilik','Pas','İlk kontrol','Top sürme','Orta','Uzaktan şut','Top kapma','Markaj','Kafa vuruşu','Teknik','Duran top'],'Zihinsel':['Karar alma','Pozisyon alma','Oyun görüşü','Soğukkanlılık','Konsantrasyon','Çalışkanlık','Takım oyunu','Liderlik','Cesaret','Öngörü'],'Fiziksel':['Hız','Hızlanma','Dayanıklılık','Güç','Çeviklik','Denge','Sıçrama'],'Kalecilik':['Refleks','Top tutma','Bire bir','Hava hakimiyeti','Ayakla oyun','Çıkışlar']};");
 run('function clamp(v,a,b){return Math.max(a,Math.min(b,v))}');
 run('function testRating(pos,key="Q999999",age=25,evidence=null){return fdInitialPlayerModel({pos,sourceKey:key,name:"Test",birthDate:"2000-01-01",age},{quality:80},evidence)}');
 assert(run('JSON.stringify(testRating("ST"))===JSON.stringify(testRating("ST"))'));
 assert(run('JSON.stringify(testRating("ST").attrs)!==JSON.stringify(testRating("ST","Q999998").attrs)'));
 assert(run('(()=>{const g=testRating("GK").attrs;return g.Refleks>g.Bitiricilik&&g["Top tutma"]>g["Top sürme"]})()'));
 assert(run('(()=>{const a=testRating("ST").attrs;return a.Bitiricilik>a.Markaj&&a.Bitiricilik>a.Refleks})()'));
 assert(run('(()=>{const a=testRating("CB").attrs;return a.Markaj>a.Bitiricilik&&a["Top kapma"]>a.Orta})()'));
 assert(run('(()=>{const a=testRating("RW").attrs;return a.Hız>a.Markaj&&a["Top sürme"]>a["Top kapma"]})()'));
 assert(run('testRating("ST","Q999999",20).potential-testRating("ST","Q999999",20).ability>testRating("ST","Q999999",32).potential-testRating("ST","Q999999",32).ability'));
 assert(run('testRating("RW","Q999999",25,{apps:30,goals:20,assists:10}).ability>testRating("RW").ability'));
 assert(run('testRating("RW","Q999999",25,{apps:0,goals:null,assists:null}).ability===testRating("RW").ability'));
 assert(run('["GK","CB","LB","RB","DM","CM","AM","LW","RW","LM","RM","ST"].every(pos=>{let p=testRating(pos);return Object.keys(p.attrs).length===34&&Object.values(p.attrs).every(v=>Number.isInteger(v)&&v>=1&&v<=20)&&p.potential>=p.ability})'));
 assert(run('position("Left Wing-Back",0)==="LB"&&position("Right Midfielder",0)==="RM"&&position("Innenverteidiger",1)==="CB"'));
 console.log('Global player model: stable identity, role separation, age, evidence and bounded attributes passed');

// Club names can use different localized spellings or organizational affixes.
run(slice(correctionSrc,'function normalized(','function estimateClub('));
assert(run('fdClubNameKey("FC Bayern München")==="bayernmunchen"&&fdClubNameKey("Fenerbahçe SK")==="fenerbahce"'));
assert(run('(()=>{const defs=[["Example", "England",1,80],["Example","England",2,60],["Example","Other",1,90]];return fdKnownClubPrior({name:"Example FC",country:"England",tier:2},defs)[3]===60})()'));
assert(run('fdKnownClubPrior({name:"Example FC",country:"England",tier:3},[["Example","England",1,80]])===null'));
assert(run('fdKnownClubPrior({name:"Example CF",country:"England",tier:1},[["Example FC","England",1,80],["Example SC","England",1,60]])===null'));
assert(run('fdKnownClubPrior({name:"Localized",officialName:"Example FC",country:"England",tier:1},[["Example FC","England",1,80]])[3]===80'));
run(slice(correctionSrc,'function fdProfileAttributeRows(','function fdProfileAttributeDesk('));
assert(run('(()=>{const p={pos:"ST",attrs:{"Bitiricilik":19,"Markaj":20,"Soğukkanlılık":16,"İlk kontrol":14,"Kafa vuruşu":12,"Öngörü":null}};const a=fdProfileKeyAttributes(p);return a.length===4&&a[0].name==="Bitiricilik"&&!a.some(r=>r.name==="Markaj")})()'));
assert(run('(()=>{const a=fdProfileAttributeRows({attrs:{Pas:0,Markaj:21,Bitiricilik:15}},"Teknik");return a.find(r=>r.name==="Pas").value===null&&a.find(r=>r.name==="Markaj").value===null&&a.find(r=>r.name==="Bitiricilik").value===15})()'));
console.log('Global club identity and read-only attribute dossier passed');

// Bounded shortlist must be identical to a complete sort, including deterministic ties.
assert(run('(()=>{const all=Array.from({length:2500},(_,i)=>({p:{id:i+1},score:(i*73)%31,fee:(i*19)%13,wage:800}));const top=[];for(const x of all)fdRecruitShortlist(top,x);return top.length===48&&JSON.stringify(top)===JSON.stringify(all.slice().sort(fdRecruitCompare).slice(0,48))})()'));
assert(run('(()=>{const top=[];for(const id of [8,5,2,1,4])fdRecruitShortlist(top,{p:{id},score:10,fee:100},3);return top.map(x=>x.p.id).join(",")==="1,2,4"})()'));
assert(run('(()=>{const top=[];fdRecruitShortlist(top,{p:{id:2},score:2,fee:100});return top.length===1&&top[0].p.id===2})()'));
console.log('Bounded AI transfer shortlist preserves complete-sort ranking and tie breaks');
run(slice(correctionSrc,'function fdCatalogEvidenceSummary(','function sourceCatalog('));
assert(run('(()=>{const x=fdCatalogEvidenceSummary([{clubs:[{players:[{priorLeague:{apps:8}},{priorLeague:{apps:1}},{}]}]},{clubs:[{players:[{priorLeague:{apps:20}}]}]}]);return x.players===4&&x.records===3&&x.usable===2})()'));
assert(run('fdCatalogEvidenceSummary([]).players===0'));
console.log('Global evidence coverage distinguishes records, usable samples and missing data');

// Financial policy is optional for solo careers and does not affect shared or legacy worlds.
assert(run('fdRecruitPolicyActive({worldVersion:5,fdRecruitPolicy:1})&&!fdRecruitPolicyActive({worldVersion:5,fdRecruitPolicy:1,fdShared:true})&&!fdRecruitPolicyActive({worldVersion:5})&&!fdRecruitPolicyActive({worldVersion:4,fdRecruitPolicy:1})'));
assert(run('(()=>{const c=economyFixture(),before=JSON.stringify(c),p=fdRecruitFinancialPlan(c,3e7,2e6);return p.mode==="growth"&&p.feeLimit<=c.budget&&p.wageHeadroom>0&&JSON.stringify(c)===before})()'));
assert(run('fdRecruitFinancialPlan(economyFixture({cash:2e6}),3e7,2e6).feeLimit===0'));
assert(run('fdRecruitFinancialPlan(economyFixture({debt:1.4e8}),3e7,2e6).mode==="cautious"'));
assert(run('(()=>{const p=fdRecruitFinancialPlan(economyFixture(),7e7,2e6,1e7,1e7);return p.mode==="cautious"&&p.wageHeadroom===0&&!fdRecruitPlanAllows(p,0,800)})()'));
assert(run('(()=>{const p=fdRecruitFinancialPlan(economyFixture(),3e7,2e6);return fdRecruitPlanAllows(p,1e6,1000)&&!fdRecruitPlanAllows(p,p.feeLimit+1,1000)&&!fdRecruitPlanAllows(p,0,p.wageHeadroom/12+1)&&!fdRecruitPlanAllows(p,NaN,1000)})()'));
assert(run('(()=>{const p=fdRecruitFinancialPlan(economyFixture(),3e7,2e6,0,0),q=fdRecruitFinancialPlan(economyFixture(),3e7,2e6,5e6,2e7);return q.wageHeadroom<p.wageHeadroom&&q.q.reserve>=p.q.reserve})()'));
assert(run('fdRecruitPlanBonus({mode:"growth"},{ability:70,potential:92,age:21},{baseline:65,missing:0})>fdRecruitPlanBonus({mode:"growth"},{ability:70,potential:72,age:29},{baseline:65,missing:0})'));
console.log('World AI financial strategy: optional scope, solvency, wages, commitments and youth preference passed');
assert(run('(()=>{const p=fdRecruitFinancialPlan(economyFixture({budget:0}),3e7,2e6);return p.feeLimit===0&&fdRecruitPlanAllows(p,0,1000)&&!fdRecruitPlanAllows(p,100,1000)})()'));

// Contract-aware seller pricing: no mutation, monotonic expiry, bounded premiums, legacy/shared opt-out.
run(slice(correctionSrc,'function fdMarketPricingActive(','const fdLegacyAsking='));
run('function pricePlayer(extra={}){return {id:1,club:1,ability:84,potential:90,value:20000000,contract:3,age:23,fdSeasonExposure:.75,...extra}};function priceClub(extra={}){return {quality:77,revenue:100000000,cash:50000000,debt:30000000,stats:{p:0},...extra}}');
assert(run('fdMarketPricingActive({worldVersion:5,fdMarketPricing:1})&&!fdMarketPricingActive({worldVersion:5,fdMarketPricing:1,fdShared:true})&&!fdMarketPricingActive({worldVersion:5})'));
assert(run('fdSellerQuote(pricePlayer({club:0}),priceClub(),1).fee===0'));
assert(run('fdSellerQuote(pricePlayer({contract:4}),priceClub(),1).fee>fdSellerQuote(pricePlayer({contract:1}),priceClub(),40).fee'));
assert(run('(()=>{const p=pricePlayer({contract:1}),c=priceClub();let last=Infinity;for(let w=1;w<=52;w++){const q=fdSellerQuote(p,c,w);if(q.fee>last)return false;last=q.fee}return true})()'));
assert(run('fdSellerQuote(pricePlayer({fdSeasonExposure:.95}),priceClub(),1).fee>fdSellerQuote(pricePlayer({fdSeasonExposure:.05}),priceClub(),1).fee'));
assert(run('fdSellerQuote(pricePlayer(),priceClub({debt:180000000,cash:1000000}),1).fee<fdSellerQuote(pricePlayer(),priceClub(),1).fee'));
assert(run('(()=>{const p=pricePlayer(),c=priceClub(),before=JSON.stringify([p,c]);const a=fdSellerQuote(p,c,1),b=fdSellerQuote(p,c,1);return JSON.stringify(a)===JSON.stringify(b)&&JSON.stringify([p,c])===before&&p.value===20000000})()'));
assert(run('(()=>{for(const contract of [0,1,2,3,5,10])for(const ability of [28,55,95])for(const debt of [0,3e8]){const p=pricePlayer({contract,ability,potential:98}),q=fdSellerQuote(p,priceClub({debt}),1);if(!Number.isFinite(q.fee)||q.fee<p.value*.38||q.fee>p.value*1.60)return false}return true})()'));
console.log('Contract-aware market: scope, expiry, importance, distress, deterministic bounded quotes and free agents passed');
run(slice(studioSrc,'function fdPitchXY(','function fdMotionTransform('));
assert(run('[1000,9999,10000,24999,25000,54999,55000,100000].map(fdVenueClass).join(",")==="local,local,city,city,arena,arena,grand,grand"'));
assert(run('(()=>{const c=economyFixture(),before=JSON.stringify(c),v=fdVenueInfo(c);return v.capacity>=1000&&v.attendance<=v.capacity&&v.occupancy>=0&&v.occupancy<=100&&before===JSON.stringify(c)})()'));
assert(run('(()=>{const c=economyFixture();c.fdCommercial=fdCommercialDefaults(c);c.fdCommercial.capacity=55000;return fdVenueInfo(c).scene==="grand"&&fdVenueInfo(c).capacity===55000})()'));
assert(run('fdVenueInfo(null).capacity===null'));
assert(run('(()=>{const s={id:1,home:true,slots:["GK","CB","CM","ST"],tactic:"balanced"},a=fdMotionCoordinates({minute:10,visual:{team:1,x:0,y:0}},s,0),b=fdMotionCoordinates({minute:10,visual:{team:2,x:100,y:100}},s,0);return a[0]===b[0]&&a[1]<b[1]})()'));
assert(run('(()=>{for(const home of [true,false])for(const tactic of ["attack","balanced","defense"])for(const pos of ["GK","CB","LB","RB","DM","CM","AM","LM","RM","LW","RW","ST"])for(const x of [0,50,100])for(const y of [0,50,100]){const s={id:1,home,tactic,slots:[pos]},m={minute:27,visual:{team:1,x,y}},a=fdMotionCoordinates(m,s,0),b=fdMotionCoordinates(m,s,0);if(a[0]<8||a[0]>112||a[1]<8||a[1]>72||JSON.stringify(a)!==JSON.stringify(b))return false}return true})()'));
console.log('Stadium class boundaries, read-only estimates, expansion and deterministic role motion passed');

// Cinematic moments derive only from the current recorded match, including opponent goals.
run(slice(studioSrc,'function fdMatchMoment(','function fdMomentCard('));
run('function fdMomentFixture(extra={}){return {minute:30,finished:false,sides:[{id:1,name:"Home",goals:0},{id:2,name:"Away",goals:1}],events:[],visual:{kind:"possession",team:1},...extra}}');
assert(run('fdMatchMoment(fdMomentFixture()).kind==="neutral"'));
assert(run('fdMatchMoment(fdMomentFixture({visual:{kind:"shot",team:2}})).detail==="Away"'));
assert(run('fdMatchMoment(fdMomentFixture({visual:{kind:"goal",team:2}})).kind==="neutral"'));
assert(run('(()=>{const m=fdMomentFixture({events:[{kind:"goal",minute:29,team:2,player:"Scorer"}]});const before=JSON.stringify(m),q=fdMatchMoment(m);return q.kind==="goal"&&q.detail.includes("Away")&&q.detail.includes("Scorer")&&q.detail.includes("0 – 1")&&JSON.stringify(m)===before})()'));
assert(run('fdMatchMoment(fdMomentFixture({minute:34,events:[{kind:"goal",minute:30,team:2}]})).kind==="neutral"'));
assert(run('fdMatchMoment(fdMomentFixture({events:[{kind:"goal",minute:31,team:1}]})).kind==="neutral"'));
assert(run('fdMatchMoment(fdMomentFixture({minute:45,visual:{kind:"shot",team:1}})).title==="DEVRE ARASI"'));
assert(run('fdMatchMoment(fdMomentFixture({minute:90,finished:true})).title==="MAÇ SONU"'));
console.log('Cinematic match moments: actual goal events, shot state, stale and future events, boundaries and read-only rendering passed');

// Stable club illustration and match color discrimination, independent of standings or finances.
run(slice(html,'const fdClubPalettes=','function fdClubBadge('));
assert(run('(()=>{const clubs=Array.from({length:932},(_,i)=>({id:i+1,sourceKey:"club-source-"+i,name:"Example Club "+i}));return clubs.every(c=>JSON.stringify(fdClubIdentity(c))===JSON.stringify(fdClubIdentity({...c,tier:2,rep:90,cash:1})))})()'));
assert(run('(()=>{const clubs=Array.from({length:200},(_,i)=>({id:i+1,name:"Example "+i}));for(const a of clubs.slice(0,100))for(const b of clubs.slice(100)){const p=fdMatchPalette(a,b);if(fdColorDistance(p.home,p.away)<100)return false}return true})()'));
console.log('Illustrative club identity and 10000 deterministic match color pairs passed');

// Fictional weather stays fixed for a fixture, never consumes simulation randomness or writes state.
assert(run('(()=>{const m={year:2026,week:12,a:1,b:2,minute:0},before=JSON.stringify(m),w=fdWeatherScene(m);return JSON.stringify(w)===JSON.stringify(fdWeatherScene({...m,minute:90,finished:true}))&&JSON.stringify(m)===before})()'));
assert(run('(()=>{const all=new Set();for(let i=1;i<=932;i++)for(const week of [3,17,30,48]){const w=fdWeatherScene({year:2026,week,a:i,b:i+1});if(!["clear","cloud","rain"].includes(w.sky)||!["day","dusk","night"].includes(w.light)||w.surface!==(w.sky==="rain"?"wet":"dry"))return false;all.add(w.sky+":"+w.light)}return all.size===9})()'));
assert(run('fdWeatherLayer({sky:"clear"})===""&&fdWeatherLayer({sky:"rain"}).includes("pointer-events")'));
console.log('Fictional matchday weather: fixture stability, nine combinations, 3728 synthetic fixtures and decorative layer passed');

// Adaptive opponent is fixture-local and cannot override human instructions.
run(slice(src,'function fdCoachSnapshot(','function fdScoreAdjust('));
run('function coachFixture(n=11,fitness=80,goals=0,mine=false){return {id:1,mine,goals,tactic:"balanced",instructions:{press:"normal",tempo:"normal",width:"normal"},team:{line:"normal",build:"mixed"},line:Array.from({length:n},(_,i)=>i+1),players:Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{fitness}]))}}');
assert(run('fdAdaptiveCoachPlan(coachFixture(11,80,0,true),coachFixture(),80)===null'));
assert(run('fdAdaptiveCoachPlan(coachFixture(),coachFixture(11,80,1),70).tactic==="attack"'));
assert(run('fdAdaptiveCoachPlan(coachFixture(11,50),coachFixture(11,80,1),70).press==="low"'));
assert(run('fdAdaptiveCoachPlan(coachFixture(9,80),coachFixture(11,80,1),80).tactic==="defense"'));
assert(run('fdAdaptiveCoachPlan(coachFixture(11,80,2),coachFixture(),75).line==="deep"'));
assert(run('fdAdaptiveCoachPlan(coachFixture(11,80),coachFixture(10,80),40).width==="high"'));
assert(run('(()=>{const s=coachFixture(),o=coachFixture(11,80,1),m={minute:70,events:[]};fdAdaptiveCoachAdjust(m,s,o);if(s.tactic!=="attack"||m.events.length!==1)return false;o.goals=0;m.minute=71;m.events.push({minute:70,kind:"goal"});fdAdaptiveCoachAdjust(m,s,o);if(s.tactic!=="attack")return false;m.minute=80;fdAdaptiveCoachAdjust(m,s,o);return s.tactic==="balanced"&&s.instructions.tempo==="normal"&&s.team.line==="normal"&&m.events.length===3})()'));
assert(run('(()=>{const s=coachFixture(9),o=coachFixture(),m={minute:8,events:[{minute:7,kind:"red"}]};fdAdaptiveCoachAdjust(m,s,o);return s.tactic==="defense"&&s.fdCoachLastChange===8})()'));
console.log('Adaptive coach: human protection, fatigue, score, manpower, cooldown, restore and early red cards passed');

// Use production position compatibility and formation definitions for the formation solver.
const formationRoles=fs.readFileSync('public/football-depth.js','utf8');
run(slice(html,'const formationMap=','const modes='));
run(slice(tactic,'Object.assign(formationMap,','function fdFitColor('));
run(slice(formationRoles,'const fdRoleDefs=','function fdSetRole('));
run('function shapeFixture(positions,formation="4-3-3"){return {id:1,mine:false,goals:0,formation,slots:formationMap[formation].slice(),line:positions.map((_,i)=>i+1),players:Object.fromEntries(positions.map((pos,i)=>[i+1,{id:i+1,pos,fitness:80}])),roles:formationMap[formation].map((pos,i)=>fdSlotRole(null,formation,i,pos)),subs:2,bench:[99],subWindows:1}}');
assert(run('(()=>{let count=0;for(const positions of Object.values(formationMap))for(const start of Object.keys(formationMap))for(const target of Object.keys(formationMap)){const s=shapeFixture(positions,start),before=JSON.stringify(s),q=fdFormationPlan(s,target);count++;if(JSON.stringify(s)!==before)return false;if(q&&(q.line.length!==11||new Set(q.line).size!==11||q.line[0]!==1||q.line.some((id,i)=>!s.line.includes(id)||fit(q.slots[i],s.players[id])<.5||!fdRoleDefs[q.roles[i].role].pos.includes(q.slots[i]))))return false}return count===1000})()'));
assert(run('(()=>{const s=shapeFixture(formationMap["4-4-2"]),m={minute:70,events:[]};if(!fdFormationResponse(m,s,{goals:1})||s.formation!=="4-4-2"||s.subs!==2||s.subWindows!==1||s.bench[0]!==99)return false;m.minute=85;return !fdFormationResponse(m,s,{goals:1})&&m.events.length===1})()'));
assert(run('(()=>{const s=shapeFixture(formationMap["4-3-3"]);s.players[2].red=1;return fdFormationPlan(s,"4-4-2")===null})()'));
assert(run('(()=>{const s=shapeFixture(formationMap["4-3-3"]);s.players[2].injury=1;return fdFormationPlan(s,"4-4-2")===null})()'));
assert(run('fdFormationPlan({...shapeFixture(formationMap["4-3-3"]),mine:true},"4-4-2")===null'));
console.log('Formation intelligence: 1000 solver combinations, legal roles, substitution protection and anti-oscillation passed');

// The tactical matchup model is bounded, read-only and dependent on actual opposition.
run('function tacticalFixture(key,condition=80,passing=12,wide=4,target=true){return {...fdPhilosophies[key],condition,passing,wide,target}}');
assert(run('Object.keys(fdPhilosophies).length===7&&Object.values(fdPhilosophies).every(p=>fdPhilosophyName({tactic:p.tactic,instructions:p,team:p})===p.name)'));
assert(run('fdPhilosophyName({tactic:"attack",instructions:{press:"low",tempo:"low",width:"high"},team:{line:"deep",build:"short"}})==="Özel taktik"'));
assert(run('fdTacticalEdge(tacticalFixture("gegen",90),tacticalFixture("tiki")).possession>fdTacticalEdge(tacticalFixture("gegen",40),tacticalFixture("tiki")).possession'));
assert(run('fdTacticalEdge(tacticalFixture("tiki",80,15),tacticalFixture("block")).possession>fdTacticalEdge(tacticalFixture("tiki",80,15),tacticalFixture("gegen")).possession'));
assert(run('fdTacticalEdge(tacticalFixture("direct"),tacticalFixture("gegen")).quality>fdTacticalEdge(tacticalFixture("direct"),tacticalFixture("balanced")).quality'));
assert(run('fdTacticalEdge(tacticalFixture("wing",80,12,4),tacticalFixture("block")).chance>fdTacticalEdge(tacticalFixture("wing",80,12,0),tacticalFixture("block")).chance'));
assert(run('(()=>{let n=0;for(const a of Object.keys(fdPhilosophies))for(const b of Object.keys(fdPhilosophies))for(const c of [35,58,65,80,100])for(const pass of [4,10,18])for(const wide of [0,2,4,6])for(const target of [false,true]){const x=tacticalFixture(a,c,pass,wide,target),y=tacticalFixture(b),before=JSON.stringify([x,y]),q=fdTacticalEdge(x,y);if(Object.values(q).some(v=>!Number.isFinite(v))||Math.abs(q.possession)>.035||Math.abs(q.chance)>.035||Math.abs(q.quality)>.015||JSON.stringify([x,y])!==before)return false;n++}return n===5880})()'));
console.log('Tactical philosophy: seven presets, 5880 bounded matchup cases and squad/rival interactions passed');

// Opposition advice is a read-only ranking, not a probability or a lineup mutation.
run(slice(src,'function fdPrepSummary(','function fdOppositionPanel('));
run('function prepFixture(formation,ability,fitness,preset,passing){const p=fdPhilosophies[preset],s=shapeFixture(formationMap[formation],formation);for(const x of Object.values(s.players))Object.assign(x,{ability,fitness,passing,heading:14});return {...s,tactic:p.tactic,instructions:p,team:p}}');
assert(run('(()=>{let n=0;for(const shape of Object.keys(formationMap))for(const opp of Object.keys(fdPhilosophies))for(const ability of [40,65,90])for(const fitness of [45,65,90])for(const pass of [6,12,18]){const a=prepFixture(shape,ability,fitness,"balanced",pass),b=prepFixture("4-3-3",65,80,opp,12),before=JSON.stringify([a,b]),r=fdPrepRecommendations(a,b);if(r.length!==3||new Set(r.map(x=>x.key)).size!==3||r.some((x,i)=>!Number.isFinite(x.score)||i>0&&x.score>r[i-1].score)||JSON.stringify([a,b])!==before)return false;n++}return n===1890})()'));
assert(run('(()=>{const a=prepFixture("4-3-3",65,80,"balanced",12),b=prepFixture("4-3-3",65,80,"gegen",12);delete a.players[11];return fdPrepRecommendations(a,b).length===0&&fdPrepSummary(a).count===10})()'));
assert(run('(()=>{const a=prepFixture("4-3-3",65,80,"balanced",12);return fdPrepSummary(a).danger.every(p=>p.pos!=="GK")&&fdPrepSummary(a).fit===100})()'));
console.log('Opposition preparation: 1890 synthetic ranked reports, incomplete XI handling and read-only checks passed');

// Historical shot aggregation: stable order, exact interval boundaries, no invented old data.
const analyticsSource=fs.readFileSync('public/foundation.js','utf8');
run(slice(analyticsSource,'function fdShotAnalytics(','function fdShotTimeline('));
assert(run('fdShotAnalytics({a:1,b:2,detail:{shots:null}})===null'));
assert(run('(()=>{const d=fdShotAnalytics({a:1,b:2,detail:{shots:[]}});return d.series.every(s=>s.points.length===91&&s.total===0&&s.intervals.length===6)&&!d.partial})()'));
assert(run('(()=>{const r={a:1,b:2,detail:{shots:[{minute:90,team:2,xg:.5,on:true,goal:true},{minute:16,team:1,xg:.2},{minute:15,team:1,xg:.3,on:true},{minute:45,team:2,xg:.1},{minute:46,team:2,xg:.1},{minute:1,team:1,xg:.1}]}};const before=JSON.stringify(r),d=fdShotAnalytics(r),a=d.series[0],b=d.series[1];return JSON.stringify(r)===before&&Math.abs(a.total-.6)<1e-9&&Math.abs(b.total-.7)<1e-9&&a.intervals[0].shots===2&&a.intervals[1].shots===1&&b.intervals[2].shots===1&&b.intervals[3].shots===1&&b.intervals[5].goals===1&&a.points[15]===a.intervals[0].xg&&b.points[90]===b.total})()'));
assert(run('(()=>{const d=fdShotAnalytics({a:1,b:2,detail:{shots:[{minute:0,team:1,xg:.2},{minute:91,team:1,xg:.2},{minute:5,team:99,xg:.2},{minute:5,team:1,xg:NaN},{minute:5,team:1,xg:1.2},{minute:5,team:2,xg:.1}],shotsTruncated:true}});return d.partial&&d.skipped===5&&d.shots.length===1&&d.series[1].total===.1})()'));
console.log('Historical analytics: missing/empty data, interval boundaries, invalid records and read-only totals passed');

// Completed-pass allocation and minute-level occupancy are bounded, read-only outside telemetry.
run(slice(analyticsSource,'function fdTelemetrySummary(','function fdTelemetryPanel('));
run('function telemetryFixture(id,home,style,n){const s=shapeFixture(formationMap["4-3-3"]);s.id=id;s.home=home;s.team={build:style};s.line=s.line.map(x=>id*100+x);s.players=Object.fromEntries(s.line.map((pid,i)=>[pid,{id:pid,name:"Player "+i,pos:s.slots[i],red:i>=n?1:0}]));return s}');
assert(run('(()=>{for(const style of ["short","mixed","direct"])for(const n of [1,8,9,10,11])for(const length of [1,15,45,90]){const sides=[telemetryFixture(1,true,style,n),telemetryFixture(2,false,style,n)],m={sides,telemetry:{version:1,teams:{}}},before=JSON.stringify(sides);for(let minute=1;minute<=length;minute++){m.minute=minute;const s=sides[minute%2],active=fdActive(s);fdTelemetryZones(m,s);for(let j=0;j<8;j++)fdTelemetryPass(m,s,active[(j+minute)%active.length],active,j)}for(const s of sides){const t=m.telemetry.teams[s.id],d=fdTelemetrySummary(t);if(d.samples!==length*n||d.linked+d.unlinked!==d.completed||d.links.some(q=>q.from===q.to||!s.players[q.from]||!s.players[q.to]||s.players[q.from].red||s.players[q.to].red))return false}if(JSON.stringify(sides)!==before)return false}return true})()'));
assert(run('fdTelemetrySummary(null)===null'));
assert(run('(()=>{const m={telemetry:null};fdTelemetryPass(m,{},null,[],0);fdTelemetryZones(m,null);return m.telemetry===null})()'));
console.log('Pass telemetry: 60 synthetic match cases, count conservation, unavailable players and disabled capture passed');

// Replay frames preserve recorded outcomes and never write to a match report.
run(slice(analyticsSource,'function fdReplayShots(','let fdReplayView='));
assert(run('(()=>{const r={a:1,b:2,detail:{shots:[{minute:7,team:1,xg:.2,x:72,y:50},{minute:2,team:2,xg:.3,x:88,y:60},{minute:5,team:1,xg:.1,x:200,y:40},null]}},before=JSON.stringify(r);return fdReplayShots(r).map(q=>q.minute).join(",")==="2,7"&&JSON.stringify(r)===before&&fdReplayShots({detail:{shots:null}}).length===0})()'));
assert(run('(()=>{let n=0;for(const x of [0,25,50,72,83,88,89,100])for(const y of [0,25,49,50,51,75,100])for(const result of ["goal","on","off"]){const q={minute:45,team:1,x,y,xg:.1,goal:result==="goal",on:result!=="off"},before=JSON.stringify(q);let last=-Infinity;for(let i=0;i<=100;i++){const p=fdReplayFrame(q,i/100);if(!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<8||p.x>106||p.y<5||p.y>72||p.x<last-1e-8||p.result!==result||JSON.stringify(q)!==before)return false;last=p.x;n++}const end=fdReplayFrame(q,1);if(Math.abs(end.x-end.endX)>1e-8||Math.abs(end.y-end.endY)>1e-8)return false}return n===16968})()'));
console.log('Replay studio: 16968 schematic frames, bounded coordinates, outcome preservation and missing data passed');

// Possession sequence: each completed pass changes the carrier, loss terminates the buildup.
for(const build of ['short','mixed','direct'])for(const home of [true,false])assert(run('(()=>{let count=0;const build='+JSON.stringify(build)+',home='+JSON.stringify(home)+';for(const n of [1,8,9,10,11])for(const passing of [5,10,15,20])for(let j=1;j<=90;j++){const s=telemetryFixture(1,home,build,n),active=fdActive(s);for(const p of active)p.passing=passing;const m={minute:j,telemetry:{teams:{}}};let seed=(j*12345+passing*789+n*13)>>>0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const start=active[j%active.length],q=fdChainPasses(m,s,active,start,12,random),t=m.telemetry.teams[s.id];let prev=start.id;for(const [from,to] of q.links){if(from!==prev||from===to||!active.some(p=>p.id===to))return false;prev=to}if(q.carrier!==prev||q.completed!==q.links.length||q.completed>q.attempts||q.turnover&&q.attempts!==q.completed+1||q.attempts>(build==="short"?4:build==="direct"?2:3)||(s.completed||0)!==q.completed||(s.passes||0)!==q.attempts||(t?.completed||0)!==q.completed||active.reduce((a,p)=>a+(p.passes||0),0)!==q.attempts||active.reduce((a,p)=>a+(p.completed||0),0)!==q.completed||q.creator!==(q.links.at(-1)?.[0]??null))return false;const loc=fdChainShotLocation(s,q);if(loc.x<60||loc.x>92||loc.y<15||loc.y>85)return false;count++}return count===1800})()'));
assert(run('(()=>{const s=telemetryFixture(1,true,"short",11),m={minute:5,telemetry:{teams:{}}},a=fdActive(s),q=fdChainPasses(m,s,a,a[0],12,()=>1);return q.turnover&&q.attempts===1&&q.completed===0&&q.carrier===a[0].id&&q.creator===null})()'));
console.log('Possession engine: 10800 seeded sequences, carrier continuity, turnover termination, player/team conservation and shot bounds passed');

// Run full synthetic 90-minute matches in a separate context using production helpers.
const calibrationRoles=fs.readFileSync('public/football-depth.js','utf8');
const calibrationStudio=fs.readFileSync('public/world-depth.js','utf8');
const calibrationSetup="const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a,b)=>Math.floor(Math.random()*(b-a+1))+a;let S={worldVersion:5,fdShared:false,subAuto:true};let fit;\n"+
 slice(html,'const POS=','const modes=')+slice(tactic,'Object.assign(formationMap,','function fdFitColor(')+slice(tactic,'function fdAssignment(','function fdManual(')+slice(calibrationRoles,'const fdRoleDefs=','function fdSetRole(')+slice(calibrationRoles,'function fdMatchRole(','const fdRoleMatchSide=')+slice(calibrationRoles,'function fdStatInit(','const fdRoleReport=')+slice(calibrationStudio,'function fdPitchXY(','// Venue visuals')+slice(src,'function fdActive(','function fdApplyMatch(');
const calibrationTrial=new Function(calibrationSetup+`
return function trial(seed,style,ability,chain){
 let state=seed>>>0;const original=Math.random;Math.random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const side=(id,home,build,skill)=>{const slots=formationMap['4-3-3'],line=slots.map((_,i)=>id*100+i+1),players=Object.fromEntries(line.map((p,i)=>[p,{id:p,name:'P'+p,pos:slots[i],ability:skill,fitness:100,form:7,morale:80,finishing:12,passing:12,heading:12,tackling:12,setpiece:12,minutes:0,goals:0,assists:0,yellow:0,red:0,injury:0,started:true,used:true}]));return {id,home,mine:home,formation:'4-3-3',slots:slots.slice(),line,players,bench:[],roles:slots.map((p,i)=>fdSlotRole(null,'4-3-3',i,p)),subs:0,goals:0,shots:0,onTarget:0,xg:0,possession:0,fouls:0,yellows:0,reds:0,corners:0,tactic:'balanced',instructions:{press:'normal',tempo:'normal',width:'normal'},team:{build,line:'normal',tackle:'normal'},staff:65}};
 const m={minute:0,interactive:false,sides:[side(1,true,style,ability),side(2,false,'mixed',65)],ref:{strict:60},events:[],shotLog:[],telemetry:chain?{version:1,teams:{}}:null};
 try{fdRunMatch(m);return m}finally{Math.random=original}
}`)();
function calibrationAggregate(chain){
 const sum={passes:0,completed:0,shots:0,goals:0,xg:0};let n=0;
 for(const style of ['short','mixed','direct'])for(const ability of [50,65,80])for(let seed=1;seed<=30;seed++){
  const m=calibrationTrial(seed*7919,style,ability,chain);assert.equal(m.minute,90);assert(m.finished);n++;
  for(const s of m.sides){
   assert(s.completed<=s.passes&&s.goals<=s.onTarget&&s.onTarget<=s.shots&&Number.isFinite(s.xg));
   assert.equal(Object.values(s.players).reduce((v,p)=>v+(p.passes||0),0),s.passes);
   assert.equal(Object.values(s.players).reduce((v,p)=>v+(p.completed||0),0),s.completed);
   if(chain)assert.equal(m.telemetry.teams[s.id].completed,s.completed);
   for(const k of Object.keys(sum))sum[k]+=s[k]||0;
  }
 }
 return Object.fromEntries(Object.entries(sum).map(([k,v])=>[k,v/n]));
}
const calibrationOld=calibrationAggregate(false),calibrationNew=calibrationAggregate(true);
// Relative regression guard, NOT empirical real-football calibration.
for(const [k,tolerance] of [['passes',.06],['completed',.10],['shots',.15],['goals',.22],['xg',.18]])assert(Math.abs(calibrationNew[k]/calibrationOld[k]-1)<=tolerance,'Calibration deviation: '+k);
console.log('Full-match calibration: 270 legacy + 270 linked fixtures',calibrationOld,calibrationNew);

// Individual attributes: neutral missing values, bounded skill effects, ordered comparisons.
assert(run('fdPassDecision({},"mixed")===.65&&fdReceiverDecision({}, {}, 15)===1&&fdShotDecision({}).frequency===1&&fdShotDecision({}).quality===0&&fdPressDecision({})===1'));
assert(run('fdDecisionAttr({vision:NaN},"vision")===10&&fdDecisionAttr({vision:21},"vision")===10&&fdDecisionAttr({vision:null},"vision")===10'));
assert(run('(()=>{const low={passing:5,decision:5,vision:5,control:5,anticipation:5,positioning:5,composure:5,acceleration:5,workrate:5},high=Object.fromEntries(Object.keys(low).map(k=>[k,18]));return fdPassDecision(high,"mixed")>fdPassDecision(low,"mixed")&&fdReceiverDecision(high,high,15)>fdReceiverDecision(low,low,15)&&fdShotDecision(high).frequency>fdShotDecision(low).frequency&&fdShotDecision(high).quality>fdShotDecision(low).quality&&fdPressDecision(high)>fdPressDecision(low)})()'));
assert(run('(()=>{let n=0;for(const style of ["short","mixed","direct"])for(let i=1;i<=20;i++)for(let j=1;j<=20;j++){const p={passing:i,decision:j,vision:j,control:j,anticipation:j,positioning:j,composure:j,acceleration:j,workrate:j},before=JSON.stringify(p),a=fdPassDecision(p,style),b=fdReceiverDecision(p,p,15),c=fdShotDecision(p),d=fdPressDecision(p);if(a<.45||a>.95||b<.65||b>1.4||c.frequency<.8||c.frequency>1.22||Math.abs(c.quality)>.018||d<.65||d>1.4||!Object.values(c).every(Number.isFinite)||JSON.stringify(p)!==before)return false;n++}return n===1200})()'));
console.log('Individual decisions: 1200 attribute combinations, bounds, monotonic comparisons and missing-value neutrality passed');

// Dynamic movement: same attacking-direction targets for both teams, no state mutation.
assert(run('(()=>{const roles={GK:"GK",WB:"LB",IF:"LW",AF:"ST",F9:"ST",W:"RW",BBM:"CM",AP:"AM",DLP:"DM",AN:"DM",FB:"RB",BPD:"CB",TM:"ST",PF:"ST",CD:"CB"};let n=0;for(const [role,pos] of Object.entries(roles))for(const fitness of [35,60,85,100])for(const duty of ["defend","support","attack"])for(const attacking of [true,false])for(const minute of [0,15,30,45,60,75,90]){const s={home:true,slots:[pos],line:[1],roles:[{role,duty}],players:{1:{fitness,acceleration:15,anticipation:15}}},away={...s,home:false},before=JSON.stringify(s),a=fdRoleMovement(s,0,attacking,minute),b=fdRoleMovement(away,0,attacking,minute);if(a.some(v=>!Number.isFinite(v))||a[0]<3||a[0]>97||a[1]<7||a[1]>93||Math.abs(a[0]+b[0]-100)>1e-8||Math.abs(a[1]+b[1]-100)>1e-8||JSON.stringify(s)!==before)return false;n++}return n===2520})()'));
assert(run('(()=>{const make=(role,pos,fitness=85)=>({home:true,slots:[pos],line:[1],roles:[{role,duty:"support"}],players:{1:{fitness}}}),wb=make("WB","LB"),wing=make("IF","LW"),af=make("AF","ST"),f9=make("F9","ST"),gk=make("GK","GK"),tired=make("WB","LB",35);return fdRoleMovement(wb,0,true,30)[0]>fdPitchXY(wb,0)[0]&&fdRoleMovement(wb,0,false,30)[0]<fdPitchXY(wb,0)[0]&&fdRoleMovement(wing,0,true,30)[1]>fdPitchXY(wing,0)[1]&&fdRoleMovement(af,0,true,30)[0]>fdRoleMovement(f9,0,true,30)[0]&&fdRoleMovement(wb,0,true,30)[0]>fdRoleMovement(tired,0,true,30)[0]&&JSON.stringify(fdRoleMovement(gk,0,true,30))===JSON.stringify(fdPitchXY(gk,0))})()'));
assert(run('(()=>{const s={home:true,slots:["LB"],line:[1],roles:[{role:"WB",duty:"attack"}],players:{1:{fitness:100,red:1}}};return JSON.stringify(fdRoleMovement(s,0,true,30))===JSON.stringify(fdPitchXY(s,0))})()'));
console.log('Role movement: 2520 position cases, directional symmetry, role tendencies, fatigue and unavailable player guard passed');

// View-only helpers: the focus camera contains the ball, and pass trails use valid snapshots.
run(slice(studioSrc,'function fdCameraBox(','function fdCameraControls('));
assert(run('(()=>{let n=0;for(let x=-10;x<=110;x+=5)for(let y=-10;y<=110;y+=5){const b=fdCameraBox("focus",{x,y}).split(" ").map(Number),bx=8+clamp(x,0,100)*1.04,by=8+clamp(y,0,100)*.64;if(b[0]<0||b[1]<0||b[0]+b[2]>120||b[1]+b[3]>80||bx<b[0]||bx>b[0]+b[2]||by<b[1]||by>b[1]+b[3])return false;n++}return n===625&&fdCameraBox("wide",{})==="0 0 120 80"})()'));
assert(run('(()=>{let n=0;for(let len=2;len<=5;len++)for(let minute=1;minute<=90;minute++){const m={minute,fdChain:{team:1,display:{minute,points:Array.from({length:len},(_,i)=>[(i*17+minute)%101,(i*23+minute)%101]),names:Array.from({length:len},(_,i)=>"P"+i)}}},before=JSON.stringify(m),d=fdPassDisplay(m);if(!d||d.points.length!==len||d.points.some(p=>p[0]<8||p[0]>112||p[1]<8||p[1]>72)||JSON.stringify(m)!==before||fdPassDisplay({...m,minute:minute+1})!==null)return false;n++}return n===360})()'));
assert(run('fdPitchName({name:"João da Silva"})==="Silva"&&fdPitchName(null)===""&&fdPassDisplay({minute:0})===null'));
console.log('Broadcast visuals: 625 camera positions and 360 snapshot trails passed');

// Transfer comparison uses the existing role definitions, read-only slot fit and bounded selections.
run(slice(html,'function fdMarketRoleOptions(','function fdMarketCompareToggle('));
assert(run('(()=>{let cases=0;for(const shape of Object.keys(formationMap))for(const pos of ["GK","CB","LB","RB","DM","CM","AM","LM","RM","LW","RW","ST"])for(const ability of [30,60,90])for(const v of [1,10,20]){const p={pos,ability,attrs:Object.fromEntries(Object.values(fdRoleDefs).flatMap(q=>q.attrs.map(k=>[k,v])))},c={},before=JSON.stringify([p,c]),q=fdMarketRoleOptions(p,c,shape);if(q.some((x,i)=>x.score<0||x.score>100||x.compat<50||i>0&&q[i-1].score<x.score||!fdRoleDefs[x.role].pos.includes(x.pos)||pos==="GK"&&x.pos!=="GK"||pos!=="GK"&&x.pos==="GK")||JSON.stringify([p,c])!==before)return false;cases++}return cases===1080})()'));
assert(run('(()=>{const ids=[1,2,3];return fdMarketComparePick(ids,4).join(",")==="1,2,3"&&fdMarketComparePick(ids,2).join(",")==="1,3"&&fdMarketComparePick([1,3],4).join(",")==="1,3,4"&&ids.join(",")==="1,2,3"&&fdMarketComparePick(ids,-1).length===3})()'));
console.log('Transfer desk: 1080 tactical role cases and capped immutable comparison selections passed');

 
// Completion master: validate portable tactical configurations, profiles and immutable agenda.
run(slice(analyticsSource,'function fdPortableTactic(','function fdPortableDialog('));
assert(run('(()=>{for(const formation of Object.keys(formationMap)){const c={},s={formation,tactic:"balanced"},before=JSON.stringify([c,s]),p=fdPortableCurrent(c,s);if(!p||p.roles.length!==11||JSON.stringify([c,s])!==before||JSON.stringify(fdPortableRead(JSON.stringify(p)))!==JSON.stringify(p))return false;const broken={...p,roles:p.roles.map((q,i)=>i===0?{role:"AF",duty:"attack"}:q)};if(fdPortableTactic(broken)!==null)return false}return fdPortableRead("bad")===null&&fdPortableRead("x".repeat(8193))===null})()'));
run(slice(analyticsSource,'function fdDossierGroups(','function fdDossierPanel('));
assert(run('(()=>{const p={pos:"CM",attrs:{Pas:15,Bitiricilik:NaN}},groups={Teknik:["Pas","Bitiricilik"],Kalecilik:["Refleks"]},before=JSON.stringify(p),q=fdDossierGroups(p,groups);return q.length===1&&q[0].mean===15&&q[0].attrs.length===1&&JSON.stringify(p)===before&&fdDossierRows([{player:2,club:1,points:[{year:2026,week:7},{year:2026,week:3}]}],2).map(x=>x.week).join(",")==="3,7"})()'));
run(slice(analyticsSource,'function fdCompletionAgenda(','function fdCompletionAgendaPanel('));
assert(run('(()=>{const c={ban:1},team=[{injury:2,fdBan:1,contract:1}],before=JSON.stringify([c,team]),q=fdCompletionAgenda(c,{},team,[{}],[{}]);return q.length===6&&q.every(x=>x.count===1)&&JSON.stringify([c,team])===before})()'));

run(slice(analyticsSource,'function fdCompletionItems(','/* Read-only transfer-race overview'));
assert(run('fdCompletionItems([{id:"audio",scope:["a","b"]},{id:"squad",scope:["c"]}]).map(x=>x.id+":"+x.state).join(",")==="audio-01:excluded,audio-02:excluded,squad-01:unverified"'));

const renewalSource=fs.readFileSync('public/contracts.js','utf8');
run(slice(renewalSource,'function fdRenewEvaluation(','function fdRenewCurrent('));
assert(run('(()=>{const p={id:1,club:1,wage:1000,morale:80},c={id:1,revenue:100000},before=JSON.stringify([p,c]),q=fdRenewEvaluation(p,c,1500,3,50000,4000,false);return q.ok&&q.delta===6000&&q.total===54000&&Math.abs(q.headroom-10000)<.001&&JSON.stringify([p,c])===before})()'));
assert(run('(()=>{const p={club:1,wage:1000,morale:40},c={id:1,revenue:100000};return !fdRenewEvaluation(p,c,1299,3,50000,0,false).ok&&fdRenewEvaluation(p,c,1300,3,50000,0,false).ok&&!fdRenewEvaluation(p,c,1300,3,67000,0,false).ok&&!fdRenewEvaluation(p,c,1300,3,50000,0,true).ok&&!fdRenewEvaluation(p,{...c,ban:1},1300,3,50000,0,false).ok&&!fdRenewEvaluation(p,c,NaN,3,50000,0,false).ok&&!fdRenewEvaluation(p,c,1300,6,50000,0,false).ok})()'));
console.log('Renewal preview: matching payroll limit, reservations, low morale, bans, encumbrances, invalid terms and read-only calculation passed');

// Directly exercise the production preview summary without the DOM.
run(slice(tactic,'function fdLineupPreviewSummary(','function fdLineupPreviews('));
assert(run('(()=>{const ps={1:{id:1,age:19,ability:80,fitness:90},2:{id:2,age:31,ability:90,fitness:70},3:{id:3,age:24,ability:70,fitness:100}},line=[1,2,null],bench=[3],current=[2,3,null],before=JSON.stringify({ps,line,bench,current}),q=fdLineupPreviewSummary(line,bench,current,id=>ps[id],["GK","CB","CB"],(pos,p)=>p.id===1?1:.8);return q.filled===2&&q.ability===85&&q.fitness===80&&q.age===25&&q.young===1&&q.changed===1&&q.natural===1&&q.bench[0].id===3&&JSON.stringify({ps,line,bench,current})===before})()'));
console.log('Lineup strategy preview summary: readiness counts, metrics, new starters and immutability passed');

// Bench coverage is independent per position, deduplicates bench IDs and never mutates the roster.
run(slice(tactic,'function fdBenchCoverage(','function fdBenchCoveragePanel('));
assert(run('(()=>{const ps={1:{id:1,pos:"CB",ability:70,fitness:80},2:{id:2,pos:"ST",ability:90,fitness:100}},slots=["GK","CB","CB","ST"],bench=[1,2,1],before=JSON.stringify([ps,slots,bench]),r=fdBenchCoverage(slots,bench,id=>ps[id],fit);return r.length===3&&r[0].viable===0&&r[0].best===null&&r[1].slots===2&&r[1].natural===1&&r[1].viable===1&&r[2].best.p.id===2&&JSON.stringify([ps,slots,bench])===before})()'));
assert(run('fdBenchCoverage(["GK","ST"],[],()=>null,fit).every(r=>r.viable===0&&r.best===null)'));
console.log('Bench coverage: keeper isolation, duplicate slots, duplicate bench IDs and read-only calculation passed');

const reportReviewSource=fs.readFileSync('public/competitions.js','utf8');
run(slice(reportReviewSource,'function fdReportLeaders(','function fdReportReviewPanel('));
assert(run('(()=>{const r={rows:[{id:1,club:10,minutes:90,rating:8,goals:1},{id:2,club:10,minutes:45,rating:6,assists:1},{id:3,club:10,minutes:15,rating:10,goals:2},{id:4,club:20,minutes:90,rating:9},{id:5,club:10,minutes:60,rating:null}]},raw=JSON.stringify(r),q=fdReportLeaders(r,10);return q.played===4&&q.eligible===2&&q.avg===7&&q.best.id===1&&q.lowest.id===2&&q.production[0].id===3&&fdReportLeaders(r,99).avg===null&&JSON.stringify(r)===raw})()'));
console.log('Historical match review: recorded team identity, minimum minutes, null rating and read-only leaders passed');

run(slice(reportReviewSource,'function fdArchiveRows(','function fdArchiveFilter('));
assert(run('(()=>{const a=[{a:1,b:2,g1:2,g2:1,competition:"Lig"},{a:3,b:1,g1:1,g2:1,competition:"Kupa"},{a:2,b:1,g1:2,g2:0,competition:"Lig"},{a:3,b:4,g1:0,g2:1,competition:"Lig"}],raw=JSON.stringify(a);return fdArchiveRows(a,1,"Lig","all").map(q=>q.index).join(",")==="0,2,3"&&fdArchiveRows(a,1,"","win")[0].index===0&&fdArchiveRows(a,1,"","draw")[0].index===1&&fdArchiveRows(a,1,"Lig","loss")[0].index===2&&fdArchiveRows(a,99,"","loss").length===0&&JSON.stringify(a)===raw})()'));
console.log('Match archive filters: original indices, home and away results, competition and read-only state passed');

// Shirt numbers are club-local, unique among other current squad members, and preserve source data.
run(slice(tactic,'function fdShirtNumber(','function fdShirtAssign('));
assert(run('(()=>{const team=[{id:1,club:4,shirt:"7"},{id:2,club:4,shirt:"9",fdSquadNumber:{club:4,number:11}},{id:3,club:5,shirt:"8",fdSquadNumber:{club:4,number:12}}],raw=JSON.stringify(team);return fdShirtNumber(team[1])===11&&fdShirtNumber(team[2])===8&&!fdShirtEvaluation(team,1,11,4).ok&&fdShirtEvaluation(team,1,9,4).ok&&!fdShirtEvaluation(team,3,12,4).ok&&!fdShirtEvaluation(team,1,100,4).ok&&!fdShirtEvaluation(team,1,2.5,4).ok&&JSON.stringify(team)===raw})()'));
assert(run('(()=>{const p={id:1,morale:70},q={id:2,morale:100},inj={id:3,morale:50,injury:1},s={id:1,mine:true,line:[1,2,3],players:{1:p,2:q,3:inj},goals:0},o={id:2,goals:1},m={interactive:true,minute:44,sides:[s,o],events:[]};if(fdHalfTalkApply(m,"encourage"))return false;m.minute=45;const a=fdHalfTalkApply(m,"encourage");return a.players===2&&a.average===1.5&&p.morale===73&&q.morale===100&&inj.morale===50&&m.events.length===1&&m.events[0].kind==="talk"&&fdHalfTalkApply(m,"demand")===null})()'));
assert(run('fdHalfTalkEffect({morale:80},-1,"praise")===-2&&fdHalfTalkEffect({morale:80},1,"praise")===3&&fdHalfTalkEffect({morale:50},-1,"demand")===-2'));
console.log('Club-local shirt numbers and single bounded halftime intervention passed');

run(slice(tactic,'function fdOpponentThreat(','function fdOpponentSelectionContext('));
assert(run('(()=>{const team=[{id:1,pos:"ST",ability:80,attrs:{Hız:18,Bitiricilik:17}},{id:2,pos:"ST",ability:99,injury:1,attrs:{Hız:20,Bitiricilik:20}}],raw=JSON.stringify(team),q=fdOpponentThreat(team,p=>!p.injury);return q.pace===18&&q.finishing===17&&q.press===10&&fdOpponentSelectionBonus({attrs:{Hız:18,"Pozisyon alma":18}},"CB",q)>fdOpponentSelectionBonus({attrs:{Hız:8,"Pozisyon alma":8}},"CB",q)&&fdOpponentSelectionBonus({},"CB",q)===0&&fdOpponentSelectionBonus({},"CB",null)===0&&JSON.stringify(team)===raw})()'));
run(slice(tactic,'function fdMinutesRows(','function fdMinutesPanel('));
assert(run('(()=>{const team=[{id:1,fdMinutes:90,apps:2,starts:1,age:20},{id:2,apps:0,starts:0},{id:3,fdMinutes:120,apps:2,starts:2}],raw=JSON.stringify(team),r=fdMinutesRows(team,[1],[3]);return r.map(x=>x.id).join(",")==="3,1,2"&&r[1].perApp===45&&r[0].status==="bench"&&r[2].played===null&&r[2].perApp===null&&JSON.stringify(team)===raw})()'));
run(slice(contracts,'function fdScoutArchiveRows(','function fdScoutArchiveSet('));
assert(run('(()=>{const rs=[{club:1,player:1,ready:12},{club:1,player:2,ready:3,snapshot:{when:3}},{club:2,player:3,ready:1},{club:1,player:4,ready:10,snapshot:{when:10}},{club:1,player:5,ready:2}],raw=JSON.stringify(rs);return fdScoutArchiveRows(rs,1,11).map(x=>x.r.player).join(",")==="1,4,2,5"&&fdScoutArchiveRows(rs,1,11,"stale")[0].r.player===2&&fdScoutArchiveRows(rs,1,11,"ready")[0].r.player===4&&fdScoutArchiveRows(rs,1,11,"legacy")[0].r.player===5&&JSON.stringify(rs)===raw})()'));
console.log('Opponent-aware selection, season minute reports and scout archive isolation passed');

run(slice(contracts,'function fdRenewBatchPlan(','function fdRenewBatchCurrent('));
assert(run('(()=>{const c={id:1,revenue:100000},team=[{id:1,club:1,wage:1000,morale:80,contract:1,ability:80},{id:2,club:1,wage:1000,morale:80,contract:2,ability:70},{id:3,club:1,wage:1000,morale:40,contract:3,ability:90}],req=[{id:1,wage:1500,years:3},{id:2,wage:1500,years:2}],raw=JSON.stringify([team,c,req]),q=fdRenewBatchPlan(team,c,req,50000,4000,new Set());return q.ok&&q.delta===12000&&q.total===90000&&Math.abs(q.headroom-4000)<.001&&!fdRenewBatchPlan(team,c,req,60000,0,new Set()).ok&&!fdRenewBatchPlan(team,c,req,50000,0,new Set([2])).ok&&!fdRenewBatchPlan(team,c,[req[0],req[0]],50000,0,new Set()).ok&&!fdRenewBatchPlan(team,c,[{id:3,wage:1299,years:3}],50000,0,new Set()).ok&&fdRenewBatchCandidates(team).map(p=>p.id).join(",")==="1,2"&&JSON.stringify([team,c,req])===raw})()'));
console.log('Batch renewals: individual validity, aggregate payroll, reserved wages, duplicate exclusion, low morale and immutable preview passed');

// Historical scouting strengths are confidence-gated and never reconstructed from a later player profile.
assert(run('(()=>{const p={pos:"ST",ability:75,potential:85,attrs:{Bitiricilik:18,Pas:6,Hız:15,"Karar alma":10}},q=fdScoutSnapshot(p,100,10),r=fdScoutSnapshot(p,20,10);const raw=JSON.stringify(q);p.attrs.Bitiricilik=5;return q.assessment.strength[0].key==="Bitiricilik"&&q.assessment.weakness[0].key==="Pas"&&q.assessment.observed===4&&r.assessment.strength[0].lo<q.assessment.strength[0].lo&&JSON.stringify(q)===raw&&fdScoutAttributeAssessment({pos:"GK"},100).observed===0})()'));
run(slice(contracts,'function fdShortlistRows(','function fdShortlistFilter('));
assert(run('(()=>{const a={1:{id:1,club:2,pos:"ST",age:20,ability:80,value:5e6},2:{id:2,club:3,pos:"ST",age:19,ability:70,value:2e6},3:{id:3,club:1,pos:"ST",age:21,ability:99},4:{id:4,club:3,pos:"GK",age:20,ability:85}},ids=[1,2,2,3,4,9],raw=JSON.stringify([a,ids]);return fdShortlistRows(ids,id=>a[id],1,{position:"ST",maxAge:21,sort:"value"}).map(p=>p.id).join(",")==="2,1"&&fdShortlistRows(ids,id=>a[id],1,{position:"",maxAge:0,sort:"ability"}).map(p=>p.id).join(",")==="4,1,2"&&JSON.stringify([a,ids])===raw})()'));
run(slice(contracts,'function fdContractCalendarRows(','function fdContractCalendar('));
assert(run('(()=>{const a=[{id:1,contract:1,ability:80},{id:2,contract:2,ability:90},{id:3,contract:1,ability:95}],raw=JSON.stringify(a),r=fdContractCalendarRows(a,27,[{player:3}],[]);return r.map(x=>x.p.id).join(",")==="3,1,2"&&r[0].months===6&&r[0].blocked&&r[2].months===18&&JSON.stringify(a)===raw})()'));
console.log('Dated scouting assessment, read-only transfer shortlist and contract calendar passed');

run(slice(contracts,'function fdScoutBudget(','function fdScoutQueue('));
assert(run('(()=>{const c={cash:100000,revenue:1000000},a=fdScoutBudget(c,70,2),b=fdScoutBudget({...c,cash:80500},70,2);return a.ok&&a.cost===1000&&a.slots===3&&a.weeks===2&&a.available===20000&&!b.ok&&!fdScoutBudget(c,70,5).ok&&!fdScoutBudget(c,70,2,500).ok})()'));
assert(run('fdScoutDiscover([scoutFixture(1,{club:2}),scoutFixture(2,{club:3}),scoutFixture(3,{club:1})],{id:1},{country:"Türkiye",countryFor:p=>p.club===2?"Türkiye":"İngiltere"}).map(p=>p.id).join(",")==="1"'));
run(slice(contracts,'const fdRolesContract=','function fdContracts(')+slice(contracts,'function fdTerm(','// Match-by-match promised playing time')+slice(contracts,'function fdRenewRoleChange(','function fdRenewPreview('));
assert(run('(()=>{const p={club:1,fdTerm:{role:"rotation",bonus:50,release:2000},fdRoleTrack:{matches:[0]},fdTransferRequest:{active:true}};return fdRenewRoleChange(p,"keep")&&p.fdTransferRequest.active&&fdRenewRoleChange(p,"star")&&p.fdTerm.role==="star"&&p.fdTerm.bonus===50&&p.fdTerm.release===2000&&!p.fdRoleTrack&&!p.fdTransferRequest&&!fdRenewRoleChange(p,"invalid")})()'));
console.log('Scouting market and budget limits plus contractual role changes passed');

run(slice(contracts,'function fdTransferArchiveRows(','function fdTransferArchiveSet('));
assert(run('(()=>{const rows=[{fee:100,fromId:2,toId:1,kind:"permanent"},{fee:200,fromId:1,toId:3,kind:"loan"},{fee:300,from:"Same",to:"Other"}],raw=JSON.stringify(rows),c={id:1};return fdTransferArchiveRows(rows,c,{direction:"all",kind:"all",sort:"fee"})[0].type==="legacy"&&fdTransferArchiveRows(rows,c,{direction:"in",kind:"all"}).length===1&&fdTransferArchiveRows(rows,c,{direction:"out",kind:"loan"})[0].fee===200&&JSON.stringify(rows)===raw})()'));
run(slice(contracts,'function fdReleaseEvaluation(','function fdReleaseDialog('));
assert(run('(()=>{const p={id:1,club:2,wage:1000,contract:1,pos:"ST"},team=[p,...Array.from({length:16},(_,i)=>({id:i+2,pos:i===0?"GK":"ST"}))],c={id:2,cash:100000,revenue:100000},raw=JSON.stringify(team),q=fdReleaseEvaluation(p,c,team,{},27);return q.ok&&q.cost===6000&&q.months===6&&!fdReleaseEvaluation(p,c,team.slice(0,16),{},27).ok&&!fdReleaseEvaluation(p,c,team,{loans:[{player:1}]},27).ok&&!fdReleaseEvaluation(p,{...c,cash:1000},team,{},27).ok&&JSON.stringify(team)===raw})()'));
run(slice(contracts,'function fdTransferWindowInfo(','function fdTransferWindowPanel('));
assert(run('fdTransferWindowInfo(8).open&&fdTransferWindowInfo(8).remaining===0&&!fdTransferWindowInfo(9).open&&fdTransferWindowInfo(9).next===24&&fdTransferWindowInfo(52).open&&fdTransferWindowInfo(53)===null'));
console.log('Transfer archive identity, compensated release safeguards and transfer calendar passed');

const megaCompetitions=fs.readFileSync('public/competitions.js','utf8'),megaStudio=fs.readFileSync('public/world-depth.js','utf8');
run(slice(megaCompetitions,'function fdRecentMatchSummary(','function fdRecentMatchSet('));
assert(run('(()=>{const r=[{a:1,b:2,g1:2,g2:1,detail:{sides:[{id:1,xg:1.7},{id:2,xg:.9}]}},{a:3,b:1,g1:0,g2:0},{a:4,b:5,g1:5,g2:0},{a:1,b:2,g1:0,g2:3}],raw=JSON.stringify(r),q=fdRecentMatchSummary(r,1,5);return q.rows.length===3&&q.wins===1&&q.draws===1&&q.losses===1&&q.gf===2&&q.ga===4&&q.sample===1&&q.xg===1.7&&JSON.stringify(r)===raw})()'));
run(slice(megaStudio,'function fdLiveTacticalAdvice(','function fdLiveTacticalApply('));
assert(run('(()=>{const a={id:1,mine:true,goals:0,tactic:"balanced",xg:1,line:[1],players:{1:{}}},b={id:2,goals:1,xg:1.2,line:[2],players:{2:{}}},m={minute:70,sides:[a,b]},raw=JSON.stringify(m);return fdLiveTacticalAdvice(m).mode==="attack"&&fdLiveTacticalAdvice({...m,minute:10})===null&&fdLiveTacticalAdvice({...m,finished:true})===null&&JSON.stringify(m)===raw})()'));
console.log('Recent match analytics and live tactical advice passed');

run(slice(src,'const fdCompetitionModes=','function fdCompetitionPolicy('));
assert(run('(()=>{const cs=[{name:"Ulusal",kind:"domestic"},{name:"Kıta",kind:"continental"}],p={domestic:"cup",continental:"best"},raw=JSON.stringify(p);return fdCompetitionMode("rotation","league",cs,p)==="rotation"&&fdCompetitionMode("rotation","Ulusal",cs,p)==="cup"&&fdCompetitionMode("rotation","Kıta",cs,p)==="best"&&fdCompetitionMode("young","Ulusal",cs,{domestic:"invalid"})==="young"&&JSON.stringify(p)===raw})()'));
run(slice(src,'function fdCalendarRows(','function fdFixtureCalendar('));
assert(run('(()=>{const fs=[[[1,2]],[[3,1]]],cs=[{name:"U",kind:"domestic",teams:[1,2]},{name:"K",kind:"continental",teams:[1,3],winner:3}],raw=JSON.stringify([fs,cs]),r=fdCalendarRows(1,1,fs,(w)=>w-1,cs,[2],[2]);return r.length===3&&r[0].pair[1]===2&&r[1].pair[0]===3&&r[2].kind==="domestic"&&r[2].pair===null&&JSON.stringify([fs,cs])===raw})()'));
run(slice(megaCompetitions,'function fdRecentPlayerRows(','let fdRecentPlayerSort='));
assert(run('(()=>{const r=[{a:1,b:2,rows:[{id:5,club:1,name:"A",minutes:90,rating:7,goals:1},{id:6,club:2,minutes:90,rating:9}]},{a:3,b:1,rows:[{id:5,club:1,name:"A",minutes:30,rating:9,assists:1},{id:7,club:1,name:"B",minutes:20}]}],raw=JSON.stringify(r),q=fdRecentPlayerRows(r,1,5);return q.length===2&&q[0].minutes===120&&q[0].matches===2&&q[0].rating===7.5&&q[0].goals===1&&q[0].assists===1&&q[1].rating===null&&JSON.stringify(r)===raw})()'));
console.log('Competition policy, mixed fixture calendar and recorded player trends passed');

run(slice(life,'const fdTrainingFocus=','const fdFocusAttrs=') .replace('const fdTrainingFocus','var fdTrainingFocus'));
run(slice(life,'function fdRecoveryActive(','function fdRecoveryAssign('));
run(slice(life,'const fdTrainingPresets=','function fdTrainingPreset(')+slice(life,'function fdTrainingBulkPlan(','function fdTrainingBulkApply(')+slice(life,'function fdTrainingHistoryStore(','function fdTrainingWorkspace('));
assert(run('(()=>{const p={id:1,club:2},c={id:2};return fdRecoveryPlanSet(p,c,2,100)&&fdRecoveryRemaining(p,2,100)===2&&fdRecoveryRemaining(p,2,101)===1&&!fdRecoveryActive(p,2,102)&&!fdRecoveryActive(p,3,101)&&!fdRecoveryPlanSet(p,c,5,100)&&fdRecoveryPlanSet(p,c,0,100)&&!p.fdRecoveryPlan})()'));
assert(run('(()=>{const t={delegation:"development",individual:{3:"passing"}},team=[{id:1,club:2,age:20},{id:2,club:2,age:30},{id:3,club:2,age:20,injury:1},{id:4,club:3,age:19}],raw=JSON.stringify(team);return fdTrainingPresetApply(t,"recovery")&&t.focus==="recovery"&&t.delegation==="off"&&fdTrainingBulkPlan(t,team,2,"young","passing")===1&&t.individual[1]==="passing"&&t.individual[3]==="passing"&&!t.individual[2]&&!t.individual[4]&&JSON.stringify(team)===raw})()'));
assert(run('(()=>{const t={},r={year:2026,week:1,changes:[{attr:"Pas",before:10,after:11}]};fdTrainingHistoryStore(t,r);r.changes[0].after=20;const safe=t.history[0].changes[0].after===11;for(let week=2;week<=30;week++)fdTrainingHistoryStore(t,{year:2026,week});fdTrainingHistoryStore(t,{year:2026,week:30,improved:3});return safe&&t.history.length===24&&t.history.at(-1).improved===3})()'));
console.log('Individual recovery, training presets, grouped focus and bounded history passed');

run(slice(cupSrc,'function fdCupDraw(','function fdCupNextWeek('));
assert(run('(()=>{for(let n=2;n<=256;n++){const comp={teams:Array.from({length:n},(_,i)=>i+1)},raw=JSON.stringify(comp),q=fdCupDraw(comp),ids=q.byes.concat(q.pairs.flat());if(ids.length!==n||new Set(ids).size!==n||q.pairs.some(p=>p.length!==2)||q.byes.length+q.pairs.length!==2**Math.floor(Math.log2(n===2?1:n-1))&&n!==2**Math.floor(Math.log2(n))||JSON.stringify(comp)!==raw)return false}return fdCupDraw({teams:[1,2],winner:1}).pairs.length===0})()'));
run(slice(cupSrc,'function fdCupRoundGroups(','function fdCupMatchCard('));
assert(run('(()=>{const c={teams:[1,3],matches:[{round:1,a:1,b:2},{round:1,a:3,b:4},{round:2,a:5,b:6}]},raw=JSON.stringify(c);return fdCupRoundGroups(c,null).map(g=>g.round).join(",")==="2,1"&&fdCupRoundGroups(c,1)[0].matches.length===1&&fdCupRoundGroups(c,null,"2")[0].matches[0].a===5&&fdCupStatus(c,1)==="Turnuvada"&&fdCupStatus(c,2)==="Elendi"&&fdCupStatus(c,7)==="Katılım kaydı yok"&&JSON.stringify(c)===raw})()'));
assert(run('(()=>{const cs=[{name:"U",kind:"domestic",teams:[1,2,3,4]}],rows=fdCalendarRows(1,1,[],()=>-1,cs,[2,4],[]);return rows[0].pair.join(",")==="1,2"&&rows[1].pair===null})()'));
console.log('Cup draw, round bracket, participation states and actual calendar pairing passed');

run(slice(life,'function fdBoardReviewRecord(','function fdBoardReviewPanel('));
assert(run('(()=>{const b={target:3,warnings:0},c={revenue:100000,debt:50000,stats:{p:8,pts:15}},f={board:70,support:80},q=fdBoardReviewSnapshot(c,b,f,4,60000,2026,12);fdBoardReviewRecord(b,q);fdBoardReviewRecord(b,{...q,rank:3});fdBoardRequestRecord(b,{when:100,type:"training",text:"Onay",status:"approved"},true);fdBoardRequestRecord(b,{when:101,type:"medical",text:"Bekle",status:"wait"},false);return b.reviews.length===1&&b.reviews[0].rank===3&&q.wageRatio===.6&&b.lastRequest.when===100&&b.requests.length===2})()'));
const staffRenewSrc=fs.readFileSync('public/staff-social.js','utf8');run(slice(staffRenewSrc,'function fdStaffRenewEvaluation(','function fdStaffRenewDialog('));
assert(run('(()=>{const c={cash:100000,revenue:2000000,ban:0},crew=[{id:"a",wage:1000,years:1},{id:"b",wage:500,years:2}],raw=JSON.stringify([c,crew]),q=fdStaffRenewEvaluation(c,crew,"a",1500,3);return q.ok&&q.annual===24000&&q.delta===6000&&q.total===54000&&!fdStaffRenewEvaluation(c,crew,"a",999,3).ok&&!fdStaffRenewEvaluation(c,crew,"a",1500,1).ok&&!fdStaffRenewEvaluation({...c,ban:1},crew,"a",1500,3).ok&&!fdStaffRenewEvaluation({...c,cash:1000},crew,"a",1500,3).ok&&JSON.stringify([c,crew])===raw})()'));
console.log('Board review snapshots, cooldown and staff renewal finance passed');

const tacticalCommandSrc=fs.readFileSync('public/football-depth.js','utf8');
run(slice(tacticalCommandSrc,'const fdPriorityKeys=','function fdPrioritySet('));
run(slice(tacticalCommandSrc,'const fdRolePlans=','function fdRolePlanPreview('));
run(slice(tacticalCommandSrc,'function fdPreferredActive(','const fdRoleMatchSide='));
assert(run('(()=>{const team=[{id:1,club:1,pos:"GK"},{id:2,club:1,pos:"ST"},{id:3,club:2,pos:"ST"},{id:4,club:1,pos:"CM"}];return fdPriorityNormalize([1,2,4],team,1,"penalty").join(",")==="2,4"&&fdPriorityNormalize([1,1,3],team,1,"captain").join(",")==="1"&&fdPriorityNormalize([1,2,3,4],team,1,"captain").length===0})()'));
assert(run('(()=>{const s={line:[1,2,3],players:{1:{id:1,pos:"ST",red:1},2:{id:2,pos:"CM",leadership:12,finishing:11},3:{id:3,pos:"ST",leadership:18,finishing:19}},captain:1,priorities:{captain:[1,2,3],penalty:[1,2,3]}};return fdMatchCaptain(s).id===2&&fdSetPiecePlayer(s,"penalty").id===2})()'));
assert(run('(()=>{const r=fdRolePlanRows(["GK","ST"],"press",{SK:{pos:["GK"]},PF:{pos:["ST"]}},{GK:"GK",ST:"AF"});return r[0].role==="SK"&&r[1].role==="PF"&&r[1].duty==="attack"&&fdRolePlanRows(["ST"],"bad",{}, {})===null})()'));
console.log('Tactical role plans and active captain/set-piece succession passed');


run(slice(tactic,'function fdDepthPairCoverage(','function fdDepthWorkspace('));
assert(run('(()=>{const ps={1:{id:1,pos:"CB"},2:{id:2,pos:"ST"}},slots=["GK","CB","CB","ST"],before=JSON.stringify(ps),r=fdDepthPairCoverage(slots,[1,1,2],id=>ps[id],fit);return r.total===3&&r.covered===2&&r.pairs[0].shared&&r.uncovered.join(",")==="0"&&JSON.stringify(ps)===before})()'));
assert(run('(()=>{const t=[{id:1,pos:"CB"},{id:2,pos:"CB"},{id:3,pos:"ST"},{id:4,pos:"ST",injury:1}],s=["CB","CB","ST"],raw=JSON.stringify(t),a=fdDepthAlternate(s,t,[1],p=>!p.injury,fit,()=>1,fdAssignment);return a.filter(Boolean).length===2&&new Set(a.filter(Boolean).map(q=>q.id)).size===2&&a.filter(Boolean).every(q=>[2,3].includes(q.id))&&JSON.stringify(t)===raw})()'));
assert(run('(()=>{const t=[{id:1,pos:"CB"},{id:2,pos:"CB",injury:1},{id:3,pos:"ST"}],r=fdDepthNeeds(["CB","CB","ST"],t,p=>!p.injury,fit);return r[0].pos==="CB"&&r[0].immediate===1&&r[0].deficit===3&&r[0].unavailable===1&&r[1].immediate===0})()'));
assert(run('fdDepthPairCoverage(["CB","ST"],[],()=>null,fit).covered===0&&fdDepthAlternate(["CB","ST"],[],[],()=>true,fit,()=>0,fdAssignment).every(x=>x===null)'));
console.log('Squad planning: duplicate bench prevention, pair conflicts, distinct reserve XI, unavailable players and empty pools passed');

run(slice(tactic,'function fdBenchLegacy(','chooseBench=function'));
assert(run('(()=>{const t=Array.from({length:9},(_,i)=>({id:i+1,pos:i<7?"ST":i===7?"CB":"CM"})),slots=["GK","CB","CM","ST"],raw=JSON.stringify(t),legacy=fdBenchLegacy(t,false),a=fdBenchOptimize(t,slots,false,fit),coverage=b=>fdDepthPairCoverage(slots,b.map(p=>p.id),id=>t.find(p=>p.id===id),fit).covered;return a.length===7&&new Set(a.map(p=>p.id)).size===7&&coverage(a)===3&&coverage(legacy)===0&&a.some(p=>p.pos==="CB")&&a.some(p=>p.pos==="CM")&&JSON.stringify(t)===raw&&JSON.stringify(a)===JSON.stringify(fdBenchOptimize(t,slots,false,fit))})()'));
assert(run('(()=>{const t=Array.from({length:10},(_,i)=>({id:i+1,pos:i===9?"GK":i<7?"ST":"CB"})),slots=["GK","CB","ST"],a=fdBenchOptimize(t,slots,true,fit);return a.length===7&&a.some(p=>p.pos==="GK")&&fdBenchOptimize([],slots,true,fit).length===0&&fdBenchOptimize(t.slice(0,3),slots,false,fit).length===3})()'));
assert(run('(()=>{for(let n=1;n<=25;n++){const t=Array.from({length:n},(_,i)=>({id:i+1,pos:["ST","CB","CM","GK","LW"][((i*i+n)%5)]})),slots=["GK","CB","CB","CM","LW","ST"],a=fdBenchOptimize(t,slots,true,fit),b=fdBenchLegacy(t,true),count=q=>fdDepthPairCoverage(slots,q.map(p=>p.id),id=>t.find(p=>p.id===id),fit).covered;if(a.length!==b.length||count(a)<count(b)||new Set(a.map(p=>p.id)).size!==a.length||t.some(p=>p.pos==="GK")&&!a.some(p=>p.pos==="GK"))return false}return true})()'));
assert(run('(()=>{const q=fdRivalSeasonStats({p:10,w:6,d:2,l:2,gf:20,ga:10,pts:20});return q.ppg===2&&q.attack===2&&q.defense===1&&q.win===60&&q.difference===10&&fdRivalSeasonStats({p:0})===null&&fdRivalSeasonStats({p:4,w:1,d:1,l:1,gf:2,ga:2,pts:4})===null})()'));
assert(run('(()=>{const t=[{a:3,b:1,g1:2,g2:0},{a:2,b:1,g1:1,g2:3,week:2},{a:1,b:2,g1:2,g2:2},{a:1,b:2,g1:null,g2:1}],raw=JSON.stringify(t),q=fdRivalHeadToHead(t,1,2);return q.length===2&&q[0].index===1&&q[0].gf===3&&q[0].ga===1&&!q[0].home&&q[1].home&&fdRivalHeadToHead(t,1,1).length===0&&JSON.stringify(t)===raw})()'));
console.log('Optional bench coverage and rival evidence: deterministic selection, keeper, no coverage regression, historical score orientation passed');

run(slice(megaCompetitions,'function fdPerformanceRows(','let fdPerformanceVenue='));
run(slice(src,'function fdFixtureLoad(','function fdFixtureLoadPanel('));
assert(run('(()=>{const r=[{a:1,b:2,g1:3,g2:0,competition:"league",detail:{sides:[{id:1,xg:2.2},{id:2,xg:.5}]}},{a:3,b:1,g1:2,g2:1,competition:"cup"},{a:1,b:3,g1:1,g2:1,competition:"league"},{a:2,b:3,g1:3,g2:2},{a:1,b:2,g1:null,g2:0}],raw=JSON.stringify(r),a=fdPerformanceRows(r,1,5),q=fdPerformanceSummary(a),h=fdPerformanceRows(r,1,5,"league","home"),v=fdPerformanceRows(r,1,5,"all","away");return a.length===3&&q.wins===1&&q.draws===1&&q.losses===1&&q.clean===1&&q.gf===5&&q.ga===3&&q.sample===1&&q.xg===2.2&&h.length===2&&v[0].gf===1&&v[0].ga===2&&v[0].index===1&&JSON.stringify(r)===raw})()'));
assert(run('(()=>{const q=fdPerformanceSummary([]),d=fdPerformanceChartData([{gf:1,ga:0,xg:null,xga:null},{gf:3,ga:2,xg:4,xga:1}]);return q.xg===null&&q.scoreRate===null&&d.max===4&&d.rows[0].gf===3&&d.rows[1].yXg===null&&d.rows.every(r=>Number.isFinite(r.x))})()'));
assert(run('(()=>{const t=[{week:51,pair:[1,2],home:true},{week:51,pair:[3,1],home:false},{week:52,pair:[1,4],home:true},{week:52,pair:null}],raw=JSON.stringify(t),r=fdFixtureLoad(t,51,6);return r.length===2&&r[0].kind==="busy"&&r[0].home===1&&r[0].away===1&&r[1].kind==="potential"&&r[1].possible===1&&JSON.stringify(t)===raw&&fdFixtureLoad([],52)[0].kind==="free"&&fdFixtureLoad([],53).length===0})()'));
console.log('Performance archive filters, missing xG, graph coordinates and bounded weekly workload passed');

run(slice(contracts,'function fdSuccessionRoster(','let fdSuccessionHorizon='));
assert(run('(()=>{const t=[{id:1,club:1,contract:1,ability:90},{id:2,club:1,contract:3,ability:80},{id:3,club:1,contract:2,ability:70},{id:4,club:1,contract:2,ability:65},{id:5,club:2,contract:1}],raw=JSON.stringify(t),a=fdSuccessionRoster(t,1,27,6,[{player:2,buyer:1}],[{player:3,seller:1,buyer:2}]);return a.exits.length===3&&a.exits.find(q=>q.p.id===1).reason==="expiry"&&a.exits.find(q=>q.p.id===2).reason==="loan"&&a.exits.find(q=>q.p.id===3).reason==="pre"&&a.retained.map(p=>p.id).join(",")==="4"&&a.seasonMonths===6&&JSON.stringify(t)===raw})()'));
assert(run('(()=>{const t=[{id:1,club:1,contract:1,ability:80,pos:"CB"},{id:2,club:1,contract:3,ability:85,pos:"CB"},{id:3,club:1,contract:3,ability:75,pos:"ST"}],s=["CB","CB","ST"],plan=fdSuccessionRoster(t,1,1,12,[],[]),a=fdSuccessionLine(s,t,fit,fdAssignment),b=fdSuccessionLine(s,plan.retained,fit,fdAssignment),r=fdSuccessionNeeds(s,a,b,plan.retained,fit);return a.every(Boolean)&&b.filter(Boolean).length===2&&r[0].pos==="CB"&&r[0].gap===1&&r[0].loss===1&&r[0].depthGap===3&&fdSuccessionLine(s,[],fit,fdAssignment).every(x=>x===null)})()'));
assert(run('(()=>{const p={1:{id:1,club:2,pos:"ST"},2:{id:2,club:3,pos:"ST"},3:{id:3,club:1,pos:"ST"}},r=[{club:1,player:1,ready:10,snapshot:{when:10,club:2,pos:"ST",ability:[70,80]}},{club:1,player:2,ready:10,snapshot:{when:10,club:2,pos:"ST",ability:[90,95]}},{club:1,player:3,ready:10,snapshot:{when:10,club:1,pos:"ST",ability:[90,95]}}],raw=JSON.stringify(r);return fdSuccessionScoutOptions(r,1,"ST",11,id=>p[id],fdScoutStatus).map(q=>q.player).join(",")==="1"&&fdSuccessionScoutOptions(r,1,"ST",18,id=>p[id],fdScoutStatus).length===0&&JSON.stringify(r)===raw})()'));
console.log('Succession planning: contractual exits, loan/pre-contract precedence, distinct replacement XI and current scout evidence passed');

run(slice(contracts,'function fdTransferCostQuote(','function fdTransferCostHTML('));
assert(run('(()=>{const t={type:"permanent",fee:100000,deferred:52000,agent:10000,wage:2000,years:3,bonus:0},c={cash:300000,budget:200000,revenue:1000000},raw=JSON.stringify([t,c]),q=fdTransferCostQuote(t,c,500000,20000,10000,1);return q.upfront===110000&&q.feeTotal===162000&&q.weekly===1000&&q.fixedWages===72000&&q.totalFixed===234000&&q.cashLeft===190000&&q.budgetLeft===38000&&q.after===544000&&q.wageRoom===156000&&q.debtRoom===188000&&!q.issues.length&&JSON.stringify([t,c])===raw})()'));
assert(run('(()=>{const t={type:"loan",fee:10000,deferred:0,agent:0,wage:5200,years:5,bonus:0},c={cash:1000,budget:5000,revenue:100000};const q=fdTransferCostQuote(t,c,70000,10000,30000,27);return q.remainingWeeks===26&&q.fixedWages===31200&&q.totalFixed===41200&&q.issues.length===4&&fdTransferCostQuote({...t,wage:NaN},c,0,0,0,1)===null})()'));
assert(run('(()=>{const t={bonus:100,appearanceBonus:20,assistBonus:50,cleanBonus:25};return fdTransferBonusQuote(t,{matches:30,goals:10,assists:5,clean:10})===2100&&fdTransferBonusQuote(t,{matches:1,goals:0,assists:0,clean:2})===null})()'));
console.log('Transfer quote: immediate vs deferred cost, loan duration, financial gates, performance scenario passed');

run(slice(contracts,'function fdOfferDraftCopy(','function fdOfferDraftContext('));
assert(run('(()=>{const t={type:"permanent",role:"starter",years:3,fee:100000,deferred:20000,wage:5000,agent:1000,bonus:0},a=[null,null,null],raw=JSON.stringify(t),b=fdOfferDraftSet(a,0,t);t.fee=1;return a.every(x=>x===null)&&b[0].fee===100000&&fdOfferDraftSet(b,0,null)[0]===null&&fdOfferDraftSet(b,3,t)===null&&fdOfferDraftCopy({...t,wage:0})===null&&JSON.parse(raw).fee===100000})()'));
assert(run('(()=>{const t={type:"permanent",role:"starter",years:3,fee:100000,deferred:20000,wage:5000,agent:1000,bonus:0},raw=JSON.stringify(t),r=fdOfferPaymentVariants(t),e=t.fee+.92*t.deferred;return r.length===3&&r[0].terms.deferred===0&&r[2].terms.deferred>r[1].terms.deferred&&r.every(q=>q.terms.fee+.92*q.terms.deferred>=e-.00001&&q.terms.fee+.92*q.terms.deferred<e+1.01&&q.terms.wage===t.wage&&q.terms.agent===t.agent)&&fdOfferPaymentVariants({...t,type:"loan"}).length===0&&JSON.stringify(t)===raw})()'));
console.log('Negotiation drafts: isolated copies, bounded slots, exact weighted seller amount and no mutation passed');

require('./recovery-insights.cjs');

run(slice(fs.readFileSync('public/index.html','utf8'),'function fdSectionSearchRows(','function fdSectionRows('));
assert(run('(()=>{const rows=[{title:"İlk 11 ve kadro"},{title:"Sözleşme takvimi"},{title:"Rakip analizi"},{title:"İç saha performansı"}],raw=JSON.stringify(rows);return fdSectionSearchRows(rows,"ilk kadro").length===1&&fdSectionSearchRows(rows,"sozlesme")[0].title==="Sözleşme takvimi"&&fdSectionSearchRows(rows,"ic saha").length===1&&fdSectionSearchRows(rows,"olmayan").length===0&&fdSectionSearchRows(rows,"").length===4&&JSON.stringify(rows)===raw})()'));
console.log('Workspace section search: Turkish accent/case normalization, multiword filtering and immutable input passed');

run(slice(fs.readFileSync('public/index.html','utf8'),'function fdSectionRows(','function fdSectionIndexRefresh('));
assert(run('fdSectionRows(null).length===0&&fdSectionRows({}).length===0&&fdSectionRows({children:[]}).length===0&&fdSectionRows({children:[],querySelector(){}}).length===0'));
console.log('Section directory tolerates DOM-free simulation harnesses');

assert(run('(()=>{const rows=[{slot:0,out:1,outName:"A",gain:20,priority:30,reasons:["Yorgunluk"]},{slot:1,out:2,outName:"B",gain:19,priority:29,reasons:["Yorgunluk"]}],choices=[[{id:3,name:"C",gain:20,fit:100},{id:4,name:"D",gain:17,fit:100}],[{id:3,name:"C",gain:19,fit:100}]],raw=JSON.stringify([rows,choices]),q=fdLivePairPick(rows,i=>choices[i],2);return q.moves[0].inId===4&&q.moves[1].inId===3&&fdLivePairPick(rows,i=>choices[i],1)===null&&fdLivePairPick(rows,i=>[choices[i][0]],2)===null&&JSON.stringify([rows,choices])===raw})()'));
console.log('Pair substitution advice: distinct incoming players, remaining substitution limit, non-mutating selection passed');

run(slice(fs.readFileSync('public/world-depth.js','utf8'),'function fdMatchCheckpoint(','function fdAutoPauseEvent('));
assert(run('(()=>{const m={minute:60,events:[],sides:[{id:1,mine:true}]},raw=JSON.stringify(m);return fdMatchCheckpoint(m,0,"off",59,[30,60,75]).minute===60&&fdMatchCheckpoint(m,0,"off",60,[60])===null&&fdMatchCheckpoint(m,0,"off",59,[30,75])===null&&JSON.stringify(m)===raw})()'));
assert(run('(()=>{const m={minute:75,events:[{minute:75,kind:"injury",team:1}],sides:[{id:1,mine:true}]};return fdMatchCheckpoint(m,0,"own",74,[75]).kind==="event"&&fdMatchCheckpoint(m,1,"own",74,[75]).kind==="minute"})()'));
console.log('Automatic match checkpoints: one crossing only, event priority and immutable match passed');

// Execute real presentation helpers, not copied test implementations.
const watchSrc=fs.readFileSync('public/world-depth.js','utf8');
run(slice(watchSrc,'function fdWatchImportant(','function fdWatchMeter('));
run(slice(watchSrc,'function fdMotionTransform(','// A moment is a presentation'));
run(slice(watchSrc,'function fdWatchFlightFrames(','function fdVisualPitch('));
assert(run('fdWatchPacing("full",12000,true)===12000&&fdWatchPacing("highlights",850,false)<850&&fdWatchPacing("highlights",850,true)>850&&fdWatchPacing("full",-1,false)===850'));
assert(run('(()=>{const m={events:[{kind:"goal"},{kind:"yellow"}],visual:{kind:"possession"}},raw=JSON.stringify(m);return fdWatchImportant(m,1)&&!fdWatchImportant(m,2)&&fdWatchImportant({...m,visual:{kind:"shot"}},2)&&JSON.stringify(m)===raw})()'));
assert(run('fdWatchDeadline(10000,850)===10850&&fdWatchFrameRate(60,1000)===60&&fdWatchFrameRate(120,1000)===120&&fdWatchFrameRate(1,50)===null'));
assert(run('(()=>{const a=[[0,0],[1,0],[1,0],[4,0]],raw=JSON.stringify(a),r=fdWatchFlightFrames(a);return r.length===3&&r[0].offset===0&&r[1].offset===.25&&r[2].offset===1&&JSON.stringify(a)===raw&&fdWatchFlightFrames([[0,0],[0,0]]).length===0})()'));
console.log('Broadcast: actual event pacing, clock without catch-up, measured FPS, and distance-weighted recorded ball path passed');

run(slice(watchSrc,'function fdBroadcastShot(','function fdBroadcastPhaseHTML('));
assert(run('(()=>{const m={minute:20,sides:[{id:1,name:"Home",home:true},{id:2,name:"Away",home:false}],visual:{kind:"possession",team:1},shotLog:[{minute:19,team:1,goal:true,on:true,xg:.2,player:"Old"},{minute:20,team:2,goal:false,on:true,xg:.3,player:"New"}]},raw=JSON.stringify(m),q=fdBroadcastPhase(m);return q.phase==="İSABETLİ ŞUT"&&q.team==="Away"&&q.side==="away"&&q.player==="New"&&q.xg===.3&&JSON.stringify(m)===raw&&fdBroadcastShot({...m,minute:21})===null&&fdBroadcastPhase({...m,minute:45}).phase==="DEVRE ARASI"})()'));
assert(run('(()=>{const m={minute:9,sides:[{id:1,name:"H",home:true}],visual:{team:1,kind:"goal"},shotLog:[{minute:9,team:1,goal:true,on:true,xg:.42,player:"P"}]};return fdBroadcastPhase(m).kind==="goal"&&fdBroadcastPhase(m).xg===.42&&fdBroadcastPhase({...m,finished:true}).phase==="MAÇ SONU"})()'));
console.log('2D presentation: actual current shot, side, outcome, player and xG; no fabricated historic events');

run(slice(watchSrc,'function fdActionPlan(','function fdBroadcastSequence('));
assert(run('(()=>{const m={minute:4,visual:{team:1,x:70,y:45,kind:"possession",carrier:12},sides:[{id:1,home:true,line:[11,12],slots:["CM","ST"],players:{11:{id:11},12:{id:12}}}]},d={team:1,ids:[11,12],points:[[30,40],[80,30]]},raw=JSON.stringify([m,d]),q=fdActionPlan(m,d);return q.actors.length===2&&q.actors[0].id===11&&q.actors[1].id===12&&q.actors[0].to[0]>q.actors[0].from[0]&&q.ball[0].t===0&&q.ball.at(-1).t===1&&q.ball.every((x,i)=>!i||x.t>q.ball[i-1].t)&&JSON.stringify([m,d])===raw})()'));
assert(run('(()=>{const m={minute:8,visual:{team:2,x:2,y:50,kind:"goal"},sides:[{id:1,home:true,slots:["GK"],line:[1],players:{1:{id:1,pos:"GK"}}},{id:2,home:false,slots:["ST"],line:[2],players:{2:{id:2,name:"B"}}}],shotLog:[{minute:8,team:2,player:"B",kind:"open",x:81,y:42,on:true,goal:true}]},d={team:2,ids:[2,2],points:[[60,35],[35,38]]},q=fdActionPlan(m,d),save=fdActionPlan({...m,shotLog:[{...m.shotLog[0],goal:false}]},d),miss=fdActionPlan({...m,shotLog:[{...m.shotLog[0],goal:false,on:false}]},d);return q.outcome==="goal"&&q.target[0]===7&&q.actors[0].to[0]<q.actors[0].from[0]&&save.outcome==="save"&&save.keeper.id===1&&miss.outcome==="miss"&&!miss.keeper&&miss.target[1]!==40})()'));
assert(run('(()=>{const m={minute:5,visual:{team:1,x:65,y:40},sides:[{id:1,home:true,players:{2:{id:2,name:"P"}},line:[2]}],shotLog:[{minute:5,team:1,player:"P",kind:"penalty",x:89,y:50,on:true,goal:true}]},d={team:1,ids:[3,4],points:[[20,20],[40,40]]};return fdActionPlan(m,d).actors.every(a=>a.id===2)&&fdActionPlan({minute:0,sides:[]},null)===null})()'));
console.log('Action choreography: recorded participants, carry/pass timing, shot direction, save and miss distinctions, set-piece isolation and immutable match passed');

assert(run('(()=>{const m={minute:2,visual:{team:1,x:83,y:50},sides:[{id:1,home:true,line:[11,12],players:{11:{id:11,name:"Same"},12:{id:12,name:"Same"}}}],shotLog:[{minute:2,team:1,kind:"open",player:"Same",x:83,y:50,on:true,goal:true}],fdPresentationShots:{minute:2,ids:{0:12}}},q=fdActionPlan(m,null);return q.actors.every(x=>x.id===12)&&q.actors.length===2&&q.actors.at(-1).t1===.70&&fdBroadcastPhase(m).kind==="goal"})()'));

run(slice(watchSrc,'function fdSceneStep(','function fdScenePoint('));
assert(run('(()=>{const rows=[{key:"1:1",id:1,team:1,pos:"GK",home:true,anchor:[15,40],at:[15,40],fitness:100},{key:"1:2",id:2,team:1,pos:"CM",home:true,anchor:[43,40],at:[43,40],fitness:100},{key:"1:3",id:3,team:1,pos:"RW",home:true,duty:"attack",anchor:[74,16],at:[64,16],fitness:100},{key:"2:4",id:4,team:2,pos:"CB",home:false,anchor:[90,38],at:[90,38],fitness:70}],d={team:1,ids:[2,3]},plan={team:1,actors:[{id:2},{id:3}],outcome:"possession",target:[74,16]},start=[44,40],raw=JSON.stringify([rows,d,plan,start]),s=fdSceneTimeline(rows,start,plan,d,6000),pass=s.ball.find(x=>x.kind==="pass"),recv=s.tracks.find(x=>x.key==="1:3").points.find(x=>x.t===pass.t);return JSON.stringify(s.ball[0].p)===JSON.stringify(start)&&s.tracks.every((r,i)=>JSON.stringify(r.points[0].p)===JSON.stringify(rows[i].at)&&r.points.every((q,j)=>!j||Math.hypot(q.p[0]-r.points[j-1].p[0],q.p[1]-r.points[j-1].p[1])<=fdSceneRoleSpeed(rows[i])*(q.t-r.points[j-1].t)*s.seconds+1e-7))&&Math.abs(pass.p[0]-recv.p[0]-1.05)<1e-8&&Math.abs(pass.p[1]-recv.p[1]-.65)<1e-8&&s.tracks[0].points.at(-1).p[0]===15&&JSON.stringify([rows,d,plan,start])===raw})()'));
assert(run('(()=>{const a={pos:"GK",fitness:100},b={pos:"RW",fitness:100},c={pos:"RW",fitness:40};return fdSceneRoleSpeed(a)<fdSceneRoleSpeed(b)&&fdSceneRoleSpeed(c)<fdSceneRoleSpeed(b)&&fdSceneStep([20,20],[100,20],4)[0]===24})()'));
console.log('Continuous presentation: start continuity, role-specific bounded motion, pass receiver synchronization, keeper anchor and immutable data passed');

assert(run('(()=>{const scene={ball:[{p:[0,0],t:0},{p:[1,1],t:.2,kind:"receive",carrier:"a"},{p:[2,2],t:.5,kind:"carry",carrier:"a"},{p:[4,4],t:.7,kind:"pass",carrier:"b"},{p:[5,5],t:1,kind:"carry",carrier:"b"}]};return fdSceneCarrierAt(scene,.1)===null&&fdSceneCarrierAt(scene,.3)==="a"&&fdSceneCarrierAt(scene,.6)===null&&fdSceneCarrierAt(scene,.8)==="b"&&fdSceneCarrierAt(scene,1)==="b"})()'));

require('./spatial-engine.cjs');

require('./spatial-view.cjs');
