# Football Dynasty 27 — Oyun tasarımı, sadeleştirme ve oynanabilirlik talimatı

Bu belge kullanıcının ana geliştirme promptunu tamamlayan bağlayıcı kullanıcı deneyimi standardıdır; temel gereksinimleri geçersiz kılmaz. Ana promptun tamamı ayrı kaynaktan okunmalıdır; bu belge onun yerine geçmez.

## Tasarım ilkeleri
- Mekanik açıdan derin, görsel açıdan kaliteli, anlaşılır, akıcı ve uzun süre keyifle oynanan profesyonel bir menajerlik oyunu oluştur. Mekanik derinliği arayüz karmaşıklığıyla, basitliği içerik yetersizliğiyle karıştırma.
- Her öğenin oyuncuya değeri kullanım maliyetinden büyük olmalı. Temel işlemler sezgisel olmalı; gereksiz bilgi, istatistik, buton, açıklama, dekorasyon, onay ve ekran geçişlerini azalt.
- Tekrarlanan sistemleri önce birleştir, otomatikleştir veya ayrıntıları aynı ekranda isteğe bağlı göster. Sırf sadeleştirme adına işlev silme.
- Eski ve yeni motorları oyuncuya alternatifler olarak sunma; teknik uyumluluk arka planda kalmalı. Laboratuvar, deneysel modül, prototip ve test bölümü oyuncuya gösterilmemeli.
- Maç işlemleri maç ekranında, kadro işlemleri kadro ekranında, transfer işlemleri transfer ekranında yapılmalı. Yeni özellikler mevcut sistemlerle gerçek ve işlevsel biçimde bütünleşmeli.
- Oyuncu özellikleri, kişilik, potansiyel, taktik, rol, maç motoru, transfer, sözleşme, ekonomi, antrenman, gelişim, altyapı, rakip yapay zekâsı ve uzun kariyer derinliği korunmalı ve geliştirilmeli. Hesaplamalar arka planda çalışabilir.
- Profesyonel, modern, tutarlı, okunabilir ve akıcı arayüz; telefon, tablet ve bilgisayarda kullanılabilir olmalı. İleri ayrıntılar ihtiyaç anında erişilebilir kalmalı.
- Her değişiklik eğlence, anlamlı karar, gerçekçilik, kolay kullanım, kariyer derinliği, zaman tasarrufu veya görsel/teknik kalite açısından belirgin katkı sağlamalı. Sırf özellik eklemek veya değişiklik yapmak için değişiklik yapma.

## Sadeleştirme döngüsünün durma koşulu
Önce geliştirme günlüğünü ve mevcut uygulamayı incele. Önceden tamamlanmış sadeleştirmeyi somut yeni gerekçe olmadan tekrar açma; sistemi kaldırıp yeniden yaratma veya kaliteli sistemi sırf başka tasarım denemek için değiştirme.
Temel akışlar sezgisel ve kolay, bilgiler düzenli ve erişilebilir, tekrarlar giderilmiş ve mekanik derinlik korunmuşsa; daha ileri sadeleştirme fayda sağlamayacak veya zarar verecekse aktif sadeleştirmeyi durdur. Bu kararı ve gerekçesini günlüğe yaz. Sonraki oturumlarda ana geliştirme promptundaki eksik gereksinimlere öncelik ver; bu belge yalnızca kalite standardı olarak kalır.
Sadece yeni özellik belirgin karmaşıklık yaratırsa, gerçek kullanım testi bir sorun gösterirse veya kullanıcı geri bildirim verirse ilgili sadeleştirmeyi yeniden başlat.
Değişiklikleri test et; çalışan işlevleri, kayıt uyumluluğunu ve oyun bütünlüğünü koru. Test edilmemiş veya yayımlanmamış bir şeyi tamamlanmış sayma.

**Temel ilke: Öğrenmesi kolay, ustalaşması zor, oynaması keyifli.**

