# Football Dynasty 27 — Master Development Plan

Versioned foundation v1.5.0. The 41-system scope is a product target, not a certification of implementation. Existing partial systems have an entrypoint; every requirement still needs explicit acceptance evidence. Planned systems are not playable. No paid services, live database mutations, or real-person attribute claims are introduced by this foundation.

## Architecture and implementation contracts

- Canonical career state: existing S, player/club IDs, season/week; new optional fdFoundation v1 with at most 104 weekly reports. No mandatory migration and no shared-protocol change. Future unknown extension versions are preserved.
- Read models: summaries, alerts, squad depth, search, and scope pages do not mutate career state. Commands validate supported modes and call existing commit functions. Weekly archive is written once per completed week before season rollover and persisted by existing save flow.
- Existing engine modules remain the authoritative implementation; do not add parallel ledgers or fake feature flags. All irreversible actions require the current permission and finance checks. No completion label without evidence.
- Release: exact candidate CI, security/emulator and browser verification, then main Hosting and content verification. No current career reset. 50-season full simulation, actual-device measurements and full multiplayer authority are remaining gates, not claimed results.

## Dünya ve organizasyonlar

### 1. Futbol veritabanı (`world-data`)

Durum: partial; ekran: world.

- [ ] Ülke/federasyonlar
- [ ] profesyonel ve amatör ligler
- [ ] gerçek kulüp adları ve lisanslı armalar
- [ ] başlangıç kadroları
- [ ] doğum/uyruk/çifte vatandaşlık
- [ ] boy/kilo/ayak
- [ ] birincil/ikincil mevki
- [ ] sözleşmeler/kiralık/değer
- [ ] teknik personel
- [ ] stadyum/kapasite
- [ ] kuruluş/tarih/başarı
- [ ] derbiler
- [ ] altyapı/tesis
- [ ] futbol kültürü
- [ ] transfer kuralları
- [ ] veri güncelleme
- [ ] dünya boyutu seçimi

**Kabul kriteri:** Kaynak ve simülasyon alanları ayrılır; lisans ve veri bütünlüğü denetlenir; başlangıç ve eski kariyer yüklenir.

### 2. Yaşayan futbol dünyası (`living-world`)

Durum: partial; ekran: world.

- [ ] NPC kulüp yönetimi
- [ ] transfer stratejileri
- [ ] menajer ve ekip değişimi
- [ ] yaşlanma/emeklilik
- [ ] yeni nesiller
- [ ] yeni menajerler
- [ ] futbolcudan antrenöre geçiş
- [ ] kulüp gücü/itibar
- [ ] lig ekonomileri
- [ ] ülkeler arası yetiştirme farkları
- [ ] transfer enflasyonu
- [ ] yeni yıldızlar
- [ ] büyük kulüp düşüşü
- [ ] küçük kulüp yükselişi
- [ ] nüfus sürdürülebilirliği

**Kabul kriteri:** 50 sezonluk testte kadro nüfusu, kulüp kimliği ve mali dengeler ölçülür.

### 3. Lig ve turnuvalar (`competitions`)

Durum: partial; ekran: cups.

- [ ] Ulusal lig/kupa/süper kupa
- [ ] kıtasal kulüp kupaları
- [ ] Kulüpler Dünya Kupası
- [ ] milli turnuvalar ve Dünya Kupası
- [ ] elemeler/kuralar
- [ ] yükselme/düşme
- [ ] play-off/play-out
- [ ] ülke/kulüp katsayıları
- [ ] kontenjanlar
- [ ] fikstür erteleme
- [ ] yabancı/yerli/altyapı kuralları
- [ ] turnuva kayıtları
- [ ] mali yaptırımlar

**Kabul kriteri:** Kura ve fikstürler geçerli; her kulüp doğru turnuvada; eşitlik/eleme/yükselme kuralları doğrulanır.

## Futbolcu ve kadro

### 4. Futbolcu özellikleri (`attributes`)

Durum: partial; ekran: squad.

