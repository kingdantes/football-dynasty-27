'use strict';
// V1.0 visual match view. Locations are schematic, not tracked player coordinates.
let fdAutoTimer=null,fdAutoSpeed=850,fdAutoPauseMode='off',fdAutoPauseNotice='';
let fdWatchMode='full',fdWatchDue=null,fdWatchSample=null,fdWatchFrames=0,fdWatchFps=null,fdWatchDelay=850;
function fdWatchImportant(m,from){
 if(!m)return false;
 const events=Array.isArray(m.events)?m.events.slice(Math.max(0,from)):[]; 
 return events.some(e=>['goal','red','yellow','injury','penalty','freekick','corner','sub','half'].includes(e.kind))||['goal','shot'].includes(m.visual?.kind);
}
function fdWatchPacing(mode,speed,important){
 const safe=[180,350,850,1600,3000,6000,12000].includes(speed)?speed:850;
 return mode==='highlights'?(important?Math.max(1000,Math.min(6000,safe*1.5)):Math.max(100,Math.min(220,Math.round(safe*.24)))):safe;
}
// A stalled frame never consumes several match minutes at once.
function fdWatchDeadline(now,delay){return now+Math.max(1,delay)}
function fdWatchFrameRate(frames,elapsed){return Number.isFinite(elapsed)&&elapsed>=1000&&frames>0?Math.round(frames*1000/elapsed):null}
function fdWatchMeter(){
 const node=$('fdWatchFps');if(node)node.textContent=fdAutoTimer===null?'Duraklatıldı':fdWatchFps===null?'Ölçülüyor…':fdWatchFps+' FPS (tarayıcı)';
}
function fdStopAuto(){fdStopFlight(true);if(fdAutoTimer!==null){cancelAnimationFrame(fdAutoTimer);fdAutoTimer=null}fdWatchDue=null;fdWatchSample=null;fdWatchFrames=0;fdWatchFps=null;fdWatchMeter()}
function fdBroadcastControlsRefresh(){const root=$('modalContent'),button=root?.querySelector('button[onclick="fdToggleAuto()"]'),notice=root?.querySelector('#fdAutoPauseNotice');if(button)button.textContent=fdAutoTimer===null?'▶ Otomatik oynat':'Ⅱ Duraklat';if(notice)notice.textContent=fdAutoPauseNotice;fdWatchMeter()}
function fdWatchFrame(now){
 if(fdAutoTimer===null)return;
 if(!fdLive||fdLive.finished||document.hidden){fdStopAuto();fdBroadcastControlsRefresh();return}
 if(fdWatchSample===null){fdWatchSample=now;fdWatchFrames=0}
 else{fdWatchFrames++;const elapsed=now-fdWatchSample,rate=fdWatchFrameRate(fdWatchFrames,elapsed);if(rate!==null){fdWatchFps=rate;fdWatchSample=now;fdWatchFrames=0;fdWatchMeter()}}
 fdSceneUpdateCarrier(now);
 if(fdWatchDue===null)fdWatchDue=fdWatchDeadline(now,fdWatchDelay);
 if(now>=fdWatchDue){fdBroadcastTick();if(fdAutoTimer===null)return;fdWatchDue=fdWatchDeadline(performance.now(),fdWatchDelay)}
 fdAutoTimer=requestAnimationFrame(fdWatchFrame);
}
function fdToggleAuto(){
 if(!fdLive||fdLive.finished)return;
 if(fdAutoTimer!==null)fdStopAuto();
 else{fdAutoPauseNotice='';fdWatchDue=null;fdWatchSample=null;fdWatchFrames=0;fdWatchFps=null;fdWatchDelay=fdWatchPacing(fdWatchMode,fdAutoSpeed,false);fdAutoTimer=requestAnimationFrame(fdWatchFrame)}
 fdBroadcastControlsRefresh();
}
function fdSetAutoSpeed(v){let n=Number(v);if(![180,350,850,1600,3000,6000,12000].includes(n))return;let running=fdAutoTimer!==null;fdStopAuto();fdAutoSpeed=n;if(running)fdToggleAuto();else fdBroadcastControlsRefresh()}
function fdSetWatchMode(v){if(!['full','highlights'].includes(v)||!fdLive)return;const running=fdAutoTimer!==null;fdStopAuto();fdWatchMode=v;if(running)fdToggleAuto();else fdBroadcastControlsRefresh()}
function fdPitchXY(side,i){let pos=side.slots[i],all=side.slots.map((v,j)=>v===pos?j:-1).filter(j=>j>=0),k=all.indexOf(i),spread=(k-(all.length-1)/2)*19;let row={GK:[6,50],LB:[21,13],CB:[18,50],RB:[21,87],DM:[33,50],LM:[42,13],CM:[43,50],RM:[42,87],AM:[55,50],LW:[57,13],ST:[62,50],RW:[57,87]}[pos]||[40,50];let x=row[0],y=row[1]+spread;if(side.home===false){x=100-x;y=100-y}return [x,clamp(y,7,93)]}
// Venue visuals reflect the existing simulated commercial model, never a real capacity claim.
function fdVenueClass(capacity){
 return capacity>=55000?'grand':capacity>=25000?'arena':capacity>=10000?'city':'local';
}
function fdVenueInfo(c){
 if(!c||!Number.isFinite(c.revenue)||c.revenue<=0)return {scene:'local',capacity:null,attendance:null,occupancy:null};
 const state=Number.isFinite(c.fdCommercial?.capacity)&&c.fdCommercial.capacity>=1000?c.fdCommercial:fdCommercialDefaults(c);
 const capacity=state.capacity,q=fdCommercialQuote(c,state);
 const attendance=Number.isFinite(q.attendance)?Math.max(0,Math.min(capacity,Math.round(q.attendance))):null;
 return {scene:fdVenueClass(capacity),capacity,attendance,occupancy:attendance===null?null:Math.round(attendance/capacity*100)};
}
// Pure fictional match-day atmosphere: independent of result RNG, device clock and actual weather.
function fdWeatherScene(m){
 const week=Math.max(1,Math.min(52,Math.floor(Number(m.week)||1)));
 const key=[m.year??0,week,m.a??m.sides?.[0]?.id??0,m.b??m.sides?.[1]?.id??0].join('|');
 let h=2166136261;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619);
 h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h>>>=0;
 const roll=h%100,wet=roll<24,sky=wet?'rain':roll<56?'cloud':'clear';
 const light=(h>>>12)%3===0?'day':(h>>>12)%3===1?'dusk':'night';
 return {sky,light,minute:(h>>>20)%2===0?'00':'30',hour:light==='day'?15:light==='dusk'?18:20,surface:wet?'wet':'dry'};
}
function fdWeatherLabel(w){return ({rain:'Yağmurlu',cloud:'Bulutlu',clear:'Açık'})[w.sky]+' · '+({day:'Gündüz',dusk:'Akşamüstü',night:'Gece'})[w.light]}
function fdWeatherLayer(w){
 if(w.sky!=='rain')return '';
 return '<g class="fd-weather-rain" aria-hidden="true" pointer-events="none" fill="none" stroke="#b8d9e9" stroke-width=".22" opacity=".28">'+Array.from({length:36},(_,i)=>{const x=3+(i*37)%114,y=2+(i*23)%74;return '<path d="M'+x+' '+y+'l-1.3 2.8"/>'}).join('')+'</g>';
}
function fdVenueBanner(m){
 const c=club(m.sides.find(s=>s.home)?.id),v=fdVenueInfo(c),w=fdWeatherScene(m),labels={local:'Yerel saha',city:'Şehir stadyumu',arena:'Büyük arena',grand:'Dev arena'};
 return '<section class="fd-venue-banner" data-venue="'+v.scene+'" data-light="'+w.light+'" data-weather="'+w.sky+'" aria-label="Temsili maç günü stadyumu"><img src="assets/stadiums/'+v.scene+'.webp" alt="" width="768" height="432" decoding="async"><div class="fd-venue-info"><small>MAÇ GÜNÜ · '+labels[v.scene]+'</small><strong>'+esc(c?.stadium||c?.name||'Ev sahibi stadyumu')+'</strong><span>'+(v.capacity===null?'Kapasite tahmini yok':v.capacity.toLocaleString('tr-TR')+' kapasite · '+(v.occupancy===null?'Doluluk bilinmiyor':'%'+v.occupancy+' tahmini doluluk'))+'</span><span class="fd-venue-weather">'+fdWeatherLabel(w)+' · '+(w.surface==='wet'?'Islak zemin':'Kuru zemin')+'</span></div><small class="fd-venue-disclaimer">TEMSİLİ MİMARİ VE HAVA · OYUN TAHMİNİ</small></section>';
}
function fdMotionCoordinates(m,s,i){
 const [x,y]=fdPitchXY(s,i),v=m.visual||{x:50,y:50},pos=s.slots[i],own=v.team===s.id,dir=s.home?1:-1;
 const bx=Number.isFinite(v.x)?v.x:50,by=Number.isFinite(v.y)?v.y:50;
 if(v.team===s.id&&v.carrier!=null&&v.carrier===s.line?.[i]&&pos!=='GK'&&['possession','shot'].includes(v.kind))return [8+clamp(bx-2*dir,3,97)*1.04,8+clamp(by,3,97)*.64];
 // The new model displays the same role-aware targets used by the pass engine.
 if(m.telemetry&&s.line?.[i]!=null&&pos!=='GK'){
  const [tx,ty]=fdRoleMovement(s,i,own,m.minute||0);
  return [8+tx*1.04,8+ty*.64];
 }
 // Anchor the goalkeeper and use slot-specific movement for outfield players.
 if(pos==='GK')return [8+clamp(x,3,97)*1.04,8+clamp(50+(by-50)*.16,32,68)*.64];
 const defense=['CB','LB','RB'].includes(pos),wide=['LB','RB','LM','RM','LW','RW'].includes(pos);
 const follow=defense?.10:.18,shift=own?(defense?4:8):(defense?-4:-6);
 const forward=s.tactic==='attack'?3:s.tactic==='defense'?-3:0;
 const phase=(m.minute||0)*.65+i*1.7+(s.home?0:Math.PI);
 const lateral=Math.sin(phase)*1.4,depth=Math.cos(phase)*1.2;
 return [8+clamp(x+dir*(shift+forward+depth)+(bx-x)*follow,3,97)*1.04,8+clamp(y+(by-y)*(wide?.09:.18)+lateral,3,97)*.64];
}
function fdVenueStands(scene,occupancy){
 const bands=scene==='grand'?4:scene==='arena'?3:scene==='city'?2:1;
 const fullness=Number.isFinite(occupancy)?occupancy/100:.55;
 const rows=[];
 for(let b=0;b<bands;b++){
  const top=1+b*1.45,bottom=79-b*1.45;
  for(const y of [top,bottom])rows.push('<rect x="2" y="'+(y-.45)+'" width="116" height=".9" rx=".2" fill="#355266"/><path d="M3 '+y+'H117" stroke="#a2b7c5" stroke-width=".52" stroke-dasharray=".35 .85" opacity="'+(.12+fullness*.72).toFixed(2)+'"/>');
 }
 return '<g aria-hidden="true">'+rows.join('')+'</g>';
}
function fdMotionTransform(x,y){return 'translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px)'}
// A moment is a presentation of recorded state, never a second simulation.
function fdMatchMoment(m){
 const minute=m.minute||0,events=m.events||[],v=m.visual||{};
 const goal=events.slice().reverse().find(e=>e.kind==='goal'&&e.minute<=minute);
 const score=(m.sides||[]).map(s=>s.goals||0).join(' – ');
 if(goal&&minute-goal.minute<=3){
  const side=(m.sides||[]).find(s=>s.id===goal.team);
  return {kind:'goal',title:'GOL · '+goal.minute+'′',detail:[goal.player,side?.name,score].filter(Boolean).join(' · '),key:'goal:'+goal.minute+':'+goal.team+':'+score};
 }
 if(!m.finished&&minute!==45&&v.kind==='shot'){
  const side=(m.sides||[]).find(s=>s.id===v.team);
  return {kind:'shot',title:'ŞUT · '+minute+'′',detail:side?.name||'Hücum',key:'shot:'+minute+':'+v.team};
 }
 return {kind:'neutral',title:m.finished?'MAÇ SONU':minute===45?'DEVRE ARASI':'MAÇ YAYINI',detail:score,key:'neutral:'+minute+':'+score};
}
function fdMomentCard(kind,title,detail,key=''){
 const safe=['goal','shot','signing','champion','neutral'].includes(kind)?kind:'neutral';
 return '<section class="fd-moment fd-moment-'+safe+'" data-moment="'+safe+'" data-moment-key="'+esc(key)+'" aria-label="Maç ve kariyer olayı"><div class="fd-moment-copy"><small>DYNASTY 27 · '+(safe==='neutral'?'CANLI':'TEMSİLİ GÖRSEL')+'</small><strong>'+esc(title)+'</strong><p>'+esc(detail)+'</p></div></section>';
}
function fdMatchMomentHTML(m){const x=fdMatchMoment(m);return fdMomentCard(x.kind,x.title,x.detail,x.key)}
function fdMomentRefresh(root,m){
 const node=root.querySelector('.fd-match-moment'),x=fdMatchMoment(m);
 if(node&&node.firstElementChild?.dataset.momentKey!==x.key)node.innerHTML=fdMomentCard(x.kind,x.title,x.detail,x.key);
}
function fdLivePalette(m){return fdMatchPalette(club(m.sides[0].id)||m.sides[0],club(m.sides[1].id)||m.sides[1])}
function fdVisualStatus(m,v){const s=m.sides.find(q=>q.id===v.team),p=s?.players?.[v.carrier];return (s?.name||'Başlama')+' · '+(({goal:'Gol',shot:'Şut',possession:'Oyun akışı',turnover:'Top kaybı'})[v.kind]||'Başlama')+(p?' · '+p.name:'')}
// View-only broadcast controls. No simulation updates or new random draws.
let fdCameraView='wide',fdPitchNames='carrier',fdFlightAnimation=null,fdFlightKey=null,fdActorAnimations=[],fdScenePlayback=null;
function fdCameraBox(mode,v){
 if(mode!=='focus')return '0 0 120 80';
 const x=8+clamp(Number.isFinite(v?.x)?v.x:50,0,100)*1.04,y=8+clamp(Number.isFinite(v?.y)?v.y:50,0,100)*.64;
 return [clamp(x-39,0,42),clamp(y-26,0,28),78,52].map(n=>n.toFixed(2)).join(' ');
}
function fdPassDisplay(m){
 const d=m.fdChain?.display;
 if(!d||d.minute!==m.minute||!Array.isArray(d.points)||d.points.length<2||d.points.length>5||!Array.isArray(d.names)||d.names.length!==d.points.length||!d.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=100)))return null;
 return {points:d.points.map(([x,y])=>[8+x*1.04,8+y*.64]),names:d.names.slice(),ids:Array.isArray(d.ids)&&d.ids.length===d.points.length&&d.ids.every(Number.isInteger)?d.ids.slice():null,team:m.fdChain.team,key:m.minute+':'+m.fdChain.team+':'+d.points.flat().join(',')};
}
function fdPitchName(p){const name=String(p?.name||'').trim().split(/\s+/).pop()||'';return Array.from(name).slice(0,14).join('')}
function fdCameraControls(){
 return '<div class="fd-camera-controls"><label>Kamera <select aria-label="Maç kamerası" onchange="fdSetCamera(this.value)"><option value="wide" '+(fdCameraView==='wide'?'selected':'')+'>Tam saha</option><option value="focus" '+(fdCameraView==='focus'?'selected':'')+'>Topa yakın</option></select></label><label>Oyuncu isimleri <select aria-label="Saha oyuncu isimleri" onchange="fdSetPitchNames(this.value)"><option value="carrier" '+(fdPitchNames==='carrier'?'selected':'')+'>Topa sahip</option><option value="all" '+(fdPitchNames==='all'?'selected':'')+'>Tümü</option><option value="none" '+(fdPitchNames==='none'?'selected':'')+'>Kapalı</option></select></label></div>';
}
function fdSetCamera(v){if(!['wide','focus'].includes(v)||!fdLive)return;fdCameraView=v;const pitch=$('modalContent').querySelector('.fd-live-pitch');if(pitch)pitch.setAttribute('viewBox',fdCameraBox(v,fdLive.visual))}
function fdSetPitchNames(v){if(!['carrier','all','none'].includes(v)||!fdLive)return;fdPitchNames=v;const stage=$('modalContent').querySelector('.fd-studio-pitch');if(stage)stage.dataset.names=v}
function fdStopFlight(freeze=false){
 fdScenePlayback=null;
 const all=[fdFlightAnimation,...fdActorAnimations].filter(Boolean);
 const positions=freeze?all.map(a=>({node:a.effect?.target,point:fdScenePoint(a.effect?.target)})):[];
 for(const a of all)a.cancel();fdFlightAnimation=null;fdActorAnimations=[];
 for(const q of positions)if(q.node&&q.point){q.node.style.transitionDuration='0ms';q.node.style.transform=fdMotionTransform(...q.point)}
}
// Read-only visual plan. Short carrying runs are reconstructed choreography,
// not newly simulated dribble statistics. Shot outcomes come from the real log.
function fdActionPlan(m,d){
 const v=m?.visual||{},shots=Array.isArray(m?.shotLog)?m.shotLog.filter(q=>q&&q.minute===m.minute&&m.sides?.some(s=>s.id===q.team)):[];
 const shot=shots.slice().reverse().find(q=>q.goal)||shots.at(-1)||null;
 const team=shot?.team??d?.team??v.team,side=m.sides?.find(s=>s.id===team);
 if(!side)return null;
 const validPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 const bound=p=>[Math.max(9,Math.min(111,p[0])),Math.max(9,Math.min(71,p[1]))];
 const dir=side.home===false?-1:1,xy=(x,y)=>[8+x*1.04,8+y*.64];
 const useChain=!!d&&d.team===team&&(!shot||shot.kind==='open')&&d.points.length>=2&&d.points.every(validPoint);
 const ids=useChain&&Array.isArray(d.ids)?d.ids:[],points=useChain?d.points.map(bound):[];
 const shotIndex=shot?m.shotLog.indexOf(shot):-1,recordedId=m.fdPresentationShots?.minute===m.minute?m.fdPresentationShots.ids?.[shotIndex]:null;
 const names=shot?Object.values(side.players||{}).filter(p=>p&&p.name===shot.player):[];
 const shooter=shot?(recordedId!=null?side.players?.[recordedId]:names.length===1?names[0]:null):null;
 const actorId=shot?(shooter?.id??null):(v.carrier??ids.at(-1)??null);
 const actorSlot=side.line?.indexOf(actorId)??-1;
 const livePoint=xy(Number.isFinite(v.x)?v.x:50,Number.isFinite(v.y)?v.y:50);
 const origin=shot&&Number.isFinite(shot.x)&&Number.isFinite(shot.y)?bound(xy(dir===1?shot.x:100-shot.x,dir===1?shot.y:100-shot.y)):bound(livePoint);
 if(!points.length&&shot)points.push(origin);
 if(!points.length&&actorSlot>=0)points.push(bound(livePoint));
 if(!points.length)return null;
 const ball=[],actors=[],add=(p,t)=>{const last=ball.at(-1);if(last&&t<=last.t)return;ball.push({p:p.slice(),t})};
 const run=(p,id,t0,t1)=>{
  const q=bound([p[0]+dir*2.6,p[1]+(40-p[1])*.045]);
  if(Number.isInteger(id))actors.push({id,from:p.slice(),to:q,t0,t1});
  return q;
 };
 const hasShot=!!shot,buildEnd=hasShot?.70:.91,n=points.length,unit=buildEnd/Math.max(1,n);
 add(points[0],0);
 for(let i=0;i<n;i++){
  const t0=i*unit,t1=(i+1)*unit,p=points[i],id=ids[i]??(i===n-1?actorId:null);
  if(i>0)add(p,t0);
  const q=run(p,id,t0,t0+unit*.42);
  add(q,t0+unit*.42);
  if(i<n-1)add(points[i+1],t1);
  else if(hasShot){add(origin,buildEnd);if(Number.isInteger(id)&&id===actorId)actors.push({id,from:q.slice(),to:origin.slice(),t0:t0+unit*.42,t1:buildEnd})}
  else add(bound(livePoint),buildEnd);
 }
 let target=bound(livePoint),outcome='possession',keeper=null;
 if(hasShot){
  const other=m.sides.find(s=>s.id!==team),gkSlot=other?.slots?.indexOf('GK')??-1,gk=gkSlot>=0?other.players?.[other.line?.[gkSlot]]:null;
  if(shot.goal){outcome='goal';target=[dir===1?113:7,40+Math.max(-3,Math.min(3,(origin[1]-40)*.12))]}
  else if(shot.on&&gk&&!gk.red&&!gk.injury){outcome='save';target=[dir===1?104:16,40+Math.max(-5,Math.min(5,(origin[1]-40)*.22))];keeper={team:other.id,id:gk.id,target:target.slice(),t0:buildEnd,t1:.95}}
  else if(shot.on){outcome='target';target=[dir===1?111:9,40]}
  else{outcome='miss';target=[dir===1?113:7,origin[1]<40?29:51]}
  add(target,.95);
 }else if(v.kind==='turnover'){outcome='turnover'}
 add(target,1);
 return {team,ball,actors,keeper,outcome,target,useChain};
}
function fdActionKeyframes(samples){
 return samples.map(q=>({transform:fdMotionTransform(...q.p),offset:q.t}));
}
// A bounded presentation timeline: every actor starts where the preceding frame left them.
// Role targets are from the match engine; pressure/support are illustrative movement, not extra stats.
function fdSceneStep(from,to,max){
 const dx=to[0]-from[0],dy=to[1]-from[1],dist=Math.hypot(dx,dy),r=dist>0?Math.min(1,Math.max(0,max)/dist):0;
 return [Math.max(9,Math.min(111,from[0]+dx*r)),Math.max(9,Math.min(71,from[1]+dy*r))];
}
function fdSceneRoleSpeed(row){
 const base=row.pos==='GK'?7:['CB','DM'].includes(row.pos)?10:['LB','RB','LW','RW','LM','RM'].includes(row.pos)?16:13;
 const fitness=Number.isFinite(row.fitness)?row.fitness:80,accel=Number.isFinite(row.acceleration)?row.acceleration:10;
 return base*Math.max(.55,Math.min(1,fitness/100))*Math.max(.75,Math.min(1.25,1+(accel-10)*.025));
}
function fdSceneRoleTarget(row,at,ball,team,carrier,receiver,pressKeys,keeper){
 const [ax,ay]=row.anchor,dir=row.home===false?-1:1,own=row.team===team;
 if(keeper&&row.key===keeper.key)return keeper.target;
 if(row.pos==='GK')return [ax,40+(ball[1]-40)*.20];
 if(own&&row.key===carrier)return [at[0]+dir*(row.pos==='CB'?2:row.pos==='DM'?3:6),at[1]+(40-at[1])*.07];
 if(own&&row.key===receiver)return [ax+dir*(row.duty==='defend'?1:['LW','RW','ST','AM'].includes(row.pos)?6:3),ay];
 if(!own&&pressKeys.includes(row.key))return [ball[0]-dir*1.5,ball[1]];
 const wide=['LB','RB','LW','RW','LM','RM'].includes(row.pos),back=['CB','LB','RB','DM'].includes(row.pos);
 let x=ax,y=ay;
 if(own){x+=dir*(row.duty==='defend'?0:back?1:row.duty==='attack'?4:2);y+=(ball[1]-ay)*(wide?.045:.10)}
 else{x+=(ball[0]-ax)*(back?.045:.09);y+=(ball[1]-ay)*(wide?.08:back?.15:.13)}
 return [x,y];
}
function fdSceneTimeline(rows,ballStart,plan,d,delay){
 const valid=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 if(!Array.isArray(rows)||!rows.length||!valid(ballStart))return null;
 const active=rows.filter(r=>r&&valid(r.at)&&valid(r.anchor)),byKey=new Map(active.map(r=>[r.key,r]));
 const at=new Map(active.map(r=>[r.key,r.at.slice()])),tracks=new Map(active.map(r=>[r.key,[{p:r.at.slice(),t:0}]])),ball=[{p:ballStart.slice(),t:0}];
 const team=plan?.team??d?.team??null,keyFor=id=>active.find(r=>r.team===team&&r.id===id)?.key;
 const chainIds=(plan?.useChain!==false&&d?.team===team&&Array.isArray(d?.ids)?d.ids:[]).map(keyFor).filter(Boolean);
 const actual=plan?.actors||[],lastKey=actual.length?keyFor(actual.at(-1).id):null;
 const isShot=!!plan&&['goal','save','miss','target'].includes(plan.outcome);
 const ids=(chainIds.length?chainIds:lastKey?[lastKey]:[]).slice(0,5);
 // Ignore an unrelated buildup for a set piece; the action plan identifies its actual taker.
 if(isShot&&lastKey&&ids.at(-1)!==lastKey){ids.length=0;ids.push(lastKey)}
 const seconds=Math.max(.09,Math.min(12,Number.isFinite(delay)?delay/1000:1));
 const phases=[],addPhase=(kind,t,carrier=null,receiver=null)=>phases.push({kind,t,carrier,receiver});
 if(ids.length){
  const buildEnd=isShot?.74:1,setup=Math.min(.18,buildEnd*.28),unit=(buildEnd-setup)/ids.length;
  addPhase('receive',setup,ids[0]);
  for(let i=0;i<ids.length;i++){
   const finish=setup+(i+1)*unit;
   if(i<ids.length-1){addPhase('carry',finish-unit*.55,ids[i],ids[i+1]);addPhase('pass',finish,ids[i],ids[i+1])}
   else addPhase('carry',finish,ids[i]);
  }
 }else addPhase('settle',isShot?.74:1);
 if(isShot)addPhase('shot',1,lastKey);
 const offset=(r,p)=>[p[0]+(r?.home===false?-1:1)*1.05,p[1]+.65];
 let prev=0;
 for(const phase of phases){
  if(phase.t<=prev)continue;
  const dt=(phase.t-prev)*seconds,prior=ball.at(-1).p,carrier=phase.carrier,receiver=phase.receiver;
  const pressers=active.filter(r=>team!=null&&r.team!==team&&r.pos!=='GK').map(r=>({key:r.key,d:Math.hypot(at.get(r.key)[0]-prior[0],at.get(r.key)[1]-prior[1]),press:r.press})).sort((a,b)=>a.d-b.d);
  const pressKeys=pressers.slice(0,pressers[0]?.press==='high'?2:1).map(r=>r.key);
  const k=phase.kind==='shot'&&plan?.keeper?active.find(r=>r.team===plan.keeper.team&&r.id===plan.keeper.id):null;
  for(const row of active){
   const p=at.get(row.key),goal=fdSceneRoleTarget(row,p,prior,team,phase.kind==='pass'?null:carrier,receiver,pressKeys,k?{key:k.key,target:plan.keeper.target}:null);
   const next=fdSceneStep(p,goal,fdSceneRoleSpeed(row)*dt);at.set(row.key,next);tracks.get(row.key).push({p:next,t:phase.t});
  }
  let next;
  if(phase.kind==='shot')next=k?offset(k,at.get(k.key)):plan.target;
  else if(phase.kind==='pass'&&receiver)next=offset(byKey.get(receiver),at.get(receiver));
  else if(carrier)next=offset(byKey.get(carrier),at.get(carrier));
  else next=plan?.target||prior;
  ball.push({p:next.slice(),t:phase.t,kind:phase.kind,carrier:phase.kind==='pass'?receiver:carrier});
  prev=phase.t;
 }
 return {ball,tracks:Array.from(tracks,([key,points])=>({key,points})),seconds};
}
function fdSceneCarrierAt(scene,t){
 if(!scene?.ball?.length||!Number.isFinite(t))return null;
 const q=scene.ball.find((p,i)=>i>0&&t<p.t);
 if(q)return q.kind==='carry'?q.carrier:null;
 const last=scene.ball.at(-1);return last.kind==='carry'||last.kind==='pass'||last.kind==='receive'?last.carrier:null;
}
function fdSceneUpdateCarrier(now){
 const s=fdScenePlayback;if(!s||!s.pitch.isConnected)return;
 const t=Math.max(0,Math.min(1,(now-s.start)/s.duration)),key=fdSceneCarrierAt(s.scene,t);
 if(s.carrier===key)return;s.carrier=key;
 for(const n of s.nodes)n.dataset.carrier=String(n.dataset.side+':'+n.dataset.player===key);
}
function fdScenePoint(node){
 if(!node)return null;
 const raw=typeof getComputedStyle==='function'?getComputedStyle(node).transform:node.style.transform;
 try{if(typeof DOMMatrixReadOnly==='function'&&raw&&raw!=='none'){const q=new DOMMatrixReadOnly(raw);if(Number.isFinite(q.e)&&Number.isFinite(q.f))return [q.e,q.f]}}catch(e){}
 const a=String(node.style.transform||'').match(/translate\((-?[\d.]+)px,\s*(-?[\d.]+)px\)/);
 return a?[Number(a[1]),Number(a[2])]:null;
}
function fdSceneCapture(pitch){
 if(!pitch)return;
 for(const n of pitch.querySelectorAll('.fd-motion-player,.fd-motion-ball')){n.fdScenePrior=fdScenePoint(n);n.fdScenePlayer=n.dataset.player}
}
function fdBroadcastSequence(pitch,m,animate=false){
 const d=fdPassDisplay(m),path=pitch.querySelector('.fd-chain-trail'),dot=pitch.querySelector('.fd-chain-flight'),ball=pitch.querySelector('.fd-motion-ball'),label=pitch.closest('.fd-studio-pitch')?.querySelector('.fd-chain-caption');
 if(!path||!dot||!label)return;
 const key=m.minute+':'+(d?.key||'')+':'+(m.visual?.kind||''),same=fdFlightKey?.match===m&&fdFlightKey?.key===key&&fdFlightKey?.pitch===pitch;
 if(!same||!animate)fdStopFlight();
 path.setAttribute('d',d?d.points.map((p,i)=>(i?'L':'M')+p.map(v=>v.toFixed(2)).join(' ')).join(' '):'');
 label.textContent=d?'Seçilen hücum · '+d.names.join(' → '):'Bu dakikada gösterilebilir pas zinciri yok.';
 const plan=fdActionPlan(m,d);
 if(!same&&animate&&ball&&!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches&&typeof ball.animate==='function'){
  const nodes=Array.from(pitch.querySelectorAll('.fd-motion-player')),rows=[];
  for(const n of nodes){
   const side=m.sides?.find(s=>String(s.id)===n.dataset.side),i=Number(n.dataset.slot),p=side?.players?.[side.line?.[i]];
   if(!p||p.red||p.injury||n.style.display==='none')continue;
   const anchor=fdMotionCoordinates(m,side,i),prior=n.fdScenePlayer===n.dataset.player?n.fdScenePrior:null,at=prior||fdScenePoint(n)||anchor;
   rows.push({key:n.dataset.side+':'+p.id,id:p.id,team:side.id,home:side.home,pos:side.slots[i],duty:side.roles?.[i]?.duty,press:side.instructions?.press,fitness:p.fitness,acceleration:p.acceleration,anchor,at});
  }
  const v=m.visual||{},fallback=[8+(Number.isFinite(v.x)?v.x:50)*1.04,8+(Number.isFinite(v.y)?v.y:50)*.64],priorBall=ball.fdScenePrior||fdScenePoint(ball)||fallback;
  const scene=fdSceneTimeline(rows,priorBall,plan||{team:v.team,target:fallback,outcome:'possession',actors:[]},d,fdWatchDelay*.94);
  if(scene){
   const duration=scene.seconds*1000,clock=document.timeline?.currentTime,animateTrack=(n,points)=>{
    n.style.transitionDuration='0ms';n.style.transform=fdMotionTransform(...points.at(-1).p);
    const a=n.animate(fdActionKeyframes(points),{duration,easing:'linear',fill:'none'});if(Number.isFinite(clock))a.startTime=clock;return a;
   };
   fdFlightAnimation=animateTrack(ball,scene.ball);
   fdScenePlayback={pitch,nodes,scene,duration,start:Number.isFinite(clock)?clock:performance.now(),carrier:undefined};fdSceneUpdateCarrier(fdScenePlayback.start);
   for(const track of scene.tracks){const n=nodes.find(q=>q.dataset.side+':'+q.dataset.player===track.key);if(n&&typeof n.animate==='function')fdActorAnimations.push(animateTrack(n,track.points))}
  }
 }
 for(const n of pitch.querySelectorAll('.fd-motion-player,.fd-motion-ball')){n.fdScenePrior=null;n.fdScenePlayer=null}
 fdFlightKey={match:m,key,pitch};
}
// Proportional segment timing avoids identical travel time for short and long passes.
function fdWatchFlightFrames(points){
 if(!Array.isArray(points)||points.length<2||!points.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return [];
 const unique=points.filter((p,i)=>!i||Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])>.001);if(unique.length<2)return [];
 const lengths=[0];for(let i=1;i<unique.length;i++)lengths.push(lengths[i-1]+Math.hypot(unique[i][0]-unique[i-1][0],unique[i][1]-unique[i-1][1]));
 const total=lengths[lengths.length-1];return unique.map((p,i)=>({transform:fdMotionTransform(...p),offset:lengths[i]/total}));
}
// Presentation-only, grounded in the current recorded shot and team snapshot.
function fdBroadcastShot(m){
 const shots=Array.isArray(m?.shotLog)?m.shotLog:[];
 const current=shots.filter(q=>q&&q.minute===m.minute&&typeof q.goal==='boolean'&&typeof q.on==='boolean'&&m.sides?.some(s=>s.id===q.team));const shot=current.slice().reverse().find(q=>q.goal)||current.at(-1);
 if(!shot)return null;
 return {team:shot.team,player:String(shot.player||''),kind:shot.goal?'goal':shot.on?'target':'miss',label:shot.goal?'GOL':shot.on?'İSABETLİ ŞUT':'İSABETSİZ ŞUT',xg:Number.isFinite(shot.xg)&&shot.xg>=0&&shot.xg<=1?shot.xg:null};
}
function fdBroadcastPhase(m){
 const v=m?.visual||{},shot=fdBroadcastShot(m),side=m.sides?.find(s=>s.id===(shot?.team??v.team));
 const phase=m.finished?'MAÇ SONU':m.minute===45?'DEVRE ARASI':shot?.label||(v.kind==='turnover'?'TOP KAYBI':v.kind==='goal'?'GOL':v.kind==='shot'?'ŞUT':v.team!=null?'TOPA SAHİP':'BAŞLAMA');
 return {phase,team:side?.name||'',player:shot?.player||side?.players?.[v.carrier]?.name||'',xg:shot?.xg??null,kind:m.finished||m.minute===45?'neutral':shot?.kind||v.kind||'neutral',side:side?.home===true?'home':side?.home===false?'away':'none'};
}
function fdBroadcastPhaseHTML(m){
 const q=fdBroadcastPhase(m);
 return '<div class="fd-pitch-phase" data-phase="'+esc(q.kind)+'" data-side="'+q.side+'" aria-label="Sahadaki güncel olay"><span class="fd-phase-indicator"></span><div><strong>'+esc(q.phase)+'</strong><small>'+esc([q.team,q.player].filter(Boolean).join(' · '))+'</small></div><span class="fd-phase-xg">'+(q.xg===null?'':'xG '+q.xg.toFixed(2))+'</span></div>';
}
// All pitch detail is vector geometry; no raster frame generation or external asset loads.
function fdBroadcastPitchDetail(){
 return '<g class="fd-pitch-architecture" aria-hidden="true" pointer-events="none"><rect x="5.5" y="5.5" width="109" height="69" rx="2.5" fill="#173e36" stroke="#55776a" stroke-width=".22"/><rect x="6.7" y="6.7" width="106.6" height="66.6" rx="1.6" fill="#0c2c23"/><path d="M16 5.8H104M16 74.2H104" stroke="#b8d2c3" opacity=".25" stroke-width=".25" stroke-dasharray="1.5 1"/></g>';
}
function fdBroadcastPitchMarks(){
 const nets=[{x:5.6,dir:1},{x:114.4,dir:-1}].map(({x,dir})=>{
  const back=x,front=x+dir*3.4,lo=Math.min(back,front);
  return '<g class="fd-goal-net" data-end="'+(dir===1?'left':'right')+'"><rect x="'+lo+'" y="35" width="3.4" height="10" rx=".12" fill="#e6f2ed" fill-opacity=".08" stroke="#d5e4dd" stroke-width=".38"/>'+Array.from({length:5},(_,i)=>'<path d="M'+lo+' '+(35+i*2.5)+'h3.4" stroke="#e6f2ed" stroke-width=".17" opacity=".65"/>').join('')+'<path d="M'+(lo+1.13)+' 35v10M'+(lo+2.26)+' 35v10" stroke="#e6f2ed" stroke-width=".17" opacity=".65"/><path d="M'+front+' 35v10" stroke="#fff" stroke-width=".48"/></g>';
 }).join('');
 return '<g aria-hidden="true" pointer-events="none"><g fill="none" stroke="#d9eee1" stroke-width=".32"><path d="M9 11a2 2 0 0 0 2-2M109 9a2 2 0 0 0 2 2M9 69a2 2 0 0 1 2 2M109 71a2 2 0 0 1 2-2"/></g><g fill="#e6f2ed"><circle cx="60" cy="40" r=".36"/><circle cx="20" cy="40" r=".30"/><circle cx="100" cy="40" r=".30"/></g>'+nets+'</g>';
}
function fdBroadcastPlayerGlyph(color,away,keeper){
 return '<ellipse cy="1.55" rx="2.7" ry="1.45" fill="#000" opacity=".36"/><circle class="fd-kit-core" r="2.45" fill="'+color+'" stroke="#102823" stroke-width=".55"/><path class="fd-kit-shoulders" d="M-1.9-.85L-2.85.45L-1.9 1.03L-1.3.25H1.3L1.9 1.03L2.85.45L1.9-.85L.92-1.35H-.92Z" fill="'+color+'" stroke="#142b24" stroke-width=".32" stroke-linejoin="round"/><path d="M-.82-1.35Q0-.65.82-1.35" fill="none" stroke="#f2f5e9" stroke-opacity=".75" stroke-width=".22"/>'+(away?'<circle r="3.15" fill="none" stroke="#fff" stroke-width=".35" stroke-dasharray="1.2 .7"/>':'')+(keeper?'<path d="M-1.9 1.85H1.9" stroke="#f4dc82" stroke-width=".52" stroke-linecap="round"/>':'');
}
function fdVisualPitch(m){
 const [a,b]=m.sides,v=m.visual||{x:50,y:50,kind:'kickoff'},nodes=[],venue=fdVenueInfo(club(a.id)),colors=fdLivePalette(m),w=fdWeatherScene(m);
 for(const s of m.sides)s.slots.forEach((_,i)=>{const id=s.line[i],p=s.players[id],visible=!!p&&!p.red&&!p.injury,[x,y]=fdMotionCoordinates(m,s,i);nodes.push('<g class="fd-motion-player" data-side="'+s.id+'" data-slot="'+i+'" data-player="'+(p?id:'')+'" data-carrier="'+(v.team===s.id&&v.carrier!=null&&v.carrier===id&&visible?'true':'false')+'" style="display:'+(visible?'':'none')+';transform:'+fdMotionTransform(x,y)+'">'+fdBroadcastPlayerGlyph(s===a?colors.home:colors.away,s!==a,s.slots[i]==='GK')+'<text y=".75" text-anchor="middle" fill="#10242c" font-size="2.4" font-weight="900">'+(i+1)+'</text><circle class="fd-carrier-ring" r="3.8" fill="none" stroke="#f5d584" stroke-width=".65"/><text class="fd-pitch-name" y="5.7" text-anchor="middle">'+esc(fdPitchName(p))+'</text><title>'+esc(p?.name||'Boş')+'</title></g>')});
 const x=8+v.x*1.04,y=8+v.y*.64;
 return fdVenueBanner(m)+'<div class="fd-match-moment">'+fdMatchMomentHTML(m)+'</div><div class="card fd-visual-card fd-studio-pitch" data-weather="'+w.sky+'" data-light="'+w.light+'" data-event="'+esc(v.kind)+'" data-names="'+fdPitchNames+'"><div class="fd-visual-head"><b>MAÇ SAHASI</b><small class="fd-motion-label">'+esc(fdVisualStatus(m,v))+'</small></div>'+fdCameraControls()+''+fdBroadcastPhaseHTML(m)+'<div class="fd-team-legend"><span><i style="background:'+colors.home+'"></i>'+esc(a.name)+' · Ev</span><span><i class="away" style="background:'+colors.away+'"></i>'+esc(b.name)+' · Dep</span></div><svg class="fd-live-pitch" viewBox="'+fdCameraBox(fdCameraView,v)+'" role="img" aria-label="Canlı şematik futbol sahası · '+fdWeatherLabel(w)+'"><defs><linearGradient id="fdGrass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+(w.light==='day'?'#468c55':w.sky==='rain'?'#296651':'#32794d')+'"/><stop offset="1" stop-color="'+(w.light==='day'?'#286b42':w.sky==='rain'?'#163f35':'#194f36')+'"/></linearGradient></defs><rect width="120" height="80" fill="#10232f"/>'+fdVenueStands(venue.scene,venue.occupancy)+fdBroadcastPitchDetail()+'<rect x="8" y="8" width="104" height="64" rx="1" fill="url(#fdGrass)"/>'+Array.from({length:10},(_,i)=>'<rect x="'+(8+i*10.4)+'" y="8" width="10.4" height="64" fill="'+(i%2?'#ffffff':'#000000')+'" opacity=".075"/>').join('')+'<g fill="none" stroke="#d0e7d3" stroke-width=".38"><rect x="9" y="9" width="102" height="62"/><path d="M60 9V71 M9 20H25V60H9 M111 20H95V60H111 M9 31H15V49H9 M111 31H105V49H111 M9 35H5V45H9 M111 35H115V45H111"/><circle cx="60" cy="40" r="9"/><path d="M25 34Q31 40 25 46M95 34Q89 40 95 46"/></g>'+fdBroadcastPitchMarks()+'<path class="fd-chain-trail" d="" fill="none" stroke="#f0cb77" stroke-width=".65" stroke-dasharray="1.4 1"/>'+nodes.join('')+'<g class="fd-chain-flight" style="opacity:0"><circle r="1.3" fill="#ffe4a2" stroke="#fff" stroke-width=".3"/></g><g class="fd-motion-ball" style="transform:'+fdMotionTransform(x,y)+'"><circle r="2.1" fill="none" stroke="#fff" opacity=".6" stroke-width=".35"/><ellipse cy=".65" rx="1.2" ry=".65" fill="#000" opacity=".32"/><circle r="1" fill="#fff" stroke="#172b22" stroke-width=".25"/><path d="M-.4-.35L.25-.55.55.08.05.45-.5.12Z" fill="#34444a" opacity=".85"/></g>'+fdWeatherLayer(w)+'</svg><p class="fd-chain-caption" aria-label="Seçilen hücum zinciri"></p><small>Forma üzerindeki sayılar diziliş sırasıdır. Temsili hava ve ışık, yalnızca görsel. Şematik hareketler fiziksel top ve oyuncu takibi değildir.</small></div>';
}
function fdBroadcastReplacePanel(root,selector,html){
 const old=root.querySelector(selector);if(!old)return null;
 const scroll=old.scrollTop,t=document.createElement('template');t.innerHTML=html;const next=t.content.firstElementChild;if(!next)return null;
 const focused=old.contains(document.activeElement)&&document.activeElement.matches('select[aria-label="Maç olaylarını filtrele"]');
 old.replaceWith(next);next.scrollTop=scroll;
 if(focused)next.querySelector('select[aria-label="Maç olaylarını filtrele"]')?.focus({preventScroll:true});
 return next;
}
function fdBroadcastRefresh(m,forceSquad=false){
 const root=$('modalContent'),pitch=root.querySelector('.fd-live-pitch'),v=m.visual||{x:50,y:50,kind:'kickoff'};
 if(!pitch){fdLiveRender();return}
 fdSceneCapture(pitch);
 const duration=(fdAutoTimer!==null?Math.max(80,fdWatchDelay*.90):Math.max(100,Math.min(850,fdAutoSpeed*.82)))+'ms',slots=new Map(Array.from(pitch.querySelectorAll('.fd-motion-player'),n=>[n.dataset.side+':'+n.dataset.slot,n]));
 for(const s of m.sides)s.slots.forEach((_,i)=>{const id=s.line[i],p=s.players[id],node=slots.get(s.id+':'+i);if(!node)return;node.fdVisualPrior=node.style.transform;node.style.display=!p||p.red||p.injury?'none':'';node.style.transitionDuration=duration;node.style.transform=fdMotionTransform(...fdMotionCoordinates(m,s,i));if(node.dataset.player!==String(p?id:'')){node.dataset.player=p?String(id):'';node.querySelector('title').textContent=p?.name||'Boş';node.querySelector('.fd-pitch-name').textContent=fdPitchName(p)}node.dataset.carrier=String(!!p&&!p.red&&!p.injury&&v.team===s.id&&v.carrier===id)});
 const stage=pitch.closest('.fd-studio-pitch');if(stage){stage.dataset.event=v.kind;const phase=stage.querySelector('.fd-pitch-phase'),q=fdBroadcastPhase(m);if(phase){phase.dataset.phase=q.kind;phase.dataset.side=q.side;phase.querySelector('strong').textContent=q.phase;phase.querySelector('small').textContent=[q.team,q.player].filter(Boolean).join(' · ');phase.querySelector('.fd-phase-xg').textContent=q.xg===null?'':'xG '+q.xg.toFixed(2)}}pitch.setAttribute('viewBox',fdCameraBox(fdCameraView,v));const ball=pitch.querySelector('.fd-motion-ball');if(ball){ball.style.transform=fdMotionTransform(8+v.x*1.04,8+v.y*.64);ball.style.transitionDuration=duration}
 fdBroadcastSequence(pitch,m,fdAutoTimer!==null);
 fdMomentRefresh(root,m);
 fdBroadcastControlsRefresh();

 const label=root.querySelector('.fd-motion-label');if(label)label.textContent=fdVisualStatus(m,v);
 const head=root.querySelector('h2');if(head)head.textContent='Canlı maç · '+m.minute+"′";
 const center=root.querySelector('.fd-score-center');if(center){center.firstElementChild.innerHTML=m.sides[0].goals+'<span>:</span>'+m.sides[1].goals;center.lastElementChild.textContent=m.minute+'′'}
 const progress=root.querySelector('.fd-match-progress');if(progress){progress.setAttribute('aria-valuenow',String(m.minute));progress.firstElementChild.style.width=m.minute/90*100+'%'}
 const eventsChanged=m.events.length!==fdStudioView.events;
 const stats=root.querySelector('.fd-studio-stats'),statsDetail=stats?.closest('details.fd-optional-detail');
 if(!statsDetail||statsDetail.open)fdBroadcastReplacePanel(root,'.fd-studio-stats',fdStudioStats(m));
 else statsDetail.ontoggle=()=>{if(statsDetail.open&&fdLive===m)fdBroadcastReplacePanel(root,'.fd-studio-stats',fdStudioStats(m))};
 if(eventsChanged)fdBroadcastReplacePanel(root,'.fd-studio-events',fdStudioEventPanel(m));
 if(forceSquad||m.minute%3===0||eventsChanged)fdBroadcastReplacePanel(root,'.fd-studio-squad',fdStudioSquad(m));
 fdLiveRefreshSub();fdStudioSync(m);
}
function fdBroadcastTick(){
 const m=fdLive;if(!m||m.finished||document.hidden){fdStopAuto();fdBroadcastControlsRefresh();return}
 const from=m.events.length,previous=m.minute;fdRunMatch(m,m.minute+1);
 fdWatchDelay=fdWatchPacing(fdWatchMode,fdAutoSpeed,fdWatchImportant(m,from));
 if(m.finished||m.minute===45){fdStopAuto();fdLiveRender();return}
 const checkpoint=fdMatchCheckpoint(m,from,fdAutoPauseMode,previous,fdMatchMinuteTargets);
 if(checkpoint){fdStopAuto();fdAutoPauseNotice=checkpoint.minute+'′ · '+(checkpoint.kind==='event'?fdStudioEventName(checkpoint.event):'Planlı kontrol noktası')+' — otomatik oynatma duraklatıldı.';}
 fdBroadcastRefresh(m);
}
let fdMatchMinuteTargets=[];
function fdMatchMinuteToggle(value,checked){
 if(!fdLive||fdLive.finished)return;
 const n=Number(value);if(![30,60,75,85].includes(n))return;
 fdMatchMinuteTargets=checked?[...new Set([...fdMatchMinuteTargets,n])].sort((a,b)=>a-b):fdMatchMinuteTargets.filter(v=>v!==n);
}
function fdMatchMinutePanel(m){
 if(m.finished)return '';
 return '<details class="fd-minute-checkpoints"><summary>Planlı maç kontrol noktaları</summary><p class="muted">Otomatik oynatmayı seçilen dakikada durdurur; taktiği ve oyuncu değişikliklerini kendiliğinden değiştirmez. Elle ilerletme etkilenmez.</p><div class="toolbar">'+[30,60,75,85].map(n=>'<label><input type="checkbox" onchange="fdMatchMinuteToggle('+n+',this.checked)" '+((fdStudioView.match===m&&fdMatchMinuteTargets.includes(n))?'checked':'')+' '+(n<=m.minute?'disabled':'')+'> '+n+'′</label>').join('')+'</div></details>';
}
function fdAutoControls(m){
 if(m.finished)return '';
 return '<div class="fd-watch-controls"><div class="fd-watch-heading"><div><span class="fd-kicker">YAYIN KONTROLÜ</span><h3>İzleme modu</h3></div><span id="fdWatchFps" class="fd-watch-fps" aria-label="Ölçülen tarayıcı kare hızı">'+(fdAutoTimer===null?'Duraklatıldı':fdWatchFps===null?'Ölçülüyor…':fdWatchFps+' FPS (tarayıcı)')+'</span></div><div class="toolbar"><button class="primary" onclick="fdToggleAuto()">'+(fdAutoTimer===null?'▶ Otomatik oynat':'Ⅱ Duraklat')+'</button><label>Yayın <select aria-label="Maç izleme modu" onchange="fdSetWatchMode(this.value)"><option value="full" '+(fdWatchMode==='full'?'selected':'')+'>Tam maç</option><option value="highlights" '+(fdWatchMode==='highlights'?'selected':'')+'>Önemli anlar</option></select></label><label>Maç hızı <select aria-label="Maç hızı" onchange="fdSetAutoSpeed(this.value)">'+[[12000,'Uzun · 18 dk'],[6000,'Detaylı · 9 dk'],[3000,'Sakin · 4,5 dk'],[1600,'Yavaş'],[850,'Normal'],[350,'Hızlı'],[180,'Çok hızlı']].map(([v,t])=>'<option value="'+v+'" '+(v===fdAutoSpeed?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Olayda duraklat <select id="fdAutoPauseMode" onchange="fdSetAutoPauseMode(this.value)">'+[['off','Kapalı'],['own','Kendi takımım: sakatlık/kırmızı'],['major','Önemli olaylar']].map(([v,t])=>'<option value="'+v+'" '+(v===fdAutoPauseMode?'selected':'')+'>'+t+'</option>').join('')+'</select></label></div><p class="fd-watch-note muted">Tam maç her dakikayı seçilen hızda gösterir. Önemli anlar sakin dakikaları hızlandırır ve gerçek olaylara daha uzun görüntü süresi verir. Devre, kontrol noktaları ve maç sonu korunur. Süreler duraklamalar hariç yaklaşıktır.</p>'+(typeof FDSpatialView!=='undefined'&&!S.fdShared?'<button type="button" onclick="FDSpatialView.open(fdLive)">Fiziksel maç laboratuvarı (deneysel)</button>':'')+'<span id="fdAutoPauseNotice" role="status" class="muted">'+esc(fdAutoPauseNotice)+'</span></div>'+fdMatchMinutePanel(m);
}
function fdSetAutoPauseMode(v){if(!['off','own','major'].includes(v))return;fdAutoPauseMode=v;fdAutoPauseNotice='';fdBroadcastControlsRefresh()}
// Retain the actual SVG during manual steps; rebuild only at structural boundaries.
function fdBroadcastAfterStep(m){if(m.finished||m.minute===45)fdLiveRender();else fdBroadcastRefresh(m,true)}
fdLiveStep=function(n){
 const m=fdLive;if(!m||m.finished||![1,5,15,45].includes(n))return;
 fdStopAuto();const end=m.minute<45&&m.minute+n>=45?45:Math.min(90,m.minute+n);
 fdRunMatch(m,end);fdBroadcastAfterStep(m);
};
const fdV10Cancel=fdLiveCancel,fdV10Finish=fdLiveFinish;
fdLiveCancel=function(){fdStopFlight();fdStopAuto();fdV10Cancel()};
fdLiveFinish=function(){fdStopFlight();fdStopAuto();fdV10Finish()};
fdLiveSub=function(){
 const m=fdLive;if(!m||m.finished)return;fdLivePauseForDecision();
 const s=m.sides.find(x=>x.mine),out=$('fdSubOut'),incoming=$('fdSubIn'),error=$('fdLiveError');
 if(s&&out&&incoming&&out.value!==''&&incoming.value!==''&&fdSub(m,s,Number(out.value),Number(incoming.value))){
  if(error)error.textContent='';fdBroadcastRefresh(m,true);
 }else if(error)error.textContent='Geçersiz değişiklik: mevki, kırmızı kart, değişiklik veya oyun duruşu hakkı.';
};
// Background tabs must never silently consume a manager's decision time.
if(typeof document!=='undefined'&&typeof document.addEventListener==='function'){
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&fdAutoTimer!==null){fdStopAuto();fdBroadcastControlsRefresh()}});
}
// The tactic and instruction controls update their own selected option.
fdLiveTactic=function(v){const m=fdLive;if(!m||m.finished||!['balanced','attack','defense'].includes(v))return;fdStopAuto();m.sides.find(x=>x.mine).tactic=v;fdBroadcastRefresh(m,true)};
fdLiveInstruction=function(k,v){const m=fdLive;if(!m||m.finished||!['press','tempo','width'].includes(k)||!['low','normal','high'].includes(v))return;fdStopAuto();m.sides.find(x=>x.mine).instructions[k]=v;fdBroadcastRefresh(m,true)};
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

