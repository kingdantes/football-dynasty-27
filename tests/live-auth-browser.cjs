// Real browser test of OAuth initiation; no credentials, no account creation.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
try{const html=fs.readFileSync('public/index.html','utf8');
for(const [host,mode] of [['football-dynasty-27.web.app','popup'],['football-dynasty-27.firebaseapp.com','redirect']]){
 const ctx=await browser.newContext(),page=await ctx.newPage(),origin='https://'+host;
 await ctx.route(origin+'/',route=>route.fulfill({contentType:'text/html',body:html}));
 const google=ctx.waitForEvent('request',{predicate:r=>r.isNavigationRequest()&&new URL(r.url()).hostname==='accounts.google.com',timeout:45000});
 await page.goto(origin+'/',{waitUntil:'domcontentloaded',timeout:60000});
 const button=page.locator(mode==='popup'?'#cloudlogin':'#cloudredirect');await button.waitFor({state:'visible',timeout:45000});await page.waitForFunction(id=>!document.querySelector(id)?.disabled,mode==='popup'?'#cloudlogin':'#cloudredirect',{timeout:45000});
 await button.click();let request=await google;const response=await request.response();assert(response&&response.status()<400,'Google OAuth endpoint must respond successfully');
 const url=new URL(request.url());const redirect=url.searchParams.get('redirect_uri');if(redirect)assert.equal(new URL(redirect).hostname,'football-dynasty-27.firebaseapp.com');
 console.log(host+' '+mode+': Google OAuth navigation reached (HTTP '+response.status()+')');await ctx.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e.message);process.exitCode=1});
