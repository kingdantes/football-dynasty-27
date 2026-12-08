// Imported by the existing Firebase module; all access is scoped to this authenticated user.
function fdOnlineConnect(api){
 const {get,set,ref,db,runTransaction,serverTimestamp,pack,unpack,context,draw,status}=api;
 let o={rooms:[],room:null,meta:null,uid:'',busy:false},generation=0;
 const key=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v),roomKey=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v);
 const r=(p)=>ref(db,p),read=async p=>{let timer;try{return (await Promise.race([get(r(p)),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Oda bilgisi okunamadı: bağlantı zaman aşımı.')),20000)})])).val()}finally{clearTimeout(timer)}},write=(p,v)=>set(r(p),v),root=id=>'fdSharedRooms/'+id;
 const index=(uid,id)=>'fdRoomIndex/'+uid+(id?'/'+id:'');
 const active=()=>{const c=context();return c?.active&&c?.uid===o.uid&&c.connected};
 function check(g){if(g!==generation||!active())throw Error('Oturum veya bağlantı değişti.')}
 function render(){if(context()?.active)draw()}
 function reset(uid){generation++;o={uid,room:null,rooms:[],busy:false};}
 async function action(fn){if(o.busy||!active())return;let g=generation;o.busy=true;o.error='';render();try{await fn(g)}catch(e){if(g===generation)o.error=e.message||'İşlem başarısız.'}finally{if(g===generation){o.busy=false;render()}}}
 async function loadList(g){const entries=await read(index(o.uid));check(g);const ids=Object.keys(entries||{}).filter(roomKey);const list=await Promise.all(ids.map(async id=>{try{const meta=await read(root(id)+'/meta');return meta?{id,name:meta.name,role:meta.owner===o.uid?'Ev sahibi':'Davetli'}:null}catch{return null}}));check(g);o.rooms=list.filter(Boolean)}
 async function loadRoom(id,g){
  const base=root(id),meta=await read(base+'/meta');check(g);if(!meta||(meta.owner!==o.uid&&meta.guest!==o.uid))throw Error('Oda bulunamadı veya bu hesaba davet yok.');
  const accepted=await read(base+'/accepted');check(g);let choices={},commands={},save=null;
  if(accepted===true){const [c,cmd,rev,year,week,clubs]=await Promise.all(['choices','commands','save/revision','save/year','save/week','save/clubs'].map(k=>read(base+'/'+k)));check(g);choices=c||{};commands=cmd||{};if(rev)save={revision:rev,year,week,clubs};}
  if(o.room!==id||o.save?.revision!==save?.revision)o.world=null;
  Object.assign(o,{room:id,meta,accepted,choices,commands,save});
 }
 const value=id=>document.getElementById(id)?.value||'';
 window.fdOnlineRefresh=()=>action(loadList);
 window.fdOnlineCopy=()=>navigator.clipboard.writeText(o.room||o.uid).catch(()=>prompt('Kodu kopyala:',o.room||o.uid));
 window.fdOnlineBack=()=>{if(o.busy)return;o.room=null;o.world=null;render();window.fdOnlineRefresh()};
 window.fdOnlineReload=()=>action(g=>loadRoom(o.room,g));
 window.fdOnlineCreate=()=>{let guest=value('fdGuestCode').trim(),name=value('fdRoomName').trim();return action(async g=>{if(!key(guest)||guest===o.uid||!name||name.length>60)throw Error('Geçerli farklı oyuncu kodu ve oda adı gir.');let id=crypto.randomUUID();await write(root(id),{meta:{owner:o.uid,guest,name,createdAt:serverTimestamp()},accepted:false});check(g);await write(index(o.uid,id),true);check(g);await loadRoom(id,g)})};
 window.fdOnlineOpen=(id)=>{id=id||value('fdRoomCode').trim();return action(async g=>{if(!roomKey(id))throw Error('Oda kodu geçersiz.');await loadRoom(id,g);if(o.meta.owner===o.uid||o.accepted){await write(index(o.uid,id),true);check(g)}})};
 window.fdOnlineAccept=()=>action(async g=>{if(o.meta?.guest!==o.uid||o.accepted)throw Error('Davet geçersiz.');await write(root(o.room)+'/accepted',true);check(g);await write(index(o.uid,o.room),true);check(g);await loadRoom(o.room,g)});
 window.fdOnlineChoose=()=>{let id=Number(value('fdOnlineClub'));return action(async g=>{if(!fdOnlineCatalog().some(c=>c.id===id)||!o.accepted||o.save)throw Error('Kulüp seçimi geçersiz.');await write(root(o.room)+'/choices/'+o.uid,id);check(g);await loadRoom(o.room,g)})};
 window.fdOnlineStart=()=>action(async g=>{if(o.meta?.owner!==o.uid||!o.accepted||o.save)throw Error('Oda hazır değil.');let a=o.choices[o.meta.owner],b=o.choices[o.meta.guest],world=fdOnlineWorld(a,b),state=await pack(JSON.stringify(world));check(g);if(state.length>9437184)throw Error('Kayıt boyutu sınırı aşıldı.');const path=r(root(o.room)+'/save'),clubs={[o.meta.owner]:a,[o.meta.guest]:b},stamp=serverTimestamp();const result=await runTransaction(path,x=>x===null?{revision:1,year:2026,week:1,clubs,state,updatedAt:stamp}:undefined,{applyLocally:false});check(g);if(!result.committed)throw Error('Sezon zaten başlatıldı.');await loadRoom(o.room,g)});
 window.fdOnlineReady=()=>{const command={revision:o.save?.revision,club:o.save?.clubs?.[o.uid],ready:true,formation:value('fdOnlineFormation'),mode:value('fdOnlineMode'),tactic:value('fdOnlineTactic'),instructions:Object.fromEntries(['press','tempo','width'].map(k=>[k,value('fdOnline_'+k)])),benchGK:false};return action(async g=>{if(!o.save||o.save.week>53||!confirm('Taktiğin bu hafta için kilitlenecek. Hazır mısın?'))return;await write(root(o.room)+'/commands/'+o.uid,command);check(g);await loadRoom(o.room,g)})};
 async function full(g){const record=await read(root(o.room)+'/save');check(g);if(!record||record.revision!==o.save?.revision)throw Error('Kayıt değişti. Odayı yenile.');const world=JSON.parse(await unpack(record.state));check(g);if(!world.fdShared||Object.hasOwn(world,'manager')||world.year!==record.year||world.week!==record.week)throw Error('Ortak kayıt uyumsuz.');return {record,world}}
 window.fdOnlineDetails=()=>action(async g=>{const {world}=await full(g);o.world=world});
 window.fdOnlineAdvance=()=>action(async g=>{if(o.meta?.owner!==o.uid||!o.save||o.save.week>53)throw Error('Hafta ilerletilemez.');const {record,world}=await full(g),commands=await read(root(o.room)+'/commands');check(g);const seed=crypto.getRandomValues(new Uint32Array(1))[0];const result=fdSharedLeagueResolve({meta:o.meta,accepted:true,phase:'career',save:{...record,world}},o.uid,record.revision,commands,seed),state=await pack(JSON.stringify(result.world));check(g);if(state.length>9437184)throw Error('Kayıt boyutu sınırı aşıldı.');const tx=await runTransaction(r(root(o.room)+'/save'),x=>x?.revision===record.revision?{...record,revision:record.revision+1,year:result.world.year,week:result.world.week,state,updatedAt:serverTimestamp()}:undefined,{applyLocally:false});check(g);if(!tx.committed)throw Error('Hafta başka cihazda işlendi.');await loadRoom(o.room,g);o.world=result.world});
 return {reset,html:()=>fdOnlineUI(o),busy:()=>o.busy,refresh:()=>o.room?window.fdOnlineReload():window.fdOnlineRefresh()};
}
