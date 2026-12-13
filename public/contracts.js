'use strict';
// V08: contract and recruitment mechanics. All terms and market prices are simulated.
const fdRolesContract={star:'Yıldız oyuncu',starter:'İlk 11',rotation:'Rotasyon',prospect:'Gelecek vadeden',backup:'Yedek'};
function fdContracts(){return S.fdDeals||(S.fdDeals={pre:[],loans:[],shortlist:[],reports:[],installments:[]})}
function fdTerm(p){return p.fdTerm||{role:'rotation',bonus:0,release:0,agent:0}}
// Match-by-match promised playing time, for explicit solo contract roles only.
const fdRoleTargets={star:.75,starter:.60,rotation:.32,prospect:.15,backup:.05};
function fdRoleStatus(p){
 const role=p.fdTerm?.role;
 if(!Object.hasOwn(fdRoleTargets,role))return null;
 const history=p.fdRoleTrack?.club===p.club&&p.fdRoleTrack?.role===role&&Array.isArray(p.fdRoleTrack.matches)?p.fdRoleTrack.matches.slice(-6):[];
 const target=fdRoleTargets[role];
 const share=history.length?history.reduce((n,x)=>n+Math.max(0,Math.min(90,Number(x)||0)),0)/(90*history.length):null;
 const patience=Math.max(0,Math.min(.15,((p.loyalty??60)-60)*.002+((p.professionalism??12)-12)*.005));
 return {role,target,share,count:history.length,history,unhappy:history.length>=4&&share<target-.10-patience};
}
function fdRoleMatch(p,minutes,eligible){
 if(!eligible)return null;
 const q=fdRoleStatus(p);if(!q)return null;
 const history=q.history.concat(Math.max(0,Math.min(90,Number(minutes)||0))).slice(-6);
 const old=q.unhappy;
 p.fdRoleTrack={club:p.club,role:q.role,matches:history};
 const next=fdRoleStatus(p);
 // A single omission does not trigger a grievance; repeated shortfalls can.
 if(next.unhappy){const penalty=(p.ambition??60)>=80?2:1;p.morale=Math.max(20,p.morale-penalty)}
 return {newConcern:next.unhappy&&!old,resolved:old&&!next.unhappy,status:next};
}
function fdRolePanel(p){
 const q=fdRoleStatus(p);
 if(!q)return '<p class="muted">Özel oynama süresi taahhüdü yok.</p>';
 const pct=x=>Math.round(x*100)+'%';
 return '<div class="card"><h3>Oynama süresi beklentisi</h3><p>Rol: '+esc(fdRolesContract[q.role])+' · Hedef dakika payı '+pct(q.target)+' · Son '+q.count+' uygun maç: '+(q.share===null?'Henüz veri yok':pct(q.share))+'</p><p>'+ (q.unhappy?'Oyuncu forma süresinden memnun değil.':q.count<4?'Değerlendirme için en az dört uygun maç gerekli.':'Şu anda belirgin bir forma süresi şikâyeti yok.')+'</p><small>Son altı uygun kulüp maçı değerlendirilir. Sakatlık ve ceza nedeniyle forma giyilemeyen maçlar hariçtir. Kişilik ve beklentiler oyun simülasyonudur.</small></div>';
}
function fdSquadMoodPanel(c){
 const team=roster(c.id),concerns=team.map(p=>({p,q:fdRoleStatus(p)})).filter(x=>x.q?.unhappy).sort((a,b)=>b.p.ability-a.p.ability||a.p.id-b.p.id);
 const mean=team.length?Math.round(team.reduce((n,p)=>n+p.morale,0)/team.length):0;
 return '<div class="card"><h3>Soyunma odası ve sözleşme beklentileri</h3><div class="cards">'+metric('Ortalama moral',mean+'%')+metric('Forma süresi endişesi',concerns.length)+'</div>'+(concerns.length?table(['Oyuncu','Beklenti','Son uygun maçlar','Dakika payı'],concerns.map(({p,q})=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(fdRolesContract[q.role]),q.count,Math.round(q.share*100)+'% / %'+Math.round(q.target*100)]}))):'<p>Belirgin bir sözleşme rolü şikâyeti yok.</p>')+'<small>Bu panel kadroyu veya sözleşmeleri otomatik değiştirmez.</small></div>';
}
function fdContractMonths(p){return Math.max(0,(p.contract||0)*12-Math.floor((S.week-1)*12/52))}
function fdCanPre(p,c){return !!p&&p.club>0&&p.club!==c.id&&p.age>=18&&fdContractMonths(p)<=6&&p.contract===1&&club(p.club)?.country!==c.country&&!(S.fdDeals?.pre||[]).some(x=>x.player===p.id)&&!(S.fdDeals?.loans||[]).some(x=>x.player===p.id)}
function fdReserve(c){return (S.fdDeals?.pre||[]).filter(x=>x.buyer===c.id).reduce((s,x)=>s+x.terms.wage*12,0)}
function fdLoanWageCommitment(c,deals,find){
 return (deals?.loans||[]).reduce((n,x)=>{if(x.parent!==c.id)return n;const p=find(x.player);return n+(p&&p.club===x.buyer&&Number.isFinite(x.wage)&&Number.isFinite(p.wage)?Math.max(0,x.wage-p.wage)*12:0)},0);
}
// Valid signed deals survive generic free-agent processing, but not actual age-related retirement.
function fdPrecontractProtection(deals,year,find,findClub){
 const ids=new Set();
 for(const x of deals?.pre||[]){const p=find(x.player);if(x.year===year&&p&&p.club===x.seller&&p.contract===1&&x.seller!==x.buyer&&findClub(x.buyer)&&Number.isFinite(x.terms?.wage)&&x.terms.wage>=800)ids.add(p.id)}
 return ids;
}
// Annualized run-rate after known season-end changes, before uncertain renewals.
function fdWageRolloverProjection(c,payroll,deals,year,find,findClub){
 const current=payroll+fdLoanWageCommitment(c,deals,find);let returning=0,departing=0,pre=0,preOut=0;
 const seen=new Set();
 for(const x of deals?.loans||[]){const p=find(x.player);if(x.year!==year||!p||p.club!==x.buyer||seen.has(p.id)||!Number.isFinite(p.wage)||!Number.isFinite(x.wage)||x.wage<0||p.wage<0||!findClub(x.parent))continue;seen.add(p.id);if(x.parent===c.id)returning+=Math.min(x.wage,p.wage)*12;else if(x.buyer===c.id)departing+=p.wage*12}
 const valid=fdPrecontractProtection(deals,year,find,findClub),counted=new Set();
 for(const x of deals?.pre||[]){if(!valid.has(x.player)||counted.has(x.player))continue;counted.add(x.player);if(x.buyer===c.id)pre+=x.terms.wage*12;else if(x.seller===c.id)preOut+=Math.max(0,find(x.player).wage||0)*12}
 const next=Math.max(0,current+returning-departing+pre-preOut);
 return {current,returning,departing,pre,preOut,next,room:c.revenue*.70-next};
}
function fdCommittedWageReserve(c){
 return fdReserve(c)+(!S.fdShared?fdLoanWageCommitment(c,S.fdDeals,playerById):0);
}
function fdDealCheck(c,fee,wage,extras=0){return [fee,wage,extras].every(Number.isFinite)&&fee>=0&&wage>=800&&extras>=0&&!c.ban&&fee+extras<=c.budget&&fee+extras<=c.cash&&(salaryTotal(c)+fdCommittedWageReserve(c)+wage*12)<=c.revenue*.70}
const fdOldAffordable=affordable;
affordable=function(c,fee,wage){return fdOldAffordable(c,fee,wage)&&salaryTotal(c)+fdCommittedWageReserve(c)+wage*12<=c.revenue*.70};
function fdScoutLevel(c){return c.fdStaff?.find(x=>x.role==='scout')?.rating||Math.min(75,(c.facilities?.scouting||10)*5)}
function fdShortlist(id){const p=playerById(id);if(!p)return;let d=fdContracts();if(d.shortlist.includes(id))d.shortlist=d.shortlist.filter(x=>x!==id);else d.shortlist.push(id);closeModal();commit('Transfer takip listesi güncellendi.')}
// Scouting reports are dated snapshots, not live reads disguised as historical assessments.
function fdScoutStatus(r,when){
 if(r.ready>when)return 'pending';
 if(!r.snapshot)return 'legacy';
 return when-r.snapshot.when>=8?'stale':'ready';
}
function fdScoutAttributeAssessment(p,level){
 const keys=p.pos==='GK'?['Refleks','Pozisyon alma','Pas','Karar alma','Soğukkanlılık']:['Bitiricilik','Pas','İlk kontrol','Top sürme','Top kapma','Pozisyon alma','Karar alma','Oyun görüşü','Hız','Hızlanma','Çalışkanlık','Soğukkanlılık','Kafa vuruşu'];
 const u=Math.max(1,Math.ceil((100-Math.max(0,Math.min(100,level)))/25));
 const rows=keys.filter(k=>Number.isFinite(p.attrs?.[k])&&p.attrs[k]>=1&&p.attrs[k]<=20).map(key=>({key,lo:Math.max(1,Math.round(p.attrs[key])-u),hi:Math.min(20,Math.round(p.attrs[key])+u)}));
 const strength=rows.filter(q=>q.lo>=12).sort((a,b)=>b.lo-a.lo||b.hi-a.hi||a.key.localeCompare(b.key,'tr')).slice(0,3),weakness=rows.filter(q=>q.hi<=10).sort((a,b)=>a.hi-b.hi||a.lo-b.lo||a.key.localeCompare(b.key,'tr')).slice(0,3);
 return {strength,weakness,observed:rows.length};
}
function fdScoutSnapshot(p,level,when,marketCountry=''){
 const uncertainty=Math.max(2,Math.round((100-Math.max(0,Math.min(100,level)))/8));
 const band=v=>[Math.max(0,Math.round(v)-uncertainty),Math.min(100,Math.round(v)+uncertainty)];
 return {when,level,marketCountry,ability:band(p.ability),potential:band(p.potential),value:p.value,wage:p.wage,age:p.age,pos:p.pos,club:p.club,injury:p.injury||0,assessment:fdScoutAttributeAssessment(p,level)};
}
function fdScoutTickReports(reports,when,find,clubFind,levelFor){
 for(const r of reports){
  if(r.snapshot||r.ready>when)continue;
  const p=find(r.player),c=clubFind(r.club);
  if(p&&c)r.snapshot=fdScoutSnapshot(p,Number.isFinite(r.level)?r.level:levelFor(c),when,clubFind(p.club)?.country||'');
 }
}
function fdScoutTick(){
 if(!S||S.fdShared||!S.fdDeals)return;
 fdScoutTickReports(S.fdDeals.reports,S.year*52+S.week,playerById,club,fdScoutLevel);
}
function fdScoutBudget(c,level,pending,cap=Infinity){
 if(!c||![c.cash,c.revenue,level,pending].every(Number.isFinite)||c.revenue<0||c.cash<0||pending<0)return {ok:false,cost:0,slots:0,weeks:0,available:0};
 const cost=Math.max(1000,Math.round(c.revenue*.00008/100)*100),available=Math.max(0,c.cash-c.revenue*.08),slots=Math.max(0,5-pending),weeks=Math.max(1,Math.ceil((100-level)/25));
 return {ok:slots>0&&cost<=cap&&cost<=available,cost,slots,weeks,available};
}
function fdScoutQueue(p,c,cap=Infinity){
 if(!S||S.fdShared||!c||!p||p.club===c.id||S.manager.retired)return {ok:false,reason:'Geçersiz gözlem görevi.'};
 const d=fdContracts(),when=S.year*52+S.week,old=d.reports.find(x=>x.club===c.id&&x.player===p.id);
 if(old&&['pending','ready'].includes(fdScoutStatus(old,when)))return {ok:false,existing:true,reason:'Gözlem zaten mevcut.'};
 if(d.reports.filter(x=>x.club===c.id&&x.ready>when).length>=5)return {ok:false,reason:'En fazla beş eşzamanlı gözlem görevi verilebilir.'};
 const country=club(p.club)?.country||'',experience=country?fdScoutCountryExperience(d.reports,c.id,country,when):{bonus:0};
 const level=Math.min(100,fdScoutLevel(c)+experience.bonus),budget=fdScoutBudget(c,level,d.reports.filter(x=>x.club===c.id&&x.ready>when).length,cap),cost=budget.cost;
 if(!budget.ok)return {ok:false,reason:'Gözlem bütçesi veya nakit rezervi yetersiz.'};
 if(d.reports.length>=120&&!old){
  const replaceable=d.reports.filter(r=>r.ready<=when).sort((a,b)=>a.ready-b.ready);
  if(!replaceable.length)return {ok:false,reason:'Gözlem arşivi dolu.'};
  d.reports=d.reports.filter(r=>r!==replaceable[0]);
 }
 record(c,'Gözlem masrafları',-cost);fdEconomyEnsureCash(c);
 if(old)d.reports=d.reports.filter(r=>r!==old);
 d.reports.push({club:c.id,player:p.id,ready:when+budget.weeks,cost,level});
 return {ok:true,cost};
}
function fdScoutRequest(id){
 const c=me(),p=playerById(id),r=fdScoutQueue(p,c);closeModal();
 if(r.existing){go('deals');return}
 if(!r.ok){message=r.reason;render();return}
 commit('Gözlem görevi verildi.');
}
// Report precision and freshness are distinct; neither is a statistical probability.
function fdScoutReliability(q,when){
 if(!q||!Number.isFinite(q.level)||!Number.isFinite(q.when)||!Number.isFinite(when))return null;
 const age=Math.max(0,when-q.when),level=Math.max(0,Math.min(100,q.level));
 const width=Array.isArray(q.ability)&&q.ability.length===2?q.ability[1]-q.ability[0]:null;
 return {precision:level>=80?'Yüksek':level>=55?'Orta':'Düşük',freshness:age<=4?'Güncel':age<8?'Yaşlanıyor':'Eski',age,width};
}
function fdScoutText(r,p,c){
 const when=S.year*52+S.week,status=fdScoutStatus(r,when);
 if(status==='pending')return 'Rapor hazırlanıyor · '+(r.ready-when)+' hafta kaldı.';
 if(!p)return 'Oyuncu artık aktif değil.';
 if(!r.snapshot)return 'Eski rapor; tarihli değerlendirme yok. Yenileme gerekli.';
 const q=r.snapshot,quality=fdScoutReliability(q,when);
 return (quality?'Tahmin hassasiyeti: '+quality.precision+' · Veri tazeliği: '+quality.freshness+' · ':'')+(status==='stale'?'Güncelliğini yitirmiş · ':'')+'Yetenek '+q.ability.join('–')+' · Potansiyel '+q.potential.join('–')+' · Rapor değeri '+money(q.value)+' · Maaş '+money(q.wage)+'/ay · '+(q.injury?'Rapor tarihinde sakat':'Rapor tarihinde sakatlık yok')+' · '+Math.max(0,when-q.when)+' hafta önce';
}
function fdScoutDiscoveryEstimate(p,c,level){
 const uncertainty=Math.max(2,Math.round((100-Math.max(0,Math.min(100,level)))/8));
 const hash=Math.imul((p.id||0)^Math.imul(c.id||0,31),2654435761)>>>0;
 const offset=(hash% (2*uncertainty+1))-uncertainty;
 const clamp=v=>Math.max(0,Math.min(100,v));
 return {ability:clamp(p.ability+offset),potential:clamp(p.potential-offset)};
}
function fdScoutDiscover(players,c,criteria){
 const {position='',maxAge=23,maxFee=0,country='',countryFor=()=>''}=criteria;
 if(!Number.isFinite(maxAge)||maxAge<16||maxAge>35||!Number.isFinite(maxFee)||maxFee<0)return [];
 return players.filter(p=>p.club!==c.id&&p.age>=16&&p.age<=maxAge&&(!position||p.pos===position)&&(!maxFee||p.value<=maxFee)&&(!country||countryFor(p)===country)&&Number.isFinite(p.ability)&&Number.isFinite(p.potential)&&Number.isFinite(p.value))
 .map(p=>{const e=Number.isFinite(criteria.level)?fdScoutDiscoveryEstimate(p,c,criteria.level):p;return {p,score:e.potential*.65+e.ability*.25+Math.max(0,e.potential-e.ability)*.55-Math.max(0,p.age-18)*.8-Math.log10(Math.max(1,p.value))*2}})
 .sort((a,b)=>b.score-a.score||a.p.value-b.p.value||a.p.id-b.p.id).slice(0,12).map(x=>x.p);
}
let fdScoutArchiveFilter='all';
function fdScoutArchiveRows(reports,clubId,when,filter='all'){
 return reports.filter(r=>r&&r.club===clubId&&Number.isFinite(r.ready)).map(r=>({r,status:fdScoutStatus(r,when)})).filter(q=>filter==='all'||q.status===filter).sort((a,b)=>Number(b.status==='pending')-Number(a.status==='pending')|| (a.status==='pending'&&b.status==='pending'?a.r.ready-b.r.ready:(b.r.snapshot?.when??b.r.ready)-(a.r.snapshot?.when??a.r.ready))||a.r.player-b.r.player);
}
function fdScoutArchiveSet(v){if(!['all','pending','ready','stale','legacy'].includes(v))return;fdScoutArchiveFilter=v;render()}
function fdScoutAssessmentText(q){
 if(!q?.assessment||!Number.isInteger(q.assessment.observed)||q.assessment.observed<=0)return 'Özellik değerlendirmesi kaydedilmemiş.';
 const describe=rows=>Array.isArray(rows)?rows.filter(r=>r&&typeof r.key==='string'&&Number.isFinite(r.lo)&&Number.isFinite(r.hi)&&r.lo>=1&&r.hi<=20&&r.lo<=r.hi).slice(0,3).map(r=>esc(r.key)+' '+r.lo+'–'+r.hi).join(', '):'';
 return '<b>Güçlü:</b> '+(describe(q.assessment.strength)||'Belirgin değil')+'<br><b>Geliştirilebilir:</b> '+(describe(q.assessment.weakness)||'Belirgin değil');
}
function fdScoutArchivePanel(c,d,when){
 const rows=fdScoutArchiveRows(d.reports,c.id,when,fdScoutArchiveFilter),labels={all:'Tümü',pending:'Hazırlanıyor',ready:'Güncel',stale:'Eski',legacy:'Tarihsiz'};
 return '<details class="card" id="fdScoutArchive" open><summary><b>Gözlem raporu arşivi</b></summary><p class="muted">Tarihli rapor verileri korunur; maaş ve değer güncel teklif değil, rapor anındaki tahmindir.</p><label>Rapor durumu <select aria-label="Gözlem arşivi filtresi" onchange="fdScoutArchiveSet(this.value)">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'" '+(fdScoutArchiveFilter===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><p>'+rows.length+' rapor</p>'+(rows.length?table(['Oyuncu','Durum','Yetenek','Potansiyel','Rapor maaşı','Maliyet','Yaş / kalan süre','Gözlem değerlendirmesi','İşlem'],rows.slice(0,120).map(({r,status})=>{const p=playerById(r.player),q=r.snapshot,band=k=>Array.isArray(q?.[k])?q[k].join('–'):'—';return {cells:[p?'<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>':'Artık aktif değil',labels[status],band('ability'),band('potential'),Number.isFinite(q?.wage)?money(q.wage):'—',Number.isFinite(r.cost)?money(r.cost):'—',status==='pending'?(r.ready-when)+' hafta kaldı':q&&Number.isFinite(q.when)?Math.max(0,when-q.when)+' hafta önce':'—',q?fdScoutAssessmentText(q):'—',p&&['stale','legacy'].includes(status)?'<button onclick="fdScoutRequest('+p.id+')">Yenile</button>':'—']}})):'<p class="muted">Bu durumda rapor yok.</p>')+'</details>';
}
let fdScoutCriteria={position:'',maxAge:23,maxFee:0,country:''};
function fdScoutSearch(){
 const position=$('fdScoutPos')?.value||'',maxAge=Number($('fdScoutAge')?.value),maxFee=Number($('fdScoutFee')?.value||0)*1e6,country=$('fdScoutCountry')?.value||'';
 if(position&&!fdPositions.includes(position)||!Number.isFinite(maxAge)||maxAge<16||maxAge>35||!Number.isFinite(maxFee)||maxFee<0)return;
 if(country&&!S.clubs.some(c=>c.country===country))return;fdScoutCriteria={position,maxAge,maxFee,country};render();
}
// Country coverage is derived from actual report records, not fabricated staff expertise.
function fdScoutMarketCoverage(players,clubs,reports,clubId,when){
 const countries=new Map(clubs.map(c=>[c.id,c.country])),byPlayer=new Map(players.map(p=>[p.id,p])),rows=new Map();
 const get=k=>{if(!rows.has(k))rows.set(k,{country:k,players:0,youth:0,ready:0,pending:0,stale:0});return rows.get(k)};
 for(const p of players){const country=countries.get(p.club);if(!country||p.club===clubId)continue;const r=get(country);r.players++;if(p.age<=21)r.youth++}
 const seen=new Set();
 for(const r of reports){if(r.club!==clubId||seen.has(r.player))continue;seen.add(r.player);const p=byPlayer.get(r.player),country=countries.get(p?.club);if(!country||p.club===clubId)continue;const row=get(country),status=fdScoutStatus(r,when);if(['ready','pending','stale'].includes(status))row[status]++}
 return [...rows.values()].sort((a,b)=>b.ready+b.pending-a.ready-a.pending||b.youth-a.youth||a.country.localeCompare(b.country,'tr'));
}
function fdScoutCountryExperience(reports,clubId,country,when){
 const ids=new Set(reports.filter(r=>r.club===clubId&&r.snapshot&&r.snapshot.marketCountry===country&&r.snapshot.when<=when).map(r=>r.player));
 return {observed:ids.size,bonus:Math.min(8,Math.floor(ids.size/3))};
}
function fdScoutCoveragePanel(c,d,when){
 const rows=fdScoutMarketCoverage(S.players,S.clubs,d.reports,c.id,when);
 return '<details class="card"><summary>Ülke bazında gözlem ağı kapsamı · '+rows.length+' pazar</summary><p class="muted">Aktif oyuncuların mevcut kulüp ülkesine göre rapor kapsamı; kapsam mevcut kulüp ülkesini, deneyim katkısı ise tarihli raporların kayıtlı ülkesini esas alır. Her üç farklı tamamlanmış oyuncu raporu +1, en fazla +8 gözlem seviyesi sağlar.</p>'+table(['Ülke','Oyuncu','21 yaş ve altı','Hazır','Bekleyen','Eski','Hazır kapsamı','Deneyim katkısı'],rows.map(r=>({cells:[esc(r.country),r.players,r.youth,r.ready,r.pending,r.stale,r.players?(100*r.ready/r.players).toFixed(1)+'%':'—','+'+fdScoutCountryExperience(d.reports,c.id,r.country,when).bonus]})))+'</details>';
}
function fdScoutDiscoveryPanel(c,d){
 const q=fdScoutCriteria,players=fdScoutDiscover(S.players,c,{...q,level:fdScoutLevel(c),countryFor:p=>club(p.club)?.country||''}),when=S.year*52+S.week,own=d.reports.filter(r=>r.club===c.id),pending=own.filter(r=>r.ready>when).length;
 const rows=players.map(p=>{const r=own.find(x=>x.player===p.id),status=r?fdScoutStatus(r,when):'none';return {cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(club(p.club)?.name||'Serbest'),p.pos,p.age,money(p.value),status==='pending'?'Hazırlanıyor':status==='ready'?'Hazır':status==='stale'?'Eski':'Yok', '<button onclick="fdScoutRequest('+p.id+')">'+(status==='ready'?'Rapor':status==='pending'?'Durum':'Gözlemle')+'</button>']}});
 const reports=own.filter(r=>r.snapshot&&playerById(r.player)).sort((a,b)=>b.snapshot.when-a.snapshot.when);
 const budget=fdScoutBudget(c,fdScoutLevel(c),pending);
 const comparison=reports.slice(0,3).map(r=>({cells:[esc(playerById(r.player).name),r.snapshot.ability.join('–'),r.snapshot.potential.join('–'),money(r.snapshot.value),money(r.snapshot.wage),Math.max(0,when-r.snapshot.when)+' hafta']}));
 return '<div class="card"><h3>Gözlemci ağı ve genç yetenek keşfi</h3><p class="muted">En fazla 12 aday, gözlemci seviyesine bağlı sabit ön tahminlerle sıralanır. Bu tahminler kesin yetenek veya potansiyel değildir. Raporlar hazırlanana kadar karşılaştırma yapılamaz.</p><div class="cards">'+metric('Gözlemci seviyesi',fdScoutLevel(c)+'/100')+metric('Aktif görev',pending+'/5')+metric('Arşiv',own.length)+metric('Görev maliyeti',money(budget.cost))+metric('Tahmini süre',budget.weeks+' hafta')+metric('Rezerv üstü nakit',money(budget.available))+'</div><div class="toolbar"><label>Mevki <select id="fdScoutPos"><option value="">Tümü</option>'+fdPositions.map(v=>'<option '+(q.position===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label>Ülke / lig pazarı <select id="fdScoutCountry"><option value="">Tümü</option>'+[...new Set(S.clubs.map(c=>c.country).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr')).map(v=>'<option '+(q.country===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label>Azami yaş <input id="fdScoutAge" type="number" min="16" max="35" value="'+q.maxAge+'"></label><label>Azami değer (M €) <input id="fdScoutFee" type="number" min="0" value="'+(q.maxFee/1e6)+'"></label><button onclick="fdScoutSearch()">Adayları bul</button></div>'+table(['Oyuncu','Kulüp','Mevki','Yaş','Değer','Rapor','İşlem'],rows)+'<h4>Son üç tarihli raporun karşılaştırması</h4>'+(comparison.length?table(['Oyuncu','Yetenek','Potansiyel','Rapor değeri','Aylık maaş','Rapor yaşı'],comparison):'<p>Henüz tamamlanmış tarihli rapor yok.</p>')+'<small>Rapor aralıkları gözlemci seviyesine göre değişir. Sekiz hafta sonra rapor eski olarak işaretlenir. İstek, gerçek transfer ücreti veya oyuncunun kabul garantisi değildir.</small></div>'+fdScoutCoveragePanel(c,d,when)+fdScoutArchivePanel(c,d,when);
}
const fdV07Offer=offerDialog;
offerDialog=function(id){
 const p=playerById(id),c=me();if(!c||!p||p.club===c.id)return;
 const pre=fdCanPre(p,c),loan=!!p.club&&p.contract>1&&!fdContracts().loans.some(x=>x.player===p.id);
 showModal('<h2>'+esc(p.name)+' · transfer görüşmesi</h2><p>'+esc(club(p.club)?.name||'Serbest')+' · '+p.pos+' · '+p.age+' yaş · '+fdStars(p.ability)+'</p><p>Değer '+money(p.value)+' · Maaş '+money(p.wage)+'/ay · Sözleşme yaklaşık '+fdContractMonths(p)+' ay</p><label>İşlem türü</label><select id="fdDealType" onchange="fdDealTypeChanged('+id+')"><option value="permanent">Kalıcı transfer</option>'+(pre?'<option value="pre">Sezon sonu bedelsiz ön sözleşme</option>':'')+(loan?'<option value="loan">Sezon sonuna kadar kiralık</option>':'')+'</select><label>Peşin bonservis / kiralama bedeli (€)</label><input id="fee" type="number" min="0" value="'+asking(p)+'"><label>Taksitli bonservis (€; sonraki 12 ay)</label><input id="fdDeferred" type="number" min="0" value="0"><label>Aylık maaş (€; kiralıkta ödenecek pay)</label><input id="wage" type="number" min="800" value="'+Math.max(800,Math.round(p.wage*1.2/100)*100)+'"><label>Sözleşme süresi</label><select id="years">'+[1,2,3,4,5].map(x=>'<option '+(x===3?'selected':'')+'>'+x+'</option>').join('')+'</select><label>Kadro rolü</label><select id="fdRole">'+Object.entries(fdRolesContract).map(([k,v])=>'<option value="'+k+'" '+(k==='rotation'?'selected':'')+'>'+v+'</option>').join('')+'</select><label>İmza / menajer ücreti (€)</label><input id="fdAgent" type="number" min="0" value="0"><label>Gol başına prim (€)</label><input id="fdBonus" type="number" min="0" value="0"><label>Maç başına prim (€)</label><input id="fdAppearanceBonus" type="number" min="0" value="0"><label>Asist başına prim (€)</label><input id="fdAssistBonus" type="number" min="0" value="0"><label>Gol yememe primi (€; kaleci ve savunma)</label><input id="fdCleanBonus" type="number" min="0" value="0"><div id="fdV19LoanFields" class="card" hidden><h3>Kiralık anlaşma maddeleri</h3><label><input type="checkbox" id="fdLoanOption"> Satın alma opsiyonu · '+money(fdV19LoanQuote(p).fee)+' / '+money(fdV19LoanQuote(p).wage)+'/ay · 3 yıl</label><label><input type="checkbox" id="fdLoanReturn"> Transfer döneminde erken iade hakkı</label><small>Opsiyon zorunlu değildir; mevcut mali şartlar kullanımda yeniden kontrol edilir.</small></div><label>Serbest kalma bedeli (€; 0 = yok)</label><input id="fdRelease" type="number" min="0" value="0"><div class="toolbar"><button onclick="fdPreviewDeal('+id+')">Pazarlık / değerlendirme</button><button class="primary" onclick="fdSubmitDeal('+id+')">Teklif gönder</button><button onclick="fdShortlist('+id+')">'+(fdContracts().shortlist.includes(id)?'Takipten çıkar':'Takibe al')+'</button><button onclick="fdScoutRequest('+id+')">Gözlemci görevlendir</button><button onclick="closeModal()">Kapat</button></div><p id="offerResult" class="warn"></p><p class="muted">Ön sözleşme, uluslararası transferlerde son altı ay için basitleştirilmiş oyun kuralıdır. Yerel kurallar ve gerçek sözleşme tarihleri henüz doğrulanmış değildir.</p>');
 fdTransferCostMount();fdOfferDraftMount(id);
};
function fdDealTypeChanged(id){let p=playerById(id),type=$('fdDealType').value;if(!p)return;$('fdV19LoanFields').hidden=type!=='loan';if(type==='loan'){for(const k of ['fdAppearanceBonus','fdAssistBonus','fdCleanBonus','fdBonus','fdAgent','fdRelease'])$(k).value=0}if(type!=='loan'){$('fdLoanOption').checked=false;$('fdLoanReturn').checked=false}$('fee').value=type==='pre'?0:type==='loan'?Math.round(p.value*.05/1000)*1000:asking(p);$('fdDeferred').value=0;$('wage').value=type==='loan'?Math.max(800,Math.round(p.wage*.6/100)*100):Math.max(800,Math.round(p.wage*1.2/100)*100)}
function fdReadDeal(){return {type:$('fdDealType').value,fee:Number($('fee').value),deferred:Number($('fdDeferred').value),wage:Number($('wage').value),years:Number($('years').value),role:$('fdRole').value,agent:Number($('fdAgent').value),bonus:Number($('fdBonus').value),release:Number($('fdRelease').value),appearanceBonus:Number($('fdAppearanceBonus')?.value||0),assistBonus:Number($('fdAssistBonus')?.value||0),cleanBonus:Number($('fdCleanBonus')?.value||0),loanOption:!!$('fdLoanOption')?.checked,earlyReturn:!!$('fdLoanReturn')?.checked}}

/* Read-only transfer quote breakdown: identical financial limits to the acceptance gate. */
function fdTransferCostQuote(t,c,payroll,reserved,debt,week){
 if(!t||!c||!['permanent','pre','loan'].includes(t.type)||!Number.isInteger(t.years)||t.years<1||t.years>5||!Number.isInteger(week)||week<1||week>52||![t.fee,t.deferred,t.agent,t.wage,t.bonus,c.cash,c.budget,c.revenue,payroll,reserved,debt].every(Number.isFinite)||[t.fee,t.deferred,t.agent,t.bonus,payroll,reserved,debt].some(v=>v<0)||t.wage<800||c.revenue<=0)return null;
 const upfront=t.fee+t.agent,feeTotal=upfront+t.deferred,annual=t.wage*12,after=payroll+reserved+annual,limit=c.revenue*.70,installmentLimit=c.revenue*.25,remainingWeeks=53-week;
 const fixedWages=t.type==='loan'?annual*remainingWeeks/52:annual*t.years;
 const issues=[];
 if(c.ban)issues.push('Mali yaptırım / transfer yasağı');
 if(upfront>c.cash)issues.push('Peşin nakit yetersiz');
 if(feeTotal>c.budget)issues.push('Transfer bütçesi yetersiz');
 if(after>limit)issues.push('Yıllık maaş sınırı aşılıyor');
 if(debt+t.deferred>installmentLimit)issues.push('Taksit borcu sınırı aşılıyor');
 if(t.bonus>t.wage*2)issues.push('Gol primi sınırı aşılıyor');
 const extra=[t.appearanceBonus??0,t.assistBonus??0,t.cleanBonus??0];
 if(!extra.every(x=>Number.isFinite(x)&&x>=0)||extra.reduce((n,x)=>n+x,0)>t.wage)issues.push('Ek performans primleri aylık maaşı aşıyor veya geçersiz');
 if(t.type==='loan'&&(t.deferred||t.agent||t.bonus||t.release||extra.some(Boolean)))issues.push('Kiralama teklifinde taksit, imza ücreti veya performans primi kullanılamaz');
 if(t.type==='pre'&&(t.fee||t.deferred))issues.push('Ön sözleşmede bonservis sıfır olmalı');
 if(t.type!=='loan'&&(t.loanOption||t.earlyReturn))issues.push('Kiralama maddeleri yalnız kiralık teklifinde kullanılabilir');
 return {upfront,feeTotal,annual,after,limit,remainingWeeks,fixedWages,totalFixed:feeTotal+fixedWages,weekly:t.deferred/52,cashLeft:c.cash-upfront,budgetLeft:c.budget-feeTotal,wageRoom:limit-after,debtRoom:installmentLimit-debt-t.deferred,issues};
}
function fdTransferBonusQuote(t,events){
 if(!t||!events)return null;
 const keys=[['bonus','goals'],['appearanceBonus','matches'],['assistBonus','assists'],['cleanBonus','clean']];
 let total=0;
 for(const [k,e] of keys){const rate=t[k]??0,n=events[e];if(!Number.isFinite(rate)||rate<0||!Number.isInteger(n)||n<0||n>200)return null;total+=rate*n}
 if(events.clean>events.matches)return null;
 return total;
}

function fdTransferCostHTML(q,t){
 if(!q)return '<p class="warn">Geçerli ücret ve süre bilgileri gir.</p>';
 const label=t.type==='loan'?'Kalan '+q.remainingWeeks+' hafta için yaklaşık maaş':t.type==='pre'?'Sezon sonunda başlayacak sözleşme maaşı':'Sözleşme boyunca sabit maaş';
 return '<div class="cards">'+metric('Şimdi ödenecek',money(q.upfront))+metric('Toplam sabit maliyet',money(q.totalFixed))+metric('Haftalık yeni taksit',money(q.weekly))+metric('Kalan transfer bütçesi',money(q.budgetLeft),q.budgetLeft<0?'bad':'good')+'</div>'+table(['Mali kalem','Tutar'],[{cells:['Peşin ödeme sonrası nakit',money(q.cashLeft)]},{cells:[label,money(q.fixedWages)]},{cells:['Taahhütler dahil yıllık maaş yükü',money(q.after)]},{cells:['Yıllık maaş sınırı',money(q.limit)]},{cells:['Maaş sınırına kalan pay',money(q.wageRoom)]},{cells:['Taksit sınırına kalan pay',money(q.debtRoom)]}])+(q.issues.length?'<p class="warn">'+q.issues.map(esc).join(' · ')+'</p>':'<p class="good">Bu mali kalemler oyun sınırları içinde.</p>')+'<p class="muted">Primler, satın alma opsiyonu ve serbest kalma bedeli sabit toplamda yoktur. Bu hesap transfer kabul garantisi değildir; oyuncu, kulüp ve rekabet koşulları ayrıca değerlendirilir.</p>';
}
function fdTransferCostRefresh(){
 const c=me(),out=$('fdTransferCostResult');if(!c||S.fdShared||!out||!$('fdDealType'))return;
 const t=fdReadDeal(),debt=(S.fdDeals?.installments||[]).filter(x=>x.buyer===c.id).reduce((n,x)=>n+x.remaining,0),q=fdTransferCostQuote(t,c,salaryTotal(c),fdCommittedWageReserve(c),debt,S.week);
 out.innerHTML=fdTransferCostHTML(q,t);
 const bonus=$('fdTransferBonusResult'),form=$('fdTransferBonusForm');if(!bonus||!form)return;
 const events=Object.fromEntries(['matches','goals','assists','clean'].map(k=>[k,Number(form.elements.namedItem(k)?.value)])),value=fdTransferBonusQuote(t,events);
 bonus.textContent=t.type==='loan'?'Kiralama teklifinde performans primi kullanılmaz.':value===null?'Geçerli senaryo gir.':'Bu varsayımsal performans için toplam prim: '+money(value);
}

/* Drafts belong to one open negotiation, not the save or the transfer engine. */
function fdOfferDraftCopy(t){
 if(!t||!['permanent','pre','loan'].includes(t.type)||!['star','starter','rotation','prospect','backup'].includes(t.role)||!Number.isInteger(t.years)||t.years<1||t.years>5)return null;
 const out={type:t.type,role:t.role,years:t.years};
 for(const k of ['fee','deferred','wage','agent','bonus','release','appearanceBonus','assistBonus','cleanBonus']){
  const v=t[k]??0;if(!Number.isFinite(v)||v<0||v>1e10)return null;out[k]=v;
 }
 if(out.wage<800)return null;
 out.loanOption=!!t.loanOption;out.earlyReturn=!!t.earlyReturn;
 return out;
}
function fdOfferDraftSet(slots,index,t){
 if(!Array.isArray(slots)||slots.length!==3||!Number.isInteger(index)||index<0||index>2)return null;
 const copy=t===null?null:fdOfferDraftCopy(t);if(t!==null&&!copy)return null;
 return slots.map((q,i)=>i===index?copy:q);
}
function fdOfferPaymentVariants(t){
 const base=fdOfferDraftCopy(t);if(!base||base.type!=='permanent'||base.fee+base.deferred<=0)return [];
 // Preserve the seller's effective amount at the existing 92% installment weighting.
 const effective=base.fee+.92*base.deferred;
 return [0,.25,.5].map(share=>{
  const total=effective/(1-.08*share),deferred=Math.round(total*share),fee=Math.max(0,Math.ceil(effective-.92*deferred));
  return {share,terms:{...base,fee,deferred}};
 }).filter(q=>fdOfferDraftCopy(q.terms));
}

function fdOfferDraftContext(){
 const node=$('fdNegotiationDesk'),c=me(),p=node&&playerById(Number(node.dataset.player));
 return node&&c&&p&&!S.fdShared&&node.fdCareer===S&&Number(node.dataset.club)===c.id&&p.club!==c.id&&$('fdDealType')?{node,c,p}:null;
}
function fdOfferDraftApplyTerms(t,p){
 const q=fdOfferDraftCopy(t),select=$('fdDealType');if(!q||!select||![...select.options].some(o=>o.value===q.type))return false;
 select.value=q.type;fdDealTypeChanged(p.id);
 const fields={fee:'fee',deferred:'fdDeferred',wage:'wage',years:'years',role:'fdRole',agent:'fdAgent',bonus:'fdBonus',release:'fdRelease',appearanceBonus:'fdAppearanceBonus',assistBonus:'fdAssistBonus',cleanBonus:'fdCleanBonus'};
 for(const [k,id] of Object.entries(fields))if($(id))$(id).value=q[k];
 if($('fdLoanOption'))$('fdLoanOption').checked=q.type==='loan'&&q.loanOption;
 if($('fdLoanReturn'))$('fdLoanReturn').checked=q.type==='loan'&&q.earlyReturn;
 fdTransferCostRefresh();fdPreviewDeal(p.id);return true;
}
function fdOfferDraftAction(action,index){
 const x=fdOfferDraftContext();if(!x)return;
 const {node,p}=x,notice=$('fdNegotiationNotice');
 if(action==='save'||action==='clear'){
  const next=fdOfferDraftSet(node.fdSlots,index,action==='clear'?null:fdReadDeal());
  if(!next){notice.textContent='Geçerli teklif bilgileri gir.';return}
  node.fdSlots=next;notice.textContent=action==='clear'?'Taslak silindi.':'Taslak kaydedildi; teklif gönderilmedi.';
 }else if(action==='apply'){
  const t=node.fdSlots[index];if(!t||!fdOfferDraftApplyTerms(t,p)){notice.textContent='Taslak artık uygulanamıyor.';return}
  notice.textContent='Taslak forma aktarıldı; teklif gönderilmedi.';
 }else if(action==='variant'){
  const v=node.fdVariants?.[index];if(!v||!fdOfferDraftApplyTerms(v.terms,p))return;
  notice.textContent='Ödeme dağılımı forma aktarıldı; teklif gönderilmedi.';
 }else return;
 fdOfferDraftRefresh();
}
function fdOfferDraftRefresh(){
 const x=fdOfferDraftContext(),out=$('fdNegotiationRows'),variants=$('fdNegotiationVariants');if(!x||!out||!variants)return;
 const {node,c,p}=x,debt=(S.fdDeals?.installments||[]).filter(r=>r.buyer===c.id).reduce((n,r)=>n+r.remaining,0),payroll=salaryTotal(c),reserved=fdCommittedWageReserve(c);
 const calc=t=>fdTransferCostQuote(t,c,payroll,reserved,debt,S.week),types={permanent:'Kalıcı',pre:'Ön sözleşme',loan:'Kiralık'};
 const result=t=>{const reason=fdEvaluate(p,c,t);return reason?'<span class="warn">'+esc(reason)+'</span>':'<span class="good">Mevcut koşullar uygun</span>'};
 out.innerHTML='<div class="fd-negotiation-grid">'+node.fdSlots.map((t,i)=>{const q=t&&calc(t);return '<article class="fd-negotiation-slot"><h4>Taslak '+(i+1)+'</h4>'+(t&&q?'<p>'+types[t.type]+' · '+esc(fdRolesContract[t.role])+' · '+(t.type==='loan'?'Sezon sonuna kadar':t.years+' yıl')+'</p><strong>'+money(q.totalFixed)+'</strong><small>Peşin '+money(q.upfront)+' · Taksit '+money(t.deferred)+'</small><small>Aylık maaş '+money(t.wage)+'</small><p>'+result(t)+'</p>':'<p class="muted">Henüz taslak yok.</p>')+'<div class="toolbar"><button type="button" onclick="fdOfferDraftAction(\'save\','+i+')">Forma göre kaydet</button>'+(t?'<button type="button" onclick="fdOfferDraftAction(\'apply\','+i+')">Taslağı uygula</button><button type="button" onclick="fdOfferDraftAction(\'clear\','+i+')">Sil</button>':'')+'</div></article>'}).join('')+'</div>';
 const rows=fdOfferPaymentVariants(fdReadDeal());node.fdVariants=rows;variants.innerHTML=rows.length?table(['Taksit oranı','Peşin bonservis','Taksit','Sabit maliyet','Kontrol','İşlem'],rows.map((v,i)=>{const q=calc(v.terms);return {cells:[Math.round(v.share*100)+'%',money(v.terms.fee),money(v.terms.deferred),q?money(q.totalFixed):'—',result(v.terms),'<button type="button" onclick="fdOfferDraftAction(\'variant\','+i+')">Dağılımı uygula</button>']}})):'<p class="muted">Ödeme dağılımı kalıcı ve bonservisli transferlerde kullanılabilir.</p>';
}
function fdOfferDraftMount(id){
 const c=me(),p=playerById(id),modal=$('modalContent');if(!c||!p||S.fdShared||!modal||!$('fdDealType'))return;
 modal.insertAdjacentHTML('beforeend','<section class="card fd-negotiation" id="fdNegotiationDesk" data-player="'+id+'" data-club="'+c.id+'"><div class="fd-kicker">PAZARLIK MASASI</div><h3>Teklif taslakları ve ödeme seçenekleri</h3><p class="muted">Açık görüşmede üç farklı taslağı karşılaştır. Taslaklar görüşme kapanınca silinir. Hiçbir işlem teklif göndermez.</p><div id="fdNegotiationRows"></div><p id="fdNegotiationNotice" role="status"></p><details><summary>Peşin / taksit seçenekleri</summary><p class="muted">Satıcının mevcut teklif değerlendirme ağırlığını (%92 taksit değeri) koruyan örnek dağılımlar. Toplam bonservis değişebilir. Formu düzenledikten sonra karşılaştırmayı güncelle; uygulanacak dağılım ekranda gösterilen son hesaplamadır. Kabul garantisi yoktur.</p><div id="fdNegotiationVariants"></div></details><button type="button" onclick="fdOfferDraftRefresh()">Karşılaştırmayı güncelle</button></section>');
 const node=$('fdNegotiationDesk');node.fdCareer=S;node.fdSlots=[null,null,null];fdOfferDraftRefresh();
}

function fdTransferCostMount(){
 if(S.fdShared||!$('fdDealType'))return;
 const modal=$('modalContent');if(!modal)return;
 modal.insertAdjacentHTML('beforeend','<section class="card fd-transfer-cost" id="fdTransferCost"><div class="fd-kicker">TRANSFER MALİYET STÜDYOSU</div><h3>Teklifin mali etkisi</h3><div id="fdTransferCostResult" role="status"></div><details><summary>Varsayımsal prim hesabı</summary><p class="muted">Girilen olay sayıları tahmin değil, senaryodur. Gol yememe primi yalnızca uygun mevki ve gerçek maç şartlarında ödenir.</p><form id="fdTransferBonusForm" class="toolbar" onsubmit="event.preventDefault();fdTransferCostRefresh()">'+[['matches','Maç',30],['goals','Gol',10],['assists','Asist',5],['clean','Gol yemeden maç',10]].map(([k,t,v])=>'<label>'+t+' <input name="'+k+'" type="number" min="0" max="200" value="'+v+'"></label>').join('')+'</form><p id="fdTransferBonusResult" role="status"></p></details><button type="button" onclick="fdTransferCostRefresh()">Mali hesabı yenile</button></section>');
 // Assign properties rather than accumulate handlers across modal openings; other modal contents are ignored.
 modal.addEventListener('input',fdTransferCostRefresh);modal.addEventListener('change',fdTransferCostRefresh);modal.addEventListener('click',fdTransferCostClick);
 fdTransferCostRefresh();
}
function fdTransferCostClick(e){if(e.target?.closest('button')&&$('fdTransferCostResult'))fdTransferCostRefresh()}

function fdSportingDirectorPriceFactor(c){
 if(!c||S?.fdShared)return 0;
 const rating=c.fdStaff?.find(x=>x.role==='sporting')?.rating;
 return Number.isFinite(rating)?clamp((rating-50)*.0006,-.015,.03):0;
}
// Additional career-stage preferences, bounded to avoid overriding financial checks.
function fdCareerOfferAdjustment(p,t,stronger){
 const age=Number.isFinite(p.age)?p.age:27,role=t.role,depth=Math.max(0,Math.min(4,stronger||0));
 let score=0;
 if(age<=23){score+=role==='starter'||role==='star'?4:role==='backup'?-5:0;score-=depth*1.5}
 if(age>=30&&t.type!=='loan'){score+=t.years>=3?3:t.years===1?-2:0}
 if(age>=24&&age<30&&role==='backup')score-=3;
 if(role==='star'&&depth>=2)score-=Math.min(6,depth*2);
 return Math.max(-12,Math.min(8,score));
}
function fdAgentPreference(p){
 const hash=Math.imul((p.id||0)^0x51a7,2654435761)>>>0;
 return [{name:'Sportif odaklı',wageFloor:.90,feeWeight:3},{name:'Mali odaklı',wageFloor:.98,feeWeight:7},{name:'Dengeli',wageFloor:.94,feeWeight:5}][hash%3];
}
function fdNegotiationCounter(demand,fee,deferred){
 const effective=fee+deferred*.92,minimum=Math.ceil(demand*.95);
 return {effective,minimum,gap:Math.max(0,Math.ceil(minimum-effective)),close:effective>=minimum*.85};
}
// Reuse identical personal and sporting factors in the offer gate and transfer competition.
function fdOfferInterestScore(base,p,t,stronger,solo=true){
 const roleBoost={star:8,starter:4,rotation:0,prospect:-2,backup:-6}[t.role]??0;
 const agent=solo&&t.type!=='loan'?fdAgentPreference(p):null;
 return base+roleBoost+Math.min(6,(t.agent||0)/Math.max(1,p.wage*12)*(agent?.feeWeight??5))+(solo?fdCareerOfferAdjustment(p,t,stronger):0);
}
function fdOfferInterest(p,c,t){
 const solo=!S.fdShared,stronger=solo?roster(c.id).filter(q=>q.pos===p.pos&&q.ability>p.ability).length:0;
 return fdOfferInterestScore(fdDealWillingness(p,c,t.type==='loan'?p.wage:t.wage),p,t,stronger,solo);
}
function fdEvaluate(p,c,t){
 if(!p||!c||p.club===c.id||!['permanent','pre','loan'].includes(t.type)||!Object.hasOwn(fdRolesContract,t.role)||!Number.isInteger(t.years)||t.years<1||t.years>5||![t.fee,t.deferred,t.agent,t.bonus,t.release,t.wage].every(x=>Number.isFinite(x)&&x>=0&&x<=1e10)||t.wage<800)return 'Geçersiz teklif.';
 const extraBonuses=[t.appearanceBonus??0,t.assistBonus??0,t.cleanBonus??0];if(!extraBonuses.every(x=>Number.isFinite(x)&&x>=0)||extraBonuses.reduce((n,x)=>n+x,0)>t.wage||t.type==='loan'&&extraBonuses.some(Boolean)||t.type!=='loan'&&(t.loanOption||t.earlyReturn))return 'Ek sözleşme maddeleri geçersiz.';
 const d=fdContracts(),seller=club(p.club);
 if(d.loans.some(x=>x.player===p.id)||d.pre.some(x=>x.player===p.id))return 'Oyuncunun devam eden kiralık veya ön sözleşme kaydı var.';
 if(t.type==='pre'){
  if(!fdCanPre(p,c)||t.fee||t.deferred)return 'Ön sözleşme koşulları sağlanmıyor; bonservis sıfır olmalı.';
 }else{
  if(!isWindow())return 'Transfer dönemi kapalı.';
  if(seller&&roster(seller.id).length<=15)return 'Satıcı kulüp kadro yetersizliği nedeniyle teklifi reddediyor.';
  if(t.type==='loan'&&(!seller||p.contract<=1||t.deferred||t.agent||t.bonus||t.release||t.wage>p.wage))return 'Kiralama için 1 yıldan uzun sözleşme ve en fazla mevcut maaş kadar pay gerekir; taksit ve ek maddeler yok.';
  if(t.type==='permanent'&&!seller&&(t.fee||t.deferred))return 'Serbest oyuncuya bonservis ödenmez.';
 }
 const debt=d.installments.filter(x=>x.buyer===c.id).reduce((n,x)=>n+x.remaining,0);
 const quote=fdTransferCostQuote(t,c,salaryTotal(c),fdCommittedWageReserve(c),debt,S.week);
 if(!quote||quote.issues.length)return 'Mali sınırlar: '+(quote?quote.issues.join(' · '):'geçersiz teklif tutarları')+'.';
 let demand=t.type==='loan'?p.value*.04:asking(p);if(t.type!=='pre'&&seller){demand*=1-fdSportingDirectorPriceFactor(c);if(t.fee+t.deferred*.92<demand*.95&&!(t.type==='permanent'&&fdTerm(p).release>0&&t.fee>=fdTerm(p).release)){const q=fdNegotiationCounter(demand,t.fee,t.deferred);return 'Kulüp karşı teklif istiyor: yaklaşık '+money(demand)+' toplam bedel. '+(!S.fdShared?(q.close?'Anlaşmaya yakınsınız. ':'')+'Peşin eşdeğer asgari fark: '+money(q.gap)+'.':'');}}
 const agent=!S.fdShared&&t.type!=='loan'?fdAgentPreference(p):null,wageFloor=t.type==='loan'?.35:agent?.wageFloor??.9;
 const interest=fdOfferInterest(p,c,t);
 if(interest<52||t.wage<p.wage*wageFloor){
  if(S.fdShared)return 'Oyuncu veya temsilcisi sportif rolü ve maaş teklifini yetersiz buldu.';
  const floor=Math.ceil(p.wage*wageFloor),reasons=[];
  if(t.wage<floor)reasons.push((agent?agent.name+' temsilci: ':'Temsilci: ')+'Asgari aylık maaş beklentisi '+money(floor)+'.');
  if(interest<52)reasons.push('Oyuncu sportif koşullardan veya toplam tekliften memnun değil.');
  if(interest<52&&p.age<=23&&['backup','prospect','rotation'].includes(t.role))reasons.push('Daha düzenli forma şansı sunmayı değerlendirin.');
  if(interest<52&&p.age>=30&&t.type!=='loan'&&t.years<3)reasons.push('Daha uzun sözleşme oyuncunun ilgisini artırabilir.');
  return reasons.join(' ');
 }
 return !S.fdShared&&typeof fdRaceOfferReason==='function'?fdRaceOfferReason(p,c,t):'';
}
function fdPreviewDeal(id){let p=playerById(id),c=me(),t=fdReadDeal(),reason=fdEvaluate(p,c,t);$('offerResult').textContent=reason||'Koşullar anlaşmaya uygun.'+(S.fdShared?' Tahmini maliyet '+money(t.fee+t.deferred+t.agent+t.wage*12*t.years)+'.':' Sabit maliyet ayrıntılarını maliyet stüdyosunda incele.');if(!S.fdShared)fdTransferCostRefresh();}
function fdApplyDeal(p,c,t){
 const d=fdContracts(),seller=club(p.club);
 if(t.type==='pre'){record(c,'İmza / menajer ücreti',-t.agent);c.budget-=t.agent;d.pre.push({player:p.id,buyer:c.id,seller:p.club,year:S.year,terms:{...t,agent:0}});return 'Sezon sonu ön sözleşmesi imzalandı.'}
 if(t.type==='loan'){
  d.loans.push({player:p.id,buyer:c.id,parent:p.club,wage:p.wage,contract:p.contract,term:p.fdTerm||null,year:S.year,...(!S.fdShared&&t.loanOption?{option:fdV19LoanQuote(p)}:{}),...(!S.fdShared&&t.earlyReturn?{earlyReturn:true}:{})});
  move(p,c,t.fee,t.wage,p.contract);return 'Kiralık transfer tamamlandı.';
 }
 move(p,c,t.fee,t.wage,t.years);
 if(t.agent){record(c,'İmza / menajer ücreti',-t.agent);c.budget-=t.agent}
 if(t.deferred&&seller){c.budget-=t.deferred;d.installments.push({buyer:c.id,seller:seller.id,remaining:t.deferred,weeks:52,weekly:t.deferred/52})}
 p.fdTerm={role:t.role,bonus:t.bonus,release:t.release,agent:t.agent,appearanceBonus:t.appearanceBonus||0,assistBonus:t.assistBonus||0,cleanBonus:t.cleanBonus||0};
 return 'Kalıcı transfer tamamlandı.';
}
function fdSubmitDeal(id){const p=playerById(id),c=me(),t=fdReadDeal(),reason=fdEvaluate(p,c,t);if(reason){$('offerResult').textContent=reason;return}let result=fdApplyDeal(p,c,t);closeModal();autoLineup();commit(result);
 // Only after a completed permanent move; precontract and loans keep their own messaging.
 if(t.type==='permanent'&&p.club===c.id&&!S.fdShared&&typeof fdMomentCard==='function'&&typeof document!=='undefined'){
  const main=$('fdMain');
  if(main){const notice=main.querySelector('.notice'),html=fdMomentCard('signing','İMZALAR ATILDI',[p.name,c.name,money(t.fee+t.deferred)].join(' · '),'signing:'+p.id);
   if(notice)notice.insertAdjacentHTML('afterend',html);else main.insertAdjacentHTML('afterbegin',html)}
 }
}
const fdDealOldMove=move;
move=function(p,b,fee,wage,years){delete p.fdTerm;delete p.fdRoleTrack;delete p.fdTransferRequest;delete p.fdSaleProtection;fdDealOldMove(p,b,fee,wage,years)};
const fdDealWillingness=willingness;
willingness=function(p,c,w){if(S?.fdDeals&&(S.fdDeals.loans.some(x=>x.player===p.id)||S.fdDeals.pre.some(x=>x.player===p.id)))return 0;return fdDealWillingness(p,c,w)};
const fdDealFin=clubFinances;
clubFinances=function(){fdDealFin();let d=fdContracts();for(let x of d.loans){let parent=club(x.parent),p=playerById(x.player);if(parent&&p&&p.club===x.buyer){let cost=Math.max(0,x.wage-p.wage)*12/52;record(parent,'Kiralık oyuncu maaş payı',-cost);if(parent.cash<0){let n=-parent.cash;parent.debt+=n;record(parent,'Acil borçlanma',n)}}}for(let x of d.installments){let buyer=club(x.buyer),seller=club(x.seller);if(!buyer||!seller)continue;let n=Math.min(x.remaining,x.weekly);if(x.weeks<=1)n=x.remaining;record(buyer,'Bonservis taksitleri',-n);record(seller,'Bonservis taksit gelirleri',n);seller.budget+=n*.7;x.remaining-=n;x.weeks--;if(buyer.cash<0){let need=-buyer.cash;buyer.debt+=need;record(buyer,'Acil borçlanma',need)}}d.installments=d.installments.filter(x=>x.weeks>0&&x.remaining>.01)};
// Transient loan context exists only during the synchronous season rollover.
let fdSeasonLoanReturns=null;
function fdLoanSeasonContext(p,playingClub){return {name:playingClub?.name||'Serbest',training:playingClub?.facilities?.training||10,exposure:fdMarketExposure(p,playingClub?.stats?.p||0)}}
const fdDealSeason=endSeason;
endSeason=function(){
 let d=fdContracts(),pre=d.pre.slice(),validPre=!S.fdShared?fdPrecontractProtection(d,S.year,playerById,club):null,returns=new Map();for(let x of d.loans){let p=playerById(x.player),parent=club(x.parent);if(p&&parent&&p.club===x.buyer){if(!S.fdShared)returns.set(p.id,fdLoanSeasonContext(p,club(p.club)));fdRosterMove(p,parent.id);p.wage=x.wage;p.contract=x.contract;if(x.term)p.fdTerm=x.term;else delete p.fdTerm;p.locked=false;if(x.buyer===S.manager.club)log(p.name+' kiralık sözleşmesini tamamladı.')}}d.loans=[];
 // Reserve pre-signed footballers from automatic extension before expiry.
 let old=[];for(let x of pre){let p=playerById(x.player);if(S.fdShared&&p&&p.club===x.seller&&p.contract===1){old.push([p,p.morale]);p.morale=0}}
 fdSeasonLoanReturns=returns;try{fdDealSeason()}finally{fdSeasonLoanReturns=null}
 for(let [p,m] of old){if(playerById(p.id))p.morale=m}
 for(let x of pre){let p=playerById(x.player),c=club(x.buyer);if(p&&c&&!p.club&&(!validPre||validPre.has(p.id))){move(p,c,0,x.terms.wage,x.terms.years);if(!S.fdShared)p.fdFreeSeasons=0;p.fdTerm={role:x.terms.role,bonus:x.terms.bonus,release:x.terms.release,agent:0,appearanceBonus:x.terms.appearanceBonus||0,assistBonus:x.terms.assistBonus||0,cleanBonus:x.terms.cleanBonus||0};if(c.id===S.manager.club)log(p.name+' ön sözleşmeyle katıldı.')}else if(c?.id===S.manager.club)log('Ön sözleşme tamamlanamadı: oyuncu artık uygun değil.')}
 d.pre=[];d.shortlist=d.shortlist.filter(id=>playerById(id));d.reports=d.reports.filter(r=>playerById(r.player)).slice(-120);autoLineup();
};
function fdRenewEvaluation(p,c,w,y,payroll,reserved,encumbered){
 if(!p||!c||p.club!==c.id)return {ok:false,reason:'Futbolcu bu kulübün kadrosunda değil.'};
 if(![w,p.wage,payroll,reserved,c.revenue].every(Number.isFinite)||w<800||p.wage<0||payroll<0||reserved<0||c.revenue<=0||!Number.isInteger(y)||y<1||y>5)return {ok:false,reason:'Maaş veya sözleşme süresi geçersiz.'};
 const minimum=Math.ceil(Math.max(800,p.wage*(p.morale<55?1.3:1))),delta=(w-p.wage)*12,after=payroll+reserved+delta,limit=c.revenue*.70;
 const reason=c.ban?'Kulüp mali yaptırım altında.':encumbered?'Kiralık veya ön sözleşmeli oyuncu yenilenemez.':w<minimum?'Oyuncunun kabul edeceği en düşük maaş karşılanmıyor.':after>limit?'Yıllık maaş sınırı aşılır.':'';
 return {ok:!reason,reason,minimum,delta,after,limit,total:w*y*12,headroom:limit-after};
}
function fdRenewCurrent(p,c,w,y){
 const d=S.fdDeals||{},encumbered=(d.loans||[]).some(x=>x.player===p.id)||(d.pre||[]).some(x=>x.player===p.id);
 return fdRenewEvaluation(p,c,w,y,salaryTotal(c),fdCommittedWageReserve(c),encumbered);
}
function fdRenewRoleChange(p,role){
 if(!p)return false;
 if(role==='keep')return true;
 if(!Object.hasOwn(fdRolesContract,role))return false;
 if(p.fdTerm?.role===role)return true;
 p.fdTerm={...fdTerm(p),role};delete p.fdRoleTrack;delete p.fdTransferRequest;return true;
}
function fdRenewPreview(id){
 const p=playerById(id),c=me(),out=$('fdRenewPreview');if(!p||!c||!out)return;
 const q=fdRenewCurrent(p,c,Number($('fdRenewWage').value),Number($('fdRenewYears').value));
 out.textContent=Number.isFinite(q.total)?'Yıllık ek maaş: '+money(q.delta)+' · Toplam yeni maaş taahhüdü: '+money(q.total)+' · Kalan yıllık maaş kapasitesi: '+money(q.headroom)+' · Oyuncu alt sınırı: '+money(q.minimum)+'/ay. '+(q.ok?'Mevcut koşullarda uygun.':q.reason):q.reason;
 $('fdRenewSubmit').disabled=!q.ok;
}
function fdRenewDialog(id){
 const p=playerById(id),c=me();if(!p||!c||p.club!==c.id||S.fdShared||S.manager.retired)return;
 showModal('<h2>'+esc(p.name)+' · sözleşme yenileme</h2><p>Mevcut '+money(p.wage)+'/ay · '+fdContractMonths(p)+' ay</p><label>Yeni kadro rolü <select id="fdRenewRole" onchange="fdRenewPreview('+id+')"><option value="keep">Mevcut taahhüdü koru</option>'+Object.entries(fdRolesContract).map(([k,v])=>'<option value="'+k+'">'+esc(v)+'</option>').join('')+'</select></label><p class="muted">Rol değişirse yeni oynama süresi beklentisi başlar. Mevcut prim ve serbest kalma maddeleri korunur.</p><label>Yeni maaş (€)</label><input id="fdRenewWage" type="number" min="800" step="1" oninput="fdRenewPreview('+id+')" value="'+Math.max(800,Math.ceil(p.wage*(p.morale<55?1.3:1.15)/100)*100)+'"><label>Süre (yıl)</label><select id="fdRenewYears" onchange="fdRenewPreview('+id+')">'+[1,2,3,4,5].map(x=>'<option '+(x===3?'selected':'')+'>'+x+'</option>').join('')+'</select><p id="fdRenewPreview" role="status" class="notice"></p><small>Hesap sabit maaş üzerinden yapılır; gelecekteki primler ve gelir değişimleri dahil değildir. Ön sözleşme maaş rezervi dahildir.</small><div class="toolbar"><button id="fdRenewSubmit" class="primary" onclick="fdRenew('+id+')">Teklif et</button><button onclick="closeModal()">Kapat</button></div><p id="fdRenewOut"></p>');
 fdRenewPreview(id);
}
function fdRenew(id){
 const p=playerById(id),c=me(),w=Number($('fdRenewWage').value),y=Number($('fdRenewYears').value);
 if(!p||!c||p.club!==c.id||S.fdShared||S.manager.retired)return;
 const q=fdRenewCurrent(p,c,w,y);if(!q.ok){$('fdRenewOut').textContent=q.reason;fdRenewPreview(id);return}
 const role=$('fdRenewRole')?.value||'keep';if(!fdRenewRoleChange(p,role))return;
 p.wage=w;p.contract=y;p.morale=clamp(p.morale+5,0,100);closeModal();commit('Sözleşme yenilendi.');
}
// One atomic renewal plan, checked against the same acceptance rules as a single renewal.
function fdRenewBatchPlan(team,c,requests,payroll,reserved,encumbered){
 if(!c||!Array.isArray(team)||!Array.isArray(requests)||!requests.length||requests.length>5||new Set(requests.map(r=>r.id)).size!==requests.length||![payroll,reserved,c.revenue].every(Number.isFinite)||payroll<0||reserved<0||c.revenue<=0)return {ok:false,reason:'Bir ile beş farklı oyuncu seçilmeli.'};
 const players=new Map(team.map(p=>[p.id,p])),rows=[],issues=[];
 let delta=0,total=0;
 for(const r of requests){
  const p=players.get(r.id),q=fdRenewEvaluation(p,c,r.wage,r.years,payroll,reserved,encumbered.has(r.id));
  rows.push({id:r.id,name:p?.name||'Oyuncu yok',wage:r.wage,years:r.years,...q});
  if(!q.ok)issues.push((p?.name||'Oyuncu')+': '+q.reason);
  if(Number.isFinite(q.delta))delta+=q.delta;
  if(Number.isFinite(q.total))total+=q.total;
 }
 const after=payroll+reserved+delta,limit=c.revenue*.70;
 if(after>limit)issues.push('Toplam yıllık maaş sınırı aşılıyor.');
 return {ok:!issues.length,reason:issues.join(' · '),rows,delta,total,after,limit,headroom:limit-after};
}
function fdRenewBatchCandidates(team){
 return team.filter(p=>Number.isFinite(p.contract)&&p.contract<=2&&Number.isFinite(p.wage)&&p.wage>=0).slice().sort((a,b)=>a.contract-b.contract||b.ability-a.ability||a.id-b.id);
}
function fdRenewBatchCurrent(form,c){
 const requests=Array.from(form.querySelectorAll('[data-renew-player]')).filter(row=>row.querySelector('input[type=checkbox]')?.checked).map(row=>({id:Number(row.dataset.renewPlayer),wage:Number(row.querySelector('input[type=number]').value),years:Number(row.querySelector('select').value)}));
 const d=S.fdDeals||{},locked=new Set([...(d.loans||[]),...(d.pre||[])].map(q=>q.player));
 return fdRenewBatchPlan(roster(c.id),c,requests,salaryTotal(c),fdCommittedWageReserve(c),locked);
}
function fdRenewBatchPreview(form){
 const c=me(),out=$('fdRenewBatchPreview'),button=$('fdRenewBatchSubmit');if(!c||!out||!button||S.fdShared||fdEliteBlocked())return;
 const q=fdRenewBatchCurrent(form,c);
 out.textContent=Number.isFinite(q.total)?'Seçili '+q.rows.length+' oyuncu · Yıllık ek maaş '+money(q.delta)+' · Yeni sabit maaş taahhüdü '+money(q.total)+' · Kalan yıllık kapasite '+money(q.headroom)+' · '+(q.ok?'Koşullar uygun.':q.reason):q.reason;
 button.disabled=!q.ok;
}
function fdRenewBatchApply(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const q=fdRenewBatchCurrent(form,c);if(!q.ok){fdRenewBatchPreview(form);return}
 if(!confirm(q.rows.length+' sözleşme birlikte yenilensin mi? Yıllık ek maaş: '+money(q.delta)))return;
 for(const r of q.rows){const p=playerById(r.id);p.wage=r.wage;p.contract=r.years;p.morale=clamp(p.morale+5,0,100)}
 commit(q.rows.length+' sözleşme topluca yenilendi.');
}
function fdRenewBatchPanel(c){
 if(!c||S.fdShared||S.manager.retired)return '';
 const rows=fdRenewBatchCandidates(roster(c.id));
 if(!rows.length)return '<section class="card" id="fdRenewBatch"><h3>Toplu sözleşme yenileme</h3><p>İki yıl veya daha kısa sözleşmesi olan oyuncu yok.</p></section>';
 return '<details class="card" id="fdRenewBatch"><summary><b>Toplu sözleşme yenileme</b></summary><p class="muted">En fazla beş oyuncu. Mevcut roller ve primler korunur. Her teklif ve toplam maaş yükü aynı anda geçerli değilse hiçbir sözleşme yenilenmez.</p><form onchange="fdRenewBatchPreview(this)" oninput="fdRenewBatchPreview(this)" onsubmit="event.preventDefault();fdRenewBatchApply(this)"><div class="fd-renew-batch-list">'+rows.map(p=>'<div class="fd-renew-batch-row" data-renew-player="'+p.id+'"><label><input type="checkbox"> '+esc(p.name)+' · '+fdContractMonths(p)+' ay</label><label>Yeni maaş / ay <input type="number" min="800" step="1" value="'+Math.max(800,Math.ceil(p.wage*(p.morale<55?1.3:1.15)/100)*100)+'"></label><label>Yıl <select>'+[1,2,3,4,5].map(y=>'<option '+(y===3?'selected':'')+'>'+y+'</option>').join('')+'</select></label></div>').join('')+'</div><p id="fdRenewBatchPreview" role="status">Yenilenecek oyuncuları seç.</p><button id="fdRenewBatchSubmit" class="primary" type="submit" disabled>Seçilen sözleşmeleri yenile</button></form></details>';
}
// Transfer shortlist is a read-only filtered view of the existing tracked IDs, not a second list.
let fdShortlistView={position:'',maxAge:0,sort:'ability'};
function fdShortlistRows(ids,find,clubId,criteria){
 const rows=[...new Set(ids)].map(find).filter(p=>p&&p.club!==clubId&&(!criteria.position||p.pos===criteria.position)&&(!criteria.maxAge||p.age<=criteria.maxAge));
 const metric=criteria.sort==='age'?'age':criteria.sort==='value'?'value':criteria.sort==='potential'?'potential':'ability',asc=['age','value'].includes(metric);
 return rows.sort((a,b)=>{const x=Number.isFinite(a[metric])?a[metric]:null,y=Number.isFinite(b[metric])?b[metric]:null;return Number(x===null)-Number(y===null)||(x!==null&&y!==null?(asc?x-y:y-x):0)||a.id-b.id});
}
function fdShortlistFilter(form){
 const pos=String(form.elements.namedItem('pos')?.value||''),age=Number(form.elements.namedItem('age')?.value),sort=String(form.elements.namedItem('sort')?.value||'');
 if((pos&&!fdPositions.includes(pos))||!Number.isInteger(age)||age<0||age>40||age>0&&age<16||!['age','value','potential','ability'].includes(sort))return;
 fdShortlistView={position:pos,maxAge:age,sort};render();
}
function fdShortlistPanel(c,d){
 const q=fdShortlistView,rows=fdShortlistRows(d.shortlist,playerById,c.id,q),labels={ability:'Yetenek',potential:'Potansiyel',value:'Düşük değer',age:'Genç yaş'};
 return '<section class="card" id="fdShortlistDesk"><h3>Takip listesi</h3><p class="muted">'+rows.length+' gösterilen / '+d.shortlist.length+' takip kaydı. Güncel değer, kesin bonservis değildir.</p><form class="toolbar" onsubmit="event.preventDefault();fdShortlistFilter(this)"><label>Mevki <select name="pos"><option value="">Tümü</option>'+fdPositions.map(pos=>'<option '+(q.position===pos?'selected':'')+'>'+esc(pos)+'</option>').join('')+'</select></label><label>Azami yaş (0 = tümü) <input name="age" type="number" min="0" max="40" value="'+q.maxAge+'"></label><label>Sırala <select name="sort">'+Object.entries(labels).map(([k,v])=>'<option value="'+k+'" '+(q.sort===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label><button type="submit">Takip listesini filtrele</button></form>'+(rows.length?table(['Oyuncu','Kulüp','Mevki','Yaş','YT / PT','Değer','Maaş','İşlem'],rows.map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(club(p.club)?.name||'Serbest'),esc(p.pos),p.age,p.ability+' / '+p.potential,money(p.value),money(p.wage),'<button onclick="offerDialog('+p.id+')">Görüş</button> <button onclick="fdScoutRequest('+p.id+')">Gözlemle</button> <button onclick="fdShortlist('+p.id+')">Çıkar</button>']}))):'<p>Bu filtrede aktif transfer hedefi yok.</p>')+'</section>';
}

/* Succession scenario: present squad only, explicit exits, no fictitious future signings. */
function fdSuccessionRoster(team,clubId,week,horizon,loans,pre){
 const seasonMonths=Math.max(0,12-Math.floor((week-1)*12/52)),loanOut=new Set((loans||[]).filter(q=>q&&q.buyer===clubId).map(q=>q.player)),preOut=new Set((pre||[]).filter(q=>q&&q.seller===clubId&&q.buyer!==clubId).map(q=>q.player));
 const rows=team.filter(p=>p&&p.club===clubId).map(p=>{
  const months=Number.isFinite(p.contract)&&p.contract>=0?Math.max(0,p.contract*12-Math.floor((week-1)*12/52)):null;
  const reason=seasonMonths<=horizon&&preOut.has(p.id)?'pre':seasonMonths<=horizon&&loanOut.has(p.id)?'loan':months!==null&&months<=horizon?'expiry':null;
  return {p,months,reason,blocked:preOut.has(p.id)||loanOut.has(p.id)};
 });
 const exits=rows.filter(q=>q.reason).sort((a,b)=>Number(b.reason!=='expiry')-Number(a.reason!=='expiry')||(a.months??Infinity)-(b.months??Infinity)||b.p.ability-a.p.ability||a.p.id-b.p.id);
 return {rows,exits,retained:rows.filter(q=>!q.reason).map(q=>q.p),unknown:rows.filter(q=>q.months===null&&!q.reason).length,seasonMonths};
}
function fdSuccessionLine(slots,team,compatible,assignment){
 const pool=team.slice().sort((a,b)=>a.id-b.id);
 const matrix=slots.map(pos=>pool.map(p=>{const fit=compatible(pos,p);return fit>=.5?100000+Math.max(0,Math.min(100,p.ability||0))*fit+fit*20:-100000}).concat(Array(slots.length).fill(0)));
 return assignment(matrix).map((j,i)=>j>=0&&j<pool.length&&matrix[i][j]>0?{id:pool[j].id,pos:slots[i],fit:compatible(slots[i],pool[j]),ability:pool[j].ability}:null);
}
function fdSuccessionNeeds(slots,before,after,team,compatible){
 return [...new Set(slots)].map(pos=>{
  const indices=slots.map((k,i)=>k===pos?i:-1).filter(i=>i>=0),filled=indices.filter(i=>after[i]).length,prior=indices.filter(i=>before[i]).length;
  const depth=team.filter(p=>compatible(pos,p)>=.5).length;
  return {pos,required:indices.length,filled,prior,loss:Math.max(0,prior-filled),gap:indices.length-filled,depth,depthGap:Math.max(0,indices.length*2-depth)};
 }).sort((a,b)=>b.gap-a.gap||b.loss-a.loss||b.depthGap-a.depthGap||a.pos.localeCompare(b.pos));
}
function fdSuccessionScoutOptions(reports,clubId,pos,when,find,statusFor){
 const seen=new Set();
 return (reports||[]).filter(r=>r&&r.club===clubId&&statusFor(r,when)==='ready'&&r.snapshot?.pos===pos&&Array.isArray(r.snapshot.ability)&&r.snapshot.ability.length===2&&r.snapshot.ability.every(v=>Number.isFinite(v)&&v>=0&&v<=100)&&r.snapshot.ability[0]<=r.snapshot.ability[1]).slice().sort((a,b)=>(b.snapshot.when??0)-(a.snapshot.when??0)).filter(r=>{
  const p=find(r.player);if(!p||p.club===clubId||p.club!==r.snapshot.club||p.pos!==r.snapshot.pos||seen.has(r.player))return false;seen.add(r.player);return true;
 }).sort((a,b)=>b.snapshot.ability[0]-a.snapshot.ability[0]||b.snapshot.ability[1]-a.snapshot.ability[1]||a.player-b.player).slice(0,3);
}

let fdSuccessionHorizon=12;
function fdSuccessionSet(v){if(![6,12,24].includes(Number(v)))return;fdSuccessionHorizon=Number(v);render()}
function fdSuccessionWorkspace(c,d){
 if(!c||S.fdShared)return '';
 const team=roster(c.id),slots=formationMap[S.formation]||POS,horizon=fdSuccessionHorizon,plan=fdSuccessionRoster(team,c.id,S.week,horizon,d.loans,d.pre),before=fdSuccessionLine(slots,team,fit,fdAssignment),after=fdSuccessionLine(slots,plan.retained,fit,fdAssignment),needs=fdSuccessionNeeds(slots,before,after,plan.retained,fit),filled=after.filter(Boolean).length,find=id=>team.find(p=>p.id===id),now=S.year*52+S.week;
 const expiring=plan.exits.filter(q=>q.reason==='expiry'),known=plan.exits.filter(q=>q.reason!=='expiry'),value=expiring.reduce((n,q)=>n+(Number.isFinite(q.p.value)?q.p.value:0),0),annual=expiring.reduce((n,q)=>n+(Number.isFinite(q.p.wage)?q.p.wage*12:0),0),reasons={pre:'Ön sözleşmeyle ayrılacak',loan:'Kiralama sona erecek',expiry:'Yenilenmezse sözleşme biter'},name=p=>esc(fdPosNames[p]||p);
 return '<section class="card fd-succession" id="fdSuccession"><div class="fd-kicker">SPORTİF DİREKTÖR · GELECEK PLANLAMASI</div><h3>Kadro devamlılığı ve halef planı</h3><div class="toolbar"><label>Plan ufku <select aria-label="Kadro planlama süresi" onchange="fdSuccessionSet(this.value)">'+[6,12,24].map(v=>'<option value="'+v+'" '+(horizon===v?'selected':'')+'>'+v+' ay</option>').join('')+'</select></label></div><p class="muted">Sözleşmeler yenilenmezse ve bilinen ayrılışlar gerçekleşirse mevcut kadrodan geriye kalabilecek oyuncular. Bu bir senaryo; yeni transferler, kiralıktan dönecekler, gelecekteki sakatlıklar ve emeklilikler hesaplanmaz. Sözleşme ayları sezon modeline göre yaklaşık.</p><div class="cards">'+metric('Yenileme riski',expiring.length)+metric('Bilinen ayrılış',known.length)+metric('Kalan oyuncu',plan.retained.length)+metric('Alternatif gelecekteki XI',filled+'/'+slots.length)+metric('Riskli sözleşme değeri',money(value))+metric('Riskli yıllık sabit maaş',money(annual))+'</div>'+(plan.unknown?'<p class="warn">'+plan.unknown+' oyuncunun sözleşme süresi bilinmiyor; kadroda kalacağı varsayılmıştır.</p>':'')+'<details id="fdSuccessionExits"><summary><b>Ayrılabilecek oyuncular ('+plan.exits.length+')</b></summary>'+(plan.exits.length?table(['Oyuncu','Mevki','Yaş','Kalan ay','Durum','İşlem'],plan.exits.map(q=>({cells:['<button type="button" onclick="playerProfile('+q.p.id+')">'+esc(q.p.name)+'</button>',name(q.p.pos),q.p.age,q.months??'—',reasons[q.reason],q.reason==='expiry'&&!q.blocked?'<button type="button" onclick="fdRenewDialog('+q.p.id+')">Yenilemeyi görüş</button>':'—']}))):'<p>Bu ufukta belirgin ayrılış kaydı yok.</p>')+'</details><details id="fdSuccessionXI"><summary><b>Bugünkü / senaryo ilk 11</b></summary><p class="muted">Mevki ve yetenek tabanlı teorik küresel eşleştirme. Günlük kondisyon, manuel tercihler ve mevcut maç kadrosu değiştirilmez.</p>'+table(['Mevki','Bugünkü teorik XI','Senaryo XI'],slots.map((pos,i)=>({cells:[name(pos),before[i]?esc(find(before[i].id)?.name||'—'):'—',after[i]?esc(find(after[i].id)?.name||'—'):'<span class="warn">Boş</span>']})))+'</details><details id="fdSuccessionTargets"><summary><b>Halef ve transfer ihtiyaçları</b></summary><p class="muted">Yalnızca hazır ve güncel gözlem raporlarındaki doğal mevki ile yetenek aralığı kullanılır. Aynı oyuncu birden çok mevkiye uyabilir; yeni transfer yapılmaz.</p>'+table(['Mevki','Dolu / hedef','Derinlik eksiği','Güncel gözlem adayları'],needs.map(q=>{const candidates=q.gap||q.depthGap?fdSuccessionScoutOptions(d.reports,c.id,q.pos,now,playerById,fdScoutStatus):[];return {cells:[name(q.pos),q.filled+'/'+q.required,q.depthGap,candidates.length?candidates.map(r=>'<button type="button" onclick="playerProfile('+r.player+')">'+esc(playerById(r.player).name)+' · '+r.snapshot.ability.join('–')+'</button>').join(' '):q.gap||q.depthGap?'Güncel rapor yok':'—']}}))+'</details><p class="muted">Değer toplamı tahmini transfer kaybı veya gerçekleşmiş mali zarar değildir; maaş tutarı da kesin tasarruf değildir.</p></section>';
}

function fdContractCalendarRows(team,week,loans,pre){
 const blocked=new Set([...loans,...pre].map(q=>q.player));
 return team.filter(p=>Number.isFinite(p.contract)&&p.contract>=0).map(p=>({p,months:Math.max(0,p.contract*12-Math.floor((week-1)*12/52)),blocked:blocked.has(p.id)})).sort((a,b)=>a.months-b.months||b.p.ability-a.p.ability||a.p.id-b.p.id);
}
// New records carry stable IDs; legacy name-only records are displayed, never guessed.
let fdTransferArchiveView={direction:'all',kind:'all',sort:'recent'};
function fdTransferArchiveRows(history,c,view){
 if(!Array.isArray(history)||!c)return [];
 const rows=history.filter(r=>r&&Number.isFinite(r.fee)&&r.fee>=0).map(r=>({...r,direction:r.toId===c.id?'in':r.fromId===c.id?'out':'other',type:['permanent','free','pre','loan','option','release'].includes(r.kind)?r.kind:'legacy'}));
 return rows.filter(r=>(view.direction==='all'||r.direction===view.direction)&&(view.kind==='all'||r.type===view.kind)).sort((a,b)=>view.sort==='fee'?b.fee-a.fee:0);
}
function fdTransferArchiveSet(form){
 const v=k=>form.elements.namedItem(k)?.value,direction=v('direction'),kind=v('kind'),sort=v('sort');
 if(!['all','in','out'].includes(direction)||!['all','permanent','free','pre','loan','option','release','legacy'].includes(kind)||!['recent','fee'].includes(sort))return;
 fdTransferArchiveView={direction,kind,sort};render();
}
function fdTransferArchivePanel(c){
 if(!c||S.fdShared)return '';
 const labels={all:'Tümü',permanent:'Kalıcı',free:'Bedelsiz',pre:'Ön sözleşme',loan:'Kiralık',option:'Satın alma opsiyonu',release:'Fesih',legacy:'Eski kayıt / tür bilinmiyor'},v=fdTransferArchiveView,rows=fdTransferArchiveRows(S.transferHistory,c,v),own=fdTransferArchiveRows(S.transferHistory,c,{direction:'all',kind:'all',sort:'recent'}).filter(r=>r.direction!=='other'),sum=d=>own.filter(r=>r.direction===d&&r.type!=='release').reduce((n,r)=>n+r.fee,0);
 const opts=(entries,value)=>Object.entries(entries).map(([k,t])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+esc(t)+'</option>').join('');
 return '<details class="card" id="fdTransferArchive"><summary><b>Transfer geçmişi ve rekorlar</b></summary><p class="muted">Son 300 kayıt. Tutarlar kaydedilmiş peşin bonservis veya kiralama bedelleridir; taksitler, maaşlar ve fesih tazminatları dahil değildir. Eski kayıtlarda kulüp kimliği ve transfer türü bilinmeyebilir.</p><div class="cards">'+metric('Kayıtlı alış / kiralama',money(sum('in')))+metric('Kayıtlı satış / kiralama',money(sum('out')))+metric('En yüksek kayıtlı bonservis',money(Math.max(0,...own.filter(r=>['permanent','option'].includes(r.type)).map(r=>r.fee))))+'</div><form class="toolbar" onsubmit="event.preventDefault();fdTransferArchiveSet(this)"><label>Yön <select name="direction">'+opts({all:'Tüm dünya',in:'Kulübüme gelen',out:'Kulübümden giden'},v.direction)+'</select></label><label>Tür <select name="kind">'+opts(labels,v.kind)+'</select></label><label>Sırala <select name="sort">'+opts({recent:'En yeni',fee:'En yüksek bedel'},v.sort)+'</select></label><button type="submit">Geçmişi filtrele</button></form>'+(rows.length?table(['Sezon / hafta','Oyuncu','Eski kulüp','Yeni kulüp','Tür','Bedel'],rows.map(r=>({cells:[esc(r.year)+(Number.isInteger(r.week)?' / H'+r.week:''),esc(r.name),esc(r.from),esc(r.to),labels[r.type],money(r.fee)]}))):'<p>Bu filtrede kayıt yok.</p>')+'</details>';
}
function fdReleaseEvaluation(p,c,team,d,week){
 if(!p||!c||p.club!==c.id||!Number.isFinite(p.wage)||p.wage<0||!Number.isFinite(p.contract)||p.contract<=0||!Number.isInteger(week)||week<1||week>52)return {ok:false,reason:'Geçersiz sözleşme.'};
 const months=Math.max(0,p.contract*12-Math.floor((week-1)*12/52)),cost=Math.ceil(p.wage*months),remaining=team.filter(q=>q.id!==p.id);
 const reason=![...team].some(q=>q.id===p.id)?'Futbolcu kadroda değil.':p.fdSaleProtection===c.id?'Önce satış korumasını kaldır.':[...(d.loans||[]),...(d.pre||[])].some(q=>q.player===p.id)?'Kiralık veya ön sözleşmeli futbolcu.':remaining.length<16||!remaining.some(q=>q.pos==='GK')?'Asgari kadro veya kaleci şartı ihlal ediliyor.':!Number.isFinite(cost)||!Number.isFinite(c.cash)||!Number.isFinite(c.revenue)||c.cash-cost<c.revenue*.08?'Nakit rezervi yetersiz.':'';
 return {ok:!reason,reason,months,cost};
}
function fdReleaseDialog(id){
 const p=playerById(id),c=me();if(!p||!c||p.club!==c.id||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const q=fdReleaseEvaluation(p,c,roster(c.id),S.fdDeals||{},S.week);
 if(!Number.isFinite(q.cost)){message=q.reason;render();return}
 showModal('<h2>'+esc(p.name)+' · Sözleşme feshi</h2><p>Bu oyun kuralında kalan sabit maaşın tamamı tazminat olarak ödenir. Primler dahil değildir.</p><p>'+q.months+' ay · '+money(q.cost)+' tazminat</p><p>'+esc(q.reason||'Mali ve kadro koşulları uygun.')+'</p>'+(q.ok?'<button id="fdReleaseConfirm" onclick="fdReleaseApply('+id+','+q.cost+')">Feshi onayla</button> ':'')+'<button onclick="closeModal()">Vazgeç</button>');
}
function fdReleaseApply(id,quoted){
 const p=playerById(id),c=me();if(!p||!c||p.club!==c.id||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const q=fdReleaseEvaluation(p,c,roster(c.id),S.fdDeals||{},S.week);if(!q.ok||q.cost!==quoted){fdReleaseDialog(id);return}
 if(!confirm(p.name+' serbest bırakılacak. Tazminat: '+money(q.cost)+'. Onaylıyor musun?'))return;
 record(c,'Sözleşme fesih tazminatı',-q.cost);c.budget=Math.max(0,c.budget-q.cost);
 fdRosterMove(p,0);p.contract=0;p.locked=false;delete p.fdTerm;delete p.fdRoleTrack;delete p.fdTransferRequest;delete p.fdSaleProtection;
 const x=fdSportClub(S,c.id);if(x){x.listed=(x.listed||[]).filter(i=>i!==id);x.offers=(x.offers||[]).filter(o=>o.player!==id)}
 S.transferHistory.unshift({year:year(),name:p.name,from:c.name,to:'Serbest',fee:0,player:p.id,fromId:c.id,toId:0,season:S.year,week:S.week,kind:'release',compensation:q.cost});S.transferHistory=S.transferHistory.slice(0,300);
 if(typeof fdMegaPrune==='function')fdMegaPrune();log(p.name+' sözleşme feshi ile ayrıldı.');closeModal();autoLineup();commit('Sözleşme feshedildi.');
}
function fdTransferWindowInfo(week){
 if(!Number.isInteger(week)||week<1||week>52)return null;
 const windows=[[1,8],[24,28],[49,52]],active=windows.find(([a,b])=>week>=a&&week<=b);
 if(active)return {open:true,remaining:active[1]-week,next:active[1]===52?8:active[1],label:active[1]===52?'Yeni sezon yaz dönemi':'H'+active[1]};
 const next=windows.find(([a])=>a>week);return {open:false,remaining:next[0]-week,next:next[0],label:'H'+next[0]};
}
function fdTransferWindowPanel(){
 const q=fdTransferWindowInfo(S.week);if(!q||S.fdShared)return '';
 return '<section class="card" id="fdTransferWindow"><h3>Transfer dönemi · '+(q.open?'Açık':'Kapalı')+'</h3><p>'+(!q.open?'Sonraki açılış '+q.label+' · '+q.remaining+' hafta':q.remaining===0&&S.week!==52?'Bu hafta son işlem haftası.':S.week>=49?'Yaz dönemi sezon sonundan yeni sezonun 8. haftasına kadar devam eder.':'Kapanış '+q.label+' · '+q.remaining+' hafta')+'</p><small>Oyunun haftalık transfer takvimi; gerçek federasyon tarihleri değildir.</small></section>';
}
function fdContractCalendar(c,d){
 const rows=fdContractCalendarRows(roster(c.id),S.week,d.loans,d.pre),buckets=[['0–6 ay',r=>r.months<=6],['7–12 ay',r=>r.months>6&&r.months<=12],['13–24 ay',r=>r.months>12&&r.months<=24],['24 ay üzeri',r=>r.months>24]];
 return '<section class="card" id="fdContractCalendar"><h3>Sözleşme takvimi</h3><p class="muted">Kalan ay, oyunun sezon bazlı sözleşme modelinden hesaplanır. Kiralık ve ön sözleşmeli oyuncular yenilenemez.</p><div class="cards">'+buckets.map(([name,pred])=>metric(name,rows.filter(pred).length)).join('')+'</div>'+(rows.length?table(['Oyuncu','Kalan ay','Aylık maaş','Değer','İşlem'],rows.map(({p,months,blocked})=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',months,money(p.wage),money(p.value),blocked?'Bağlayıcı anlaşma var':'<button onclick="fdRenewDialog('+p.id+')">Yenile</button> '+(!S.fdShared?'<button onclick="fdReleaseDialog('+p.id+')">Fesih</button>':'')]}))):'<p>Aktif sözleşme yok.</p>')+'</section>';
}
function fdDealsPage(){const c=me();if(!c)return '<h2>Transfer masası</h2><p>Bir kulübe katıl.</p>';let d=fdContracts();const row=id=>{let p=playerById(id);return p?'<button onclick="playerProfile('+id+')">'+esc(p.name)+'</button> · '+p.pos+' · '+money(p.value):'Oyuncu artık aktif değil'};return '<div class="fd-transfer-command"><h2>Transfer merkezi</h2><div class="fd-transfer-kpis">'+metric('Takip edilen',d.shortlist.length)+metric('Toplam gözlem raporu',d.reports.filter(r=>r.club===c.id).length)+metric('Kiralık işlemleri',d.loans.filter(r=>r.buyer===c.id||r.parent===c.id).length)+'</div></div><div class="cards">'+metric('Bütçe',money(c.budget))+metric('Ön sözleşme maaş yükü / yıl',money(fdReserve(c)))+metric('Kalan taksitler',money(d.installments.filter(x=>x.buyer===c.id).reduce((n,x)=>n+x.remaining,0)))+'</div>'+fdTransferWindowPanel()+fdScoutDiscoveryPanel(c,d)+fdShortlistPanel(c,d)+'<div class="card"><h3>Gözlem raporları</h3>'+(d.reports.filter(r=>r.club===c.id).map(r=>'<div class="feed">'+row(r.player)+'<p>'+esc(fdScoutText(r,playerById(r.player),c))+'</p>'+(['stale','legacy'].includes(fdScoutStatus(r,S.year*52+S.week))?'<button onclick="fdScoutRequest('+r.player+')">Raporu yenile</button>':'')+'</div>').join('')||'Henüz rapor yok.')+'</div><div class="card"><h3>Ön sözleşmeler ve kiralıklar</h3>'+d.pre.filter(x=>x.buyer===c.id||x.seller===c.id).map(x=>'<p>'+row(x.player)+' → '+esc(club(x.buyer)?.name)+' (sezon sonu)</p>').join('')+d.loans.filter(x=>x.parent===c.id||x.buyer===c.id).map(x=>'<p>'+row(x.player)+' · '+esc(club(x.parent)?.name)+' → '+esc(club(x.buyer)?.name)+' (sezon sonu dönüş)</p>').join('')+'</div>'+ '<details class="card fd-optional-detail"><summary>Sözleşme ve uzun vadeli kadro planlama</summary>'+fdRenewBatchPanel(c)+fdSuccessionWorkspace(c,d)+fdContractCalendar(c,d)+'</details><details class="card fd-optional-detail"><summary>Transfer geçmişi</summary>'+fdTransferArchivePanel(c)+'</details>'};
const fdDealProfile=playerProfile;
playerProfile=function(id){fdDealProfile(id);let p=playerById(id);if(!p)return;let t=fdTerm(p);$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Sözleşme ayrıntıları</h3><p>Yaklaşık '+fdContractMonths(p)+' ay · '+esc(fdRolesContract[t.role]||'Rotasyon')+' · Gol primi '+money(t.bonus||0)+' · Maç primi '+money(t.appearanceBonus||0)+' · Asist primi '+money(t.assistBonus||0)+' · Gol yememe primi '+money(t.cleanBonus||0)+' · Serbest kalma '+(t.release?money(t.release):'Yok')+'</p>'+(p.club===S.manager.club?'<button onclick="fdRenewDialog('+id+')">Sözleşme yenile</button>':'<button onclick="offerDialog('+id+')">Transfer görüşmesi</button> <button onclick="fdScoutRequest('+id+')">Gözlem raporu</button>')+'</div>'+fdRolePanel(p))};
const fdDealPlay=play;
play=function(a,b){let before=new Map(roster(a.id).concat(roster(b.id)).filter(p=>{const t=fdTerm(p);return t.bonus>0||t.appearanceBonus>0||t.assistBonus>0||t.cleanBonus>0}).map(p=>[p.id,{goals:p.goals,assists:p.fdAssists||0,minutes:p.fdMinutes||0}]));fdDealPlay(a,b);const last=S.last[0];if(!last||last.a!==a.id||last.b!==b.id)return;for(const [id,old] of before){const p=playerById(id),c=p&&club(p.club);if(!c)continue;const cost=fdV19BonusAmount(fdTerm(p),{pos:p.pos,minutes:(p.fdMinutes||0)-old.minutes,goals:p.goals-old.goals,assists:(p.fdAssists||0)-old.assists,against:c.id===a.id?last.g2:last.g1});if(cost>0){record(c,'Performans primleri',-cost);fdEconomyEnsureCash(c)}}};

const fdMegaDealsBefore=fdDealsPage;
fdDealsPage=function(){return fdMegaDealsBefore()+(typeof fdMegaClausePanel==='function'?fdMegaClausePanel(me()):'')};

const fdSportDealsBefore=fdDealsPage;
fdDealsPage=function(){return fdSportDealsBefore()+(typeof fdSportScoutPanel==='function'?fdSportScoutPanel(me())+fdSportInboxPanel(me()):'')};

const fdV19DealsBefore=fdDealsPage;
fdDealsPage=function(){return fdV19DealsBefore()+(typeof fdV19LoansPanel==='function'?fdV19LoansPanel(me()):'')};
