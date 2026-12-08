// Headless engine smoke test: no real Firebase account or browser is contacted.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const nodes=new Map();
function get(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return null},insertAdjacentHTML(){}});return nodes.get(id);}
const document={getElementById:get,querySelectorAll(){return [{value:'Türkçe'}]}};
const ctx=vm.createContext({console,document,alert:m=>{throw Error(m)},URL,Blob,Intl,CompressionStream,DecompressionStream,setInterval,clearInterval});
ctx.window=ctx;
const html=fs.readFileSync('public/index.html','utf8');
const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(inline,{filename:'index.inline.js'}).runInContext(ctx);
const moduleCode=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;\s*$/gm,'');new vm.Script(moduleCode,{filename:'cloud-module-syntax.js'});
for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js','public/match-engine.js','public/club-life.js','public/national.js','public/world-depth.js','public/football-depth.js','public/foundation.js'])new vm.Script(fs.readFileSync(p,'utf8'),{filename:p}).runInContext(ctx);
for(const [k,v] of Object.entries({managerName:'Test',managerBirth:'1996-02-10',managerNation:'Türkiye',managerBirthplace:'İstanbul',managerGender:'Erkek',managerLicense:'UEFA Pro',careerType:'club',clubChoice:'1'}))get(k).value=v;
const run=code=>vm.runInContext(code,ctx,{timeout:180000});
run('configureWorld(true);newGame()');
assert.equal(run('fdFoundationSystems.length'),41);assert(run('!S.fdFoundation'));
const stats=JSON.parse(run('JSON.stringify({clubs:S.clubs.length,players:S.players.length,leagues:leagueDefs.length,ids:new Set(S.players.map(p=>p.sourceKey)).size,valid:valid(S),allReal:S.players.every(p=>p.dataSource==="real-source"),lineup:S.lineup.filter(Boolean).length,facility:S.clubs.every(c=>c.facilities?.academy>=1),snapshotBytes:JSON.stringify(S).length})'));
console.log('Initial world',stats);
function checkSaveSize(){const raw=run('JSON.stringify(S)');const coded=run('fdEncodeSave(JSON.stringify(S))');ctx.coded=coded;const restored=run('fdDecodeSave(coded)');assert.deepEqual(JSON.parse(restored),JSON.parse(raw));const gzip=zlib.gzipSync(coded);const encoded=gzip.toString('base64');console.log('Save size: JSON',Buffer.byteLength(raw),'gzip',gzip.length,'base64',encoded.length);assert(encoded.length<9*1024*1024,'Cloud payload exceeds safety threshold');assert.equal(zlib.gunzipSync(Buffer.from(encoded,'base64')).toString(),coded);}
checkSaveSize();
assert(run('valid(S)'));
run('let invalidTest=JSON.parse(JSON.stringify(S));invalidTest.players[1].id=invalidTest.players[0].id');assert(!run('valid(invalidTest)'));run('invalidTest.players[1].id=S.players[1].id;invalidTest.players[1].club=999999999');assert(!run('valid(invalidTest)'));run('invalidTest.players[1].club=S.players[1].club;invalidTest.nextId=1');assert(!run('valid(invalidTest)'));run('invalidTest=null');
assert.deepEqual(JSON.parse(run('fdDecodeSave(fdEncodeSave(JSON.stringify({players:[{attrs:{a:null,b:12}},{attrs:{b:9}}]})))')),{players:[{attrs:{a:null,b:12}},{attrs:{b:9}}]});assert.throws(()=>run('fdDecodeSave(JSON.stringify({fdCodec:1,keys:["id","id"],attrKeys:[],rows:[],rest:{}}))'));console.log('Save integrity: duplicate IDs, orphan references, next ID and null attribute roundtrip passed');
assert(stats.clubs>=50);assert(stats.players>=2000);assert(stats.leagues>=5);assert.equal(stats.players,stats.ids);assert(stats.valid);assert(stats.allReal);assert.equal(stats.lineup,11);assert(stats.facility);
// A greedy first slot would steal the optimal player for the second slot.
assert.deepEqual(JSON.parse(run('JSON.stringify(fdAssignment([[10,9],[10,0]]))')),[1,0]);
assert.equal(run('fit("ST",{pos:"ST"})'),1);assert.equal(run('fit("GK",{pos:"ST"})'),0);
assert(run('new Set(S.lineup).size===11'));
assert(run('chooseBench(me(),S.lineup,"best").every(id=>playerById(id).pos!=="GK")'));
run('page="squad";render()');assert(get('app').innerHTML.includes('fd-pitch'));
run('page="staff";render()');assert(get('app').innerHTML.includes('Asistan menajer'));
run('page="home";render()');
assert(run('fdAnswer("doctor","Sakatlık durumumuz nasıl?",me()).includes("Sakat oyuncu yok")'));
assert(run('fdAnswer("sporting","Bütçemiz ne kadar?",me()).includes("Transfer bütçemiz")'));
run('S.manualXI={club:me().id,formation:S.formation,slots:S.lineup.slice()};let manualTest=S.lineup[0];autoLineup()');
assert(run('S.lineup[0]===manualTest'));run('fdClearManual();autoLineup()');
run('let rc=me(),ri=formationMap[S.formation].indexOf("ST");fdSetRole(ri,"role","PF");fdSetRole(ri,"duty","attack");let striker=playerById(S.lineup[ri]);fdSetPiece("penalty",String(striker.id));fdSetTeam("build","short")');assert.equal(run('fdSlotRole(me(),S.formation,ri,"ST").role'),'PF');assert(run('fdRoleFit(striker,"PF")>0'));assert(run('fdMatchSide(me(),true).team.build==="short"'));
run('page="roles";render()');assert(get('app').innerHTML.includes('Duran')||get('app').innerHTML.includes('duran'));run('page="home";render()');
run('advance(4)');assert(run('!fdDevData(S)'));assert(run('S.fdMatchReports.every(r=>!r.detail||r.detail.sides.every(s=>s.passes>=s.completed&&s.shots>=s.onTarget&&s.onTarget>=s.goals))'));assert(run('S.fdMatchReports.some(r=>r.detail?.sides.some(s=>s.passes>0))'));assert(run('roster(me().id).some(p=>p.fdPasses>0)'));assert(run('S.players.every(p=>(p.fdCompleted||0)<=(p.fdPasses||0)&&(p.fdOnTarget||0)<=(p.fdShots||0))'));console.log('Tactical role persistence and match-stat consistency passed');assert(run('fdFans(me()).posts.length>0'));assert(run('fdTraining(me()).last!==null'));assert(run('S.fdMatchReports.some(r=>r.detail&&r.detail.sides[0].possession+r.detail.sides[1].possession===90)'));assert(run('S.fdMatchReports.every(r=>r.rows.every(p=>p.minutes>0&&p.minutes<=90))'));assert(run('S.fdMatchReports.every(r=>r.rows.filter(p=>p.club===r.a).reduce((n,p)=>n+p.goals,0)===r.g1)'));console.log('Match event accounting and training passed');assert(run('roster(me().id).some(p=>p.fdMinutes>0)'));
console.log('Optimal assignment, tactical and staff screens, health and supporter simulation passed');
assert.equal(run('S.week'),5);assert.equal(run('S.fdFoundation.reports.length'),4);assert(run('S.fdSport.history.length>0&&S.fdSport.history.every(z=>z.points.length===1)'));assert(run('S.clubs.some(c=>c.stats.p>0)'));assert(run('S.clubs.every(c=>Number.isFinite(c.cash))'));
console.log('4 weeks simulated');
function checkRosterIndex(){assert(run('(()=>{let expected=new Map();for(let p of S.players){let a=expected.get(p.club)||[];a.push(p.id);expected.set(p.club,a)}return [...S.clubs.map(c=>c.id),0].every(id=>{let a=roster(id).map(p=>p.id).sort((a,b)=>a-b),b=(expected.get(id)||[]).sort((a,b)=>a-b);return a.length===b.length&&a.every((x,i)=>x===b[i])})})()'))}
checkRosterIndex();run('let perfPlayer=roster(me().id)[0],perfClub=perfPlayer.club;fdRosterMove(perfPlayer,0)');checkRosterIndex();run('fdRosterMove(perfPlayer,perfClub)');checkRosterIndex();console.log('Incremental roster moves preserve authoritative player membership');
const snap=run('JSON.stringify(S)');
ctx.saved=snap;
run('gameCloud.load(JSON.parse(saved))');
assert.equal(run('S.worldVersion'),5);assert.equal(run('S.week'),5);assert.equal(run('leagueDefs.length'),stats.leagues);
for(let i=0;i<47;i++)run('if(me())fdFans(me()).board=80;advance(1)');assert.equal(run('S.week'),52);assert(run('S.clubs.every(c=>c.stats.p===2*(S.clubs.filter(x=>x.country===c.country&&x.tier===c.tier).length-1))'));console.log('All clubs played full provisional double-round-robin seasons');assert(run('fdCups().competitions.length>50'));assert(run('fdCups().competitions.every(c=>c.winner>0&&c.teams.length===1)'));assert(run('S.fdMatchReports.length>0'));assert(run('S.fdMatchReports.some(r=>r.rows.length>0)'));assert(run('S.fdMatchReports.some(r=>r.detail?.events.length>0)'));assert(run('S.fdNational.cup.winner.length>0'));assert(run('S.players.some(p=>p.fdCaps>0)'));console.log('National cup and exact match reports passed');console.log('Domestic and continental cups completed without changing league totals');run('advance(1)');
assert.equal(run('S.year'),2027);assert(run('S.players.some(p=>p.generated)'));assert(run('valid(S)'));
console.log('Season rollover, youth intake and max save reload passed');
checkSaveSize();
run('S.clubs[0].cash=S.clubs[0].revenue;S.clubs[0].ban=0;S.clubs[0].facilityProject=null');assert(run('queueFacility(S.clubs[0],"training")'));run('S.clubs[0].facilityProject.weeks=1;clubFinances()');assert(run('!S.clubs[0].facilityProject'));console.log('Facility project passed');
assert.equal(run('fdCareerPath("example",1)'),'users/example/career');assert.equal(run('fdCareerPath("example",2)'),'users/example/careerSlots/slot2');assert.throws(()=>run('fdCareerPath("bad/uid",1)'));assert.throws(()=>run('fdCareerPath("example",4)'));
assert(run('fdWorldAwards().length>0'));assert(run('S.fdRetired.length>0'));assert(run('fdRecordsPage().includes("Yıllık ödüller")'));
run('let initialPopulation=S.players.length');for(let i=0;i<52;i++)run('if(me())fdFans(me()).board=80;advance(1)');assert.equal(run('S.year'),2028);assert(run('valid(S)'));checkSaveSize();assert.equal(run('S.fdFoundation.reports.length'),104);assert(run('S.fdMega?.seasons?.length>=1'));assert(run('S.players.some(p=>p.fdAcademyOrigin?.year>=2027)'));assert(run('S.fdSport.history.every(z=>z.points.length<=28)&&S.fdSport.history.length<=120'));console.log('Second full season and preserved statistics passed');
const rolloverCount=process.env.FD_LONG_ROLLOVER==='1'?48:8;for(let i=0;i<rolloverCount;i++){run('S.week=52;endSeason()');assert.equal(run('S.year'),2029+i);assert(run('valid(S)'));checkRosterIndex();console.log('Accelerated rollover verified:',2029+i,'players:',run('S.players.length'));if((i+1)%10===0){checkSaveSize();assert(run('S.players.length<initialPopulation*1.8'))}}assert.equal(run('S.year'),2028+rolloverCount);assert(run('valid(S)'));assert(run('S.players.length<initialPopulation*1.8'));assert(run('S.clubs.every(c=>roster(c.id).filter(p=>p.pos==="GK").length>=2)'));assert(run('S.players.every(p=>Number.isFinite(p.value))'));checkSaveSize();console.log((2+rolloverCount)+' season transitions (2 full seasons; '+rolloverCount+' accelerated), roster sustainability, valid saves and isolated slot paths passed');
run('configureWorld(false);oldNewGame()');
assert.equal(run('S.worldVersion'),4);
const old=run('JSON.stringify(S)');ctx.old=old;
run('configureWorld(true);gameCloud.load(JSON.parse(old))');
assert.equal(run('S.worldVersion'),4);assert.equal(run('S.clubs.length'),216);assert.equal(run('leagueDefs.length'),11);
console.log('Legacy v04 save loaded without changing club count');

