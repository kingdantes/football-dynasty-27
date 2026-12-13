'use strict';
// Integrated career broadcast. One RAF loop, fixed-step engine.
const FDSpatialView=(()=>{
 let lab=null;
 const escText=s=>String(s??'');
 const copy=s=>({ball:{x:s.ball.x,y:s.ball.y,z:s.ball.z||0},players:s.players.map(p=>({key:p.key,id:p.id,team:p.team,pos:p.pos,x:p.x,y:p.y,vx:p.vx,vy:p.vy})),score:s.score.slice(),tick:s.tick,half:s.half,owner:s.ball.owner,stopped:!!s.restart});
 // Velocity-aware interpolation, bounded to the recorded segment to prevent overshoot.
 const smoothAxis=(a,b,va,vb,t,dt)=>{
  const t2=t*t,t3=t2*t,linear=a+(b-a)*t;
  if(!Number.isFinite(va)||!Number.isFinite(vb)||!Number.isFinite(dt)||dt<=0)return linear;
  const value=(2*t3-3*t2+1)*a+(t3-2*t2+t)*va*dt+(-2*t3+3*t2)*b+(t3-t2)*vb*dt;
  return Math.max(Math.min(a,b),Math.min(Math.max(a,b),value));
 };
 const interpolate=(a,b,f)=>{
  const t=Math.max(0,Math.min(1,f));if(t<=0)return a;if(t>=1)return b;
  const next=new Map(b.players.map(p=>[p.key,p])),dt=(b.tick-a.tick)*.2;
  // Discrete events remain at their recorded tick; only continuous coordinates interpolate.
  return {...a,ball:{x:a.ball.x+(b.ball.x-a.ball.x)*t,y:a.ball.y+(b.ball.y-a.ball.y)*t,z:(a.ball.z||0)+((b.ball.z||0)-(a.ball.z||0))*t},players:a.players.map(p=>{const q=next.get(p.key)||p;return {...p,x:smoothAxis(p.x,q.x,p.vx,q.vx,t,dt),y:smoothAxis(p.y,q.y,p.vy,q.vy,t,dt),vx:p.vx+(q.vx-p.vx)*t,vy:p.vy+(q.vy-p.vy)*t}})};
 };
 // Hard cap per display frame; discard excess wall time rather than consuming hidden match time.
 function advance(s,acc,dt,multiplier,onStep){
  acc+=Math.max(0,Math.min(.1,dt))*multiplier;let n=0,prev=null,next=null;
  while(acc+1e-9>=FDSpatial.DT&&n<12&&!s.halfTime&&!s.finished&&!s.shootout){prev=next||copy(s);FDSpatial.step(s);next=copy(s);if(onStep)onStep(next,s);if(next.stopped!==prev.stopped||s.events.at(-1)?.type==='kickoff'&&Math.abs(s.events.at(-1).second-s.tick*FDSpatial.DT)<1e-8)prev=next;acc=Math.max(0,acc-FDSpatial.DT);n++}
  return {acc:Math.min(acc,FDSpatial.DT),n,prev,next}
 }
 // Damped camera centre and scale. Coordinates remain in pitch metres.
 function cameraStep(current,ball,mode,dt){
  const w=mode==='follow'?63:105,h=w*68/105,x=Math.max(w/2,Math.min(105-w/2,ball.x)),y=Math.max(h/2,Math.min(68-h/2,ball.y));
  const a=1-Math.exp(-Math.max(0,Math.min(.1,dt))*5),width=current.w+(w-current.w)*a,height=width*68/105;
  return {w:width,h:height,x:Math.max(width/2,Math.min(105-width/2,current.x+(x-current.x)*a)),y:Math.max(height/2,Math.min(68-height/2,current.y+(y-current.y)*a))};
 }
 const important=new Set(['goal','shot','save','penalty','red','offside','injury']);
 function recorder(){return {ring:[],clips:[],pending:[],lastTick:null,nextId:1}}
 function record(r,snapshot,state){
  if(r.lastTick===snapshot.tick)return;r.lastTick=snapshot.tick;
  r.ring.push(snapshot);while(r.ring.length>61)r.ring.shift();
  for(const p of r.pending)p.frames.push(snapshot);
  const second=Math.round(snapshot.tick*FDSpatial.DT*10)/10,fresh=[];for(let i=state.events.length-1;i>=0;i--){const e=state.events[i];if(e.second<second)break;if(e.second===second&&important.has(e.type))fresh.push(e)}fresh.reverse();
  const event=fresh.find(e=>e.type==='goal')||fresh.find(e=>e.type==='save')||fresh.at(-1);
  if(event){
   const existing=r.pending.find(p=>snapshot.tick-p.tick<=15);
   if(existing){if(event.type==='goal'||event.type==='save'){existing.event={...event};existing.end=snapshot.tick+15}}
   else r.pending.push({tick:snapshot.tick,end:snapshot.tick+15,event:{...event},frames:r.ring.slice(-41)});
  }
  for(const p of r.pending.filter(p=>snapshot.tick>=p.end)){r.clips.push({id:r.nextId++,event:p.event,frames:p.frames});while(r.clips.length>12)r.clips.shift()}
  r.pending=r.pending.filter(p=>snapshot.tick<p.end);
 }
 function flush(r){for(const p of r.pending)if(p.frames.length>1)r.clips.push({id:r.nextId++,event:p.event,frames:p.frames});r.pending=[];if(r.clips.length>12)r.clips.splice(0,r.clips.length-12)}
 function searchHighlight(s,r,maxSteps=60){
  const limit=Math.max(1,Math.min(120,Math.floor(maxSteps)||60)),last=r.clips.at(-1)?.id??0;let n=0;
  while(n<limit&&!s.finished&&!s.halfTime&&!s.shootout){
   FDSpatial.step(s);record(r,copy(s),s);n++;
   if((r.clips.at(-1)?.id??0)>last)break
  }
  if(s.finished||s.halfTime||s.shootout)flush(r);
  return {n,clip:r.clips.find(c=>c.id>last)||null}
 }
 // Fast-forward still executes every fixed physics step; it stops at the next period boundary.
 function advancePeriod(s,maxSteps=120){
  const limit=Math.max(1,Math.min(120,Math.floor(maxSteps)||120));let n=0;
  while(n<limit&&!s.finished&&!s.halfTime&&!s.shootout){FDSpatial.step(s);n++}
  return n
 }
 function replayFrame(clip,seconds){
  if(!clip?.frames?.length)return null;
  const start=clip.frames[0].tick,end=clip.frames.at(-1).tick,t=Math.max(start,Math.min(end,start+Math.max(0,seconds)/FDSpatial.DT));let i=0;
  while(i+1<clip.frames.length&&clip.frames[i+1].tick<=t)i++;
  const a=clip.frames[i],b=clip.frames[Math.min(i+1,clip.frames.length-1)],f=b.tick===a.tick?0:(t-a.tick)/(b.tick-a.tick);
  // Never interpolate a kickoff or discontinuous stoppage across the field.
  const frame=f===0||a.stopped!==b.stopped||a.half!==b.half?a:interpolate(a,b,f);
  return {frame,done:t>=end};
 }
 function paintPitch(ctx){
  for(let i=0;i<14;i++){ctx.fillStyle=i%2?'#326747':'#2a5c3e';ctx.fillRect(i*7.5,0,7.5,68)}
  ctx.strokeStyle='#d8e9dc';ctx.lineWidth=.22;ctx.strokeRect(.5,.5,104,67);ctx.beginPath();ctx.moveTo(52.5,.5);ctx.lineTo(52.5,67.5);ctx.stroke();ctx.beginPath();ctx.arc(52.5,34,9.15,0,Math.PI*2);ctx.stroke();
  ctx.strokeRect(.5,13.84,16,40.32);ctx.beginPath();ctx.arc(11,34,9.15,-.93,.93);ctx.stroke();ctx.beginPath();ctx.arc(94,34,9.15,Math.PI-.93,Math.PI+.93);ctx.stroke();ctx.strokeRect(88.5,13.84,16,40.32);ctx.strokeRect(.5,24.84,5,18.32);ctx.strokeRect(99.5,24.84,5,18.32);
  ctx.fillStyle='#e8efdf';for(const x of [11,52.5,94]){ctx.beginPath();ctx.arc(x,34,.24,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#dcebdc66';ctx.fillRect(0,30.34,1,7.32);ctx.fillRect(104,30.34,1,7.32);
 }
 // Cap raster work independently of device DPR; simulation coordinates never change.
 function backingSize(width,dpr=1){
  const w=Number.isFinite(width)&&width>0?width:1050,r=Number.isFinite(dpr)&&dpr>0?dpr:1;
  const pixels=Math.round(Math.max(315,Math.min(1260,w*Math.min(1.5,r))));
  return {width:pixels,height:Math.round(pixels*68/105)}
 }
 function resizePitch(l){
  const w=l.canvas.getBoundingClientRect().width;if(!w)return false;
  const size=backingSize(w,typeof devicePixelRatio==='number'?devicePixelRatio:1);
  if(l.pitch&&l.canvas.width===size.width&&l.canvas.height===size.height)return false;
  l.canvas.width=size.width;l.canvas.height=size.height;
  const pitch=document.createElement('canvas');pitch.width=size.width;pitch.height=size.height;
  const ctx=pitch.getContext('2d');if(ctx){ctx.setTransform(size.width/105,0,0,size.height/68,0,0);paintPitch(ctx);l.pitch=pitch}else l.pitch=null;
  return true
 }
 function draw(l,f,dt=0){
  const c=l.canvas,ctx=l.ctx;l.cam=cameraStep(l.cam,f.ball,l.camera,dt);const scale=c.width/l.cam.w,sy=c.height/l.cam.h;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,c.width,c.height);ctx.setTransform(scale,0,0,sy,-(l.cam.x-l.cam.w/2)*scale,-(l.cam.y-l.cam.h/2)*sy);
  if(l.pitch)ctx.drawImage(l.pitch,0,0,105,68);else paintPitch(ctx);
  for(const p of f.players){
   ctx.fillStyle=l.colors[p.team];ctx.strokeStyle=p.team===0?'#ffffff':'#172732';ctx.lineWidth=.25;ctx.beginPath();ctx.arc(p.x,p.y,1.32,0,2*Math.PI);ctx.fill();ctx.stroke();

   ctx.fillStyle=p.pos==='GK'?'#ffe9a6':'#eef5ef';ctx.font='bold 1.35px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(l.numbers.get(p.key)||p.pos,p.x,p.y);
   if(l.names==='all'||l.names==='carrier'&&p.key===f.owner){ctx.font='1.25px system-ui';ctx.fillStyle='#f2f5ee';ctx.fillText(l.labels.get(p.key)||p.pos,p.x,p.y+2.35)}
  }
  ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(f.ball.x,f.ball.y+.35,.65,.35,0,0,2*Math.PI);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#152a21';ctx.lineWidth=.16;ctx.beginPath();ctx.arc(f.ball.x,f.ball.y-(f.ball.z||0)*.65,.56+Math.min(.3,(f.ball.z||0)*.04),0,2*Math.PI);ctx.fill();ctx.stroke();
 }
 function renderScore(l,score,penalties){
  const key=score.join(':')+'|'+(penalties?.join(':')||'');if(l.scoreKey===key)return;l.scoreKey=key;
  const team=i=>{const el=document.createElement('span');el.className='fd-broadcast-team';const sw=document.createElement('i');sw.style.background=l.colors[i];el.append(sw,document.createTextNode(l.teamNames[i]));return el};
  const center=document.createElement('strong');center.className='fd-broadcast-result';center.textContent=score.join(' – ');
  if(penalties){const small=document.createElement('small');small.textContent='Penaltılar '+penalties.join(' – ');center.append(small)}
  l.score.replaceChildren(team(0),center,team(1));
 }
 function update(l){
  const s=l.state,sec=Math.floor(FDSpatial.matchSecond(s)),reg=[45,90,105,120][s.half-1],time=sec>=reg*60?reg+' + '+Math.floor((sec-reg*60)/60)+':'+String(sec%60).padStart(2,'0'):String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  renderScore(l,s.score,s.shootout?.score);l.time.textContent=s.shootout?'Seri penaltılar':time;l.format.disabled=!!l.session||s.tick>0||l.playing;syncShootout(l);
  l.status.textContent=s.finished?'Maç sonu'+(s.winner!==null?' · Kazanan: '+l.teamNames[s.winner]:''):s.shootout?'Seri penaltılar · '+l.teamNames[s.shootout.next]:s.halfTime?(s.half===2?'Uzatma arası':'Devre arası'):s.restart?'Oyun durdu · '+(labels[s.restart.kind]||s.restart.kind):l.playing?'Canlı simülasyon':'Duraklatıldı';
  l.toggle.textContent=s.shootout?'Sıradaki penaltı':s.halfTime?({1:'İkinci yarıyı başlat',2:'Uzatmayı başlat',3:'Uzatmanın ikinci yarısı'}[s.half]||'Devam et'):l.playing?'Duraklat':'Oynat';l.toggle.disabled=s.finished;if(l.fastButton){l.fastButton.disabled=s.finished||!!s.shootout||l.playing||!!l.replay;l.fastButton.textContent=s.halfTime?'Sonraki devreyi hızlı simüle et':'Devre / maç sonuna simüle et'}if(l.save){l.save.hidden=!s.finished;l.save.disabled=!s.finished||!!l.replay||l.session.phase()!=='open';}
  l.stats.textContent='Şut '+s.stats.map(q=>q.shots).join(' – ')+' | Pas '+s.stats.map(q=>q.passes).join(' – ')+' | Faul '+s.stats.map(q=>q.fouls).join(' – ')+' | xG '+s.stats.map(q=>q.xg.toFixed(2)).join(' – ');
  syncArchive(l);syncSubs(l);l.replayButton.disabled=!l.rec.clips.length||!!l.replay||l.fastForward;l.replayButton.textContent='Tekrar izle ('+l.rec.clips.length+')';
  syncPerformance(l);syncAnalysis(l);const e=s.events.at(-1);if(e?.type==='coach')l.event.textContent=e.reason;else if(e)l.event.textContent=(labels[e.type]||e.type)+' · '+(e.player==null?'':l.labels.get(e.team+':'+e.player)||'');
 }
 const labels={shootoutStart:'Seri penaltılar başladı',shootoutKick:'Seri penaltı',shootoutEnd:'Penaltı serisi bitti',extraTime:'Uzatma devreleri',injury:'Sakatlık',advantage:'Avantaj',advantageRecall:'Avantaj geri alındı',advantagePlayed:'Avantaj gerçekleşti',addedTime:'Ek süre',shield:'Top saklama',duelWon:'İkili mücadele kazanıldı',parry:'Kaleci sektirdi',cross:'Orta',longBall:'Uzun hava topu',header:'Kafa vuruşu',aerialWon:'Hava topu kazanıldı',turnover:'Top el değiştirdi',coach:'Rakip teknik direktör kararı',substitution:'Oyuncu değişikliği',tactic:'Taktik değişti',goal:'Gol',pass:'Pas',receive:'Top kontrolü',interception:'Pas arası',shot:'Şut',save:'Kurtarış',claim:'Kaleci topu aldı',block:'Blok',tackle:'Top kapma',foul:'Faul',yellow:'Sarı kart',red:'Kırmızı kart',penalty:'Penaltı',freeKick:'Serbest vuruş',throw:'Taç',corner:'Korner',goalKick:'Aut',offside:'Ofsayt',kickoff:'Başlama',halfTime:'Devre arası',fullTime:'Maç sonu',restart:'Oyun başladı',recover:'Top kazanıldı'};
 function syncShootout(l){
  const s=l.state,q=s.shootout;l.shootoutPanel.hidden=!q;if(!q){l.shootoutKey=null;return;}
  const key=q.kicks.map(k=>k.team+':'+k.player+':'+k.result).join('|');if(l.shootoutKey===key)return;l.shootoutKey=key;
  l.shootoutList.replaceChildren();for(const k of q.kicks){const item=document.createElement('li');item.textContent=l.teamNames[k.team]+' · '+(l.labels.get(k.team+':'+k.player)||k.player)+' · '+({goal:'Gol',save:'Kurtarış',miss:'Dışarı'}[k.result]);l.shootoutList.append(item)}
 }
 function syncPerformance(l){
  if(!l.performance||!l.performance.open)return;
  const key=Math.floor(l.state.tick/25)+'|'+l.state.replaced.length+'|'+l.state.dismissed.length+'|'+l.state.finished;if(l.performanceKey===key)return;l.performanceKey=key;
  const body=l.performance.querySelector('tbody');body.replaceChildren();for(const p of FDSpatial.performanceReport(l.state,l.team)){const tr=document.createElement('tr');for(const value of [l.labels.get(p.key)||p.pos,p.pos,p.active?(p.injuryLevel===2?'Sakat · değişim önerilir':p.injuryLevel===1?'Hafif sakat':'Sahada'):'Çıktı',p.minutes,p.rating===null?'—':p.rating.toFixed(1),Math.round(p.fitness)+'%',p.distanceKm.toFixed(2),p.completed+'/'+p.passes,p.tackles,p.shots,p.xg.toFixed(2),p.goals,p.assists,p.keyPasses,p.xa.toFixed(2)]){const td=document.createElement('td');td.textContent=String(value);tr.append(td)}body.append(tr)}
 }
 function syncAnalysis(l){
  if(!l.analysis?.open)return;
  const s=l.state,key=Math.floor(s.tick/25)+'|'+s.score.join(':')+'|'+s.events.length+'|'+s.teams[l.team].tempo+'|'+s.teams[l.team].press+'|'+s.teams[l.team].build+'|'+JSON.stringify(s.substitutions[l.team].pending||null)+'|'+s.substitutions[l.team].count;
  if(l.analysisKey===key)return;l.analysisKey=key;
  const a=FDSpatial.teamAnalysis(s,l.team),ctx=l.heatCanvas.getContext('2d'),w=l.heatCanvas.width/8,h=l.heatCanvas.height/6,max=Math.max(1,...a.heat);
  ctx.fillStyle='#244f39';ctx.fillRect(0,0,l.heatCanvas.width,l.heatCanvas.height);
  for(let i=0;i<48;i++){ctx.fillStyle='rgba(243,184,62,'+(a.heat[i]/max*.86)+')';ctx.fillRect(i%8*w,Math.floor(i/8)*h,w-1,h-1)}
  ctx.strokeStyle='#dce9db';ctx.lineWidth=1;ctx.strokeRect(1,1,l.heatCanvas.width-2,l.heatCanvas.height-2);ctx.beginPath();ctx.moveTo(l.heatCanvas.width/2,0);ctx.lineTo(l.heatCanvas.width/2,l.heatCanvas.height);ctx.stroke();
  l.possession.textContent=(a.possession===null?'Topa sahip olma: —':'Kontrollü topa sahip olma: %'+a.possession)+' | xG: '+a.xg.toFixed(2)+' | Net fırsat: '+a.bigChances+' | Asist: '+s.stats[l.team].assists+' | Kilit pas: '+s.stats[l.team].keyPasses+' | xA: '+s.stats[l.team].xa.toFixed(2)+' | Ara pası: '+s.stats[l.team].throughCompleted+'/'+s.stats[l.team].throughBalls;
  l.links.replaceChildren();for(const link of a.connections){const el=document.createElement('li');el.textContent=(l.labels.get(link.from)||link.from)+' → '+(l.labels.get(link.to)||link.to)+' · '+link.count+' pas';l.links.append(el)}
  l.advice.replaceChildren();const advice=FDSpatial.managerAdvice(s,l.team);
  if(!advice.length){const el=document.createElement('p');el.textContent='Şu an güçlü bir müdahale önerisi yok.';l.advice.append(el)}
  for(const item of advice){const el=document.createElement('p');el.textContent=item.reason;if(item.kind==='sub'){el.textContent+=' · '+(l.labels.get(l.team+':'+item.out)||item.out)+' → '+(l.labels.get(l.team+':'+item.in)||item.in);const button=document.createElement('button');button.type='button';button.textContent='Uygula';button.disabled=!!s.substitutions[l.team].pending;button.onclick=()=>requestLiveSub(l,item.out,item.in);el.append(' ',button)}else{const button=document.createElement('button');button.type='button';button.textContent='Uygula';button.onclick=()=>{pause(l);if(FDSpatial.setTactic(s,l.team,item.key,item.value)){const title={tempo:'Tempo',press:'Pres',build:'Pas anlayışı'}[item.key],select=l.dialog.querySelector('[aria-label="Maç '+title+'"]');if(select)select.value=item.value;l.analysisKey=null;update(l)}};el.append(' ',button)}l.advice.append(el)}
 }
 function syncSubs(l){
  if(!l.subOut)return;const state=l.state,sub=state.substitutions[l.team],active=state.players.filter(p=>p.team===l.team),key=active.map(p=>p.id).join(',')+'|'+sub.used.join(',');
  if(key!==l.subKey){l.subKey=key;const old=l.subOut.value;l.subOut.replaceChildren();for(const p of active){const o=document.createElement('option');o.value=String(p.id);o.textContent=(l.labels.get(p.key)||p.pos)+' · '+p.pos;l.subOut.append(o)}if(active.some(p=>String(p.id)===old))l.subOut.value=old;syncIncoming(l)}
  const pending=sub.pending,legal=FDSpatial.canQueueSubstitution(state,l.team,Number(l.subOut.value),Number(l.subIn.value)),immediate=FDSpatial.canSubstitute(state,l.team,Number(l.subOut.value),Number(l.subIn.value));
  l.subOut.disabled=l.subIn.disabled=!!pending||state.finished||!!state.shootout;
  l.subApply.disabled=!!l.replay||(!pending&&!legal);
  l.subApply.textContent=pending?'Değişikliği iptal et':immediate?'Değiştir':'İlk duruşta değiştir';
  const who=id=>l.labels.get(l.team+':'+id)||String(id);
  l.subNote.textContent=sub.count+'/5 değişiklik · '+sub.windows+'/3 oyun duruşu · '+(pending?who(pending.out)+' → '+who(pending.in)+' (ilk uygun duruşta)':state.finished?'Maç bitti':state.shootout?'Penaltılar başladı':sub.count>=5?'Değişiklik hakkı doldu':immediate?'Değişiklik yapılabilir':legal?'Değişiklik emri verebilirsin':'Uygun oyuncu veya değişiklik hakkı yok');
 }
 function requestLiveSub(l,outId,inId){
  if(l!==lab||l.replay||!FDSpatial.requestSubstitution(l.state,l.team,outId,inId))return false;
  l.prev=l.next=copy(l.state);l.acc=0;l.analysisKey=null;l.performanceKey=null;draw(l,l.next);update(l);return true
 }
 function syncIncoming(l){const sub=l.state.substitutions[l.team],out=l.state.players.find(p=>p.team===l.team&&p.id===Number(l.subOut.value)),old=l.subIn.value;l.subIn.replaceChildren();for(const p of sub.bench.filter(p=>!sub.used.includes(p.id)&&p.eligiblePositions.includes(out?.pos))){const o=document.createElement('option');o.value=String(p.id);o.textContent=(p.name||p.pos)+' · '+p.pos+' · %'+Math.round(p.fitness);l.subIn.append(o)}if(Array.from(l.subIn.options).some(o=>o.value===old))l.subIn.value=old}
 function syncArchive(l){
  const ids=l.rec.clips.map(c=>c.id).join(',');if(ids===l.archiveKey)return;l.archiveKey=ids;const old=l.archive.value;l.archive.replaceChildren();
  for(const c of l.rec.clips.slice().reverse()){const opt=document.createElement('option');opt.value=String(c.id);opt.textContent=Math.floor(c.event.second/60)+"′ · "+(labels[c.event.type]||c.event.type);l.archive.append(opt)}
  if(l.rec.clips.some(c=>String(c.id)===old))l.archive.value=old;l.archive.disabled=!l.rec.clips.length;
 }
 function pause(l){const wasReplay=!!l.replay,wasFast=l.fastForward;if(wasFast){l.rec.ring=[];l.rec.pending=[];l.rec.lastTick=null;record(l.rec,copy(l.state),l.state)}l.playing=false;l.fastForward=false;l.replay=null;if(l.raf!==null)cancelAnimationFrame(l.raf);l.raf=null;l.last=null;l.lastUiUpdate=undefined;l.fpsStart=null;l.fpsCount=0;l.fps.textContent='Duraklatıldı';if(wasReplay)draw(l,copy(l.state));update(l)}
 function playReplay(l,now){
  if(l!==lab||!l.dialog.isConnected||!l.dialog.open||document.hidden){pause(l);return}
  if(!l.replay)return;const r=l.replay;if(r.start===null)r.start=now;const result=replayFrame(r.clip,(now-r.start)/1000);if(!result){pause(l);return}
  draw(l,result.frame,.016);l.status.textContent='TEKRAR · '+(labels[r.clip.event.type]||r.clip.event.type);l.time.textContent='Tekrar '+Math.floor(result.frame.tick*FDSpatial.DT/60)+"′";renderScore(l,result.frame.score);
  if(result.done){const resume=r.auto&&l.mode==='highlights'&&!l.state.finished&&!l.state.halfTime&&!l.state.shootout;l.replay=null;l.raf=null;draw(l,copy(l.state),.1);if(resume){l.playing=true;l.last=null;l.raf=requestAnimationFrame(ts=>frame(l,ts))}update(l);return}
  l.raf=requestAnimationFrame(ts=>playReplay(l,ts));
 }
 function startReplay(l,clip=null,auto=false){clip=clip||l.rec.clips.find(c=>String(c.id)===l.archive.value)||l.rec.clips.at(-1);if(!clip)return;pause(l);l.replay={clip,start:null,auto};syncSubs(l);l.replayButton.disabled=true;l.status.textContent='TEKRAR';l.toggle.textContent='Tekrarı kapat';l.toggle.disabled=false;l.raf=requestAnimationFrame(ts=>playReplay(l,ts))}
 function frame(l,now){
  if(l!==lab||!l.dialog.isConnected||!l.dialog.open||document.hidden){pause(l);return}
  if(!l.playing)return;
  if(l.fastForward){advancePeriod(l.state);l.prev=l.next=copy(l.state);l.acc=0;draw(l,l.next,.05);if(l.lastUiUpdate===undefined||now-l.lastUiUpdate>=100||l.state.halfTime||l.state.finished||l.state.shootout){l.lastUiUpdate=now;update(l)}if(l.state.halfTime||l.state.finished||l.state.shootout){record(l.rec,l.next,l.state);pause(l);return}l.status.textContent='Devre sonuna hızlı simülasyon';l.raf=requestAnimationFrame(ts=>frame(l,ts));return}
  if(l.mode==='highlights'){const found=searchHighlight(l.state,l.rec,60);l.prev=l.next=copy(l.state);l.acc=0;draw(l,l.next,.05);if(l.lastUiUpdate===undefined||now-l.lastUiUpdate>=100||found.clip||l.state.halfTime||l.state.finished||l.state.shootout){l.lastUiUpdate=now;update(l)}if(found.clip){startReplay(l,found.clip,true);return}if(l.state.halfTime||l.state.finished||l.state.shootout){pause(l);return}l.status.textContent='Önemli an aranıyor · maç simüle ediliyor';l.raf=requestAnimationFrame(ts=>frame(l,ts));return}
  const dt=l.last===null?0:(now-l.last)/1000;l.last=now;
  const r=advance(l.state,l.acc,dt,l.speed,(snap,state)=>record(l.rec,snap,state));l.acc=r.acc;if(r.n){l.prev=r.prev;l.next=r.next}
  draw(l,interpolate(l.prev,l.next,l.acc/FDSpatial.DT),dt);
  if(r.n&&(l.lastUiUpdate===undefined||now-l.lastUiUpdate>=100||l.state.halfTime||l.state.finished)){l.lastUiUpdate=now;update(l)}
  if(l.fpsStart===null)l.fpsStart=now;l.fpsCount++;if(now-l.fpsStart>=1000){l.fps.textContent=Math.round(l.fpsCount*1000/(now-l.fpsStart))+' FPS (çizim döngüsü)';l.fpsStart=now;l.fpsCount=0}
  if(l.state.halfTime||l.state.finished||l.state.shootout){flush(l.rec);draw(l,copy(l.state));pause(l);return}
  l.raf=requestAnimationFrame(ts=>frame(l,ts));
 }
 function detach(l){pause(l);l.resizeObserver?.disconnect();lab=null;if(l.dialog.open)l.dialog.close();l.dialog.remove();l.opener?.focus?.()}
 function close(){if(!lab)return;const l=lab;if(l.session&&!confirm('Bu maç iptal edilecek; kariyer kaydı değişmeyecek. Emin misin?'))return;detach(l);if(l.session&&l.session.cancel())l.callbacks.cancel()}
 function open(m,callbacks=null){
  if(!m||m.finished||lab||!callbacks)return false;
  fdStopAuto();fdBroadcastControlsRefresh();
  const session=FDSpatialCareer.liveSession(m,FDSpatial),state=session.state,opener=document.activeElement,dialog=document.createElement('dialog');dialog.className='fd-spatial-lab';dialog.setAttribute('aria-label','Canlı maç');
  dialog.innerHTML='<header><div><small>MAÇ MERKEZİ</small><h2>Canlı maç</h2></div><button type="button" data-close aria-label="Maçı kapat">✕</button></header><p class="fd-lab-warning">Maç sonunda sonucu kaydederek kariyerine devam et.</p><div class="fd-lab-score" data-score></div><div class="fd-lab-meta"><b data-time></b><span data-status></span><span data-fps hidden></span></div><canvas width="1050" height="680" aria-label="Canlı maç sahası"></canvas><div class="fd-lab-controls"><button type="button" data-toggle>Oynat</button><button type="button" data-fast>Devre / maç sonuna simüle et</button><label>Maç türü <select aria-label="Maç türü"><option value="league">Lig</option><option value="knockout">Tek maçlı eleme</option></select></label><label>Hız <select aria-label="Maç hızı"><option value="1">1× Gerçek zaman</option><option value="5" selected>5×</option><option value="10">10×</option><option value="20">20×</option></select></label></div><p data-stats></p><p data-event aria-live="polite"></p><details class="fd-match-view-options"><summary>Görüntü ve tekrar ayarları</summary><div class="fd-lab-controls"><label>İsimler <select aria-label="Maç isimleri"><option value="carrier">Topa sahip</option><option value="all">Tümü</option><option value="none">Kapalı</option></select></label><label>Yayın <select aria-label="Maç yayın modu"><option value="full">Tam maç</option><option value="highlights">Önemli anlar</option></select></label><label>Kamera <select aria-label="Maç kamerası"><option value="wide">Tam saha</option><option value="follow">Top takibi</option></select></label><label>Pozisyon arşivi <select aria-label="Maç pozisyon arşivi" disabled></select></label><button type="button" data-replay disabled>Tekrar izle (0)</button></div></details><section data-shootout hidden><h3>Seri penaltılar</h3><p>Vuruşlar sırayla sonuçlandırılır; normal maç skoruna ve gol istatistiğine eklenmez.</p><ol data-shootout-list></ol></section><details class="fd-lab-tactics"><summary>Maç içi taktikler</summary><div data-tactics class="fd-lab-controls"></div><small>Talimatlar maçın sonraki kararlarını etkiler.</small></details><details><summary>Oyuncu değişikliği</summary><div class="fd-lab-controls"><label>Çıkan <select aria-label="Maç çıkan oyuncu"></select></label><label>Giren <select aria-label="Maç giren oyuncu"></select></label><button type="button" data-sub-apply>Değiştir</button></div><p data-sub-note></p></details><details data-performance><summary>Futbolcu performansı</summary><div style="overflow-x:auto"><table><thead><tr><th>Oyuncu</th><th>Mevki</th><th>Durum</th><th>DK</th><th>Puan</th><th>Kond.</th><th>km</th><th>Pas</th><th>Top kapma</th><th>Şut</th><th>xG</th><th>Gol</th><th>Asist</th><th>Kilit pas</th><th>xA</th></tr></thead><tbody></tbody></table></div><small>Maç olayları ve açık oyun mesafesi.</small></details><details data-analysis><summary>Maç analizi ve asistan menajer</summary><p data-possession></p><small>xG: vuruş anındaki konuma ve savunma baskısına dayalı gol beklentisi. Net fırsat: xG ≥ 0.30.</small><canvas data-heat width="320" height="204" aria-label="Takımın hücum yönüne göre açık oyun konum yoğunluğu"></canvas><small>Konum yoğunluğu · iki devre aynı hücum yönüne dönüştürülür. Sıcak renkler daha sık bulunulan bölgeleri gösterir.</small><h4>Başarılı pas bağlantıları</h4><ol data-links></ol><h4>Asistan önerileri</h4><div data-advice></div></details>';
  if(session){dialog.setAttribute('aria-label','Canlı maç');dialog.querySelector('header small').textContent='MAÇ MERKEZİ';dialog.querySelector('header h2').textContent=m.cupId?'Kupa maçı':'Lig maçı';dialog.querySelector('.fd-lab-warning').textContent='Maç bitince sonucu kaydet.';const save=document.createElement('button');save.type='button';save.className='primary';save.dataset.careerSave='';save.textContent='Maçı kaydet ve haftayı tamamla';save.hidden=true;dialog.append(save);const error=document.createElement('p');error.dataset.careerError='';error.setAttribute('role','alert');dialog.append(error)}
  document.body.append(dialog);const $=q=>dialog.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d');if(!ctx){dialog.remove();return false}
  const colors=fdLivePalette(m),numbers=new Map(),names=new Map();m.sides.forEach((s,team)=>s.line.forEach((id,i)=>{const p=s.players[id];if(p){numbers.set(team+':'+id,i+1);names.set(team+':'+id,escText(p.name).split(/\s+/).at(-1))}}));
  const snap=copy(state),l={dialog,opener,state,session,callbacks,save:$('[data-career-save]'),canvas,ctx,team:Math.max(0,m.sides.findIndex(s=>s.mine)),subOut:$('[aria-label="Maç çıkan oyuncu"]'),subIn:$('[aria-label="Maç giren oyuncu"]'),subApply:$('[data-sub-apply]'),subNote:$('[data-sub-note]'),subKey:null,format:$('[aria-label="Maç türü"]'),shootoutPanel:$('[data-shootout]'),shootoutList:$('[data-shootout-list]'),performance:$('[data-performance]'),performanceKey:null,analysis:$('[data-analysis]'),analysisKey:null,heatCanvas:$('[data-heat]'),possession:$('[data-possession]'),links:$('[data-links]'),advice:$('[data-advice]'),colors:[colors.home,colors.away],teamNames:m.sides.map(s=>s.name),numbers,labels:names,names:'carrier',mode:'full',camera:'wide',cam:{x:52.5,y:34,w:105,h:68},rec:recorder(),replay:null,archive:$('[aria-label="Maç pozisyon arşivi"]'),archiveKey:null,replayButton:$('[data-replay]'),speed:5,playing:false,raf:null,last:null,acc:0,prev:snap,next:snap,fpsStart:null,fpsCount:0,score:$('[data-score]'),time:$('[data-time]'),status:$('[data-status]'),fps:$('[data-fps]'),toggle:$('[data-toggle]'),fastButton:$('[data-fast]'),fastForward:false,stats:$('[data-stats]'),event:$('[data-event]')};lab=l;
  $('[data-close]').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',()=>{if(l===lab){detach(l);if(l.session&&l.session.cancel())l.callbacks.cancel()}});
  if(session){l.save.onclick=()=>{if(l!==lab||l.replay||session.phase()!=='open')return;let result;try{result=session.finish(callbacks.current)}catch(error){$('[data-career-error]').textContent='Maç kaydedilemedi: '+error.message;return}detach(l);callbacks.finish(result)};l.format.value=state.knockout?'knockout':'league';l.format.parentElement.hidden=true;dialog.querySelector('.fd-lab-tactics summary').textContent='Maç içi taktikler';dialog.querySelector('.fd-lab-tactics small').textContent='Talimatlar bu kariyer maçının sonraki kararlarını etkiler.'}
  l.toggle.onclick=()=>{if(l.replay){pause(l);draw(l,copy(l.state),.1);return}if(l.playing){pause(l);return}if(state.finished)return;if(state.shootout){FDSpatial.shootoutKick(state);update(l);return}if(state.halfTime){FDSpatial.resume(state);l.acc=0;l.prev=l.next=copy(state)}l.playing=true;l.last=null;l.raf=requestAnimationFrame(ts=>frame(l,ts));update(l)};
  l.fastButton.onclick=()=>{if(l.playing||l.replay||state.finished||state.shootout)return;if(state.halfTime&&!FDSpatial.resume(state))return;flush(l.rec);l.rec.ring=[];l.rec.lastTick=null;l.prev=l.next=copy(state);l.acc=0;l.fastForward=true;l.playing=true;l.last=null;l.raf=requestAnimationFrame(ts=>frame(l,ts));update(l)};
  l.format.onchange=()=>{if(session)return;if(!FDSpatial.setKnockout(state,l.format.value==='knockout'))l.format.value=state.knockout?'knockout':'league';update(l)};
  $('[aria-label="Maç hızı"]').onchange=e=>{const v=Number(e.target.value);if([1,5,10,20].includes(v))l.speed=v};
  $('[aria-label="Maç isimleri"]').onchange=e=>{l.names=e.target.value;draw(l,interpolate(l.prev,l.next,l.acc/FDSpatial.DT))};
  $('[aria-label="Maç kamerası"]').onchange=e=>{l.camera=e.target.value==='follow'?'follow':'wide';if(!l.playing&&!l.replay){const w=l.camera==='follow'?63:105,h=w*68/105;l.cam={w,h,x:Math.max(w/2,Math.min(105-w/2,l.next.ball.x)),y:Math.max(h/2,Math.min(68-h/2,l.next.ball.y))};draw(l,interpolate(l.prev,l.next,l.acc/FDSpatial.DT))}};
  $('[aria-label="Maç yayın modu"]').onchange=e=>{pause(l);l.mode=e.target.value==='highlights'?'highlights':'full';l.acc=0;l.prev=l.next=copy(state);draw(l,l.next,.1)};
  const team=Math.max(0,m.sides.findIndex(s=>s.mine)),titles={mentality:'Oyun anlayışı',press:'Pres',width:'Genişlik',tempo:'Tempo',line:'Savunma çizgisi',build:'Pas anlayışı',marking:'Markaj',tackle:'Müdahale'},options={defense:'Savunma',balanced:'Dengeli',attack:'Hücum',low:'Düşük',normal:'Normal',high:'Yüksek',short:'Kısa',mixed:'Karma',direct:'Direkt',zonal:'Alan',man:'Adam',easy:'Temkinli',hard:'Sert'};
  for(const [key,values] of Object.entries(FDSpatial.instructions)){const label=document.createElement('label'),select=document.createElement('select');label.textContent=titles[key]+' ';select.setAttribute('aria-label','Maç '+titles[key]);for(const value of values){const opt=document.createElement('option');opt.value=value;opt.textContent=options[value];select.append(opt)}select.value=values.includes(state.teams[team][key])?state.teams[team][key]:values[0];select.onchange=()=>{pause(l);FDSpatial.setTactic(state,team,key,select.value);update(l)};label.append(select);$('[data-tactics]').append(label)}
  for(const p of state.substitutions[l.team].bench){names.set(l.team+':'+p.id,escText(p.name).split(/\s+/).at(-1));numbers.set(l.team+':'+p.id,12+state.substitutions[l.team].bench.indexOf(p))}
  l.subOut.onchange=()=>{syncIncoming(l);syncSubs(l)};l.subIn.onchange=()=>syncSubs(l);l.subApply.onclick=()=>{if(l.replay)return;if(state.substitutions[l.team].pending){FDSpatial.cancelSubstitution(state,l.team);l.analysisKey=null;update(l);return}requestLiveSub(l,Number(l.subOut.value),Number(l.subIn.value))};
  l.performance.addEventListener('toggle',()=>{l.performanceKey=null;syncPerformance(l)});l.analysis.addEventListener('toggle',()=>{l.analysisKey=null;syncAnalysis(l)});l.replayButton.onclick=()=>startReplay(l);record(l.rec,snap,state);dialog.showModal();resizePitch(l);if(typeof ResizeObserver!=='undefined'){l.resizeObserver=new ResizeObserver(()=>{if(l===lab&&resizePitch(l)&&!l.playing&&!l.replay)draw(l,copy(state))});l.resizeObserver.observe(canvas)}draw(l,snap);pause(l);return true
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&lab)pause(lab)});
 return Object.freeze({openCareer:(m,callbacks)=>open(m,callbacks),close,copy,backingSize,interpolate,advance,cameraStep,recorder,record,flush,replayFrame,searchHighlight,advancePeriod,status:()=>lab?{tick:lab.state.tick,half:lab.state.half,halfTime:lab.state.halfTime,finished:lab.state.finished,fastForward:lab.fastForward,playing:lab.playing,replaying:!!lab.replay,clips:lab.rec.clips.length,camera:lab.camera,mode:lab.mode,tactics:lab.state.teams.map(t=>({...t})),substitutions:lab.state.substitutions.map(s=>({count:s.count,windows:s.windows,pending:s.pending?{...s.pending}:null})),knockout:lab.state.knockout,shootout:lab.state.shootout?{score:lab.state.shootout.score.slice(),attempts:lab.state.shootout.attempts.slice()}:null,score:lab.state.score.slice()}:null});
})();
