const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));fs.mkdirSync('ui-previews',{recursive:true});
 const html=fs.readFileSync('public/index.html','utf8').replace(/<script src="[^"]+"><\/script>/g,'').replace(/<script type="module">[\s\S]*?<\/script>/,'').replace(/<link rel="stylesheet" href="tactics.css">/,'');
 await page.setContent(html);await page.addStyleTag({path:'public/tactics.css'});
 for(const p of ['public/world-data.js','public/world-engine.js','public/tactics.js','public/staff-social.js','public/contracts.js','public/competitions.js','public/save-codec.js','public/match-engine.js','public/club-life.js','public/national.js','public/world-depth.js','public/football-depth.js','public/foundation.js','public/career-hub.js','public/shared-league.js','public/online-transfers.js','public/online-ui.js','public/online-cloud.js'])await page.addScriptTag({path:p});
 async function noOverflow(label){let dims=await page.evaluate(()=>({w:document.documentElement.clientWidth,s:document.documentElement.scrollWidth}));assert(dims.s<=dims.w+2,label+' '+JSON.stringify(dims))}
 async function shot(name){await page.screenshot({path:'ui-previews/'+name+'.png',animations:'disabled'});}
 await noOverflow('login desktop');await shot('01-login-desktop');
 await page.evaluate(()=>{$('cloudgate').classList.add('hidden');$('app').classList.remove('hidden');gameCloud.load(null)});
 await page.locator('#managerName').fill('Demo Menajer');await page.getByRole('button',{name:'Kariyere başla',exact:true}).click();
 await page.locator('.fd-dashboard-hero').waitFor();assert.equal(await page.locator('nav button').count(),20);assert.equal(await page.locator('nav button[aria-current="page"]').count(),1);
 const before=await page.evaluate(()=>JSON.stringify(S));
 for(const [width,height] of [[1440,900],[1024,768],[768,1024],[823,384],[390,844],[320,640]]){
  await page.setViewportSize({width,height});await page.evaluate(()=>go('home'));await noOverflow('dashboard '+width);assert(await page.locator('.fd-dashboard-hero').isVisible());assert(await page.getByText('Bugünün gündemi',{exact:true}).isVisible());assert(await page.locator('.fd-stadium-card').isVisible());assert.equal(await page.locator('.fd-dock').isVisible(),width<=760);
  if(width===1440||width===390||width===823)await shot('02-dashboard-'+width);
  if(width<=760){assert(await page.locator('#fdMobilePage').isVisible());await page.locator('#fdMobilePage').selectOption('squad');assert.equal(await page.locator('#fdMobilePage').inputValue(),'squad')}else await page.locator('nav button[onclick="go(\'squad\')"]').click();
  await noOverflow('squad '+width);assert.equal(await page.locator('.fd-slot').count(),11);assert(await page.getByRole('button',{name:'En iyi ilk 11',exact:true}).isVisible());assert(await page.locator('.fd-player-kit').count()>=11);if(width===1440||width===390)await shot('03-squad-'+width);
  await page.evaluate(()=>go('operations'));await noOverflow('operations '+width);assert(await page.getByRole('heading',{name:'Menajer gündemi',exact:true}).isVisible());await page.getByRole('button',{name:'Ana plan',exact:true}).click();assert.equal(await page.locator('.fd-foundation-system').count(),41);await noOverflow('scope '+width);await page.locator('#fdMain').getByRole('button',{name:'Gündem',exact:true}).click();
  await page.evaluate(()=>go('finance'));await noOverflow('finance '+width);if(width===390)await shot('04-finance-mobile');
 }
 await page.setViewportSize({width:1280,height:900});await page.evaluate(()=>go('home'));
 await page.getByRole('button',{name:'Görünüm ayarları',exact:true}).click();await page.getByLabel('Renk teması').selectOption('midnight');assert.equal(await page.evaluate(()=>document.documentElement.dataset.fdTheme),'midnight');await page.getByLabel('Yazı boyutu').selectOption('large');assert.equal(await page.evaluate(()=>document.documentElement.dataset.fdType),'large');await shot('06-midnight-large');await page.getByRole('button',{name:'Pencereyi kapat',exact:true}).click();await page.getByRole('button',{name:'Kariyerde ara',exact:true}).click();await page.locator('#fdQuickQuery').fill('transfer');assert.equal(await page.locator('#fdQuickResults button').count(),2);await page.locator('#fdQuickResults button').first().click();assert.equal(await page.evaluate(()=>page),'market');await page.evaluate(()=>go('home'));await page.evaluate(()=>{fdAppearanceSet('theme','stadium');fdAppearanceSet('type','normal')});const after=await page.evaluate(()=>JSON.stringify(S));const prior=JSON.parse(before),next=JSON.parse(after);const changed=Array.from(new Set([...Object.keys(prior),...Object.keys(next)])).filter(k=>JSON.stringify(prior[k])!==JSON.stringify(next[k]));assert.deepEqual(changed,[],'visual navigation changed career fields: '+changed.join(', '));
 await page.evaluate(()=>{gameCloud.clear();$('app').classList.add('hidden');$('careerHub').classList.remove('hidden');fdHubRender({account:'Demo Menajer',tab:'solo',slots:[{slot:1,rev:3,summary:{club:'Galatasaray',manager:'Demo Menajer',year:2026,week:12},updatedAt:1700000000000},{slot:2,rev:0},{slot:3,rev:0}]})});
 await noOverflow('hub desktop');await shot('05-hub-desktop');await page.setViewportSize({width:390,height:844});await noOverflow('hub mobile');await shot('05-hub-mobile');
 assert.equal(await page.locator('.fd-hub-slot').count(),3);assert.equal(await page.locator('[data-state="occupied"]').count(),1);
 assert.deepEqual(errors,[]);console.log('Stadium UI: six viewports, login, dashboard, squad, finance, mobile jump, hub, no horizontal document overflow and unchanged career passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
