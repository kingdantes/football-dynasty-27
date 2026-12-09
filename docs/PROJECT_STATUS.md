# Football Dynasty 27 — proje hafızası
Güncelleme: 9 Aralık 2026 (Türkiye). Canlı temel: v1.3.8 Stadium Edition.
- main temel commit: b806a02c84798e0ce3f808d647b7c17bed17c769; Firebase Hosting run 48162963585 başarılı (yayın doğrulama adımı dahil iş akışı).
- Bu dal: candidate-v139-match-intelligence. Aday geliştirmeler: maç içi otomatik değişiklikte kalite, kondisyon, form, kart ve maç katkısı; sakatlık acili; cezalı oyuncuya seçim dışı moral cezası verilmemesi; sonlu kadro optimizasyon matrisi; kayıt kodlayıcı biçim kontrolü; bağımsız regresyon ve aday CI.
- Aday testler tamamlanmadan main'e birleştirmeyin; sürüm etiketi ancak yayın doğrulandığında değişmeli.
## Kullanıcının öncelikleri
Türkçe, mobil/tablet öncelikli modern arayüz; en iyi 11, rotasyon, genç kadro, isteğe bağlı yedek kaleci; değerli oyuncuları yok saymayan akıllı seçim; ayrıntılı fakat düşük mikro yönetim; uzun kariyer; gerçek kaynaklı veri ile simülasyonu açıkça ayırma; ücretsiz altyapıyı koruma.
## Mimari ve durum
public/index.html temel UI, solo durum ve Firebase entegrasyonu; tactics.js / football-depth.js kadro ve roller; match-engine.js canlı maç; contracts.js / online-transfers.js transfer; world-engine.js / world-depth.js dünya; competitions.js ve national.js turnuvalar; club-life.js / staff-social.js yönetim; save-codec.js kayıt; career-hub.js / online-cloud.js / online-ui.js / shared-league.js ortak kariyer. Veri scripts/build_world.py ile sabitlenmiş kaynaktan CI'da üretilir.
## Kalıcı yayın kapıları
1. Aday dalda dünya/çok sezon, kayıt codec, maç, tarayıcı ve ortak kariyer regresyonları; Firebase emülatör kuralları.
2. Mevcut kariyer alanlarını koru; yeni alanlara geriye uyumlu varsayılanlar; otomatik veri silme yok.
3. Main'e yalnızca yeşil testle birleştir; canlı Hosting doğrulamasını kontrol et. Veri tabanı güvenlik kurallarını ayrı test et; sırları depoya ekleme, ücretli plana geçme.
## Öncelikli denetim / geliştirme kuyruğu (henüz tamamlanmadı)
P0: gerçek cihaz performansı, çevrimdışı ve çok cihaz kayıt çakışması, kurtarma ve geri dönüş; ortak kariyer güvenlik/otorite sınırları.
P1: kadro seçiminin değerli futbolcu, yoğun takvim ve genç gelişimi senaryoları; maç dengesi ve oyuncu değişikliği performansı; turnuvaya özel disiplin; AI transfer ve finans dengesi; çok sezonlu ekonomi ve altyapı.
P2: erişilebilirlik, dokunmatik kullanım, filtreler, arama, kulüp/oyuncu karşılaştırması; hızlı ilerleme ve otomatik görev devri; kaynak kapsamı ve tarihler; fikstür/kupa doğruluğu.
Her iş için yeniden üretim, kabul ölçütü, test sonucu, commit ve yayın bağlantısı kaydet. Belirsiz veya tamamlanmamış işleri yapılmış gibi yazma.

## 9 Aralık — ikinci aday commit: Recruitment Intelligence
- İlk adayın Online league candidate testi başarılı; World and tactics testi değişiklik öncesinde henüz sonuçlanmamıştı.
- Solo worldVersion 5 ve ortak kariyer AI transferleri ortak ihtiyaç/kalite/maliyet algoritmasına geçti. Kaleci ve stoper gibi çoklu mevki ihtiyaçları, potansiyel/yaş, bütçe, saklı ön sözleşme ve kiralık oyuncu koruması, satıcı kadro derinliği, insan menajer kulübü koruması ve aynı hafta yeniden satış engeli eklendi. Legacy solo eski algoritmayı korur.
- Her kulüp için haftada azami bir AI transferi; üst sınır 28 (ön sözleşme rezervleri dahil), pahalı değerlendirmeler azami 48 aday. Oyun ekonomisinin uzun vadeli dengesi ayrıca test edilmeli.
- Yeni aday commit için tüm CI testleri yeniden geçmeden yayın yapılmamalı.

## 9 Aralık — üçüncü aday commit: Player Development
- Recruitment adayının bağımsız testleri ve Firebase emülatör güvenliği geçti; ortak kariyer eski belirli kaleci transferi testi başarısız (run 48167149829). Yeni ihtiyaç algoritmasında kontrollü hedefi izole eden fixture; satıcı uygunluğu pahalı ilk 48 aday sınırından önce değerlendirilir.
- Piyasa değerine sınırlı maç süresi etkisi; ilk 12 lig maçında geçmiş sezon/varsayılan kullanım oranıyla kademeli geçiş, sezon başında ani değer sıçramasını önleme. Eski kayıtlarda eksik dakika bilgisi maç/ilk 11 sayısından tahmin edilir. Serbest oyuncuların değer etkisi ayrı. Oyuncu profilinde tahmini kullanım oranı açıklaması.
- Sezon gelişimi dakika payı, profesyonellik, tesis ve potansiyel tavanına bağlı. Potansiyeli yeteneğinden düşük oyuncunun genç yaşta otomatik düşmesi ve düşük yetenekli yaşlı oyuncunun düşüşte güçlenmesi önlendi.
- Solo/ortak sezon motoru aynı temel fonksiyonları kullanır. Çok sezonlu ekonomik denge ve yeni testler henüz doğrulanmalı.

