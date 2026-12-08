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
