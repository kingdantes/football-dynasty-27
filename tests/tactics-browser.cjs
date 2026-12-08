const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900}});let errors=[];page.on('pageerror',e=>errors.push(e.message));
 const html=fs.readFileSync('public/index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'').replace(/<script type="module">[\s\S]*?<\/script>/,'').replace(/<link rel="stylesheet" href="tactics.css">/,'');
 await page.setContent(html);
 await page.addStyleTag({path:'public/tactics.css'});
 for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js'])await page.addScriptTag({path:p});
 await page.evaluate(()=>{document.getElementById('cloudgate').classList.add('hidden');document.getElementById('app').classList.remove('hidden');gameCloud.load(null)});
 await page.locator('#managerName').fill('Tarayıcı test');
 await page.getByRole('button',{name:'Kariyere başla',exact:true}).click();
 await page.getByRole('button',{name:'Kadro & taktik',exact:true}).click();
 assert.equal(await page.locator('.fd-slot').count(),11);
 await page.locator('.fd-slot-main').first().click();
 assert.equal(await page.locator('.fd-pos-grid .fd-pos').count(),12);
 assert(await page.locator('.fd-slot.poor').count()>0);
 const target=page.locator('.fd-slot').filter({has:page.locator('.fd-slot-main small').filter({hasText:'Doğal'})}).last();
 // Select a bench outfield player and place them into their best available slot.
 await page.evaluate(()=>{const p=roster(me().id).find(p=>!S.lineup.includes(p.id)&&p.pos!=='GK');fdSelected=p.id;render()});
 let idx=await page.evaluate(()=>formationMap[S.formation].findIndex(pos=>fit(pos,playerById(fdSelected))>0));
 await page.evaluate(i=>fdPlace(i),idx);
 assert(await page.evaluate(()=>!!S.manualXI));
 const manual=await page.evaluate(()=>JSON.stringify(S.manualXI.slots));await page.evaluate(()=>{go('home');go('squad')});
 assert.equal(await page.evaluate(()=>JSON.stringify(S.manualXI.slots)),manual);
 await page.locator('.fd-info').first().click();
 assert(await page.getByText('Sağlık ve maç uygunluğu',{exact:true}).isVisible());
 assert(await page.getByText('Performans verileri',{exact:true}).isVisible());
 await page.evaluate(()=>closeModal());
 await page.getByRole('button',{name:'Teknik ekip',exact:true}).first().click();
 await page.getByRole('button',{name:'Konuş',exact:true}).first().click();
 await page.locator('#fdQuestion').fill('En iyi ilk 11 kimlerden oluşmalı?');
 await page.locator('#modalContent').getByRole('button',{name:'Gönder',exact:true}).click();
 assert(await page.locator('.fd-bubble.staff').innerText().then(t=>t.includes('önerim')));
 await page.evaluate(()=>closeModal());
 await page.getByRole('button',{name:'Tribün & sosyal medya',exact:true}).click();
 assert(await page.getByText('Taraftar memnuniyeti',{exact:true}).isVisible());
 await page.getByRole('button',{name:'Transfer masası',exact:true}).click();assert(await page.getByText('Gözlem raporları',{exact:true}).isVisible());
 await page.getByRole('button',{name:'Kupalar',exact:true}).click();assert(await page.getByText('Kupalar ve uluslararası turnuvalar',{exact:true}).isVisible());
 await page.getByRole('button',{name:'Transfer merkezi',exact:true}).click();await page.getByRole('button',{name:'Teklif yap',exact:true}).first().click();assert(await page.locator('#fdDealType').isVisible());assert(await page.locator('#fdDeferred').isVisible());await page.evaluate(()=>closeModal());
 await page.setViewportSize({width:390,height:844});await page.getByRole('button',{name:'Kadro & taktik',exact:true}).click();
 assert.equal(await page.locator('.fd-slot').count(),11);
 const bounds=await page.locator('.fd-pitch').boundingBox();assert(bounds&&bounds.width<=390);
 assert.deepEqual(errors,[]);console.log('Chromium desktop/mobile UI, position colors, manual lineup, player profile and staff conversation passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