## 9 Aralık — dördüncü aday commit: Financial Intelligence
- Player Development adayının ortak kariyer motoru/tarayıcı ve emülatör işleri başarılı; solo dünya testi bu aşamaya başlarken sürüyordu (48167719958).
- Solo ve ortak kariyerde yıllık temel gelirin %47 yayın, %27 sponsorluk, %20 maç günü, %6 ticari bileşenlere ayrılması; itibar, taraftar desteği, sportif formun sınırlı etkisi. Gerçek bilet adedi/kontrat pazarlığı yok; haftalık tahakkuk, simülasyon.
- 12 aylık mali görünüm, teknik ekip, kiralık maaş yükü, kalan bonservis taksitleri, faiz ve güvenlik rezervi; solo ve ortak arayüz. Nakit/bütçe kapanışı, mali ceza sonrası borçlanma ve 13 hafta yaptırım süresi düzeltmesi.
- Pozitif tahmini bakiye ve nakit fazlası varsa rezerv/transfer bütçesi korunarak sınırlı otomatik anapara geri ödemesi; manuel borç ödeme de rezervi korur. Kasa ve borç eşit azalır.
- Yeni bağımsız ekonomi testleri; tüm aday testleri yeniden çalıştırılmalı. Uzun vadeli finans dengesi henüz ölçülmemiştir.

## Ayrı geliştirme dalı — v1.4.0 Staff Automation
- v1.3.9 kesin aday commit 6ea7dc4ebcace97a50bec38c7535429987748f71: ortak kariyer ve emülatör testleri geçti (48168244605); solo dünya testi sürerken bu dal ayrıldı. O testin iptal edilmemesi için v1.3.9 dalına yeni commit atılmadı.
- Tek oyunculu teknik ekip/antrenman merkezinde isteğe bağlı görev devri: manuel, dengeli, genç gelişimi. Kayıtlı manuel program ve bireysel odaklar korunur; yorgunluk ve sakatlık halinde rejenerasyon önceliklidir. Son karar raporu, hazır kondisyon, sakat oyuncu ve son sözleşme yılı kontrol listesi. Otomatik transfer/sözleşme/ilk 11 değişikliği yok.
- Ortak kariyer komut protokolü değiştirilmedi; bu özellik solo ile sınırlı. Varsayılan kapalı ve eski kayıt biçimi korunuyor. Yeni bağımsız testler ve aday CI; yayınlanmadı.

## v1.3.9 release gate and v1.4.1 squad dynamics
- Exact v1.3.9 candidate 6ea7dc4ebcace97a50bec38c7535429987748f71 passed World #34 and Online #25. PR #22 merged to main at 32aa2c7255201e19647198702bdb976f49fea62f; Firebase deployment 48169493040 was running at inspection. The UI version label was not changed in the verified candidate; it still says v1.3.8 until a tested label change.
- v1.4.1 branch follows v1.4.0, not yet deployed. Explicit contract role playing-time targets use last six eligible club matches, require at least four for complaints, exclude unavailable injured/suspended players, and consider simulated loyalty, professionalism and ambition. Remove old season-start/appearance ratio penalty. Clear tracking on transfer; role/club changes reset interpretation. New profile and staff mood panels. No automatic transfer or personality rewriting. Shared mode does not yet negotiate explicit roles.
- Nine focused regression assertions; candidate tests required before publication.

## v1.4.2 aday — Mentorluk ve takım liderliği
- v1.3.9 main yayını 48169493040 inceleme anında sürüyor; v1.4.0 ve v1.4.1 ayrı dallarda. Bu dal v1.4.1 üzerine eklenmiştir, canlıya alınmadı.
- Solo teknik ekip/antrenman merkezinde manuel mentor eşleştirme, 6 grup/2 öğrenci mentor sınırı, 27+ yaş ve 15+ profesyonellik, genç oyuncu 23 yaş ve altı; mentorun profesyonelliği daha yüksek olmalı. Ortak dil ve fiziksel hazır olma şartı; 24 puanlık gelişim, haftada 1–2 puan. Haftalık tekrar işleme önlenir, kulüp/yaş/değer geçerliliği kontrol edilir. Yetenek/potansiyel doğrudan değiştirilmez. Kişilik etiketi profesyonellik değişince güncellenir.
- Takım liderliği puanı yalnızca simülasyon önerisidir, kaptanlık veya maç gücü değişikliği değildir. Ortak kariyer protokolü değişmedi.
- 14 bağımsız test eklendi; sonuçlar doğrulanmadan yayın yapılmamalı. Gerçek oyuncuların kişilikleri hakkında kaynak iddiası yok.

## v1.4.3 aday — Ticari yönetim ve stadyum
- Önceki adaylardan ayrılan geliştirme dalı; canlıya alınmadı. İsteğe bağlı solo ticari yönetim: kaynakla doğrulanmamış kapasite tahmini mevcut yıllık maç günü gelirine kalibre edilir. Bilet fiyatı ve kombine ayrılan koltuk oranı değişir; talep taraftar desteği, form ve fiyata bağlı. Kombine indirimi %20; koltuklar çift satılmaz. Haftalık tahakkuk modeli, gerçek ev maçı tahsilatı değil. Gelir kalemleri mevcut modelin yerine geçer.
- 1/2/3 yıllık sabit simüle sponsor teklifleri; haftalık kalan süre ve bitişte varsayılan sponsora dönüş. Aktif sözleşme varken yeni imza yok. Stadyum kapasitesi 26 haftalık peşin yatırım ile artırılır; nakit rezervi, transfer bütçesi, yasak ve proje kontrolleri. Azami 100.000 koltuk. Kullanıcı etkinleştirmedikçe eski kayıtların gelir modeli korunur.
- 10 bağımsız regresyon; solo ve ortak kariyer CI gerekli. Ortak kariyerde yeni yönetim kontrolleri yok. Ticari yönetim gerçek stadyum ölçüsü, resmi sponsor ya da gerçekleşmiş bilet satışı iddiası değildir.