## Sadeleştirme günlüğü
- 2026-12-13: Ayrı fiziksel maç laboratuvarı ve kullanıcıya gösterilen motor seçimi kaldırıldı; uyumlu tek kişilik kariyerde normal maç akışı fiziksel motoru açıyor. Ortak kariyer için uyumluluk yolu korunuyor.
- 2026-12-13: Maç görüntüsü ve tekrar seçenekleri aynı ekranda isteğe bağlı hale getirildi; hız ve oynatma kontrolleri görünür, canlı istatistik ve maç olayı öncelikli. Taktik ekranının laboratuvar/stüdyo adlandırması düzenlendi.
- Durum: Bu aşamada başka arayüz öğelerini varsayıma dayanarak kaldırma. Ana geliştirme promptuna geçmeden önce canlı maç ve temel kariyer akışının masaüstü/mobil tarayıcı testlerini kontrol et. Genel oynanabilirlik yeterliliği henüz gerçek kullanıcı testiyle doğrulanmadı; yalnızca somut sorun tespit edilen akışlarda sadeleştirmeyi sürdür.

- 2026-12-13: Önceki sadeleştirme paketi Firebase Hosting #100 üzerinden başarıyla yayımlandı; motor, Chromium masaüstü/mobil, canlı maç sonucu ve kayıt, 10 sezon geçişi testleri geçti. Aktif genel sadeleştirme durduruldu; bundan sonra yalnızca somut kullanım sorunları giderilecek.
- 2026-12-13: Canlı maç değişiklik emri ilk uygun duruşta uygulanacak şekilde geliştirildi; iptal ve mevcut 5 değişiklik/3 duruş kuralları korunuyor. Asistanın değişiklik önerisi uygulanabilir hale getirildi, canlı performans puanına asist ve kilit pas katkısı eklendi. Yeni paket için otomatik yayın doğrulaması gerekli.

- 2026-12-13: Firebase Hosting #101 tamamlandı; önceki oyuncu değişikliği ve asistan paketi canlıya alındı.
- 2026-12-13: Fiziksel canlı maç ve kariyer raporu aynı final oyuncu puanını kullanıyor; kısa süreli oyuncuların puanı maç sonunda hesaplanıyor. Hafif ve ağır sakatlıklar kariyere sırasıyla 1 ve 3 haftalık simülasyon süreleriyle aktarılıyor. Seri penaltı sınırı açıkça korunuyor, hızlandırılmış maçta arayüz güncellemesi en fazla yaklaşık 10 Hz (sonuç/duruş/tekrar istisnaları). Yeni menü yok. Tarayıcı regresyonuna final puan–kayıt eşitliği eklendi; yayın doğrulaması bekleniyor.

- 2026-12-13: Ana kapsam kayıt defteri `public/foundation.js` içindeki fdFoundationSystems olarak tespit edildi. Transfer/sözleşme alanında maliyet ön izlemesi ve gerçek kabul kontrolü ortak mali hesap kullanıyor; ek primler, kiralama ve ön sözleşme şartları mali uyarılara eklendi. Oyuncunun temsilci, rol ve kariyer tercihleri transfer rekabetinde de aynı fonksiyonla değerlendiriliyor. Yeni ekran yok. Önceki Hosting #102 henüz devam ederken bu paketin bağımsız kontrolleri yapıldı; tam CI/yayın ayrıca doğrulanmalı.

- 2026-12-13: Antrenman/sağlık ve taktik kapsamı: tek kişilik kariyerde haftalık antrenman sakatlığı olasılığı kondisyon, yoğunluk, sağlık tesisi ve uygun sağlık personeli kalitesine bağlandı. Düşük yük/dinlenme korunuyor; ortak kariyerin eski risk kuralı değişmedi. Diziliş aşinalığı fiziksel motorun pas sapmasını en çok ±%6 değiştiriyor, yedek oyuncuya da aktarılıyor. Fiziksel maç sakatlığı türü ve başlangıç haftası mevcut sağlık ekranına kaydediliyor. Doğrudan motor testleri ve tarayıcı regresyonu eklendi; #102/#103 ve yeni paket yayın doğrulaması gerekli. Aktif genel sadeleştirme kapalı.

