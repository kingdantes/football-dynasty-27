'use strict';
// V06: the source catalog is read-only; each career owns a dated snapshot.
// The live Firebase save schema is unchanged. Old careers retain their original world.
const originalDefs=defs.slice(), originalLeagues=leagueDefs.slice();
const sourceWorld=window.FD_WORLD;
const activeWorld=sourceWorld?.leagues?.filter(l=>l.playable)||[];
const realClubs=activeWorld.flatMap(l=>l.clubs.map(c=>({...c,league:l.code,country:l.country,tier:l.tier})));
const realByKey=new Map(realClubs.map(c=>[c.key,c]));
const sourceCountry=new Map((sourceWorld?.leagues||[]).map(l=>[l.countryCode,l.country]));
const regionRep={Türkiye:70,İngiltere:94,İspanya:92,Almanya:87,İtalya:88,Fransa:83,Portekiz:76,Hollanda:74,Brezilya:79,Arjantin:75,Belçika:69,İskoçya:66,ABD:63,Japonya:64};
function normalized(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function estimateClub(c){
  let known=originalDefs.find(d=>d[1]===c.country&&normalized(d[0])===normalized(c.name));
  if(known)return [c.name,c.country,c.tier,...known.slice(3)];
  let top=regionRep[c.country]||48, q=clamp(top-8-(c.tier-1)*13,33,85);
  return [c.name,c.country,c.tier,q,q,Math.max(3,Math.round(12*Math.pow(q/45,4)*(c.tier===1?1:.6)))];
}
function configureWorld(real,leagues){
  defs.splice(0,defs.length,...(real?realClubs.map(estimateClub):originalDefs));
  leagueDefs.splice(0,leagueDefs.length,...(leagues||(real?activeWorld.map(l=>[l.country,l.tier,l.name]):originalLeagues)));
}
function safeLink(s){try{let u=new URL(s);return u.protocol==='https:'?esc(u.href):''}catch{return ''}}
function position(raw,index){
  let p=String(raw||'').toLowerCase().trim();
  if(/^(gk|g)$|goalkeeper|kaleci|gardien|torwart|portero|portiere|guarda-redes/.test(p))return 'GK';
  if(/^(lb|rb|cb|dm|cm|am|lw|rw|lm|rm|st)$/.test(p))return p.toUpperCase();
  if(/left.back/.test(p))return 'LB';if(/right.back/.test(p))return 'RB';
  if(/defen|savun|^df$|^d$|verteid|défens|defens/.test(p))return ['CB','LB','RB','CB'][index%4];
  if(/midfield|orta saha|^mf$|^m$|mittelfeld|milieu|medio|centro/.test(p))return ['CM','DM','AM','CM','LM','RM'][index%6];
  if(/forward|forvet|striker|attack|^fw$|^f$|sturm|attaquant|delanter|attacc/.test(p))return ['ST','LW','RW','ST'][index%4];
  return ['CB','CM','ST','LB','RB','DM','AM','LW','RW'][index%9];
}
function facilities(c){
 let base=clamp(Math.round(c.rep/6),3,18);
 return {training:base,academy:clamp(base-1,1,20),recruitment:base,medical:base,scouting:base,source:'simulated'};
}
function facilityPanel(c){
 const f=c.facilities||facilities(c), rows=[['Antrenman','training'],['Altyapı','academy'],['Genç yetenek keşfi','recruitment'],['Sağlık','medical'],['Gözlemcilik','scouting']];
 return '<h3>Tesisler ve altyapı</h3><p class="muted">Puanlar doğrulanmış tesis ölçümleri değil, oyun tahminidir.</p>'+table(['Tesis','1–20'],rows.map(([n,k])=>({cells:[n,f[k]+'/20']})));
}
const previousBuildClub=buildClub;
buildClub=function(d,i){
 const c=previousBuildClub(d,i), r=realClubs[i];
 c.facilities=facilities(c);
 if(window.fdCreatingReal&&r){c.sourceKey=r.key;c.sourceLeague=r.league;c.stadium=r.stadium;c.city=r.city;c.initialCoach=r.coach;c.sourceURL=r.source;c.crestURL=r.logo;c.crestLicense=r.logoLicense;c.sourceCoachCandidates=r.coachCandidates;}
 return c;
};
const previousSeed=seedRoster;
seedRoster=function(c){
 if(!window.fdCreatingReal){previousSeed(c);return}
 const r=realByKey.get(c.sourceKey);
 if(!r)throw Error('Kaynak kulüp bulunamadı');
 for(let [i,x] of r.players.entries()){
   const p=createPlayer(c,position(x.position,i),false);
   p.name=x.name;p.sourceKey=x.key;p.dataSource='real-source';p.sourceURL=x.source;p.sourcePosition=x.position;p.sourceNationality=x.nationality;
   p.nat=sourceCountry.get(x.nationality)||x.nationality||'Bilinmiyor';
   p.birthDate=x.birth||null;
   if(/^\d{4}-\d{2}-\d{2}$/.test(x.birth||'')){let age=2026-Number(x.birth.slice(0,4))-(x.birth.slice(5)>'07-01'?1:0);if(age>=14&&age<=60)p.age=age;else p.birthDate=null;}
   p.heightVerified=Number(x.height)>=130&&Number(x.height)<=230;if(p.heightVerified)p.height=Number(x.height);
   p.birthplace=x.birthplace||'';p.shirt=x.shirt||'';p.languages={}; // actual languages are not provided by source
   p.ability=clamp(c.quality+rnd(-12,7)-(p.age<20?8:0),28,95);p.potential=clamp(p.ability+(p.age<24?rnd(4,24):rnd(0,5)),p.ability,98);
   p.wage=Math.max(800,Math.round(Math.pow(Math.max(5,p.ability-35),2.3)*4/100)*100);
   for(let [group,keys] of Object.entries(attrGroups))for(let k of keys){let base=p.ability/5+(posBoost[p.pos]?.includes(k)?2:0)-(group==='Kalecilik'&&p.pos!=='GK'?9:0);p.attrs[k]=clamp(Math.round(base+rnd(-3,3)),1,20);}
   updateValue(p);
 }
};
const oldStart=start,oldNewGame=newGame,oldValid=valid,oldMigrate=migrateWorld,oldRender=render,oldSave=save;
start=function(){
 if(!activeWorld.length){$('headerActions').innerHTML='';$('app').innerHTML='<div class="card"><h2>Gerçek veri yüklenemedi</h2><p>Yeni kariyer oluşturma durduruldu. Sayfayı yenile; eski bulut kaydın değiştirilmedi.</p></div>';return}
 configureWorld(true);
 oldStart();
 const notice=$('app').querySelector('.notice');
 if(notice)notice.textContent='Maksimum ayrıntı · '+activeWorld.length+' oynanabilir kaynak ligi · '+realClubs.length+' kulüp · '+realClubs.reduce((n,c)=>n+c.players.length,0)+' gerçek oyuncu kaydı. Veri tarihi '+sourceWorld.asOf+'. Lig formatları, yetenek ve mali değerler simülasyon. Eksik ligler veri kataloğunda gösterilir.';
 $('headerText').textContent='Kariyer simülasyonu · v0.6 aday';
 const select=$('countryChoice');if(select&&[...select.options].some(o=>o.value==='Türkiye')){select.value='Türkiye';refreshLeagues()}
};
newGame=function(){
 if(!activeWorld.length)return;
 window.fdCreatingReal=true;
 save=()=>{};render=()=>{};
 try{oldNewGame()}finally{window.fdCreatingReal=false;save=oldSave;render=oldRender}
 if(!S)return;
 S.worldVersion=5;S.leagueConfig=activeWorld.map(l=>[l.country,l.tier,l.name]);S.dataRelease=sourceWorld.asOf;S.worldMode='max';
 save();render();
};
valid=function(x){
 if(x?.worldVersion===5){
  return x.version===1&&Array.isArray(x.clubs)&&x.clubs.length>=2&&Array.isArray(x.players)&&Array.isArray(x.leagueConfig)&&x.leagueConfig.length>0&&Array.isArray(x.news)&&Array.isArray(x.history)&&Array.isArray(x.last)&&Array.isArray(x.transferHistory)&&x.manager&&Array.isArray(x.manager.assets)&&Number.isFinite(x.year)&&Number.isInteger(x.week)&&x.week>=1&&x.week<=52&&Object.hasOwn(modes,x.mode)&&Object.hasOwn(formationMap,x.formation);
 }
 const count=defs.slice();defs.splice(0,defs.length,...originalDefs);
 try{return oldValid(x)}finally{defs.splice(0,defs.length,...count)}
};
migrateWorld=function(){
 if(!S)return;
 if(S.worldVersion===5){configureWorld(false,S.leagueConfig);for(let c of S.clubs)c.facilities=c.facilities||facilities(c);return}
 configureWorld(false);oldMigrate();for(let c of S.clubs)c.facilities=c.facilities||facilities(c);
};
window.gameCloud.valid=valid;
function crest(c){
 let link=safeLink(c.crestURL);
 // Display a sourced link, not an unauthorized copy of trademarked artwork.
 return link?'<a target="_blank" rel="noopener noreferrer" href="'+link+'">Arma kaynağı</a> · '+esc(c.crestLicense||'Hak sahibinin koşulları geçerli'):'Arma kaydı bulunamadı';
}
const oldClubPreview=clubPreview;
clubPreview=function(){
 oldClubPreview();let c=realClubs[Number($('clubChoice').value)-1];if(!c)return;
 const el=$('clubPreview');
 el.insertAdjacentHTML('beforeend','<p>'+esc(c.stadium||'Stadyum bilgisi yok')+' · Başlangıç teknik direktörü: '+esc(c.coach||'Doğrulanamadı')+'</p><p>'+c.players.length+' kaynak oyuncusu · '+c.ambiguousCount+' çakışan kimlik dışarıda</p><p>'+crest({crestURL:c.logo,crestLicense:c.logoLicense})+'</p>');
};
function sourceCatalog(){
 if(!sourceWorld)return '<h2>Veri kataloğu yüklenmedi.</h2>';
 const leagues=sourceWorld.leagues,country=window.fdCatalogCountry||'Türkiye';
 return '<h2>Gerçek futbol veritabanı</h2><p>'+esc(sourceWorld.source)+' · '+esc(sourceWorld.asOf)+' · '+esc(sourceWorld.license)+' · <a href="'+safeLink(sourceWorld.sourceURL)+'" target="_blank" rel="noopener noreferrer">Kaynak</a></p><p class="muted">Oynanabilir liglerde kadro ve takvim eşiği uygulanır; resmi üyelik ve özel lig kuralları her lig için doğrulanmış değildir. Diğer ligler katalogda kalır.</p><div class="cards">'+metric('Federasyon',new Set(leagues.map(l=>l.countryCode)).size)+metric('Kaynak lig',leagues.length)+metric('Oynanabilir lig',activeWorld.length)+metric('Oynanabilir futbolcu',realClubs.reduce((n,c)=>n+c.players.length,0))+'</div><label>Ülke</label><select onchange="window.fdCatalogCountry=this.value;render()">'+[...new Set(leagues.map(l=>l.country))].map(x=>'<option '+(x===country?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'+leagues.filter(l=>l.country===country).map(l=>'<h3>'+esc(l.name)+'</h3><p>'+ (l.playable?'Oynanabilir (geçici lig kuralları)':esc(l.reasons.join(' · ')))+'</p>'+table(['Kulüp','Kaynak oyuncusu','Çakışma','Teknik direktör','Stadyum'],l.clubs.map(c=>({cells:[esc(c.name),c.sourceCount,c.ambiguousCount,esc(c.coach||'Bilinmiyor'),esc(c.stadium||'Bilinmiyor')]})))).join('');
}
const oldWorld=world;
world=function(){return oldWorld()+sourceCatalog()};
const oldFinance=finance;
finance=function(){const c=me();if(!c)return oldFinance();return oldFinance()+'<div class="card"><h3>Kulüp bilgileri</h3><p>'+esc(c.stadium||'Stadyum bilgisi yok')+' · '+esc(c.city||'')+'</p><p>Kaynak başlangıç teknik direktörü: '+esc(c.initialCoach||'Bilinmiyor')+'</p><p>'+crest(c)+'</p>'+facilityPanel(c)+'</div>'};
const oldPlayerProfile=playerProfile;
playerProfile=function(id){
 oldPlayerProfile(id);let p=S.players.find(x=>x.id===id);if(!p||p.dataSource!=='real-source')return;
 const el=$('modalContent'),notice=el.querySelector('.notice');
 if(notice)notice.innerHTML='Gerçek kaynak oyuncusu · <a target="_blank" rel="noopener noreferrer" href="'+safeLink(p.sourceURL)+'">Kaynak kaydı</a>. Yetenek, potansiyel, kişilik, maaş, değer, kesin mevki, kilo ve ayak simülasyon tahminidir. '+(!p.birthDate?'Doğum tarihi bilinmiyor; yaş tahmini. ':'')+(!p.heightVerified?'Boy tahmini. ':'')+'Diller doğrulanmamıştır.';
 el.insertAdjacentHTML('beforeend','<p>Kaynak mevki: '+esc(p.sourcePosition||'Bilinmiyor')+' · Uyruk: '+esc(p.sourceNationality||'Bilinmiyor')+' · Doğum yeri: '+esc(p.birthplace||'Bilinmiyor')+' · Forma: '+esc(p.shirt||'Bilinmiyor')+'</p>');
};
// Scale transfer searches: bounded random candidate pool per position; both human and AI keep the same financial rules.
const oldAI=aiTransfers;
aiTransfers=function(){
 if(S.worldVersion!==5){oldAI();return}
 if(!isWindow())return;
 const byPos=new Map();for(let p of S.players){if(!byPos.has(p.pos))byPos.set(p.pos,[]);byPos.get(p.pos).push(p)}
 for(let b of S.clubs){if(b.id===S.manager.club||b.ban||Math.random()>.22||roster(b.id).length>=28)continue;
   const pos=pick(POS), own=roster(b.id).filter(x=>x.pos===pos), min=Math.max(b.quality-12,...own.map(x=>x.ability)),pool=byPos.get(pos)||[];
   for(let i=0;i<Math.min(96,pool.length);i++){let p=pick(pool);if(p.club===b.id||p.club===S.manager.club||p.age>30||p.ability<min-3||p.ability<b.quality-10||p.club&&roster(p.club).length<=17)continue;
     let wage=Math.round(p.wage*1.16/100)*100,fee=asking(p);
     if(willingness(p,b,wage)>=52&&affordable(b,fee,wage)){move(p,b,fee,wage,3);break}
   }
 }
};