## v1.4.4 aday — Menajer kariyeri
- v1.3.9 Firebase 48169493040 başarılı; v1.4.0–v1.4.2 tüm aday testleri başarılı, birleştirilmiş v1.4.2 PR25 main commit 26e3304c6f0e5a389d2467f1cf18220d5154d759, yayın doğrulaması ayrıca kontrol edilmeli. v1.4.3 solo dünya testi inceleme anında sürüyordu.
- Haftalık en fazla 12 simüle iş teklifi; itibar, dil, lisans ve deterministik haftalık sıralama. 1–3 yıl süre, temel/%10/%20 maaş teklifi; anlaşma şartları reddedilebilir. Sabit sözleşme maaşı sezon geçişinde korunur, süre bitince varsayılan maaşa döner; işten çıkarılma ve istifa sözleşmeyi temizler. Eski kayıtlarda sözleşme alanı zorunlu değil.
- Kişisel varlık satın alımında tip/fiyat doğrulaması. Arayüzde üç dosyada v1.4.4 etiketi güncellendi. 11 yeni bağımsız test; aday sürüm, yayınlanmadı.
- Gerçek iş ilanı, kulüp boş pozisyonu, tazminat veya zorunlu sözleşme bitiminde işsizlik simülasyonu yok.

## v1.4.5 aday — Gözlemci ağı
- v1.4.2 main yayını 48171813280 son kontrolde devam ediyordu. v1.4.3 aday testleri başarılı; v1.4.4 ilk iş akışları iptal edildi, bu başarısızlık veya başarı kanıtı değildir.
- Gözlem raporları hazırlık tarihi, gözlemci seviyesinin görev başındaki değeri, tamamlanma anındaki yetenek/potansiyel aralığı, değer, maaş, kulüp ve sakatlık bilgisini saklar. Rapor canlı değerlerle sessizce güncellenmez. Sekiz hafta sonra yenilenebilir; eski kayıtlar için ilk uygun haftada tarihli yeni değerlendirme oluşturulur.
- Kulüp başına beş bekleyen görev, küresel arşiv azami 120, mali rezerv kontrolü ve geçmiş rapor karşılaştırması. Genç aday keşfi mevki, yaş ve piyasa değeri filtresiyle en fazla 12 aday. Gerçek gizli yetenek verisi değil; veritabanı açık kalır.
- 10 regresyon, solo haftalık entegrasyon; ortak protokol değişmedi. Yeni dalda sürüm etiketi düzeltmesi ve CI doğrulaması gerekli; yayınlanmadı.

## Acil düzeltme — kullanıcı onaylı kariyer silme
- Kullanıcı başka cihazda değişti hatası bildirdi. Önceki işlem rev/id eşitliği şartıyla iptal ediliyordu. Açık onay sonrası seçili yuva için son bulut sürümü silinir, artan rev tombstone saklanır; eski istemcinin otomatik yazması engellenir. Bekleyen yerel kayıt silme onayına dahil, sunucu onayından sonra temizlenir. Diğer yuvalar ve ortak kariyerler değişmez. Bağlantı/izin sorununda başarı iddiası yok.
- Birim testleri ve Chromium senaryosu güncellendi: iptal, yanlış onay, eşzamanlı kayıt, yerel temizleme, eski offline kayıt, yeniden kullanım ve diğer yuva koruması. Ana dalda yalnızca bu düzeltme, mevcut Hosting yayın kapıları çalışmadan canlıya çıkmaz.

## v1.4.6 aday — Birleştirilmiş sürüm ve dinamik satış
- v1.4.5 exact aday 3d41f6d5f1f366bccc0ea20ecac87e8f832d4eee solo/online testleri başarılı (48173258975, 48173258834). Main 5d93e01e1279aa91a41a95b6a210bd4491cdfb13 kayıt silme düzeltmesi ve IndexedDB tarayıcı testini içerir; bu dal iki kaynağı birleştirir. Main hosting henüz doğrulanmamış.
- Solo satış teklifleri sabit %90 yerine mevki ihtiyacı, yetenek farkı, alıcı itibarı, ilgi, mali kapasite ve nakit rezervine bağlı; en fazla 6 teklif; piyasa değerinin %65–%130 aralığında. Son kaleci, 15 kişilik kadro, kiralık/ön sözleşme, alıcı kadro limiti ve yaptırım kontrolleri. Kabul öncesi rakamı yeniden denetler. Satış otomatik değildir; ortak kariyer protokolü değiştirilmedi.
- 8 yeni bağımsız test, önceki silme testleri dahil. Gerçek temsilci, zamana yayılmış teklif yarışı ve satış karşı teklifi yok. Tüm testler tamamlanmadan yayınlanmaz.

## v1.4.3.1 — Acil kullanıcı deneyimi düzeltmesi
- İlk silme düzeltmesinin Hosting çalışması 48175590271 motor testlerini geçti, ancak Chromium fixture büyük kaydı localStorage içine yazdığı için QuotaExceededError ile durdu; canlıya çıkmadı. Önceki commit bu fixture'ı IndexedDB'ye taşımıştı. Bu sürüm son kodu korur.
- Kullanıcı isteği: seçilen kariyer yuvası için yalnızca tek confirm, SIL metni yok. İptal hiçbir kaydı değiştirmez; kabul son bulut kaydını ve yerel bekleyen veriyi siler, tombstone koruması sürer. Gerçek sunucu onayı olmadan başarı gösterilmez.
- Modal dışına tıklama ve Escape, pencereyi kapatır; içerideki tıklamalar kapatmaz. Devam eden canlı maçta mevcut closeModal koruması sürer. Tarayıcı testleri bu durumları ve tek onayı doğrular.
- Main sürüm etiketi giriş, kariyer merkezi, yeni oyun ve oyun içi başlık/altbilgide v1.4.3.1; v1.4.4–1.4.6 aday mekanikleri henüz dahil değil. Yayın kapıları korunur.