/* Match Studio — device-local view state; no audio, career data or RNG changes. */
const fdStudioMajor=new Set(['goal','red','injury','penalty','half']);

/* Optional match control checkpoint: only actual match events and chosen minute triggers. */
function fdMatchCheckpoint(m,from,mode,previous,minuteTargets){
 if(!m||!Number.isInteger(previous)||!Number.isInteger(m.minute)||m.minute<=previous)return null;
 const event=fdAutoPauseEvent(m,from,mode);
 if(event)return {kind:'event',minute:event.minute,event:event.kind};
 const target=(Array.isArray(minuteTargets)?minuteTargets:[]).filter(v=>Number.isInteger(v)&&v>previous&&v<=m.minute&&v>0&&v<90).sort((a,b)=>a-b)[0];
 return target===undefined?null:{kind:'minute',minute:target};
}

function fdAutoPauseEvent(m,from,mode){
 if(!m||!Array.isArray(m.events)||!Number.isInteger(from)||from<0||!['own','major'].includes(mode))return null;
 const own=m.sides?.find(s=>s.mine)?.id;
 return m.events.slice(from).find(e=>mode==='major'?['goal','red','injury','penalty'].includes(e.kind):own!=null&&e.team===own&&['red','injury'].includes(e.kind))||null;
}
function fdStudioImportant(events,from){return events.slice(from).some(e=>fdStudioMajor.has(e.kind))}
function fdStudioNextBoundary(minute){return Math.min(minute<45?45:90,minute+15)}
function fdStudioRows(s,other){
 return s.line.map((id,i)=>{const p=s.players[id];return {slot:i,id,name:p?.name||'Boş',pos:s.slots[i],fitness:p?Math.round(p.fitness):0,minutes:p?.minutes||0,rating:p?fdMatchRating(p,s.goals-other.goals):null,goals:p?.goals||0,assists:p?.assists||0,yellow:p?.yellow||0,red:!!p?.red,injury:!!p?.injury,fit:p?Math.round(fit(s.slots[i],p)*100):0}});
}
// Preserve the actual eleven slot rows; additional participants are shown from the match snapshot.
function fdStudioParticipantRows(s,other,view='pitch',order='position'){
 const pitch=fdStudioRows(s,other).map(r=>({...r,state:'pitch'})),ids=new Set(s.line.filter(id=>id!=null));
 const extra=Object.values(s.players).filter(p=>p&&!ids.has(p.id)).map(p=>({slot:null,id:p.id,name:p.name,pos:p.pos,fitness:Math.round(p.fitness),minutes:p.minutes||0,rating:fdMatchRating(p,s.goals-other.goals),goals:p.goals||0,assists:p.assists||0,yellow:p.yellow||0,red:!!p.red,injury:!!p.injury,fit:null,state:p.used?'off':'bench'}));
 let rows=view==='all'?[...pitch.filter(r=>r.id!=null),...extra]:view==='bench'?extra.filter(r=>r.state==='bench'):view==='off'?extra.filter(r=>r.state==='off'):pitch;
 if(order==='fitness')rows=rows.slice().sort((a,b)=>Number(!a.id)-Number(!b.id)||a.fitness-b.fitness||a.id-b.id);
 if(order==='rating')rows=rows.slice().sort((a,b)=>Number(b.rating!==null)-Number(a.rating!==null)||(b.rating??0)-(a.rating??0)||a.id-b.id);
 if(order==='minutes')rows=rows.slice().sort((a,b)=>b.minutes-a.minutes||a.id-b.id);
 return rows;
}
function fdStudioRisk(r){return r.red?'Kırmızı kart':r.injury?'Sakatlık':!r.id?'Boş':r.fitness<60?'Kritik kondisyon':r.yellow?'Sarı kart':r.fitness<75?'Yorgun':'Hazır'}
function fdStudioShare(a,b){return a+b>0?Math.round(a/(a+b)*100):50}
function fdStudioRate(success,attempts){return Number.isFinite(success)&&Number.isFinite(attempts)&&attempts>0&&success>=0&&success<=attempts?Math.round(success/attempts*100):null}
function fdStudioAdvanced(s){
 const count=k=>Number.isFinite(s[k])&&s[k]>=0?s[k]:0;
 return {passes:count('passes'),completed:count('completed'),tackles:count('tackles'),saves:count('saves'),passRate:fdStudioRate(count('completed'),count('passes')),shotRate:fdStudioRate(count('onTarget'),count('shots'))};
}
let fdStudioView={match:null,events:0,filter:'all',squadView:'pitch',squadSort:'position',advanced:false};
function fdStudioSetAdvanced(el){if(el.isConnected&&fdLive)fdStudioView.advanced=el.open}
function fdStudioSync(m){if(fdStudioView.match!==m){fdStudioView.match=m;fdStudioView.filter='all';fdStudioView.squadView='pitch';fdStudioView.squadSort='position';fdStudioView.advanced=false;fdAutoPauseNotice='';fdMatchMinuteTargets=[]}fdStudioView.events=m.events.length}
function fdStudioHighlight(){
 const m=fdLive;if(!m||m.finished)return;fdStopAuto();
 const from=m.events.length,end=fdStudioNextBoundary(m.minute);
 while(m.minute<end&&!m.finished){fdRunMatch(m,m.minute+1);if(fdStudioImportant(m.events,from))break}
 fdBroadcastAfterStep(m);
}
function fdStudioSetFilter(v){
 if(!['all','major','goals','cards'].includes(v)||!fdLive)return;
 fdStudioView.filter=v;fdBroadcastReplacePanel($('modalContent'),'.fd-studio-events',fdStudioEventPanel(fdLive));
}
function fdStudioEvents(m,filter){
 return m.events.filter(e=>filter==='all'||filter==='major'&&fdStudioMajor.has(e.kind)||filter==='goals'&&e.kind==='goal'||filter==='cards'&&['red','yellow'].includes(e.kind)).slice(-20).reverse()
}
function fdStudioEventName(k){return ({goal:'Gol',yellow:'Sarı kart',red:'Kırmızı kart',sub:'Değişiklik',injury:'Sakatlık',half:'Devre arası',corner:'Korner',tactic:'Taktik değişikliği',talk:'Devre konuşması',offside:'Ofsayt',penalty:'Penaltı',freekick:'Frikik'})[k]||'Olay'}
function fdStudioEventPanel(m){
 const events=fdStudioEvents(m,fdStudioView.filter);
 return '<section class="card fd-studio-events"><div class="fd-section-top"><div><div class="fd-elite-eyebrow">MAÇ AKIŞI</div><h3>Olaylar</h3></div><select aria-label="Maç olaylarını filtrele" onchange="fdStudioSetFilter(this.value)">'+[['all','Tümü'],['major','Önemli olaylar'],['goals','Goller'],['cards','Kartlar']].map(([k,t])=>'<option value="'+k+'" '+(fdStudioView.filter===k?'selected':'')+'>'+t+'</option>').join('')+'</select></div>'+(events.length?events.map(e=>'<div class="fd-studio-event" data-kind="'+esc(e.kind)+'"><strong>'+e.minute+'′</strong><span><b>'+esc(fdStudioEventName(e.kind))+'</b><small>'+esc(m.sides.find(s=>s.id===e.team)?.name||'')+' · '+esc([e.player,e.detail].filter(Boolean).join(' · '))+'</small></span></div>').join(''):'<p class="muted">Bu filtrede henüz olay yok.</p>')+'</section>';
}
function fdStudioSelectOut(i){
 if(!fdLive||fdLive.finished)return;fdStopAuto();fdBroadcastControlsRefresh();
 const el=$('fdSubOut');if(el){el.value=String(i);fdLiveRefreshSub(true);el.focus?.();el.scrollIntoView?.({block:'center'})}
}
function fdStudioSetSquad(key,value){
 if(!fdLive||!(key==='squadView'?['pitch','all','bench','off']:key==='squadSort'?['position','fitness','rating','minutes']:[]).includes(value))return;
 fdStudioView[key]=value;fdBroadcastReplacePanel($('modalContent'),'.fd-studio-squad',fdStudioSquad(fdLive));
}
function fdStudioSquad(m){
 const s=m.sides.find(x=>x.mine),other=m.sides.find(x=>x!==s);if(!s||!other)return '';
 const rows=fdStudioParticipantRows(s,other,fdStudioView.squadView,fdStudioView.squadSort);
 const select=(key,label,items)=>'<label>'+label+' <select aria-label="'+label+'" onfocus="fdLivePauseForDecision()" onchange="fdStudioSetSquad(\''+key+'\',this.value)">'+items.map(([v,t])=>'<option value="'+v+'" '+(fdStudioView[key]===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>';
 return '<section class="card fd-studio-squad"><div class="fd-section-top"><div><div class="fd-elite-eyebrow">KARAR DESTEK</div><h3>Canlı oyuncu performansı</h3></div><small>'+s.subs+'/'+(s.subLimit||5)+' değişiklik</small></div><p>Maç puanı anlık hesaplanır; nihai puan değildir. Kart, sakatlık, kondisyon ve mevki uyumu gerçek maç durumundan alınır.</p><div class="toolbar">'+select('squadView','Oyuncu görünümü',[['pitch','Sahadaki 11 mevki'],['all','Tüm maç kadrosu'],['bench','Kullanılmamış yedekler'],['off','Oyundan çıkanlar']])+select('squadSort','Performans sırası',[['position','Kadro sırası'],['fitness','Düşük kondisyon'],['rating','Yüksek maç puanı'],['minutes','Oynanan dakika']])+'</div>'+(rows.length?table(['Oyuncu','Mevki','Dakika','Kondisyon','Puan','G/A','Uyum','Durum',''],rows.map(r=>({cells:[esc(r.name),esc(r.pos),r.minutes,'<div class="fd-live-fitness"><span class="'+(r.fitness<60?'bad':r.fitness<75?'warn':'good')+'">%'+r.fitness+'</span><progress max="100" value="'+r.fitness+'"></progress></div>',r.rating===null?'—':r.rating.toFixed(1),r.goals+'/'+r.assists,r.fit===null?'—':r.fit+'%',esc(r.state==='off'?'Oyundan çıktı'+(r.injury?' · Sakat':''):r.state==='bench'?'Kullanılmadı':fdStudioRisk(r)),!m.finished&&r.state==='pitch'&&r.id&&!r.red?'<button onclick="fdStudioSelectOut('+r.slot+')">Değiştir</button>':'—']}))):'<p class="muted">Bu görünümde henüz futbolcu yok.</p>')+'</section>';
}
function fdCoachDuel(m){
 const labels={attack:'Hücum',balanced:'Dengeli',defense:'Savunma',low:'Düşük',normal:'Normal',high:'Yüksek',deep:'Derin',direct:'Direkt',mixed:'Karma',short:'Kısa'};
 return '<section class="fd-coach-duel" aria-label="Anlık taktik analizi"><h4>Teknik direktör düellosu</h4>'+m.sides.map(s=>{const p=fdCoachSnapshot(s),label=k=>labels[k]||'Normal';return '<div class="fd-coach-duel-side"><b>'+esc(s.name)+(s.mine?' · Sen':' · AI')+'</b><div class="fd-coach-duel-chips"><span class="fd-coach-shape">'+esc(s.formation||'—')+'</span><span>'+esc(fdPhilosophyName(s))+'</span><span>'+label(p.tactic)+'</span><span>Pres: '+label(p.press)+'</span><span>Tempo: '+label(p.tempo)+'</span><span>Genişlik: '+label(p.width)+'</span><span>Hat: '+label(p.line)+'</span><span>Pas: '+label(p.build)+'</span></div><small>'+esc(s.mine?'Senin mevcut talimatların':s.fdCoachReason? s.fdCoachLastChange+'′ · '+s.fdCoachReason:'Son karar kaydı yok')+'</small></div>'}).join('')+'</section>';
}
function fdLiveTacticalAdvice(m){
 if(!m||m.finished||m.minute<15)return null;
 const s=m.sides.find(q=>q.mine),o=m.sides.find(q=>q!==s);if(!s||!o)return null;
 const count=q=>q.line.map(id=>q.players[id]).filter(p=>p&&!p.red&&!p.injury).length,gap=s.goals-o.goals,manpower=count(s)-count(o);
 if(manpower<0&&gap>=0&&s.tactic!=='defense')return {mode:'defense',reason:'Sayısal eksik ve korunabilecek skor: daha temkinli oyun değerlendir.'};
 if(m.minute>=65&&gap<0&&manpower>=0&&s.tactic!=='attack')return {mode:'attack',reason:'Süre azalıyor ve skor geride: hücum riskini artırmayı değerlendir.'};
 if(m.minute>=75&&gap>0&&o.xg>s.xg+.45&&s.tactic!=='defense')return {mode:'defense',reason:'Öndesin fakat rakip daha yüksek xG üretti: skoru korumayı değerlendir.'};
 if(m.minute>=40&&gap===0&&manpower===0&&s.tactic==='attack'&&o.xg>s.xg+.8)return {mode:'balanced',reason:'Rakip daha net fırsatlar üretiyor: hücum riskini dengelemeyi değerlendir.'};
 return null;
}
function fdLiveTacticalApply(mode){
 const q=fdLiveTacticalAdvice(fdLive);if(!q||q.mode!==mode)return;fdLivePauseForDecision();if(confirm(q.reason+' Oyun anlayışı değişsin mi?'))fdLiveTactic(mode);
}
function fdLiveTacticalPanel(m){
 const q=fdLiveTacticalAdvice(m),labels={attack:'Hücum',balanced:'Dengeli',defense:'Savunma'};
 return '<div class="fd-tactical-advice"><h4>Maç içi asistan</h4>'+(q?'<p>'+esc(q.reason)+'</p><button type="button" onclick="fdLiveTacticalApply(\''+q.mode+'\')">'+labels[q.mode]+' anlayışını uygula</button>':'<p class="muted">Şu anda bu ölçütlerde güçlü bir taktik değişikliği önerisi yok.</p>')+'<small>Skor, süre, sahadaki oyuncu sayısı ve kayıtlı xG. Sonuç garantisi değildir.</small></div>';
}
function fdStudioStats(m){
 const [a,b]=m.sides,colors=fdLivePalette(m),aa=fdStudioAdvanced(a),bb=fdStudioAdvanced(b),rows=[['Topa sahip olma',a.possession,b.possession,true],['Şut',a.shots,b.shots],['İsabetli şut',a.onTarget,b.onTarget],['xG',a.xg,b.xg,false,true],['Korner',a.corners,b.corners],['Faul',a.fouls,b.fouls]];
 const rate=v=>v===null?'—':v+'%';
 const extra=[['Pas',aa.passes,bb.passes],['Başarılı pas',aa.completed,bb.completed],['Pas isabeti',rate(aa.passRate),rate(bb.passRate)],['Şut isabeti',rate(aa.shotRate),rate(bb.shotRate)],['Top kapma',aa.tackles,bb.tackles],['Kurtarış',aa.saves,bb.saves]];
 const advanced='<details class="fd-studio-advanced" '+(fdStudioView.advanced?'open':'')+' ontoggle="fdStudioSetAdvanced(this)"><summary>Ayrıntılı maç istatistikleri</summary><small class="muted">Oyun motorunda kaydedilen olaylar. Deneme yoksa isabet oranı hesaplanmaz.</small>'+table(['İstatistik',esc(a.name),esc(b.name)],extra.map(row=>({cells:row})))+'</details>';
 return '<section class="card fd-studio-stats" style="--fd-home:'+colors.home+';--fd-away:'+colors.away+'"><h3>Maç dengesi</h3><div class="fd-studio-stat-head"><b>'+esc(a.name)+'</b><b>'+esc(b.name)+'</b></div>'+rows.map(([name,x,y,pct,decimal])=>{const share=fdStudioShare(x,y),shown=v=>decimal?v.toFixed(2):String(v);return '<div class="fd-studio-stat"><div><b>'+(pct?share+'%':shown(x))+'</b><small>'+name+'</small><b>'+(pct?100-share+'%':shown(y))+'</b></div><div class="fd-studio-stat-bar"><span style="width:'+share+'%"></span><span style="width:'+(100-share)+'%"></span></div></div>'}).join('')+advanced+fdCoachDuel(m)+fdLiveTacticalPanel(m)+'</section>';
}
function fdStudioControls(m){
 if(m.finished)return '';
 const talk=m.minute===45&&m.interactive&&!S.fdShared?'<section class="fd-half-talk"><h4>Devre arası konuşması</h4>'+(m.fdHalfTalk?'<p role="status">'+esc(fdHalfTalkLabels[m.fdHalfTalk.choice])+' · '+m.fdHalfTalk.players+' oyuncu · Ortalama maç içi moral '+(m.fdHalfTalk.average>0?'+':'')+m.fdHalfTalk.average+'</p>':'<p>İkinci yarı için yalnızca maç içi moral üzerinde sınırlı etki. Skor ve mevcut moral tepkiyi belirler; gol veya galibiyet garantisi yok.</p><div class="toolbar">'+Object.entries(fdHalfTalkLabels).map(([k,t])=>'<button type="button" onclick="fdLiveHalfTalk(\''+k+'\')">'+t+'</button>').join('')+'</div>')+'</section>':'';
 return '<div class="fd-studio-controls"><button onclick="fdStudioHighlight()">Sonraki önemli olay · en çok 15 dk</button></div>'+talk;
}
const fdStudioRenderBefore=fdLiveRender;
fdLiveRender=function(){
 const m=fdLive;if(!m)return;const el=$('modalContent'),same=fdStudioView.match===m;
 const openDetails=same?Array.from(el.querySelectorAll('details.fd-optional-detail')).map(d=>d.open):[];
 const scroll=same?el.scrollTop||0:0,priorOut=same?$('fdSubOut')?.value:null,priorIn=same?$('fdSubIn')?.value:null;
 fdStudioSync(m);fdStopFlight();fdStudioRenderBefore();const pitch=el.querySelector('.fd-live-pitch');if(pitch)fdBroadcastSequence(pitch,m,false);
 if(same&&$('fdSubOut')&&priorOut!==null&&Array.from($('fdSubOut').options).some(o=>o.value===priorOut))$('fdSubOut').value=priorOut;
 fdLiveRefreshSub();if(same&&$('fdSubIn')&&priorIn!==null&&Array.from($('fdSubIn').options).some(o=>o.value===priorIn))$('fdSubIn').value=priorIn;
 if(same&&!m.finished)el.querySelectorAll('details.fd-optional-detail').forEach((d,i)=>{if(i<openDetails.length)d.open=openDetails[i]});
 if(Number.isFinite(scroll))el.scrollTop=scroll;
};
