const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
 let db={users:{host:{career:{rev:7,marker:'unchanged'}}}},writes=[];
 const get=p=>p.split('/').reduce((v,k)=>v?.[k],db)??null;
 const put=(p,v)=>{let a=p.split('/'),last=a.pop(),parent=db;for(let k of a)parent=parent[k]??={};if(v===null)delete parent[last];else parent[last]=v;writes.push(p)};
 const html=fs.readFileSync('public/index.html','utf8'),shell=html.replace(/<script src="[^"]+"><\/script>/g,'').replace(/<script type="module">[\s\S]*?<\/script>/,'').replace(/<link rel="stylesheet" href="tactics.css">/,'');
 const moduleCode=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;\s*$/gm,'');
 async function session(uid){
  const page=await browser.newPage({viewport:{width:390,height:844}});let errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(uid,e.message)});page.on('dialog',d=>d.accept());
  await page.route('http://localhost:9123/',r=>r.fulfill({contentType:'text/html',body:shell}));await page.goto('http://localhost:9123/');
  await page.addStyleTag({path:'public/tactics.css'});
  for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js','public/match-engine.js','public/club-life.js','public/national.js','public/world-depth.js','public/football-depth.js','public/career-hub.js','public/shared-league.js','public/online-transfers.js','public/online-ui.js','public/online-cloud.js'])await page.addScriptTag({path:p});
  await page.exposeFunction('__read',p=>get(p));await page.exposeFunction('__write',(p,v)=>put(p,v));await page.exposeFunction('__cas',(p,old,v)=>{if(JSON.stringify(get(p))!==JSON.stringify(old))return false;put(p,v);return true});
  await page.evaluate(uid=>{
   Object.assign(window,{initializeApp:()=>({}),getAuth:()=>({}),getDatabase:()=>({}),GoogleAuthProvider:class{},signInWithPopup:async()=>{},signOut:async()=>{},ref:(db,p)=>p,get:async p=>{let x=await __read(p);return {val:()=>x}},set:(p,v)=>__write(p,v),onValue:(p,fn)=>{queueMicrotask(async()=>{let x=p==='.info/connected'?true:await __read(p);fn({val:()=>x})});return ()=>{}},onAuthStateChanged:(a,fn)=>queueMicrotask(()=>fn({uid,displayName:uid})),serverTimestamp:()=>Date.now(),runTransaction:async(p,fn)=>{let x=await __read(p),v=fn(x);return {committed:v!==undefined&&await __cas(p,x,v)}}});
  },uid);
  await page.addScriptTag({content:'(()=>{'+moduleCode+'})()'});
  await page.waitForFunction(()=>document.querySelectorAll('.fd-hub-slot').length===3);await page.getByRole('button',{name:'Çevrimiçi / ortak kariyer',exact:true}).click();await page.locator('#fdRoomName').waitFor();await page.getByRole('button',{name:'Oda oluştur',exact:true}).waitFor();await page.waitForFunction(()=>!document.querySelector('button[onclick="fdOnlineCreate()"]').disabled);
  return {page,errors};
 }
 const host=await session('host'),guest=await session('guest'),h=host.page,g=guest.page;
 await h.locator('#fdRoomName').fill('Kardeşler ligi');await h.locator('#fdGuestCode').fill('guest');await h.getByRole('button',{name:'Oda oluştur',exact:true}).click();await h.getByText('Davet bekleniyor',{exact:false}).waitFor();
 const id=Object.keys(db.fdSharedRooms)[0];assert(id);await g.locator('#fdRoomCode').fill(id);await g.getByRole('button',{name:'Odayı aç',exact:true}).click();await g.getByRole('button',{name:'Daveti kabul et',exact:true}).click();await g.locator('#fdOnlineClub').waitFor();
 await h.getByRole('button',{name:'Odayı yenile',exact:true}).click();await h.locator('#fdOnlineClub').waitFor();let pair=await h.evaluate(()=>{let cat=fdOnlineCatalog(),a=cat[0],b=cat.find(x=>x.country!==a.country&&cat.filter(c=>c.country===a.country||c.country===x.country).length<=100);return [a.id,b.id]});
 await h.locator('#fdOnlineClub').selectOption(String(pair[0]));await h.getByRole('button',{name:'Kulübümü kaydet',exact:true}).click();await h.waitForFunction(()=>!document.querySelector('button[onclick="fdOnlineChoose()"]').disabled);
 await g.getByRole('button',{name:'Odayı yenile',exact:true}).click();await g.waitForFunction(()=>!document.querySelector('button[onclick="fdOnlineChoose()"]').disabled);await g.locator('#fdOnlineClub').selectOption(String(pair[1]));await g.getByRole('button',{name:'Kulübümü kaydet',exact:true}).click();await g.waitForFunction(()=>!document.querySelector('button[onclick="fdOnlineChoose()"]').disabled);
 await h.getByRole('button',{name:'Odayı yenile',exact:true}).click();await h.getByRole('button',{name:'Ortak sezonu başlat',exact:true}).click();await h.locator('#fdOnlineFormation').waitFor({timeout:60000});
 await g.getByRole('button',{name:'Odayı yenile',exact:true}).click();await g.locator('#fdOnlineFormation').waitFor();
 await h.getByRole('button',{name:'Kadro, puan durumu ve sonuçları getir',exact:true}).click();await h.getByText('Ortak transfer merkezi',{exact:true}).waitFor();
 await h.locator('#fdTransferPlayer').selectOption(await h.locator('#fdTransferPlayer option:not([hidden])').nth(1).getAttribute('value'));await h.getByRole('button',{name:'Teklif gönder',exact:true}).click();await h.getByText('Gönderilen teklif:',{exact:false}).waitFor();
 assert.equal(db.fdSharedRooms[id].proposals.host.revision,1);
 assert.equal(db.fdSharedRooms[id].save.revision,1);assert.equal(db.fdSharedRooms[id].save.worldRevision,1);assert.equal(db.fdSharedRooms[id].save.cupRevision,1);assert(db.fdSharedRooms[id].save.state.startsWith('gz:'));
 await h.locator('#fdOnlineFormation').selectOption('4-4-2');await h.locator('#fdOnlineHalftime').selectOption('adaptive');const keeper=await h.locator('#fdXI0 option').nth(1).getAttribute('value');await h.locator('#fdXI0').selectOption(keeper);await h.getByRole('button',{name:'İlk 11 ve yedekleri ön izle',exact:true}).click();await h.getByText('Yedekler:',{exact:false}).waitFor();await h.getByRole('button',{name:'Durumu yenile',exact:true}).click();await h.waitForFunction(()=>!document.querySelector('button[onclick="fdOnlineReady()"]').disabled);assert.equal(await h.locator('#fdOnlineFormation').inputValue(),'4-4-2');assert.equal(await h.locator('#fdXI0').inputValue(),keeper);assert.equal(await h.locator('#fdOnlineHalftime').inputValue(),'adaptive');await h.getByRole('button',{name:'Hazırım',exact:true}).click();await h.waitForFunction(()=>!document.querySelector('#fdOnlineFormation'));assert(await h.getByRole('button',{name:'Haftayı oynat',exact:true}).isDisabled());assert.equal(db.fdSharedRooms[id].commands.host.xi[0],Number(keeper));assert.equal(db.fdSharedRooms[id].commands.host.halftime,'adaptive');
 await g.locator('#fdOnlineFormation').selectOption('3-5-2');await g.getByRole('button',{name:'Hazırım',exact:true}).click();await g.waitForFunction(()=>!document.querySelector('#fdOnlineFormation'));
 await h.getByRole('button',{name:'Durumu yenile',exact:true}).click();await h.getByRole('button',{name:'Haftayı oynat',exact:true}).click();await h.getByText('Hafta 2/52',{exact:false}).waitFor({timeout:60000});
 assert.equal(db.fdSharedRooms[id].save.revision,2);assert.equal(db.fdSharedRooms[id].save.worldRevision,2);assert.equal(db.fdSharedRooms[id].save.cupRevision,2);assert.equal(db.fdSharedRooms[id].save.tacticsRevision,2);assert.equal(db.fdSharedRooms[id].save.week,2);
 await g.getByRole('button',{name:'Durumu yenile',exact:true}).click();await g.getByText('Hafta 2/52',{exact:false}).waitFor();await g.getByRole('button',{name:'Kadro, puan durumu ve sonuçları getir',exact:true}).click();await g.getByText('Puan durumu',{exact:true}).waitFor();await g.getByRole('heading',{name:'Kupalar',exact:true}).waitFor();await g.getByRole('heading',{name:'Uluslararası Kulüpler Kupası',exact:true}).waitFor();
 assert.deepEqual(db.users.host.career,{rev:7,marker:'unchanged'});assert(writes.every(p=>p.startsWith('fdSharedRooms/')||p.startsWith('fdRoomIndex/')));assert.equal(await h.evaluate(()=>gameCloud.has()),false);assert.equal(await g.evaluate(()=>gameCloud.has()),false);
 assert.deepEqual(host.errors,[]);assert.deepEqual(guest.errors,[]);console.log('Two browser sessions: invitation, independent club selection, packed shared world, ready barrier, week transaction, guest reload and solo isolation passed');
 await browser.close();
 }catch(e){await browser.close();throw e}
})().catch(e=>{console.error(e);process.exit(1)});