- v1.4.6 adayının 2b754ddfbcecaf50b70394ed495f031e8839420d iki aday iş akışı başarılı. Bu birleştirme yeni tek onay/modal davranışını ve browser testlerini taşır; son head yeniden test edilecek.

## v1.4.7 aday — Satış pazarlıkları
- v1.4.3.1 Hosting 48177584203 ve v1.4.6 world/online 48177718801/48177718709 inceleme sırasında devam ediyordu; yeni çalışma ayrı dalda, yayın sürecine müdahale etmez.
- Solo satış ekranında karşı teklif: mevcut alıcı ihtiyacı/ilgiye göre sınırlı pazarlık payı, en fazla %12; toplam bedel piyasa değerinin %130'u, bütçe ve nakit rezervi sınırını aşmaz. Reddedilen karşı teklif hiçbir mali veya kadro değişikliği yapmaz. Kabulden sonra ayrı satış onayı, ilk teklif/maaş ve mali koşullar yeniden doğrulanır. Gerçek temsilci veya haftalar süren rekabet değildir.
- 6 bağımsız test ve tarayıcı senaryosu eklendi; aday sürüm. Ana dal ve kullanıcının mevcut kaydı değişmedi.

## v1.4.8 aday — Transfer merkezi kullanım kolaylığı
- Ayrı dal, v1.4.7 ve ana yayınlara müdahale etmez. Tüm temel ve gelişmiş filtreler bir formda; Ara/Enter ile birlikte uygulanır, blur yeniden çizim yapmaz, sayfa sıfırlanır. Türkçe ve Latin aksanları, kelime sırası toleranslı isim arama; sabit sıralama ve 25/50/100 satır seçimi. İlk/son sayfa düğmeleri devre dışı, boş sonuç mesajı, aralık göstergesi. Kariyer açma/temizlemede filtreleri sıfırlar. Pahalı uygunluk kontrolleri ucuz filtrelerden sonra yapılır.
- 9 bağımsız test ve tarayıcı senaryosu eklendi. Solo arayüz; ortak kariyer ve oyun kayıt biçimi değişmedi. Performans kazancı ölçülmedi, yayınlanmadı.

## v1.5.0 Complete Foundation — birleşik iskelet
- v1.4.8 exact aday 9bffd39c8ae44bb029106a33e5747eb877b85ce3 iki iş akışında başarılı; main f50b27b9d6823feef885c0e8b21f194b84fbca77, Hosting 48181298246 doğrulama aşamasında. v1.4.3.1 canlı yayını 48177584203 başarılı. Yeni aday ayrı dalda.
- Master Development Plan 41 sistem; 498 gruplanmış kapsam maddesi; her sistem kalıcı ID, hedefler, kabul kriteri ve gerçek ekran bağlantısı. Katalog tamamlanmış özellik iddiası değildir.
- Menajer gündemi: gerçek kadro ve mali uyarılar, mevki derinliği, mevcut kadro/antrenman/değişiklik/kaleci tercihlerinin doğrudan yönetimi, dünya araması, 104 haftalık özet arşivi. Yeni isteğe bağlı kayıt uzantısı v1, solo; ortak protokol ve eski kayıt formatı değişmedi. Katalog salt okunur.
- Foundation bağımsız testleri ve 6 ekran boyutu browser kapsamı, tüm üç CI iş akışına bağlandı. 50 sezon ve gerçek cihazlar henüz doğrulanmadı. v1.5.0 aday, canlı değil.

- İlk Foundation CI 48182109375 kapsam bütünlüğü kontrolünde oyun modlarının tek satırda gruplanmasını yakaladı. 11 ayrı maddeye ayrıldı; aynı kapsamın daha ince takibi. Yeni aday yeniden test edilmeli.

## v1.6.0 — Career Systems, tek aday
- 1.4.8 birleşik main yayını 48181298246 başarılı. Aynı PR32: dört kadro şablonu, kulüp bazlı kadro dışı, üç oyuncu karşılaştırması, per-90, kurgusal temsilci teklif formu, kişisel ücretli lisans eğitimi, %5 peşin indirim karşılığında sonraki peşin satıştan %10 pay, 50 sezon özeti, 2/4/8 haftalık kontrollü ilerletme. Opsiyonel fdMega v1, solo. 14 bağımsız assertion ve motor/browser test genişletmesi. Taksitli satış payı yalnızca peşin; gerçek temsilci ilişkisi, worker, 50 sezon tam stres testi ve tüm 498 madde tamamlanmadı.

## v1.7.0 Sporting Director — toplu aday
- v1.6.0 exact online aday başarılı; dünya testi devam ederken yeni ayrı aday oluşturuldu, önceki test iptal edilmedi. Yeni paket 1.5/1.6 mekaniklerini içerir.
- Yakın mevki eğitimi, kondisyon maliyeti, öğrenilmiş mevkinin seçim/rol/maç gücüne etkisi; gerçek dört haftalık oyuncu gelişim arşivi (120 oyuncu-kulüp kaydı, 28 ölçüm); sezonluk altyapı mezunu kökeni ve genç takip ekranı; satış listesi (12), haftalık 3 oyuncu / 2 alıcı, iki haftalık gerçek teklif ve son doğrulama; otomatik gözlem görevi (haftada bir, 5 aktif, mali sınır), manuel ile aynı ödeme fonksiyonu; rakip lig maçı analizi ve sözleşme öncelikleri; mali görünümde kiralık ve taksit yükleri. Solo, opsiyonel fdSport v1, gerçek rezerv ligi veya tam 50 sezon testi değil. 13 birim kontrolü, motor ve tarayıcı regresyonları. Henüz canlı değil.

