const fs=require('node:fs'),assert=require('node:assert/strict');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {ref,set,get}=require('firebase/database');
(async()=>{
 const rules={rules:{'.read':false,'.write':false,users:{$uid:{'.read':'auth != null && auth.uid === $uid','.write':'auth != null && auth.uid === $uid'}},...JSON.parse(fs.readFileSync('online/room-rules.json','utf8'))}};
 const env=await initializeTestEnvironment({projectId:'demo-fd27',database:{rules:JSON.stringify(rules)}});
 try{
 const h=env.authenticatedContext('host').database(),g=env.authenticatedContext('guest').database(),x=env.authenticatedContext('outsider').database(),anon=env.unauthenticatedContext().database(),r='fdSharedRooms/room1',p=(db,path)=>ref(db,path),w=(db,path,v)=>set(p(db,path),v),q=(db,path)=>get(p(db,path));
 await assertSucceeds(w(h,'users/host/career',{marker:'private'}));await assertFails(q(g,'users/host/career'));await assertFails(w(g,'users/host/career',null));
 await assertFails(q(anon,'fdSharedRooms'));await assertFails(q(h,'fdSharedRooms'));
 const meta={owner:'host',guest:'guest',name:'Test',createdAt:1};
 await assertFails(w(x,r,{meta,accepted:false}));
 await assertFails(w(h,r,{meta,accepted:false,save:{state:'forged'}}));
 await assertSucceeds(w(h,r,{meta,accepted:false}));
 await assertSucceeds(q(g,r+'/meta'));await assertFails(q(g,r));await assertFails(q(x,r+'/meta'));await assertFails(q(anon,r+'/meta'));
 await assertFails(w(h,r+'/accepted',true));await assertFails(w(x,r+'/accepted',true));
 await assertFails(w(g,'fdRoomIndex/guest/room1',true));await assertSucceeds(w(g,r+'/accepted',true));
 await assertSucceeds(q(g,r));await assertFails(q(x,r));await assertSucceeds(w(h,'fdRoomIndex/host/room1',true));await assertSucceeds(w(g,'fdRoomIndex/guest/room1',true));await assertFails(q(x,'fdRoomIndex/host'));await assertFails(w(h,'fdRoomIndex/guest/room1',null));await assertFails(w(x,'fdRoomIndex/outsider/room1',true));
 await assertFails(w(g,r+'/choices/host',1));await assertSucceeds(w(h,r+'/choices/host',1));await assertSucceeds(w(g,r+'/choices/guest',2));
 let record={revision:1,year:2026,week:1,state:'test',clubs:{host:1,guest:2},updatedAt:1};
 await assertFails(w(g,r+'/save',record));await assertFails(w(h,r+'/save',{...record,clubs:{host:1,guest:1}}));await assertSucceeds(w(h,r+'/save',record));await assertFails(w(g,r+'/choices/guest',3));await assertFails(w(h,r+'/meta/guest','outsider'));
 const cmd=(club)=>({revision:1,club,ready:true,formation:'4-4-2',mode:'best',tactic:'attack',benchGK:false,instructions:{press:'normal',tempo:'normal',width:'normal'}});
 await assertFails(w(h,r+'/commands/guest',cmd(2)));await assertFails(w(g,r+'/commands/guest',cmd(1)));await assertFails(w(g,r+'/commands/guest',{...cmd(2),formation:'bogus'}));await assertSucceeds(w(h,r+'/commands/host',cmd(1)));await assertFails(w(h,r+'/save',{...record,revision:2,week:2}));await assertSucceeds(w(g,r+'/commands/guest',cmd(2)));await assertFails(w(g,r+'/commands/guest',{...cmd(2),tactic:'defense'}));await assertFails(w(g,r+'/commands/guest',null));await assertFails(w(h,r+'/save',{...record,revision:2,week:3}));await assertFails(w(g,r+'/save',{...record,revision:2,week:2}));await assertSucceeds(w(h,r+'/save',{...record,revision:2,week:2}));await assertFails(w(h,r+'/save',{...record,revision:3,week:3}));await assertFails(w(h,r,null));assert.equal((await q(g,r+'/save/revision')).val(),2);


 // Current revision 2, both previous readiness records are stale.
 const bid={revision:2,club:1,player:100,seller:2,fee:100000,wage:5000,years:3};
 await assertFails(w(g,r+'/proposals/host',bid));
 await assertFails(w(h,r+'/proposals/host',{...bid,club:2}));
 await assertFails(w(h,r+'/proposals/host',{...bid,fee:-1}));
 await assertFails(w(g,r+'/commands/guest',{...cmd(2),revision:2,approve:true}));
 await assertSucceeds(w(h,r+'/proposals/host',bid));
 await assertFails(w(h,r+'/proposals/host',{...bid,fee:200000}));
 await assertFails(w(h,r+'/proposals/host',null));
 await assertFails(w(h,r+'/commands/host',{...cmd(1),revision:2,approve:true}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:2,approve:true}));
 await assertFails(w(g,r+'/proposals/guest',{...bid,club:2,seller:1}));
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:2,approve:false}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:3,week:3}));
 await assertFails(w(h,r+'/proposals/host',bid));
 console.log('Immutable shared proposals, ownership, current revision and explicit sale consent passed');

 const loan={...bid,revision:3,kind:'loan',years:1};
 await assertFails(w(h,r+'/proposals/host',{...loan,years:2}));
 await assertSucceeds(w(h,r+'/proposals/host',loan));
 await assertFails(w(g,r+'/commands/guest',{...cmd(2),revision:3,approve:true}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:3,approve:true,approveKind:'loan'}));
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:3,approve:false}));
 await assertFails(w(h,r+'/save',{...record,revision:4,week:4}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:4,week:4,contractRevision:4}));
 await assertFails(w(h,r+'/proposals/host',{...loan,revision:4,kind:'renew',seller:1,fee:1000}));
 await assertSucceeds(w(h,r+'/proposals/host',{...loan,revision:4,kind:'renew',seller:1,fee:0}));
 console.log('Typed contract security and legacy-client revision guard passed');
 // Seed a late-season record only in emulator, then test real client writes.
 await env.withSecurityRulesDisabled(async context=>{await set(ref(context.database(),r+'/save'),{...record,revision:53,week:53})});
 await assertFails(w(h,r+'/save',{...record,revision:54,year:2027,week:1}));
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:53}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:53}));
 await assertFails(w(h,r+'/save',{...record,revision:54,year:2028,week:1}));
 await assertFails(w(h,r+'/save',{...record,revision:54,year:2027,week:2}));
 await assertFails(w(g,r+'/save',{...record,revision:54,year:2027,week:1}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:54,year:2027,week:1}));
 await assertFails(w(h,r+'/save',{...record,revision:55,year:2027,week:2}));
 assert.equal((await q(g,r+'/save/year')).val(),2027);
 console.log('Sequential season rollover permission and readiness tests passed');
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:54}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:54}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:55,year:2027,week:2,worldRevision:55}));
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:55}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:55}));
 await assertFails(w(h,r+'/save',{...record,revision:56,year:2027,week:3}));
 await assertFails(w(h,r+'/save',{...record,revision:56,year:2027,week:3,worldRevision:55}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:56,year:2027,week:3,worldRevision:56}));
 console.log('Multi-league revision guard passed');
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:56}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:56}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:57,year:2027,week:4,worldRevision:57,cupRevision:57}));
 await assertSucceeds(w(h,r+'/commands/host',{...cmd(1),revision:57}));
 await assertSucceeds(w(g,r+'/commands/guest',{...cmd(2),revision:57}));
 await assertFails(w(h,r+'/save',{...record,revision:58,year:2027,week:5,worldRevision:58}));
 await assertFails(w(h,r+'/save',{...record,revision:58,year:2027,week:5,worldRevision:58,cupRevision:57}));
 await assertSucceeds(w(h,r+'/save',{...record,revision:58,year:2027,week:5,worldRevision:58,cupRevision:58}));
 console.log('Shared cup revision guard passed');
 console.log('Firebase emulator: private solo data, invite-only rooms, own club and command isolation, immutable ready commands, host-only revision advance and stale rejection passed');
 }finally{await env.cleanup()}
})().catch(e=>{console.error(e);process.exitCode=1});