- 2026-12-13: Otomatik maç içi değişiklik tercihi fiziksel motorun canlı ve hızlı sonuç akışına aktarıldı; rakip otomasyonu ve ortak kariyer uyumluluğu korundu. Bekleyen manuel emirler otomatik değişikliklerden önce işleniyor. Asistan uygun değişiklik önerisini açık oyunda da hesaplıyor; son mümkün aradan sonra dolmuş değişiklik pencereleri için geçersiz emir engelleniyor. Mevcut arayüz ve yedek kaleci tercihi korundu. Motor regresyonu, tarayıcı otomasyon tercihi kontrolü ve doğrudan testler eklendi. Tam yayın henüz doğrulanmadı.

- 2026-12-13: Hosting #102 ve #105 başarılı; maç puanı, transfer, antrenman/sağlık ve otomatik değişiklik paketleri son birleşik yayınla doğrulandı.
- 2026-12-13: Haftalık antrenman planı tek karar fonksiyonuyla takım/bireysel çalışma ve mevki eğitimine bağlandı. Manuel veya otomatik toparlanma haftası ile kişisel dinlenme öncelikli; eski bireysel tercihler silinmeden geçici olarak durduruluyor. Diziliş aşinalığı fiilen antrenmana katılan kadro oranına göre haftada 1–8 puan ilerliyor, hiç katılım yoksa artmıyor. Ortak kariyerdeki önceki antrenman davranışı korunuyor. Yeni ekran yok; doğrudan kontroller ve tarayıcı regresyonu eklendi. Yeni yayın ayrıca doğrulanmalı.

- 2026-12-13: Hosting #106 başarıyla yayımlandı. Önceki antrenman/toparlanma geliştirmeleri doğrulandı.
- 2026-12-13: Otomatik rotasyon, tek kişilik yönetilen takımda son dört haftanın gerçek maç dakikalarını dikkate alıyor (lig/kupa aynı haftada birikir; eskiler azalır). Eski kayıtlar için sezon istatistiği yedeği korunuyor. U23 gelişim kadrosu mevki dengesi ve önceki rezerv dakikalarını kullanıyor. Rezerv dakikaları sezon sonunda genç oyuncu gelişimine sınırlı ek katkı sağlıyor; A takım istatistiği ve piyasa maruziyeti değişmiyor. Yeni ekran yok. Doğrudan test ve tarayıcı regresyonu eklendi; CI/yayın doğrulaması gerekli.

- 2026-12-13: Hosting #107 motor testi başarısız: izole spatial-career testinde fdRecentLoadRecord yüklenmiyordu. İsteğe bağlı maç entegrasyonuna bağımlılık koruması eklendi; iki gerçek kariyer test bağlamına rotasyon fonksiyonu kaynağı dahil edildi. Yönetilen kulübün gerçek dakika kayıtları, rakip izolasyonu, dört haftalık sınır ve kayıt gidiş-dönüşü doğrulama kapsamına alındı. Kulüp değişikliğinde eski yük geçmişi temizleniyor. Önceki canlı #106 korunuyor. Yeni CI sonucu gerekli.

- 2026-12-13: #108 kontrol sırasında motor testinde devam ediyordu. Mali sistemde aktif kiralık maaş payı tek kişilik kariyer için transfer/yenileme/toplu plan kabul kontrollerine dahil edildi; ön sözleşme rezervi ayrı kaldı. Fiili maaş oranı ve 13 haftalık mali denetim kiralık payını içeriyor. Ortak kariyerin mevcut kabul/denetim kuralları değişmedi; yeni menü yok. Doğrudan testler ve tarayıcı regresyonu eklendi; CI/yayın doğrulaması gerekli.

