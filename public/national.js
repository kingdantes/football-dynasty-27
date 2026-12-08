'use strict';
// National team management runs alongside club career. Eligibility is source nationality only;
// this is not a licensed national roster, FIFA ranking, qualifying or tournament format.
const fdNationalWeeks=[11,23,35,49];
let fdNatCache=null,fdNatRef=null,fdNatYear=0;
function fdNationalPool(){
 if(fdNatCache&&fdNatRef===S.players&&fdNatYear===S.year)return fdNatCache;
 let groups=new Map();for(let p of S.players){let nat=String(p.nat||'').trim();if(!nat||nat==='Bilinmiyor'||nat==='Diğer'||p.retired)continue;if(!groups.has(nat))groups.set(nat,[]);groups.get(nat).push(p)}
 fdNatCache=new Map([...groups].filter(([_,ps])=>ps.length>=18&&ps.some(p=>p.pos==='GK')).map(([nat,ps])=>[nat,ps.sort((a,b)=>b.ability-a.ability)]));fdNatRef=S.players;fdNatYear=S.year;return fdNatCache;
}
function fdNational(){return S.fdNational||(S.fdNational={manager:'',formation:'4-3-3',callups:[],results:[],history:[],titles:0,year:0,cup:null})}
function fdNatRating(nat){let ps=fdNationalPool().get(nat)||[];return ps.length?ps.slice(0,18).reduce((s,p)=>s+p.ability,0)/Math.min(ps.length,18):0}
function fdNatInit(){
 let n=fdNational(),nations=[...fdNationalPool().keys()].sort((a,b)=>fdNatRating(b)-fdNatRating(a)),ids=nations.slice(0,16);
 if(n.manager&&nations.includes(n.manager)&&!ids.includes(n.manager)){ids.pop();ids.push(n.manager)}
 n.year=S.year;n.cup={teams:fdShuffle(ids),round:0,matches:[],winner:'',deferred:S.week>fdNationalWeeks[0]};return n;
}
function fdNatGet(){let n=fdNational();if(n.year!==S.year)fdNatInit();return n}
function fdNatCandidates(nat,formation){
 let n=fdNational(),pool=fdNationalPool().get(nat)||[],slots=formationMap[formation]||POS;
 let preferred=nat===n.manager?n.callups:[],available=pool.filter(p=>!p.injury&&p.fitness>=25);
 let sorted=available.slice().sort((a,b)=>b.ability-a.ability);
 let list=sorted.filter(p=>preferred.includes(p.id));for(let p of sorted){if(list.length>=26)break;if(!list.includes(p))list.push(p)}
 // Explicit keeper and per-position depth even when top 26 are outfielders.
 for(let pos of new Set(slots)){let count=slots.filter(x=>x===pos).length;let exact=available.filter(p=>p.pos===pos).slice(0,count);for(let p of exact)if(!list.includes(p))list.push(p)}
 let weights=slots.map(pos=>list.map(p=>fdGrade(p,pos,'best')+(preferred.includes(p.id)?15:0)).concat(Array(slots.length).fill(-500)));
 let line=fdAssignment(weights).map((j,i)=>j<list.length&&weights[i][j]>-500?list[j].id:null);
 let bench=list.filter(p=>!line.includes(p.id)).sort((a,b)=>b.ability-a.ability).slice(0,12);
 if(!bench.some(p=>p.pos==='GK')){let keeper=list.find(p=>p.pos==='GK'&&!line.includes(p.id));if(keeper)bench.push(keeper)}
 return {slots,line,bench};
}
function fdNatSide(nat,home){
 let n=fdNational(),mine=n.manager===nat,formation=mine?n.formation:'4-3-3',x=fdNatCandidates(nat,formation),players={};
 for(let p of x.line.map(playerById).filter(Boolean).concat(x.bench))players[p.id]={id:p.id,name:p.name,pos:p.pos,ability:p.ability,fitness:p.fitness,form:p.form,morale:p.morale,finishing:p.attrs?.Bitiricilik||10,passing:p.attrs?.Pas||10,minutes:0,goals:0,assists:0,yellow:0,red:0,injury:0,started:x.line.includes(p.id),used:x.line.includes(p.id)};
 return {id:nat,name:nat,home,mine:false,formation,slots:x.slots.slice(),line:x.line.slice(),bench:x.bench.map(p=>p.id),players,subs:0,goals:0,shots:0,onTarget:0,xg:0,possession:0,fouls:0,yellows:0,reds:0,corners:0,tactic:mine?n.tactic||'balanced':'balanced',instructions:{press:'normal',tempo:'normal',width:'normal'},staff:mine?S.manager.reputation:60};
}
function fdNatPlay(a,b,cup){
 let m={a,b,year:S.year,week:S.week,minute:0,interactive:false,ref:{name:'Milli maç hakemi (simülasyon)',strict:55},sides:[fdNatSide(a,true),fdNatSide(b,false)],events:[],finished:false};fdRunMatch(m);let [x,y]=m.sides;
 for(let side of m.sides)for(let p of Object.values(side.players)){if(!p.minutes)continue;let real=playerById(p.id);if(!real)continue;real.fdCaps=(real.fdCaps||0)+1;real.fdNatGoals=(real.fdNatGoals||0)+p.goals;real.fitness=Math.min(real.fitness,Math.round(p.fitness));if(p.injury){real.injury=Math.max(real.injury,p.injury);real.fdInjury={type:'Milli maç sakatlığı (simülasyon)',year:S.year,week:S.week,original:p.injury}}}
 let winner=x.goals>y.goals?a:x.goals<y.goals?b:(Math.random()<.5?a:b);
 let r={a,b,g1:x.goals,g2:y.goals,winner,week:S.week,year:S.year,cup,penalty:cup&&x.goals===y.goals};
 let n=fdNational();if([a,b].includes(n.manager)){n.results.unshift(r);n.results=n.results.slice(0,24);log('Milli maç: '+a+' '+x.goals+'–'+y.goals+' '+b)}
 return r;
}
function fdNatTick(){
 if(!fdNationalWeeks.includes(S.week))return;let n=fdNatGet(),cup=n.cup,played=new Set();
 if(!cup.deferred&&!cup.winner&&cup.teams.length>=2){cup.round++;let teams=cup.teams.slice(),next=[];if(teams.length%2)next.push(teams.pop());for(let i=0;i<teams.length;i+=2){let a=teams[i],b=teams[i+1],r=fdNatPlay(a,b,true);cup.matches.push(r);next.push(r.winner);played.add(a);played.add(b)}cup.teams=next;if(next.length===1){cup.winner=next[0];if(n.manager===cup.winner){n.titles++;S.manager.reputation=clamp(S.manager.reputation+4,0,100)}log('Milli Takımlar Davet Kupası şampiyonu: '+cup.winner)}}
 if(n.manager&&!played.has(n.manager)&&fdNationalPool().has(n.manager)){let opponents=[...fdNationalPool().keys()].filter(x=>x!==n.manager&&!played.has(x));if(opponents.length)fdNatPlay(n.manager,pick(opponents),false)}
}
function fdNatJoin(){let n=fdNatGet(),country=$('fdNation').value;if(n.manager===country||!fdNationalPool().has(country))return;if(fdNatRating(country)>S.manager.reputation+25){message='Federasyon daha yüksek menajer itibarı istiyor.';render();return}n.manager=country;n.callups=[];commit(country+' milli takımının yönetimini devraldın.')}
function fdNatResign(){let n=fdNational();n.manager='';n.callups=[];commit('Milli takım görevinden ayrıldın.')}
function fdNatAuto(){let n=fdNational();if(!n.manager)return;n.callups=[];let x=fdNatCandidates(n.manager,n.formation);n.callups=x.line.filter(Boolean).concat(x.bench.map(p=>p.id)).slice(0,23);commit('Milli takım çağrı listesi hazırlandı.')}
function fdNatToggle(id){let n=fdNational(),p=playerById(id);if(!n.manager||p?.nat!==n.manager)return;if(n.callups.includes(id))n.callups=n.callups.filter(x=>x!==id);else if(n.callups.length<23)n.callups.push(id);else{message='23 kişilik tercih listesi dolu.';render();return}commit('Milli takım tercih listesi güncellendi.')}
function fdNatSet(k,v){let n=fdNational();if(k==='formation'&&Object.hasOwn(formationMap,v)||k==='tactic'&&['balanced','attack','defense'].includes(v)){n[k]=v;commit('Milli takım taktiği değişti.')}}
function fdNationalPage(){
 let n=fdNatGet(),cup=n.cup,pool=fdNationalPool(),nation=n.manager,rows=nation?(pool.get(nation)||[]).slice(0,65):[];
 let preview=nation?fdNatCandidates(nation,n.formation):null;
 return '<h2>Milli takım menajerliği</h2><p class="muted">Kulüp kariyeriyle eşzamanlı görev. Uyruk kaynak kayıtlarından gelir; çifte vatandaşlık, resmi uygunluk ve FIFA turnuva kuralları doğrulanmış değildir. 16 takımlı oyun içi davet kupası ve hazırlık maçları kullanılır. Çağrı listesinde sakat veya uygun olmayan oyuncuların yerine otomatik aday seçilir.</p><div class="cards">'+metric('Milli takım',esc(nation||'Görev yok'))+metric('Milli kupa',n.titles)+metric('Federasyon havuzu',pool.size)+metric('Davet kupası',esc(cup.winner||'Devam ediyor'))+'</div><div class="card"><label>Milli takım görevi</label><select id="fdNation">'+[...pool.keys()].sort((a,b)=>a.localeCompare(b,'tr')).map(x=>'<option '+(x===nation?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select><button onclick="fdNatJoin()">Başvur / görevi al</button> '+(nation?'<button onclick="fdNatResign()">İstifa et</button>':'')+'</div>'+(nation?'<div class="card"><label>Diziliş <select onchange="fdNatSet(\'formation\',this.value)">'+Object.keys(formationMap).map(x=>'<option '+(x===n.formation?'selected':'')+'>'+x+'</option>').join('')+'</select></label><label>Oyun anlayışı <select onchange="fdNatSet(\'tactic\',this.value)">'+[['balanced','Dengeli'],['attack','Hücum'],['defense','Savunma']].map(([x,y])=>'<option value="'+x+'" '+((n.tactic||'balanced')===x?'selected':'')+'>'+y+'</option>').join('')+'</select></label><button onclick="fdNatAuto()">En iyi 23 tercihini oluştur</button><p>Tercih edilen '+n.callups.length+'/23 · Önerilen ilk 11: '+preview.line.map(id=>esc(playerById(id)?.name||'Boş')).join(' · ')+'</p></div>'+table(['Futbolcu','Kulüp','Mevki','Yetenek','Milli maç','Tercih'],rows.map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(club(p.club)?.name||'Serbest'),p.pos,fdStars(p.ability),p.fdCaps||0,'<button onclick="fdNatToggle('+p.id+')">'+(n.callups.includes(p.id)?'Çıkar':'Çağır')+'</button>']}))):'')+'<h3>Milli maç geçmişi</h3>'+table(['Sezon / hafta','Ev sahibi','Skor','Deplasman','Tür'],n.results.map(r=>({cells:[r.year+' / '+r.week,esc(r.a),r.g1+'–'+r.g2+(r.penalty?' (P)':''),esc(r.b),r.cup?'Davet kupası':'Hazırlık']})))+'<h3>Davet kupası</h3>'+(cup.deferred?'<p>Bu kariyerin ilk milli kupası gelecek sezon başlayacak.</p>':'<p>Tur '+cup.round+' · '+cup.teams.map(esc).join(' · ')+'</p>')+table(['Sezon','Şampiyon'],n.history.map(x=>({cells:[x.year,esc(x.winner||'—')]})))}
const fdNatFin=clubFinances;
clubFinances=function(){fdNatTick();fdNatFin()};
const fdNatEnd=endSeason;
endSeason=function(){let n=fdNational();if(n.cup?.winner){n.history.unshift({year:S.year,winner:n.cup.winner});n.history=n.history.slice(0,40)}fdNatEnd();fdNatCache=null;n.callups=n.callups.filter(id=>playerById(id)?.nat===n.manager);fdNatInit()};
const fdNatProfile=playerProfile;
playerProfile=function(id){fdNatProfile(id);let p=playerById(id);if(p)$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Milli takım kariyeri</h3><p>Milli maç '+(p.fdCaps||0)+' · Gol '+(p.fdNatGoals||0)+'</p><small>Bu kariyer içinde simüle edilen milli maçlar.</small></div>')};