- [ ] Teknik: bitiricilik/pas/ilk kontrol/dribbling/teknik/orta/uzaktan şut/top kapma/markaj/kafa/frikik/penaltı/korner
- [ ] zihinsel: karar/soğukkanlılık/konsantrasyon/pozisyon/vizyon/topsuz oyun/liderlik/takım oyunu/cesaret/kararlılık/agresiflik/sezgi/çalışkanlık
- [ ] fiziksel: hız/hızlanma/çeviklik/denge/dayanıklılık/güç/sıçrama/doğal kondisyon
- [ ] kaleci: refleks/top tutma/hava topu/bire bir/degaj/dağıtım/alan hakimiyeti/çıkış
- [ ] CA/PA
- [ ] oyun alışkanlıkları
- [ ] gizli özellikler

**Kabul kriteri:** Öznitelik aralıkları geçerli, maç ve rol etkisi test edilir; gerçek kişi için tahmin etiketi.

### 5. Kişilik ve psikoloji (`psychology`)

Durum: partial; ekran: staff.

- [ ] Profesyonellik/hırs/sadakat/baskı/istikrar/büyük maç/tartışmacılık/sportmenlik/sakatlık yatkınlığı/uyum
- [ ] kişilik türleri
- [ ] moral
- [ ] rol ve sözleşme beklentisi
- [ ] başarı tepkisi
- [ ] arkadaşlık/sosyal grup/çatışma
- [ ] menajer ilişkisi
- [ ] transfer talebi
- [ ] özgüven
- [ ] görüşme/söz takibi
- [ ] mentorluk
- [ ] kaptan/lider

**Kabul kriteri:** Tepkiler gözlenebilir olaylara bağlı; sakat/cezalı oyuncu adil değerlendirilir; kişilik değişimi sınırlı.

### 6. Oyuncu gelişimi (`development`)

Durum: partial; ekran: training.

- [ ] Yaşa bağlı fiziksel/teknik/zihinsel gelişim
- [ ] potansiyel
- [ ] süre
- [ ] antrenman/ekip/tesis/profesyonellik
- [ ] sakatlık
- [ ] kiralık ve alt lig süresi
- [ ] yeni mevki/rol/zayıf ayak
- [ ] gelişim grafikleri
- [ ] yaşlanma
- [ ] raporlar
- [ ] geç gelişim
- [ ] PA belirsizliği

**Kabul kriteri:** Gelişim sınırları, yaş etkileri ve oynama süreleri çok sezonlu senaryolarda doğrulanır.

### 7. Kadro ve otomatik seçim (`squad`)

Durum: partial; ekran: squad.

- [ ] En iyi XI/rotasyon/genç/form/hazır/rakibe özel/kupa/özel kadro
- [ ] otomatik yedek
- [ ] tek tuş
- [ ] her maç güncelleme
- [ ] sabitleme/dışlama
- [ ] yedek GK seçeneği
- [ ] mevki dengesi
- [ ] şablonlar
- [ ] sakat/cezalı değişimi
- [ ] kalite/form
- [ ] yıldız koruma
- [ ] seçim gerekçesi
- [ ] süre dağıtımı
- [ ] turnuva kadroları
- [ ] A/rezerv/genç takımlar
- [ ] numara
- [ ] kaptan
- [ ] duran top

**Kabul kriteri:** Geçerli 11, benzersiz oyuncular, uygun mevki ve yedekler; kilit, ceza, sakatlık ve kullanıcı tercihleri test edilir.

## Taktik ve maç

### 8. Taktik oluşturma (`tactics`)

Durum: partial; ekran: roles.

- [ ] Hazır/serbest diziliş
- [ ] sürükle-bırak
- [ ] toplu/topsuz şekil
- [ ] gegenpress/tiki-taka/kontra
- [ ] mentalite
- [ ] pas/tempo/pres/savunma ve pres çizgisi/genişlik/ofsayt/zaman geçirme/dağıtım
- [ ] roller ve görevler
- [ ] bireysel/rakip talimatı
- [ ] duran toplar
- [ ] uyum
- [ ] şablon
- [ ] içe/dışa aktarım
- [ ] ekip önerisi

**Kabul kriteri:** Her geçerli talimat maç motoruna bağlanır; taktikler kaydedilir ve farkları ölçülür.

### 9. Maç motoru (`engine`)

Durum: partial; ekran: matches.

- [ ] Öznitelik ve rol etkisi
- [ ] pas/hareket
- [ ] geçiş
- [ ] top hakimiyeti
- [ ] pozisyon/şut/xG/xA
- [ ] kaleci
- [ ] duran top
- [ ] ev avantajı/taraftar
- [ ] kondisyon/moral
- [ ] hakem/kart/penaltı/ofsayt/VAR
- [ ] sakatlık
- [ ] ek dakika/uzatma/seri penaltı
- [ ] rakip taktik tepkisi
- [ ] skor davranışı
- [ ] sürpriz
- [ ] isteğe bağlı yeniden yükleme kuralı
- [ ] dağılım testleri

