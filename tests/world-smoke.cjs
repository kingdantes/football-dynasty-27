// Headless engine smoke test: no real Firebase account or browser is contacted.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const nodes=new Map();
function get(id){if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:'',classList:{add(){},remove(){},toggle(){}},querySelector(){return null},insertAdjacentHTML(){}});return nodes.get(id);}
const document={getElementById:get,querySelectorAll(){return [{value:'Türkçe'}]}};
const ctx=vm.createContext({console,document,alert:m=>{throw Error(m)},URL,Blob,Intl,CompressionStream,DecompressionStream});
ctx.window=ctx;
const html=fs.readFileSync('public/index.html','utf8');
const inline=html.match(/<script>([\s\S]*?)<\/script>/)[1];
new vm.Script(inline,{filename:'index.inline.js'}).runInContext(ctx);
const moduleCode=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;\s*$/gm,'');new vm.Script(moduleCode,{filename:'cloud-module-syntax.js'});
for(const p of ['public/world-data.js','public/world-engine.js'])new vm.Script(fs.readFileSync(p,'utf8'),{filename:p}).runInContext(ctx);
for(const [k,v] of Object.entries({managerName:'Test',managerBirth:'1996-02-10',managerNation:'Türkiye',managerBirthplace:'İstanbul',managerGender:'Erkek',managerLicense:'UEFA Pro',careerType:'club',clubChoice:'1'}))get(k).value=v;
const run=code=>vm.runInContext(code,ctx,{timeout:180000});
run('configureWorld(true);newGame()');
const stats=JSON.parse(run('JSON.stringify({clubs:S.clubs.length,players:S.players.length,leagues:leagueDefs.length,ids:new Set(S.players.map(p=>p.sourceKey)).size,valid:valid(S),allReal:S.players.every(p=>p.dataSource==="real-source"),lineup:S.lineup.filter(Boolean).length,facility:S.clubs.every(c=>c.facilities?.academy>=1),snapshotBytes:JSON.stringify(S).length})'));
console.log('Initial world',stats);
function checkSaveSize(){const raw=run('JSON.stringify(S)');const gzip=zlib.gzipSync(raw);const encoded=gzip.toString('base64');console.log('Save size: JSON',Buffer.byteLength(raw),'gzip',gzip.length,'base64',encoded.length);assert(encoded.length<12*1024*1024,'Cloud payload exceeds safety threshold');assert.equal(zlib.gunzipSync(Buffer.from(encoded,'base64')).toString(),raw);}
checkSaveSize();
assert(stats.clubs>=50);assert(stats.players>=2000);assert(stats.leagues>=5);assert.equal(stats.players,stats.ids);assert(stats.valid);assert(stats.allReal);assert.equal(stats.lineup,11);assert(stats.facility);
run('advance(4)');
assert.equal(run('S.week'),5);assert(run('S.clubs.some(c=>c.stats.p>0)'));assert(run('S.clubs.every(c=>Number.isFinite(c.cash))'));
console.log('4 weeks simulated');
const snap=run('JSON.stringify(S)');
ctx.saved=snap;
run('gameCloud.load(JSON.parse(saved))');
assert.equal(run('S.worldVersion'),5);assert.equal(run('S.week'),5);assert.equal(run('leagueDefs.length'),stats.leagues);
run('advance(47)');assert.equal(run('S.week'),52);assert(run('S.clubs.every(c=>c.stats.p===2*(S.clubs.filter(x=>x.country===c.country&&x.tier===c.tier).length-1))'));console.log('All clubs played full provisional double-round-robin seasons');run('advance(1)');
assert.equal(run('S.year'),2027);assert(run('S.players.some(p=>p.generated)'));assert(run('valid(S)'));
console.log('Season rollover, youth intake and max save reload passed');
checkSaveSize();
run('S.clubs[0].cash=S.clubs[0].revenue;S.clubs[0].ban=0;S.clubs[0].facilityProject=null');assert(run('queueFacility(S.clubs[0],"training")'));run('S.clubs[0].facilityProject.weeks=1;clubFinances()');assert(run('!S.clubs[0].facilityProject'));console.log('Facility project passed');
run('configureWorld(false);oldNewGame()');
assert.equal(run('S.worldVersion'),4);
const old=run('JSON.stringify(S)');ctx.old=old;
run('configureWorld(true);gameCloud.load(JSON.parse(old))');
assert.equal(run('S.worldVersion'),4);assert.equal(run('S.clubs.length'),216);assert.equal(run('leagueDefs.length'),11);
console.log('Legacy v04 save loaded without changing club count');
