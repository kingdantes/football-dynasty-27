const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}});let errors=[];page.on('pageerror',e=>errors.push(e.message));let cancelConfirm=false,prompts=0,confirmations=0;page.on('dialog',d=>{if(d.type()==='prompt'){prompts++;return d.dismiss()}if(d.type()==='confirm'){confirmations++;return cancelConfirm?d.dismiss():d.accept()}return d.accept()});
 const full=fs.readFileSync('public/index.html','utf8');
 const html=full.replace(/<script src="[^"]+"><\/script>/g,'').replace(/<script type="module">[\s\S]*?<\/script>/,'').replace(/<link rel="stylesheet" href="tactics.css">/,'');
 await page.route('http://localhost:9123/',route=>route.fulfill({contentType:'text/html',body:html}));await page.goto('http://localhost:9123/');
 await page.addStyleTag({path:'public/tactics.css'});
 for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js','public/match-engine.js','public/club-life.js','public/national.js','public/world-depth.js','public/football-depth.js','public/foundation.js','public/career-hub.js','public/shared-league.js','public/online-transfers.js','public/online-ui.js','public/online-cloud.js'])await page.addScriptTag({path:p});
 await page.evaluate(()=>{gameCloud.load(null);$('managerName').value='İlk kayıt';newGame();window.__fixture=gameCloud.snapshot();gameCloud.clear();$('app').innerHTML=''});
 function mock(){
 window.__db={'users/test-user/career':{rev:7,id:'old',state:window.__fixture,updatedAt:1700000000000}};
 window.__reads=[];window.__writes=[];window.__listeners=new Map();
 Object.assign(window,{initializeApp:()=>({}),getAuth:()=>({}),getDatabase:()=>({}),GoogleAuthProvider:class{},signInWithPopup:async()=>{},signOut:async()=>{},ref:(db,p)=>p});
 function val(p){if(p==='.info/connected')return window.__connected!==false;if(Object.hasOwn(window.__db,p))return window.__db[p];let a=p.split('/'),k=a.pop(),root=a.join('/');return window.__db[root]?.[k]??null}
 const snapshot=p=>({val:()=>val(p)});
 async function runTransaction(path,update){
  if(window.__racePath===path){
   window.__racePath=null;
   window.__db[path]=window.__raceRecord??{...window.__db[path],rev:window.__db[path].rev+1,id:'newer-device'};
   window.__raceRecord=null;
  }
  const current=val(path);
  const cold=window.__coldTransactionPath===path&&!window.__listeners.has(path);
  let next=update(cold?null:current);
  if(cold&&current!==null&&next!==undefined)next=update(current);
  if(next===undefined)return {committed:false,snapshot:snapshot(path)};
  window.__db[path]=next;
  window.__writes.push(path);
  window.__listeners.get(path)?.(snapshot(path));
  return {committed:true,snapshot:snapshot(path)};
 }
 Object.assign(window,{set:async(p,v)=>{window.__db[p]=v;window.__writes.push(p)},get:async p=>{window.__reads.push(p);return snapshot(p)},onValue:(p,fn)=>{window.__reads.push(p);window.__listeners.set(p,fn);queueMicrotask(()=>fn(snapshot(p)));return ()=>window.__listeners.delete(p)},onAuthStateChanged:(auth,fn)=>{queueMicrotask(()=>fn({uid:'test-user',displayName:'Test menajer'}))},serverTimestamp:()=>Date.now(),runTransaction});
 }
 await page.evaluate(mock);
 const moduleCode=full.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;\s*$/gm,'');
 await page.addScriptTag({content:'(()=>{'+moduleCode+'})()'});
 await page.waitForFunction(()=>document.querySelectorAll('.fd-hub-slot').length===3);
 assert(await page.locator('#careerHub').isVisible());assert(!(await page.locator('#app').isVisible()));
 assert.equal(await page.evaluate(()=>gameCloud.has()),false);
 assert.equal(await page.evaluate(()=>__writes.length),0);
 assert(await page.evaluate(()=>!__reads.includes('users/test-user/career')));
 await page.getByRole('button',{name:'Çevrimiçi / ortak kariyer',exact:true}).click();assert(await page.getByText('Çevrimiçi kariyer · Lig betası',{exact:true}).isVisible());await page.waitForFunction(()=>!document.querySelector('#hubContent button[onclick="fdOnlineRefresh()"]')?.disabled);
 await page.getByRole('button',{name:'Tek kişilik',exact:true}).click();
 await page.getByRole('button',{name:'Kayıt ayrıntılarını getir',exact:true}).click();await page.getByText('İlk kayıt',{exact:false}).first().waitFor({state:'visible'});assert.equal(await page.evaluate(()=>gameCloud.has()),false);assert.equal(await page.evaluate(()=>__writes.length),0);
 const downloading=page.waitForEvent('download');await page.getByRole('button',{name:'Bulut yedeğini indir',exact:true}).click();const backup=await downloading;assert(backup.suggestedFilename().startsWith('football-dynasty-yuva-1-'));const backupPath=await backup.path();let data=JSON.parse(fs.readFileSync(backupPath,'utf8'));assert.equal(data.manager.name,'İlk kayıt');assert.equal(await page.evaluate(()=>__writes.length),0);
 await page.getByRole('button',{name:'Kariyere devam et',exact:true}).click();await page.waitForFunction(()=>gameCloud.has()&&!document.getElementById('app').classList.contains('hidden'));
 assert.equal(await page.evaluate(()=>S.manager.name),'İlk kayıt');
 await page.locator('#cloudhome').click();await page.waitForFunction(()=>document.querySelectorAll('.fd-hub-slot').length===3);
 assert.equal(await page.evaluate(()=>gameCloud.has()),false);
 await page.locator('.fd-hub-slot').nth(1).getByRole('button',{name:'Yeni kariyer oluştur'}).click();await page.locator('#managerName').fill('İkinci kayıt');
 await page.getByRole('button',{name:'Kariyere başla',exact:true}).click();
 await page.waitForFunction(()=>window.__db['users/test-user/careerSlots/slot2']?.rev===1,{},{timeout:60000});
 await page.waitForFunction(()=>document.getElementById('cloudstatus').textContent.includes('Buluta kaydedildi'));
 assert.equal(await page.evaluate(()=>__db['users/test-user/career'].rev),7);
 assert.equal(await page.evaluate(()=>__db['users/test-user/careerSlots/slot2'].summary.manager),'İkinci kayıt');
 await page.locator('#cloudhome').click();await page.waitForFunction(()=>document.querySelectorAll('.fd-hub-slot').length===3);
 assert(await page.getByText('İkinci kayıt',{exact:false}).first().isVisible());
 assert.equal(await page.evaluate(()=>__writes.every(p=>p==='users/test-user/careerSlots/slot2')),true);
 await page.evaluate(()=>{window.__connected=false;__listeners.get('.info/connected')?.({val:()=>false})});await page.locator('.fd-hub-slot').nth(2).getByRole('button',{name:'Yeni kariyer oluştur'}).click();assert(await page.locator('#careerHub').isVisible());assert.equal(await page.evaluate(()=>gameCloud.has()),false);assert.equal(await page.evaluate(()=>__writes.length),1);console.log('Read-only backup, legacy summary and offline slot guard passed');
 await page.evaluate(()=>{window.__connected=true;__listeners.get('.info/connected')?.({val:()=>true})});
 const slot2=page.locator('.fd-hub-slot').nth(1),del=slot2.getByRole('button',{name:'Kariyeri sil',exact:true});
 cancelConfirm=true;await del.click();cancelConfirm=false;assert.equal(await page.evaluate(()=>__writes.length),1);
 // Explicit deletion removes the latest remote revision and selected local pending copy.
 await page.evaluate(()=>localStorage.setItem('fd27-pending-test-user-slot2','pending'));
 await page.getByRole('button',{name:'Kayıt listesini yenile',exact:true}).click();await slot2.getByText('Yerel kayıt bekliyor',{exact:true}).waitFor();assert(!(await del.isDisabled()));
 cancelConfirm=true;await del.click();cancelConfirm=false;assert.equal(await page.evaluate(()=>localStorage.getItem('fd27-pending-test-user-slot2')),'pending');
 const beforeConfirm=confirmations;await page.evaluate(()=>window.__racePath='users/test-user/careerSlots/slot2');await del.click();
 await slot2.getByText('Silindi · Boş',{exact:true}).waitFor();
 await page.waitForFunction(()=>document.getElementById('cloudstatus').textContent.includes('silindi.'));
 const tombstone=await page.evaluate(()=>__db['users/test-user/careerSlots/slot2']);assert.equal(tombstone.rev,3);assert(tombstone.deleted&&!Object.hasOwn(tombstone,'state'));assert.equal(await page.evaluate(()=>__db['users/test-user/career'].rev),7);
 assert.equal(await page.evaluate(()=>localStorage.getItem('fd27-pending-test-user-slot2')),null);assert.equal(confirmations-beforeConfirm,1);assert.equal(prompts,0);
 assert(await page.evaluate(()=>fdDeleteRecord(__db['users/test-user/careerSlots/slot2'],{rev:2},'stale',1).rev===3));
 assert(await page.evaluate(()=>fdDiscardDeletedPending(__db['users/test-user/careerSlots/slot2'],{base:2})));
 await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('fd27-local-pending',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});await new Promise((resolve,reject)=>{const t=db.transaction('pending','readwrite');t.objectStore('pending').put({base:2,id:'old-offline-device',state:window.__fixture},'fd27-pending-test-user-slot2');t.oncomplete=resolve;t.onerror=()=>reject(t.error)});db.close()});
 await slot2.getByRole('button',{name:'Yeni kariyer oluştur',exact:true}).click();await page.locator('#managerName').fill('Yeniden açılan yuva');assert.equal(await page.evaluate(async()=>{const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('fd27-local-pending',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});const result=await new Promise((resolve,reject)=>{const r=db.transaction('pending').objectStore('pending').get('fd27-pending-test-user-slot2');r.onsuccess=()=>resolve(r.result??null);r.onerror=()=>reject(r.error)});db.close();return result}),null);
 await page.getByRole('button',{name:'Kariyere başla',exact:true}).click();await page.waitForFunction(()=>__db['users/test-user/careerSlots/slot2']?.rev===4,{},{timeout:60000});
 assert.equal(await page.evaluate(()=>__db['users/test-user/careerSlots/slot2'].summary.manager),'Yeniden açılan yuva');
 assert.equal(await page.evaluate(()=>__db['users/test-user/career'].rev),7);assert(await page.evaluate(()=>__writes.every(p=>p==='users/test-user/careerSlots/slot2')));
 console.log('Delete cancellation, single confirmation without prompt, confirmed pending cleanup, concurrent save deletion, payload removal, slot reuse and other save preservation passed');
 await page.waitForFunction(()=>!!window.fdImportContext?.());
 const writesBefore=await page.evaluate(()=>__writes.length);
 await page.evaluate(async()=>{let bad=JSON.parse(gameCloud.snapshot());bad.players[1].id=bad.players[0].id;await importSave({files:[new Blob([JSON.stringify(bad)])],value:'test'})});
 assert.equal(await page.evaluate(()=>__writes.length),writesBefore);
 assert.equal(await page.evaluate(()=>S.manager.name),'Yeniden açılan yuva');
 // The slot may change while a large file is being read.
 await page.evaluate(()=>{let state=gameCloud.snapshot();window.__importRelease=null;window.__importTask=importSave({files:[{size:state.length,text:()=>new Promise(resolve=>{window.__importRelease=()=>resolve(state)})}],value:'test'})});
 await page.locator('#cloudhome').click();await page.waitForFunction(()=>document.querySelectorAll('.fd-hub-slot').length===3);
 await page.evaluate(async()=>{window.__importRelease();await window.__importTask});
 assert.equal(await page.evaluate(()=>gameCloud.has()),false);assert.equal(await page.evaluate(()=>__writes.length),writesBefore);
 console.log('Corrupt file import and delayed import after returning to hub rejected safely');

 // The locally pending career is different from the newer cloud career shown after reopen.
 const recoverySource='users/test-user/career',recoveryTarget='users/test-user/careerSlots/slot3';
 await page.evaluate(async({recoverySource,recoveryTarget})=>{
  const local=JSON.parse(window.__fixture);
  local.manager.name='Yerel kurtarma deneyi';
  local.week=7;
  window.__recoveryRaw=JSON.stringify(local);
  window.__db[recoverySource].summary=fdHubSummary(window.__fixture);
  window.__recoverySource=window.__db[recoverySource];
  window.__db[recoveryTarget]={rev:5,id:'previous-deletion',deleted:true,updatedAt:1700000001000};
  window.__coldTransactionPath=recoveryTarget;
  window.__writeRecoveryPending=async base=>{
   const db=await new Promise((resolve,reject)=>{
    const request=indexedDB.open('fd27-local-pending',1);
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
   });
   try{
    await new Promise((resolve,reject)=>{
     const tx=db.transaction('pending','readwrite');
     tx.objectStore('pending').put({base,id:'pending-recovery',state:window.__recoveryRaw},'fd27-pending-test-user');
     tx.oncomplete=resolve;
     tx.onerror=()=>reject(tx.error);
     tx.onabort=()=>reject(tx.error);
    });
   }finally{db.close()}
  };
  await window.__writeRecoveryPending(6);
 },{recoverySource,recoveryTarget});
 await page.locator('.fd-hub-slot').first().getByRole('button',{name:'Kariyere devam et',exact:true}).click();
 await page.locator('#cloudrecover').waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>S.manager.name),'İlk kayıt');
 await page.locator('#cloudrecover').click();
 const recoveryDialog=page.locator('#modalContent');
 assert(await recoveryDialog.getByText('Yerel kurtarma deneyi',{exact:false}).isVisible());
 assert(await recoveryDialog.getByText('İlk kayıt',{exact:false}).isVisible());
 const localDownloadPromise=page.waitForEvent('download');
 await page.locator('#fdRecoveryDownload').click();
 const localDownload=await localDownloadPromise;
 const localBackup=JSON.parse(fs.readFileSync(await localDownload.path(),'utf8'));
 assert.equal(localBackup.manager.name,'Yerel kurtarma deneyi');
 assert.equal(localBackup.week,7);
 assert.equal(await page.evaluate(()=>__writes.length),writesBefore);

 const targetCopy=page.locator('#fdRecoveryCopy-3');
 await targetCopy.waitFor({state:'visible'});
 await page.evaluate(recoveryTarget=>{
  window.__racePath=recoveryTarget;
  window.__raceRecord={rev:6,id:'occupied-by-other-device',state:window.__fixture,updatedAt:1700000002000};
 },recoveryTarget);
 await targetCopy.click();
 await page.waitForFunction(()=>window.__racePath===null,{},{timeout:60000});
 await page.waitForFunction(()=>/değişti|dolu|kopyalanamadı/i.test(document.getElementById('fdRecoveryNotice')?.textContent||''));
 assert.equal(await page.evaluate(recoveryTarget=>__db[recoveryTarget].id,recoveryTarget),'occupied-by-other-device');
 assert.equal(await page.evaluate(()=>__writes.length),writesBefore);
 await page.keyboard.press('Escape');
 await page.locator('#modal').waitFor({state:'hidden'});

 await page.evaluate(recoveryTarget=>{window.__db[recoveryTarget]={rev:7,id:'next-deletion',deleted:true,updatedAt:1700000003000}},recoveryTarget);
 await page.locator('#cloudrecover').click();
 await targetCopy.click();
 await page.waitForFunction(recoveryTarget=>__db[recoveryTarget]?.rev===8,recoveryTarget,{timeout:60000});
 assert.deepEqual(await page.evaluate(({recoverySource,recoveryTarget,writesBefore})=>({
  sourceUnchanged:__db[recoverySource]===__recoverySource,
  targetName:__db[recoveryTarget].summary.manager,
  targetWeek:__db[recoveryTarget].summary.week,
  writes:__writes.slice(writesBefore)
 }),{recoverySource,recoveryTarget,writesBefore}),{
  sourceUnchanged:true,targetName:'Yerel kurtarma deneyi',targetWeek:7,writes:[recoveryTarget]
 });
 assert.equal(await page.evaluate(()=>S.manager.name),'İlk kayıt');
 await page.waitForFunction(()=>/kaydedildi|kopyalandı/i.test(document.getElementById('fdRecoveryNotice')?.textContent||''));
 await page.keyboard.press('Escape');
 await page.locator('#cloudhome').click();
 const originalSlot=page.locator('.fd-hub-slot').first();
 await originalSlot.getByText('Yerel kayıt bekliyor',{exact:true}).waitFor();
 await page.locator('.fd-hub-slot').nth(2).getByRole('button',{name:'Kariyere devam et',exact:true}).click();
 await page.waitForFunction(()=>window.fdImportContext?.());
 assert.deepEqual(await page.evaluate(()=>({name:S.manager.name,week:S.week})),{name:'Yerel kurtarma deneyi',week:7});
 await page.locator('#cloudhome').click();
 await originalSlot.getByText('Yerel kayıt bekliyor',{exact:true}).waitFor();
 await originalSlot.getByRole('button',{name:'Kariyere devam et',exact:true}).click();
 await page.locator('#cloudrecover').click();
 cancelConfirm=true;
 await page.locator('#fdRecoveryCloud').click();
 cancelConfirm=false;
 assert(await page.locator('#cloudrecover').isVisible());
 await page.evaluate(recoverySource=>{
  window.__db[recoverySource]={rev:8,id:'late-corrupt-record',state:'{',updatedAt:1700000004000};
 },recoverySource);
 await page.locator('#fdRecoveryCloud').click();
 await page.waitForFunction(()=>document.getElementById('fdRecoveryNotice')?.textContent.startsWith('Yerel kopya korundu:'));
 assert.equal(await page.evaluate(()=>S.manager.name),'İlk kayıt');
 assert(await page.locator('#fdRecoveryDownload').isVisible());
 await page.evaluate(recoverySource=>{window.__db[recoverySource]=window.__recoverySource},recoverySource);
 await page.locator('#fdRecoveryCloud').click();
 await page.waitForFunction(()=>window.fdImportContext?.());
 assert.equal(await page.evaluate(()=>S.manager.name),'İlk kayıt');
 assert.equal(await page.evaluate(()=>__writes.length),writesBefore+1);
 console.log('Pending backup after reopen, competing destination write, and revision-safe copy to a deleted slot passed');

 // A corrupt cloud copy cannot replace the only valid local copy.
 await page.locator('#cloudhome').click();
 await originalSlot.waitFor({state:'visible'});
 await page.evaluate(async recoverySource=>{
  window.__db[recoverySource]={rev:8,id:'corrupt-cloud-record',state:'{',updatedAt:1700000004000};
  await window.__writeRecoveryPending(7);
 },recoverySource);
 await originalSlot.getByRole('button',{name:'Kariyere devam et',exact:true}).click();
 await page.locator('#cloudrecover').click();
 assert(await page.locator('#cloudgate').isVisible());
 assert(await page.locator('#fdRecoveryCloud').isDisabled());
 const protectedBackupPromise=page.waitForEvent('download');
 await page.locator('#fdRecoveryDownload').click();
 const protectedBackup=JSON.parse(fs.readFileSync(await (await protectedBackupPromise).path(),'utf8'));
 assert.equal(protectedBackup.manager.name,'Yerel kurtarma deneyi');
 await page.keyboard.press('Escape');
 await page.locator('#cloudhome').click();
 await originalSlot.getByText('Yerel kayıt bekliyor',{exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>__writes.length),writesBefore+1);
 console.log('Corrupt cloud record retains the sole valid local recovery copy');
 assert.deepEqual(errors,[]);console.log('Google auth mock: hub first, metadata reads only, old save preserved, second save isolated, online disabled, return to menu passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
