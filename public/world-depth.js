'use strict';
// V1.0 visual match view. Locations are schematic, not tracked player coordinates.
let fdAutoTimer=null,fdAutoSpeed=850;
function fdStopAuto(){if(fdAutoTimer!==null){clearInterval(fdAutoTimer);fdAutoTimer=null}}
function fdToggleAuto(){if(!fdLive||fdLive.finished)return;if(fdAutoTimer!==null){fdStopAuto();fdLiveRender();return}fdAutoTimer=setInterval(()=>{if(!fdLive||fdLive.finished){fdStopAuto();return}fdLiveStep(1);if(fdLive?.minute===45||fdLive?.finished){fdStopAuto();fdLiveRender()}},fdAutoSpeed);fdLiveRender()}
function fdSetAutoSpeed(v){let n=Number(v);if(![350,850,1600].includes(n))return;let running=fdAutoTimer!==null;fdStopAuto();fdAutoSpeed=n;if(running)fdToggleAuto();else fdLiveRender()}
function fdPitchXY(side,i){let pos=side.slots[i],all=side.slots.map((v,j)=>v===pos?j:-1).filter(j=>j>=0),k=all.indexOf(i),spread=(k-(all.length-1)/2)*19;let row={GK:[6,50],LB:[21,13],CB:[18,50],RB:[21,87],DM:[33,50],LM:[42,13],CM:[43,50],RM:[42,87],AM:[55,50],LW:[57,13],ST:[62,50],RW:[57,87]}[pos]||[40,50];let x=row[0],y=row[1]+spread;if(side.home===false){x=100-x;y=100-y}return [x,clamp(y,7,93)]}
function fdVisualPitch(m){
 let [a,b]=m.sides,points=[];
 for(let s of m.sides)s.line.forEach((id,i)=>{let p=s.players[id];if(!p||p.red||p.injury)return;let [x,y]=fdPitchXY(s,i);let shift=m.visual?.team===s.id?4:-3;x=clamp(x+(s.home?shift:-shift),4,96);let color=s.home?'#f2d760':'#b7d9f8';points.push('<g transform="translate('+x+' '+y+')"><circle r="2.55" fill="'+color+'" stroke="#182f26" stroke-width=".65"/><text y=".95" text-anchor="middle" fill="#132619" font-size="2.3" font-weight="800">'+(i+1)+'</text><title>'+esc(p.name)+' · '+esc(s.slots[i])+' · %'+Math.round(p.fitness)+'</title></g>')});
 let v=m.visual||{x:50,y:50,kind:'kickoff'},ball='<circle class="fd-ball-halo" cx="'+v.x+'" cy="'+v.y+'" r="3.7" fill="none" stroke="#fff" stroke-width=".45" opacity=".65"/><circle cx="'+v.x+'" cy="'+v.y+'" r="1.25" fill="white" stroke="#172b22" stroke-width=".35"/>';
 let zone=v.team===a.id?a.name:v.team===b.id?b.name:'Başlama';let kind=({kickoff:'Başlama',possession:'Topa sahip olma',shot:'Şut',goal:'Gol'})[v.kind]||'Oyun';
 return '<div class="card fd-visual-card fd-studio-pitch" data-event="'+esc(v.kind)+'"><div class="fd-visual-head"><b>2D maç sahası</b><small>'+esc(zone)+' · '+kind+'</small></div><svg class="fd-live-pitch" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Şematik maç sahası"><rect width="100" height="100" fill="#245940"/>'+Array.from({length:10},(_,i)=>'<rect x="'+i*10+'" width="10" height="100" fill="'+(i%2?'#ffffff':'#000000')+'" opacity=".035"/>').join('')+'<g fill="none" stroke="#b6d4bf" stroke-width=".4"><rect x="2" y="3" width="96" height="94"/><path d="M50 3V97 M2 25H16V75H2 M98 25H84V75H98 M2 39H7V61H2 M98 39H93V61H98"/><ellipse cx="50" cy="50" rx="9" ry="15"/></g>'+points.join('')+ball+'</svg><p><span style="color:#f2d760">●</span> '+esc(a.name)+' <span style="color:#b7d9f8">●</span> '+esc(b.name)+' · <small>Temsili konumlar; gerçek top veya oyuncu takip verisi değil.</small></p></div>';
}
function fdAutoControls(m){if(m.finished)return '';return '<div class="toolbar"><button class="primary" onclick="fdToggleAuto()">'+(fdAutoTimer===null?'▶ Otomatik oynat':'Ⅱ Duraklat')+'</button><label>Maç hızı <select onchange="fdSetAutoSpeed(this.value)">'+[[1600,'Yavaş'],[850,'Normal'],[350,'Hızlı']].map(([v,t])=>'<option value="'+v+'" '+(v===fdAutoSpeed?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div>'}
const fdV10Step=fdLiveStep;
fdLiveStep=function(n){fdV10Step(n);if(!fdLive||fdLive.finished||fdLive.minute===45)fdStopAuto()};
const fdV10Cancel=fdLiveCancel,fdV10Finish=fdLiveFinish;
fdLiveCancel=function(){fdStopAuto();fdV10Cancel()};
fdLiveFinish=function(){fdStopAuto();fdV10Finish()};
const fdV10Sub=fdLiveSub;
fdLiveSub=function(){fdStopAuto();fdV10Sub()};
function fdWorldAwards(){return S.fdAwards||(S.fdAwards=[])}
function fdAwardEntry(p){return p?{id:p.id,name:p.name,club:club(p.club)?.name||'Serbest',goals:p.goals||0,assists:p.fdAssists||0,apps:p.apps||0,form:Number((p.form||0).toFixed(2)),ability:p.ability}:null}
function fdAwardSeason(){
 const eligible=S.players.filter(p=>p.apps>=10),best=eligible.slice().sort((a,b)=>(b.form+b.goals*.04+(b.fdAssists||0)*.035)-(a.form+a.goals*.04+(a.fdAssists||0)*.035)||b.apps-a.apps)[0];
 let scorer=eligible.slice().sort((a,b)=>b.goals-a.goals||a.apps-b.apps)[0],creator=eligible.slice().sort((a,b)=>(b.fdAssists||0)-(a.fdAssists||0)||a.apps-b.apps)[0],young=eligible.filter(p=>p.age<=21).sort((a,b)=>b.form-a.form||b.ability-a.ability)[0];
 if(eligible.length){fdWorldAwards().unshift({year:S.year,best:fdAwardEntry(best),scorer:fdAwardEntry(scorer),creator:fdAwardEntry(creator),young:fdAwardEntry(young)});if(best)log('Sezonun futbolcusu (oyun ödülü): '+best.name)}
}
function fdRecordsPage(){
 let c=me(),country=window.fdRecordCountry||c?.country||'Türkiye',tier=Number(window.fdRecordTier||1),leagueClubs=S.clubs.filter(x=>x.country===country&&x.tier===tier),ids=new Set(leagueClubs.map(x=>x.id)),players=S.players.filter(p=>ids.has(p.club));
 let category=window.fdRecordCategory||'goals',sorter=category==='assists'?(a,b)=>(b.fdAssists||0)-(a.fdAssists||0):category==='form'?(a,b)=>b.form-a.form:category==='minutes'?(a,b)=>(b.fdMinutes||0)-(a.fdMinutes||0):(a,b)=>b.goals-a.goals;
 let rows=players.filter(p=>p.apps>0).sort(sorter).slice(0,50);let awards=fdWorldAwards();
 return '<h2>İstatistikler ve futbol tarihi</h2><p class="muted">Futbolcu sıralamaları mevcut kulüplerine göre gösterilir ve bu sezondaki tüm kulüp turnuvalarını kapsar. Ödüller oyun içinde hesaplanır; resmi ödüller değildir.</p><div class="toolbar"><label>Ülke <select onchange="window.fdRecordCountry=this.value;window.fdRecordTier=1;render()">'+[...new Set(S.clubs.map(x=>x.country))].sort((a,b)=>a.localeCompare(b,'tr')).map(x=>'<option '+(x===country?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label><label>Kademe <select onchange="window.fdRecordTier=this.value;render()">'+[...new Set(S.clubs.filter(x=>x.country===country).map(x=>x.tier))].sort().map(x=>'<option '+(x===tier?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Sıralama <select onchange="window.fdRecordCategory=this.value;render()">'+[['goals','Goller'],['assists','Asistler'],['form','Form'],['minutes','Dakika']].map(([k,v])=>'<option value="'+k+'" '+(k===category?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div>'+table(['#','Futbolcu','Kulüp','Maç','Gol','Asist','Form','Dakika'],rows.map((p,i)=>({cells:[i+1,'<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(club(p.club)?.name||'Serbest'),p.apps,p.goals,p.fdAssists||0,p.form.toFixed(1),p.fdMinutes||0]})))+'<h3>Yıllık ödüller</h3>'+table(['Sezon','Sezonun oyuncusu','Gol kralı','Asist lideri','Genç oyuncu'],awards.map(x=>({cells:[x.year,...['best','scorer','creator','young'].map(k=>x[k]?esc(x[k].name)+' · '+esc(x[k].club):'—')]})))+'<h3>Emekli oyuncu arşivi</h3>'+table(['Futbolcu','Uyruk','Emeklilik','Kariyer maçı','Gol','Asist'],(S.fdRetired||[]).slice().sort((a,b)=>b.apps-a.apps).slice(0,100).map(x=>({cells:[esc(x.name),esc(x.nat),x.year,x.apps,x.goals,x.assists]})))+'<p class="muted">Arşivde uzun kariyerli veya yüksek yetenekli emekli oyuncuların özetleri saklanır.</p>';
}
const fdAwardEnd=endSeason;
endSeason=function(){fdAwardSeason();let old=S.players.slice(),year=S.year;fdAwardEnd();let remaining=new Set(S.players.map(p=>p.id)),retired=S.fdRetired||(S.fdRetired=[]);for(let p of old){if(remaining.has(p.id)||!p.retired)continue;let apps=p.careerTotals?.apps||0;if(apps>=100||p.ability>=80){retired.push({id:p.id,name:p.name,nat:p.nat,year,apps,goals:p.careerTotals?.goals||0,assists:(p.fdCareerAssists||0)+(p.fdAssists||0),ability:p.ability})}}};

function fdCareerPath(uid,slot){if(typeof uid!=='string'||!uid||/[.#$\[\]/]/.test(uid)||![1,2,3].includes(slot))throw Error('Geçersiz kariyer yolu');return 'users/'+uid+(slot===1?'/career':'/careerSlots/slot'+slot)}

/* Match Studio — view state and audio are device-local; no career data or RNG changes. */
const fdStudioMajor=new Set(['goal','red','injury','penalty','half']);
function fdStudioImportant(events,from){return events.slice(from).some(e=>fdStudioMajor.has(e.kind))}
function fdStudioNextBoundary(minute){return Math.min(minute<45?45:90,minute+15)}
function fdStudioRows(s,other){
 return s.line.map((id,i)=>{const p=s.players[id];return {slot:i,id,name:p?.name||'Boş',pos:s.slots[i],fitness:p?Math.round(p.fitness):0,minutes:p?.minutes||0,rating:p?fdMatchRating(p,s.goals-other.goals):null,goals:p?.goals||0,assists:p?.assists||0,yellow:p?.yellow||0,red:!!p?.red,injury:!!p?.injury,fit:p?Math.round(fit(s.slots[i],p)*100):0}});
}
function fdStudioRisk(r){return r.red?'Kırmızı kart':r.injury?'Sakatlık':!r.id?'Boş':r.fitness<60?'Kritik kondisyon':r.yellow?'Sarı kart':r.fitness<75?'Yorgun':'Hazır'}
function fdStudioShare(a,b){return a+b>0?Math.round(a/(a+b)*100):50}
let fdStudioView={match:null,events:0,filter:'all',audio:false,volume:.35,ctx:null};
try{const q=JSON.parse(localStorage.getItem('fd27-sound-v1')||'null');if(q){fdStudioView.audio=q.enabled===true;fdStudioView.volume=Number.isFinite(q.volume)?Math.max(0,Math.min(1,q.volume)):.35}}catch{}
function fdStudioAudioSave(){try{localStorage.setItem('fd27-sound-v1',JSON.stringify({enabled:fdStudioView.audio,volume:fdStudioView.volume}))}catch{}}
function fdStudioUnlock(){
 if(!fdStudioView.audio)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 if(!fdStudioView.ctx)fdStudioView.ctx=new C();if(fdStudioView.ctx.state==='suspended')fdStudioView.ctx.resume()?.catch(()=>{});
 }catch{}
}
function fdStudioToggleSound(){fdStudioView.audio=!fdStudioView.audio;fdStudioAudioSave();fdStudioUnlock();if(fdLive)fdLiveRender()}
function fdStudioVolume(v){const n=Number(v);if(!Number.isFinite(n))return;fdStudioView.volume=Math.max(0,Math.min(1,n/100));fdStudioAudioSave();fdStudioUnlock()}
function fdStudioTone(kind){
 const c=fdStudioView.ctx;if(!fdStudioView.audio||!c||c.state!=='running'||document.hidden||fdStudioView.volume<=0)return;
 try{const notes=kind==='goal'?[392,523,659]:kind==='red'?[220,165]:kind==='half'?[880,660]:kind==='injury'?[330,262]:[660];
 notes.forEach((hz,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.105;o.type='sine';o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,.085*fdStudioView.volume),t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+.16);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.18);o.onended=()=>{o.disconnect();g.disconnect()}});
 }catch{}
}
function fdStudioSync(m){
 if(fdStudioView.match!==m){fdStudioView.match=m;fdStudioView.events=m.events.length;fdStudioView.filter='all';return}
 const added=m.events.slice(fdStudioView.events);fdStudioView.events=m.events.length;
 const signal=['goal','red','injury','penalty','half'].find(k=>added.some(e=>e.kind===k));if(signal)fdStudioTone(signal);
}
function fdStudioHighlight(){
 const m=fdLive;if(!m||m.finished)return;fdStopAuto();fdStudioUnlock();
 const from=m.events.length,end=fdStudioNextBoundary(m.minute);
 while(m.minute<end&&!m.finished){fdRunMatch(m,m.minute+1);if(fdStudioImportant(m.events,from))break}
 fdLiveRender();
}
function fdStudioSetFilter(v){if(!['all','major','goals','cards'].includes(v)||!fdLive)return;fdStudioView.filter=v;fdLiveRender()}
function fdStudioEvents(m,filter){
 return m.events.filter(e=>filter==='all'||filter==='major'&&fdStudioMajor.has(e.kind)||filter==='goals'&&e.kind==='goal'||filter==='cards'&&['red','yellow'].includes(e.kind)).slice(-20).reverse()
}
function fdStudioEventName(k){return ({goal:'Gol',yellow:'Sarı kart',red:'Kırmızı kart',sub:'Değişiklik',injury:'Sakatlık',half:'Devre arası',corner:'Korner',tactic:'Taktik değişikliği',offside:'Ofsayt',penalty:'Penaltı',freekick:'Frikik'})[k]||'Olay'}
function fdStudioEventPanel(m){
 const events=fdStudioEvents(m,fdStudioView.filter);
 return '<section class="card fd-studio-events"><div class="fd-section-top"><div><div class="fd-elite-eyebrow">MAÇ AKIŞI</div><h3>Olaylar</h3></div><select aria-label="Maç olaylarını filtrele" onchange="fdStudioSetFilter(this.value)">'+[['all','Tümü'],['major','Önemli olaylar'],['goals','Goller'],['cards','Kartlar']].map(([k,t])=>'<option value="'+k+'" '+(fdStudioView.filter===k?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'+(events.length?events.map(e=>'<div class="fd-studio-event" data-kind="'+esc(e.kind)+'"><strong>'+e.minute+'′</strong><span><b>'+esc(fdStudioEventName(e.kind))+'</b><small>'+esc(m.sides.find(s=>s.id===e.team)?.name||'')+' · '+esc([e.player,e.detail].filter(Boolean).join(' · '))+'</small></span></div>').join(''):'<p class="muted">Bu filtrede henüz olay yok.</p>')+'</section>';
}
function fdStudioSelectOut(i){
 if(!fdLive||fdLive.finished)return;fdStopAuto();fdLiveRender();
 const el=$('fdSubOut');if(el){el.value=String(i);el.focus?.();el.scrollIntoView?.({block:'center'})}
}
function fdStudioSquad(m){
 const s=m.sides.find(x=>x.mine),other=m.sides.find(x=>x!==s);if(!s||!other)return '';
 const rows=fdStudioRows(s,other);
 return '<section class="card fd-studio-squad"><div class="fd-section-top"><div><div class="fd-elite-eyebrow">KARAR DESTEK</div><h3>Canlı oyuncu performansı</h3></div><small>'+s.subs+'/'+(s.subLimit||5)+' değişiklik</small></div><p>Maç puanı anlık hesaplanır; nihai puan değildir. Kart, sakatlık, kondisyon ve mevki uyumu gerçek maç durumundan alınır.</p>'+table(['Oyuncu','Mevki','Kondisyon','Puan','G/A','Uyum','Durum',''],rows.map(r=>({cells:[esc(r.name),esc(r.pos),'<div class="fd-live-fitness"><span class="'+(r.fitness<60?'bad':r.fitness<75?'warn':'good')+'">%'+r.fitness+'</span><progress max="100" value="'+r.fitness+'"></progress></div>',r.rating===null?'—':r.rating.toFixed(1),r.goals+'/'+r.assists,r.fit+'%',esc(fdStudioRisk(r)),!m.finished&&r.id&&!r.red?'<button onclick="fdStudioSelectOut('+r.slot+')">Değiştir</button>':'—']})))+'</section>';
}
function fdStudioStats(m){
 const [a,b]=m.sides,rows=[['Topa sahip olma',a.possession,b.possession,true],['Şut',a.shots,b.shots],['İsabetli şut',a.onTarget,b.onTarget],['xG',a.xg,b.xg,false,true],['Korner',a.corners,b.corners],['Faul',a.fouls,b.fouls]];
 return '<section class="card fd-studio-stats"><h3>Maç dengesi</h3><div class="fd-studio-stat-head"><b>'+esc(a.name)+'</b><b>'+esc(b.name)+'</b></div>'+rows.map(([name,x,y,pct,decimal])=>{const share=fdStudioShare(x,y),shown=v=>decimal?v.toFixed(2):String(v);return '<div class="fd-studio-stat"><div><b>'+(pct?share+'%':shown(x))+'</b><small>'+name+'</small><b>'+(pct?100-share+'%':shown(y))+'</b></div><div class="fd-studio-stat-bar"><span style="width:'+share+'%"></span><span style="width:'+(100-share)+'%"></span></div></div>'}).join('')+'</section>';
}
function fdStudioControls(m){
 return '<div class="fd-studio-controls"><button onclick="fdStudioToggleSound()" aria-pressed="'+fdStudioView.audio+'">'+(fdStudioView.audio?'Ses açık':'Ses kapalı')+'</button><label>Ses <input aria-label="Maç sesi düzeyi" type="range" min="0" max="100" step="5" value="'+Math.round(fdStudioView.volume*100)+'" onchange="fdStudioVolume(this.value)"></label>'+(!m.finished?'<button onclick="fdStudioHighlight()">Sonraki önemli olay · en çok 15 dk</button>':'')+'<small>Sesler sentetik bildirimlerdir; tarayıcı etkileşiminden sonra etkinleşir.</small></div>';
}
const fdStudioRenderBefore=fdLiveRender;
fdLiveRender=function(){
 const m=fdLive;if(!m)return;const el=$('modalContent'),same=fdStudioView.match===m;
 const scroll=same?el.scrollTop||0:0,priorOut=same?$('fdSubOut')?.value:null,priorIn=same?$('fdSubIn')?.value:null;
 fdStudioSync(m);fdStudioRenderBefore();
 if(same){for(const [id,value] of [['fdSubOut',priorOut],['fdSubIn',priorIn]]){const input=$(id);if(input&&value!==null&&value!==undefined&&Array.from(input.options||[]).some(o=>o.value===value))input.value=value}}
 if(Number.isFinite(scroll))el.scrollTop=scroll;
};