**Kabul kriteri:** Tohumlu tekrar üretilebilir maçlar ve binlerce örnek üzerinden istatistik kalibrasyonu; olay ve skor tutarlılığı.

### 10. Canlı maç deneyimi (`live`)

Durum: partial; ekran: matches.

- [ ] 2D
- [ ] anlatım
- [ ] önemli/tüm pozisyon
- [ ] hızlı sonuç
- [ ] hız
- [ ] duraklat
- [ ] devre konuşması
- [ ] taktik ve manuel/otomatik değişiklik
- [ ] öneri gerekçesi
- [ ] canlı puan/istatistik
- [ ] ısı/pas/şut haritası
- [ ] anlık tablo/diğer skor
- [ ] maç analizi
- [ ] arşiv
- [ ] tekrar

**Kabul kriteri:** Maçın tamamlanması tek işlem; canlı ve hızlı mod aynı kuralları kullanır; mobilde kontrol erişilebilir.

## Transfer ve sözleşme

### 11. Transfer pazarı (`market`)

Durum: partial; ekran: market.

- [ ] Arama/filtre/karşılaştırma
- [ ] takip ve transfer listesi
- [ ] serbest/kiralık/Bosman/ön sözleşme
- [ ] teklifler/karşı teklif
- [ ] kulüp rekabeti
- [ ] oyuncu önerme
- [ ] dedikodu
- [ ] transfer talebi
- [ ] son gün
- [ ] geçmiş/rekor
- [ ] eski kulübe dönüş
- [ ] derbi transferi
- [ ] başarısız yatırım
- [ ] satılmaz oyuncu
- [ ] zorunlu satış

**Kabul kriteri:** Teklif, sahiplik, bütçe ve zaman penceresi yeniden doğrulanır; izinsiz transfer yok.

### 12. Futbolcu sözleşmeleri (`contracts`)

Durum: partial; ekran: deals.

- [ ] Maaş/süre/imza/temsilci
- [ ] rol taahhüdü
- [ ] maç/gol/asist/gol yememe/şampiyonluk primi
- [ ] yıllık zam
- [ ] düşme/yükselme maddeleri
- [ ] serbest kalma
- [ ] uzatma opsiyonu
- [ ] fesih/karşılıklı ayrılık
- [ ] yenileme/ret
- [ ] bitiş uyarısı

**Kabul kriteri:** Sözleşme işlemleri kayıt ve ödeme tarihinde tutarlı; tekrar ödeme veya negatif süre yok.

### 13. Transfer maddeleri (`deal-clauses`)

Durum: partial; ekran: deals.

- [ ] Peşin/taksit
- [ ] satış ve kâr payı
- [ ] maç/gol/milli maç/şampiyonluk maddeleri
- [ ] takas ve para+takas
- [ ] geri alım
- [ ] kira bedeli/maaş paylaşımı
- [ ] opsiyon/zorunlu satın alma
- [ ] geri çağırma
- [ ] sağlık kontrolü
- [ ] çalışma izni/kayıt
- [ ] gelecekteki yükümlülük

**Kabul kriteri:** Maddeler tekil kimlikle tam bir kez işler; alıcı/satıcı defteri karşılıklı tutarlı.

### 14. Futbolcu temsilcileri (`agents`)

Durum: planned; ekran: deals.

- [ ] Kurgusal temsilci
- [ ] farklı karakter
- [ ] çoklu müşteri
- [ ] menajer ilişkisi
- [ ] komisyon
- [ ] beklenti sorgulama
- [ ] oyuncu önerme
- [ ] piyasa etkisi
- [ ] ilişki geçmişi
- [ ] pazarlık sabrı/çekilme

**Kabul kriteri:** Gerçek temsilci iddiası yok; sözleşme talebi ve komisyon etkisi sınırlandırılır.

### 15. Gözlemci ağı (`scouting`)

Durum: partial; ekran: deals.

