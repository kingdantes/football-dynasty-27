'use strict';
// Shared offers are immutable for the current revision, and are resolved together
// before matches. Only the trusted host resolves; no standalone mutations.
function fdSharedOfferKind(p){return p?.kind||'buy'}
function fdSharedOfferWindow(kind,week){return kind==='renew'?week<=52:kind==='pre'?week>=27&&week<=52:week<=8||week>=24&&week<=28||week>=49&&week<=52}
function fdSharedOfferShape(p){
 const k=fdSharedOfferKind(p);
 return !!p&&['buy','loan','pre','renew'].includes(k)&&['revision','club','player','seller','fee','wage','years'].every(k=>Number.isSafeInteger(p[k]))&&p.revision>0&&p.club>0&&p.player>0&&p.seller>=0&&(k==='renew'?p.seller===p.club:p.seller!==p.club)&&p.fee>=0&&p.fee<=1000000000&&p.wage>=800&&p.wage<=10000000&&p.years>=1&&p.years<=5&&(!['pre','renew'].includes(k)||p.fee===0)&&(k!=='loan'||p.years===1&&p.seller>0);
}
function fdSharedWage(c){return salaryTotal(c)+fdReserve(c)+fdContracts().loans.filter(x=>x.parent===c.id).reduce((n,x)=>n+Math.max(0,x.wage-(playerById(x.player)?.wage||0))*12,0)}
function fdSharedAffordable(c,fee,wage,credit=0){return !c.ban&&fee<=c.budget&&fee<=c.cash&&fdSharedWage(c)+(wage-credit)*12<=c.revenue*.70}
function fdSharedLocked(p){return fdContracts().loans.some(x=>x.player===p.id)||fdContracts().pre.some(x=>x.player===p.id)}
function fdSharedResolveTransfers(ids,revision,commands,proposals){
 const human=new Set(Object.values(ids)),out=[],byClub=new Map(Object.entries(ids).map(([uid,id])=>[id,uid]));
 const bids=Object.entries(proposals||{}).filter(([uid,p])=>Object.hasOwn(ids,uid)&&p?.revision===revision).sort((a,b)=>(Number(b[1].fee)||0)-(Number(a[1].fee)||0)||(Number(b[1].wage)||0)-(Number(a[1].wage)||0)||ids[a[0]]-ids[b[0]]);
 for(const [uid,bid] of bids){
  const k=fdSharedOfferKind(bid);
  let p=playerById(bid.player),buyer=club(ids[uid]),seller=p&&club(p.club),reason='';
  if(!fdSharedOfferShape(bid)||bid.club!==ids[uid]||!buyer||!p)reason='Geçersiz teklif';
  else if(!fdSharedOfferWindow(k,S.week))reason='İşlem dönemi kapalı';
  else if(p.club!==bid.seller)reason='Oyuncunun kulübü değişti';
  else if(fdSharedLocked(p))reason='Oyuncu kiralık veya ön sözleşmeli';
  else if(k==='renew'){
   if(p.club!==buyer.id||bid.wage<Math.max(800,p.wage*(p.morale<55?1.3:1))||!fdSharedAffordable(buyer,0,bid.wage,p.wage))reason='Yenileme şartları yetersiz';
   else{p.wage=bid.wage;p.contract=bid.years;p.morale=clamp(p.morale+5,0,100)}
  }else{
   if(!p.club&&(bid.fee!==0||k!=='buy'))reason='Serbest oyuncu için yalnızca bedelsiz kalıcı transfer';
   else if(k==='pre'&&(p.age<18||p.contract!==1||fdContractMonths(p)>6))reason='Ön sözleşme için son altı ay ve 18 yaş şartı';
   else if(k==='loan'&&(p.contract<2||bid.wage>p.wage))reason='Kiralama için en az iki yıllık kontrat ve mevcut maaşı aşmayan pay gerekli';
   else if(seller&&k!=='pre'&&(roster(seller.id).length<=15||p.pos==='GK'&&roster(seller.id).filter(x=>x.pos==='GK').length<=2))reason='Satıcı kadrosu yetersiz';
   else if(roster(buyer.id).length+fdContracts().pre.filter(x=>x.buyer===buyer.id).length>=35)reason='Alıcı kadrosu dolu';
   else if(seller&&human.has(seller.id)&&(commands[byClub.get(seller.id)]?.approve!==true||k!=='buy'&&commands[byClub.get(seller.id)]?.approveKind!==k))reason='Diğer menajer satışa onay vermedi';
   else if(seller&&!human.has(seller.id)&&k==='buy'&&bid.fee<asking(p)*.95)reason='Kulüp bonservis teklifini reddetti';
   else if(seller&&!human.has(seller.id)&&k==='loan'&&bid.fee<Math.round(p.value*.03/1000)*1000)reason='Kulüp kiralama bedelini reddetti';
   else if(!fdSharedAffordable(buyer,bid.fee,bid.wage))reason='Bütçe, nakit, maaş limiti veya transfer yasağı';
   else if(willingness(p,buyer,k==='loan'?p.wage:bid.wage)<52||k!=='loan'&&bid.wage<p.wage*.9)reason='Oyuncu sözleşmeyi reddetti';
   if(!reason){
    if(k==='loan'){fdContracts().loans.push({player:p.id,buyer:buyer.id,parent:p.club,wage:p.wage,contract:p.contract,term:p.fdTerm||null,year:S.year});move(p,buyer,bid.fee,bid.wage,p.contract)}
    else if(k==='pre')fdContracts().pre.push({player:p.id,buyer:buyer.id,seller:p.club,year:S.year,terms:{wage:bid.wage,years:bid.years}});
    else{move(p,buyer,bid.fee,bid.wage,bid.years);delete p.fdFreeSeasons}
   }
  }
  out.push({year:S.year,week:S.week,revision,kind:k,club:ids[uid],seller:bid.seller,player:bid.player,name:p?.name||'Bilinmeyen oyuncu',fee:bid.fee,wage:bid.wage,years:bid.years,ok:!reason,reason:reason||(k==='pre'?'Ön sözleşme imzalandı':k==='loan'?'Sezon sonuna kadar kiralandı':k==='renew'?'Sözleşme yenilendi':'Transfer tamamlandı')});
 }
 S.fdSharedTransferResults=(out.concat(S.fdSharedTransferResults||[])).slice(0,100);
 return out;
}
function fdSharedAITurn(ids){
 if(!fdSharedOfferWindow('buy',S.week))return;
 const human=new Set(Object.values(ids));
 for(const buyer of S.clubs){
  if(human.has(buyer.id)||buyer.ban||roster(buyer.id).length>=28||Math.random()>.16)continue;
  const pos=pick(POS),own=roster(buyer.id).filter(p=>p.pos===pos),min=Math.max(buyer.quality-12,...own.map(p=>p.ability-4));
  const options=S.players.filter(p=>p.club!==buyer.id&&!human.has(p.club)&&p.pos===pos&&p.age<=30&&p.ability>=min&&!fdSharedLocked(p)&&(!p.club||roster(p.club).length>20&&(p.pos!=='GK'||roster(p.club).filter(x=>x.pos==='GK').length>2))).sort((a,b)=>b.ability-a.ability).slice(0,12);
  for(const p of options){const fee=asking(p),wage=Math.max(800,Math.round(p.wage*1.2/100)*100);if(!fdSharedAffordable(buyer,fee,wage)||willingness(p,buyer,wage)<52)continue;move(p,buyer,fee,wage,3);break}
 }
}
function fdOnlineMarket(o){
 const w=o.world,uid=o.uid,rev=o.save.revision,my=o.save.clubs[uid],other=o.meta.owner===uid?o.meta.guest:o.meta.owner,own=o.proposals?.[uid],incoming=o.proposals?.[other],ready=o.commands?.[uid]?.revision===rev,open=o.save.week<=8||o.save.week>=24&&o.save.week<=28||o.save.week>=49&&o.save.week<=52;
 const e=esc,name=id=>w.clubs.find(c=>c.id===id)?.name||'Serbest',player=id=>w.players.find(p=>p.id===id)?.name||'Oyuncu '+id;
 let h='<div class="card"><h3>Ortak transfer merkezi</h3><p>'+ (open?'Transfer dönemi açık':'Transfer dönemi kapalı')+' · Her menajer haftada bir işlem gönderebilir. Yerel ön sözleşme, bu tek ligli oyunun basitleştirilmiş kuralıdır; resmi Bosman kurallarının birebir uygulaması değildir. Rakip kulüp onayı gereklidir.</p>';
 if(incoming?.revision===rev&&incoming.seller===my)h+='<p><b>Gelen teklif:</b> '+e(player(incoming.player))+' · '+e(fdSharedKindLabel(fdSharedOfferKind(incoming)))+' · '+money(incoming.fee)+' · '+money(incoming.wage)+'/ay · '+incoming.years+' yıl</p>';
 if(own?.revision===rev)h+='<p><b>Gönderilen teklif:</b> '+e(player(own.player))+' · '+e(fdSharedKindLabel(fdSharedOfferKind(own)))+' · '+money(own.fee)+' · '+money(own.wage)+'/ay · '+own.years+' yıl. Bu hafta teklif değiştirilemez.</p>';
 else if(o.save.week<=52&&!ready){
 let list=w.players.slice().sort((a,b)=>b.value-a.value);
 h+='<label>İşlem <select id="fdTransferKind" onchange="fdOnlineKindChanged()">'+[['buy','Kalıcı transfer'],['loan','Kiralama'],['pre','Ön sözleşme'],['renew','Sözleşme yenileme']].filter(([k])=>fdSharedOfferWindow(k,o.save.week)).map(([k,n])=>'<option value="'+k+'">'+n+'</option>').join('')+'</select></label><label>Futbolcu ara <input id="fdTransferSearch" placeholder="İsim veya mevki" oninput="fdOnlineFilterMarket(this.value)"></label><label>Oyuncu <select id="fdTransferPlayer" data-my="'+my+'" onchange="fdOnlineSuggestTransfer()"><option value="">Futbolcu seç</option>'+list.map(p=>'<option value="'+p.id+'" data-club="'+p.club+'" data-contract="'+p.contract+'" data-age="'+p.age+'" '+((open?p.club===my:!fdSharedOfferWindow('pre',o.save.week)?p.club!==my:!p.club||p.club===my||p.contract!==1||p.age<18)?'hidden':'')+' data-search="'+e((p.name+' '+p.pos+' '+name(p.club)).toLocaleLowerCase('tr'))+'">'+e(p.name+' · '+p.pos+' · '+p.age+' yaş · '+name(p.club)+' · '+money(p.value))+'</option>').join('')+'</select></label><label>Bonservis (€) <input type="number" id="fdTransferFee" min="0" step="10000" value="0"></label><label>Aylık maaş (€) <input type="number" id="fdTransferWage" min="800" step="100" value="800"></label><label>Sözleşme (yıl) <select id="fdTransferYears"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option></select></label><button '+(o.busy?'disabled':'')+' onclick="fdOnlineOffer()">Teklif gönder</button>';
 }
 h+='</div><h3>Aktif kiralıklar ve ön sözleşmeler</h3>'+table(['Oyuncu','İşlem','Kulüp','Süre'],[...(w.fdDeals?.loans||[]).filter(x=>x.buyer===my||x.parent===my).map(x=>({cells:[e(player(x.player)),'Kiralama',e(name(x.buyer)),'Sezon sonu']})),...(w.fdDeals?.pre||[]).filter(x=>x.buyer===my||x.seller===my).map(x=>({cells:[e(player(x.player)),'Ön sözleşme',e(name(x.buyer)),'Gelecek sezon']}))])+'<h3>Transfer sonuçları</h3>'+table(['Sezon/hafta','Futbolcu','Alıcı','Bonservis','Sonuç'],(w.fdSharedTransferResults||[]).filter(x=>x.club===my||x.seller===my).slice(0,20).map(x=>({cells:[x.year+'/'+x.week,e(x.name),e(name(x.club)),money(x.fee),e(x.reason)]})));
 return h;
}
function fdSharedKindLabel(k){return ({buy:'Kalıcı transfer',loan:'Kiralama',pre:'Ön sözleşme',renew:'Yenileme'})[k]||'İşlem'}
function fdOnlineFilterMarket(q){let s=document.getElementById('fdTransferPlayer'),k=document.getElementById('fdTransferKind')?.value||'buy';if(!s)return;const my=Number(s.dataset.my);for(let opt of s.options){if(!opt.value)continue;let c=Number(opt.dataset.club),contract=Number(opt.dataset.contract);opt.hidden=(k==='renew'?c!==my:c===my||k==='loan'&&(!c||contract<2)||k==='pre'&&(!c||contract!==1||Number(opt.dataset.age)<18))||!opt.dataset.search.includes(q.toLocaleLowerCase('tr'))}if(s.selectedOptions[0]?.hidden)s.value=''}
function fdOnlineKindChanged(){fdOnlineFilterMarket(document.getElementById('fdTransferSearch')?.value||'');fdOnlineSuggestTransfer()}
