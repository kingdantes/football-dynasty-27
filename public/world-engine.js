'use strict';
// V06: the source catalog is read-only; each career owns a dated snapshot.
// The live Firebase save schema is unchanged. Old careers retain their original world.
const originalDefs=defs.slice(), originalLeagues=leagueDefs.slice();
const sourceWorld=window.FD_WORLD;
const activeWorld=sourceWorld?.leagues?.filter(l=>l.playable)||[];
const realClubs=activeWorld.flatMap(l=>l.clubs.map(c=>({...c,league:l.code,country:l.country,tier:l.tier})));
const realByKey=new Map(realClubs.map(c=>[c.key,c]));
const fdSourcePlayers=new Map(realClubs.flatMap(c=>c.players.filter(p=>/^Q[1-9]\d*$/.test(p.key)).map(p=>[p.key,p])));
const sourceCountry=new Map((sourceWorld?.leagues||[]).map(l=>[l.countryCode,l.country]));
// Country-specific name pools for simulated newgens; real names themselves remain separate.
const nativePool=new Map();
for(const c of realClubs)for(const p of c.players){
 const nat=sourceCountry.get(p.nationality)||p.nationality;
 if(!nat||nat.length<2)continue;
 const words=p.name.trim().split(/\s+/).filter(x=>x.length>1);
 if(words.length<2)continue;
 if(!nativePool.has(nat))nativePool.set(nat,[new Set(),new Set()]);
 const pair=nativePool.get(nat);pair[0].add(words[0]);pair[1].add(words[words.length-1]);
}
const regionRep={Türkiye:70,İngiltere:94,İspanya:92,Almanya:87,İtalya:88,Fransa:83,Portekiz:76,Hollanda:74,Brezilya:79,Arjantin:75,Belçika:69,İskoçya:66,ABD:63,Japonya:64};
function normalized(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ı/g,'i').replace(/[^a-z0-9]/g,'')}
function fdClubNameKey(s){
 const words=String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ı/g,'i').split(/[^a-z0-9]+/).filter(Boolean);
 // Remove only conventional organizational tokens at the edges, never meaningful city/team words.
 const affix=/^(fc|afc|cf|sc|ac|as|fk|sk|sv|ssc|club)$/;
 while(words.length>1&&affix.test(words[0]))words.shift();
 while(words.length>1&&affix.test(words.at(-1)))words.pop();
 return words.join('');
}
function fdKnownClubPrior(c,defs=originalDefs){
 const pool=defs.filter(d=>d[1]===c.country&&d[2]===c.tier),names=[c.name,c.officialName,c.key].filter(Boolean);
 const exact=pool.filter(d=>names.some(n=>normalized(n)===normalized(d[0])));
 if(exact.length===1)return exact[0];if(exact.length>1)return null;
 const keys=new Set(names.map(fdClubNameKey).filter(k=>k.length>=4)),matches=pool.filter(d=>keys.has(fdClubNameKey(d[0])));
 return matches.length===1?matches[0]:null;
}
function estimateClub(c){
  let known=fdKnownClubPrior(c);
  if(known)return [c.name,c.country,c.tier,...known.slice(3)];
  let top=regionRep[c.country]||48, q=clamp(top-8-(c.tier-1)*13,33,85);
  return [c.name,c.country,c.tier,q,q,Math.max(3,Math.round(12*Math.pow(q/45,4)*(c.tier===1?1:.6)))];
}
function configureWorld(real,leagues){
  defs.splice(0,defs.length,...(real?realClubs.map(estimateClub):originalDefs));
  leagueDefs.splice(0,leagueDefs.length,...(leagues||(real?activeWorld.map(l=>[l.country,l.tier,l.name]):originalLeagues)));
}
function safeLink(s){try{let u=new URL(s);return u.protocol==='https:'?esc(u.href):''}catch{return ''}}
// Source catalogue often contains broad roles only. Verified overrides are deliberately limited.
function fdIdentityKey(name){return String(name||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ı/g,'i').replace(/[^a-z0-9]+/g,' ').trim()}
function fdVerifiedPosition(name,sourceKey='',birthDate=''){
 // Prefer stable source IDs; a short name alone is not a globally unique identity.
 const n=fdIdentityKey(name),key=String(sourceKey||'').toUpperCase();
 if(key==='Q25253293')return {pos:'ST',initialAbility:92};
 if(key==='Q18217954')return {pos:'RB',secondary:{RW:.92,RM:.92},initialAbility:78};
 if(/^Q\d+$/.test(key))return null;
 if(['victor osimhen','osimhen victor','victor james osimhen','osimhen victor james'].includes(n)||(n==='osimhen'&&birthDate==='1998-12-29'))return {pos:'ST',initialAbility:92};
 if(['roland sallai','sallai roland'].includes(n)||(n==='sallai'&&birthDate==='1997-05-22'))return {pos:'RB',secondary:{RW:.92,RM:.92},initialAbility:78};
 return null;
}
function fdCorrectSourcePosition(p,initial=false){
 if(p.dataSource!=='real-source')return false;
 const q=fdVerifiedPosition(p.name,p.sourceKey,p.birthDate);if(!q)return false;
 p.pos=q.pos;p.fdSecondary={...q.secondary,...p.fdSecondary};p.fdPositionSource='curated-gs-2026-v2';
 if(initial){p.ability=q.initialAbility;p.potential=Math.max(p.ability,p.potential)}
 return true;
}
function position(raw,index){
  let p=String(raw||'').toLowerCase().trim();
  if(/^(gk|g)$|goalkeeper|kaleci|gardien|torwart|portero|portiere|guarda-redes/.test(p))return 'GK';
  if(/^(lb|rb|cb|dm|cm|am|lw|rw|lm|rm|st)$/.test(p))return p.toUpperCase();
  if(/left.back|left.full.back|sol bek/.test(p))return 'LB';if(/right.back|right.full.back|sağ bek/.test(p))return 'RB';if(/centre.back|center.back|central.defen|stoper/.test(p))return 'CB';if(/centre.forward|center.forward|striker|santrafor|santrfor/.test(p))return 'ST';if(/left.wing.back|sol kanat bek/.test(p))return 'LB';if(/right.wing.back|sağ kanat bek/.test(p))return 'RB';if(/left.wing|sol kanat/.test(p))return 'LW';if(/right.wing|sağ kanat/.test(p))return 'RW';if(/defensive.midfield|ön libero/.test(p))return 'DM';if(/attacking.midfield|ofansif orta/.test(p))return 'AM';if(/central.midfield|centre.midfield|center.midfield|merkez orta/.test(p))return 'CM';
  if(/left.midfield|sol orta|linkes mittelfeld/.test(p))return 'LM';if(/right.midfield|sağ orta|rechtes mittelfeld/.test(p))return 'RM';if(/centre.half|innenverteidiger|défenseur central|defensa central|difensore centrale/.test(p))return 'CB';if(/left.wing.back|sol kanat bek|linksverteidiger|arrière gauche|lateral izquierdo/.test(p))return 'LB';if(/right.wing.back|sağ kanat bek|rechtsverteidiger|arrière droit|lateral derecho/.test(p))return 'RB';
  if(/defen|savun|^df$|^d$|verteid|défens|defens/.test(p))return ['CB','LB','RB','CB'][index%4];
  if(/midfield|orta saha|^mf$|^m$|mittelfeld|milieu|medio|centro/.test(p))return ['CM','DM','AM','CM','LM','RM'][index%6];
  if(/forward|forvet|striker|attack|^fw$|^f$|sturm|attaquant|delanter|attacc/.test(p))return ['ST','LW','RW','ST'][index%4];
  return ['CB','CM','ST','LB','RB','DM','AM','LW','RW'][index%9];
}
// Global model v2: same scale for every club, deterministic identity-based variation.
function fdPlayerUnit(key,salt){
 let h=2166136261;for(const ch of String(key)+'|'+salt){h=Math.imul(h^ch.charCodeAt(0),16777619)}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;return (h>>>0)/4294967296;
}
const fdAttributeRoles={
 GK:[['Refleks','Top tutma','Bire bir','Hava hakimiyeti','Ayakla oyun','Çıkışlar','Konsantrasyon','Pozisyon alma','Sıçrama'],['Bitiricilik','Top sürme','Orta','Uzaktan şut','Top kapma','Markaj','Kafa vuruşu','Duran top','Hız','Dayanıklılık']],
 CB:[['Markaj','Top kapma','Kafa vuruşu','Pozisyon alma','Güç','Sıçrama','Konsantrasyon','Cesaret'],['Bitiricilik','Top sürme','Orta','Duran top']],
 LB:[['Orta','Hız','Hızlanma','Dayanıklılık','Top kapma','Markaj','Çalışkanlık'],['Bitiricilik','Uzaktan şut']],
 RB:[['Orta','Hız','Hızlanma','Dayanıklılık','Top kapma','Markaj','Çalışkanlık'],['Bitiricilik','Uzaktan şut']],
 DM:[['Top kapma','Markaj','Pas','Pozisyon alma','Öngörü','Takım oyunu','Dayanıklılık'],['Bitiricilik','Orta']],
 CM:[['Pas','Oyun görüşü','Karar alma','İlk kontrol','Takım oyunu','Dayanıklılık','Teknik'],['Kafa vuruşu','Markaj']],
 AM:[['Oyun görüşü','Pas','Teknik','Top sürme','İlk kontrol','Uzaktan şut','Soğukkanlılık'],['Markaj','Top kapma','Sıçrama']],
 LW:[['Hız','Hızlanma','Top sürme','Orta','Çeviklik','İlk kontrol'],['Markaj','Top kapma','Kafa vuruşu']],
 RW:[['Hız','Hızlanma','Top sürme','Orta','Çeviklik','İlk kontrol'],['Markaj','Top kapma','Kafa vuruşu']],
 LM:[['Orta','Pas','Hız','Dayanıklılık','Çalışkanlık','Takım oyunu'],['Kafa vuruşu','Markaj']],
 RM:[['Orta','Pas','Hız','Dayanıklılık','Çalışkanlık','Takım oyunu'],['Kafa vuruşu','Markaj']],
 ST:[['Bitiricilik','Soğukkanlılık','Kafa vuruşu','Öngörü','Pozisyon alma','İlk kontrol'],['Markaj','Top kapma','Orta']]
};
// Deterministic simulated playing styles; never presented as observed real-player traits.
const fdArchetypes={
 ST:[['Fırsatçı golcü',['Bitiricilik','Öngörü','Soğukkanlılık'],['Güç','Pas']],['Hedef santrfor',['Güç','Kafa vuruşu','Sıçrama'],['Hızlanma','Çeviklik']],['Hareketli forvet',['Hız','Hızlanma','Çeviklik'],['Güç','Kafa vuruşu']],['Bağlantı forveti',['Pas','İlk kontrol','Oyun görüşü'],['Hız','Sıçrama']]],
 CB:[['Hava topu savunmacısı',['Güç','Sıçrama','Kafa vuruşu'],['Hızlanma','Pas']],['Oyun kuran stoper',['Pas','Teknik','Karar alma'],['Sıçrama','Güç']],['Çabuk savunmacı',['Hız','Hızlanma','Öngörü'],['Kafa vuruşu','Güç']]],
 CM:[['Oyun kurucu',['Pas','Oyun görüşü','Teknik'],['Güç','Top kapma']],['Dinamik orta saha',['Dayanıklılık','Çalışkanlık','Hızlanma'],['Duran top','Oyun görüşü']],['Top kazanan orta saha',['Top kapma','Güç','Markaj'],['Teknik','Bitiricilik']]],
 GK:[['Çizgi kalecisi',['Refleks','Top tutma','Bire bir'],['Ayakla oyun','Çıkışlar']],['Süpürücü kaleci',['Ayakla oyun','Çıkışlar','Öngörü'],['Hava hakimiyeti','Top tutma']]],
 W:[['Çizgi kanadı',['Hız','Orta','Hızlanma'],['Bitiricilik','Güç']],['İçe kat eden kanat',['Top sürme','Bitiricilik','Çeviklik'],['Orta','Kafa vuruşu']]],
 FB:[['Hücumcu bek',['Orta','Hız','Dayanıklılık'],['Markaj','Güç']],['Savunmacı bek',['Markaj','Top kapma','Pozisyon alma'],['Orta','Top sürme']]],
 AM:[['Yaratıcı on numara',['Pas','Oyun görüşü','Teknik'],['Güç','Top kapma']],['Golcü on numara',['Bitiricilik','Uzaktan şut','Öngörü'],['Markaj','Dayanıklılık']]],
 DM:[['Kesici',['Top kapma','Markaj','Güç'],['Top sürme','Teknik']],['Derin oyun kurucu',['Pas','Oyun görüşü','Karar alma'],['Hız','Bitiricilik']]]
};
function fdSimulatedArchetype(p,unit){
 const group=['LW','RW','LM','RM'].includes(p.pos)?'W':['LB','RB'].includes(p.pos)?'FB':p.pos;
 const options=fdArchetypes[group]||fdArchetypes.CM;
 return options[Math.min(options.length-1,Math.floor(unit('archetype-v1')*options.length))];
}
function fdInitialPlayerModel(p,c,evidence){
 const key=p.sourceKey||String(p.id),unit=s=>fdPlayerUnit(key,s),age=p.birthDate?p.age:25;
 const n=Number(evidence?.apps)||0,confidence=Math.min(1,n/24);
 const known=(v)=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
 const scoring=known(evidence?.goals)&&n>=8?Math.min(1,evidence.goals/n):null;
 const creating=known(evidence?.assists)&&n>=8?Math.min(1,evidence.assists/n):null;
 const attack=['ST','LW','RW','AM'].includes(p.pos),mid=['CM','AM','LM','RM','DM','LW','RW'].includes(p.pos);
 // Club quality remains a prior, not an observed player rating. No penalty for missing records.
 let ability=clamp(Math.round(c.quality-4+(unit('ability')-.5)*14-(age<20?6:age>34?3:0)+Math.min(4,n/8)+(attack&&scoring!==null?Math.round(scoring*5*confidence):0)),28,95);
 // OpenFootballBase's 45–99 career/performance card is an independent quality
 // signal, not an FM current-ability attribute. Blend it with league/club form.
 const sourceRating=Number(p.sourceRating);
 if(Number.isFinite(sourceRating)&&sourceRating>=45&&sourceRating<=99)ability=clamp(Math.round(ability*.45+sourceRating*.55),28,95);
 const verified=fdVerifiedPosition(p.name,p.sourceKey,p.birthDate);if(verified)ability=verified.initialAbility;
 let growth=age<=20?10+unit('potential')*14:age<=24?5+unit('potential')*10:age<=28?unit('potential')*5:unit('potential')*2;
 let potential=clamp(Math.round(ability+growth),ability,98);
 const [strong,weak]=fdAttributeRoles[p.pos]||fdAttributeRoles.CM,attrs={};
 const archetype=fdSimulatedArchetype(p,unit),style=unit('style'),speed=['Hız','Hızlanma','Çeviklik'],tech=['Pas','Teknik','İlk kontrol','Top sürme','Oyun görüşü'];
 for(const [group,keys] of Object.entries(attrGroups))for(const k of keys){
  let value=3+ability*.15+(strong.includes(k)?2.3:weak.includes(k)?-4:0)+(unit(k)-.5)*3;
  if(group==='Kalecilik'&&p.pos!=='GK')value=2+unit(k)*3;
  if(p.pos==='GK'&&group==='Teknik'&&weak.includes(k))value-=3;
  if(p.pos!=='GK'&&speed.includes(k))value+=(style-.5)*2.5-(age>29?Math.min(4,(age-29)*.48):0);
  if(tech.includes(k))value+=(.5-style)*2;
  if(group==='Zihinsel'&&['Karar alma','Konsantrasyon','Liderlik'].includes(k))value+=clamp((age-25)*.12,-1.5,1.5);
  if(k==='Bitiricilik'&&attack&&scoring!==null)value+=Math.min(2.5,scoring*3*confidence);
  if(k==='Pas'&&mid&&creating!==null)value+=Math.min(2,creating*4*confidence);
  if(group!=='Kalecilik'||p.pos==='GK')value+=archetype[1].includes(k)?1.8:archetype[2].includes(k)?-2.7:0;
  attrs[k]=clamp(Math.round(value),1,20);
 }
 return {ability,potential,attrs,fdAttributeModel:4,fdArchetype:archetype[0],fdRatingEvidence:Number.isFinite(sourceRating)&&sourceRating>=45&&sourceRating<=99?(n>=8?'open-card+prior-league':'open-card+role-estimate'):(n>=8?'prior-league':'role-estimate')};
}
function facilities(c){
 let base=clamp(Math.round(c.rep/6),3,18);
 return {training:base,academy:clamp(base-1,1,20),recruitment:base,medical:base,scouting:base,source:'simulated'};
}
function facilityPanel(c){
 const f=c.facilities||facilities(c), rows=[['Antrenman','training'],['Altyapı','academy'],['Genç yetenek keşfi','recruitment'],['Sağlık','medical'],['Gözlemcilik','scouting']];
 return '<h3>Tesisler ve altyapı</h3><p class="muted">Puanlar doğrulanmış tesis ölçümleri değil, oyun tahminidir. Yatırımlar nakit rezervini ve gelişimi etkiler.</p>'+table(['Tesis','1–20','Yatırım'],rows.map(([n,k])=>({cells:[n,f[k]+'/20',c.facilityProject?.key===k?'Sürüyor: '+c.facilityProject.weeks+' hafta':f[k]>=20?'Azami':c.id===S.manager.club?'<button onclick="startFacilityProject(\''+k+'\')">'+money(facilityCost(c,k))+'</button>':'—']})));
}
// Inferred languages are estimates, not biographical claims.
Object.assign(countryLanguages,{Belçika:'Fransızca',İskoçya:'İngilizce',Galler:'İngilizce','Kuzey İrlanda':'İngilizce',İrlanda:'İngilizce',ABD:'İngilizce',Avustralya:'İngilizce',Japonya:'Japonca','Güney Kore':'Korece',Çin:'Çince',Meksika:'İspanyolca',Kolombiya:'İspanyolca',Şili:'İspanyolca',Uruguay:'İspanyolca',Peru:'İspanyolca',Paraguay:'İspanyolca',Ekvador:'İspanyolca',Bolivya:'İspanyolca',Venezuela:'İspanyolca',Yunanistan:'Yunanca',Polonya:'Lehçe',Danimarka:'Danca',Norveç:'Norveççe',İsveç:'İsveççe',Finlandiya:'Fince',Rusya:'Rusça',Ukrayna:'Ukraynaca',Avusturya:'Almanca',İsviçre:'Almanca','Suudi Arabistan':'Arapça',Katar:'Arapça','Birleşik Arap Emirlikleri':'Arapça',Fas:'Arapça',Tunus:'Arapça',Cezayir:'Arapça',Mısır:'Arapça',Romanya:'Romence',Macaristan:'Macarca',Çekya:'Çekçe',Sırbistan:'Sırpça',Hırvatistan:'Hırvatça',Slovakya:'Slovakça',Slovenya:'Slovence',Arnavutluk:'Arnavutça',Azerbaycan:'Azerice'});
for(const [nat,pool] of nativePool)if(!names[nat]&&pool[0].size>=8&&pool[1].size>=8)names[nat]=[Array.from(pool[0]),Array.from(pool[1])];
const previousNameFor=nameFor;
nameFor=function(nat){if(!names[nat])return previousNameFor(nat);const pool=names[nat];return pick(pool[0])+' '+pick(pool[1])};
const previousBuildClub=buildClub;
buildClub=function(d,i){
 const c=previousBuildClub(d,i), r=realClubs[i];
 c.facilities=facilities(c);
 if(window.fdCreatingReal&&r){c.fdClubPrior=fdKnownClubPrior(r)?'matched-model':'league-model';c.sourceKey=r.key;c.sourceLeague=r.league;c.stadium=r.stadium;c.city=r.city;c.initialCoach=r.coach;c.sourceURL=r.source;c.crestURL=r.logo;c.crestLicense=r.logoLicense;c.sourceCoachCandidates=r.coachCandidates;}
 return c;
};
const previousSeed=seedRoster;
const previousUpdateValue=updateValue;
updateValue=function(p){
 previousUpdateValue(p);
 if(p?.dataSource==='real-source'&&S?.year===2026&&Number.isFinite(p.fdSourceValueEur)&&p.fdSourceValueEur>0){
  p.value=Math.round((p.value*.45+p.fdSourceValueEur*.55)/10000)*10000;
 }
};
seedRoster=function(c){
 if(!window.fdCreatingReal){previousSeed(c);return}
 const r=realByKey.get(c.sourceKey);
 if(!r)throw Error('Kaynak kulüp bulunamadı');
 for(let [i,x] of r.players.entries()){
   const p=createPlayer(c,position(x.position,i),false);
   p.name=x.name;p.sourceKey=x.key;p.dataSource='real-source';p.sourceURL=x.source;p.sourcePosition=x.position;p.sourceNationality=x.nationality;
   p.sourceRating=typeof x.sourceRating==='number'&&Number.isFinite(x.sourceRating)?x.sourceRating:null;p.sourceRatingTier=x.sourceRatingTier||null;p.sourceRatingPosition=x.sourceRatingPosition||null;p.sourceRatingEvidence=x.sourceRatingEvidence||null;
   p.fdSourceValueEur=Number.isFinite(Number(x.sourceValue?.eur))?Number(x.sourceValue.eur):null;p.fdSourceValueSeason=x.sourceValue?.season||null;
   p.nat=sourceCountry.get(x.nationality)||x.nationality||'Bilinmiyor';
   p.birthDate=x.birth||null;
   if(/^\d{4}-\d{2}-\d{2}$/.test(x.birth||'')){let age=2026-Number(x.birth.slice(0,4))-(x.birth.slice(5)>'07-01'?1:0);if(age>=14&&age<=60)p.age=age;else p.birthDate=null;}
   p.heightVerified=Number(x.height)>=130&&Number(x.height)<=230;if(p.heightVerified)p.height=Number(x.height);
   p.birthplace=x.birthplace||'';p.shirt=x.shirt||'';p.languages={};const native=countryLanguages[p.nat];const local=countryLanguages[c.country];if(native)p.languages[native]=100;if(local&&local!==native)p.languages[local]=rnd(20,85); // explicitly simulated language estimates
   fdCorrectSourcePosition(p,false);
   if(!p.fdPositionSource)p.fdPositionSource=Array.from({length:9},(_,i)=>position(x.position,i)).every(v=>v===p.pos)?'source-specific':'role-estimate';
   if(x.priorLeague)p.fdPriorLeague={...x.priorLeague};
   Object.assign(p,fdInitialPlayerModel(p,c,x.priorLeague));
   p.wage=Math.max(800,Math.round(Math.pow(Math.max(5,p.ability-35),2.3)*4/100)*100);
   updateValue(p);
 }
};
const oldStart=start,oldNewGame=newGame,oldValid=valid,oldMigrate=migrateWorld,oldRender=render,oldSave=save;
start=function(){
 if(!activeWorld.length){$('headerActions').innerHTML='';$('app').innerHTML='<div class="card"><h2>Gerçek veri yüklenemedi</h2><p>Yeni kariyer oluşturma durduruldu. Sayfayı yenile; eski bulut kaydın değiştirilmedi.</p></div>';return}
 configureWorld(true);
 oldStart();
 const notice=$('app').querySelector('.notice');
 if(notice)notice.textContent='Güncel açık futbol verisi · '+activeWorld.length+' oynanabilir kaynak ligi · '+realClubs.length+' kulüp · '+realClubs.reduce((n,c)=>n+c.players.length,0)+' gerçek oyuncu kaydı. Veri tarihi '+sourceWorld.asOf+'. Genel puan ve tahmini piyasa değeri kaynak modelinden gelir; ayrıntılı 1–20 yetenekler, potansiyel, maaş ve transfer pazarlığı oyun simülasyonudur.';
 $('headerText').textContent='Kariyer simülasyonu · v2.4.0';
 const select=$('countryChoice');if(select&&[...select.options].some(o=>o.value==='Türkiye')){select.value='Türkiye';refreshLeagues()}
};
newGame=function(){
 if(!activeWorld.length)return;
 window.fdCreatingReal=true;
 save=()=>{};render=()=>{};
 try{oldNewGame()}finally{window.fdCreatingReal=false;save=oldSave;render=oldRender}
 if(!S)return;
 S.worldVersion=5;S.leagueConfig=activeWorld.map(l=>[l.country,l.tier,l.name]);S.dataRelease=sourceWorld.asOf;S.worldMode='max';S.fdRecruitPolicy=1;S.fdMarketPricing=1;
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
 if(S.worldVersion===5){configureWorld(false,S.leagueConfig);for(let c of S.clubs)c.facilities=c.facilities||facilities(c);if(!S.fdShared&&S.fdPositionCorrection!==2){for(const p of S.players)fdCorrectSourcePosition(p,false);S.fdPositionCorrection=2}return}
 configureWorld(false);oldMigrate();for(let c of S.clubs)c.facilities=c.facilities||facilities(c);
};
window.gameCloud.valid=valid;
function crest(c){
 let link=safeLink(c.crestURL);
 // Display a sourced link, not an unauthorized copy of trademarked artwork.
 if(!link)return 'Arma kaydı bulunamadı';
 const license=String(c.crestLicense||'');
 const permitted=/public domain|cc0|cc.by|creative commons|kamu malı/i.test(license)&&!/fair use|non.free|noncommercial|no.deriv/i.test(license);
 let direct=false;try{direct=new URL(c.crestURL).hostname==='upload.wikimedia.org'}catch{}
 const image=permitted&&direct?'<img src="'+link+'" alt="Kulüp arması" loading="lazy" referrerpolicy="no-referrer" style="width:56px;height:56px;object-fit:contain;vertical-align:middle;margin-right:8px">':'';
 return image+'<a target="_blank" rel="noopener noreferrer" href="'+link+'">Arma kaynağı</a> · '+esc(license||'Hak sahibinin koşulları geçerli');
}
const oldClubPreview=clubPreview;
clubPreview=function(){
 oldClubPreview();let c=realClubs[Number($('clubChoice').value)-1];if(!c)return;
 const el=$('clubPreview');
 el.insertAdjacentHTML('beforeend','<p>'+esc(c.stadium||'Stadyum bilgisi yok')+' · Başlangıç teknik direktörü: '+esc(c.coach||'Doğrulanamadı')+'</p><p>'+c.players.length+' kaynak oyuncusu · '+c.ambiguousCount+' çakışan kimlik dışarıda</p><p>'+crest({crestURL:c.logo,crestLicense:c.logoLicense})+'</p>');
};
function fdCatalogEvidenceSummary(leagues){
 let players=0,records=0,usable=0,ratings=0,values=0;
 for(const l of leagues)for(const c of l.clubs)for(const p of c.players){players++;if(p.priorLeague){records++;if(p.priorLeague.apps>=8)usable++}if(typeof p.sourceRating==='number'&&Number.isFinite(p.sourceRating))ratings++;if(Number.isFinite(Number(p.sourceValue?.eur))&&Number(p.sourceValue.eur)>0)values++}
 return {players,records,usable,ratings,values};
}
function sourceCatalog(){
 if(!sourceWorld)return '<h2>Veri kataloğu yüklenmedi.</h2>';
 const leagues=sourceWorld.leagues,country=window.fdCatalogCountry||'Türkiye',coverage=fdCatalogEvidenceSummary(activeWorld);
 return '<h2>Gerçek futbol veritabanı</h2><p>'+esc(sourceWorld.source)+' · '+esc(sourceWorld.asOf)+' · '+esc(sourceWorld.license)+' · <a href="'+safeLink(sourceWorld.sourceURL)+'" target="_blank" rel="noopener noreferrer">Kaynak</a></p><p class="muted">Oynanabilir liglerde kadro ve takvim eşiği uygulanır; resmi üyelik ve özel lig kuralları her lig için doğrulanmış değildir. Diğer ligler katalogda kalır.</p><div class="cards">'+metric('Federasyon',new Set(leagues.map(l=>l.countryCode)).size)+metric('Kaynak lig',leagues.length)+metric('Oynanabilir lig',activeWorld.length)+metric('Oynanabilir futbolcu',coverage.players)+'</div><div class="card"><h3>Veri kapsamı · bütün oynanabilir ligler</h3><div class="cards">'+metric('Kaynak genel puanı',coverage.ratings)+metric('Tahmini piyasa değeri',coverage.values)+metric('Eşleşen geçmiş lig kaydı',coverage.records)+metric('En az 8 maçlık örneklem',coverage.usable)+'</div><p class="muted">Genel puan, kariyer başarısı ve performans kartıdır; FM’nin gizli/güncel yetenek puanı değildir. Tahmini piyasa değeri transfer ücreti değildir. 2025/26 aynı kulüpteki geçmiş maç kaydı ayrı bir kaynaktır; eksikler sıfır sayılmaz. Detaylı 1–20 nitelikler ve potansiyel oyun modelidir.</p></div><label>Ülke</label><select onchange="window.fdCatalogCountry=this.value;render()">'+[...new Set(leagues.map(l=>l.country))].map(x=>'<option '+(x===country?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>'+leagues.filter(l=>l.country===country).map(l=>'<h3>'+esc(l.name)+'</h3><p>'+ (l.playable?'Oynanabilir (geçici lig kuralları)':esc(l.reasons.join(' · ')))+'</p>'+table(['Kulüp','Kaynak oyuncusu','Genel puan','Piyasa değeri','Geçmiş lig kaydı','Çakışma','Teknik direktör','Stadyum'],l.clubs.map(c=>({cells:[esc(c.name),c.sourceCount,c.players.filter(p=>typeof p.sourceRating==='number'&&Number.isFinite(p.sourceRating)).length,c.players.filter(p=>Number.isFinite(Number(p.sourceValue?.eur))&&Number(p.sourceValue.eur)>0).length,c.players.filter(p=>p.priorLeague).length,c.ambiguousCount,esc(c.coach||'Bilinmiyor'),esc(c.stadium||'Bilinmiyor')]})))).join('');
}
const oldWorld=world;
world=function(){return oldWorld()+sourceCatalog()};
const oldFinance=finance;
finance=function(){const c=me();if(!c)return oldFinance();return oldFinance()+'<div class="card"><h3>Kulüp bilgileri</h3><p>'+esc(c.stadium||'Stadyum bilgisi yok')+' · '+esc(c.city||'')+'</p><p>Kaynak başlangıç teknik direktörü: '+esc(c.initialCoach||'Bilinmiyor')+'</p><p>'+crest(c)+'</p>'+facilityPanel(c)+'</div>'+fdRecruitPolicyPanel(c)+fdMarketPricingPanel()};
// Read-only player dossier. No re-rating, no additional save fields.
function fdProfileAttributeRows(p,group){
 return (attrGroups[group]||[]).map(name=>{const raw=p.attrs?.[name],value=typeof raw==='number'&&Number.isFinite(raw)&&raw>=1&&raw<=20?raw:null;return {name,value}});
}
function fdProfileKeyAttributes(p){
 const groups=p.pos==='GK'?['Kalecilik','Zihinsel','Fiziksel']:['Teknik','Zihinsel','Fiziksel'];
 const keys=fdAttributeRoles[p.pos]?.[0]||[],all=groups.flatMap(g=>fdProfileAttributeRows(p,g));
 return all.filter(r=>r.value!==null&&keys.includes(r.name)).sort((a,b)=>b.value-a.value||a.name.localeCompare(b.name,'tr')).slice(0,4);
}
function fdProfileAttributeDesk(p){
 const groups=Object.keys(attrGroups).filter(g=>g!=='Kalecilik'||p.pos==='GK'),key=fdProfileKeyAttributes(p),c=club(p.club);
 const row=r=>'<div class="fd-attribute-row"><span>'+esc(r.name)+'</span><div class="fd-attribute-track" aria-hidden="true"><span style="width:'+(r.value===null?0:r.value*5)+'%"></span></div><b class="'+(r.value===null?'muted':r.value>=16?'good':r.value<=7?'warn':'')+'">'+(r.value??'—')+'</b></div>';
 return '<section class="fd-attribute-desk" aria-label="Futbolcu özellikleri"><div class="fd-dossier-top"><div><div class="fd-elite-eyebrow">OYUNCU ANALİZİ</div><h3>Özellik profili</h3><small>1–20 oyun puanları · ölçülmüş gerçek performans değildir</small></div>'+(c?'<div class="fd-dossier-crest">'+fdVisualEmblem(c)+'</div>':'')+'</div>'+
 '<div class="fd-dossier-highlights">'+key.map(r=>'<div><small>'+esc(r.name)+'</small><strong>'+r.value+'<small>/20</small></strong></div>').join('')+'</div>'+
 '<div class="fd-dossier-groups">'+groups.map(g=>'<section class="fd-dossier-group card"><h3>'+esc(g)+'</h3>'+fdProfileAttributeRows(p,g).map(row).join('')+'</section>').join('')+'</div></section>';
}
function fdUpgradeProfileAttributes(el,p){
 // Only replace the original direct-child attribute tables, never other extensions.
 if(!el?.querySelectorAll)return;
 const headings=Array.from(el.querySelectorAll(':scope > h3')).filter(n=>Object.hasOwn(attrGroups,n.textContent.trim())&&n.nextElementSibling?.classList.contains('tablewrap'));
 if(!headings.length)return;
 headings[0].insertAdjacentHTML('beforebegin',fdProfileAttributeDesk(p));
 for(const h of headings){h.nextElementSibling.remove();h.remove()}
}
// Historical source evidence is separate from live career values; never copied into save records.
function fdPlayerSourceEvidence(p){
 if(p?.dataSource!=='real-source'||!/^Q[1-9]\d*$/.test(p.sourceKey||''))return null;
 return fdSourcePlayers.get(p.sourceKey)?.profile||null
}
function fdPlayerSourceSummary(p){
 const q=fdPlayerSourceEvidence(p),source=p.dataSource==='real-source';
 const items=[['Kimlik',source?'Kaynak oyuncusu':'Simülasyon'],['Doğum tarihi',p.birthDate&&source?p.birthDate:'Bilinmiyor'],['Boy',p.heightVerified&&source?p.height+' cm':'Doğrulanmadı'],['Kulüp geçmişi',q?.clubs?.length?String(q.clubs.length)+' kayıt':'Kaynak yok'],['Milli takım',q?.national?.length?String(q.national.length)+' kayıt':'Kaynak yok'],['Fotoğraf',q?.photo?'Lisanslı kaynak':'Mevcut değil']];
 const finance=[['Piyasa değeri',money(p.value)],['Aylık maaş',money(p.wage)],['Yıllık maaş',money(p.wage*12)],['Sözleşme süresi',String(p.contract)+' yıl']];
 const cards=rows=>rows.map(([label,value])=>'<div><small>'+esc(label)+'</small><b>'+esc(value)+'</b></div>').join('');
 return '<section class="fd-player-source-summary card" aria-label="Futbolcu veri özeti"><div class="fd-source-summary-title"><h3>Kimlik ve veri kapsamı</h3><span>Kaynak / oyun ayrımı</span></div><div class="fd-source-summary-grid">'+cards(items)+'</div><div class="fd-source-summary-title"><h3>Mali profil</h3><span>Oyun içi tahmin</span></div><div class="fd-source-summary-grid fd-source-finance">'+cards(finance)+'</div><p class="muted">Piyasa değeri satış bedeli değildir. Maaş ve sözleşme mevcut kariyere aittir; gerçek sözleşme kaydı değildir.</p></section>'
}
function fdPlayerEvidencePanel(p){
 const q=fdPlayerSourceEvidence(p),photo=q?.photo;
 const img=photo&&safeLink(photo.url)&&safeLink(photo.page)?'<figure class="fd-source-portrait"><img src="'+safeLink(photo.url)+'" alt="'+esc(p.name)+'" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>'+esc(photo.author)+' · '+esc(photo.license)+' · <a href="'+safeLink(photo.page)+'" target="_blank" rel="noopener noreferrer">Görsel kaynağı</a></figcaption></figure>':'<div class="fd-source-portrait-placeholder" aria-label="Lisanslı fotoğraf mevcut değil">'+esc(p.name.split(/\s+/).filter(Boolean).slice(0,2).map(n=>n[0]).join('').toUpperCase())+'</div>';
 const history=(title,rows)=>rows?.length?'<h4>'+title+'</h4>'+table(['Dönem','Takım','Maç','Gol'],rows.map(r=>({cells:[esc(r.years||'—'),esc(r.name)+(r.loan?' (Kiralık)':''),r.apps??'—',r.goals??'—']}))):'<p class="muted">'+title+': kaynak kaydı yok.</p>';
 return '<section class="card fd-source-dossier" aria-label="Gerçek futbolcu kaynak bilgileri"><div class="fd-source-player-head">'+img+'<div><div class="fd-elite-eyebrow">KAYNAK PROFİLİ</div><h3>'+esc(q?.fullName||p.name)+'</h3><p>Veri tarihi: '+esc(sourceWorld?.asOf||'Bilinmiyor')+'</p><p class="muted">Tarihsel kaynak verileri, kariyer içi istatistiklerden ayrıdır. Wikipedia kayıtları bağımsız olarak doğrulanmış değildir.</p></div></div>'+history('Gerçek kulüp geçmişi',q?.clubs)+history('Milli takım geçmişi',q?.national)+'<p class="muted">Yetenek, potansiyel, maaş ve bonservis bu aşamada oyun tahminidir.</p></section>'
}
// Read-only comparison, limited to the current club plus explicitly selected market player.
let fdCompareAnchor=null;
function fdComparePlayer(id){
 const p=playerById(id);if(!p)return;
 fdCompareAnchor=id;
 const pool=roster(me()?.id||p.club).filter(q=>q.id!==id).sort((a,b)=>Number(b.pos===p.pos)-Number(a.pos===p.pos)||b.ability-a.ability||a.id-b.id);
 showModal('<section class="fd-player-compare"><h2>Futbolcu karşılaştırması</h2><p>'+esc(p.name)+' ile karşılaştırılacak oyuncuyu seç.</p><label for="fdCompareTarget">Futbolcu</label><select id="fdCompareTarget" onchange="fdCompareRender(Number(this.value))">'+pool.map(q=>'<option value="'+q.id+'">'+esc(q.name)+' · '+esc(q.pos)+'</option>').join('')+'</select><div id="fdCompareBody"></div><button onclick="playerProfile('+id+')">Profile dön</button></section>');
 if(pool.length)fdCompareRender(pool[0].id);else $('fdCompareBody').textContent='Karşılaştırılabilir kadro oyuncusu yok.';
}
function fdCompareBar(v,side,leading){
 if(v===null)return '—';
 const n=Math.max(0,Math.min(20,v));
 return '<div class="fd-compare-cell '+(leading?'fd-compare-leading':'')+'"><b>'+n+'</b><span class="fd-compare-track" aria-hidden="true"><i class="fd-compare-'+side+'" style="width:'+(n*5)+'%"></i></span></div>';
}
function fdCompareRender(id){
 const a=playerById(fdCompareAnchor),b=playerById(id),el=$('fdCompareBody');if(!a||!b||!el||a.id===b.id)return;
 const value=(p,k)=>Number.isFinite(p.attrs?.[k])?p.attrs[k]:null;
 const rows=Object.entries(attrGroups).filter(([g])=>g!=='Kalecilik'||a.pos==='GK'||b.pos==='GK').map(([g,keys])=>'<h3>'+esc(g)+'</h3>'+table(['Özellik',esc(a.name),esc(b.name),'Fark'],keys.map(k=>{const av=value(a,k),bv=value(b,k),d=av===null||bv===null?null:av-bv;return {cells:[esc(k),fdCompareBar(av,'a',d>0),fdCompareBar(bv,'b',d<0),d===null?'—':(d>0?'+':'')+d]}}))).join('');
 el.innerHTML=table(['Profil',esc(a.name),esc(b.name)],[{cells:['Mevki',esc(a.pos),esc(b.pos)]},{cells:['Yaş',a.age,b.age]},{cells:['Yetenek',a.ability,b.ability]},{cells:['Potansiyel',a.potential,b.potential]},{cells:['Piyasa değeri',money(a.value),money(b.value)]},{cells:['Aylık maaş',money(a.wage),money(b.wage)]},{cells:['Simülasyon tipi',esc(a.fdArchetype||'—'),esc(b.fdArchetype||'—')]}])+'<p class="muted">Fark ilk oyuncu eksi ikinci oyuncudur. Özellikler oyun içi puanlardır.</p>'+rows;
}
// Profile analysis uses only available simulated attributes, not invented scouting observations.
function fdPlayerAnalysis(p){
 const role=fdAttributeRoles[p.pos]||fdAttributeRoles.CM;
 const entries=Object.entries(p.attrs||{}).filter(([k,v])=>Number.isFinite(v)&&v>=1&&v<=20&&(p.pos==='GK'||!attrGroups.Kalecilik.includes(k)));
 const relevant=entries.filter(([k])=>role[0].includes(k));
 const best=[...entries].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'tr')).slice(0,5);
 const gaps=[...relevant].sort((a,b)=>a[1]-b[1]||a[0].localeCompare(b[0],'tr')).slice(0,3);
 return {best,gaps,fit:relevant.length?Math.round(relevant.reduce((n,r)=>n+r[1],0)/relevant.length*5):null};
}
function fdTacticalRecruitmentPanel(p){
 const c=me();if(!c||!S?.formation)return '';
 const options=fdMarketRoleOptions(p,c,S.formation).slice(0,3);
 const team=roster(c.id).filter(q=>q.id!==p.id);
 const rows=options.map(o=>{
  const peers=team.map(q=>({q,option:fdMarketRoleOptions(q,c,S.formation).find(r=>r.slot===o.slot)})).filter(r=>r.option).sort((a,b)=>b.option.score-a.option.score||a.q.id-b.q.id);
  const top=peers[0],delta=top?o.score-top.option.score:null;
  return {cells:[esc(o.pos+' · '+o.name),o.score+'/100',top?esc(top.q.name)+' · '+top.option.score:'—',delta===null?'—':(delta>0?'+':'')+delta]};
 });
 return '<section class="card"><h3>Mevcut taktiğe transfer uyumu</h3><p>'+esc(S.formation)+' · mevcut rol talimatları</p>'+(rows.length?table(['Mevki / rol','Uyum','En iyi kadro alternatifi','Fark'],rows):'<p>Uygun taktik mevkii bulunamadı.</p>')+'<p class="muted">Rol puanı karşılaştırmasıdır; transfer önerisi veya ilk 11 garantisi değildir. Bütçe, sakatlık, form ve sözleşme ayrıca değerlendirilmelidir.</p></section>';
}
function fdPlayerAnalysisPanel(p){
 const r=fdPlayerAnalysis(p),list=rows=>rows.length?rows.map(([k,v])=>'<div class="fd-attribute-row"><span>'+esc(k)+'</span><div class="fd-attribute-track"><span style="width:'+v*5+'%"></span></div><b>'+v+'/20</b></div>').join(''):'<p class="muted">Yeterli veri yok.</p>';
 return '<section class="card fd-player-analysis"><h3>Oyuncu analiz raporu</h3><p class="muted">Mevcut oyun puanlarından otomatik hesaplanır; gözlemci tarafından doğrulanmış rapor değildir.</p><div class="cards">'+metric('Mevki özellik ortalaması',r.fit===null?'—':r.fit+'/100')+metric('Gelişim payı',Number.isFinite(p.potential)&&Number.isFinite(p.ability)?Math.max(0,p.potential-p.ability):'—')+'</div><h4>En güçlü özellikler</h4>'+list(r.best)+'<h4>Mevki için görece zayıf özellikler</h4>'+list(r.gaps)+'<p class="muted">Görece zayıf özellik, mutlak yetersizlik anlamına gelmez. Gelişim payı garanti değildir.</p></section>';
}
const oldPlayerProfile=playerProfile;
playerProfile=function(id){
 oldPlayerProfile(id);let p=playerById(id);if(!p)return;
 const el=$('modalContent');fdUpgradeProfileAttributes(el,p);
 el.insertAdjacentHTML('beforeend',fdPlayerAnalysisPanel(p)+fdTacticalRecruitmentPanel(p));
 el.insertAdjacentHTML('beforeend','<button type="button" onclick="fdComparePlayer('+p.id+')">Futbolcu karşılaştır</button>');
 if(fdMarketPricingActive(S))el.insertAdjacentHTML('beforeend',fdMarketQuotePanel(p));
 if(p.dataSource!=='real-source')return;
 const hero=el.querySelector('.fd-player-hero');if(hero)hero.insertAdjacentHTML('afterend',fdPlayerSourceSummary(p));else el.insertAdjacentHTML('beforeend',fdPlayerSourceSummary(p));
 el.insertAdjacentHTML('beforeend',fdPlayerEvidencePanel(p));
 const notice=el.querySelector('.notice');
 if(notice)notice.innerHTML='Gerçek kaynak oyuncusu · <a target="_blank" rel="noopener noreferrer" href="'+safeLink(p.sourceURL)+'">Kaynak kaydı</a>. Genel puan ve başlangıç piyasa değeri açık veri modelinden gelir; kaynak puanı FM yetenek puanı değildir. Ayrıntılı 1–20 nitelikler ve potansiyel oyun tahminidir. '+(!p.birthDate?'Doğum tarihi bilinmiyor; yaş tahmini. ':'')+(!p.heightVerified?'Boy tahmini. ':'')+'Diller simülasyon tahminidir; doğrulanmış dil bilgisi değildir.';
 const e=p.fdPriorLeague;
 const re=p.sourceRatingEvidence||{},ratingEvidence=re.apps!==null&&re.apps!==undefined&&Number.isFinite(Number(re.apps))?'<p>Kaynak kart dayanağı: '+re.apps+' maç · '+(re.goals??'—')+' gol · '+(re.assists??'—')+' asist · '+(re.caps??'—')+' milli maç · '+(re.titles??'—')+' kupa. Puan blokları: performans '+(re.stats_pts??'—')+' · milli takım '+(re.caps_pts??'—')+' · kupalar '+(re.titles_pts??'—')+' · ödüller '+(re.awards_pts??'—')+'.</p>':'';
 el.insertAdjacentHTML('beforeend','<div class="card"><h3>Özelliklerin veri dayanağı</h3><p>'+ (p.fdAttributeModel===4?'Mevki modeli v4 · simülasyon oyuncu tipi: '+esc(p.fdArchetype||'Belirsiz')+'. 1–20 nitelikler oyun tahminidir.':p.fdAttributeModel===3?'Mevki modeli v3 · açık kaynak genel puanı, kulüp seviyesi ve geçmiş performansla dengelendi. 1–20 nitelikler yine oyun tahminidir.':p.fdAttributeModel===2?'Küresel mevki modeli v2 · 1–20 puanlar oyun tahminidir.':'Önceki kariyer modeli · mevcut gelişim korunuyor.')+'</p>'+(typeof p.sourceRating==='number'&&p.sourceRating>=45&&p.sourceRating<=99?'<p>Kaynak genel puanı: '+p.sourceRating+'/99 · '+esc(p.sourceRatingTier||'')+' · pozisyon '+esc(p.sourceRatingPosition||'belirsiz')+'. Kart; performans, kariyer başarısı ve piyasa sıralamasından hesaplanır.</p>'+ratingEvidence:'<p>Kaynak genel puanı bulunamadı; yetenek tahmini kulüp seviyesi ve mevkiye dayanıyor.</p>')+(Number.isFinite(p.fdSourceValueEur)&&p.fdSourceValueEur>0?'<p>Başlangıç tahmini piyasa değeri: '+money(p.fdSourceValueEur)+' · kaynak sezonu '+esc(p.fdSourceValueSeason||'bilinmiyor')+'. Model tahminidir, bonservis teklifi değildir.</p>':'<p>Kaynak piyasa değeri bulunamadı; oyun içi tahmin kullanılıyor.</p>')+'<p>Mevki: '+(p.fdPositionSource==='source-specific'?'Kaynakta ayrıntılı':p.fdPositionSource==='role-estimate'?'Geniş kaynak rolünden tahmin':'Önceki/özel kaynak düzeltmesi')+'</p>'+(e?'<p>2025/26 aynı kulüpte kaynak lig kaydı: '+e.apps+' maç · '+(e.goals??'bilinmiyor')+' gol · '+(e.assists??'bilinmiyor')+' asist. '+(e.apps>=8?'Sınırlı performans kalibrasyonunda kullanıldı.':'Örneklem düşük; gol/asist kalibrasyonu yapılmadı.')+'</p>':'<p>Eşleşen geçmiş lig kaydı yok; mevki ve kulüp gücü tahmini kullanılıyor.</p>')+'</div>');
 el.insertAdjacentHTML('beforeend','<p>Kaynak mevki: '+esc(p.sourcePosition||'Bilinmiyor')+' · Uyruk: '+esc(p.sourceNationality||'Bilinmiyor')+' · Doğum yeri: '+esc(p.birthplace||'Bilinmiyor')+' · Forma: '+esc(p.shirt||'Bilinmiyor')+'</p>');
};
// Price is a simulated seller demand, separate from the player's market-value estimate.
function fdMarketPricingActive(s){return !!s&&!s.fdShared&&s.worldVersion===5&&s.fdMarketPricing===1}
function fdSellerQuote(p,c,week){
 if(!p||!p.club||!Number.isFinite(p.value)||p.value<=0)return {fee:0,months:0,contractFactor:0,importance:0,pressure:0};
 const months=Math.max(0,(Number(p.contract)||0)*12-Math.floor(Math.max(0,(Number(week)||1)-1)*12/52));
 const contractFactor=months<=6?.52+months*.035:months<=12?.73+(months-6)*.045:1+Math.min(.26,(months-12)*.009);
 const gap=Math.max(0,(p.potential??p.ability)-p.ability),quality=c?.quality??p.ability;
 const exposure=fdMarketExposure(p,c?.stats?.p||0);
 const importance=Math.max(-.08,Math.min(.22,(p.ability-quality)*.012+(exposure-.55)*.22+(p.fdTerm?.role==='star'?.05:0)));
 const upside=Math.min(.12,gap*.006)*Math.min(1,months/18);
 const revenue=Math.max(1,c?.revenue||1);
 const pressure=c?Math.min(.16,Math.max(0,(c.debt/revenue-1)*.10)+Math.max(0,.08-c.cash/revenue))||0:0;
 const factor=Math.max(.38,Math.min(1.60,contractFactor+importance*Math.min(1,months/18)+upside-pressure));
 return {fee:Math.max(10000,Math.round(p.value*factor/10000)*10000),months,contractFactor,importance,pressure};
}
const fdLegacyAsking=asking;
asking=function(p){
 if(!fdMarketPricingActive(S))return fdLegacyAsking(p);
 return fdSellerQuote(p,club(p.club),S.week).fee;
};
function fdMarketPricingSet(enabled){
 if(!S||S.fdShared||S.worldVersion!==5||!me()||S.manager.retired)return;
 S.fdMarketPricing=enabled?1:0;commit(enabled?'Dinamik bonservis beklentisi etkin.':'Önceki bonservis beklentisi etkin.');
}
function fdMarketPricingPanel(){
 if(!S||S.fdShared||S.worldVersion!==5)return '';
 const active=fdMarketPricingActive(S);
 return '<div class="card"><h3>Dinamik bonservis beklentisi</h3><p>'+(active?'Etkin':'Kapalı')+' · Sözleşme ayı, kadro önemi, potansiyel, lig kullanım oranı ve satıcının mali baskısı talep edilen bonservisi etkiler. Piyasa değerini otomatik değiştirmez.</p><p class="muted">Kalıcı satın alma ve AI alım fiyatlarına uygulanır. Satış teklifleri, kiralık ve ön sözleşme kuralları ayrı kalır. Gerçek piyasa fiyatı değildir.</p><button onclick="fdMarketPricingSet('+(!active)+')">'+(active?'Önceki fiyat modeline dön':'Dinamik fiyat modelini etkinleştir')+'</button></div>';
}
function fdMarketQuotePanel(p){
 const q=fdSellerQuote(p,club(p.club),S.week);
 return '<div class="card"><div class="fd-elite-eyebrow">TRANSFER ANALİZİ</div><h3>Bonservis beklentisi</h3><div class="cards">'+metric('Tahmini piyasa değeri',money(p.value))+metric('Kalıcı transfer talebi',money(q.fee))+metric('Kalan sözleşme',q.months+' ay')+'</div><p class="muted">'+(!p.club?'Serbest oyuncu: bonservis yok; maaş ve imza giderleri ayrı.': 'Sözleşme katsayısı '+q.contractFactor.toFixed(2)+' · Kadro önemi etkisi '+(q.importance>=0?'+':'')+Math.round(q.importance*100)+' puan (kalan süreye bağlı) · Mali baskı indirimi '+Math.round(q.pressure*100)+' puan. Serbest kalma maddesi ve görüşme koşulları ayrıca uygulanır.')+'</p></div>';
}
// AI recruitment: both solo and shared worlds use the same needs-based ranking.
const fdRecruitPositions=[...new Set(POS)];
function fdRecruitNeed(buyer,team,pos){
 const starters=POS.filter(x=>x===pos).length;
 const own=team.filter(p=>p.pos===pos).sort((a,b)=>b.ability-a.ability||a.id-b.id);
 const target=starters+1;
 const baseline=own[starters-1]?.ability??Math.max(20,buyer.quality-22);
 const missing=Math.max(0,target-own.length);
 return {pos,starters,baseline,missing,minimum:Math.max(20,buyer.quality-12,baseline-(missing?6:2))};
}
function fdRecruitScore(buyer,p,need,fee,wage){
 const gain=p.ability-need.baseline;
 const upside=Math.max(0,(p.potential??p.ability)-p.ability)*Math.max(0,29-p.age)/25;
 const cost=fee/Math.max(1,buyer.budget)+wage*12/Math.max(1,buyer.revenue);
 return gain*1.4+need.missing*9+upside*1.2+(p.age<=24?3:0)-Math.max(0,p.age-28)*1.5-cost*12;
}
function fdRecruitSellerSafe(p,minimumSize){
 if(!p.club)return true;
 const team=roster(p.club);
 if(team.length<=minimumSize)return false;
 const keep=p.pos==='GK'?2:Math.max(1,POS.filter(x=>x===p.pos).length);
 return team.filter(x=>x.pos===p.pos).length>keep;
}
// The optional solo policy protects cash and recurrent commitments without changing transfer accounting.
function fdRecruitFinancialPlan(c,payroll,staff=0,loan=0,installments=0){
 const q=fdEconomyForecast(c,payroll,staff,loan,installments),revenue=Math.max(1,c.revenue||0);
 const pressure=q.net<0||q.debtRatio>=1.2||c.cash<q.reserve||payroll/revenue>=.62;
 const growth=!pressure&&q.net>=revenue*.15&&q.debtRatio<.6&&c.cash>=q.reserve+revenue*.08;
 const mode=pressure?'cautious':growth?'growth':'balanced';
 // Preserve existing statutory game limit and a buffer for recurring expenses.
 const wageHeadroom=Math.max(0,Math.min(revenue*.70-payroll,q.net*(mode==='growth'?.75:mode==='balanced'?.55:.30)));
 const cashHeadroom=Math.max(0,c.cash-q.reserve);
 return {mode,q,revenue,wageHeadroom,cashHeadroom,feeLimit:Math.max(0,Math.min(c.budget,cashHeadroom,revenue*(mode==='growth'?.18:mode==='balanced'?.10:.035)))};
}
function fdRecruitPlanAllows(plan,fee,wage){
 if(!Number.isFinite(fee)||!Number.isFinite(wage)||fee<0||wage<800)return false;
 // New recurring wages raise the six-week reserve; retain it after paying the fee.
 return wage*12<=plan.wageHeadroom&&fee<=plan.feeLimit&&fee+wage*12*6/52<=plan.cashHeadroom;
}
function fdRecruitPlanBonus(plan,p,need){
 if(!plan)return 0;
 const upside=Math.max(0,(p.potential??p.ability)-p.ability),gain=p.ability-need.baseline;
 const immediate=need.missing?Math.max(0,Math.min(5,gain*.25)):0;
 const readiness=p.injury>0?-Math.min(8,2+p.injury*.5):0;
 return (plan.mode==='cautious'?(need.missing?4:0)+gain*.15-(p.age>29?3:0):plan.mode==='growth'?Math.min(8,upside*.35)+(p.age<=23?2:0):0)+immediate+readiness;
}
function fdRecruitPolicyActive(s){return !!s&&!s.fdShared&&s.worldVersion===5&&s.fdRecruitPolicy===1}
function fdRecruitPlanFor(c,deals){
 const o=fdEconomyObligations(c,deals,playerById),staff=(c.fdStaff||[]).reduce((n,p)=>n+p.wage*12,0);
 return fdRecruitFinancialPlan(c,salaryTotal(c),staff,o.loan,o.installments);
}
function fdRecruitPolicySet(enabled){
 if(!S||S.fdShared||S.worldVersion!==5||!me()||S.manager.retired)return;
 S.fdRecruitPolicy=enabled?1:0;commit(enabled?'Dünya AI mali stratejisi etkin.':'Önceki AI transfer politikası etkin.');
}
function fdRecruitPolicyPanel(c){
 if(!S||S.fdShared||S.worldVersion!==5)return '';
 const p=fdRecruitPlanFor(c,S.fdDeals),active=fdRecruitPolicyActive(S),labels={cautious:'Tasarruf',balanced:'Dengeli',growth:'Büyüme'};
 return '<div class="card"><div class="fd-elite-eyebrow">DÜNYA EKONOMİSİ</div><h3>AI kulüp transfer stratejileri</h3><p>'+ (active?'Etkin':'Kapalı · önceki davranış korunuyor')+' · Bu ayar yalnızca yapay zekâ kulüplerinin yeni transfer kararlarını etkiler; sizin transfer limitiniz değişmez.</p><div class="cards">'+metric('Kulübünün örnek stratejisi',labels[p.mode])+metric('Örnek bonservis üst sınırı',money(p.feeLimit))+metric('Yeni yıllık maaş alanı',money(p.wageHeadroom))+'</div><p class="muted">Tahmini 12 aylık mali denge, borç, maaşlar, kiralık ödemeler ve taksitler kullanılır. Kulüplerin gerçek finansal raporu veya UEFA kuralı değildir.</p><button onclick="fdRecruitPolicySet('+(!active)+')">'+(active?'Önceki politikaya dön':'Mali stratejiyi etkinleştir')+'</button></div>';
}
// Maintain the same exact ranking with a bounded shortlist rather than sorting the entire market.
function fdRecruitCompare(a,b){return b.score-a.score||a.fee-b.fee||a.p.id-b.p.id}
function fdRecruitShortlist(list,item,limit=48){
 if(list.length===limit&&fdRecruitCompare(item,list[list.length-1])>=0)return;
 let lo=0,hi=list.length;while(lo<hi){const mid=(lo+hi)>>>1;if(fdRecruitCompare(item,list[mid])<0)hi=mid;else lo=mid+1}
 list.splice(lo,0,item);if(list.length>limit)list.pop();
}
function fdRecruitTurn(human,chance,canAfford,minimumSize){
 const deals=fdContracts(),locked=new Set([...deals.pre,...deals.loans].map(x=>x.player));
 const race=typeof fdRaceData==='function'?fdRaceData(S):null,when=S.year*52+S.week;
 const resolved=race?fdRaceRunDue(race,when,playerById,club,(p,b,q)=>fdRaceValid(p,b,q,human,deals,canAfford,minimumSize),(p,b,q)=>{move(p,b,q.fee,q.wage,3);log(p.name+' için transfer yarışını '+b.name+' kazandı.')}):null;
 if(race){race.watch=race.watch.filter(id=>{const p=playerById(id);return p&&p.club!==S.manager.club}).slice(0,8);for(const id of resolved.players)locked.add(id)}
 const byPos=new Map();
 for(const p of S.players){if(!fdRecruitPositions.includes(p.pos)||locked.has(p.id)||p.age>30||!Number.isFinite(p.ability))continue;if(!byPos.has(p.pos))byPos.set(p.pos,[]);byPos.get(p.pos).push(p)}
 // Stable traversal and tie-breaks preserve the shared world's seeded simulation.
 for(const buyer of S.clubs){
  if(human.has(buyer.id)||buyer.ban||resolved?.buyers.has(buyer.id)||Math.random()>chance)continue;
  const team=roster(buyer.id),reserved=deals.pre.filter(x=>x.buyer===buyer.id).length;
  if(team.length+reserved>=28)continue;
  const plan=fdRecruitPolicyActive(S)?fdRecruitPlanFor(buyer,deals):null;
  if(plan&&plan.wageHeadroom<800*12)continue;
  const needs=fdRecruitPositions.map(pos=>fdRecruitNeed(buyer,team,pos));
  let options=[],sellerCache=new Map();
  const safe=p=>{if(!p.club)return true;const key=p.club+':'+p.pos;if(!sellerCache.has(key))sellerCache.set(key,fdRecruitSellerSafe(p,minimumSize));return sellerCache.get(key)};
  for(const need of needs){
   for(const p of byPos.get(need.pos)||[]){
    if(p.club===buyer.id||human.has(p.club)||p.ability<need.minimum||(!need.missing&&p.ability<need.baseline+2))continue;
    const fee=asking(p),wage=Math.max(800,Math.round(p.wage*1.2/100)*100);
    if(!Number.isFinite(fee)||fee<0||!Number.isFinite(wage)||fee>buyer.budget||fee>buyer.cash||wage*12>buyer.revenue*.70||!safe(p))continue;
    if(plan&&!fdRecruitPlanAllows(plan,fee,wage))continue;
    const score=fdRecruitScore(buyer,p,need,fee,wage)+fdRecruitPlanBonus(plan,p,need);
    if(score>0)fdRecruitShortlist(options,{p,fee,wage,score});
   }
  }
  // Exact top 48, with the original deterministic score, fee and ID tie-breaks.
  for(const {p,fee,wage} of options){
   if(!fdRecruitSellerSafe(p,minimumSize)||!canAfford(buyer,fee,wage)||willingness(p,buyer,wage)<52)continue;
   if(race&&race.watch.includes(p.id)){
    if(fdRaceBidAdd(race,p,buyer,fee,wage,when))break;
    // Do not bypass the already-open tender with an immediate transfer.
    if(race.bids.some(q=>q.player===p.id))continue;
   }
   move(p,buyer,fee,wage,3);locked.add(p.id);
   // A player may not be bought and immediately resold by another AI club this week.
   const pool=byPos.get(p.pos);const index=pool.indexOf(p);if(index>=0)pool.splice(index,1);
   break;
  }
 }
}
const oldAI=aiTransfers;
aiTransfers=function(){
 if(S.worldVersion!==5){oldAI();return}
 if(!isWindow())return;
 fdRecruitTurn(new Set([S.manager.club].filter(Boolean)),.22,affordable,17);
};