- [ ] İşe alma/kalite/uzmanlık
- [ ] ülke ve bölge bilgisi
- [ ] ülke/lig/turnuva görevi
- [ ] mevki arama
- [ ] genç keşfi
- [ ] otomasyon
- [ ] bütçe önerisi
- [ ] gizli bilgi
- [ ] hazırlama süresi/tarih/eskime
- [ ] güçlü-zayıf
- [ ] taktik uyumu
- [ ] sağlık geçmişi
- [ ] ücret beklentisi
- [ ] tavsiye puanı
- [ ] geleceğin yıldızları

**Kabul kriteri:** Rapor anlık veri yerine tarihli kopyadır; keşif maliyeti ve bilgi güvenilirliği doğrulanır.

## Kulüp yönetimi

### 16. Teknik ekip (`staff`)

Durum: partial; ekran: staff.

- [ ] Asistan/sportif direktör/antrenör/kaleci/kondisyon/altyapı/baş gözlemci/gözlemci/performans/rakip analisti/fizyoterapist/doktor/psikolojik destek
- [ ] özellik/uzmanlık
- [ ] işe alma/çıkarma
- [ ] maaş/sözleşme
- [ ] kulüpler arası transfer
- [ ] lisans
- [ ] gelişim
- [ ] sadakat
- [ ] menajeri takip
- [ ] kaliteye bağlı tavsiye

**Kabul kriteri:** Yetkiler, maaşlar ve işe alım sınırları geçerli; tavsiyeler oyun verisinden üretilir.

### 17. Görev otomasyonu (`delegation`)

Durum: partial; ekran: operations.

- [ ] Kadro/yedek/değişiklik
- [ ] takım/bireysel antrenman
- [ ] gözlem/al altyapı
- [ ] transfer/satış/sözleşme
- [ ] basın/hazırlık maçı
- [ ] her görev ayrı
- [ ] tam otomatik/onaylı
- [ ] bütçe/yaş/mevki/maaş sınırları
- [ ] korunan oyuncu
- [ ] yenileme koşulu
- [ ] işlem geçmişi
- [ ] bildirim
- [ ] varsayılan ve hızlı/ayrıntılı profil

**Kabul kriteri:** Yalnızca gerçekten desteklenen görevler devredilir; bütçe ve onay sınırı aşılmaz.

### 18. Antrenman ve sağlık (`training-health`)

Durum: partial; ekran: training.

- [ ] Haftalık plan
- [ ] takım/bireysel/mevki/rol/taktik
- [ ] maç öncesi/sonrası
- [ ] kamp/hazırlık
- [ ] yoğunluk/dinlenme
- [ ] performans/keskinlik
- [ ] sakatlık türü/süre/tekrar
- [ ] rehabilitasyon
- [ ] sağlık raporu/risk
- [ ] otomasyon

**Kabul kriteri:** Sakat oyuncu dinlendirilir; antrenman yükü ve gelişim deterministik sınır testlerinden geçer.

### 19. Altyapı ve rezerv (`academy`)

Durum: partial; ekran: training.

- [ ] U19 ve genç takımlar
- [ ] rezerv
- [ ] genç ligleri
- [ ] antrenör
- [ ] yıllık oyuncu alımı
- [ ] bölgesel üretim
- [ ] sözleşme
- [ ] A takıma yükseltme
- [ ] dinamik potansiyel
- [ ] tesis
- [ ] keşif
- [ ] pilot kulüp
- [ ] genç kiralık
- [ ] mezun kariyeri
- [ ] tarihçe

**Kabul kriteri:** Genç oyuncu sahipliği, takım üyeliği ve nüfus geçişi tutarlı.

## Ekonomi

### 20. Kulüp maliyesi (`finance`)

Durum: partial; ekran: finance.

- [ ] Muhasebe/nakit
- [ ] transfer ve maaş bütçesi/aktarım
- [ ] bilanço/nakit akış
- [ ] borç/faiz/anapara
- [ ] taksit/amortisman
- [ ] futbolcu/ekip/personel/tesis/seyahat/vergi/işletme gideri
- [ ] yayın/sponsor/maç günü/ürün/ödül/prim
- [ ] mali kurallar/yasak/ceza
- [ ] projeksiyon
- [ ] kriz/kurtuluş
- [ ] sermaye
- [ ] sahiplik

**Kabul kriteri:** Gelir-gider, nakit, yükümlülük ve borç mutabakatı; uzun vadeli dengeleme.

