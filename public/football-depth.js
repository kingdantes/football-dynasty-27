'use strict';
// V1.1: role and duty choices alter chance creation, finishing, work rate and defensive behavior.
const fdRoleDefs={
 GK:{name:'Kaleci',pos:['GK'],attrs:['Refleks','Top tutma','Bire bir'],shot:0,create:.1,defend:1.15,work:.85},
 SK:{name:'Libero kaleci',pos:['GK'],attrs:['Ayakla oyun','Çıkışlar','Karar alma'],shot:0,create:.4,defend:1.05,work:1},
 CD:{name:'Stoper',pos:['CB'],attrs:['Markaj','Top kapma','Kafa vuruşu'],shot:.35,create:.5,defend:1.25,work:.9},
 BPD:{name:'Oyun kuran stoper',pos:['CB'],attrs:['Pas','Teknik','Oyun görüşü'],shot:.4,create:1.3,defend:1.05,work:1},
 FB:{name:'Bek',pos:['LB','RB'],attrs:['Markaj','Top kapma','Dayanıklılık'],shot:.5,create:.8,defend:1.2,work:1.1},
 WB:{name:'Kanat bek',pos:['LB','RB','LM','RM'],attrs:['Orta','Hız','Dayanıklılık'],shot:.8,create:1.4,defend:.85,work:1.35},
 AN:{name:'Çapa',pos:['DM','CM'],attrs:['Pozisyon alma','Top kapma','Konsantrasyon'],shot:.45,create:.75,defend:1.4,work:1},
 DLP:{name:'Derin oyun kurucu',pos:['DM','CM'],attrs:['Pas','Oyun görüşü','Karar alma'],shot:.65,create:1.65,defend:1,work:1},
 BBM:{name:'İki yönlü orta saha',pos:['CM','DM'],attrs:['Dayanıklılık','Çalışkanlık','Takım oyunu'],shot:1.05,create:1.15,defend:1.1,work:1.35},
 AP:{name:'İleri oyun kurucu',pos:['AM','CM'],attrs:['Pas','Oyun görüşü','Teknik'],shot:1.05,create:1.85,defend:.75,work:1},
 W:{name:'Kanat oyuncusu',pos:['LW','RW','LM','RM'],attrs:['Orta','Hız','Top sürme'],shot:1.2,create:1.5,defend:.8,work:1.15},
 IF:{name:'İçe kat eden kanat',pos:['LW','RW','LM','RM'],attrs:['Bitiricilik','Top sürme','Hızlanma'],shot:1.85,create:1,defend:.75,work:1.2},
 AF:{name:'İleri uç forvet',pos:['ST'],attrs:['Bitiricilik','Hızlanma','Soğukkanlılık'],shot:2,create:.75,defend:.7,work:1.1},
 TM:{name:'Hedef santrafor',pos:['ST'],attrs:['Güç','Kafa vuruşu','Takım oyunu'],shot:1.65,create:1.15,defend:.8,work:.9},
 F9:{name:'Sahte dokuz',pos:['ST','AM'],attrs:['İlk kontrol','Pas','Oyun görüşü'],shot:1.3,create:1.6,defend:.8,work:1.1},
 PF:{name:'Pres yapan forvet',pos:['ST'],attrs:['Çalışkanlık','Dayanıklılık','Hız'],shot:1.6,create:.9,defend:1.2,work:1.4}
};
const fdRoleDefault={GK:'GK',CB:'CD',LB:'FB',RB:'FB',DM:'AN',CM:'BBM',AM:'AP',LM:'W',RM:'W',LW:'W',RW:'W',ST:'AF'};
function fdRoleFit(p,key){const r=fdRoleDefs[key];if(!p||!r)return 0;let attrs=r.attrs.reduce((n,k)=>n+(p.attrs?.[k]||10),0)/r.attrs.length*5,position=Math.max(...r.pos.map(pos=>fit(pos,p)));return clamp(Math.round(attrs*.7+p.ability*.3)*position,0,100)}
function fdRoleConfig(c){return c.fdTacticalRoles||(c.fdTacticalRoles={slots:{},setpieces:{},team:{build:'mixed',line:'normal',tackle:'normal'}})}
function fdSlotRole(c,formation,i,pos){let x=c?.fdTacticalRoles?.slots?.[formation]?.[i];return x&&fdRoleDefs[x.role]?.pos.includes(pos)?x:{role:fdRoleDefault[pos]||'BBM',duty:'support'}}
function fdSetRole(i,k,v){let c=me(),pos=formationMap[S.formation]?.[i];if(!c||!pos)return;let conf=fdRoleConfig(c),slots=conf.slots[S.formation]||(conf.slots[S.formation]={}),r={...fdSlotRole(c,S.formation,i,pos)};if(k==='role'&&fdRoleDefs[v]?.pos.includes(pos))r.role=v;else if(k==='duty'&&['defend','support','attack'].includes(v))r.duty=v;else return;slots[i]=r;autoLineup();commit('Oyuncu rolü güncellendi.')}
const fdPriorityKeys=['captain','penalty','freekick','corner'];
function fdPriorityNormalize(raw,team,clubId,key){
 if(!fdPriorityKeys.includes(key)||!Array.isArray(raw)||raw.length>3)return [];
 const own=new Map(team.filter(p=>p.club===clubId&&(key==='captain'||p.pos!=='GK')).map(p=>[p.id,p]));
 return [...new Set(raw.filter(id=>Number.isSafeInteger(id)&&own.has(id)))].slice(0,3);
}
function fdPrioritySet(form){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked()||fdLive)return;
 const key=form.elements.namedItem('kind')?.value;if(!fdPriorityKeys.includes(key))return;
 const raw=[1,2,3].map(i=>Number(form.elements.namedItem('p'+i)?.value)).filter(Boolean),rows=fdPriorityNormalize(raw,roster(c.id),c.id,key);
 if(rows.length!==raw.length){message='Aynı oyuncuyu iki sıraya koyamazsın; yalnızca uygun kulüp oyuncuları seçilebilir.';render();return}
 const conf=fdRoleConfig(c);conf.priorities={...(conf.priorities||{}),[key]:rows};if(rows.length)conf.setpieces[key]=rows[0];else delete conf.setpieces[key];commit('Saha liderliği ve duran top sırası kaydedildi.');
}
function fdPriorityPanel(c){
 if(S.fdShared)return '';const team=roster(c.id),conf=c.fdTacticalRoles||{},labels={captain:'Kaptanlık',penalty:'Penaltı',freekick:'Serbest vuruş',corner:'Korner'},attr={captain:'Liderlik',penalty:'Bitiricilik',freekick:'Duran top',corner:'Duran top'};
 return '<section class="card" id="fdPriorityDesk"><h3>Kaptanlık ve duran top öncelikleri</h3><p class="muted">Üç öncelik belirle. İlk tercih sahada değilse sıradaki uygun oyuncu kullanılır. Seçim yoksa oyun otomatik belirler. Kaptan maç içinde ayrılırsa yetki listesine göre devredilir.</p><div class="fd-priority-grid">'+fdPriorityKeys.map(key=>{const list=fdPriorityNormalize(conf.priorities?.[key]||[conf.setpieces?.[key]].filter(Boolean),team,c.id,key),eligible=team.filter(p=>key==='captain'||p.pos!=='GK').slice().sort((a,b)=>(b.attrs?.[attr[key]]||10)-(a.attrs?.[attr[key]]||10)||a.id-b.id);
 return '<form class="fd-priority-form" data-kind="'+key+'" onsubmit="event.preventDefault();fdPrioritySet(this)"><h4>'+labels[key]+'</h4><input type="hidden" name="kind" value="'+key+'">'+[1,2,3].map(i=>'<label>'+i+'. tercih <select name="p'+i+'"><option value="0">Otomatik / boş</option>'+eligible.map(p=>'<option value="'+p.id+'" '+(list[i-1]===p.id?'selected':'')+'>'+esc(p.name)+' · '+(p.attrs?.[attr[key]]??'—')+'</option>').join('')+'</select></label>').join('')+'<button type="submit">Önceliği kaydet</button></form>'}).join('')+'</div></section>';
}
function fdSetPiece(k,v){let c=me(),id=Number(v);if(!c||!['captain','penalty','freekick','corner'].includes(k)||id&&playerById(id)?.club!==c.id)return;let x=fdRoleConfig(c);if(id)x.setpieces[k]=id;else delete x.setpieces[k];if(!S.fdShared&&x.priorities)delete x.priorities[k];commit('Duran top tercihi güncellendi.')}
function fdSetTeam(k,v){let c=me();if(!c||!({build:['short','mixed','direct'],line:['deep','normal','high'],tackle:['easy','normal','hard']})[k]?.includes(v))return;fdRoleConfig(c).team[k]=v;commit('Takım talimatı güncellendi.')}
const fdDutyName={defend:'Savunma',support:'Destek',attack:'Hücum'};
function fdApplyPhilosophy(key){
 const c=me(),p=Object.hasOwn(fdPhilosophies,key)?fdPhilosophies[key]:null;
 if(!c||!p||S.fdShared||S.worldVersion!==5||S.manager.retired||fdLive)return;
 S.tactic=p.tactic;Object.assign(fdInstructions(),{press:p.press,tempo:p.tempo,width:p.width});
 Object.assign(fdRoleConfig(c).team,{line:p.line,build:p.build});
 commit(p.name+' taktik talimatları uygulandı.');
}
function fdPhilosophyPanel(c){
 if(S.fdShared||S.worldVersion!==5)return '';
 const active=fdPhilosophyName({tactic:S.tactic,instructions:S.fdInstructions,team:c.fdTacticalRoles?.team});
 const copy={balanced:'Esnek başlangıç',gegen:'Dinç kadro ve yoğun pres',tiki:'Pas becerisi ve sabırlı oyun',counter:'Rakip öne çıkınca hızlı geçiş',block:'Alanı daralt ve savun',wing:'Doğal kanat oyuncularıyla genişlik',direct:'Öne çıkan savunmaya ve hedef forvete yönelik'};
 return '<section class="card fd-philosophy"><div class="fd-elite-eyebrow">OYUN FELSEFESİ</div><h3>'+esc(active)+'</h3><div class="fd-philosophy-grid">'+Object.entries(fdPhilosophies).map(([key,p])=>'<button class="fd-philosophy-option '+(active===p.name?'active':'')+'" aria-pressed="'+(active===p.name)+'" onclick="fdApplyPhilosophy(\''+key+'\')"><strong>'+esc(p.name)+'</strong><small>'+esc(copy[key])+'</small></button>').join('')+'</div><p class="muted">Altı takım talimatını değiştirir; diziliş, ilk 11, bireysel roller ve müdahale tercihleri korunur. Sonrasında talimatları değiştirebilirsin. Etkiler kadro uyumuna ve rakibe bağlıdır.</p></section>';
}
const fdRolePlans={balanced:'Dengeli roller',press:'Yoğun pres',control:'Pas kontrolü',counter:'Hızlı geçiş',deep:'Derin savunma'};
function fdRolePlanRows(positions,key,defs,defaults){
 if(!Array.isArray(positions)||!Object.hasOwn(fdRolePlans,key))return null;
 const byPlan={
  balanced:{},
  press:{GK:['SK','support'],CB:['CD','defend'],LB:['WB','support'],RB:['WB','support'],DM:['AN','defend'],CM:['BBM','support'],AM:['AP','attack'],LM:['W','support'],RM:['W','support'],LW:['IF','attack'],RW:['IF','attack'],ST:['PF','attack']},
  control:{GK:['SK','support'],CB:['BPD','defend'],LB:['FB','support'],RB:['FB','support'],DM:['DLP','defend'],CM:['DLP','support'],AM:['AP','support'],LM:['W','support'],RM:['W','support'],LW:['W','support'],RW:['IF','attack'],ST:['F9','support']},
  counter:{CB:['CD','defend'],LB:['FB','defend'],RB:['FB','defend'],DM:['AN','defend'],CM:['DLP','support'],AM:['AP','attack'],LW:['IF','attack'],RW:['IF','attack'],LM:['W','attack'],RM:['W','attack'],ST:['AF','attack']},
  deep:{GK:['GK','defend'],CB:['CD','defend'],LB:['FB','defend'],RB:['FB','defend'],DM:['AN','defend'],CM:['BBM','support'],AM:['AP','support'],LW:['W','support'],RW:['W','support'],LM:['W','support'],RM:['W','support'],ST:['TM','support']}
 };
 return positions.map(pos=>{const [role,duty]=byPlan[key][pos]||[defaults[pos]||'BBM','support'];return defs[role]?.pos.includes(pos)?{role,duty}:null});
}
function fdRolePlanPreview(key){
 const c=me(),positions=formationMap[S.formation];if(!c||!positions||S.fdShared||S.manager.retired||fdEliteBlocked()||fdLive)return;
 const rows=fdRolePlanRows(positions,key,fdRoleDefs,fdRoleDefault);if(!rows||rows.some(q=>!q))return;
 showModal('<h2>'+esc(fdRolePlans[key])+'</h2><p>Yalnızca mevcut dizilişin rol ve görevleri değişir; takım talimatları, oyuncu kilitleri ve duran top tercihleri korunur.</p>'+table(['Mevki','Rol','Görev'],rows.map((q,i)=>({cells:[positions[i],esc(fdRoleDefs[q.role].name),esc(fdDutyName[q.duty])]})))+'<button onclick="fdRolePlanApply(\''+key+'\')">Rol planını uygula</button> <button onclick="closeModal()">Vazgeç</button>');
}
function fdRolePlanApply(key){
 const c=me(),positions=formationMap[S.formation];if(!c||!positions||S.fdShared||S.manager.retired||fdEliteBlocked()||fdLive)return;
 const rows=fdRolePlanRows(positions,key,fdRoleDefs,fdRoleDefault);if(!rows||rows.some(q=>!q)||!confirm('Mevcut dizilişin tüm rol ve görevleri değiştirilsin mi?'))return;
 fdRoleConfig(c).slots[S.formation]=Object.fromEntries(rows.map((q,i)=>[i,q]));closeModal();autoLineup();commit(fdRolePlans[key]+' uygulandı.');
}
function fdRolePlanPanel(c){
 if(S.fdShared)return '';return '<section class="card" id="fdRolePlans"><h3>Hazır rol ve görev planları</h3><p class="muted">Önizle ve tek işlemle 11 pozisyonun rolünü düzenle. Takım felsefesini ayrı seçebilirsin.</p><div class="toolbar">'+Object.entries(fdRolePlans).map(([k,v])=>'<button onclick="fdRolePlanPreview(\''+k+'\')">'+esc(v)+'</button>').join('')+'</div></section>';
}
// Structural diagnostics are advisory, not a match outcome prediction.
function fdTacticalBalance(rows,team={},instructions={}){
 const out=rows.filter(r=>r.pos!=='GK'),counts={attack:0,support:0,defend:0};
 for(const r of out)if(Object.hasOwn(counts,r.duty))counts[r.duty]++;
 const warnings=[];
 if(counts.attack>=6)warnings.push('Altı veya daha fazla hücum görevi: top kaybında savunma boşluklarına dikkat.');
 if(counts.defend>=6)warnings.push('Altı veya daha fazla savunma görevi: hücum bağlantıları sınırlı kalabilir.');
 if(counts.support<=1)warnings.push('Destek görevi az: hatlar arası bağlantıları kontrol et.');
 if(team.line==='high'&&instructions.press==='low')warnings.push('Önde savunma çizgisi ve düşük pres: rakibe uzun pas için zaman kalabilir.');
 return {counts,warnings};
}
function fdTacticalBalancePanel(c,slots){
 const rows=slots.map((pos,i)=>({pos,...fdSlotRole(c,S.formation,i,pos)})),a=fdTacticalBalance(rows,c.fdTacticalRoles?.team,S.fdInstructions);
 return '<section class="card" id="fdTacticalBalance"><h3>Taktik dengesi</h3><p>Hücum: '+a.counts.attack+' · Destek: '+a.counts.support+' · Savunma: '+a.counts.defend+'</p><div class="fd-duty-meter" aria-hidden="true">'+['attack','support','defend'].map(k=>'<span class="fd-duty-'+k+'" style="flex:'+a.counts[k]+'"></span>').join('')+'</div><p class="muted">Kaleci hariç görev dağılımı. Uyarılar yapısal öneridir; maç sonucu tahmini değildir.</p>'+(a.warnings.length?'<ul>'+a.warnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul>':'<p>Tanımlı yapısal uyarı yok.</p>')+'</section>';
}
// Club-specific formation practice, recorded once per simulated training week.
function fdFamiliarityWeek(c,formation,when,participation=1){
 if(!c||!Object.hasOwn(formationMap,formation)||!Number.isInteger(when)||!Number.isFinite(participation)||participation<=0)return false;
 const f=c.fdTacticalFamiliarity||(c.fdTacticalFamiliarity={last:null,formations:{}});
 if(Number.isInteger(f.last)&&f.last>=when)return false;
 f.last=when;
 for(const k of Object.keys(f.formations))if(k!==formation)f.formations[k]=Math.max(0,(Number(f.formations[k])||0)-1);
 f.formations[formation]=Math.min(100,(Number(f.formations[formation])||0)+Math.max(1,Math.round(8*Math.min(1,participation))));
 return true;
}
function fdFamiliarityPanel(c){
 const v=c.fdTacticalFamiliarity?.formations||{};
 return '<section class="card" id="fdTacticalFamiliarity"><h3>Diziliş aşinalığı</h3><p>Mevcut diziliş: '+esc(S.formation)+' · '+(v[S.formation]||0)+'/100</p><p class="muted">Haftalık takım çalışması mevcut dizilişi katılan oyuncu oranına göre geliştirir; kullanılmayan dizilişler yavaşça geriler. Aşinalık maçta pas isabetini ve takım uyumunu sınırlı ölçüde etkiler.</p>'+table(['Diziliş','Aşinalık'],Object.entries(v).sort((a,b)=>b[1]-a[1]).map(([k,n])=>({cells:[esc(k),n+'/100']})))+'</section>';
}
function fdTacticSnapshot(c,state){
 const formation=state.formation,positions=formationMap[formation];if(!positions)return null;
 const pick=(v,allowed,fallback)=>allowed.includes(v)?v:fallback;
 const team=c.fdTacticalRoles?.team||{},ins=state.fdInstructions||{};
 return {formation,tactic:pick(state.tactic,['balanced','attack','defense'],'balanced'),team:{build:pick(team.build,['short','mixed','direct'],'mixed'),line:pick(team.line,['deep','normal','high'],'normal'),tackle:pick(team.tackle,['easy','normal','hard'],'normal')},instructions:Object.fromEntries(['press','tempo','width'].map(k=>[k,pick(ins[k],['low','normal','high'],'normal')])),roles:positions.map((pos,i)=>{const x=fdSlotRole(c,formation,i,pos);return {role:x.role,duty:pick(x.duty,['attack','support','defend'],'support')}})};
}
function fdTacticArchiveSave(c,state,name){
 name=String(name||'').trim().slice(0,48);const plan=fdTacticSnapshot(c,state);if(!name||!plan)return false;
 const rows=Array.isArray(c.fdTacticArchive)?c.fdTacticArchive:[];if(rows.length>=8)return false;
 c.fdTacticArchive=[...rows,{name,plan}];return true;
}
function fdTacticArchiveAction(action,index){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked()||fdLive)return;
 if(action==='save'){const name=prompt('Taktik adı (en fazla 48 karakter)');if(name===null)return;if(fdTacticArchiveSave(c,S,name))commit('Taktik kaydedildi.');else{message='Geçerli bir ad gir veya arşivde yer aç (en fazla 8 taktik).';render()}return}
 const rows=c.fdTacticArchive||[],entry=rows[index];if(!entry||!Number.isInteger(index))return;
 if(action==='delete'){if(confirm('Kayıtlı taktik silinsin mi?')){rows.splice(index,1);commit('Taktik silindi.')}return}
 if(action!=='apply'||!confirm('Taktik uygulanacak; manuel mevki tercihleri temizlenecek. Devam?'))return;
 const p=entry.plan,positions=formationMap[p?.formation];if(!positions||!Array.isArray(p.roles)||p.roles.length!==positions.length||p.roles.some((x,i)=>!fdRoleDefs[x?.role]?.pos.includes(positions[i])||!['attack','support','defend'].includes(x.duty)))return;
 const conf=fdRoleConfig(c);S.formation=p.formation;S.tactic=p.tactic;S.fdInstructions={...p.instructions};conf.team={...p.team};conf.slots[p.formation]=Object.fromEntries(p.roles.map((x,i)=>[i,{...x}]));fdClearManual();autoLineup();commit('Kayıtlı taktik uygulandı.');
}
function fdTacticArchivePanel(c){
 if(S.fdShared)return '';const rows=c.fdTacticArchive||[];
 return '<section class="card" id="fdTacticArchive"><h3>Taktik arşivi · '+rows.length+'/8</h3><p class="muted">Diziliş, anlayış, roller, görevler ve takım talimatları kaydedilir. Oyuncu kimlikleri ve duran top tercihleri kaydedilmez.</p><button onclick="fdTacticArchiveAction(\'save\')">Mevcut taktiği kaydet</button>'+rows.map((x,i)=>'<div class="fd-archive-entry"><div><b>'+esc(x.name)+'</b><small>'+esc(x.plan.formation)+' · '+esc(({attack:'Hücum',defense:'Savunma',balanced:'Dengeli'})[x.plan.tactic]||'Dengeli')+'</small></div><div class="fd-archive-actions"><button onclick="fdTacticArchiveAction(\'apply\','+i+')">Uygula</button> <button onclick="fdTacticArchiveAction(\'delete\','+i+')">Sil</button></div></div>').join('')+'</section>';
}
function fdRolesPage(){
 let c=me();if(!c)return '<h2>Roller ve talimatlar</h2><p>Bir kulübe katıl.</p>';autoLineup();let conf=fdRoleConfig(c),slots=formationMap[S.formation],players=roster(c.id).sort((a,b)=>b.ability-a.ability);
 let opts=(vals,value)=>vals.map(([k,v])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+esc(v)+'</option>').join('');
 return '<h2>Roller, görevler ve duran toplar</h2><p class="muted">Her taktik pozisyonuna özel rol ve görev belirle. En iyi kadro seçimi oyuncunun rol için gereken özelliklerini de değerlendirir. Bu puanlar oyun içi tahminlerdir.</p>'+'<div class="card"><h3>Takım talimatları</h3><div class="toolbar">'+[['build','Pas tarzı',[['short','Kısa pas'],['mixed','Karma'],['direct','Direkt']]],['line','Savunma çizgisi',[['deep','Derin'],['normal','Normal'],['high','Önde']]],['tackle','Müdahale',[['easy','Temkinli'],['normal','Normal'],['hard','Sert']]]].map(([k,n,vs])=>'<label>'+n+' <select onchange="fdSetTeam(\''+k+'\',this.value)">'+opts(vs,conf.team[k])+'</select></label>').join('')+'</div></div><h3>'+S.formation+' · Pozisyon rolleri</h3>'+table(['Mevki','Futbolcu','Rol','Görev','Role uygunluk'],slots.map((pos,i)=>{let p=playerById(S.lineup[i]),x=fdSlotRole(c,S.formation,i,pos);return {cells:[pos,p?'<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>':'Boş','<select onchange="fdSetRole('+i+',\'role\',this.value)">'+opts(Object.entries(fdRoleDefs).filter(([k,r])=>r.pos.includes(pos)).map(([k,r])=>[k,r.name]),x.role)+'</select>','<select onchange="fdSetRole('+i+',\'duty\',this.value)">'+opts(Object.entries(fdDutyName),x.duty)+'</select>',p?fdRoleFit(p,x.role)+'/100':'—']}}))+'<div class="card"><h3>Kaptan ve duran toplar</h3>'+[['captain','Kaptan'],['penalty','Penaltı'],['freekick','Serbest vuruş'],['corner','Korner']].map(([k,n])=>'<label>'+n+' <select onchange="fdSetPiece(\''+k+'\',this.value)">'+opts([['0','Otomatik'],...players.map(p=>[String(p.id),p.name])],String(conf.setpieces[k]||0))+'</select></label>').join('')+'</div><details class="card fd-optional-detail"><summary>Gelişmiş taktik analizleri ve kayıtlı planlar</summary>'+fdPhilosophyPanel(c)+fdRolePlanPanel(c)+fdTacticArchivePanel(c)+fdTacticalBalancePanel(c,slots)+fdFamiliarityPanel(c)+fdPriorityPanel(c)+'</details>';
}
const fdRoleProfile=playerProfile;
playerProfile=function(id){fdRoleProfile(id);let p=playerById(id);if(!p)return;let roles=Object.entries(fdRoleDefs).map(([k,r])=>({name:r.name,fit:fdRoleFit(p,k)})).sort((a,b)=>b.fit-a.fit).slice(0,5);$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Rol uygunluğu</h3>'+table(['Rol','Uyum'],roles.map(r=>({cells:[esc(r.name),r.fit+'/100']})))+'</div>')};
// Duty-specific suitability is a small selection modifier, not a replacement for ability.
function fdDutyFit(p,duty){
 const keys=({attack:['Topsuz alan','Hızlanma','Bitiricilik'],defend:['Pozisyon alma','Konsantrasyon','Top kapma'],support:['Pas','Takım oyunu','Karar alma']})[duty];
 if(!p||!keys||p.pos==='GK')return 50;
 return keys.reduce((sum,key)=>sum+(Number.isFinite(p.attrs?.[key])?clamp(p.attrs[key],1,20):10),0)/keys.length*5;
}
function fdRoleGrade(c,p,pos,i,formation,mode){let baseline=fdGrade(p,pos,mode);if(!p||baseline<0)return baseline;let r=fdSlotRole(c,formation,i,pos);return baseline+(fdRoleFit(p,r.role)-p.ability)*.12+(fdDutyFit(p,r.duty)-50)*.08}
function fdMatchRole(s,p){let i=s.line.indexOf(p.id),pos=s.slots[i]||p.pos;return s.roles?.[i]||{role:fdRoleDefault[pos]||'BBM',duty:'support'}}
function fdRoleEffect(s,p,k){let x=fdMatchRole(s,p),r=fdRoleDefs[x.role]||fdRoleDefs.BBM;let duty=x.duty==='attack'?(k==='shot'?1.22:k==='defend'?.85:k==='work'?1.13:1.05):x.duty==='defend'?(k==='shot'?.70:k==='defend'?1.18:k==='work'?.95:.9):1;return r[k]*duty}
function fdPreferredActive(active,ids){for(const id of Array.isArray(ids)?ids:[]){const p=active.find(q=>q.id===id);if(p)return p}return null}
function fdSetPiecePlayer(s,k){let active=fdActive(s).filter(p=>p.pos!=='GK'),preferred=s.setpieces?.[k];return fdPreferredActive(active,s.priorities?.[k])||active.find(p=>p.id===preferred)||active.sort((a,b)=>(k==='penalty'?b.finishing-a.finishing:(b.setpiece||b.passing)-(a.setpiece||a.passing)))[0]||null}
function fdMatchCaptain(s){const active=fdActive(s);return fdPreferredActive(active,s.priorities?.captain)||active.find(p=>p.id===s.captain)||active.slice().sort((a,b)=>(b.leadership??10)-(a.leadership??10)||a.id-b.id)[0]||null}
const fdRoleMatchSide=fdMatchSide;
fdMatchSide=function(c,home,rival=null){let s=fdRoleMatchSide(c,home,rival);s.roles=s.slots.map((pos,i)=>fdSlotRole(c,s.formation,i,pos));s.setpieces={...(c.fdTacticalRoles?.setpieces||{})};s.captain=s.line.includes(s.setpieces.captain)?s.setpieces.captain:s.line.filter(Boolean).sort((a,b)=>(playerById(b)?.attrs?.Liderlik||10)-(playerById(a)?.attrs?.Liderlik||10))[0];s.leadership=playerById(s.captain)?.attrs?.Liderlik||10;if(!S.fdShared&&s.mine&&c.fdTacticalRoles?.priorities){s.priorities=Object.fromEntries(fdPriorityKeys.map(k=>[k,fdPriorityNormalize(c.fdTacticalRoles.priorities[k],roster(c.id),c.id,k)]));for(const p of Object.values(s.players))p.leadership=playerById(p.id)?.attrs?.Liderlik||10;const captain=fdMatchCaptain(s);if(captain){s.captain=captain.id;s.leadership=captain.leadership}}s.team={build:'mixed',line:'normal',tackle:'normal',...(c.fdTacticalRoles?.team||{})};return s};
function fdStatInit(s){for(let k of ['passes','completed','tackles','saves','offsides','penalties','freeKicks'])s[k]=s[k]||0}
function fdRoleMinute(m,attack,defend){
 fdStatInit(attack);fdStatInit(defend);let active=fdActive(attack),opponents=fdActive(defend);if(!active.length)return;
 let style=attack.team?.build||'mixed',line=defend.team?.line||'normal',tack=defend.team?.tackle||'normal';
 let passer=fdWeighted(active,p=>(p.passing+3)*fdRoleEffect(attack,p,'create'));attack.fdLastPasser=passer.id;let attempts=style==='short'?rnd(6,12):style==='direct'?rnd(2,6):rnd(4,9);
 if(m.telemetry){m.fdChain=fdMinuteBuildup(m,attack,active,passer,attempts)}
 else{
  let accuracy=clamp(.65+(passer.passing-10)*.012+(style==='short'?.07:style==='direct'?-.08:0),.45,.95);attack.passes+=attempts;passer.passes=(passer.passes||0)+attempts;
  for(let i=0;i<attempts;i++)if(Math.random()<accuracy){attack.completed++;passer.completed=(passer.completed||0)+1}
 }
 if(opponents.length&&Math.random()<.27+(tack==='hard'?.07:tack==='easy'?-.05:0)){defend.tackles++;let t=fdWeighted(opponents,p=>fdRoleEffect(defend,p,'defend')*(p.tackling||10)*(m.telemetry?fdPressDecision(p):1));t.tackles=(t.tackles||0)+1}
 if(!m.telemetry&&!m.fdChain?.turnover&&Math.random()<.025+(line==='high'?.035:line==='deep'?-.01:0)){attack.offsides++;if(m.interactive)fdEvent(m,attack,'offside',null,'Ofsayt');return true}return false;
}
function fdRoleChance(s){let active=fdActive(s);return active.length?active.reduce((n,p)=>n+fdRoleEffect(s,p,'create'),0)/active.length:0}
function fdRoleDefense(s){let active=fdActive(s);return active.length?active.reduce((n,p)=>n+fdRoleEffect(s,p,'defend'),0)/active.length:0}
function fdSetPieceAttempt(m,s,defend,kind){
 let taker=fdSetPiecePlayer(s,kind);if(!taker)return;let shooter=kind==='corner'?fdWeighted(fdActive(s).filter(p=>p.pos!=='GK'&&p.id!==taker.id),p=>p.heading||10)||taker:taker;
 fdStatInit(s);fdStatInit(defend);let skill=taker.setpiece||taker.passing,chance=kind==='penalty'?clamp(.70+(taker.finishing-10)*.014,.54,.86):kind==='corner'?clamp(.07+(skill-10)*.003+(shooter.heading-10||0)*.003,.025,.16):clamp(.065+(skill-10)*.004,.025,.14);
 if(kind==='penalty')s.penalties++;else if(kind==='freekick')s.freeKicks++;s.shots++;shooter.shots=(shooter.shots||0)+1;s.xg+=chance;let goal=Math.random()<chance,on=goal||Math.random()<.55;if(on){s.onTarget++;shooter.onTarget=(shooter.onTarget||0)+1}
 if(!S.fdShared)fdRecordShot(m,s,shooter,kind==='corner'&&taker.id!==shooter.id?taker:null,kind,chance,on,goal);
 if(goal){s.goals++;shooter.goals++;if(kind==='corner'&&taker.id!==shooter.id)taker.assists++;if(m.interactive)m.visual={team:s.id,x:s.home?98:2,y:50,kind:'goal'};fdEvent(m,s,'goal',shooter,kind==='penalty'?'Penaltı golü':kind==='corner'?'Korner: '+taker.name:'Serbest vuruş golü')}
 else{let keeper=fdActive(defend).find(x=>x.pos==='GK');if(on&&keeper){defend.saves++;keeper.saves=(keeper.saves||0)+1}fdEvent(m,s,kind==='penalty'?'penalty':kind==='corner'?'corner':'freekick',shooter,on?'İsabetli, gol olmadı':'Dışarı')}
}
const fdRoleReport=fdMatchReport;
fdMatchReport=function(i){fdRoleReport(i);let r=S.fdMatchReports?.[i],d=r?.detail;if(!d)return;let a=d.sides[0],b=d.sides[1];$('modalContent').insertAdjacentHTML('beforeend','<h3>Pas, savunma ve duran top analizi</h3>'+table(['İstatistik',esc(club(r.a)?.name),esc(club(r.b)?.name)],[['Pas denemesi','passes'],['Başarılı pas','completed'],['Top kapma','tackles'],['Kurtarış','saves'],['Ofsayt','offsides'],['Penaltı','penalties'],['Direkt serbest vuruş','freeKicks']].map(([n,k])=>({cells:[n,a[k]??'—',b[k]??'—']}))))};

const fdMarketAdvanced={status:'all',age:0,ability:0,potential:0,nat:'',affordable:false};
function fdMarketSet(k,v){if(k==='status'&&['all','free','expiring','bosman','loan','listed'].includes(v))fdMarketAdvanced[k]=v;else if(['age','ability','potential'].includes(k))fdMarketAdvanced[k]=clamp(Number(v)||0,0,100);else if(k==='nat')fdMarketAdvanced.nat=String(v);else if(k==='affordable')fdMarketAdvanced.affordable=!!v;else return;marketPage=0;render()}
function fdMarketResetState(){Object.assign(fdMarketAdvanced,{status:'all',age:0,ability:0,potential:0,nat:'',affordable:false});filter='';marketCountry='';marketPos='';marketMax=0;marketPage=0;marketSort='value';fdMarketPageSize=50}
function fdMarketReset(){fdMarketResetState();render()}
function fdMarketEligible(p,c){
 const f=fdMarketAdvanced,d=S.fdDeals||{pre:[],loans:[],shortlist:[],reports:[],installments:[]};
 if(f.age&&p.age>f.age||f.ability&&p.ability<f.ability||f.potential&&p.potential<f.potential||f.nat&&p.nat!==f.nat)return false;
 if(f.status==='free'&&p.club||f.status==='expiring'&&(!p.club||fdContractMonths(p)>12)||f.status==='bosman'&&!fdCanPre(p,c)||f.status==='loan'&&(!p.club||p.contract<=1||d.loans.some(x=>x.player===p.id))||f.status==='listed'&&!d.shortlist.includes(p.id))return false;
 if(f.affordable){let wage=Math.max(800,Math.round(p.wage*1.2/100)*100),fee=f.status==='bosman'?0:f.status==='loan'?Math.round(p.value*.05/1000)*1000:asking(p);if(!fdDealCheck(c,fee,f.status==='loan'?Math.max(800,Math.round(p.wage*.6/100)*100):wage)||willingness(p,c,wage)<52)return false}
 return true;
}
function fdMarketAdvancedHTML(){let f=fdMarketAdvanced,nations=[...new Set(S.players.map(p=>p.nat).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));return '<div class="card"><h3>Ayrıntılı transfer araması</h3><div class="toolbar"><label>Sözleşme / transfer türü <select name="status">'+[['all','Tüm oyuncular'],['free','Serbest oyuncular'],['expiring','12 ay içinde sözleşmesi bitenler'],['bosman','Ön sözleşmeye uygun (Bosman)'],['loan','Kiralık görüşmesine uygun'],['listed','Takip listem']].map(([k,v])=>'<option value="'+k+'" '+(k===f.status?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Uyruk <select name="nat"><option value="">Tümü</option>'+nations.map(x=>'<option '+(x===f.nat?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'+[['age','Azami yaş'],['ability','Asgari yetenek'],['potential','Asgari potansiyel']].map(([k,n])=>'<label>'+n+' <input name="'+k+'" type="number" min="0" max="100" value="'+(f[k]||'')+'" placeholder="Sınır yok"></label>').join('')+'<label><input name="affordable" type="checkbox" '+(f.affordable?'checked':'')+'> Mali açıdan erişilebilir / istekli</label></div><small>Ön sözleşme ve kiralama uygunluğu mevcut oyun kurallarına göre hesaplanır. Erişilebilirlik kesin transfer garantisi değildir.</small></div>'}

const fdV11Profile=playerProfile;
playerProfile=function(id){fdV11Profile(id);let p=playerById(id);if(!p)return;$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Ayrıntılı sezon performansı (v1.1 maçları)</h3><p>Pas: '+(p.fdCompleted||0)+' / '+(p.fdPasses||0)+' · Şut: '+(p.fdShots||0)+' · İsabet: '+(p.fdOnTarget||0)+' · Top kapma: '+(p.fdTackles||0)+' · Kurtarış: '+(p.fdSaves||0)+'</p></div>')};
const fdV11End=endSeason;
endSeason=function(){fdV11End();for(let p of S.players)for(let k of ['fdCompleted','fdPasses','fdShots','fdOnTarget','fdTackles','fdSaves','fdXg','fdXa','fdRatingSum','fdRatingGames'])if(p[k])p[k]=0};