const facilityKeys=['training','academy','recruitment','medical','scouting'];
function facilityCost(c,k){return Math.max(100000,Math.round(c.revenue*(.018+(c.facilities?.[k]||10)*.003)/10000)*10000)}
function queueFacility(c,k){if(!facilityKeys.includes(k)||c.facilityProject||c.ban||c.facilities[k]>=20)return false;const cost=facilityCost(c,k);if(c.cash-cost<c.revenue*.08)return false;record(c,'Tesis yatırımı',-cost);c.budget=Math.min(c.budget,Math.max(0,c.cash*.85));c.facilityProject={key:k,weeks:12+Math.round(c.facilities[k]/2),cost};return true}
function startFacilityProject(k){const c=me();if(!c)return;if(!queueFacility(c,k)){commit('Tesis yatırımı reddedildi: nakit, yaptırım, devam eden proje veya azami seviye.');return}commit('Tesis yatırımı başladı. Tamamlanma: '+c.facilityProject.weeks+' hafta.')}
const previousFinances=clubFinances;
clubFinances=function(){previousFinances();for(const c of S.clubs){
 c.facilities=c.facilities||facilities(c);
 if(c.facilityProject){if(--c.facilityProject.weeks<=0){const k=c.facilityProject.key;c.facilities[k]=Math.min(20,c.facilities[k]+1);delete c.facilityProject;if(c.id===S.manager.club)log(c.name+' tesis yatırımı tamamlandı.');}}
 else if(c.id!==S.manager.club&&S.week===1&&Math.random()<.15)queueFacility(c,pick(facilityKeys));
}};
