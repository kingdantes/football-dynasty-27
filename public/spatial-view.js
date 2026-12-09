'use strict';
// Experimental broadcast, isolated from the career match. One RAF loop, fixed-step engine.
const FDSpatialView=(()=>{
 let lab=null;
 const escText=s=>String(s??'');
 const copy=s=>({ball:{x:s.ball.x,y:s.ball.y},players:s.players.map(p=>({key:p.key,id:p.id,team:p.team,pos:p.pos,x:p.x,y:p.y,vx:p.vx,vy:p.vy})),score:s.score.slice(),tick:s.tick,half:s.half,owner:s.ball.owner,stopped:!!s.restart});
 const interpolate=(a,b,f)=>{const t=Math.max(0,Math.min(1,f)),prev=new Map(a.players.map(p=>[p.key,p]));return {...b,ball:{x:a.ball.x+(b.ball.x-a.ball.x)*t,y:a.ball.y+(b.ball.y-a.ball.y)*t},players:b.players.map(p=>{const q=prev.get(p.key)||p;return {...p,x:q.x+(p.x-q.x)*t,y:q.y+(p.y-q.y)*t}})}};
 // Hard cap per display frame; discard excess wall time rather than consuming hidden match time.
 function advance(s,acc,dt,multiplier){
  acc+=Math.max(0,Math.min(.1,dt))*multiplier;let n=0,prev=null,next=null;
  while(acc+1e-9>=FDSpatial.DT&&n<12&&!s.halfTime&&!s.finished){prev=next||copy(s);FDSpatial.step(s);next=copy(s);if(next.stopped!==prev.stopped||s.events.at(-1)?.type==='kickoff'&&Math.abs(s.events.at(-1).second-s.tick*FDSpatial.DT)<1e-8)prev=next;acc=Math.max(0,acc-FDSpatial.DT);n++}
  return {acc:Math.min(acc,FDSpatial.DT),n,prev,next}
 }
 function draw(l,f){
  const c=l.canvas,ctx=l.ctx,scale=c.width/105,sy=c.height/68;
  ctx.setTransform(scale,0,0,sy,0,0);ctx.clearRect(0,0,105,68);
  for(let i=0;i<14;i++){ctx.fillStyle=i%2?'#326747':'#2a5c3e';ctx.fillRect(i*7.5,0,7.5,68)}
  ctx.strokeStyle='#d8e9dc';ctx.lineWidth=.22;ctx.strokeRect(.5,.5,104,67);ctx.beginPath();ctx.moveTo(52.5,.5);ctx.lineTo(52.5,67.5);ctx.stroke();ctx.beginPath();ctx.arc(52.5,34,9.15,0,Math.PI*2);ctx.stroke();
  ctx.strokeRect(.5,13.84,16,40.32);ctx.strokeRect(88.5,13.84,16,40.32);ctx.strokeRect(.5,24.84,5,18.32);ctx.strokeRect(99.5,24.84,5,18.32);
  ctx.fillStyle='#e8efdf';for(const x of [11,52.5,94]){ctx.beginPath();ctx.arc(x,34,.24,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#dcebdc66';ctx.fillRect(0,30.34,1,7.32);ctx.fillRect(104,30.34,1,7.32);
  for(const p of f.players){
   ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(p.x,p.y+.65,1.48,.75,0,0,2*Math.PI);ctx.fill();
   if(p.key===f.owner){ctx.strokeStyle='#fff2a5';ctx.lineWidth=.22;ctx.beginPath();ctx.arc(p.x,p.y,1.85,0,2*Math.PI);ctx.stroke()}
   ctx.fillStyle=l.colors[p.team];ctx.strokeStyle=p.team===0?'#ffffff':'#172732';ctx.lineWidth=.25;ctx.beginPath();ctx.arc(p.x,p.y,1.32,0,2*Math.PI);ctx.fill();ctx.stroke();
   ctx.fillStyle=p.pos==='GK'?'#ffe9a6':'#eef5ef';ctx.font='bold 1.35px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(l.numbers.get(p.key)||p.pos,p.x,p.y);
   if(l.names==='all'||l.names==='carrier'&&p.key===f.owner){ctx.font='1.25px system-ui';ctx.fillStyle='#f2f5ee';ctx.fillText(l.labels.get(p.key)||p.pos,p.x,p.y+2.35)}
  }
  ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(f.ball.x,f.ball.y+.35,.65,.35,0,0,2*Math.PI);ctx.fill();ctx.fillStyle='#fff';ctx.strokeStyle='#152a21';ctx.lineWidth=.16;ctx.beginPath();ctx.arc(f.ball.x,f.ball.y,.56,0,2*Math.PI);ctx.fill();ctx.stroke();
 }
 function update(l){
  const s=l.state,sec=Math.floor(s.tick*FDSpatial.DT),time=String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  l.score.textContent=l.teamNames[0]+'  '+s.score.join(' : ')+'  '+l.teamNames[1];l.time.textContent=time;
  l.status.textContent=s.finished?'Maç sonu':s.halfTime?'Devre arası':s.restart?'Oyun durdu · '+(labels[s.restart.kind]||s.restart.kind):l.playing?'Canlı simülasyon':'Duraklatıldı';
  l.toggle.textContent=s.halfTime?'İkinci yarıyı başlat':l.playing?'Duraklat':'Oynat';l.toggle.disabled=s.finished;
  l.stats.textContent='Şut '+s.stats.map(q=>q.shots).join(' – ')+' | Pas '+s.stats.map(q=>q.passes).join(' – ')+' | Faul '+s.stats.map(q=>q.fouls).join(' – ');
  const e=s.events.at(-1);if(e)l.event.textContent=(labels[e.type]||e.type)+' · '+(e.player==null?'':l.labels.get(e.team+':'+e.player)||'');
 }
 const labels={goal:'Gol',pass:'Pas',receive:'Top kontrolü',interception:'Pas arası',shot:'Şut',save:'Kurtarış',claim:'Kaleci topu aldı',block:'Blok',tackle:'Top kapma',foul:'Faul',yellow:'Sarı kart',red:'Kırmızı kart',penalty:'Penaltı',freeKick:'Serbest vuruş',throw:'Taç',corner:'Korner',goalKick:'Aut',offside:'Ofsayt',kickoff:'Başlama',halfTime:'Devre arası',fullTime:'Maç sonu',restart:'Oyun başladı',recover:'Top kazanıldı'};
 function pause(l){l.playing=false;if(l.raf!==null)cancelAnimationFrame(l.raf);l.raf=null;l.last=null;l.fpsStart=null;l.fpsCount=0;l.fps.textContent='Duraklatıldı';update(l)}
 function frame(l,now){
  if(l!==lab||!l.dialog.isConnected||!l.dialog.open||document.hidden){pause(l);return}
  if(!l.playing)return;
  const dt=l.last===null?0:(now-l.last)/1000;l.last=now;
  const r=advance(l.state,l.acc,dt,l.speed);l.acc=r.acc;if(r.n){l.prev=r.prev;l.next=r.next}
  draw(l,interpolate(l.prev,l.next,l.acc/FDSpatial.DT));if(r.n)update(l);
  if(l.fpsStart===null)l.fpsStart=now;l.fpsCount++;if(now-l.fpsStart>=1000){l.fps.textContent=Math.round(l.fpsCount*1000/(now-l.fpsStart))+' FPS (çizim döngüsü)';l.fpsStart=now;l.fpsCount=0}
  if(l.state.halfTime||l.state.finished){draw(l,copy(l.state));pause(l);return}
  l.raf=requestAnimationFrame(ts=>frame(l,ts));
 }
 function close(){if(!lab)return;const l=lab;pause(l);lab=null;if(l.dialog.open)l.dialog.close();l.dialog.remove();l.opener?.focus?.()}
 function open(m){
  if(!m||m.finished||lab)return false;
  fdStopAuto();fdBroadcastControlsRefresh();
  const state=FDSpatial.fromMatch(m,219),opener=document.activeElement,dialog=document.createElement('dialog');dialog.className='fd-spatial-lab';dialog.setAttribute('aria-label','Deneysel fiziksel maç laboratuvarı');
  dialog.innerHTML='<header><div><small>v2.19 GELİŞTİRME LABORATUVARI</small><h2>Fiziksel maç denemesi</h2></div><button type="button" data-close aria-label="Denemeyi kapat">✕</button></header><p class="fd-lab-warning">Bağımsız deneme · Kariyer sonucuna veya kayda işlemez. Mevcut kadro ve taktiklerden yeni bir 0:0 maç başlatır.</p><div class="fd-lab-score" data-score></div><div class="fd-lab-meta"><b data-time></b><span data-status></span><span data-fps></span></div><canvas width="1050" height="680" aria-label="Fiziksel motorun hesapladığı oyuncu ve top konumları"></canvas><div class="fd-lab-controls"><button type="button" data-toggle>Oynat</button><label>Hız <select aria-label="Deneme hızı"><option value="1">1× Gerçek zaman</option><option value="5" selected>5×</option><option value="10">10×</option><option value="20">20×</option></select></label><label>İsimler <select aria-label="Deneme isimleri"><option value="carrier">Topa sahip</option><option value="all">Tümü</option><option value="none">Kapalı</option></select></label></div><p data-stats></p><p data-event aria-live="polite"></p>';
  document.body.append(dialog);const $=q=>dialog.querySelector(q),canvas=$('canvas'),ctx=canvas.getContext('2d');if(!ctx){dialog.remove();return false}
  const colors=fdLivePalette(m),numbers=new Map(),names=new Map();m.sides.forEach((s,team)=>s.line.forEach((id,i)=>{const p=s.players[id];if(p){numbers.set(team+':'+id,i+1);names.set(team+':'+id,escText(p.name).split(/\s+/).at(-1))}}));
  const snap=copy(state),l={dialog,opener,state,canvas,ctx,colors:[colors.home,colors.away],teamNames:m.sides.map(s=>s.name),numbers,labels:names,names:'carrier',speed:5,playing:false,raf:null,last:null,acc:0,prev:snap,next:snap,fpsStart:null,fpsCount:0,score:$('[data-score]'),time:$('[data-time]'),status:$('[data-status]'),fps:$('[data-fps]'),toggle:$('[data-toggle]'),stats:$('[data-stats]'),event:$('[data-event]')};lab=l;
  $('[data-close]').onclick=close;dialog.addEventListener('cancel',e=>{e.preventDefault();close()});dialog.addEventListener('close',()=>{if(l===lab)close()});
  l.toggle.onclick=()=>{if(l.playing){pause(l);return}if(state.finished)return;if(state.halfTime){FDSpatial.resume(state);l.acc=0;l.prev=l.next=copy(state)}l.playing=true;l.last=null;l.raf=requestAnimationFrame(ts=>frame(l,ts));update(l)};
  $('[aria-label="Deneme hızı"]').onchange=e=>{const v=Number(e.target.value);if([1,5,10,20].includes(v))l.speed=v};
  $('[aria-label="Deneme isimleri"]').onchange=e=>{l.names=e.target.value;draw(l,interpolate(l.prev,l.next,l.acc/FDSpatial.DT))};
  dialog.showModal();draw(l,snap);pause(l);return true
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&lab)pause(lab)});
 return Object.freeze({open,close,copy,interpolate,advance,status:()=>lab?{tick:lab.state.tick,playing:lab.playing,score:lab.state.score.slice()}:null});
})();