## v1.8.0 Matchday & Durability — toplu aday
- Mevcut v1.6.0 main yayını ve v1.7.0 testleri devam ederken ayrı aday. Solo motor: her şutun xG ve hazırlayan oyuncusu, xA, şut türü ve xG tabanlı tahmini konum; maç puanı (gol/asist/pas/şut/savunma/kaleci/disiplin) ve sezon ortalaması; skor/kondisyona göre rakip taktik tepkisi. Kupa beraberliğinde tek tek seri penaltılar, erken bitiş/ani ölüm, rapor, normal skor ve gol istatistiği ayrı. 30 çift atış güvenlik sınırı ve idari sonuç açıkça işaretlenir. Ortak kariyer motor davranışına bu solo ayarlar uygulanmaz.
- Lig dakikası ve maç fırsatı ayrı sayaç, transfer ve sezon sınırında reset; geçmiş kayıtlar için eski tahmin. Hızlı ilerlemede haftalar arası iptal ve progress, ayrı worker yok. Her hafta mevcut commit ile kayıt. Geniş dayanıklılık iş akışı 2 tam sezon + 48 hızlandırılmış geçiş; 50 tam sezon değildir. 10 odaklı assertion, motor ve browser regresyonu. Son testler doğrulanmadı.

- v1.8.0 aday ek kontrol: bağımsız Foundation VM stub'ları, sıfır şutlu maç raporu, 160 şut sınırı bildirimi ve tüm kadro hareketlerinde (kiralık dönüşü dahil) lig örneklemi reseti.

## v1.9.0 Academy & Contracts — consolidated candidate
- Optional U23 seven-a-side 4–8 club same-country double round robin, actual player IDs, separate match minutes/standings/results/archive, senior exclusion with emergency fallback, no double senior/youth appearance in same week. Managed youth fatigue/development and match expense. Modelled NPC youth results do not alter NPC fitness/ability; not official full 11-a-side reserve league.
- Loan purchase options and early return terms, fixed quote and current finance check at exercise, no refund, sell-on payout. Appearance/assist/clean-sheet bonus terms and accounting correction: bonuses deducted from club funds, not added. Old loans unchanged. No shared protocol change. 14 focused assertions plus UI and engine regression checks. Pending exact-head tests and hosting.

## v2.0.0 Elite Interface — candidate
- Three device-local themes (Stadium, Midnight, Contrast), compact/comfortable density, normal/large type; shared design tokens and updated cards, tables, shell, hubs, login, tactics and modal. Contrast is a visual option, not audited WCAG certification. Appearance does not alter career or cloud.
- Desktop command palette (Ctrl/Cmd+K), accent-tolerant section filtering, world search handoff, five mobile shortcuts, actual dashboard agenda and last-result strip, generated initials player identity (not real photos), live scoreboard, archived fitness/morale/cash/wealth trend charts based only on recorded history. No external design assets or paid services.
- Candidate includes six viewport Chromium checks, device appearance change, search navigation and unchanged-career checks; hosting verifies actual CSS bytes too. Real-device screenshot review and worker simulation remain outstanding. Not live until verified.

- First v2.0 candidate world 48189539086 failed before simulation because chart helpers were missing from the committed foundation file. Restored actual helper definitions; re-run exact new head. Prior v1.9 world/online tests passed, main hosting 48189635740 pending.

- v2.0 online 48189799694 passed simulation, save deletion and two-browser shared play, but mobile UI test found two buttons named Gündem. Scoped the test to the actual content tab; dashboard ready count now uses fdReady rather than injury-only count. Exact new candidate must pass again.

## v2.1.0 Match Studio — consolidated candidate
- Responsive live match studio: score board, labelled tactical pitch markers and ball pulse, actual comparison bars, filterable event timeline, 11-player current rating/fitness/role fit/card/injury view, shortcut to substitution selector, preserve scroll and valid selections on live re-render. Highlights stop at goal/red/injury/penalty/half-time, at most 15 minutes, or full time. Existing simulation, no new physical movement claim.
- Optional synthetic short audio signals with device-local volume and mute (default off), no external audio or autoplay requirement; silence in hidden tabs. Four focused assertions and browser integration checks. No worker or audio on real devices verified. Candidate only. v2.0 mobile regression selector fixed on parent 4c971c99; publication pending exact tests.

- Elite parent navigation test 48190371047 identified a real mutation: market read created empty fdDeals. v2.1 consolidated fix uses non-mutating reads for market filters, Bosman eligibility, wage reservation. Audio restored on explicit match start when previously enabled. Preserve strict unchanged-career assertion; v2.1 includes the v2.0 changes and is the combined release candidate.

## v2.4.0 Playability rebuild (based on last verified live v2.1)
User rejected visual appearance and selection quality. Stop stacking unaccepted v2.2/2.3 features. Corrected known source positions (Osimhen ST, Sallai RW/RB/RM; initial ratings explicitly modeled), exact specific position parser, stronger natural-position preference, one-touch best/rotation/youth buttons and shirt cards. Existing solo save migration preserves ability, contracts and progression. Gallery uses verified Galatasaray Commons public-domain crest and CC BY-SA Rams Park photo (Antoloji, credit visible); other clubs use licensed existing assets or clearly marked generated visual fallback. Audio implementation removed, persistent SVG pitch, transition-based movement and incremental auto match UI updates; no physical tracking or measured FPS claim. Need exact-head tests and live verification. Remaining v2.2/2.3 candidate not included. Sources: https://www.galatasaray.org/p/45-victor-osimhen/3314 ; https://www.galatasaray.org/pl/futbol-takim-kadrosu/9 ; https://commons.wikimedia.org/wiki/File:Galatasaray_Sports_Club_Logo.svg ; https://commons.wikimedia.org/wiki/File:Rams_Park_i%C3%A7_g%C3%B6r%C3%BCn%C3%BCm_2025.jpg .