### 21. Stadyum ve tesis (`stadium`)

Durum: partial; ekran: finance.

- [ ] Kapasite/talep
- [ ] bilet/kombine fiyatı ve gerçekleşen satış
- [ ] VIP/loca
- [ ] bakım
- [ ] genişletme/yeni inşaat
- [ ] finansman/süre/gecikme
- [ ] isim sponsorluğu
- [ ] antrenman/altyapı/sağlık tesisleri
- [ ] proje
- [ ] talep ve yatırım değerlendirmesi

**Kabul kriteri:** Kapasite aşılmaz; yatırım tek kez ödenir; gerçek ve tahmini satış ayrılır.

### 22. Sponsorluk ve pazarlama (`sponsors`)

Durum: partial; ekran: finance.

- [ ] Göğüs/kol/sırt/stadyum/tesis/forma üreticisi
- [ ] teklif/pazarlık/süre
- [ ] başarı primi
- [ ] itibar
- [ ] forma ve ürün satışı
- [ ] yıldız ticari etkisi
- [ ] uluslararası taraftar

**Kabul kriteri:** Sponsorluk geliri iki kez sayılmaz; sözleşme süresi ve primleri takip edilir.

## Yönetim ve medya

### 23. Kulüp yönetimi (`board`)

Durum: partial; ekran: board.

- [ ] Başkan/yönetim
- [ ] sezon hedefi/uzun vizyon
- [ ] transfer/altyapı politikası
- [ ] güven
- [ ] mali/sportif değerlendirme
- [ ] görüşme
- [ ] bütçe/ekip/tesis talepleri
- [ ] sözleşme
- [ ] kovulma
- [ ] yönetim ve sahiplik değişimi

**Kabul kriteri:** Hedefler ölçülebilir, kovulma gerekçeli, finans ve spor değerlendirmesi uyumlu.

### 24. Taraftar ve medya (`fans-media`)

Durum: partial; ekran: social.

- [ ] Memnuniyet/beklenti/kitle
- [ ] derbi/transfer tepkileri
- [ ] popülerlik/efsane
- [ ] protesto
- [ ] sosyal medya/haber
- [ ] basın toplantısı/maç öncesi-sonrası
- [ ] söylenti
- [ ] medya rekabeti
- [ ] sezon raporu
- [ ] olay haberleri
- [ ] tekrar etmeyen metin

**Kabul kriteri:** Haberler gerçek oyun olaylarıyla tutarlı; metin ve kişisel veri güvenliği.

## Menajer

### 25. Menajer kariyeri (`manager`)

Durum: partial; ekran: personal.

- [ ] Profil/yaş/uyruk/dil/avatar/geçmiş
- [ ] işsiz/alt lig
- [ ] ilan/başvuru/görüşme/teklif
- [ ] sözleşme/maaş/prim/tazminat
- [ ] istifa/kovulma
- [ ] itibar
- [ ] lisans/eğitim
- [ ] dil
- [ ] milli takım ve çift görev
- [ ] geçmiş/rekor
- [ ] emeklilik/şöhret

**Kabul kriteri:** Kulüp değişimi ve sözleşme geçişi tutarlı, maaş yalnızca doğru işverenden.

### 26. Kişisel hayat ve servet (`personal`)

Durum: partial; ekran: personal.

- [ ] Banka/maaş/prim/gider/vergi
- [ ] birikim
- [ ] ev alım-satım/kira
- [ ] araç/altın/yatırım portföyü
- [ ] dinamik değer/bakım
- [ ] servet grafiği
- [ ] emeklilik geliri
- [ ] yaşam tercihleri/olaylar
- [ ] kulüp hissesi/sahiplik

**Kabul kriteri:** İsteğe bağlı; kişisel ve kulüp hesapları ayrıdır; geçersiz fiyat ve çift gelir engellenir.

## İstatistik ve tarih

### 27. İstatistik merkezi (`statistics`)

Durum: partial; ekran: records.

- [ ] Maç/ilk XI/yedek/dakika
- [ ] gol/asist/xG/xA
- [ ] pas/şut/isabet/kilit pas/dribbling/top kapma/ikili mücadele
- [ ] kurtarış/gol yememe
- [ ] puan
- [ ] 90 dakika
- [ ] mevki karşılaştırma
- [ ] son 5/10
- [ ] sezonlar
- [ ] değer geçmişi
- [ ] takım hücum/savunma
- [ ] turnuva bazlı
- [ ] filtre/sıralama

