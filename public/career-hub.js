'use strict';
// Career hub helpers; no private snapshot is opened until the player chooses a slot.
function fdHubSummary(raw){
 const x=typeof raw==='string'?JSON.parse(raw):raw;
 const c=x.clubs.find(c=>c.id===x.manager.club);
 return {manager:String(x.manager.name||'Menajer').slice(0,70),club:String(c?.name||'İşsiz').slice(0,120),country:String(c?.country||'').slice(0,80),year:x.year,week:x.week,retired:!!x.manager.retired,worldVersion:x.worldVersion||1};
}
function fdHubDate(ts){if(typeof ts!=='number'||!Number.isFinite(ts))return 'Tarih bilinmiyor';try{return new Intl.DateTimeFormat('tr-TR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(ts))}catch{return 'Tarih bilinmiyor'}}
function fdHubSlotCard(item){
 const {slot,rev,summary,updatedAt,pending,error,busy,deleted}=item;
 const title=summary?.club|| (rev?'Kayıtlı kariyer':pending?'Yerel kariyer':'Boş kariyer yuvası');
 const desc=summary?esc(summary.manager)+' · '+esc(summary.year+'/'+String(summary.year+1).slice(-2))+' · Hafta '+esc(summary.week)+(summary.retired?' · Emekli':''):(rev?'Eski kayıt · Açtığında ayrıntılar yüklenir.':'Yeni bir futbol dünyası oluşturabilirsin.');
 return '<article class="card fd-hub-slot" data-state="'+(rev?'occupied':'empty')+'"><div class="fd-hub-slot-art fd-scene-'+(rev?'locker':'manager')+'" aria-hidden="true"><span>'+String(slot).padStart(2,'0')+'</span></div><div class="fd-hub-slot-head"><small>YUVA '+slot+'</small><span class="fd-hub-status">'+(error?'Erişim hatası':pending?'Yerel kayıt bekliyor':rev?'Kayıtlı':deleted?'Silindi · Boş':'Boş')+'</span></div><h3>'+esc(title)+'</h3><p>'+desc+'</p>'+(rev?'<p class="muted">Son kayıt: '+esc(fdHubDate(updatedAt))+'</p>':'')+(pending?'<p class="warn">Bu cihazda eşitlenmemiş kayıt olabilir. Açınca kayıt kontrolü yapılır.</p>':'')+(error?'<p class="bad">'+esc(error)+'</p><button onclick="window.fdHubReload()">Tekrar dene</button>':'<button class="primary" '+(busy?'disabled':'')+' onclick="window.fdHubOpen('+slot+')">'+(rev||pending?'Kariyere devam et':'Yeni kariyer oluştur')+'</button>')+(!error&&rev?'<div class="toolbar"><button '+(busy?'disabled':'')+' onclick="window.fdHubBackup('+slot+')">Bulut yedeğini indir</button>'+(!summary?'<button '+(busy?'disabled':'')+' onclick="window.fdHubDetails('+slot+')">Kayıt ayrıntılarını getir</button>':'')+'</div>':'')+(!error&&(rev||pending)?'<div class="toolbar"><button class="fd-delete-button" '+(busy?'disabled':'')+' onclick="window.fdHubDelete('+slot+')">Kariyeri sil</button></div>':'')+(pending?'<small>Silme onayı, bu yuvadaki bekleyen yerel değişiklikleri de kaldırır.</small>':'')+'</article>';
}
function fdHubRender(data){
 const el=$('hubContent');if(!el)return;
 let account=esc(data.account||'Google hesabı');
 let slots=data.slots||[],recent=slots.filter(x=>x.rev&&!x.error&&!x.pending&&!x.busy).sort((a,b)=>(b.updatedAt||0)-(a.updatedAt||0))[0];
 el.innerHTML='<div class="fd-hub-hero"><small>FOOTBALL DYNASTY 27 · v2.7.3</small><h2>Kariyerin burada başlıyor.</h2><p>'+account+' · Kendi futbol dünyanı yönet veya ortak kariyerde rekabete katıl.</p>'+(recent?'<button class="primary" onclick="window.fdHubOpen('+recent.slot+')">Son kayda devam et · '+esc(recent.summary?.club||'Yuva '+recent.slot)+'</button>':'')+'</div><div class="fd-hub-tabs"><button class="'+(data.tab==='solo'?'primary':'')+'" onclick="window.fdHubTab(\'solo\')">Tek kişilik</button><button class="'+(data.tab==='online'?'primary':'')+'" onclick="window.fdHubTab(\'online\')">Çevrimiçi / ortak kariyer</button><button class="'+(data.tab==='help'?'primary':'')+'" onclick="window.fdHubTab(\'help\')">Ayarlar & yardım</button></div>'+
 (data.tab==='solo'?'<h3>Tek kişilik kariyerler</h3><p class="muted">Her yuva aynı Google hesabında bağımsızdır. Boş yuvada yeni oyun aç; kayıtlı yuvada kaldığın yerden devam et. Bulut yedeğini kariyeri açmadan indirebilirsin. Kariyer silme yalnızca seçilen yuvayı etkiler; silinen kayıt dosyası geri getirilemez.</p>'+(data.loading?'<p>Bulut kayıtları kontrol ediliyor…</p>':'<div class="fd-hub-grid">'+slots.map(fdHubSlotCard).join('')+'</div><button onclick="window.fdHubReload()">Kayıt listesini yenile</button>'):
 data.tab==='online'?data.online:
 '<h3>Ayarlar & yardım</h3><div class="card"><p><b>Hesap:</b> '+account+'</p><p>Her kariyerde işlemler otomatik kaydedilir. Kariyerden ana menüye dönmeden önce bulut eşitlemesinin tamamlanması gerekir. Eski kayıtlarını mevcut yuvasından açabilir, oyun içindeki Kayıt ekranından dosya olarak yedekleyebilirsin.</p><p>Veri: kaynak başlangıç kadroları; yetenekler, sağlık ve ekonomi simülasyondur.</p><button onclick="window.fdHubReload()">Bulut kayıtlarını yeniden kontrol et</button></div>');
}

function fdDeletedSave(x){return !!x&&x.deleted===true&&Number.isSafeInteger(x.rev)&&x.rev>=1&&typeof x.id==='string'&&!Object.hasOwn(x,'state')}
function fdDeleteRecord(current,expected,id,stamp){
 // Explicit confirmation applies to the selected slot, including newer writes.
 const floor=Number.isSafeInteger(expected?.rev)&&expected.rev>=0?expected.rev:0;
 if(fdDeletedSave(current))return current;
 if(current!=null&&(!Number.isSafeInteger(current.rev)||current.rev<1||typeof current.state!=='string'))return undefined;
 const rev=Math.max(floor,current?.rev||0);
 if(!Number.isSafeInteger(rev+1))return undefined;
 return {rev:rev+1,id,deleted:true,updatedAt:stamp};
}
function fdDiscardDeletedPending(record,pending){
 return fdDeletedSave(record)&&!!pending&&Number.isSafeInteger(pending.base)&&pending.base<record.rev;
}