run('S.week=28;let buyer=me(),seller=S.clubs.find(c=>c.country!==buyer.country&&roster(c.id).length>15);let target=roster(seller.id).find(p=>p.age>=18&&p.age<30);seller.rep=45;target.loyalty=25;target.ambition=45;target.nat=buyer.country;target.contract=1;target.wage=1000;target.ability=40;target.morale=80;buyer.rep=99;buyer.quality=99;buyer.revenue=1e9;buyer.cash=1e8;buyer.budget=1e8;buyer.ban=0;let terms={type:"pre",fee:0,deferred:0,wage:2000,years:3,role:"star",agent:1000,bonus:0,release:0};');
assert(run('fdCanPre(target,buyer)'));run('fdMarketAdvanced.status="bosman"');assert(run('fdMarketEligible(target,buyer)'));run('fdMarketAdvanced.status="free"');assert(!run('fdMarketEligible(target,buyer)'));run('fdMarketAdvanced.status="all"');assert.equal(run('fdEvaluate(target,buyer,terms)'),'');run('fdApplyDeal(target,buyer,terms)');assert.equal(run('fdReserve(buyer)'),24000);assert.equal(run('willingness(target,buyer,2000)'),0);
run('S.week=52;endSeason()');assert(run('playerById(target.id)?.club===buyer.id'));assert.equal(run('fdContracts().pre.length'),0);console.log('International precontract, wage reservation and season-end arrival passed');
run('S.week=1;let loanTarget=roster(seller.id).find(p=>p.age<30&&!p.injury);loanTarget.loyalty=25;loanTarget.ambition=45;loanTarget.nat=buyer.country;loanTarget.contract=3;loanTarget.wage=2000;loanTarget.ability=40;loanTarget.value=100000;let loanTerms={type:"loan",fee:10000,deferred:0,wage:1200,years:1,role:"star",agent:0,bonus:0,release:0};buyer.revenue=1e9;buyer.cash=1e8;buyer.budget=1e8;buyer.ban=0;');
assert.equal(run('fdEvaluate(loanTarget,buyer,loanTerms)'),'');run('fdApplyDeal(loanTarget,buyer,loanTerms)');assert(run('loanTarget.club===buyer.id&&loanTarget.wage===1200'));run('S.week=52;endSeason()');assert(run('playerById(loanTarget.id)?.club===seller.id&&playerById(loanTarget.id)?.wage===2000'));console.log('Loan arrival and season-end return passed');