- 2026-12-13: #108 motor ve bulut yükü kontrolü geçti; tarayıcı sonucu henüz alınmadı. Geçerli ön sözleşmeli futbolcular tek kişilik kariyerde sıradan serbest oyuncu emekliliği ve otomatik uzatmadan korunuyor; yaşa bağlı simülasyon emekliliği devam ediyor. Mevcut finans ekranı sezon sonunda bilinen kiralık dönüşleri, biten kiralıklar ve gelen/giden ön sözleşmeler sonrası yıllık maaş yükünü ve limit farkını gösteriyor; belirsiz yenileme/gelir değişimleri tahmine dahil değil. Ortak kariyer davranışı korundu. Doğrudan kontroller ve tarayıcı regresyonu eklendi; yayın doğrulaması gerekli.

- 2026-12-13: Hosting #108 başarıyla yayımlandı; son rotasyon ve U23 gelişim paketi canlıya alındı. #110 henüz testte.
- 2026-12-13: Tek kişilik kariyerde kiralık oyuncunun sezon sonu geçmişi, gelişim tesisi ve maç maruziyeti fiilen oynadığı kulübe göre korunuyor; geçici dönüş bağlamı finally ile temizleniyor. Transferde sezonluk ilk 11 istatistiği artık sıfırlanmıyor, serbest oyuncu bekleme sayacı yeni sözleşmede sıfırlanıyor. Geçerli ön sözleşmeler için eski yapay moral düşürme kaldırıldı; geçersiz ön sözleşmeler sezon sonunda uygulanmıyor. Sezon mali arşivi kiralık maaş payını içeriyor. Ortak kariyerin önceki transfer davranışı korunuyor. Doğrudan testler ve tarayıcı regresyonu eklendi; tam CI/yayın sonucu gerekli.

- 2026-12-13: #110 motor testinde devam ediyor, #111 sıradaydı. Yönetilen kulüpte forma giyen futbolcuların gerçek maç verileri kulüp bazında izleniyor; sezon içinde başka kulübe geçince aynı kayıt devam ediyor. Maç, ilk 11, dakika, gol ve asist mevcut kariyer geçmişinde ayrı satırlarda gösteriliyor; eski/kısmi veri uydurulmuyor. Ayrıntılı arşiv 12 sezonla sınırlı, ortak kariyer etkilenmiyor. Maç entegrasyonu ve tarayıcı regresyonu eklendi; CI/yayın doğrulaması gerekli.

- 2026-12-13: #110 motor kontrolü başarılı; tarayıcı/yayın henüz tamamlanmadı. Mevcut kadro dakika raporu yalnızca kulüp bazlı kayıtları gösteriyor; eksik maçlar sıfır veya başka kulübün süreleriyle doldurulmuyor. Sezon karnesi tüm aktif oyunculardaki bu kulübe ait kayıtları topluyor, sezon içinde ayrılanların katkısını da içeriyor; U21 payı yalnız kaydedilmiş dakikalardan hesaplanıyor. Eski karnelerin ölçüm türü belirtiliyor. Yeni menü yok. Doğrudan ve tarayıcı regresyonları eklendi; CI/yayın doğrulaması gerekli.

- 2026-12-13: Hosting #112 ve #113 başarılı; kulüp bazlı performans ve sezon karnesi canlıda. Rakip odaklı ilk 11 ve yedek seçimine gerçek maç rakibi açıkça aktarılıyor; kupa maçları lig önizlemesine bağımlı değil. Haftalık rapor lig önceliği ve belirlenmiş kupa eşleşmelerini izliyor, sakat/cezalı rakipler hazır kalite hesabına dahil edilmiyor. Ortak kariyer, manuel seçim, yedek kaleci ve mevcut taktik kuralları korunuyor. Yeni menü yok. Doğrudan test ve tarayıcı regresyonu eklendi; CI/yayın doğrulaması gerekli.