- Additional playability scope: actual player card grid is default in transfer market (table remains optional), mobile market overflow acceptance, match broadcast pitch and analysis columns, actual pinned catalog Galatasaray best XI acceptance specifically requires Osimhen in ST. Existing media fallbacks remain; no image load or device FPS claims until checked.

- v2.4 world run 48195632792: all independent tests passed, real Galatasaray XI assertion failed; online passed. Identity matching now prioritizes verified Wikidata Q25253293 and Q18217954, accepts exact full-name variants only when no conflicting QID; short name needs matching birth date. Sallai's current primary RB, alternative RW/RM; Osimhen initial ability 92 is an explicit game-balancing estimate, existing careers keep progression. Test remains strict and emits actual roster IDs, position, selected striker and ability when it fails. Sources https://www.wikidata.org/wiki/Q25253293 and https://www.wikidata.org/wiki/Q18217954 ; https://en.wikipedia.org/wiki/Roland_Sallai . Not live until exact tests pass.

## v2.4 follow-up candidate — selective lineup overrides and live substitutions
Exact v2.4 world 48196477432 and online 48196477438 passed; merged main 5a5a9980. New manual edits pin only touched positions (valid swap pins two), existing full manually saved XIs remain intact, templates preserve partial overrides, explicit reset. Refresh preserves overrides; strategy/formation changes require confirmation. Live substitution desk ranks only legal replacements by quality gain, shows up-to-date condition/cards, pauses automatic play on decision focus, preserves eligible selections; unchanged final match validator. Five focused assertions and browser checks. No audio, no new gameplay systems, no version label change until acceptance. Candidate only.

- Follow-up refinement: individual pinned slots can be released directly on pitch cards; last release removes manual override state. Explicit manual time steps and tactical instructions stop auto-play first to prevent simultaneous progress; live substitution retains legality checks. Browser acceptance includes release and automatic state. Still requires exact-head gates.

- Roster desk: actual player cards with selectable starting/bench/reserve/unavailable filters, name/position search, table alternative, summary of XI ability, available slots and manual pins. Roster page uses a computed lineup preview instead of writing S.lineup on navigation; actual match/commit logic unchanged. New browser checks; no measured visual quality or device performance claim.

## Broadcast continuity follow-up
Separate candidate branch based on roster candidate 2e4948d7; prior tests are not cancelled. Persistent SVG slots keyed by side/position survive auto-play and substitutions, update player ID/title on replacement, hide unavailable players, preserve event scroll, and avoid full render on play/pause or speed controls. Browser tests check actual DOM identity through an automatic tick, pause and legal substitution; desktop and mobile screenshots uploaded from actual browser test. Still schematic animation, not a new physical match engine, no FPS claim or audio. Exact tests required.

## v2.4.3 candidate — uninterrupted match controls
- Parent exact broadcast candidate 9aa6fa2a was still testing at start; new branch does not cancel its runs. Found that actual substitution button still called the full renderer; prior regression bypassed UI via fdSub and fdBroadcastRefresh. New candidate uses the same existing legal-substitution validator via actual button, refreshes only the relevant panels and preserves SVG/slot identity. Manual steps and highlights preserve pitch except half-time/full-time; tactic/instruction changes and substitution selector avoid full rendering. Event filtering updates only the event panel, preserves scroll and filter focus. Hidden tab pauses automatic playback and does not automatically resume.
- Chromium regression now exercises actual substitution controls, verifies substitution count/player ID/title, DOM identity, event filtering, tactic change, manual step and simulated hidden-tab event. Existing test gates retained. No career schema change, no audio, no FPS or real device claim. Exact candidate tests and Hosting verification required before live release.

## v2.4.4 candidate — global player model (all playable leagues)
- User reported inaccurate player attributes and requested equal attention to all clubs, not Galatasaray-specific development. Existing catalogue identities are sourced, initial ability/attributes previously used club quality and random numbers. Retain previously verified identity overrides as regression cases only; no new club-specific overrides.
- Build extracts unique, identity-matched 2025/26 domestic league rows from pinned OpenFootballBase stat_club (if available), same club and Wikidata player ID, no total/cup rows, contradictory rows excluded, null goals/assists not zero. Per-league coverage exported in world-report.json. Source data is not a validated individual attribute rating: https://github.com/florentfougeres/OpenFootballBase-Data/blob/main/docs/en/data-model.md . Pinned-release exact coverage is pending CI.
- New careers use the same 12-position, 34-attribute deterministic identity model for every real player; bounded age effects, club quality prior, limited prior appearance/goal/assist calibration, position-specific strengths/weaknesses, distinct pace/technique styles. Broad source roles still require estimated positions. Detailed source positions extended; profile identifies evidence vs estimate. Old solo/shared saves are not globally rerated; progression, contracts and existing ability preserved. No new licensing-dependent ratings feed; no real measured pace or potential claim.
- Synthetic check: 1,200 profiles (100 identities × 12 positions) passed range/shape invariants; full catalog test checks every real player, each sufficiently staffed club XI, league coverage and role distributions, plus previous named regression. New code/tests committed separately from v2.4.3. Exact CI and Hosting verification required; not live.

## v2.4.5 candidate — global player dossier and club identity
- All solo player profiles (real-source and generated) replace the original direct-child attribute tables with responsive numeric bars, position-relevant top four skills, technical/mental/physical groups and goalkeeper group for GK; missing or invalid values are displayed as unavailable. Uses existing club emblem fallback, not fabricated portraits. Existing profile extensions, history and health remain. Read-only rendering; no schema or attribute migration. Shared profile rendering not redesigned.
- Global club prior matching now checks country and tier, local name, official name and source key; unique conservative organizational-affix matches only, ambiguous records fall back to league estimates. Old priors are game-model values, not sourced world rankings. Existing career club values unchanged.
- Seven independent club/profile checks; Chromium captures mobile and desktop screenshots and asserts unchanged career plus mobile width. Exact candidate gates pending; no real-device or visual inspection claim. Prior candidate tests remain separate.