run('S.week=1;let liveA=me(),liveB=S.clubs.find(c=>c.id!==liveA.id);let liveTest=fdCreateMatch(liveA,liveB,true);let liveSide=liveTest.sides.find(x=>x.mine);let slot=liveSide.slots.findIndex((pos,i)=>liveSide.bench.some(id=>fdCanSub(liveSide,i,id)));let incoming=liveSide.bench.find(id=>fdCanSub(liveSide,slot,id));');
assert(run('slot>=0'));assert(run('fdSub(liveTest,liveSide,slot,incoming)'));assert(run('!fdCanSub(liveSide,slot,incoming)'));run('fdRunMatch(liveTest,45)');assert.equal(run('liveTest.minute'),45);run('fdRunMatch(liveTest,90)');assert(run('liveTest.finished&&liveSide.subs<=5&&(liveSide.subWindows||0)<=3'));assert(run('liveTest.shotLog.every(q=>q.xg>=0&&q.xg<=1&&(!q.goal||q.on))'));assert(run('liveTest.sides.every(s=>Math.abs(s.xg-liveTest.shotLog.filter(q=>q.team===s.id).reduce((n,q)=>n+q.xg,0))<1e-8)'));assert(run('liveTest.sides.every(s=>s.shots>=s.onTarget&&s.onTarget>=s.goals)'));
run('let suspended=roster(me().id).find(p=>!p.injury);suspended.fdBan=1');assert(run('!choose(me(),"best",S.formation,false).includes(suspended.id)&&!chooseBench(me(),[]).includes(suspended.id)'));console.log('Live match steps, no repeated substitutions and suspension selection passed');
run('fdNatCache=null;let nations=fdNationalPool();let selectedNat=[...nations.keys()][0];let natState=fdNatGet();natState.manager=selectedNat;natState.callups=[];fdNatAuto()');assert(run('fdNational().callups.length<=23&&fdNational().callups.every(id=>playerById(id)?.nat===fdNational().manager)'));console.log('National callup nationality constraints passed');

run('let windowTest=fdCreateMatch(me(),S.clubs.find(c=>c.id!==me().id),true),windowSide=windowTest.sides.find(s=>s.mine);windowSide.clock=80;windowSide.subWindows=3;windowSide.lastSubMinute=75');assert(run('!windowSide.slots.some((_,i)=>windowSide.bench.some(id=>fdCanSub(windowSide,i,id)))'));run('windowSide.clock=45');assert(run('windowSide.slots.some((_,i)=>windowSide.bench.some(id=>fdCanSub(windowSide,i,id)))'));console.log('Three substitution windows and halftime exemption passed');