**Kabul kriteri:** Ham olaylardan istatistikler yeniden üretilebilir; turnuva ve sezon ayrımı doğru.

### 28. Tarih ve ödüller (`history`)

Durum: partial; ekran: records.

- [ ] Geçmiş tablo/şampiyon
- [ ] kupa müzesi
- [ ] yılın futbolcusu/genç/kaleci/menajer
- [ ] altın ayakkabı
- [ ] ay ödülleri
- [ ] hafta/sezon XI
- [ ] kariyer gol/asist
- [ ] transfer rekoru
- [ ] galibiyet/yenilmezlik
- [ ] kulüp efsaneleri
- [ ] şöhret
- [ ] emekli profil
- [ ] kariyer geçmişi
- [ ] önemli olay arşivi

**Kabul kriteri:** Arşiv sınırlı ve kalıcı; ödül kriterleri açık; eski sezon verisi değişmez.

## Yapay zekâ

### 29. Kulüp yapay zekâsı (`club-ai`)

Durum: partial; ekran: world.

- [ ] Kadro
- [ ] mevki ihtiyacı
- [ ] yaş/maaş
- [ ] genç yatırım
- [ ] satış/koruma
- [ ] sözleşme/Bosman/kiralama
- [ ] altyapı
- [ ] rotasyon/turnuva
- [ ] taktik uyum
- [ ] menajer
- [ ] mali kriz
- [ ] uzun strateji
- [ ] kulüp felsefesi
- [ ] transfer rekabeti
- [ ] eşit kurallar

**Kabul kriteri:** Oyuncu ve NPC işlemleri aynı temel kısıtlara uyar; uzun vadeli kalite ve mali denge ölçülür.

### 30. Akıllı asistan (`assistant`)

Durum: partial; ekran: operations.

- [ ] Doğal dil
- [ ] kadro güçlü/zayıf
- [ ] satış/transfer tavsiyesi
- [ ] rakip taktik
- [ ] değişiklik
- [ ] gelişim
- [ ] yenileme
- [ ] haftalık/aylık rapor
- [ ] onayla uygulama
- [ ] gerekçe
- [ ] gerçek oyun verileri

**Kabul kriteri:** Harici servissiz kurallı asistan; tavsiye gerçek kadro verisine dayanır, izinsiz karar yok.

## Çevrimiçi ve modlar

### 31. Ortak kariyer (`shared`)

Durum: partial; ekran: yok.

- [ ] Davet/oda
- [ ] ikiden fazla oyuncu
- [ ] aynı/farklı lig
- [ ] eşzamanlı yönetim
- [ ] hazır olma
- [ ] haftalar
- [ ] transfer/kiralama
- [ ] ortak tablo/kupa
- [ ] kullanıcılar arası canlı maç
- [ ] yönetici
- [ ] ayrılma/dönüş
- [ ] AI devralma
- [ ] çatışma/yeniden bağlanma
- [ ] hile güvenliği
- [ ] solo mekanik eşliği

**Kabul kriteri:** Gerçek Firebase emülatörü ve çok istemcili test; sunucu tarafı güven sınırı açıkça belirtilir.

### 32. Oyun modları (`modes`)

Durum: partial; ekran: settings.

- [ ] Klasik kulüp kariyeri
- [ ] İşsiz başlangıç kariyeri
- [ ] Gerçekçi ve sıkı kurallar
- [ ] Hızlı ve otomasyonlu kariyer
- [ ] Serbest özelleştirilebilir kariyer
- [ ] Altyapı yetiştirme meydan okuması
- [ ] Mali ve sportif krizden kulübü kurtarma
- [ ] Milli takım kariyeri
- [ ] Ortak çevrimiçi kariyer
- [ ] Özel dünya ve kurallar
- [ ] Doğrulanmış/lisanslı verilerle tarihsel kariyer

**Kabul kriteri:** Her mod farklı kurallarını açıklar; kayıt açılışı ve uzun simülasyon doğrulanır.

## Tasarım ve deneyim

### 33. Görsel kimlik (`visual`)

Durum: partial; ekran: home.

