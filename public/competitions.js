'use strict';
// V08 cup competitions: provisional knockout formats, not official federation/UEFA rule replicas.
const fdCupWeeks=[6,12,18,24,30,36,42,48],fdContWeeks=[9,17,25,33,41,47];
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
function fdInitCups(){
 const comps=[],groups=new Map(),regions=new Map();
 for(let c of S.clubs){if(!groups.has(c.country))groups.set(c.country,[]);groups.get(c.country).push(c);if(c.tier===1){let r=fdRegion(c);if(!regions.has(r))regions.set(r,[]);regions.get(r).push(c)}}
 for(let [country,teams] of groups)if(teams.length>=2)comps.push(fdCupRecord('dom-'+country,country+' Ulusal Kupası',teams.map(c=>c.id),'domestic'));
 for(let [key,teams] of regions){if(!fdContNames[key])continue;let byCountry=new Map();for(let c of teams){if(!byCountry.has(c.country))byCountry.set(c.country,[]);byCountry.get(c.country).push(c)}
  let qualifiers=[];for(let arr of byCountry.values()){arr.sort((a,b)=>(b.fdLastRank?100-b.fdLastRank:b.rep)-(a.fdLastRank?100-a.fdLastRank:a.rep));qualifiers.push(...arr.slice(0,2))}
  qualifiers.sort((a,b)=>b.rep-a.rep);let ids=qualifiers.slice(0,64).map(c=>c.id);
  if(ids.length>=2)comps.push(fdCupRecord('cont-'+key,fdContNames[key],ids,'continental'));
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
  S.fdMatchReports=S.fdMatchReports||[];S.fdMatchReports.unshift({...result,year:S.year,competition:fdCompetitionContext,rows,...(fdExactResult?.engineModel==='spatial-v1'?{engineModel:'spatial-v1',duration:fdExactResult.minute}:{}),detail:fdExactResult?{ref:fdExactResult.ref,sides:fdExactResult.sides.map(({players,line,bench,slots,...stats})=>stats),events:fdExactResult.events,shots:fdExactResult.shotLog||null,shotsTruncated:!!fdExactResult.shotsTruncated,...(fdExactResult.telemetry?{telemetry:fdExactResult.telemetry}:{})}:null});S.fdMatchReports=S.fdMatchReports.slice(0,24);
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
function fdCupMatch(comp,a,b){
 let as={...a.stats},bs={...b.stats},prev=fdCompetitionContext,prevSpatial=fdSpatialCupContext,prevIdentity=fdSpatialCupIdentity;fdCompetitionContext=comp.name;fdSpatialCupContext=true;fdSpatialCupIdentity={id:comp.id,round:comp.round};
 try{play(a,b)}finally{fdCompetitionContext=prev;fdSpatialCupContext=prevSpatial;fdSpatialCupIdentity=prevIdentity;a.stats=as;b.stats=bs}
 let x=S.last[0],penalty=x.g1===x.g2,exact=fdExactResult?.a===a.id&&fdExactResult?.b===b.id?fdExactResult:null,shootout=penalty&&exact?(exact.shootout||fdShootout(exact.sides)):null;
 let winner=exact?.knockoutWinner??(penalty?(shootout?.winner??(Math.random()<.5?a.id:b.id)):x.g1>x.g2?a.id:b.id);
 const report=S.fdMatchReports?.[0];if(report?.a===a.id&&report?.b===b.id&&report.week===S.week){if(shootout)report.shootout=shootout;if(exact?.extraTime)report.extraTime=true}
 return {a:a.id,b:b.id,g1:x.g1,g2:x.g2,winner,penalty,round:comp.round,week:S.week,...(exact?.extraTime?{extraTime:true}:{}),...(shootout?{penaltyScore:shootout.scores}:{} )};
}
// Single source of truth for the upcoming draw and the executed knockout round.
function fdCupDraw(comp){
 if(!comp||comp.deferred||comp.winner||!Array.isArray(comp.teams)||comp.teams.length<2)return {pairs:[],byes:[]};
 const teams=comp.teams.slice(),target=2**Math.floor(Math.log2(teams.length)),n=teams.length===target?0:2*target-teams.length,byes=teams.splice(0,n),pairs=[];
 for(let i=0;i<teams.length;i+=2){if(i+1<teams.length)pairs.push([teams[i],teams[i+1]]);else byes.push(teams[i])}
 return {pairs,byes};
}
// Avoid pre-playing a cup before either club's earlier fixture.
function fdSpatialCupFixture(id){
 const cups=S.fdCups;if(cups?.year!==S.year||!Array.isArray(cups.competitions)||!me())return null;
 const comp=cups.competitions.find(q=>q.id===id);if(!comp||fdCupNextWeek(comp,S.week)!==S.week)return null;
 const pair=fdCupDraw(comp).pairs.find(q=>q.includes(S.manager.club));if(!pair)return null;
 if(pair.some(id=>!club(id)||fdLeagueFixtureNow(club(id))))return null;
 for(const earlier of cups.competitions){if(earlier===comp)break;if(fdCupNextWeek(earlier,S.week)===S.week&&fdCupDraw(earlier).pairs.some(p=>p.some(id=>pair.includes(id))))return null}
 return {id:comp.id,name:comp.name,round:comp.round+1,pair:pair.slice()}
}
function fdCupNextWeek(comp,week){
 if(!comp||comp.deferred||comp.winner||comp.teams?.length<2)return null;
 const weeks=comp.kind==='continental'?fdContWeeks:fdCupWeeks;
 return weeks.find(w=>w>=week)??null;
}
function fdCupRound(comp){
 if(comp.deferred||comp.winner||comp.teams.length<2)return;
 comp.round++;
 const draw=fdCupDraw(comp),next=draw.byes.slice();
 for(const pair of draw.pairs){let a=club(pair[0]),b=club(pair[1]);if(!a||!b)throw Error('Kupa eşleşmesi kulüp kimliği geçersiz');let x=fdCupMatch(comp,a,b);comp.matches.push(x);next.push(x.winner);
  if([a.id,b.id].includes(S.manager.club))log(comp.name+': '+a.name+' '+x.g1+'–'+x.g2+' '+b.name+(x.penalty?' · penaltılarda '+club(x.winner).name:''));
 }
 comp.teams=next;
 if(next.length===1){comp.winner=next[0];let c=club(comp.winner);record(c,'Kupa ödülü',comp.kind==='continental'?Math.max(500000,c.revenue*.05):Math.max(100000,c.revenue*.025));c.fdCupTitles=(c.fdCupTitles||0)+1;if(c.id===S.manager.club){S.manager.fdCupTitles=(S.manager.fdCupTitles||0)+1;S.manager.reputation=clamp(S.manager.reputation+3,0,100)}fdReaction(c,9,comp.name+' şampiyonluğu!');log(comp.name+' şampiyonu: '+c.name)}
}
function fdCupTick(){
 const cups=fdCups();for(let comp of cups.competitions){const weeks=comp.kind==='continental'?fdContWeeks:fdCupWeeks;if(weeks.includes(S.week))fdCupRound(comp)}
}
const fdCupFin=clubFinances;
clubFinances=function(){fdCupTick();fdCupFin()};
const fdCupEnd=endSeason;
endSeason=function(){
 let cups=fdCups();S.fdCupHistory=S.fdCupHistory||[];S.fdCupHistory.unshift({year:S.year,winners:cups.competitions.filter(x=>x.winner).map(x=>({name:x.name,winner:x.winner}))});S.fdCupHistory=S.fdCupHistory.slice(0,30);
 for(let c of S.clubs)c.fdLastRank=rankings(c.tier,c.country).findIndex(x=>x.id===c.id)+1;
 fdCupEnd();fdInitCups();
};
let fdCupView='',fdCupOnlyMine=false,fdCupRoundFilter='all';
function fdCupSelect(value){if(!(S.fdCups?.competitions||[]).some(q=>q.id===value))return;fdCupView=value;fdCupRoundFilter='all';render()}
function fdCupFilter(form){
 const round=form.elements.namedItem('round')?.value,own=!!form.elements.namedItem('mine')?.checked;
 if(round!=='all'&&(!/^\d+$/.test(round)||Number(round)<1||Number(round)>8))return;
 fdCupRoundFilter=round;fdCupOnlyMine=own;render();
}
function fdCupRoundGroups(comp,mine,round='all'){
 const rows=(Array.isArray(comp?.matches)?comp.matches:[]).filter(q=>q&&Number.isInteger(q.round)&&q.round>0&&(mine==null||q.a===mine||q.b===mine)&&(round==='all'||q.round===Number(round))),map=new Map();
 for(const row of rows){if(!map.has(row.round))map.set(row.round,[]);map.get(row.round).push(row)}
 return [...map.entries()].sort((a,b)=>b[0]-a[0]).map(([round,matches])=>({round,matches}));
}
function fdCupStatus(comp,id){
 if(!id||!comp)return '—';
 if(comp.winner===id)return 'Şampiyon';
 if(comp.teams?.includes(id))return comp.deferred?'Gelecek sezon':'Turnuvada';
 if(comp.matches?.some(q=>[q.a,q.b].includes(id)))return 'Elendi';
 return 'Katılım kaydı yok';
}
function fdCupMatchCard(x,selected){
 const a=club(x.a),b=club(x.b),mine=[x.a,x.b].includes(me()?.id),name=c=>esc(c?.name||'—'),crest=c=>c?fdVisualEmblem(c):'';
 return '<article class="fd-cup-match '+(mine?'fd-cup-mine':'')+'"><div class="'+(x.winner===x.a?'fd-cup-winner':'')+'">'+crest(a)+'<span>'+name(a)+'</span><b>'+x.g1+'</b></div><div class="'+(x.winner===x.b?'fd-cup-winner':'')+'">'+crest(b)+'<span>'+name(b)+'</span><b>'+x.g2+'</b></div>'+(x.extraTime?'<small>Uzatmalar oynandı</small>':'')+(x.penalty?'<small>Penaltılar '+(Array.isArray(x.penaltyScore)?x.penaltyScore.join(' – '):'· skor kaydı yok')+'</small>':'')+'<small>H'+x.week+' · Tur atlayan: '+name(club(x.winner))+'</small></article>';
}
function fdCupDrawPanel(comp,c){
 const draw=fdCupDraw(comp),week=fdCupNextWeek(comp,S.week);
 if(week===null)return '<section class="card" id="fdCupDraw"><h3>Sıradaki tur</h3><p>Bekleyen kesin eşleşme yok.</p></section>';
 const mine=c?draw.pairs.find(q=>q.includes(c.id)):null;
 const pairCard=pair=>'<article class="fd-cup-match '+(c&&pair.includes(c.id)?'fd-cup-mine':'')+'">'+pair.map(id=>'<div>'+fdVisualEmblem(club(id))+'<span>'+esc(club(id)?.name||'—')+'</span></div>').join('')+'</article>';
 return '<section class="card" id="fdCupDraw"><div class="fd-kicker">KESİNLEŞMİŞ EŞLEŞMELER</div><h3>Tur '+(comp.round+1)+' · H'+week+'</h3><p class="muted">Bu eşleşmeler mevcut kura sırasından hesaplanır ve gerçek kupa motoru aynı sırayı kullanır. Sonraki turlar sonuçlardan sonra belli olur.</p>'+(mine&&typeof fdSpatialCareerEnabled!=='undefined'&&fdSpatialCareerEnabled&&fdSpatialCupFixture(comp.id)?'<button class="primary" data-fd-live-cup="'+esc(comp.id)+'" onclick="fdLiveCupStart(this.dataset.fdLiveCup)">Canlı kupa maçını başlat</button>':'')+(mine?'<p><b>Senin maçın:</b> '+esc(club(mine[0])?.name)+' – '+esc(club(mine[1])?.name)+'</p>':c&&draw.byes.includes(c.id)?'<p><b>Kulübün bu turu maç yapmadan geçecek.</b></p>':'')+'<div class="fd-cup-grid">'+draw.pairs.map(pairCard).join('')+'</div>'+(draw.byes.length?'<h4>Bay geçen takımlar</h4><p>'+draw.byes.map(id=>esc(club(id)?.name||'—')).join(' · ')+'</p>':'')+'</section>';
}
function fdCupBracketPanel(comp,c){
 const groups=fdCupRoundGroups(comp,fdCupOnlyMine?c?.id:null,fdCupRoundFilter),rounds=[...new Set(comp.matches.map(q=>q.round))].sort((a,b)=>a-b);
 return '<section class="card" id="fdCupBracket"><h3>Kupa tur ağacı</h3><form class="toolbar" onsubmit="event.preventDefault();fdCupFilter(this)"><label>Tur <select name="round"><option value="all">Tümü</option>'+rounds.map(n=>'<option value="'+n+'" '+(fdCupRoundFilter===String(n)?'selected':'')+'>Tur '+n+'</option>').join('')+'</select></label>'+(c?'<label><input type="checkbox" name="mine" '+(fdCupOnlyMine?'checked':'')+'> Yalnızca kulübüm</label>':'')+'<button type="submit">Turları filtrele</button></form>'+(groups.length?'<div class="fd-cup-bracket">'+groups.map(g=>'<section class="fd-cup-column"><h4>Tur '+g.round+' · '+g.matches.length+' maç</h4>'+g.matches.map(q=>fdCupMatchCard(q,comp)).join('')+'</section>').join('')+'</div>':'<p>Bu filtrede tamamlanan maç yok.</p>')+'</section>';
}
function fdCupDashboard(list,c){
 if(!c)return '';const rows=list.filter(q=>q.teams?.includes(c.id)||q.matches?.some(m=>m.a===c.id||m.b===c.id)||q.winner===c.id);
 return '<section class="card" id="fdCupDashboard"><h3>Kulübümün kupa sezonu</h3><div class="fd-cup-grid">'+rows.map(q=>'<button class="fd-cup-tournament" data-comp="'+esc(q.id)+'" onclick="fdCupSelect(this.dataset.comp)"><strong>'+esc(q.name)+'</strong><span>'+fdCupStatus(q,c.id)+' · Tur '+q.round+'</span></button>').join('')+'</div>'+(rows.length?'':'<p>Bu sezon kulübün için kayıtlı kupa katılımı yok.</p>')+'</section>';
}
function fdCupsPage(){
 let c=me(),cups=fdCups(),list=cups.competitions;if(!list.length)return '<h2>Kupalar</h2><p>Bu dünyada kupa için yeterli kulüp yok.</p>';
 let selected=list.find(x=>x.id===fdCupView)||list.find(x=>x.id==='dom-'+c?.country)||list[0];
 return '<h2>Kupalar ve uluslararası turnuvalar</h2><p class="muted">Geçici tek maçlı eleme formatı. Kıtasal katılım ilk sezonda itibar, sonraki sezonda lig sırası ve itibar üzerinden simüle edilir. Gerçek turnuva takvimi veya resmi UEFA/FIFA kuralları değildir.</p><label>Turnuva <select aria-label="Kupa turnuvası" onchange="fdCupSelect(this.value)">'+list.map(x=>'<option value="'+esc(x.id)+'" '+(x.id===selected.id?'selected':'')+'>'+esc(x.name)+'</option>').join('')+'</select></label>'+(!S.fdShared?fdCupDashboard(list,c):'')+(selected.deferred?'<div class="notice">Bu eski kariyere kupalar sezon ortasında eklendi. Turnuva gelecek sezon başlayacak.</div>':'')+'<div class="cards">'+metric('Tur',selected.round)+metric('Kalan takım',selected.teams.length)+metric('Şampiyon',esc(club(selected.winner)?.name||'—'))+'</div>'+(!S.fdShared?fdCupDrawPanel(selected,c)+fdCupBracketPanel(selected,c):'')+((selected.winner&&club(selected.winner)&&typeof fdMomentCard==='function')?fdMomentCard('champion','KUPA ŞAMPİYONU',club(selected.winner).name+' · '+selected.name,'cup:'+selected.id+':'+selected.winner):'')+'<h3>Sonuçlar</h3>'+table(['Tur','Ev sahibi','Skor','Deplasman','Tur atlayan'],selected.matches.slice().reverse().map(x=>({mine:[x.a,x.b].includes(c?.id),cells:[x.round,esc(club(x.a)?.name),x.g1+'–'+x.g2+(x.penalty?' (P)':''),esc(club(x.b)?.name),esc(club(x.winner)?.name)]})))+'<h3>Kalan takımlar</h3><p>'+selected.teams.map(id=>esc(club(id)?.name)).join(' · ')+'</p><h3>Şampiyonluk geçmişi</h3>'+table(['Sezon','Şampiyon'],(S.fdCupHistory||[]).flatMap(h=>h.winners.filter(x=>x.name===selected.name).map(x=>({cells:[h.year,esc(club(x.winner)?.name||'—')]}))))}
// Archive indices remain those of the original save, regardless of view filters.
let fdArchiveView={competition:'',result:'all'};
function fdArchiveRows(reports,clubId,competition='',result='all'){
 return (Array.isArray(reports)?reports:[]).map((r,index)=>({r,index})).filter(({r})=>{
  if(!r||competition&&r.competition!==competition)return false;
  if(result==='all')return true;
  if(!clubId||![r.a,r.b].includes(clubId))return false;
  const diff=r.a===clubId?r.g1-r.g2:r.g2-r.g1;
  return result==='win'?diff>0:result==='draw'?diff===0:result==='loss'?diff<0:false;
 });
}
function fdArchiveFilter(key,value){
 if(key==='competition'){if(value!==''&&!(S.fdMatchReports||[]).some(r=>r.competition===value))return;}
 else if(key==='result'){if(!['all','win','draw','loss'].includes(value))return;}
 else return;
 fdArchiveView[key]=value;render();
}
let fdRecentMatchLimit=5;
function fdRecentMatchSummary(reports,id,limit){
 const rows=(Array.isArray(reports)?reports:[]).filter(r=>r&&[r.a,r.b].includes(id)&&Number.isFinite(r.g1)&&Number.isFinite(r.g2)).slice(0,limit).map(r=>{const home=r.a===id,own=r.detail?.sides?.find(s=>s.id===id),rival=r.detail?.sides?.find(s=>s.id!==id);return {r,gf:home?r.g1:r.g2,ga:home?r.g2:r.g1,xg:Number.isFinite(own?.xg)?own.xg:null,xga:Number.isFinite(rival?.xg)?rival.xg:null}});
 const wins=rows.filter(q=>q.gf>q.ga).length,draws=rows.filter(q=>q.gf===q.ga).length,valid=rows.filter(q=>q.xg!==null&&q.xga!==null),mean=k=>valid.length?valid.reduce((n,q)=>n+q[k],0)/valid.length:null;
 return {rows,wins,draws,losses:rows.length-wins-draws,gf:rows.reduce((n,q)=>n+q.gf,0),ga:rows.reduce((n,q)=>n+q.ga,0),xg:mean('xg'),xga:mean('xga'),sample:valid.length};
}
function fdRecentMatchSet(v){if(![5,10].includes(Number(v)))return;fdRecentMatchLimit=Number(v);render()}
function fdRecentPlayerRows(reports,id,limit){
 const matches=(Array.isArray(reports)?reports:[]).filter(r=>r&&[r.a,r.b].includes(id)).slice(0,limit),map=new Map();
 for(const r of matches)for(const p of Array.isArray(r.rows)?r.rows:[]){
  if(!p||p.club!==id||!Number.isInteger(p.id)||!Number.isFinite(p.minutes)||p.minutes<=0)continue;
  const q=map.get(p.id)||{id:p.id,name:p.name,matches:0,minutes:0,goals:0,assists:0,ratingMinutes:0,ratingTotal:0};
  q.matches++;q.minutes+=p.minutes;q.goals+=Number.isFinite(p.goals)?p.goals:0;q.assists+=Number.isFinite(p.assists)?p.assists:0;
  if(Number.isFinite(p.rating)){q.ratingMinutes+=p.minutes;q.ratingTotal+=p.rating*p.minutes}map.set(p.id,q);
 }
 return [...map.values()].map(q=>({...q,rating:q.ratingMinutes?Math.round(q.ratingTotal/q.ratingMinutes*100)/100:null})).sort((a,b)=>b.minutes-a.minutes||a.id-b.id);
}
let fdRecentPlayerSort='minutes';
function fdRecentPlayerSet(v){if(!['minutes','rating','goals','assists'].includes(v))return;fdRecentPlayerSort=v;render()}
function fdRecentPlayerPanel(c,reports){
 const rows=fdRecentPlayerRows(reports,c.id,fdRecentMatchLimit),key=fdRecentPlayerSort,labels={minutes:'Dakika',rating:'Maç puanı',goals:'Gol',assists:'Asist'};
 rows.sort((a,b)=>(b[key]??-1)-(a[key]??-1)||b.minutes-a.minutes||a.id-b.id);
 return '<section class="card" id="fdRecentPlayers"><h3>Son '+fdRecentMatchLimit+' maç · oyuncu performansı</h3><p class="muted">Yalnızca kayıtlı maçlardaki oyuncular. Eski kulüp veya emekli futbolcuların kayıtları korunur; puan dakika ağırlıklıdır.</p><label>Sırala <select aria-label="Son maç oyuncu sırası" onchange="fdRecentPlayerSet(this.value)">'+Object.entries(labels).map(([k,t])=>'<option value="'+k+'" '+(k===key?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+(rows.length?table(['Oyuncu','Maç','Dakika','Gol','Asist','Ort. puan'],rows.map(q=>({cells:[esc(q.name),q.matches,q.minutes,q.goals,q.assists,q.rating===null?'—':q.rating.toFixed(2)]}))):'<p>Henüz kayıtlı oyuncu performansı yok.</p>')+'</section>';
}

/* Archive-derived performance: keep original indices, separate venue and competition, never impute xG. */
function fdPerformanceRows(reports,id,limit,competition='all',venue='all'){
 return (Array.isArray(reports)?reports:[]).map((r,index)=>({r,index})).filter(({r})=>r&&((r.a===id&&venue!=='away')||(r.b===id&&venue!=='home'))&&(competition==='all'||r.competition===competition)&&Number.isInteger(r.g1)&&r.g1>=0&&Number.isInteger(r.g2)&&r.g2>=0).slice(0,Math.max(0,Math.min(24,limit))).map(({r,index})=>{
  const home=r.a===id,own=r.detail?.sides?.find(s=>s.id===id),other=r.detail?.sides?.find(s=>s.id===(home?r.b:r.a)),gf=home?r.g1:r.g2,ga=home?r.g2:r.g1;
  const xg=v=>Number.isFinite(v)&&v>=0?v:null;
  return {index,home,year:r.year,week:r.week,competition:r.competition,rival:home?r.b:r.a,gf,ga,xg:xg(own?.xg),xga:xg(other?.xg)};
 });
}
function fdPerformanceSummary(rows){
 const total=rows.length,wins=rows.filter(q=>q.gf>q.ga).length,draws=rows.filter(q=>q.gf===q.ga).length,gf=rows.reduce((n,q)=>n+q.gf,0),ga=rows.reduce((n,q)=>n+q.ga,0),sample=rows.filter(q=>q.xg!==null&&q.xga!==null);
 return {total,wins,draws,losses:total-wins-draws,gf,ga,clean:rows.filter(q=>q.ga===0).length,blank:rows.filter(q=>q.gf===0).length,scoreRate:total?gf/total:null,concedeRate:total?ga/total:null,sample:sample.length,xg:sample.length?sample.reduce((n,q)=>n+q.xg,0)/sample.length:null,xga:sample.length?sample.reduce((n,q)=>n+q.xga,0)/sample.length:null};
}
function fdPerformanceChartData(rows){
 const chronological=rows.slice().reverse(),max=Math.max(1,...chronological.flatMap(q=>[q.gf,q.ga,q.xg??0,q.xga??0]));
 return {max,rows:chronological.map((q,i)=>({...q,x:42+i*(516/Math.max(1,chronological.length-1)),yFor:156-q.gf/max*120,yAgainst:156-q.ga/max*120,yXg:q.xg===null?null:156-q.xg/max*120,yXga:q.xga===null?null:156-q.xga/max*120}))};
}

let fdPerformanceVenue='all',fdPerformanceCompetition='all';
function fdPerformanceFilter(k,v){
 if(k==='venue'&&['all','home','away'].includes(v))fdPerformanceVenue=v;
 else if(k==='competition'&&(v==='all'||(S.fdMatchReports||[]).some(r=>r.competition===v)))fdPerformanceCompetition=v;
 else return;
 render();
}
function fdPerformanceGraph(rows){
 if(!rows.length)return '<p class="muted">Bu seçimde kayıtlı maç yok.</p>';
 const d=fdPerformanceChartData(rows),path=(key)=>{let open=false;return d.rows.map(q=>{if(q[key]===null){open=false;return ''}const out=(open?'L':'M')+q.x.toFixed(2)+' '+q[key].toFixed(2);open=true;return out}).join(' ')};
 return '<svg class="fd-performance-svg" viewBox="0 0 600 190" role="img" aria-label="Kayıtlı maç gol ve beklenen gol karşılaştırması"><title>Atılan ve yenilen goller, kayıtlı xG</title>'+[0,.5,1].map(p=>'<path d="M32 '+(156-p*120)+' H574" stroke="currentColor" opacity=".14"/><text x="5" y="'+(160-p*120)+'" fill="currentColor" font-size="11">'+(d.max*p).toFixed(1)+'</text>').join('')+[['yFor','var(--accent)'],['yAgainst','#ff9b9b'],['yXg','#8ac7ff'],['yXga','#f2ba68']].map(([k,col],i)=>'<path d="'+path(k)+'" fill="none" stroke="'+col+'" stroke-width="'+(i<2?3:2)+'" '+(i>=2?'stroke-dasharray="5 4"':'')+'/>'+d.rows.filter(q=>q[k]!==null).map(q=>'<circle cx="'+q.x+'" cy="'+q[k]+'" r="'+(i<2?3.2:2.5)+'" fill="'+col+'"/>').join('')).join('')+d.rows.map((q,i)=>'<text x="'+q.x+'" y="177" text-anchor="middle" font-size="10" fill="currentColor">'+(i+1)+'</text>').join('')+'</svg><div class="fd-performance-legend"><span style="color:var(--accent)">● Gol</span><span style="color:#ff9b9b">● Yenilen gol</span><span style="color:#8ac7ff">┄ xG</span><span style="color:#f2ba68">┄ Rakip xG</span></div>';
}
function fdPerformanceWorkspace(c,reports){
 if(!c||S.fdShared)return '';
 const competitions=[...new Set(reports.filter(r=>r&&[r.a,r.b].includes(c.id)).map(r=>r.competition).filter(v=>typeof v==='string'&&v))].sort((a,b)=>a.localeCompare(b,'tr')),comp=competitions.includes(fdPerformanceCompetition)?fdPerformanceCompetition:'all',venue=fdPerformanceVenue,rows=fdPerformanceRows(reports,c.id,fdRecentMatchLimit,comp,venue),q=fdPerformanceSummary(rows),n=v=>v===null?'—':v.toFixed(2),compare=['home','away'].map(k=>({k,...fdPerformanceSummary(fdPerformanceRows(reports,c.id,fdRecentMatchLimit,comp,k))}));
 return '<section class="card fd-performance-workspace" id="fdPerformanceWorkspace"><div class="fd-kicker">PERFORMANS LABORATUVARI</div><h3>Gol üretimi ve saha performansı</h3><div class="toolbar"><label>Saha <select aria-label="Performans saha filtresi" onchange="fdPerformanceFilter(\'venue\',this.value)">'+[['all','Tümü'],['home','İç saha'],['away','Deplasman']].map(([k,t])=>'<option value="'+k+'" '+(venue===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label>Turnuva <select aria-label="Performans turnuva filtresi" onchange="fdPerformanceFilter(\'competition\',this.value)"><option value="all">Tümü</option>'+competitions.map(k=>'<option value="'+esc(k)+'" '+(comp===k?'selected':'')+'>'+esc(k==='league'?'Lig':k)+'</option>').join('')+'</select></label></div><p class="muted">Son '+fdRecentMatchLimit+' eşleşen arşiv kaydı (en fazla 24 rapor). Penaltı serisi hariç. xG verisi eksikse çizgide boşluk bırakılır.</p><div class="cards">'+metric('Kayıtlı maç',q.total)+metric('Gol yemeden',q.clean)+metric('Gol atamadan',q.blank)+metric('Ortalama gol',n(q.scoreRate))+metric('Ort. rakip golü',n(q.concedeRate))+metric('xG örneklemi',q.sample+'/'+q.total)+'</div>'+fdPerformanceGraph(rows)+'<h4>İç saha / deplasman karşılaştırması</h4>'+table(['Saha','Maç','G / B / M','Gol/maç','Yenilen/maç','xG / rakip xG','xG kaydı'],compare.map(r=>({cells:[r.k==='home'?'İç saha':'Deplasman',r.total,r.wins+'/'+r.draws+'/'+r.losses,n(r.scoreRate),n(r.concedeRate),n(r.xg)+' / '+n(r.xga),r.sample]})))+'<details id="fdPerformanceReports"><summary>Kullanılan maç raporları ('+rows.length+')</summary>'+(rows.length?table(['Rakip','Saha','Skor','xG / rakip xG','Rapor'],rows.map(r=>({cells:[esc(club(r.rival)?.name||'—'),r.home?'İç saha':'Deplasman',r.gf+'–'+r.ga,n(r.xg)+' / '+n(r.xga),'<button type="button" onclick="fdMatchReport('+r.index+')">Aç</button>']}))):'<p>Kayıt yok.</p>')+'</details></section>';
}

function fdRecentMatchPanel(c,reports){
 if(!c||S.fdShared)return '';const q=fdRecentMatchSummary(reports,c.id,fdRecentMatchLimit),n=v=>v===null?'—':v.toFixed(2);
 return '<section class="card" id="fdRecentMatches"><div class="fd-section-top"><h3>Performans trendi</h3><label>Örneklem <select aria-label="Son maç sayısı" onchange="fdRecentMatchSet(this.value)"><option value="5" '+(fdRecentMatchLimit===5?'selected':'')+'>Son 5</option><option value="10" '+(fdRecentMatchLimit===10?'selected':'')+'>Son 10</option></select></label></div><p class="muted">Mevcut kulübün kayıtlı maçları · '+q.rows.length+' maç, '+q.sample+' ayrıntılı xG kaydı. Penaltı atışları hariç.</p><div class="cards">'+metric('G / B / M',q.wins+'/'+q.draws+'/'+q.losses)+metric('Atılan / yenilen',q.gf+'/'+q.ga)+metric('Ortalama xG',n(q.xg))+metric('Ortalama rakip xG',n(q.xga))+'</div><div class="fd-form-strip">'+q.rows.slice().reverse().map(r=>'<span class="fd-form-'+(r.gf>r.ga?'w':r.gf===r.ga?'d':'l')+'" title="'+r.gf+'–'+r.ga+'">'+(r.gf>r.ga?'G':r.gf===r.ga?'B':'M')+'</span>').join('')+'</div></section>';
}
function fdMatchPage(){
 const reports=S.fdMatchReports||[],c=me(),competitions=[...new Set(reports.map(r=>r.competition).filter(v=>typeof v==='string'&&v))].sort((a,b)=>a.localeCompare(b,'tr'));
 const competition=competitions.includes(fdArchiveView.competition)?fdArchiveView.competition:'',result=c?fdArchiveView.result:'all',rows=fdArchiveRows(reports,c?.id,competition,result);
 return '<h2>Maç merkezi ve analiz</h2><p class="muted">Maç motoru istatistikleri ve yaklaşık oyuncu değerlendirmeleri. Lig maçını canlı yönetebilir veya haftayı otomatik ilerletebilirsin.</p>'+fdRecentMatchPanel(c,reports)+fdPerformanceWorkspace(c,reports)+(c&&!S.fdShared?fdRecentPlayerPanel(c,reports):'')+'<section class="card" id="fdMatchArchive"><h3>Maç raporu arşivi</h3><p class="muted">Son '+reports.length+' kayıtlı maç · '+rows.length+' sonuç. Sonuç filtresi mevcut kulübünün normal maç skoruna göredir; penaltı tur sonucu ayrı değerlendirilmez.</p><div class="toolbar"><label>Turnuva <select aria-label="Rapor turnuvası" onchange="fdArchiveFilter(\'competition\',this.value)"><option value="">Tümü</option>'+competitions.map(v=>'<option value="'+esc(v)+'" '+(competition===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>'+(c?'<label>Sonuç <select aria-label="Rapor sonucu" onchange="fdArchiveFilter(\'result\',this.value)">'+[['all','Tümü'],['win','Galibiyet'],['draw','Beraberlik'],['loss','Mağlubiyet']].map(([v,t])=>'<option value="'+v+'" '+(result===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label>':'')+'</div>'+(rows.length?rows.map(({r,index})=>'<article class="card fd-archive-match" data-report-index="'+index+'"><small>'+esc(r.competition)+' · '+r.year+' / H'+r.week+'</small><h3>'+esc(club(r.a)?.name)+' '+r.g1+'–'+r.g2+' '+esc(club(r.b)?.name)+'</h3><button onclick="fdMatchReport('+index+')">Maç raporunu aç</button></article>').join(''):'<p>Bu filtrede kayıtlı maç yok.</p>')+'</section>';
}
// Historical report analysis uses only recorded rows, never a player's current club or attributes.
function fdReportLeaders(r,id){
 const rows=(Array.isArray(r?.rows)?r.rows:[]).filter(p=>p&&p.club===id&&Number.isFinite(p.minutes)&&p.minutes>0);
 const eligible=rows.filter(p=>Number.isFinite(p.rating)&&p.minutes>=30);
 const ranked=eligible.slice().sort((a,b)=>b.rating-a.rating||b.minutes-a.minutes||a.id-b.id);
 const production=rows.filter(p=>(p.goals||0)+(p.assists||0)>0).sort((a,b)=>((b.goals||0)+(b.assists||0))-((a.goals||0)+(a.assists||0))||(b.goals||0)-(a.goals||0)||a.id-b.id);
 const avg=eligible.length?Math.round(eligible.reduce((n,p)=>n+p.rating,0)/eligible.length*100)/100:null;
 return {played:rows.length,eligible:eligible.length,avg,best:ranked[0]||null,lowest:ranked.at(-1)||null,production:production.slice(0,3)};
}
function fdReportReviewPanel(r){
 if(!r||!Array.isArray(r.rows)||!r.rows.length)return '';
 const name=id=>esc(club(id)?.name||('Kulüp #'+id)),show=p=>p?esc(p.name)+' · '+p.rating.toFixed(1):'—';
 return '<section class="card" id="fdReportReview"><h3>Maç sonu değerlendirmesi</h3><p class="muted">Kaydedilmiş maç verileri. En yüksek/düşük puan ve ortalama yalnızca en az 30 dakika oynayan, puanı kayıtlı futbolcuları kapsar.</p>'+[r.a,r.b].map(id=>{const q=fdReportLeaders(r,id);return '<h4>'+name(id)+'</h4><div class="cards">'+metric('Süre alan oyuncu',q.played)+metric('Ortalama puan',q.avg??'—')+metric('En yüksek puan',show(q.best))+metric('En düşük puan',show(q.lowest))+'</div><p><b>Gol katkısı liderleri:</b> '+(q.production.length?q.production.map(p=>esc(p.name)+' · '+(p.goals||0)+' gol / '+(p.assists||0)+' asist').join(' · '):'Kayıtlı gol katkısı yok.')+'</p>'}).join('')+'</section>';
}
function fdMatchReport(i){let r=S.fdMatchReports?.[i];if(!r)return;showModal('<h2>'+esc(club(r.a)?.name)+' '+r.g1+'–'+r.g2+' '+esc(club(r.b)?.name)+'</h2><p>'+esc(r.competition)+' · H'+r.week+'</p>'+[r.a,r.b].map(id=>'<h3>'+esc(club(id)?.name)+'</h3>'+table(['Oyuncu','Mevki','Dakika','Gol','Asist','Form','Kondisyon'],r.rows.filter(x=>x.club===id).map(x=>({cells:[esc(x.name),x.pos,x.minutes,x.goals,x.assists,x.rating,x.fitness+'%']})))).join('')+fdReportReviewPanel(r)+'<p class="muted">Eski maçların dakikaları tahmini; v0.9 maçlarının dakikaları simülasyon içinde hesaplanır. Form maç sonrası oyun puanıdır.</p><button onclick="closeModal()">Kapat</button>')}
const fdV08ManagerProfile=managerProfile;
managerProfile=function(){return fdV08ManagerProfile()+'<p>Kupa şampiyonluğu: '+(S.manager.fdCupTitles||0)+'</p>'};
