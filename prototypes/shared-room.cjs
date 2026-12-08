'use strict';
// Prototype protocol, not wired to the production menu. Trusted family room,
// not a server-authoritative anti-cheat system. Never use a solo save as room state.
function fdRoomKey(v){return typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v)}
function fdRoomCreate(owner,guest,name,now){
 if(!fdRoomKey(owner)||!fdRoomKey(guest)||owner===guest)throw Error('İki farklı hesap gerekli');
 return {meta:{owner,guest,name:String(name||'Ortak kariyer').trim().slice(0,60),createdAt:now},accepted:false,phase:'lobby'};
}
function fdRoomMember(room,uid){return !!room&&(room.meta.owner===uid||room.accepted===true&&room.meta.guest===uid)}
function fdRoomAccept(room,uid){if(!room||room.meta.guest!==uid||room.accepted)throw Error('Davet geçersiz');return {...room,accepted:true}}
function fdRoomInitialSave(room,uid,world,managerClubs){
 if(!fdRoomMember(room,uid)||uid!==room.meta.owner||!room.accepted||room.phase!=='lobby'||room.save)throw Error('Oda hazır değil');
 const {owner,guest}=room.meta;
 if(!Number.isInteger(managerClubs?.[owner])||!Number.isInteger(managerClubs?.[guest])||managerClubs[owner]===managerClubs[guest]||!world?.clubs?.some(c=>c.id===managerClubs[owner])||!world?.clubs?.some(c=>c.id===managerClubs[guest]))throw Error('İki farklı geçerli kulüp gerekli');
 // The engine has to generate a separate shared world without either user's personal save.
 if(world.fdShared!==true||typeof world.manager!=='undefined')throw Error('Tek kişilik kayıt ortak odaya aktarılamaz');
 return {...room,phase:'career',save:{revision:1,year:world.year,week:world.week,clubs:managerClubs,world}};
}
function fdRoomAdvance(room,uid,expected,nextWorld,ready){
 if(!fdRoomMember(room,uid)||uid!==room.meta.owner||room.phase!=='career'||room.save.revision!==expected)throw Error('Eski sürüm veya yetkisiz işlem');
 if(ready?.[room.meta.owner]!==expected||ready?.[room.meta.guest]!==expected)throw Error('İki menajer de hazır olmalı');
 let s=room.save,next=nextWorld;
 if(!next?.fdShared||typeof next.manager!=='undefined'||!(next.year===s.year&&next.week===s.week+1||s.week===52&&next.year===s.year+1&&next.week===1))throw Error('Geçersiz hafta geçişi');
 return {...room,save:{...s,revision:expected+1,year:next.year,week:next.week,world:next}};
}
if(typeof module!=='undefined')module.exports={fdRoomCreate,fdRoomMember,fdRoomAccept,fdRoomInitialSave,fdRoomAdvance};