- [ ] Logo/marka
- [ ] palet/tipografi
- [ ] koyu/açık/alternatif ve kulüp renkleri
- [ ] lisanslı arma/bayrak/portre veya avatar
- [ ] forma/kupa/stadyum
- [ ] ikon/grafik
- [ ] geçiş/başarı animasyonu
- [ ] sezon sunumu
- [ ] tablolar/profiller
- [ ] özelleştirilebilir panel

**Kabul kriteri:** 320–1440 px görünüm, tutarlı tasarım, lisans kayıtları; gerçek cihaz incelemesi.

### 34. Kullanılabilirlik ve erişilebilirlik (`ux`)

Durum: partial; ekran: operations.

- [ ] Navigasyon/masaüstü/mobil/tablet
- [ ] kısayol/evrensel arama/son bakılan/favori
- [ ] geri-ileri
- [ ] dış tıklama/ESC/kapat
- [ ] tek silme onayı
- [ ] bildirim/hata/başarı
- [ ] filtre/sütun
- [ ] yazı boyutu/renk körlüğü/klavye/dokunmatik
- [ ] TR/EN
- [ ] para/sayı
- [ ] yardım/öğretici

**Kabul kriteri:** Fare, dokunmatik ve klavye akışları; kontrast, ekran taşması, odak ve işlem hataları test edilir.

### 35. Ana kontrol paneli (`dashboard`)

Durum: partial; ekran: home.

- [ ] Sonraki maç/sıra/bütçe/maaş/kondisyon/moral
- [ ] sonuç/sakat/ceza
- [ ] sözleşme
- [ ] transfer teklifi
- [ ] gözlem raporu
- [ ] yönetim hedefi
- [ ] haber
- [ ] haftalık rapor
- [ ] hızlı işlemler

**Kabul kriteri:** Ana göstergeler gerçek oyun durumuna bağlı, salt okunur gezinme kaydı değiştirmez.

### 36. Ses ve atmosfer (`audio`)

Durum: planned; ekran: yok.

- [ ] Özgün/lisanslı menü müziği
- [ ] etkileşim
- [ ] stadyum
- [ ] düdük/gol/sonuç/kupa
- [ ] ayrı müzik/efekt sesleri
- [ ] sessiz mod

**Kabul kriteri:** Otomatik ses yok; kullanıcı izni ve lisans; ayarlar cihazda korunur.

## Teknik temel

### 37. Kariyer kayıtları (`saves`)

Durum: partial; ekran: settings.

- [ ] Google/hesap
- [ ] yuvalar/adlandırma/kopya
- [ ] otomatik/manuel/sıklık
- [ ] bulut/cihaz eşitleme
- [ ] son kayıt
- [ ] offline yerel
- [ ] çatışma
- [ ] geri yükleme
- [ ] içe/dışa
- [ ] tek onay silme/tombstone
- [ ] bozuk kayıt/bütünlük
- [ ] eski sürüm
- [ ] güncelleme koruması
- [ ] sıkıştırma
- [ ] yedek politikası

**Kabul kriteri:** İki cihaz ve gerçekçi depolama sınırı; silme onayı ve stale yazma koruması; kurtarma testi.

### 38. Performans (`performance`)

Durum: partial; ekran: settings.

- [ ] Açılış/oluşturma
- [ ] büyük veri ve gerektiğinde yükleme
- [ ] indeks/arama
- [ ] simülasyon
- [ ] worker
- [ ] donma önleme
- [ ] çok hafta/tarihe kadar
- [ ] duraklama
- [ ] ilerleme
- [ ] bellek/çizim
- [ ] düşük donanım/pil
- [ ] istek/bulut maliyeti
- [ ] 10/20/50 sezon
- [ ] gerçek cihaz ölçümü

**Kabul kriteri:** Ölçülebilir süre/bellek bütçesi; 50 sezon stres testi; düşük cihaz deneyi.

### 39. Platform desteği (`platform`)

Durum: partial; ekran: settings.

- [ ] Chrome/Brave/Firefox/Edge/Safari
- [ ] Android/iOS/Windows/macOS
- [ ] PWA
- [ ] ana ekran
- [ ] tam ekran
- [ ] çevrimdışı solo
- [ ] cihaz geçişi
- [ ] isteğe bağlı native

**Kabul kriteri:** Tarayıcı ve cihaz matrisi; offline sınırı; erişilebilir dokunmatik arayüz.

### 40. Güvenlik ve yayın (`security-release`)

