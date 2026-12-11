// Read-only public endpoint checks. Never print the API key or any user data.
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('public/index.html','utf8');
const key=html.match(/apiKey:"([^"]+)"/)?.[1];
const domain=html.match(/authDomain:"([^"]+)"/)?.[1];
const version=html.match(/firebasejs\/([^/]+)\/firebase-app\.js/)?.[1];
assert(key&&domain&&version,'Firebase client configuration is missing');
(async()=>{
 let failures=0;
 async function check(label,url,options={},validate=()=>true){
  try{const response=await fetch(url,{...options,signal:AbortSignal.timeout(25000)});const body=await response.text();
   if(!response.ok||!validate(body)){console.error(label+': HTTP '+response.status+' or invalid response');failures++;}
   else console.log(label+': OK (HTTP '+response.status+')');
  }catch(e){console.error(label+': '+e.name);failures++;}
 }
 for(const host of ['football-dynasty-27.web.app',domain]){
  await check(host+' hosting','https://'+host+'/',{},t=>t.includes('Google ile giriş yap'));
  await check(host+' config','https://'+host+'/__/firebase/init.json',{},t=>{try{return JSON.parse(t).projectId==='football-dynasty-27'}catch{return false}});
  await check(host+' auth iframe','https://'+host+'/__/auth/iframe',{},t=>t.includes('iframe')||t.includes('firebase'));
  await check(host+' auth handler','https://'+host+'/__/auth/handler',{},t=>t.length>100);
  await check(host+' Identity Toolkit config','https://identitytoolkit.googleapis.com/v1/projects?key='+encodeURIComponent(key),{headers:{Referer:'https://'+host+'/',Origin:'https://'+host}},t=>{try{const d=JSON.parse(t);const list=d.authorizedDomains||[];console.log('Authorized host '+host+': '+list.includes(host));return list.includes(host)}catch{return false}});
 }
 for(const sdk of ['app','auth','database'])await check('Firebase SDK '+sdk,'https://www.gstatic.com/firebasejs/'+version+'/firebase-'+sdk+'.js',{},t=>t.length>100);
 if(failures)process.exitCode=1;
})().catch(e=>{console.error(e.name);process.exitCode=1});