## v2.4.6 candidate — profile integrity and global market efficiency
- v2.4.5 online engine/browser run 48201736522 failed the strict unchanged-career assertion when opening a profile; emulator security and shared engine passed. Existing profile extension used fdTraining(c) which creates default training data during a read. Read now uses optional access; actual training changes still initialize via existing write path. Strict assertion retained; exact browser rerun necessary to detect other mutations.
- Real generated catalog in that run: 61 playable leagues, 932 clubs, 26,868 players, 4,538 with identity-matched prior league records (16.9%). Records do not imply verified attribute ratings or complete stats. Source catalog displays total records and separate >=8-app coverage, with per-club counts. No career state writes.
- AI recruitment keeps an exact bounded top-48 shortlist using existing score, fee and ID ordering instead of sorting all viable candidates. Seller safety, affordability, human protections and deterministic ties unchanged. Applies to both solo and shared; no measured full-world speedup claim. Three ranking checks and two coverage checks; exact CI and hosting required. No new club-specific overrides.

## v2.5.0 candidate — global AI financial strategy
- v2.4.3 Hosting run 48201842551 completed successfully; v2.4.4 exact candidate 8d8a0704 passed world 48201308838 and online 48201308850 and was fast-forwarded to main. Its Hosting validation is separate. v2.4.6 online run 48202261318 passed; world run 48202261384 was in progress at inspection.
- New solo worldVersion 5 careers default to AI policy v1. Existing saves remain on old policy until the manager opts in via finance panel; reversible. Shared careers and human transfer rules unchanged. For all AI clubs, financial forecast includes existing salary, staff, loans, installments, reserve and debt; cautious/balanced/growth modes have distinct fee caps and annual wage headroom. Growth favors upside; cautious favors missing positions. Existing deterministic shortlist, protections and affordability checks retained. Free-agent recruitment may proceed on zero fee budget if wage/cash headroom allows. No forced sales, actual club financial reports, or market value recalibration in this candidate.
- Nine focused helper checks passed in isolated JS execution; full CI, multi-season economic balance and live release not yet verified. Finance panel shows managed-club illustrative plan, not a new player-imposed restriction.

## v2.5.1 candidate — contract-aware transfer market
- New solo worldVersion 5 careers default to dynamic permanent acquisition asking prices, independently reversible in Finance. Existing saves remain on previous price policy until explicitly enabled. Shared mode unchanged. The pure seller quote uses remaining months, current in-game value, player ability versus club quality, league usage, explicit star role, potential and financial pressure; bounded 0.38–1.60 multiplier before €10,000 rounding, free agents zero fee. The existing release-clause and permanent offer checks remain authoritative; no change to sale bids, loans, precontracts, or underlying player value. Profile exposes market value versus seller demand, remaining contract and model factors. No real transfer-price claims.
- Eight isolated helper checks passed, including 52-week expiry monotonicity and 36 bounded parameter cases. Actual browser/season/online validation and deployment pending. Existing protections and user-controlled pricing toggle retained. Prior candidate tests remain separate.

## v2.5.2 candidate — Dynasty Cinematic, phase one
- User approved an original AI concept board using midnight navy, warm gold and teal. Six separate original AI-generated, non-official cinematic scenes (stadium tunnel, transfer office, tactical analysis, boardroom, scouting, academy) optimized to WebP at 768×341/342, total 177,662 bytes; Git blob hashes matched local assets byte-for-byte. Hosted with the game, no external artwork/CDN dependency. These are fictional illustrative environments, not photographs of named stadiums or likenesses of real players. No official logos embedded.
- All 20 solo career menus have contextual artwork mapping (managed home uses existing dashboard hero); new career, login, career hub, player profile, scoreboard and academy/sporting subtabs included. Six scene families reused at this stage, not 20 unique photos. Default Stadium theme now navy/gold/teal; Midnight preference retained and Contrast disables decorative photo backgrounds. Compact/mobile banners and readable text overlays. Original inputs, navigation, simulation, save schema, and sound policy unchanged. Shared-career pages not comprehensively restyled.
- Browser candidate adds decoded image size checks, 20-menu mapping, actual screenshots of login, market, finance, training, scouting and mobile squad, and academy tab artwork. Exact full CI and screenshot inspection pending; no claim of live release or device performance until verified.

## v2.5.3 candidate — Dynasty Cinematic phase two
- Previous v2.5.2 exact candidate 680c2ffc passed world and online tests (48205602198 / 48205602195), promoted to main. New candidate adds six original AI-generated fictional illustrations: trophy, locker room, medical/recovery, press room, heritage gallery and manager office; 169,306 bytes additional WebP, original Git blob SHA verified. Total 12 scene families; existing data and game mechanics unchanged.
- Separate art for cups, squad, staff, board/news, records, personal/settings, operations overview/history; player profile uses locker-room art and an abstract avatar, never fabricated real-player portraits. Existing contrast override remains. Browser tests now decode all 12 assets and check new menu mappings, mobile squad and screenshots. Actual screenshots/device performance and release require verification.