Durum: partial; ekran: settings.

- [ ] Hesap izolasyonu
- [ ] Firebase kuralı
- [ ] yetkisiz erişim
- [ ] sunucu komut doğrulama
- [ ] transfer/finans geçerliliği
- [ ] XSS
- [ ] anahtarlar
- [ ] statik/birim/entegrasyon/tarayıcı/mobil/emülatör/uzun sezon/regresyon
- [ ] test-canlı ayrımı
- [ ] sürüm/not
- [ ] canlı doğrulama/rollback
- [ ] proje belgesi
- [ ] hata bildirme
- [ ] kota/maliyet
- [ ] lisans

**Kabul kriteri:** Tam aday commit testleri, Hosting doğrulaması ve kurtarma planı; gerçek backend sınırları açıklanır.

### 41. Tamamlanma kriterleri (`acceptance`)

Durum: gate; ekran: operations.

- [ ] 50 sezon
- [ ] kayıt güvenliği
- [ ] sürdürülebilir ekonomi/nüfus
- [ ] maç dağılımı
- [ ] ihtiyaç odaklı AI
- [ ] otomatik kadro
- [ ] kullanım kolaylığı
- [ ] görsel tutarlılık
- [ ] mobil
- [ ] ortak güvenlik
- [ ] performans
- [ ] kayıt uyumluluğu
- [ ] doğrulanmış yayın

**Kabul kriteri:** Her kapsam maddesi ayrı kanıtla değerlendirilir; plan veya kod tek başına tamamlandı sayılmaz.

## Uygulama sırası

1. Güvenli kayıt, sürüm, performans ve veri.
2. Kadro, taktik ve maç motoru.
3. Transfer, sözleşme ve ekonomi.
4. Yaşayan kulüp, altyapı, medya.
5. Otomasyon, arayüz, cihaz ve erişilebilirlik.
6. Asistan, kişisel hayat ve ortak kariyer.
7. Uzun dönem denge, gerçek cihaz ve yayın kabulü.

Evidence states for each requirement: planned → coded → integrated → tested → verified live. Do not equate an existing entrypoint or checkboxes with acceptance.

## v1.6.0 aday uygulama
Kadro şablonu ve dışlama, futbolcu karşılaştırma ve per-90, kurgusal temsilci önerisi, lisans eğitimi, sonraki peşin satış payı, sezon özeti, kontrollü ilerleme. Kod ve test kapsamı; canlı doğrulama beklenir.

## v1.7.0 aday
Yakın mevki öğrenimi ve motor bağlantısı; genç ve altyapı mezun takibi, zaman serisi; satış listesi ve süresi olan teklifler, bütçeli otomatik gözlem; mevcut fikstür ve mali yükümlülüklere göre sportif analiz ve sözleşme önceliği. Kısmi altyapı, test ve canlı kabul tamamlanmadı.

## v1.8.0 aday
Maç şut olayları/xG/xA/maç puanı; skor tepkisi; bireysel seri penaltı ve rapor; lig dakikası temelli değerleme; haftalar arası iptal; 50 geçişlik dayanıklılık test altyapısı (2 tam sezon + 48 hızlandırılmış). Kısmi kapsam, test ve canlı doğrulama beklenir.

## v1.9.0 candidate implementation
U23 seven-a-side development competition, separate reserve squad and archive; loan purchase option and early return; appearance/assist/clean-sheet bonuses and accounting correction. Acceptance pending; not full reserve league or complete multiplayer parity.

## v2.0.0 candidate visual/UX implementation
Global responsive theme tokens; local three themes, density and text sizing; quick navigation and world search handoff; mobile dock; actual club agenda, player and live match identity; real history charts. Browser acceptance pending, not full WCAG or real-device verification.

## v2.1.0 candidate
Live match decision-support table, event filters, actual match comparison bars, next-event advance, synthetic optional audio, scroll/selection retention, responsive presentation. Test and live acceptance pending; no new physical tracking or worker simulation.

## v2.2.0 candidate
Transfer workspace: per-render calculation reuse; saved search profiles, preset filters, value/wage/growth sorting, real responsive player cards and budget summary. Acceptance pending; no worker or measured performance claim.

## v2.3.0 candidate
Seeded continental groups and crossover knockout, competition studio, validated alternate offer structures, restored responsive market/match CSS. Not official real competition rules. Acceptance pending.
