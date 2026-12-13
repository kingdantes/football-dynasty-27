'use strict';
// V09 training, board expectations and press choices: all outcomes are simulation.
const fdTrainingFocus={balanced:'Dengeli',attack:'Hücum',defense:'Savunma',passing:'Pas ve top kontrolü',physical:'Fiziksel',setpiece:'Duran toplar',recovery:'Rejenerasyon'};
const fdFocusAttrs={attack:['Bitiricilik','Uzaktan şut','Top sürme'],defense:['Markaj','Top kapma','Pozisyon alma'],passing:['Pas','İlk kontrol','Teknik'],physical:['Dayanıklılık','Hız','Güç'],setpiece:['Duran top','Orta','Kafa vuruşu'],balanced:['Karar alma','Pas','Teknik']};
function fdTraining(c){return c.fdTraining||(c.fdTraining={focus:'balanced',intensity:'normal',individual:{},last:null})}
// Opt-in delegation belongs to the club, not to global or shared career preferences.
function fdDelegatedTraining(team,coachRating=0,policy='off'){
 const available=team.filter(p=>!p.injury),n=available.length;
 const average=n?available.reduce((s,p)=>s+Math.max(0,Math.min(100,p.fitness??100)),0)/n:0;
 const tired=available.filter(p=>p.fitness<72).length;
 const injured=team.length-n;
 const young=available.filter(p=>p.age<=23&&p.potential-p.ability>=5).length;
 if(!n||average<78||tired>=Math.max(2,Math.ceil(n*.25))||injured>=Math.max(3,Math.ceil(team.length*.20)))return {focus:'recovery',intensity:'low',reason:'Kondisyon ve sakatlık riski öncelikli',average,tired,injured};
 if(policy==='development'&&coachRating>=65&&young>=Math.max(3,Math.ceil(n*.25))&&average>=93&&!tired&&!injured)return {focus:'passing',intensity:'normal',reason:'Genç oyuncuların teknik gelişimi',average,tired,injured};
 if(average<87||injured>0||tired>0)return {focus:'balanced',intensity:'low',reason:'Yük dengesi ve sakatlık önleme',average,tired,injured};
 return {focus:'balanced',intensity:'normal',reason:'Dengeli takım gelişimi',average,tired,injured};
}
function fdSetDelegation(policy){
 const c=me();if(!c||S.fdShared||!['off','balanced','development'].includes(policy))return;
 const t=fdTraining(c);t.delegation=policy;
 commit(policy==='off'?'Antrenman kontrolü menajere döndü.':'Antrenman planı teknik ekibe devredildi.');
}
function fdDelegationPanel(c){
 const t=c.fdTraining||{},mode=['balanced','development'].includes(t.delegation)?t.delegation:'off';
 const coach=c.fdStaff?.find(x=>x.role==='coach'),team=roster(c.id),q=fdDelegatedTraining(team,coach?.rating||0,mode);
 const expiring=team.filter(p=>p.contract===1).sort((a,b)=>b.ability-a.ability||a.id-b.id),injured=team.filter(p=>p.injury>0);
 return '<div class="card"><h3>Görev devri ve haftalık kontrol</h3><p class="muted">Tek kişilik kariyer: teknik ekip yalnızca antrenman yükünü yönetir. Transfer, sözleşme, diziliş ve kadro kararlarına dokunmaz. Kapattığında kayıtlı manuel planın geri gelir.</p><label>Antrenman yetkisi</label><select onchange="fdSetDelegation(this.value)">'+[['off','Menajer yönetir'],['balanced','Teknik ekip · dengeli'],['development','Teknik ekip · genç gelişimi']].map(([k,v])=>'<option value="'+k+'" '+(mode===k?'selected':'')+'>'+v+'</option>').join('')+'</select><div class="cards">'+metric('Sonraki antrenman önerisi',fdTrainingFocus[q.focus])+metric('Ortalama hazır kondisyon',Math.round(q.average)+'%')+metric('Sakat oyuncu',injured.length)+metric('Son sözleşme yılı',expiring.length)+'</div><p>'+esc(q.reason)+' · '+(q.intensity==='low'?'Hafif':'Normal')+' yük</p>'+(t.last?.delegated?'<p>Son otomatik karar: '+esc(t.last.reason)+' · '+esc(fdTrainingFocus[t.last.focus]||'Dengeli')+'</p>':'')+(expiring.length?'<p>Öncelikli sözleşme kontrolü: '+expiring.slice(0,5).map(p=>'<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>').join(' ')+'</p>':'')+'<small>Öneri güncel kondisyonla hesaplanır; haftalık karar maçlardan sonraki duruma göre değişebilir. Bireysel planlar korunur, rejenerasyon haftası güvenlik nedeniyle önceliklidir.</small></div>';
}
// Mentoring is explicitly opt-in; all personality attributes are simulated.
function fdLeadershipScore(p){
 return Math.round(Math.max(0,Math.min(100,(p.professionalism??10)*2.5+(p.loyalty??50)*.20+(p.consistency??10)*.75+Math.min(10,Math.max(0,(p.age??20)-22))*1.5)));
}
function fdMentorEligible(m,p){
 return !!m&&!!p&&m.id!==p.id&&m.club>0&&m.club===p.club&&m.age>=27&&p.age<=23&&m.age-p.age>=5&&Number.isFinite(m.professionalism)&&Number.isFinite(p.professionalism)&&m.professionalism>=15&&m.professionalism>p.professionalism;
}
function fdMentorLanguage(m,p){
 const a=m.languages||{},b=p.languages||{};
 return Object.keys(a).some(k=>a[k]>=50&&(b[k]||0)>=50);
}
function fdMentorStep(m,p,progress=0){
 if(!fdMentorEligible(m,p))return {status:'invalid',progress:0,gain:0};
 if(m.injury||p.injury||m.fitness<65||p.fitness<65)return {status:'rest',progress,gain:0};
 if(!fdMentorLanguage(m,p))return {status:'language',progress,gain:0};
 const points=1+(m.professionalism-p.professionalism>=6?1:0);
 const next=Math.max(0,Math.min(24,Number(progress)||0))+points;
 return next>=24?{status:'gain',progress:next-24,gain:1}:{status:'progress',progress:next,gain:0};
}
function fdSimPersonality(p){
 return p.professionalism>=16?'Profesyonel':p.professionalism<=8?'Lakayit':p.ambition>=80?'Hırslı':p.loyalty>=80?'Sadık':'Dengeli';
}
function fdMentorPairs(c){return Array.isArray(c.fdMentoring?.pairs)?c.fdMentoring.pairs:[]}
function fdMentorAdd(c,m,p){
 if(!c||m?.club!==c.id||p?.club!==c.id||!fdMentorEligible(m,p))return false;
 const pairs=fdMentorPairs(c);
 if(pairs.length>=6||pairs.some(x=>x.player===p.id)||pairs.filter(x=>x.mentor===m.id).length>=2)return false;
 c.fdMentoring={...(c.fdMentoring||{}),pairs:[...pairs,{mentor:m.id,player:p.id,progress:0,status:'new'}]};
 return true;
}
function fdMentorAssign(){
 const c=me();if(!c||S.fdShared)return;
 const m=playerById(Number($('fdMentorSenior')?.value)),p=playerById(Number($('fdMentorYouth')?.value));
 if(!fdMentorAdd(c,m,p)){message='Mentorluk şartları sağlanmıyor veya grup sınırı dolu.';render();return}
 commit('Mentorluk eşleşmesi oluşturuldu.');
}
function fdMentorRemove(id){
 const c=me();if(!c||S.fdShared||!c.fdMentoring)return;
 c.fdMentoring.pairs=fdMentorPairs(c).filter(x=>x.player!==id);commit('Mentorluk eşleşmesi kaldırıldı.');
}
function fdMentorWeek(c,when,find,report=()=>{}){
 if(!c.fdMentoring||c.fdMentoring.last===when)return;
 const state=c.fdMentoring;state.last=when;
 const valid=[];
 for(const x of fdMentorPairs(c)){
  const m=find(x.mentor),p=find(x.player);
  if(m?.club!==c.id||p?.club!==c.id||!fdMentorEligible(m,p))continue;
  const q=fdMentorStep(m,p,x.progress);
  x.progress=q.progress;x.status=q.status;
  if(q.gain){p.professionalism=Math.min(20,m.professionalism,p.professionalism+q.gain);p.personality=fdSimPersonality(p);report(p.name+' mentorlukla profesyonellik geliştirdi.');}
  if(fdMentorEligible(m,p))valid.push(x);
 }
 state.pairs=valid;
}
function fdMentorPanel(c){
 const team=roster(c.id),pairs=fdMentorPairs(c),find=id=>team.find(p=>p.id===id);
 const seniors=team.filter(p=>p.age>=27&&p.professionalism>=15).sort((a,b)=>fdLeadershipScore(b)-fdLeadershipScore(a)||a.id-b.id);
 const youth=team.filter(p=>p.age<=23&&p.professionalism<20&&!pairs.some(x=>x.player===p.id)).sort((a,b)=>a.professionalism-b.professionalism||a.id-b.id);
 const options=list=>list.map(p=>'<option value="'+p.id+'">'+esc(p.name)+' · '+p.age+' yaş · '+p.professionalism+'/20</option>').join('');
 const status={new:'Başladı',rest:'Dinlenme / sakatlık',language:'Ortak dil bekleniyor',progress:'Gelişim sürüyor',gain:'Profesyonellik +1'};
 const rows=pairs.filter(x=>find(x.mentor)&&find(x.player)).map(x=>({cells:[esc(find(x.mentor).name),esc(find(x.player).name),Math.min(24,x.progress||0)+'/24',esc(status[x.status]||'Bekliyor'),'<button onclick="fdMentorRemove('+x.player+')">Ayır</button>']}));
 return '<div class="card"><h3>Takım liderleri ve mentorluk</h3><p class="muted">Liderlik puanı profesyonellik, sadakat, istikrar ve deneyimden hesaplanan bir oyun içi öneridir; kaptan ataması veya gerçek kişi değerlendirmesi değildir.</p>'+table(['Lider adayı','Puan','Profesyonellik'],seniors.slice(0,5).map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',fdLeadershipScore(p)+'/100',p.professionalism+'/20']})))+'<h4>Mentorluk grupları · '+pairs.length+'/6</h4><p>27+ yaş, en az 15 profesyonellik ve daha yüksek profesyonellik sahibi mentor; 23 yaş ve altı öğrenci. Her mentor en fazla iki oyuncuya rehberlik eder. Ortak dil ve kondisyon gelişimi etkiler; en erken 12 haftada +1 profesyonellik. Yetenek ve potansiyel doğrudan değişmez.</p>'+(seniors.length&&youth.length?'<label>Mentor</label><select id="fdMentorSenior">'+options(seniors)+'</select><label>Genç oyuncu</label><select id="fdMentorYouth">'+options(youth)+'</select><button onclick="fdMentorAssign()">Eşleştir</button>':'<p>Şu anda uygun mentor veya genç oyuncu bulunmuyor.</p>')+(rows.length?table(['Mentor','Öğrenci','İlerleme','Durum','İşlem'],rows):'<p>Aktif eşleşme yok.</p>')+'<small>Yalnızca tek kişilik kariyerde çalışır. Ayrılan veya yaş sınırını aşan oyuncular sonraki haftalık kontrolde gruptan çıkar.</small></div>';
}
// Individual recovery periods affect training only, not match eligibility or injury duration.
function fdRecoveryActive(p,clubId,when){
 const q=p?.fdRecoveryPlan;return !!q&&q.club===clubId&&Number.isInteger(q.from)&&Number.isInteger(q.until)&&q.until>=q.from&&q.from<=when&&q.until>=when;
}
function fdRecoveryRemaining(p,clubId,when){return fdRecoveryActive(p,clubId,when)?p.fdRecoveryPlan.until-when+1:0}
function fdRecoveryPlanSet(p,c,weeks,when){
 if(!p||!c||p.club!==c.id||!Number.isInteger(weeks)||weeks<0||weeks>4||!Number.isInteger(when))return false;
 if(!weeks){if(p.fdRecoveryPlan?.club===c.id)delete p.fdRecoveryPlan;return true}
 p.fdRecoveryPlan={club:c.id,from:when,until:when+weeks-1};return true;
}
function fdRecoveryAssign(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const p=playerById(Number(form.elements.namedItem('player')?.value)),weeks=Number(form.elements.namedItem('weeks')?.value);
 if(fdRecoveryPlanSet(p,c,weeks,S.year*52+S.week))commit(weeks?'Bireysel dinlenme programı kaydedildi.':'Dinlenme programı kaldırıldı.');
}
function fdMedicalRows(team,clubId,when,risk){
 const severity={Sakat:4,'Yüksek':3,Orta:2,'Düşük':1};
 return team.map(p=>({p,risk:risk(p),rest:fdRecoveryRemaining(p,clubId,when)})).sort((a,b)=>(severity[b.risk]||0)-(severity[a.risk]||0)||(b.p.injury||0)-(a.p.injury||0)||(a.p.fitness??100)-(b.p.fitness??100)||a.p.id-b.p.id);
}
function fdMedicalCenter(c){
 if(!c||S.fdShared)return '';
 const team=roster(c.id),when=S.year*52+S.week,rows=fdMedicalRows(team,c.id,when,p=>fdInjuryRisk(p,c)),count=k=>rows.filter(r=>r.risk===k).length;
 const options=team.slice().sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(p=>'<option value="'+p.id+'">'+esc(p.name)+'</option>').join('');
 return '<section class="card" id="fdMedicalCenter"><div class="fd-kicker">SAĞLIK VE YÜK YÖNETİMİ</div><h3>Sağlık merkezi</h3><p class="muted">Oyun içi tahmini sakatlık riski. Dinlenme, antrenmanda rejenerasyonu zorunlu kılar; maç kadrosundan otomatik çıkarmaz ve sakatlığı erken bitirmez.</p><div class="cards">'+metric('Sakat',count('Sakat'))+metric('Yüksek risk',count('Yüksek'))+metric('Cezalı',team.filter(p=>p.fdBan>0).length)+metric('Dinlenme planı',rows.filter(r=>r.rest>0).length)+'</div>'+(team.length?'<form class="toolbar" onsubmit="event.preventDefault();fdRecoveryAssign(this)"><label>Futbolcu <select name="player">'+options+'</select></label><label>Antrenman dinlenmesi <select name="weeks"><option value="0">Planı kaldır</option>'+[1,2,3,4].map(w=>'<option value="'+w+'" '+(w===1?'selected':'')+'>'+w+' hafta</option>').join('')+'</select></label><button type="submit">Dinlenme planını kaydet</button></form>':'')+table(['Oyuncu','Kondisyon','Risk','Sakatlık / tahmini dönüş','Ceza','Dinlenme'],rows.map(({p,risk,rest})=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',Number.isFinite(p.fitness)?Math.round(p.fitness)+'%':'—',esc(risk),p.injury?esc(fdInjuryName(p))+' · '+p.injury+' hafta':'—',p.fdBan>0?p.fdBan+' maç':'—',rest?rest+' hafta':'—']})))+'</section>';
}
const fdTrainingPresets={balanced:{label:'Dengeli hafta',focus:'balanced',intensity:'normal'},recovery:{label:'Toparlanma haftası',focus:'recovery',intensity:'low'},technical:{label:'Teknik gelişim',focus:'passing',intensity:'normal'},defense:{label:'Savunma organizasyonu',focus:'defense',intensity:'normal'},attack:{label:'Hücum organizasyonu',focus:'attack',intensity:'normal'},setpiece:{label:'Duran top hazırlığı',focus:'setpiece',intensity:'normal'}};
function fdTrainingPresetApply(t,key){
 if(!t||!Object.hasOwn(fdTrainingPresets,key))return false;
 const q=fdTrainingPresets[key];t.focus=q.focus;t.intensity=q.intensity;t.delegation='off';return true;
}
function fdTrainingPreset(key){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked()||!Object.hasOwn(fdTrainingPresets,key))return;
 if(['balanced','development'].includes(c.fdTraining?.delegation)&&!confirm('Bu manuel program antrenman görev devrini kapatacak. Devam?'))return;
 if(fdTrainingPresetApply(fdTraining(c),key))commit('Haftalık antrenman programı uygulandı.');
}
function fdTrainingBulkPlan(t,team,clubId,group,focus){
 if(!t||!['all','young','tired'].includes(group)||!Object.hasOwn(fdTrainingFocus,focus))return -1;
 const rows=team.filter(p=>p.club===clubId&&!p.injury&&(group==='all'||group==='young'&&p.age<=23||group==='tired'&&p.fitness<72));
 const individual={...(t.individual||{})};for(const p of rows){if(focus==='balanced')delete individual[p.id];else individual[p.id]=focus}t.individual=individual;return rows.length;
}
function fdTrainingBulkApply(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const group=form.elements.namedItem('group')?.value,focus=form.elements.namedItem('focus')?.value;
 if(!['all','young','tired'].includes(group)||!Object.hasOwn(fdTrainingFocus,focus)||!confirm('Seçilen grubun bireysel programları değiştirilsin mi?'))return;
 const n=fdTrainingBulkPlan(fdTraining(c),roster(c.id),c.id,group,focus);if(n>=0)commit(n+' oyuncunun bireysel planı güncellendi.');
}
function fdTrainingHistoryStore(t,report){
 if(!t||!report||!Number.isInteger(report.year)||!Number.isInteger(report.week)||report.week<1||report.week>52)return false;
 const history=Array.isArray(t.history)?t.history:[];t.history=history.filter(r=>r.year!==report.year||r.week!==report.week).concat({...report,changes:Array.isArray(report.changes)?report.changes.slice(0,60).map(q=>({...q})):[]}).slice(-24);return true;
}
function fdTrainingWorkspace(c){
 if(!c||S.fdShared)return '';const t=c.fdTraining||{},history=Array.isArray(t.history)?t.history:[],last=history.at(-1);
 return '<section class="card" id="fdTrainingWorkspace"><div class="fd-kicker">HAFTALIK ÇALIŞMA PLANI</div><h3>Antrenman programları ve toplu düzenleme</h3><p class="muted">Hazır takım programları bireysel odakları silmez. Toparlanma haftasında bireysel ve mevki çalışmaları geçici olarak durur.</p><div class="fd-training-presets">'+Object.entries(fdTrainingPresets).map(([key,q])=>'<button type="button" aria-pressed="'+(t.focus===q.focus&&t.intensity===q.intensity&&!['balanced','development'].includes(t.delegation))+'" onclick="fdTrainingPreset(\''+key+'\')">'+esc(q.label)+'</button>').join('')+'</div><form class="toolbar" onsubmit="event.preventDefault();fdTrainingBulkApply(this)"><label>Grup <select name="group"><option value="all">Tüm hazır futbolcular</option><option value="young">23 yaş ve altı</option><option value="tired">Kondisyonu %72 altı</option></select></label><label>Bireysel odak <select name="focus">'+Object.entries(fdTrainingFocus).map(([key,name])=>'<option value="'+key+'">'+esc(name)+'</option>').join('')+'</select></label><button type="submit">Gruba uygula</button></form><details><summary><b>Son 24 antrenman haftasının raporu</b></summary>'+(history.length?table(['Sezon / hafta','Özellik artışı','Sakatlık','Kondisyon','Rejenerasyon'],history.slice().reverse().map(r=>({cells:[r.year+' / H'+r.week,r.improved,r.injuries,r.fitness+'%',r.rested??'—']}))):'<p>Bu sürümden sonra tamamlanan haftalar burada görünür.</p>')+(last?.changes?.length?'<h4>Son haftanın kaydedilmiş özellik artışları</h4>'+table(['Oyuncu','Özellik','Önce','Sonra'],last.changes.map(q=>({cells:[esc(q.name),esc(q.attr),q.before,q.after]}))):'')+'</details></section>';
}
function fdSetTraining(k,v){let c=me();if(!c)return;let t=fdTraining(c);if(k==='focus'&&Object.hasOwn(fdTrainingFocus,v)||k==='intensity'&&['low','normal','high'].includes(v)){t[k]=v;commit('Antrenman programı değiştirildi.')}}
function fdSetIndividual(id,v){let c=me(),p=playerById(id);if(!c||p?.club!==c.id||!Object.hasOwn(fdTrainingFocus,v))return;let t=fdTraining(c);if(v==='balanced')delete t.individual[id];else t.individual[id]=v;commit('Bireysel antrenman planı kaydedildi.')}
function fdTrainingSelect(id,value){return '<select onchange="fdSetIndividual('+id+',this.value)">'+Object.entries(fdTrainingFocus).map(([k,v])=>'<option value="'+k+'" '+(value===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'}
function fdTrainingPage(){let c=me();if(!c)return '<h2>Antrenman</h2><p>Bir kulübe katıl.</p>';let t=fdTraining(c),players=roster(c.id).sort((a,b)=>b.potential-a.potential),coach=fdStaff(c).find(x=>x.role==='coach');
 return '<h2>Antrenman merkezi</h2><p class="muted">Takım programı ve bireysel odak haftalık gelişimi, kondisyonu ve sakatlık riskini etkiler. Puanlar simülasyondur.</p><div class="cards">'+metric('Tesis',c.facilities.training+'/20')+metric('Antrenör',coach?fdStars(coach.rating):'Boş')+metric('Son rapor',t.last?t.last.improved+' gelişim':'—')+'</div><div class="card"><label>Takım odağı</label><select onchange="fdSetTraining(\'focus\',this.value)">'+Object.entries(fdTrainingFocus).map(([k,v])=>'<option value="'+k+'" '+(t.focus===k?'selected':'')+'>'+v+'</option>').join('')+'</select><label>Yoğunluk</label><select onchange="fdSetTraining(\'intensity\',this.value)">'+[['low','Hafif'],['normal','Normal'],['high','Yüksek']].map(([k,v])=>'<option value="'+k+'" '+(t.intensity===k?'selected':'')+'>'+v+'</option>').join('')+'</select>'+(t.last?'<p>Son rapor: '+t.last.improved+' özellik gelişimi, '+t.last.injuries+' antrenman sakatlığı; ortalama kondisyon %'+t.last.fitness+'.</p>':'')+'</div>'+fdDelegationPanel(c)+fdMentorPanel(c)+'<h3>Bireysel planlar</h3>'+table(['Oyuncu','Yaş','Yetenek','Potansiyel','Kondisyon','Risk','Odak'],players.map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',p.age,fdStars(p.ability),fdStars(p.potential),p.fitness+'%',fdInjuryRisk(p,c),fdTrainingSelect(p.id,t.individual[p.id]||'balanced')]})))}
// Bounded weekly training risk; solo careers use medical facilities and staff, without changing shared-save rules.
function fdTrainingInjuryChance(fitness,medical,staff,intensity){
 const fit=Math.max(0,Math.min(100,Number.isFinite(fitness)?fitness:100)),facility=Math.max(1,Math.min(20,Number.isFinite(medical)?medical:10)),quality=Math.max(0,Math.min(100,Number.isFinite(staff)?staff:50));
 const load=intensity==='high'?1:intensity==='normal'?.25:0;
 return Math.min(.045,Math.max(0,(.006+(100-fit)*.00022)*load*(1.2-facility*.02)*(1.15-quality*.003)));
}
// Resolve the actual weekly load once; recovery takes precedence over individual work.
function fdEffectiveTraining(t,p,delegated,clubId,when,shared=false){
 const group=delegated?.focus||t.focus,individual=t.individual?.[p.id];
 const rest=!shared&&fdRecoveryActive(p,clubId,when);
 const focus=rest||delegated?.focus==='recovery'||!shared&&group==='recovery'?'recovery':individual||group;
 return {focus,intensity:rest||!shared&&focus==='recovery'?'low':delegated?.intensity||t.intensity};
}
function fdTrainWeek(){
 let c=me();if(!c)return;let t=fdTraining(c),team=roster(c.id),coach=fdStaff(c).find(x=>x.role==='coach'),quality=(c.facilities?.training||10)/20*.55+(coach?.rating||40)/100*.45,improved=0,injuries=0;
 const delegated=!S.fdShared&&['balanced','development'].includes(t.delegation)?fdDelegatedTraining(team,coach?.rating||0,t.delegation):null;
 const when=S.year*52+S.week,changes=[];let rested=0,trained=0;
 const medicalStaff=(c.fdStaff||[]).filter(x=>['physio','doctor','medical'].includes(x.role)&&Number.isFinite(x.rating)),medicalRating=medicalStaff.length?medicalStaff.reduce((n,x)=>n+x.rating,0)/medicalStaff.length:50;
 for(let p of team){
  if(!S.fdShared&&p.fdRecoveryPlan&&(p.fdRecoveryPlan.club!==c.id||p.fdRecoveryPlan.until<when))delete p.fdRecoveryPlan;
  if(p.injury)continue;const {focus,intensity}=fdEffectiveTraining(t,p,delegated,c.id,when,!!S.fdShared);
  if(focus==='recovery'||intensity==='low'){p.fitness=clamp(p.fitness+5,0,100);if(focus==='recovery'){rested++;continue}}
  if(intensity==='high')p.fitness=clamp(p.fitness-6,20,100);
  const risk=S.fdShared?(intensity==='high'?.006+(100-p.fitness)*.00022:0):fdTrainingInjuryChance(p.fitness,c.facilities?.medical,medicalRating,intensity);
  if(risk>0&&Math.random()<risk){p.injury=rnd(1,3);p.fdInjury={type:'Antrenman sakatlığı (simülasyon)',year:S.year,week:S.week,original:p.injury};injuries++;log(p.name+' antrenmanda sakatlandı.');continue}
  trained++;if(p.age>32||!p.attrs)continue;let chance=(p.age<24?.11:.045)*quality*(intensity==='high'?1.45:intensity==='low'?.65:1)*(p.professionalism||10)/12;
  let keys=(fdFocusAttrs[focus]||fdFocusAttrs.balanced).filter(k=>Number.isFinite(p.attrs[k])&&p.attrs[k]<20);
  if(keys.length&&Math.random()<chance){let key=pick(keys),before=p.attrs[key];p.attrs[key]++;improved++;if(!S.fdShared)changes.push({id:p.id,name:p.name,attr:key,before,after:p.attrs[key]});if(p.ability<p.potential&&Math.random()<.18){p.ability++;updateValue(p)}}
 }
 t.last={year:S.year,week:S.week,improved,injuries,fitness:team.length?Math.round(team.reduce((n,p)=>n+p.fitness,0)/team.length):0,...(delegated?{delegated:true,focus:delegated.focus,intensity:delegated.intensity,reason:delegated.reason}:{})};
 if(!S.fdShared){fdTrainingHistoryStore(t,{...t.last,rested,changes});if(typeof fdFamiliarityWeek==='function'&&trained>0)fdFamiliarityWeek(c,S.formation,when,trained/team.length);}
 if(injuries)log('Antrenman raporu: '+injuries+' sakatlık.');
 if(!S.fdShared)fdMentorWeek(c,S.year*52+S.week,playerById,log);
 for(let id of Object.keys(t.individual))if(playerById(Number(id))?.club!==c.id)delete t.individual[id];
}
function fdBoard(c){if(!c.fdBoard||c.fdBoard.year!==S.year){let rivals=S.clubs.filter(x=>x.country===c.country&&x.tier===c.tier),rank=rivals.slice().sort((a,b)=>b.rep-a.rep).findIndex(x=>x.id===c.id)+1;c.fdBoard={year:S.year,target:clamp(rank+1,1,Math.max(1,rivals.length)),warnings:0,lastRequest:null,press:[],lastPressWeek:0}}return c.fdBoard}
// Persistent review records are actual assessments, not invented board conversations.
function fdBoardReviewRecord(b,snapshot){
 if(!b||!snapshot||!Number.isInteger(snapshot.year)||!Number.isInteger(snapshot.week))return false;
 b.reviews=(Array.isArray(b.reviews)?b.reviews:[]).filter(q=>q.year!==snapshot.year||q.week!==snapshot.week).concat({...snapshot}).slice(-14);return true;
}
function fdBoardReviewSnapshot(c,b,f,rank,payroll,year,week){
 if(!c||!b||!f||![rank,payroll,c.revenue,c.debt,f.board,f.support].every(Number.isFinite)||c.revenue<=0)return null;
 return {year,week,rank,target:b.target,games:c.stats?.p||0,points:c.stats?.pts||0,board:f.board,support:f.support,warnings:b.warnings,wageRatio:payroll/c.revenue,debtRatio:c.debt/c.revenue,ban:c.ban||0};
}
function fdBoardRequestRecord(b,entry,cooldown){
 if(!b||!entry||!Number.isInteger(entry.when))return false;
 if(cooldown)b.lastRequest={when:entry.when,type:entry.type,text:entry.text};
 b.requests=(Array.isArray(b.requests)?b.requests:[]).concat({...entry}).slice(-24);return true;
}
function fdBoardReviewPanel(c,b,f,rank){
 if(S.fdShared)return '';const q=fdBoardReviewSnapshot(c,b,f,rank,salaryTotal(c),S.year,S.week),history=b.reviews||[],requests=b.requests||[],when=S.year*52+S.week,wait=b.lastRequest?Math.max(0,4-(when-b.lastRequest.when)):0,labels={budget:'Transfer bütçesi',training:'Antrenman tesisi',academy:'Altyapı',medical:'Sağlık tesisi',recruitment:'Genç oyuncu ağı',review:'Beklenti görüşmesi'},statuses={approved:'Onaylandı',denied:'Reddedildi',wait:'Bekleme süresi',info:'Bilgilendirme'};
 return '<section class="card" id="fdBoardReviewDesk"><div class="fd-kicker">YÖNETİM DEĞERLENDİRMESİ</div><h3>Sezon hedefleri ve yönetim geçmişi</h3><p class="muted">Lig sırası hedefi mevcut yönetim kuralına bağlıdır. Maaş ve borç göstergeleri mevcut mali sınırları takip eder; ilave otomatik ceza uygulanmaz.</p>'+(q?'<div class="cards">'+metric('Lig hedefi',q.rank+' / '+q.target,q.rank<=q.target?'good':'warn')+metric('Maaş / gelir',Math.round(q.wageRatio*100)+'%',q.wageRatio>.7?'bad':'good')+metric('Borç / gelir',q.debtRatio.toFixed(2)+'x',q.debtRatio>1.9?'bad':'good')+metric('Resmî uyarı',q.warnings)+'</div>':'')+'<p>Yeni kaynak talebi: '+(wait?wait+' hafta sonra':'Yapılabilir')+'</p><div class="toolbar"><button onclick="fdBoardRequest(\'medical\')">Sağlık tesisi talep et</button><button onclick="fdBoardRequest(\'recruitment\')">Genç oyuncu ağı talep et</button></div><details><summary>Son yönetim değerlendirmeleri</summary>'+(history.length?table(['Hafta','Sıra / hedef','Puan','Yönetim','Taraftar','Uyarı','Maaş / gelir'],history.slice().reverse().map(r=>({cells:['H'+r.week,r.rank+' / '+r.target,r.points,r.board+'%',r.support+'%',r.warnings,Math.round(r.wageRatio*100)+'%']}))):'<p>İlk dört haftalık değerlendirme henüz kaydedilmedi.</p>')+'</details><details><summary>Yönetim talepleri ve yanıtları</summary>'+(requests.length?table(['Sezon / hafta','Talep','Durum','Yanıt'],requests.slice().reverse().map(r=>({cells:[r.year+'/H'+r.week,esc(labels[r.type]||r.type),esc(statuses[r.status]||'—'),esc(r.text)]}))):'<p>Yeni talep geçmişi henüz oluşmadı.</p>')+'</details></section>';
}
function fdBoardPage(){let c=me();if(!c)return '<h2>Yönetim ve basın</h2><p>Bir kulübe katıl.</p>';let b=fdBoard(c),f=fdFans(c),rank=rankings(c.tier,c.country).findIndex(x=>x.id===c.id)+1;
 return '<h2>Yönetim kurulu ve basın</h2><div class="cards">'+metric('Yönetim',f.board+'%')+metric('Taraftar',f.support+'%')+metric('Lig hedefi',b.target+'. sıra veya üzeri')+metric('Güncel sıra',rank+'.')+metric('İş güvenliği',f.board>=65?'Güvenli':f.board>=40?'İzleniyor':'Riskli')+'</div>'+fdBoardReviewPanel(c,b,f,rank)+'<div class="card"><h3>Yönetim görüşmesi</h3><p>Transfer bütçesi, tesis yatırımı ve sportif beklentiler hakkında görüşebilirsin. Talepler nakit, borç ve performans üzerinden değerlendirilir.</p><div class="toolbar"><button onclick="fdBoardRequest(\'budget\')">Ek transfer bütçesi iste</button><button onclick="fdBoardRequest(\'training\')">Antrenman tesisi talep et</button><button onclick="fdBoardRequest(\'academy\')">Altyapı yatırımı talep et</button><button onclick="fdBoardRequest(\'review\')">Sezon beklentisini konuş</button></div>'+(b.lastRequest?'<p>Son yanıt: '+esc(b.lastRequest.text)+'</p>':'')+'<p>Resmî uyarı: '+b.warnings+'</p></div><div class="card"><h3>Basın toplantısı</h3><p>Maç sonuçları ve takım performansı hakkında açıklama yap. Seçtiğin tutum oyuncu moralini, taraftarları ve yönetimi etkileyebilir.</p><button onclick="fdPressOpen()">Basın toplantısı düzenle</button>'+b.press.slice(0,8).map(x=>'<div class="feed"><small>H'+x.week+'</small><p>'+esc(x.question)+'</p><b>'+esc(x.answer)+'</b></div>').join('')+'</div>'}
function fdBoardRequest(type){let c=me();if(!c||!['budget','training','academy','medical','recruitment','review'].includes(type)||(!S.fdShared&&(S.manager.retired||fdEliteBlocked()))||S.fdShared&&['medical','recruitment'].includes(type))return;let b=fdBoard(c),f=fdFans(c),when=S.year*52+S.week;let text,status='denied';
 if(type==='review'){status='info';text='Lig hedefimiz ilk '+b.target+' içinde yer almak. Yönetim güveni %'+f.board+'. Maaş ve borç dengesini korumanı bekliyoruz.'}
 else if(b.lastRequest&&when-b.lastRequest.when<4&&b.lastRequest.type!=='review'){status='wait';text='Yönetim son dört hafta içinde yeni kaynak talebini değerlendirdi.'}
 else if(f.board<50||c.ban||c.debt>c.revenue*1.4){text='Mevcut mali veya sportif durum nedeniyle talep reddedildi.'}
 else if(type==='budget'){let additional=Math.max(0,Math.min(c.cash*.50-c.budget,c.revenue*.07));if(additional>=100000){status='approved';c.budget+=additional;text=money(additional)+' ek transfer bütçesi onaylandı.'}else text='Serbest nakit yeni bütçe için yetersiz.'}
 else {const approved=queueFacility(c,type);status=approved?'approved':'denied';text=approved?'Yatırım onaylandı. Tamamlanma: '+c.facilityProject.weeks+' hafta.':'Yatırım için uygun nakit, seviye veya zaman bulunmuyor.'}
 if(S.fdShared){if(type!=='review')b.lastRequest={when,type,text};else b.review=text}else{fdBoardRequestRecord(b,{when,type,text,status,year:S.year,week:S.week},type!=='review'&&status!=='wait');if(type==='review')b.review=text}message=text;commit(text)}
const fdPressAnswers={praise:'Oyuncularımın emeğini takdir ediyorum; birlikte gelişeceğiz.',account:'Sorumluluğu ben alıyorum. Daha iyi hazırlanmalıyız.',demand:'Bu kulübün beklentisi yüksek; takım daha fazlasını göstermek zorunda.'};
function fdPressQuestion(c){let r=S.fdManagerResults?.find(x=>x.a===c.id||x.b===c.id);if(!r)return 'Takımın yeni dönem hedefleri neler?';let g=r.a===c.id?r.g1:r.g2,h=r.a===c.id?r.g2:r.g1;return g>h?'Galibiyetin ardından oyuncuların performansını nasıl değerlendiriyorsun?':g<h?'Mağlubiyet sonrası taraftarlara ne söylemek istersin?':'Beraberlik sonrası takımın gelişimi hakkında ne düşünüyorsun?'}
function fdPressOpen(){let c=me();if(!c)return;let b=fdBoard(c);if(b.lastPressWeek===S.week){message='Bu hafta zaten basın toplantısı düzenlendi.';render();return}showModal('<h2>Basın toplantısı</h2><p>'+esc(fdPressQuestion(c))+'</p>'+Object.entries(fdPressAnswers).map(([k,v])=>'<div class="feed"><button onclick="fdPressReply(\''+k+'\')">'+esc(v)+'</button></div>').join('')+'<button onclick="closeModal()">Kapat</button>')}
function fdPressReply(v){let c=me();if(!c||!Object.hasOwn(fdPressAnswers,v))return;let b=fdBoard(c),f=fdFans(c);if(b.lastPressWeek===S.week)return;let r=S.fdManagerResults?.find(x=>x.a===c.id||x.b===c.id),won=r&&(r.a===c.id?r.g1>r.g2:r.g2>r.g1);
 b.lastPressWeek=S.week;b.press.unshift({week:S.week,question:fdPressQuestion(c),answer:fdPressAnswers[v]});b.press=b.press.slice(0,12);
 let mood=v==='praise'?2:v==='account'?1:won?0:-1;for(let p of roster(c.id))p.morale=clamp(p.morale+mood,20,100);
 fdReaction(c,v==='account'?2:v==='demand'?1:won?3:0,'Basın toplantısı: '+fdPressAnswers[v]);f.board=clamp(f.board+(v==='account'?1:0),0,100);closeModal();commit('Basın toplantısı tamamlandı.')}
function fdBoardWeek(){let c=me();if(!c||S.week%4!==0||c.stats.p<6)return;let b=fdBoard(c),f=fdFans(c),rank=rankings(c.tier,c.country).findIndex(x=>x.id===c.id)+1;
 if(rank>b.target+3)f.board=clamp(f.board-3,0,100);else if(rank<=b.target)f.board=clamp(f.board+2,0,100);
 if(f.board<25){b.warnings++;log('Yönetim resmî uyarısı: sportif performans beklentilerin altında.');if(b.warnings>=3){let name=c.name;c.fdCoach=fdNewCoach(c);delete S.manager.fdEmployment;S.manager.club=0;S.manager.salary=0;S.manager.reputation=clamp(S.manager.reputation-5,0,100);delete S.manualXI;fdPost(c,'Yönetim menajerle yolları ayırdı.');log(name+' yönetimi görevine son verdi. Kariyerine işsiz olarak devam ediyorsun.')}}else if(f.board>=50)b.warnings=Math.max(0,b.warnings-1);
 if(!S.fdShared){const q=fdBoardReviewSnapshot(c,b,f,rank,salaryTotal(c),S.year,S.week);if(q)fdBoardReviewRecord(b,q)}}
const fdLifeFin=clubFinances;
clubFinances=function(){fdLifeFin();fdTrainWeek();fdBoardWeek()};
const fdLifeProfile=playerProfile;
playerProfile=function(id){fdLifeProfile(id);let p=playerById(id),c=me();if(p&&c&&p.club===c.id)$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Bireysel gelişim planı</h3>'+fdTrainingSelect(id,c.fdTraining?.individual?.[id]||'balanced')+'</div>')};

const fdSportTrainingBefore=fdTrainingPage;
fdTrainingPage=function(){return fdSportTrainingBefore()+fdMedicalCenter(me())+fdTrainingWorkspace(me())+(typeof fdSportPositionPanel==='function'?fdSportPositionPanel(me())+fdSportAcademyPanel(me()):'')};
