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
