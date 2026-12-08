const assert=require('node:assert/strict'),{fdRoomCreate,fdRoomMember,fdRoomAccept,fdRoomInitialSave,fdRoomAdvance}=require('../prototypes/shared-room.cjs');
let room=fdRoomCreate('host','guest','Ortak kariyer',1);
assert(fdRoomMember(room,'host'));assert(!fdRoomMember(room,'guest'));assert(!fdRoomMember(room,'other'));assert.throws(()=>fdRoomAccept(room,'other'));
room=fdRoomAccept(room,'guest');assert(fdRoomMember(room,'guest'));assert.throws(()=>fdRoomAccept(room,'guest'));
let world={fdShared:true,year:2026,week:1,clubs:[{id:1},{id:2}]},clubs={host:1,guest:2};
assert.throws(()=>fdRoomInitialSave(room,'guest',world,clubs));assert.throws(()=>fdRoomInitialSave(room,'host',{...world,manager:{}},clubs));assert.throws(()=>fdRoomInitialSave(room,'host',world,{host:1,guest:1}));
room=fdRoomInitialSave(room,'host',world,clubs);
assert.throws(()=>fdRoomAdvance(room,'host',1,{...world,week:2},{host:1}));assert.throws(()=>fdRoomAdvance(room,'guest',1,{...world,week:2},{host:1,guest:1}));
room=fdRoomAdvance(room,'host',1,{...world,week:2},{host:1,guest:1});assert.equal(room.save.revision,2);assert.throws(()=>fdRoomAdvance(room,'host',1,{...world,week:3},{host:1,guest:1}));assert.throws(()=>fdRoomAdvance(room,'host',2,{...world,week:4},{host:2,guest:2}));console.log('Shared-room prototype: invite, membership, distinct clubs, private save rejection, readiness and stale revision checks passed');