## v2.5.4 candidate — player card studio
- v2.5.2 production hosting run 48236277712 passed. v2.5.3 exact world and online candidates both failed at the academy artwork assertion (test switched academy subtab while still on personal page after new screenshot loop). Corrected the test to navigate to operations before changing the subtab; no production navigation changes needed. Twelve locally hosted WebP scene assets retained.
- Roster cards now include a role-coded illustrative shirt, current ability and potential, four visual ability bands (55/70/85 thresholds, not new ratings), name, age, selection status, morale, form, value, condition, and unchanged profile/select/lock/sell controls. Player profile header uses matching role and tier accents. No portraits fabricated; no career data or ratings changed. Stable player ID in DOM, compact mobile layout, contrast support. Solo roster/profile scope.
- Isolated helper exercise: 96 position/ability combinations passed identity and read-only checks. Actual Chromium screenshots and mobile overflow/profile checks added, candidate gates pending. No deployment until verified.

## v2.5.5 candidate — fictional avatar studio
- Twelve new original AI-generated fictional footballer portraits, 192×192 WebP, 57,462 bytes combined. All 12 Git blob hashes matched the local optimized images. Hosted locally; no remote photo lookup, official shirt/logo, or claim to depict named real players.
- Roster cards and solo player profile headers show the same deterministic shared avatar based only on stable source key or game ID; no nationality, ethnicity, age, ability, club or appearance inference. Transfer and age changes do not reroll avatars. Visible representative labels in both contexts; contrast mode hides decorative portraits, with existing kit/initial fallback. No save data changes. Twelve reusable portraits, not unique portraits for 26,868 players; online-specific interfaces not redesigned.
- Isolated 26,868 synthetic identity checks: zero invalid/unstable mappings or input mutations, distribution across all 12 slots. Chromium regression checks all 12 files decode, stable card mapping and profile labels; full candidate gates and actual device inspection pending. v2.5.4 online candidate 48253860930 passed; world candidate 48253860901 still running at inspection. v2.5.2 remains verified production.

## v2.5.6 candidate — stadium broadcast
- Four original AI-generated fictional venue environments, WebP 768px wide, 221,812 bytes total, committed under public/assets/stadiums; each Git blob hash matched the locally generated file. Venue thresholds: local <10k, city 10k–24,999, arena 25k–54,999, grand >=55k. Read-only use of existing simulated commercial capacity and occupancy; actual stadium names shown where sourced, artwork explicitly illustrative, not a real capacity or attendance claim. Existing capacity projects naturally change visual class.
- Match-day venue banner plus tiered schematic stand rows, bounded occupancy opacity, turf gradient, goal/shot accents. Slot-specific movement with goalkeeper anchored longitudinally, wing lateral constraint, tactic shifts and deterministic minute-based variation; existing SVG identity and update loop preserved. No RNG, engine scoring, physics, save schema or sound changes. Contrast disables decorative stadium image.
- 648 isolated movement combinations passed bounds/determinism; venue thresholds and read-only sample verified. Browser checks add four image decodes, home venue mapping, mobile width and desktop/mobile screenshots. Full CI pending; no actual FPS or screenshot inspection claim. Prior v2.5.4 exact candidate world/online passed; v2.5.5 online passed, world pending at inspection.

## v2.5.7 candidate — matchday moments
- v2.5.4 Hosting 48255560417 passed; v2.5.5 and v2.5.6 exact candidate gates both passed. Fast-forwarded main to 6bce660d (v2.5.6); hosting validation separate.
- Four original fictional AI illustrations (goal, shot, signing, champion), 640px-wide WebP, 82,278 bytes combined. Uploaded blobs verified against local hashes. No real player likeness or official trophy identity claims.
- Match moment panel uses recorded goal events within three simulation minutes, current shot state, or neutral match/half/full-time text. Both clubs included, no fabricated scorers, no timers or forced pause, no simulation changes. Update only moment container, preserving pitch node. A successful solo permanent acquisition displays a transient inline signing card after commit; failed negotiations, loans and precontracts do not. Cup page displays champion art only for selected competition with recorded winner. No save schema change, sound or forced overlays.
- Eight isolated moment checks passed; Chromium asset decoding and goal fixture screenshot/unchanged-state checks added. Exact CI, actual completed signing/cup visual flows and device appearance remain to be verified. Manual multi-minute skips may miss short-lived highlights; no replay claim.

## v2.5.8 candidate — Club Identity Studio
- Original deterministic illustrative club badge and kit identity: 12 palettes, 3 badge outlines, 4 patterns (144 design combinations before initials). Stable source identity or in-game club ID; no claimed authentic colors, no new official logo or Galatasaray-specific assets. Retains existing crest permission/fallback logic. Goalkeeper kit differentiated. Applies to existing solo tactics, bench, roster and market kit renderers. Same template combinations can recur; not individually authored 932 unique crests.
- Live match markers and statistics share a deterministic contrasting palette, labeled home/away legend, and dashed outer ring for away players. Simulation state, RNG, results and saves unchanged; sound remains absent. RGB distance is a heuristic, not a certified accessibility measure.
- Isolated JS checks passed for 932 synthetic club identities and 10,000 synthetic match pairs; minimum RGB distance 100.17. Added persistent regression and real browser marker/style assertions. Actual full-world/browser validation and hosting pending. Shared-career visual coverage not comprehensively redesigned.

## v2.5.9 candidate — Matchday Atmosphere
- Fictional fixture-stable weather (clear/cloud/rain), daylight style (day/dusk/night), dry/wet label, pitch gradient and decorative SVG rain strokes; nine combinations. Existing evening stadium artwork is color-graded, not replaced with new daytime photos. Labels describe the simulated atmosphere, not actual weather or kickoff schedule. No new images/network calls, timers, sound, random simulation draws, save fields or changes to results/fitness. Player transforms use eased CSS interpolation; ball remains linear. Reduced-motion disables transitions; contrast theme suppresses rain decoration. This is a presentation change, not physics or weather gameplay.
- Isolated JS exercise passed 3728 synthetic fixtures with 0 errors across 9 combinations, including minute-0/minute-90 stability and read-only input. Added regression and browser assertions. Exact candidate CI and hosting pending; no measured real-device FPS or screenshot inspection claim.
