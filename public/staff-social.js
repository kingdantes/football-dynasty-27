'use strict';
// V07 club personnel and supporter simulation. No paid external AI, no actual social-media posts.
const fdRoles={assistant:'Asistan menajer',doctor:'Kulüp doktoru',sporting:'Sportif direktör',scout:'Baş gözlemci',coach:'Antrenör'};
function fdStaff(c){
 if(!c)return [];
 if(!Array.isArray(c.fdStaff))c.fdStaff=Object.keys(fdRoles).map((role,i)=>fdMakeStaff(c,role,i));
 return c.fdStaff;
}
function fdMakeStaff(c,role,i=0){
 let rating=clamp(Math.round(c.rep*.85)+rnd(-12,12),25,96);
 return {role,name:nameFor(c.country),rating,wage:Math.max(500,Math.round(c.revenue*(.0004+rating*.000012)/12/100)*100),age:rnd(32,61),years:rnd(2,4),source:'simulated',id:role+'-'+S.year+'-'+S.week+'-'+i+'-'+rnd(1,999999)};
}
function fdCoach(c){
 if(!c.fdCoach)c.fdCoach={name:c.initialCoach||'Teknik direktör (simülasyon)',source:c.initialCoach?'source-start':'simulated',rating:clamp(Math.round(c.rep*.9+5),25,98),wins:0,draws:0,losses:0,titles:0,started:S.year};
 if(!c.fdCoach.tactic)c.fdCoach.tactic=['balanced','attack','defense'][c.id%3];
 return c.fdCoach;
}
function fdManagerStars(c){
 return c.id===S.manager.club?fdStars(S.manager.reputation):fdStars(fdCoach(c).rating);
}
function fdClubProfile(id){
 let c=club(id);if(!c)return;let m=fdCoach(c),fans=fdFans(c);let record=c.id===S.manager.club?(S.manager.fdMatchRecord||{wins:0,draws:0,losses:0}):m;
 showModal('<h2>'+esc(c.name)+'</h2><p>'+crest(c)+'</p><p>'+esc(c.country)+' · '+esc(leagueName(c.country,c.tier))+' · '+esc(c.stadium||'Stadyum bilinmiyor')+'</p><div class="cards">'+metric('İtibar',c.rep+'/100')+metric('Kadro seviyesi',c.quality+'/100')+metric('Taraftar',fans.support+'%')+metric('Yönetim',fans.board+'%')+'</div><h3>Teknik direktör</h3><p>'+esc(c.id===S.manager.club?S.manager.name:m.name)+' · '+fdManagerStars(c)+'</p><p>'+(c.id===S.manager.club?'Menajer itibarı üzerinden hesaplanır.':(m.source==='source-start'?'Kaynakta bulunan başlangıç menajeri; puanlar ve sonuçlar oyun simülasyonu.':'Oyun içinde oluşan teknik direktör.'))+'</p><p>Simülasyon maçları: '+record.wins+' galibiyet · '+record.draws+' beraberlik · '+record.losses+' yenilgi · '+(c.id===S.manager.club?(S.manager.fdTitles||0):m.titles)+' lig şampiyonluğu</p>'+facilityPanel(c)+'<p>Oyun anlayışı: '+esc(({balanced:'Dengeli',attack:'Hücum',defense:'Savunma'})[c.id===S.manager.club?S.tactic:m.tactic]||'Dengeli')+'</p><h3>Kadro</h3>'+table(['Oyuncu','Mevki','Yetenek','Potansiyel'],roster(c.id).sort((a,b)=>b.ability-a.ability).map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',p.pos,fdStars(p.ability),fdStars(p.potential)]})))+'<button onclick="closeModal()">Kapat</button>');
}
function fdFans(c){return c.fdFans||(c.fdFans={support:65,board:65,posts:[],results:[]})}
function fdPost(c,text,mood='neutral',handle='Tribün Günlüğü'){let f=fdFans(c);f.posts.unshift({text,mood,handle,year:S.year,week:S.week});f.posts=f.posts.slice(0,12)}
function fdReaction(c,delta,text){let f=fdFans(c);f.support=clamp(f.support+delta,0,100);fdPost(c,text,delta>0?'positive':delta<0?'negative':'neutral')}
function fdUpdateSupport(c,opponent,g,h){
 let f=fdFans(c),expected=clamp((c.rep-opponent.rep)/18,-2,2),result=g>h?1:g<h?-1:0;
 let delta=clamp(Math.round(result*5-expected*1.8+(g-h)*.55),-10,10);
 f.board=clamp(f.board+Math.round(delta*.45)-(c.ban?1:0),0,100);
 f.results.unshift({g,h,opponent:opponent.name});f.results=f.results.slice(0,6);
 let m=c.id===S.manager.club?(S.manager.fdMatchRecord||(S.manager.fdMatchRecord={wins:0,draws:0,losses:0})):fdCoach(c);if(result>0)m.wins++;else if(result<0)m.losses++;else m.draws++;
 let reaction=delta>=3?'Takım bugün karakter gösterdi!':delta<=-3?'Bu sonuç beklentimizin altında. Takımın toparlanması gerekiyor.':'Puan tablosunu ve gelecek maçı görmek lazım.';
 fdReaction(c,delta,c.name+' '+g+'–'+h+' '+opponent.name+'. '+reaction);
}
const fdPreviousPlay=play;
play=function(a,b){
 // Preserve before/after deltas for the actual simulated match.
 const participants=roster(a.id).concat(roster(b.id)),before=new Map(participants.map(p=>[p.id,[p.apps,p.starts,p.goals,p.injury]]));
 fdPreviousPlay(a,b);
 const result=S.last[0];if(!result||result.a!==a.id||result.b!==b.id)return;
 for(const [c,g,h] of [[a,result.g1,result.g2],[b,result.g2,result.g1]]){
   fdUpdateSupport(c,c.id===a.id?b:a,g,h);if(c.id===S.manager.club){S.fdManagerResults=S.fdManagerResults||[];S.fdManagerResults.unshift({...result,year:S.year});S.fdManagerResults=S.fdManagerResults.slice(0,20)}
   let appeared=[];
   for(let p of roster(c.id)){let old=before.get(p.id);if(!old)continue;
     if(p.apps>old[0]){
       if(!fdExactResult){let minutes=p.starts>old[1]?90:25;
       p.fdMinutes=(p.fdMinutes||0)+minutes; // approximate because old engine uses abstract substitutions
       appeared.push(p);
       if(c.id===S.manager.club&&fdInstructions().press==='high')p.fitness=clamp(p.fitness-3,0,100);
       if(c.id===S.manager.club&&fdInstructions().tempo==='high')p.fitness=clamp(p.fitness-2,0,100);}
     }
     if(p.injury&&!old[3]){
       let type=p.injury>=4?'Kas / bağ sakatlığı':p.injury>=2?'Kas zorlanması':'Hafif darbe';
       const medical=c.fdStaff?.find(x=>x.role==='doctor');if(medical&&medical.rating>=75&&p.injury>=2&&Math.random()<.30)p.injury--;p.fdInjury={type,year:S.year,week:S.week,original:p.injury};
       if(c.id===S.manager.club)log(p.name+': '+type+', tahmini '+p.injury+' hafta.');
     }
   }
   if(!fdExactResult)for(let p of appeared){let old=before.get(p.id);for(let i=0;i<p.goals-old[2];i++){
      let options=appeared.filter(x=>x.id!==p.id&&x.pos!=='GK');if(options.length&&Math.random()<.77){let x=pick(options);x.fdAssists=(x.fdAssists||0)+1}
   }}
 }
};
const fdPreviousEnd=endSeason;
endSeason=function(){
 let managers=S.clubs.map(c=>[c,rankings(c.tier,c.country)[0]===c&&c.stats.p>0]);
 let prior=new Map(S.players.map(p=>[p.id,{minutes:p.fdMinutes||0,assists:p.fdAssists||0}]));
 fdPreviousEnd();
 for(let p of S.players){let v=prior.get(p.id);if(v){p.fdCareerMinutes=(p.fdCareerMinutes||0)+v.minutes;p.fdCareerAssists=(p.fdCareerAssists||0)+v.assists;p.fdMinutes=0;p.fdAssists=0}}
 for(let [c,won] of managers){let m=fdCoach(c),f=fdFans(c);if(Array.isArray(c.fdStaff)){for(let staff of c.fdStaff)staff.years--;c.fdStaff=c.fdStaff.filter(staff=>staff.years>0)}if(won){if(c.id===S.manager.club)S.manager.fdTitles=(S.manager.fdTitles||0)+1;else {m.titles++;m.rating=clamp(m.rating+3,20,99)}fdReaction(c,12,'Sezonun şampiyonluk sevinci!');}
   if(c.id!==S.manager.club&&f.board<25){c.fdFormerCoach=m;c.fdCoach={name:nameFor(c.country),source:'simulated',rating:clamp(c.rep+rnd(-8,8),25,97),wins:0,draws:0,losses:0,titles:0,started:S.year};f.board=50;fdPost(c,'Yönetim teknik direktör değişikliğini duyurdu.');}
 }
};
const fdPreviousMove=move;
move=function(p,b,fee,wage,years){
 let a=club(p.club),valuable=a&&p.ability>=a.quality;
 fdPreviousMove(p,b,fee,wage,years);
 if(a)fdReaction(a,valuable?-3:0,p.name+' takımdan ayrıldı. '+(valuable?'Önemli bir kayıp, yerine kim gelecek?':'Yeni transferleri bekliyoruz.'));
 fdReaction(b,p.ability>=b.quality?4:1,p.name+' transferi tamamlandı. Yeni oyuncuya başarılar!');
};
const fdStaffOldFinances=clubFinances;
clubFinances=function(){
 fdStaffOldFinances();
 for(let c of S.clubs){if(!Array.isArray(c.fdStaff))continue;let wage=c.fdStaff.reduce((n,p)=>n+p.wage,0)*12/52;
  if(wage){record(c,'Teknik ekip maaşları',-wage);if(c.cash<0){let borrowed=-c.cash;c.debt+=borrowed;record(c,'Acil borçlanma',borrowed)}c.budget=Math.max(0,Math.min(c.budget,c.cash*.85));}
 }
};
// Renewal uses existing employee IDs and annual salary accounting; no fictional candidate is substituted.
function fdStaffRenewEvaluation(c,crew,id,wage,years){
 const p=Array.isArray(crew)?crew.find(q=>q.id===id):null;
 if(!c||!p||!Number.isFinite(p.wage)||p.wage<0||!Number.isSafeInteger(wage)||wage<Math.max(500,p.wage)||wage>Math.max(500,p.wage*3)||!Number.isInteger(years)||years<1||years>5||years<=p.years||![c.cash,c.revenue].every(Number.isFinite)||c.revenue<=0)return {ok:false,reason:'Mevcut maaştan düşük olmayan bir ücret ve daha uzun, en fazla 5 yıllık sözleşme seç.'};
 const annual=(crew.reduce((n,q)=>n+q.wage,0)-p.wage+wage)*12,delta=(wage-p.wage)*12,total=wage*12*years,minimumCash=c.revenue*.04+wage*3,limit=c.revenue*.025;
 const reason=c.ban>0?'Mali yaptırım var.':!Number.isFinite(annual)||annual>limit?'Teknik ekip yıllık maaş sınırı aşılıyor.':c.cash<minimumCash?'Nakit rezervi yetersiz.':'';
 return {ok:!reason,reason,annual,delta,total,minimumCash,limit};
}
function fdStaffRenewDialog(role){
 const c=me(),p=c?.fdStaff?.find(q=>q.role===role);if(!c||!p||S.fdShared||S.manager.retired||fdEliteBlocked()||p.years>=5)return;
 showModal('<h2>'+esc(p.name)+' · Personel sözleşmesi</h2><p>'+esc(fdRoles[role])+' · Mevcut '+p.years+' yıl, '+money(p.wage)+'/ay</p><p class="muted">Yıllık toplam personel maaşı gelirin %2,5 sınırını aşamaz; üç aylık yeni ücret ve %4 nakit rezervi korunur. Oyuncu maaş sınırı ayrı kalır.</p><form id="fdStaffRenewForm" oninput="fdStaffRenewPreview(this)" onsubmit="event.preventDefault();fdStaffRenewApply(this)"><input name="role" type="hidden" value="'+esc(role)+'"><input name="id" type="hidden" value="'+esc(p.id)+'"><label>Aylık maaş <input name="wage" type="number" min="'+Math.max(500,p.wage)+'" max="'+Math.max(500,p.wage*3)+'" step="1" value="'+Math.max(500,p.wage)+'" required></label><label>Yeni sözleşme (yıl) <select name="years">'+[1,2,3,4,5].filter(n=>n>p.years).map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label><p id="fdStaffRenewPreview" role="status"></p><button type="submit" id="fdStaffRenewSubmit">Sözleşmeyi yenile</button></form><button onclick="closeModal()">Vazgeç</button>');
 fdStaffRenewPreview($('fdStaffRenewForm'));
}
function fdStaffRenewCurrent(form,c){
 const v=k=>form.elements.namedItem(k)?.value,p=c.fdStaff?.find(q=>q.role===v('role')&&q.id===v('id')),wage=Number(v('wage')),years=Number(v('years'));
 return {p,wage,years,q:fdStaffRenewEvaluation(c,c.fdStaff,p?.id,wage,years)};
}
function fdStaffRenewPreview(form){
 const c=me(),out=$('fdStaffRenewPreview'),button=$('fdStaffRenewSubmit');if(!form||!c||!out||!button||S.fdShared)return;
 const {q}=fdStaffRenewCurrent(form,c);out.textContent=Number.isFinite(q.total)?'Yıllık ekip maaşı: '+money(q.annual)+' · Yıllık ek maaş: '+money(q.delta)+' · Sabit sözleşme tutarı: '+money(q.total)+' · '+(q.ok?'Koşullar uygun.':q.reason):q.reason;button.disabled=!q.ok;
}
function fdStaffRenewApply(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;const {p,wage,years,q}=fdStaffRenewCurrent(form,c);
 if(!p||!q.ok){fdStaffRenewPreview(form);return}
 if(!confirm(p.name+' ile '+years+' yıllık sözleşme yenilensin mi?'))return;
 p.wage=wage;p.years=years;closeModal();commit('Personel sözleşmesi yenilendi.');
}
function fdStaffContractPanel(c,crew){
 if(S.fdShared)return '';const annual=crew.reduce((n,p)=>n+p.wage*12,0),rows=crew.slice().sort((a,b)=>a.years-b.years||b.rating-a.rating);
 return '<section class="card" id="fdStaffContractDesk"><h3>Teknik ekip sözleşme merkezi</h3><div class="cards">'+metric('Dolu pozisyon',crew.length+'/'+Object.keys(fdRoles).length)+metric('Son sözleşme yılı',crew.filter(p=>p.years<=1).length)+metric('Yıllık ekip maaşı',money(annual))+'</div>'+table(['Personel','Rol','Puan','Kalan yıl','Aylık maaş','İşlem'],rows.map(p=>({cells:[esc(p.name),esc(fdRoles[p.role]||p.role),p.rating,p.years,money(p.wage),p.years<5?'<button onclick="fdStaffRenewDialog(\''+p.role+'\')">Sözleşme görüşmesi</button>':'—']})))+'</section>';
}
function fdStaffPage(){
 let c=me();if(!c)return '<h2>Teknik ekip</h2><p>Önce bir kulübe katıl.</p>';
 const crew=fdStaff(c),impact={assistant:'Maç gücüne küçük katkı verir ve ilk 11 / rakip raporlarında danışmanlık sağlar.',doctor:'Bazı yeni sakatlıklarda tahmini dönüş süresini kısaltabilir; garanti değildir.',sporting:'Transfer pazarlığında bonservis eşiğini etkiler. 50 puan nötrdür; 100 puanda bonservis eşiği en fazla %3 düşer, 25 puanda %1,5 yükselir.',scout:'Gözlem raporlarının bekleme süresini ve yetenek/potansiyel aralığını etkiler.',coach:'Haftalık antrenman gelişimini, mevki eğitimini ve maç planını etkiler.'};
 return '<h2>Teknik ekip ve danışmanlar</h2>' +fdDelegationPanel(c)+fdSquadMoodPanel(c)+fdMentorPanel(c)+fdStaffContractPanel(c,crew)+'<p class="muted">Personel isimleri ve değerlendirmeleri simülasyondur. Danışmanlar oyun verilerini okuyan kural tabanlı bir sohbet sistemi kullanır; harici yapay zeka hizmeti veya ücret yoktur.</p><div class="cards">'+Object.entries(fdRoles).map(([role,title])=>{let p=crew.find(x=>x.role===role);return '<div class="card fd-staff-role-card"><h3>'+title+'</h3>'+(p?'<p>'+esc(p.name)+' · '+p.age+' yaş</p><p>'+fdStars(p.rating)+' · '+money(p.wage)+'/ay</p><p>Sözleşme: '+p.years+' yıl</p>':'<p>Boş pozisyon</p>')+'<p class="muted fd-staff-role-impact">'+(p?impact[role]:'Pozisyon boş; ilgili rol etkisi devre dışı.')+'</p>'+(p?'<button onclick="fdChatOpen(\''+role+'\')">Konuş</button> <button onclick="fdRecruit(\''+role+'\')">Adaylar</button> <button onclick="fdDismiss(\''+role+'\')">Gönder</button>':'<button onclick="fdRecruit(\''+role+'\')">Personel ara</button>')+'</div>'}).join('')+'</div>';
}
let fdCandidates=[];
function fdRecruit(role){let c=me();if(!c||!fdRoles[role])return;fdCandidates=Array.from({length:3},(_,i)=>fdMakeStaff(c,role,i));
 showModal('<h2>'+fdRoles[role]+' adayları</h2><p class="muted">Simülasyon personeli · 2–4 yıllık sözleşmeler</p>'+fdCandidates.map((p,i)=>'<div class="feed">'+esc(p.name)+' · '+fdStars(p.rating)+' · '+money(p.wage)+'/ay · '+p.years+' yıl <button onclick="fdHire('+i+')">İşe al</button></div>').join('')+'<button onclick="closeModal()">Kapat</button>');
}
function fdHire(i){let c=me(),p=fdCandidates[i];if(!c||!p)return;const current=fdStaff(c).find(x=>x.role===p.role);let cost=current?current.wage*3:0;
 if(c.ban||c.cash-cost-p.wage*3<c.revenue*.04){message='Yönetim personel alımını reddetti: finansal koşullar uygun değil.';closeModal();render();return}
 if(cost)record(c,'Personel tazminatı',-cost);c.fdStaff=c.fdStaff.filter(x=>x.role!==p.role);c.fdStaff.push(p);fdCandidates=[];closeModal();commit(fdRoles[p.role]+' göreve başladı.');
}
function fdDismiss(role){const c=me(),p=fdStaff(c).find(x=>x.role===role);if(!p)return;showModal('<h2>Personel sözleşmesi</h2><p>'+esc(p.name)+' ile yolları ayırmanın simülasyon tazminatı '+money(p.wage*3)+'.</p><button onclick="fdConfirmDismiss(\''+role+'\')">Onayla</button> <button onclick="closeModal()">Vazgeç</button>')}
function fdConfirmDismiss(role){let c=me(),p=fdStaff(c).find(x=>x.role===role);if(!p||c.cash<p.wage*3){message='Tazminat için yeterli nakit yok.';closeModal();render();return}record(c,'Personel tazminatı',-p.wage*3);c.fdStaff=c.fdStaff.filter(x=>x.role!==role);closeModal();commit('Personel sözleşmesi sonlandırıldı.')}
let fdChatRole='assistant',fdChatMessages=[],fdChatClub=0;
function fdNormQuestion(q){return q.toLocaleLowerCase('tr').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')}
const fdContains=(q,...words)=>words.some(w=>q.includes(w));
function fdAnswer(role,question,c){
 const q=fdNormQuestion(question),team=roster(c.id),best=choose(c,'best',S.formation,false).filter(Boolean).map(playerById);
 let named=team.filter(p=>fdNormQuestion(p.name).length>3&&q.includes(fdNormQuestion(p.name))).sort((a,b)=>b.name.length-a.name.length)[0];
 if(!named){let token=q.split(/[^a-z0-9]+/).filter(x=>x.length>=4);let matches=team.filter(p=>token.some(t=>fdNormQuestion(p.name).split(/\s+/).includes(t)));if(matches.length===1)named=matches[0]}
 const p=named;
 if(role==='doctor'){
  if(p)return p.name+': '+fdInjuryName(p)+(p.injury?', tahmini dönüş '+p.injury+' hafta.':'. Kondisyon %'+p.fitness+', risk '+fdInjuryRisk(p,c)+'.')+' Bu değerlendirme yalnızca oyun içi sağlık durumudur.';
  if(fdContains(q,'sakat','saglik','risk','kondisyon','yorgun','hazir','rapor','durum','kim')){let hurt=team.filter(x=>x.injury),risk=team.filter(x=>!x.injury&&fdInjuryRisk(x,c)==='Yüksek');return (hurt.length?'Sakatlar: '+hurt.map(x=>x.name+' ('+x.injury+' hafta)').join(', '):'Sakat oyuncu yok.')+' '+(risk.length?'Yüksek risk: '+risk.map(x=>x.name).join(', ')+'.':'Yüksek riskli oyuncu yok.')+' Sağlık tesisi '+(c.facilities?.medical||10)+'/20.'}
  return 'Bana oyuncunun adını, sakatlık listesini, kondisyonu veya sakatlık riskini sorabilirsin.';
 }
 if(role==='assistant'||role==='coach'){
  if(p)return p.name+' için en uygun mevki '+fdPosNames[p.pos]+'. Yetenek '+p.ability+'/100, potansiyel '+p.potential+'/100, form '+p.form.toFixed(1)+', kondisyon %'+p.fitness+'. '+(best.some(x=>x.id===p.id)?'Önerdiğim ilk 11’de.':'Şu an önerilen ilk 11 dışında.')+(p.injury?' Sakatlığı nedeniyle oynamamalı.':'');
  if(fdContains(q,'ilk 11','kadro','taktik','dizilis','kim','oynat','mac','rakip','en iyi','formasyon')){let n=nextRound(c),weak=best.slice().sort((a,b)=>a.ability-b.ability)[0];return S.formation+' için önerim: '+best.map(x=>x.name).join(', ')+'. '+(weak?'Göreceli en zayıf halka '+weak.name+'. ':'')+(n?'Sıradaki rakip '+club(n[0]===c.id?n[1]:n[0]).name+'.':'Lig fikstüründe sıradaki maç bulunmuyor.')}
  if(fdContains(q,'genc','potansiyel','gelisim','antrenman')){let youth=team.filter(x=>x.age<=23).sort((a,b)=>b.potential-a.potential).slice(0,4);return youth.length?'Gelişim önceliğim: '+youth.map(x=>x.name+' ('+x.potential+'/100 potansiyel)').join(', ')+'. Antrenman tesisi '+c.facilities.training+'/20.':'23 yaş ve altında oyuncu bulunmuyor.'}
  if(fdContains(q,'yorgun','rotasyon','kondisyon','sakat'))return 'Dinlendirilecek isimler: '+(team.filter(x=>x.fitness<70||x.injury).map(x=>x.name).join(', ')||'Belirgin yorgunluk veya sakatlık yok.')+'.';
  return 'İlk 11, diziliş, sıradaki rakip, genç oyuncu gelişimi veya kadrodaki bir futbolcu hakkında soru sorabilirsin.';
 }
 if(role==='sporting'||role==='scout'){
  if(p)return p.name+' · '+p.pos+' · '+money(p.value)+' değer tahmini, '+money(p.wage)+'/ay, '+p.contract+' yıl sözleşme. '+(p.age<=23?'Gelişim odaklı değerlendirmeye uygun.':'Mevcut performans ve sözleşme koşulları öncelikli.');
  if(fdContains(q,'butce','para','mali','maas','borc','harcama'))return 'Transfer bütçemiz '+money(c.budget)+', nakit '+money(c.cash)+', borç '+money(c.debt)+'. Kadro maaşları / gelir oranı %'+Math.round(salaryTotal(c)/Math.max(1,c.revenue)*100)+'. '+(c.ban?'Transfer yasağımız var.':'Tekliflerde bütçe ve mali sınırı birlikte kontrol edeceğiz.');
  if(fdContains(q,'transfer','gozlem','yetenek','genc','al','oner','forvet','kaleci','stoper','kanat','orta saha','bek','oyuncu','kim')){
    let pos=fdContains(q,'forvet','santrafor')?'ST':fdContains(q,'kaleci')?'GK':fdContains(q,'stoper')?'CB':fdContains(q,'sol bek')?'LB':fdContains(q,'sag bek')?'RB':fdContains(q,'sol kanat')?'LW':fdContains(q,'sag kanat')?'RW':fdContains(q,'orta saha')?'CM':best.slice().sort((a,b)=>a.ability-b.ability)[0]?.pos||'ST';
    let young=fdContains(q,'genc','potansiyel'),pool=S.players.filter(x=>x.club!==c.id&&x.pos===pos&&(!young||x.age<=23)).sort((a,b)=>young?b.potential-a.potential:b.ability-a.ability);
    let options=[];for(let x of pool){let fee=asking(x),wage=Math.round(x.wage*1.16/100)*100;if(affordable(c,fee,wage)&&willingness(x,c,wage)>=52&&(!x.club||roster(x.club).length>15)){options.push(x);if(options.length===4)break}}
    return options.length?fdPosNames[pos]+' için mali ve sportif koşullarımızla uyumlu adaylar: '+options.map(x=>x.name+' ('+escPlainMoney(asking(x))+', '+x.ability+'/100, pot. '+x.potential+'/100)').join('; ')+'. Bu bir ön rapor; transfer garantisi değil.':'Şu an '+fdPosNames[pos]+' için hem mali sınırları hem oyuncu isteğini karşılayan aday bulamadım.';
  }
  return 'Transfer önerisi, belirli bir mevki, genç yetenek, mevcut oyuncu veya mali durum hakkında soru sorabilirsin.';
 }
 return 'Bu konu uzmanlık alanım dışında.';
}
function escPlainMoney(n){return money(n)}
function fdChatOpen(role){let c=me();if(!c||!fdStaff(c).some(p=>p.role===role))return;if(fdChatClub!==c.id||fdChatRole!==role){fdChatMessages=[];fdChatClub=c.id;fdChatRole=role}fdChatRender()}
function fdChatRender(){let c=me(),p=fdStaff(c).find(x=>x.role===fdChatRole);if(!p)return;
 let sample=fdChatRole==='doctor'?['Sakatlık durumumuz nasıl?','Kondisyonu düşük kim var?']:fdChatRole==='sporting'||fdChatRole==='scout'?['Bütçemiz ne kadar?','Genç forvet önerir misin?']:['En iyi ilk 11 kimlerden oluşmalı?','Genç oyuncularımız nasıl?'];
 showModal('<h2>'+esc(p.name)+'</h2><p>'+fdRoles[p.role]+' · '+fdStars(p.rating)+' · Oyun verisine dayalı danışman</p><div class="fd-chat">'+(fdChatMessages.length?fdChatMessages.map(m=>'<div class="fd-bubble '+m.who+'"><small>'+(m.who==='you'?'Sen':esc(p.name))+'</small><p>'+esc(m.text)+'</p></div>').join(''):'<p class="muted">Merhaba hocam. Kendi alanımla ilgili sana yardımcı olabilirim.</p>')+'</div><div class="toolbar">'+sample.map((v,i)=>'<button onclick="fdChatSample('+i+')">'+esc(v)+'</button>').join('')+'</div><form onsubmit="event.preventDefault();fdChatSend()"><label for="fdQuestion">Mesaj</label><input id="fdQuestion" maxlength="240" placeholder="Sorunu yaz..."><button class="primary" type="submit">Gönder</button></form><button onclick="closeModal()">Kapat</button>');
 window.fdSampleQuestions=sample;
}
function fdChatSample(i){let q=window.fdSampleQuestions?.[i];if(q){$('fdQuestion').value=q;fdChatSend()}}
function fdChatSend(){let c=me(),q=$('fdQuestion').value.trim();if(!c||!q||!fdStaff(c).some(p=>p.role===fdChatRole))return;fdChatMessages.push({who:'you',text:q},{who:'staff',text:fdAnswer(fdChatRole,q,c)});fdChatMessages=fdChatMessages.slice(-16);fdChatRender()}
function fdSocialPage(){
 let c=me();if(!c)return '<h2>Tribün ve sosyal medya</h2><p>Bir kulübe katıldığında taraftar akışını görebilirsin.</p>';
 let f=fdFans(c);return '<h2>Tribün ve sosyal medya</h2><div class="cards">'+metric('Taraftar memnuniyeti',f.support+'%')+metric('Yönetim memnuniyeti',f.board+'%')+metric('Son 6 maç',f.results.map(x=>x.g>x.h?'G':x.g===x.h?'B':'M').join(' ')||'—')+'</div><p class="muted">Gönderiler ve hesaplar tamamen oyun içinde üretilir. Gerçek sosyal medya verisi değildir.</p><div class="card">'+(f.posts.length?f.posts.map(p=>'<div class="fd-social-post"><span class="fd-mood '+p.mood+'">'+(p.mood==='positive'?'Olumlu':p.mood==='negative'?'Olumsuz':'Nötr')+'</span><strong>'+esc(p.handle)+'</strong><small> · '+p.year+' / H'+p.week+'</small><p>'+esc(p.text)+'</p></div>').join(''):'<p>İlk maç veya transfer sonrasında gönderiler oluşacak.</p>')+'</div>';
}
const fdPreviousHome=home;
home=function(){let c=me();return fdPreviousHome()+(c?'<div class="card fd-club-head"><div>'+crest(c)+'</div><h3>'+esc(c.name)+'</h3><p>Menajer '+fdStars(S.manager.reputation)+' · Taraftar %'+fdFans(c).support+' · Yönetim %'+fdFans(c).board+'</p><div class="toolbar"><button onclick="fdClubProfile('+c.id+')">Kulüp profili</button><button onclick="go(\'staff\')">Teknik ekip</button><button onclick="go(\'social\')">Tribün</button></div></div>':'')};
const fdPreviousManagerProfile=managerProfile;
managerProfile=function(){return fdPreviousManagerProfile()+'<div class="card"><h3>Menajer başarısı</h3><p>İtibar '+fdStars(S.manager.reputation)+' · Lig şampiyonluğu '+(S.manager.fdTitles||0)+'</p><p>İtibar, sportif sonuçlar ve iş tekliflerine etki eder. Yıldız puanı itibarın gösterimidir.</p></div>'};
const fdProfileWithHealth=playerProfile;
playerProfile=function(id){fdProfileWithHealth(id);let p=playerById(id);if(!p)return;$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Performans verileri</h3><p>Bu sezon: '+(p.fdAssists||0)+' asist · '+(p.fdMinutes||0)+' dakika (eski maçlar tahmini)</p><p>Oyun kariyeri: '+((p.fdCareerAssists||0)+(p.fdAssists||0))+' asist · '+((p.fdCareerMinutes||0)+(p.fdMinutes||0))+' dakika (eski maçlar tahmini)</p><small>Dakikalar soyut maç motorundan tahmin edilir; gerçek kariyer istatistiği değildir.</small></div>')};

function fdNewCoach(c){return {name:nameFor(c.country),source:'simulated',rating:clamp(c.rep+rnd(-8,8),25,97),wins:0,draws:0,losses:0,titles:0,started:S.year,tactic:pick(['balanced','attack','defense'])}}
const fdJoinWithManual=join,fdResignWithManual=resign;
join=function(id){const next=club(id),old=me();if(next&&old&&next.id!==old.id&&!S.manager.retired&&next.rep<=S.manager.reputation+15){old.fdCoach=fdNewCoach(old);fdPost(old,'Yönetim yeni teknik direktörünü açıkladı.');}fdJoinWithManual(id)};
resign=function(){const c=me();if(c){c.fdCoach=fdNewCoach(c);fdPost(c,'Menajerin ayrılışının ardından yeni teknik direktör göreve başladı.')}fdResignWithManual()};
const fdGoalWithInstructions=teamGoals;
teamGoals=function(c,other,h){const base=fdGoalWithInstructions(c,other,h);if(c.id===S.manager.club)return base;let m=fdCoach(c),own=m.tactic,opp=other.id===S.manager.club?S.tactic:fdCoach(other).tactic;return clamp(base+(own==='attack'?.15:own==='defense'?-.12:0)+(opp==='attack'?.07:opp==='defense'?-.08:0),.12,4.6)};
