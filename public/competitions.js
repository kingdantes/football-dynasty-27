'use strict';
// V08 cup competitions: provisional knockout formats, not official federation/UEFA rule replicas.
const fdCupWeeks=[6,12,18,24,30,36,42,48],fdContWeeks=[9,17,25,33,41,47],fdContGroupWeeks=[9,14,19,25,31,37,43,49];
const fdContinents={
 Europe:'ALB AND ARM AUT AZE BEL BGR BIH BLR CHE CYP CZE DEU DNK ENG ESP EST FIN FRA GEO GIB GRC HRV HUN IRL ISR ITA KAZ LTU LUX LVA MDA MKD MLT NIR NLD NOR POL PRT ROU RUS SCO SRB SVK SVN SWE TUR UKR WAL XKS',
 Asia:'ARE AUS CHN IRN IRQ JPN KOR MYS QAT SAU THA UZB VNM',
 Africa:'AGO CMR DZA EGY GIN MAR MRT SDN TUN TZA ZAF',
 SouthAmerica:'ARG BOL BRA CHL COL ECU PER PRY URY VEN',
 NorthAmerica:'MEX USA'
};
const fdContNames={Europe:'Avrupa Kulüpler Kupası',Asia:'Asya Kulüpler Kupası',Africa:'Afrika Kulüpler Kupası',SouthAmerica:'Güney Amerika Kulüpler Kupası',NorthAmerica:'Kuzey Amerika Kulüpler Kupası'};
function fdRegion(c){const code=activeWorld.find(x=>x.country===c.country)?.countryCode;for(const [key,codes] of Object.entries(fdContinents))if(codes.split(' ').includes(code))return key;return 'Other'}
function fdShuffle(a){let x=a.slice();for(let i=x.length-1;i>0;i--){let j=rnd(0,i);[x[i],x[j]]=[x[j],x[i]]}return x}
function fdCupRecord(id,name,ids,kind){return {id,name,kind,teams:fdShuffle(ids),round:0,matches:[],winner:0}}
// New solo continental format: seeded single-round groups, then single-leg elimination.
// Smaller or legacy tournaments keep their existing knockout format and dates.
function fdContGroupBuild(ids){
 const unique=[...new Set(ids)],size=Math.min(64,2**Math.floor(Math.log2(unique.length)));
 if(size<8)return null;
 const selected=unique.slice(0,size),count=size/4,groups=Array.from({length:count},(_,i)=>({id:i,teams:[],rows:{}}));
 for(let pot=0;pot<4;pot++)for(let i=0;i<count;i++){const g=groups[pot%2?count-1-i:i],id=selected[pot*count+i];g.teams.push(id);g.rows[id]={id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}}
 return {version:1,phase:'groups',groups,played:0};
}
function fdContGroupPairs(teams,round){
 const [a,b,c,d]=teams;return [[[a,d],[b,c]],[[c,a],[d,b]],[[a,b],[c,d]]][round]||[];
}
function fdContGroupTable(g){return Object.values(g.rows).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id-b.id)}
function fdContGroupResult(g,a,b,g1,g2){
 if(a===b||!g.rows[a]||!g.rows[b])return false;
 for(const [r,x,y] of [[g.rows[a],g1,g2],[g.rows[b],g2,g1]]){r.p++;r.gf+=x;r.ga+=y;r.w+=Number(x>y);r.d+=Number(x===y);r.l+=Number(x<y);r.pts+=x>y?3:x===y?1:0}
 return true;
}
function fdContQualifiers(groups){
 const ranked=groups.map(fdContGroupTable),out=[];
 for(let i=0;i<ranked.length;i+=2){const a=ranked[i],b=ranked[i+1];if(!a||!b)return [];out.push(a[0].id,b[1].id,b[0].id,a[1].id)}
 return out;
}
function fdContGroupRound(comp){
 const format=comp.format;if(!format||format.phase!=='groups'||format.played>=3)return;
 comp.round++;
 for(const g of format.groups)for(const [a,b] of fdContGroupPairs(g.teams,format.played)){
  const result=fdCupMatch(comp,club(a),club(b),false);
  fdContGroupResult(g,a,b,result.g1,result.g2);comp.matches.push({...result,group:g.id});
  if([a,b].includes(S.manager.club))log(comp.name+' · Grup '+String.fromCharCode(65+g.id)+': '+club(a).name+' '+result.g1+'–'+result.g2+' '+club(b).name);
 }
 format.played++;
 if(format.played===3){comp.teams=fdContQualifiers(format.groups);format.phase='knockout'}
}
function fdInitCups(){
 const comps=[],groups=new Map(),regions=new Map();
 for(let c of S.clubs){if(!groups.has(c.country))groups.set(c.country,[]);groups.get(c.country).push(c);if(c.tier===1){let r=fdRegion(c);if(!regions.has(r))regions.set(r,[]);regions.get(r).push(c)}}
 for(let [country,teams] of groups)if(teams.length>=2)comps.push(fdCupRecord('dom-'+country,country+' Ulusal Kupası',teams.map(c=>c.id),'domestic'));
 for(let [key,teams] of regions){if(!fdContNames[key])continue;let byCountry=new Map();for(let c of teams){if(!byCountry.has(c.country))byCountry.set(c.country,[]);byCountry.get(c.country).push(c)}
  let qualifiers=[];for(let arr of byCountry.values()){arr.sort((a,b)=>(b.fdLastRank?100-b.fdLastRank:b.rep)-(a.fdLastRank?100-a.fdLastRank:a.rep));qualifiers.push(...arr.slice(0,2))}
  qualifiers.sort((a,b)=>b.rep-a.rep);let ids=qualifiers.slice(0,64).map(c=>c.id);
  if(ids.length>=2){const comp=fdCupRecord('cont-'+key,fdContNames[key],ids,'continental'),format=!S.fdShared?fdContGroupBuild(ids):null;if(format){comp.format=format;comp.teams=format.groups.flatMap(g=>g.teams)}comps.push(comp)}
 }
 for(let comp of comps)if(S.week>(comp.kind==='continental'?fdContWeeks[0]:fdCupWeeks[0]))comp.deferred=true;
 S.fdCups={year:S.year,competitions:comps};return S.fdCups;
}
function fdCups(){return S.fdCups?.year===S.year?S.fdCups:fdInitCups()}
const fdV07Play=play;
let fdCompetitionContext='league';
play=function(a,b){
 const c=me(),isMine=c&&(c.id===a.id||c.id===b.id),pre=isMine?new Map(roster(a.id).concat(roster(b.id)).map(p=>[p.id,[p.apps,p.goals,p.fdAssists||0,p.fdMinutes||0]])):null;
 fdV07Play(a,b);
 if(isMine){const result=S.last[0];if(!result||result.a!==a.id||result.b!==b.id)return;
  let rows=[];for(let p of roster(a.id).concat(roster(b.id))){let old=pre.get(p.id);if(old&&p.apps>old[0])rows.push({id:p.id,name:p.name,club:p.club,pos:p.pos,goals:p.goals-old[1],assists:(p.fdAssists||0)-old[2],minutes:(p.fdMinutes||0)-old[3],rating:fdExactResult?.sides.find(z=>z.id===p.club)?.players[p.id]?.matchRating??Number(p.form.toFixed(1)),fitness:p.fitness,injury:p.injury})}
  S.fdMatchReports=S.fdMatchReports||[];S.fdMatchReports.unshift({...result,year:S.year,competition:fdCompetitionContext,rows,detail:fdExactResult?{ref:fdExactResult.ref,sides:fdExactResult.sides.map(({players,line,bench,slots,...stats})=>stats),events:fdExactResult.events,shots:fdExactResult.shotLog||null,shotsTruncated:!!fdExactResult.shotsTruncated}:null});S.fdMatchReports=S.fdMatchReports.slice(0,24);
 }
};
// Individual kicks, early clinch, sudden death, equal eligible kicker counts.
// The 30-pair safety cap exists solely for pathological RNG; a capped draw is flagged.
function fdShootout(sides,rng=Math.random){
 if(!Array.isArray(sides)||sides.length!==2)return null;
 const pool=sides.map(s=>Object.values(s.players||{}).filter(p=>s.line.includes(p.id)&&!p.red&&!p.injury).sort((a,b)=>(b.id===s.setpieces?.penalty?100:0)+(b.finishing||10)-(a.id===s.setpieces?.penalty?100:0)-(a.finishing||10)||a.id-b.id));
 const n=Math.min(pool[0].length,pool[1].length),scores=[0,0],kicks=[];
 if(!n){return {scores,kicks,winner:pool[0].length>=pool[1].length?sides[0].id:sides[1].id,administrative:true}}
 const keepers=sides.map(s=>Object.values(s.players||{}).find(p=>s.line.includes(p.id)&&p.pos==='GK'&&!p.red&&!p.injury));
 let winner=0;
 const kick=(side,round)=>{const p=pool[side][round%n],keeper=keepers[1-side],chance=Math.max(.50,Math.min(.90,.74+((p.finishing||10)-10)*.013-((keeper?.ability||50)-60)*.0018));const goal=rng()<chance;scores[side]+=Number(goal);kicks.push({side:sides[side].id,name:p.name,goal,round:round+1});};
 for(let round=0;round<30&&!winner;round++){
  for(let side=0;side<2;side++){kick(side,round);if(round<5){const taken=[round+1,round+(side===1?1:0)];if(scores[0]>scores[1]+5-taken[1])winner=sides[0].id;else if(scores[1]>scores[0]+5-taken[0])winner=sides[1].id;if(winner)break}}
  if(round>=4&&!winner&&scores[0]!==scores[1])winner=sides[scores[0]>scores[1]?0:1].id;
 }
 const capped=!winner;if(capped)winner=sides[rng()<.5?0:1].id;
 return {scores,kicks,winner,capped};
}
function fdCupMatch(comp,a,b,knockout=true){
 let as={...a.stats},bs={...b.stats},prev=fdCompetitionContext;fdCompetitionContext=comp.name;
 try{play(a,b)}finally{fdCompetitionContext=prev;a.stats=as;b.stats=bs}
 let x=S.last[0],penalty=knockout&&x.g1===x.g2,shootout=penalty&&fdExactResult?.a===a.id&&fdExactResult?.b===b.id?fdShootout(fdExactResult.sides):null;
 let winner=penalty?(shootout?.winner??(Math.random()<.5?a.id:b.id)):x.g1>x.g2?a.id:x.g2>x.g1?b.id:0;
 const report=S.fdMatchReports?.[0];if(shootout&&report?.a===a.id&&report?.b===b.id&&report.week===S.week)report.shootout=shootout;
 return {a:a.id,b:b.id,g1:x.g1,g2:x.g2,winner,penalty,round:comp.round,week:S.week,...(shootout?{penaltyScore:shootout.scores}:{} )};
}
function fdCupRound(comp){
 if(comp.deferred||comp.winner||comp.teams.length<2)return;
 if(comp.format?.version===1&&comp.format.phase==='groups'){fdContGroupRound(comp);return}
 comp.round++;
 let teams=comp.teams.slice(),next=[],target=2**Math.floor(Math.log2(teams.length)),byes=2*target-teams.length;
 if(teams.length===target)byes=0;
 if(byes>0)next.push(...teams.splice(0,byes));
 for(let i=0;i<teams.length;i+=2){let a=club(teams[i]),b=club(teams[i+1]);if(!b){next.push(a.id);continue}let x=fdCupMatch(comp,a,b);comp.matches.push(x);next.push(x.winner);
  if([a.id,b.id].includes(S.manager.club))log(comp.name+': '+a.name+' '+x.g1+'–'+x.g2+' '+b.name+(x.penalty?' · penaltılarda '+club(x.winner).name:''));
 }
 comp.teams=next;
 if(next.length===1){comp.winner=next[0];let c=club(comp.winner);record(c,'Kupa ödülü',comp.kind==='continental'?Math.max(500000,c.revenue*.05):Math.max(100000,c.revenue*.025));c.fdCupTitles=(c.fdCupTitles||0)+1;if(c.id===S.manager.club){S.manager.fdCupTitles=(S.manager.fdCupTitles||0)+1;S.manager.reputation=clamp(S.manager.reputation+3,0,100)}fdReaction(c,9,comp.name+' şampiyonluğu!');log(comp.name+' şampiyonu: '+c.name)}
}
function fdCupTick(){
 const cups=fdCups();for(let comp of cups.competitions){const weeks=comp.format?.version===1?fdContGroupWeeks:comp.kind==='continental'?fdContWeeks:fdCupWeeks;if(weeks.includes(S.week))fdCupRound(comp)}
}
const fdCupFin=clubFinances;
clubFinances=function(){fdCupTick();fdCupFin()};
const fdCupEnd=endSeason;
endSeason=function(){
 let cups=fdCups();S.fdCupHistory=S.fdCupHistory||[];S.fdCupHistory.unshift({year:S.year,winners:cups.competitions.filter(x=>x.winner).map(x=>({name:x.name,winner:x.winner}))});S.fdCupHistory=S.fdCupHistory.slice(0,30);
 for(let c of S.clubs)c.fdLastRank=rankings(c.tier,c.country).findIndex(x=>x.id===c.id)+1;
 fdCupEnd();fdInitCups();
};
let fdCupView='';
function fdCupsPage(){
 let c=me(),cups=fdCups(),list=cups.competitions;if(!list.length)return '<h2>Kupalar</h2><p>Bu dünyada kupa için yeterli kulüp yok.</p>';
 let selected=list.find(x=>x.id===fdCupView)||list.find(x=>x.id==='dom-'+c?.country)||list[0];
 return '<h2>Kupalar ve uluslararası turnuvalar</h2><p class="muted">Kıtasal katılım ilk sezonda itibar, sonraki sezonda lig sırası ve itibar üzerinden simüle edilir. Yeni kıtasal organizasyonlarda grup ve tek maçlı eleme; eski veya küçük turnuvalarda doğrudan eleme. Resmi UEFA/FIFA formatı değildir.</p><label>Turnuva <select onchange="fdCupView=this.value;render()">'+list.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===selected.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>'+fdContVisual(selected,c)+(selected.deferred?'<div class="notice">Bu eski kariyere kupalar sezon ortasında eklendi. Turnuva gelecek sezon başlayacak.</div>':'')+'<div class="cards">'+metric('Tur',selected.round)+metric('Kalan takım',selected.teams.length)+metric('Şampiyon',esc(club(selected.winner)?.name||'—'))+'</div><h3>Sonuçlar</h3>'+table(['Tur','Ev sahibi','Skor','Deplasman','Tur atlayan'],selected.matches.slice().reverse().map(x=>({mine:[x.a,x.b].includes(c?.id),cells:[x.round,esc(club(x.a)?.name),x.g1+'–'+x.g2+(x.penalty?' (P)':''),esc(club(x.b)?.name),x.winner?esc(club(x.winner)?.name):'Beraberlik']})))+'<h3>Kalan takımlar</h3><p>'+selected.teams.map(id=>esc(club(id)?.name)).join(' · ')+'</p><h3>Şampiyonluk geçmişi</h3>'+table(['Sezon','Şampiyon'],(S.fdCupHistory||[]).flatMap(h=>h.winners.filter(x=>x.name===selected.name).map(x=>({cells:[h.year,esc(club(x.winner)?.name||'—')]}))))}
function fdMatchPage(){
 const reports=S.fdMatchReports||[];return '<h2>Maç merkezi ve analiz</h2><p class="muted">Maç motoru istatistikleri ve yaklaşık oyuncu değerlendirmeleri. Lig maçını canlı yönetebilir veya haftayı otomatik ilerletebilirsin.</p>'+(reports.length?reports.map((r,i)=>'<div class="card"><small>'+esc(r.competition)+' · '+r.year+' / H'+r.week+'</small><h3>'+esc(club(r.a)?.name)+' '+r.g1+'–'+r.g2+' '+esc(club(r.b)?.name)+'</h3><button onclick="fdMatchReport('+i+')">Maç raporunu aç</button></div>').join(''):'<p>Henüz oynanan maç yok.</p>')}
function fdMatchReport(i){let r=S.fdMatchReports?.[i];if(!r)return;showModal('<h2>'+esc(club(r.a)?.name)+' '+r.g1+'–'+r.g2+' '+esc(club(r.b)?.name)+'</h2><p>'+esc(r.competition)+' · H'+r.week+'</p>'+[r.a,r.b].map(id=>'<h3>'+esc(club(id)?.name)+'</h3>'+table(['Oyuncu','Mevki','Dakika','Gol','Asist','Form','Kondisyon'],r.rows.filter(x=>x.club===id).map(x=>({cells:[esc(x.name),x.pos,x.minutes,x.goals,x.assists,x.rating,x.fitness+'%']})))).join('')+'<p class="muted">Eski maçların dakikaları tahmini; v0.9 maçlarının dakikaları simülasyon içinde hesaplanır. Form maç sonrası oyun puanıdır.</p><button onclick="closeModal()">Kapat</button>')}
const fdV08ManagerProfile=managerProfile;
managerProfile=function(){return fdV08ManagerProfile()+'<p>Kupa şampiyonluğu: '+(S.manager.fdCupTitles||0)+'</p>'};

function fdContVisual(comp,c){
 const f=comp.format,group=f?.version===1,phase=comp.winner?'Şampiyon belli':comp.deferred?'Gelecek sezon':group&&f.phase==='groups'?'Grup aşaması':'Eleme aşaması',weeks=group?fdContGroupWeeks:comp.kind==='continental'?fdContWeeks:fdCupWeeks,next=weeks.find(w=>w>=S.week);
 return '<section class="card fd-cont-hero"><div class="fd-elite-eyebrow">TURNUVA MERKEZİ · '+(comp.kind==='continental'?'KITASAL':'ULUSAL')+'</div><h3>'+esc(comp.name)+'</h3><div class="fd-cont-summary"><div><small>Aşama</small><strong>'+phase+'</strong></div><div><small>Sonraki tur haftası</small><strong>'+(!comp.winner&&!comp.deferred&&next?'H'+next:'—')+'</strong></div><div><small>Aktif takım</small><strong>'+comp.teams.length+'</strong></div></div>'+(group?'<div class="fd-cont-steps"><span class="'+(f.played>=1?'done':'')+'">Grup 1</span><span class="'+(f.played>=2?'done':'')+'">Grup 2</span><span class="'+(f.played>=3?'done':'')+'">Grup 3</span><span class="'+(f.phase==='knockout'?'done':'')+'">Eleme</span><span class="'+(comp.winner?'done':'')+'">Kupa</span></div>':'')+'</section>'+
 (group?'<div class="fd-cont-groups">'+f.groups.map(g=>'<section class="card"><h3>Grup '+String.fromCharCode(65+g.id)+'</h3>'+table(['#','Kulüp','O','AV','P'],fdContGroupTable(g).map((r,i)=>({mine:r.id===c?.id,cells:[i+1,esc(club(r.id)?.name||'—'),r.p,r.gf-r.ga,r.pts]})))+'<small>İlk iki takım eleme aşamasına geçer.</small></section>').join('')+'</div>':'')+
 (comp.matches.some(x=>x.group===undefined)?'<section class="card"><h3>Eleme yolu</h3><div class="fd-cont-bracket">'+[...new Set(comp.matches.filter(x=>x.group===undefined).map(x=>x.round))].map(round=>'<div><h4>Tur '+round+'</h4>'+comp.matches.filter(x=>x.group===undefined&&x.round===round).map(x=>'<div class="fd-cont-tie"><span class="'+(x.winner===x.a?'good':'')+'">'+esc(club(x.a)?.name||'—')+' <b>'+x.g1+'</b></span><span class="'+(x.winner===x.b?'good':'')+'">'+esc(club(x.b)?.name||'—')+' <b>'+x.g2+'</b></span>'+(x.penalty?'<small>Penaltılar'+(x.penaltyScore?' '+x.penaltyScore.join('–'):'')+'</small>':'')+'</div>').join('')+'</div>').join('')+'</div></section>':'');
}
