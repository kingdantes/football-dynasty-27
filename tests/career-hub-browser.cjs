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
 Object.assign(window,{set:async(p,v)=>{window.__db[p]=v;window.__writes.push(p)},get:async p=>{window.__reads.push(p);if(p==='fdAccessAttempts/test-user/at'){const a=window.__db['fdAccessAttempts/test-user'];if(a?.pin!=='123456')throw Error('PERMISSION_DENIED');return {val:()=>a.at}}return snapshot(p)},onValue:(p,fn)=>{window.__reads.push(p);window.__listeners.set(p,fn);queueMicrotask(()=>fn(snapshot(p)));return ()=>window.__listeners.delete(p)},onAuthStateChanged:(auth,fn)=>{queueMicrotask(()=>fn({uid:'test-user',displayName:'Test menajer'}))},serverTimestamp:()=>Date.now(),runTransaction:async(p,fn)=>{if(window.__racePath===p){window.__racePath=null;window.__db[p]={...window.__db[p],rev:window.__db[p].rev+1,id:'newer-device'};}let next=fn(val(p));if(next===undefined)return {committed:false};window.__db[p]=next;window.__writes.push(p);window.__listeners.get(p)?.(snapshot(p));return {committed:true,snapshot:snapshot(p)}}});
 }
 await page.evaluate(mock);
 const moduleCode=full.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^import .*;\s*$/gm,'');
 await page.addScriptTag({content:'(()=>{'+moduleCode+'})()'});
 await page.locator('#fdAccessForm').waitFor({state:'visible'});
 assert(!(await page.locator('#careerHub').isVisible()));assert(await page.evaluate(()=>!__reads.some(p=>p.startsWith('users/'))));
 await page.locator('#fdAccessPin').fill('111111');await page.locator('#fdAccessSubmit').click();
 await page.waitForFunction(()=>document.getElementById('gateinfo').textContent.includes('Giriş doğrulanamadı'));
 assert(!(await page.locator('#careerHub').isVisible()));assert(await page.evaluate(()=>!__reads.some(p=>p.startsWith('users/'))));
 await page.locator('#fdAccessPin').fill('123456');await page.locator('#fdAccessSubmit').click();
 await page.waitForFunction(()=>document.querySelectorAll('.fd-hub-slot').length===3);
 assert(await page.evaluate(()=>__writes.filter(p=>p==='fdAccessAttempts/test-user').length===2));
 await page.evaluate(()=>{window.__writes=window.__writes.filter(p=>p!=='fdAccessAttempts/test-user');delete window.__db['fdAccessAttempts/test-user']});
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
 assert.deepEqual(errors,[]);console.log('Google auth mock: hub first, metadata reads only, old save preserved, second save isolated, online disabled, return to menu passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
