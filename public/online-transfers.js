'use strict';
// Shared offers are immutable for the current revision, and are resolved together
// before matches. Only the trusted host resolves; no standalone mutations.
function fdSharedOfferShape(p){
 return !!p&&['revision','club','player','seller','fee','wage','years'].every(k=>Number.isSafeInteger(p[k]))&&p.revision>0&&p.club>0&&p.player>0&&p.seller>=0&&p.seller!==p.club&&p.fee>=0&&p.fee<=1000000000&&p.wage>=800&&p.wage<=10000000&&p.years>=1&&p.years<=5;
}
function fdSharedResolveTransfers(ids,revision,commands,proposals){
 const human=new Set(Object.values(ids)),out=[],byClub=new Map(Object.entries(ids).map(([uid,id])=>[id,uid]));
 const bids=Object.entries(proposals||{}).filter(([uid,p])=>Object.hasOwn(ids,uid)&&p?.revision===revision).sort((a,b)=>(Number(b[1].fee)||0)-(Number(a[1].fee)||0)||(Number(b[1].wage)||0)-(Number(a[1].wage)||0)||ids[a[0]]-ids[b[0]]);
 for(const [uid,bid] of bids){
  let p=playerById(bid.player),buyer=club(ids[uid]),seller=p&&club(p.club),reason='';
  if(!fdSharedOfferShape(bid)||bid.club!==ids[uid]||!buyer||!p)reason='Geçersiz teklif';
  else if(!isWindow())reason='Transfer dönemi kapalı';
  else if(p.club!==bid.seller||p.club===buyer.id)reason='Oyuncunun kulübü değişti';
  else if(!p.club&&bid.fee!==0)reason='Serbest oyuncu için bonservis sıfır olmalı';
  else if(seller&&(roster(seller.id).length<=15||p.pos==='GK'&&roster(seller.id).filter(x=>x.pos==='GK').length<=2))reason='Satıcı kadrosu yetersiz';
  else if(roster(buyer.id).length>=35)reason='Alıcı kadrosu dolu';
  else if(seller&&human.has(seller.id)&&commands[byClub.get(seller.id)]?.approve!==true)reason='Diğer menajer satışa onay vermedi';
  else if(seller&&!human.has(seller.id)&&bid.fee<asking(p)*.95)reason='Kulüp bonservis teklifini reddetti';
  else if(!fdDealCheck(buyer,bid.fee,bid.wage))reason='Bütçe, nakit, maaş limiti veya transfer yasağı';
  else if(willingness(p,buyer,bid.wage)<52||bid.wage<p.wage*.9)reason='Oyuncu sözleşmeyi reddetti';
  if(!reason){
   // Same player cannot be transferred twice in one revision, including reciprocal offers.
   move(p,buyer,bid.fee,bid.wage,bid.years);
   for(const k of ['fdTerm','fdFreeSeasons'])delete p[k];
  }
  out.push({year:S.year,week:S.week,revision,club:ids[uid],seller:bid.seller,player:bid.player,name:p?.name||'Bilinmeyen oyuncu',fee:bid.fee,wage:bid.wage,years:bid.years,ok:!reason,reason:reason||'Transfer tamamlandı'});
 }
 S.fdSharedTransferResults=(out.concat(S.fdSharedTransferResults||[])).slice(0,100);
 return out;
}
function fdOnlineMarket(o){
 const w=o.world,uid=o.uid,rev=o.save.revision,my=o.save.clubs[uid],other=o.meta.owner===uid?o.meta.guest:o.meta.owner,own=o.proposals?.[uid],incoming=o.proposals?.[other],ready=o.commands?.[uid]?.revision===rev,open=o.save.week<=8||o.save.week>=24&&o.save.week<=28||o.save.week>=49&&o.save.week<=52;
 const e=esc,name=id=>w.clubs.find(c=>c.id===id)?.name||'Serbest',player=id=>w.players.find(p=>p.id===id)?.name||'Oyuncu '+id;
 let h='<div class="card"><h3>Ortak transfer merkezi</h3><p>'+ (open?'Transfer dönemi açık':'Transfer dönemi kapalı')+' · Her menajer haftada bir teklif gönderebilir. Rakip menajer satışı açıkça onaylamalıdır.</p>';
 if(incoming?.revision===rev&&incoming.seller===my)h+='<p><b>Gelen teklif:</b> '+e(player(incoming.player))+' · '+money(incoming.fee)+' · '+money(incoming.wage)+'/ay · '+incoming.years+' yıl</p>';
 if(own?.revision===rev)h+='<p><b>Gönderilen teklif:</b> '+e(player(own.player))+' · '+money(own.fee)+' · '+money(own.wage)+'/ay · '+own.years+' yıl. Bu hafta teklif değiştirilemez.</p>';
 else if(open&&!ready){
 let list=w.players.filter(p=>p.club!==my).sort((a,b)=>b.value-a.value);
 h+='<label>Futbolcu ara <input id="fdTransferSearch" placeholder="İsim veya mevki" oninput="fdOnlineFilterMarket(this.value)"></label><label>Oyuncu <select id="fdTransferPlayer" onchange="fdOnlineSuggestTransfer()"><option value="">Futbolcu seç</option>'+list.map(p=>'<option value="'+p.id+'" data-search="'+e((p.name+' '+p.pos+' '+name(p.club)).toLocaleLowerCase('tr'))+'">'+e(p.name+' · '+p.pos+' · '+p.age+' yaş · '+name(p.club)+' · '+money(p.value))+'</option>').join('')+'</select></label><label>Bonservis (€) <input type="number" id="fdTransferFee" min="0" step="10000" value="0"></label><label>Aylık maaş (€) <input type="number" id="fdTransferWage" min="800" step="100" value="800"></label><label>Sözleşme (yıl) <select id="fdTransferYears"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label><button '+(o.busy?'disabled':'')+' onclick="fdOnlineOffer()">Teklif gönder</button>';
 }
 h+='</div><h3>Transfer sonuçları</h3>'+table(['Sezon/hafta','Futbolcu','Alıcı','Bonservis','Sonuç'],(w.fdSharedTransferResults||[]).filter(x=>x.club===my||x.seller===my).slice(0,20).map(x=>({cells:[x.year+'/'+x.week,e(x.name),e(name(x.club)),money(x.fee),e(x.reason)]})));
 return h;
}
function fdOnlineFilterMarket(q){let s=document.getElementById('fdTransferPlayer');if(!s)return;for(let opt of s.options)opt.hidden=!!opt.value&&!opt.dataset.search.includes(q.toLocaleLowerCase('tr'));if(s.selectedOptions[0]?.hidden)s.value=''}
