'use strict';
// v1.5 foundation: a versioned scope registry and real, read-only management data.
// Registry state describes the design, not certification of feature completeness.
const fdFoundationSystems=Object.freeze([
  {
    "id": "world-data",
    "title": "Futbol veritabanı",
    "group": "Dünya ve organizasyonlar",
    "page": "world",
    "state": "partial",
    "scope": [
      "Ülke/federasyonlar",
      "profesyonel ve amatör ligler",
      "gerçek kulüp adları ve lisanslı armalar",
      "başlangıç kadroları",
      "doğum/uyruk/çifte vatandaşlık",
      "boy/kilo/ayak",
      "birincil/ikincil mevki",
      "sözleşmeler/kiralık/değer",
      "teknik personel",
      "stadyum/kapasite",
      "kuruluş/tarih/başarı",
      "derbiler",
      "altyapı/tesis",
      "futbol kültürü",
      "transfer kuralları",
      "veri güncelleme",
      "dünya boyutu seçimi"
    ],
    "gate": "Kaynak ve simülasyon alanları ayrılır; lisans ve veri bütünlüğü denetlenir; başlangıç ve eski kariyer yüklenir."
  },
  {
    "id": "living-world",
    "title": "Yaşayan futbol dünyası",
    "group": "Dünya ve organizasyonlar",
    "page": "world",
    "state": "partial",
    "scope": [
      "NPC kulüp yönetimi",
      "transfer stratejileri",
      "menajer ve ekip değişimi",
      "yaşlanma/emeklilik",
      "yeni nesiller",
      "yeni menajerler",
      "futbolcudan antrenöre geçiş",
      "kulüp gücü/itibar",
      "lig ekonomileri",
      "ülkeler arası yetiştirme farkları",
      "transfer enflasyonu",
      "yeni yıldızlar",
      "büyük kulüp düşüşü",
      "küçük kulüp yükselişi",
      "nüfus sürdürülebilirliği"
    ],
    "gate": "50 sezonluk testte kadro nüfusu, kulüp kimliği ve mali dengeler ölçülür."
  },
  {
    "id": "competitions",
    "title": "Lig ve turnuvalar",
    "group": "Dünya ve organizasyonlar",
    "page": "cups",
    "state": "partial",
    "scope": [
      "Ulusal lig/kupa/süper kupa",
      "kıtasal kulüp kupaları",
      "Kulüpler Dünya Kupası",
      "milli turnuvalar ve Dünya Kupası",
      "elemeler/kuralar",
      "yükselme/düşme",
      "play-off/play-out",
      "ülke/kulüp katsayıları",
      "kontenjanlar",
      "fikstür erteleme",
      "yabancı/yerli/altyapı kuralları",
      "turnuva kayıtları",
      "mali yaptırımlar"
    ],
    "gate": "Kura ve fikstürler geçerli; her kulüp doğru turnuvada; eşitlik/eleme/yükselme kuralları doğrulanır."
  },
  {
    "id": "attributes",
    "title": "Futbolcu özellikleri",
    "group": "Futbolcu ve kadro",
    "page": "squad",
    "state": "partial",
    "scope": [
      "Teknik: bitiricilik/pas/ilk kontrol/dribbling/teknik/orta/uzaktan şut/top kapma/markaj/kafa/frikik/penaltı/korner",
      "zihinsel: karar/soğukkanlılık/konsantrasyon/pozisyon/vizyon/topsuz oyun/liderlik/takım oyunu/cesaret/kararlılık/agresiflik/sezgi/çalışkanlık",
      "fiziksel: hız/hızlanma/çeviklik/denge/dayanıklılık/güç/sıçrama/doğal kondisyon",
      "kaleci: refleks/top tutma/hava topu/bire bir/degaj/dağıtım/alan hakimiyeti/çıkış",
      "CA/PA",
      "oyun alışkanlıkları",
      "gizli özellikler"
    ],
    "gate": "Öznitelik aralıkları geçerli, maç ve rol etkisi test edilir; gerçek kişi için tahmin etiketi."
  },
  {
    "id": "psychology",
    "title": "Kişilik ve psikoloji",
    "group": "Futbolcu ve kadro",
    "page": "staff",
    "state": "partial",
    "scope": [
      "Profesyonellik/hırs/sadakat/baskı/istikrar/büyük maç/tartışmacılık/sportmenlik/sakatlık yatkınlığı/uyum",
      "kişilik türleri",
      "moral",
      "rol ve sözleşme beklentisi",
      "başarı tepkisi",
      "arkadaşlık/sosyal grup/çatışma",
      "menajer ilişkisi",
      "transfer talebi",
      "özgüven",
      "görüşme/söz takibi",
      "mentorluk",
      "kaptan/lider"
    ],
    "gate": "Tepkiler gözlenebilir olaylara bağlı; sakat/cezalı oyuncu adil değerlendirilir; kişilik değişimi sınırlı."
  },
  {
    "id": "development",
    "title": "Oyuncu gelişimi",
    "group": "Futbolcu ve kadro",
    "page": "training",
    "state": "partial",
    "scope": [
      "Yaşa bağlı fiziksel/teknik/zihinsel gelişim",
      "potansiyel",
      "süre",
      "antrenman/ekip/tesis/profesyonellik",
      "sakatlık",
      "kiralık ve alt lig süresi",
      "yeni mevki/rol/zayıf ayak",
      "gelişim grafikleri",
      "yaşlanma",
      "raporlar",
      "geç gelişim",
      "PA belirsizliği"
    ],
    "gate": "Gelişim sınırları, yaş etkileri ve oynama süreleri çok sezonlu senaryolarda doğrulanır."
  },
  {
    "id": "squad",
    "title": "Kadro ve otomatik seçim",
    "group": "Futbolcu ve kadro",
    "page": "squad",
    "state": "partial",
    "scope": [
      "En iyi XI/rotasyon/genç/form/hazır/rakibe özel/kupa/özel kadro",
      "otomatik yedek",
      "tek tuş",
      "her maç güncelleme",
      "sabitleme/dışlama",
      "yedek GK seçeneği",
      "mevki dengesi",
      "şablonlar",
      "sakat/cezalı değişimi",
      "kalite/form",
      "yıldız koruma",
      "seçim gerekçesi",
      "süre dağıtımı",
      "turnuva kadroları",
      "A/rezerv/genç takımlar",
      "numara",
      "kaptan",
      "duran top"
    ],
    "gate": "Geçerli 11, benzersiz oyuncular, uygun mevki ve yedekler; kilit, ceza, sakatlık ve kullanıcı tercihleri test edilir."
  },
  {
    "id": "tactics",
    "title": "Taktik oluşturma",
    "group": "Taktik ve maç",
    "page": "roles",
    "state": "partial",
    "scope": [
      "Hazır/serbest diziliş",
      "sürükle-bırak",
      "toplu/topsuz şekil",
      "gegenpress/tiki-taka/kontra",
      "mentalite",
      "pas/tempo/pres/savunma ve pres çizgisi/genişlik/ofsayt/zaman geçirme/dağıtım",
      "roller ve görevler",
      "bireysel/rakip talimatı",
      "duran toplar",
      "uyum",
      "şablon",
      "içe/dışa aktarım",
      "ekip önerisi"
    ],
    "gate": "Her geçerli talimat maç motoruna bağlanır; taktikler kaydedilir ve farkları ölçülür."
  },
  {
    "id": "engine",
    "title": "Maç motoru",
    "group": "Taktik ve maç",
    "page": "matches",
    "state": "partial",
    "scope": [
      "Öznitelik ve rol etkisi",
      "pas/hareket",
      "geçiş",
      "top hakimiyeti",
      "pozisyon/şut/xG/xA",
      "kaleci",
      "duran top",
      "ev avantajı/taraftar",
      "kondisyon/moral",
      "hakem/kart/penaltı/ofsayt/VAR",
      "sakatlık",
      "ek dakika/uzatma/seri penaltı",
      "rakip taktik tepkisi",
      "skor davranışı",
      "sürpriz",
      "isteğe bağlı yeniden yükleme kuralı",
      "dağılım testleri"
    ],
    "gate": "Tohumlu tekrar üretilebilir maçlar ve binlerce örnek üzerinden istatistik kalibrasyonu; olay ve skor tutarlılığı."
  },
  {
    "id": "live",
    "title": "Canlı maç deneyimi",
    "group": "Taktik ve maç",
    "page": "matches",
    "state": "partial",
    "scope": [
      "2D",
      "anlatım",
      "önemli/tüm pozisyon",
      "hızlı sonuç",
      "hız",
      "duraklat",
      "devre konuşması",
      "taktik ve manuel/otomatik değişiklik",
      "öneri gerekçesi",
      "canlı puan/istatistik",
      "ısı/pas/şut haritası",
      "anlık tablo/diğer skor",
      "maç analizi",
      "arşiv",
      "tekrar"
    ],
    "gate": "Maçın tamamlanması tek işlem; canlı ve hızlı mod aynı kuralları kullanır; mobilde kontrol erişilebilir."
  },
  {
    "id": "market",
    "title": "Transfer pazarı",
    "group": "Transfer ve sözleşme",
    "page": "market",
    "state": "partial",
    "scope": [
      "Arama/filtre/karşılaştırma",
      "takip ve transfer listesi",
      "serbest/kiralık/Bosman/ön sözleşme",
      "teklifler/karşı teklif",
      "kulüp rekabeti",
      "oyuncu önerme",
      "dedikodu",
      "transfer talebi",
      "son gün",
      "geçmiş/rekor",
      "eski kulübe dönüş",
      "derbi transferi",
      "başarısız yatırım",
      "satılmaz oyuncu",
      "zorunlu satış"
    ],
    "gate": "Teklif, sahiplik, bütçe ve zaman penceresi yeniden doğrulanır; izinsiz transfer yok."
  },
  {
    "id": "contracts",
    "title": "Futbolcu sözleşmeleri",
    "group": "Transfer ve sözleşme",
    "page": "deals",
    "state": "partial",
    "scope": [
      "Maaş/süre/imza/temsilci",
      "rol taahhüdü",
      "maç/gol/asist/gol yememe/şampiyonluk primi",
      "yıllık zam",
      "düşme/yükselme maddeleri",
      "serbest kalma",
      "uzatma opsiyonu",
      "fesih/karşılıklı ayrılık",
      "yenileme/ret",
      "bitiş uyarısı"
    ],
    "gate": "Sözleşme işlemleri kayıt ve ödeme tarihinde tutarlı; tekrar ödeme veya negatif süre yok."
  },
  {
    "id": "deal-clauses",
    "title": "Transfer maddeleri",
    "group": "Transfer ve sözleşme",
    "page": "deals",
    "state": "partial",
    "scope": [
      "Peşin/taksit",
      "satış ve kâr payı",
      "maç/gol/milli maç/şampiyonluk maddeleri",
      "takas ve para+takas",
      "geri alım",
      "kira bedeli/maaş paylaşımı",
      "opsiyon/zorunlu satın alma",
      "geri çağırma",
      "sağlık kontrolü",
      "çalışma izni/kayıt",
      "gelecekteki yükümlülük"
    ],
    "gate": "Maddeler tekil kimlikle tam bir kez işler; alıcı/satıcı defteri karşılıklı tutarlı."
  },
  {
    "id": "agents",
    "title": "Futbolcu temsilcileri",
    "group": "Transfer ve sözleşme",
    "page": "deals",
    "state": "planned",
    "scope": [
      "Kurgusal temsilci",
      "farklı karakter",
      "çoklu müşteri",
      "menajer ilişkisi",
      "komisyon",
      "beklenti sorgulama",
      "oyuncu önerme",
      "piyasa etkisi",
      "ilişki geçmişi",
      "pazarlık sabrı/çekilme"
    ],
    "gate": "Gerçek temsilci iddiası yok; sözleşme talebi ve komisyon etkisi sınırlandırılır."
  },
  {
    "id": "scouting",
    "title": "Gözlemci ağı",
    "group": "Transfer ve sözleşme",
    "page": "deals",
    "state": "partial",
    "scope": [
      "İşe alma/kalite/uzmanlık",
      "ülke ve bölge bilgisi",
      "ülke/lig/turnuva görevi",
      "mevki arama",
      "genç keşfi",
      "otomasyon",
      "bütçe önerisi",
      "gizli bilgi",
      "hazırlama süresi/tarih/eskime",
      "güçlü-zayıf",
      "taktik uyumu",
      "sağlık geçmişi",
      "ücret beklentisi",
      "tavsiye puanı",
      "geleceğin yıldızları"
    ],
    "gate": "Rapor anlık veri yerine tarihli kopyadır; keşif maliyeti ve bilgi güvenilirliği doğrulanır."
  },
  {
    "id": "staff",
    "title": "Teknik ekip",
    "group": "Kulüp yönetimi",
    "page": "staff",
    "state": "partial",
    "scope": [
      "Asistan/sportif direktör/antrenör/kaleci/kondisyon/altyapı/baş gözlemci/gözlemci/performans/rakip analisti/fizyoterapist/doktor/psikolojik destek",
      "özellik/uzmanlık",
      "işe alma/çıkarma",
      "maaş/sözleşme",
      "kulüpler arası transfer",
      "lisans",
      "gelişim",
      "sadakat",
      "menajeri takip",
      "kaliteye bağlı tavsiye"
    ],
    "gate": "Yetkiler, maaşlar ve işe alım sınırları geçerli; tavsiyeler oyun verisinden üretilir."
  },
  {
    "id": "delegation",
    "title": "Görev otomasyonu",
    "group": "Kulüp yönetimi",
    "page": "operations",
    "state": "partial",
    "scope": [
      "Kadro/yedek/değişiklik",
      "takım/bireysel antrenman",
      "gözlem/al altyapı",
      "transfer/satış/sözleşme",
      "basın/hazırlık maçı",
      "her görev ayrı",
      "tam otomatik/onaylı",
      "bütçe/yaş/mevki/maaş sınırları",
      "korunan oyuncu",
      "yenileme koşulu",
      "işlem geçmişi",
      "bildirim",
      "varsayılan ve hızlı/ayrıntılı profil"
    ],
    "gate": "Yalnızca gerçekten desteklenen görevler devredilir; bütçe ve onay sınırı aşılmaz."
  },
  {
    "id": "training-health",
    "title": "Antrenman ve sağlık",
    "group": "Kulüp yönetimi",
    "page": "training",
    "state": "partial",
    "scope": [
      "Haftalık plan",
      "takım/bireysel/mevki/rol/taktik",
      "maç öncesi/sonrası",
      "kamp/hazırlık",
      "yoğunluk/dinlenme",
      "performans/keskinlik",
      "sakatlık türü/süre/tekrar",
      "rehabilitasyon",
      "sağlık raporu/risk",
      "otomasyon"
    ],
    "gate": "Sakat oyuncu dinlendirilir; antrenman yükü ve gelişim deterministik sınır testlerinden geçer."
  },
  {
    "id": "academy",
    "title": "Altyapı ve rezerv",
    "group": "Kulüp yönetimi",
    "page": "training",
    "state": "partial",
    "scope": [
      "U19 ve genç takımlar",
      "rezerv",
      "genç ligleri",
      "antrenör",
      "yıllık oyuncu alımı",
      "bölgesel üretim",
      "sözleşme",
      "A takıma yükseltme",
      "dinamik potansiyel",
      "tesis",
      "keşif",
      "pilot kulüp",
      "genç kiralık",
      "mezun kariyeri",
      "tarihçe"
    ],
    "gate": "Genç oyuncu sahipliği, takım üyeliği ve nüfus geçişi tutarlı."
  },
  {
    "id": "finance",
    "title": "Kulüp maliyesi",
    "group": "Ekonomi",
    "page": "finance",
    "state": "partial",
    "scope": [
      "Muhasebe/nakit",
      "transfer ve maaş bütçesi/aktarım",
      "bilanço/nakit akış",
      "borç/faiz/anapara",
      "taksit/amortisman",
      "futbolcu/ekip/personel/tesis/seyahat/vergi/işletme gideri",
      "yayın/sponsor/maç günü/ürün/ödül/prim",
      "mali kurallar/yasak/ceza",
      "projeksiyon",
      "kriz/kurtuluş",
      "sermaye",
      "sahiplik"
    ],
    "gate": "Gelir-gider, nakit, yükümlülük ve borç mutabakatı; uzun vadeli dengeleme."
  },
  {
    "id": "stadium",
    "title": "Stadyum ve tesis",
    "group": "Ekonomi",
    "page": "finance",
    "state": "partial",
    "scope": [
      "Kapasite/talep",
      "bilet/kombine fiyatı ve gerçekleşen satış",
      "VIP/loca",
      "bakım",
      "genişletme/yeni inşaat",
      "finansman/süre/gecikme",
      "isim sponsorluğu",
      "antrenman/altyapı/sağlık tesisleri",
      "proje",
      "talep ve yatırım değerlendirmesi"
    ],
    "gate": "Kapasite aşılmaz; yatırım tek kez ödenir; gerçek ve tahmini satış ayrılır."
  },
  {
    "id": "sponsors",
    "title": "Sponsorluk ve pazarlama",
    "group": "Ekonomi",
    "page": "finance",
    "state": "partial",
    "scope": [
      "Göğüs/kol/sırt/stadyum/tesis/forma üreticisi",
      "teklif/pazarlık/süre",
      "başarı primi",
      "itibar",
      "forma ve ürün satışı",
      "yıldız ticari etkisi",
      "uluslararası taraftar"
    ],
    "gate": "Sponsorluk geliri iki kez sayılmaz; sözleşme süresi ve primleri takip edilir."
  },
  {
    "id": "board",
    "title": "Kulüp yönetimi",
    "group": "Yönetim ve medya",
    "page": "board",
    "state": "partial",
    "scope": [
      "Başkan/yönetim",
      "sezon hedefi/uzun vizyon",
      "transfer/altyapı politikası",
      "güven",
      "mali/sportif değerlendirme",
      "görüşme",
      "bütçe/ekip/tesis talepleri",
      "sözleşme",
      "kovulma",
      "yönetim ve sahiplik değişimi"
    ],
    "gate": "Hedefler ölçülebilir, kovulma gerekçeli, finans ve spor değerlendirmesi uyumlu."
  },
  {
    "id": "fans-media",
    "title": "Taraftar ve medya",
    "group": "Yönetim ve medya",
    "page": "social",
    "state": "partial",
    "scope": [
      "Memnuniyet/beklenti/kitle",
      "derbi/transfer tepkileri",
      "popülerlik/efsane",
      "protesto",
      "sosyal medya/haber",
      "basın toplantısı/maç öncesi-sonrası",
      "söylenti",
      "medya rekabeti",
      "sezon raporu",
      "olay haberleri",
      "tekrar etmeyen metin"
    ],
    "gate": "Haberler gerçek oyun olaylarıyla tutarlı; metin ve kişisel veri güvenliği."
  },
  {
    "id": "manager",
    "title": "Menajer kariyeri",
    "group": "Menajer",
    "page": "personal",
    "state": "partial",
    "scope": [
      "Profil/yaş/uyruk/dil/avatar/geçmiş",
      "işsiz/alt lig",
      "ilan/başvuru/görüşme/teklif",
      "sözleşme/maaş/prim/tazminat",
      "istifa/kovulma",
      "itibar",
      "lisans/eğitim",
      "dil",
      "milli takım ve çift görev",
      "geçmiş/rekor",
      "emeklilik/şöhret"
    ],
    "gate": "Kulüp değişimi ve sözleşme geçişi tutarlı, maaş yalnızca doğru işverenden."
  },
  {
    "id": "personal",
    "title": "Kişisel hayat ve servet",
    "group": "Menajer",
    "page": "personal",
    "state": "partial",
    "scope": [
      "Banka/maaş/prim/gider/vergi",
      "birikim",
      "ev alım-satım/kira",
      "araç/altın/yatırım portföyü",
      "dinamik değer/bakım",
      "servet grafiği",
      "emeklilik geliri",
      "yaşam tercihleri/olaylar",
      "kulüp hissesi/sahiplik"
    ],
    "gate": "İsteğe bağlı; kişisel ve kulüp hesapları ayrıdır; geçersiz fiyat ve çift gelir engellenir."
  },
  {
    "id": "statistics",
    "title": "İstatistik merkezi",
    "group": "İstatistik ve tarih",
    "page": "records",
    "state": "partial",
    "scope": [
      "Maç/ilk XI/yedek/dakika",
      "gol/asist/xG/xA",
      "pas/şut/isabet/kilit pas/dribbling/top kapma/ikili mücadele",
      "kurtarış/gol yememe",
      "puan",
      "90 dakika",
      "mevki karşılaştırma",
      "son 5/10",
      "sezonlar",
      "değer geçmişi",
      "takım hücum/savunma",
      "turnuva bazlı",
      "filtre/sıralama"
    ],
    "gate": "Ham olaylardan istatistikler yeniden üretilebilir; turnuva ve sezon ayrımı doğru."
  },
  {
    "id": "history",
    "title": "Tarih ve ödüller",
    "group": "İstatistik ve tarih",
    "page": "records",
    "state": "partial",
    "scope": [
      "Geçmiş tablo/şampiyon",
      "kupa müzesi",
      "yılın futbolcusu/genç/kaleci/menajer",
      "altın ayakkabı",
      "ay ödülleri",
      "hafta/sezon XI",
      "kariyer gol/asist",
      "transfer rekoru",
      "galibiyet/yenilmezlik",
      "kulüp efsaneleri",
      "şöhret",
      "emekli profil",
      "kariyer geçmişi",
      "önemli olay arşivi"
    ],
    "gate": "Arşiv sınırlı ve kalıcı; ödül kriterleri açık; eski sezon verisi değişmez."
  },
  {
    "id": "club-ai",
    "title": "Kulüp yapay zekâsı",
    "group": "Yapay zekâ",
    "page": "world",
    "state": "partial",
    "scope": [
      "Kadro",
      "mevki ihtiyacı",
      "yaş/maaş",
      "genç yatırım",
      "satış/koruma",
      "sözleşme/Bosman/kiralama",
      "altyapı",
      "rotasyon/turnuva",
      "taktik uyum",
      "menajer",
      "mali kriz",
      "uzun strateji",
      "kulüp felsefesi",
      "transfer rekabeti",
      "eşit kurallar"
    ],
    "gate": "Oyuncu ve NPC işlemleri aynı temel kısıtlara uyar; uzun vadeli kalite ve mali denge ölçülür."
  },
  {
    "id": "assistant",
    "title": "Akıllı asistan",
    "group": "Yapay zekâ",
    "page": "operations",
    "state": "partial",
    "scope": [
      "Doğal dil",
      "kadro güçlü/zayıf",
      "satış/transfer tavsiyesi",
      "rakip taktik",
      "değişiklik",
      "gelişim",
      "yenileme",
      "haftalık/aylık rapor",
      "onayla uygulama",
      "gerekçe",
      "gerçek oyun verileri"
    ],
    "gate": "Harici servissiz kurallı asistan; tavsiye gerçek kadro verisine dayanır, izinsiz karar yok."
  },
  {
    "id": "shared",
    "title": "Ortak kariyer",
    "group": "Çevrimiçi ve modlar",
    "page": null,
    "state": "partial",
    "scope": [
      "Davet/oda",
      "ikiden fazla oyuncu",
      "aynı/farklı lig",
      "eşzamanlı yönetim",
      "hazır olma",
      "haftalar",
      "transfer/kiralama",
      "ortak tablo/kupa",
      "kullanıcılar arası canlı maç",
      "yönetici",
      "ayrılma/dönüş",
      "AI devralma",
      "çatışma/yeniden bağlanma",
      "hile güvenliği",
      "solo mekanik eşliği"
    ],
    "gate": "Gerçek Firebase emülatörü ve çok istemcili test; sunucu tarafı güven sınırı açıkça belirtilir."
  },
  {
    "id": "modes",
    "title": "Oyun modları",
    "group": "Çevrimiçi ve modlar",
    "page": "settings",
    "state": "partial",
    "scope": [
      "Klasik kulüp kariyeri",
      "İşsiz başlangıç kariyeri",
      "Gerçekçi ve sıkı kurallar",
      "Hızlı ve otomasyonlu kariyer",
      "Serbest özelleştirilebilir kariyer",
      "Altyapı yetiştirme meydan okuması",
      "Mali ve sportif krizden kulübü kurtarma",
      "Milli takım kariyeri",
      "Ortak çevrimiçi kariyer",
      "Özel dünya ve kurallar",
      "Doğrulanmış/lisanslı verilerle tarihsel kariyer"
    ],
    "gate": "Her mod farklı kurallarını açıklar; kayıt açılışı ve uzun simülasyon doğrulanır."
  },
  {
    "id": "visual",
    "title": "Görsel kimlik",
    "group": "Tasarım ve deneyim",
    "page": "home",
    "state": "partial",
    "scope": [
      "Logo/marka",
      "palet/tipografi",
      "koyu/açık/alternatif ve kulüp renkleri",
      "lisanslı arma/bayrak/portre veya avatar",
      "forma/kupa/stadyum",
      "ikon/grafik",
      "geçiş/başarı animasyonu",
      "sezon sunumu",
      "tablolar/profiller",
      "özelleştirilebilir panel"
    ],
    "gate": "320–1440 px görünüm, tutarlı tasarım, lisans kayıtları; gerçek cihaz incelemesi."
  },
  {
    "id": "ux",
    "title": "Kullanılabilirlik ve erişilebilirlik",
    "group": "Tasarım ve deneyim",
    "page": "operations",
    "state": "partial",
    "scope": [
      "Navigasyon/masaüstü/mobil/tablet",
      "kısayol/evrensel arama/son bakılan/favori",
      "geri-ileri",
      "dış tıklama/ESC/kapat",
      "tek silme onayı",
      "bildirim/hata/başarı",
      "filtre/sütun",
      "yazı boyutu/renk körlüğü/klavye/dokunmatik",
      "TR/EN",
      "para/sayı",
      "yardım/öğretici"
    ],
    "gate": "Fare, dokunmatik ve klavye akışları; kontrast, ekran taşması, odak ve işlem hataları test edilir."
  },
  {
    "id": "dashboard",
    "title": "Ana kontrol paneli",
    "group": "Tasarım ve deneyim",
    "page": "home",
    "state": "partial",
    "scope": [
      "Sonraki maç/sıra/bütçe/maaş/kondisyon/moral",
      "sonuç/sakat/ceza",
      "sözleşme",
      "transfer teklifi",
      "gözlem raporu",
      "yönetim hedefi",
      "haber",
      "haftalık rapor",
      "hızlı işlemler"
    ],
    "gate": "Ana göstergeler gerçek oyun durumuna bağlı, salt okunur gezinme kaydı değiştirmez."
  },
  {
    "id": "audio",
    "title": "Ses ve atmosfer",
    "group": "Tasarım ve deneyim",
    "page": null,
    "state": "planned",
    "scope": [
      "Özgün/lisanslı menü müziği",
      "etkileşim",
      "stadyum",
      "düdük/gol/sonuç/kupa",
      "ayrı müzik/efekt sesleri",
      "sessiz mod"
    ],
    "gate": "Otomatik ses yok; kullanıcı izni ve lisans; ayarlar cihazda korunur."
  },
  {
    "id": "saves",
    "title": "Kariyer kayıtları",
    "group": "Teknik temel",
    "page": "settings",
    "state": "partial",
    "scope": [
      "Google/hesap",
      "yuvalar/adlandırma/kopya",
      "otomatik/manuel/sıklık",
      "bulut/cihaz eşitleme",
      "son kayıt",
      "offline yerel",
      "çatışma",
      "geri yükleme",
      "içe/dışa",
      "tek onay silme/tombstone",
      "bozuk kayıt/bütünlük",
      "eski sürüm",
      "güncelleme koruması",
      "sıkıştırma",
      "yedek politikası"
    ],
    "gate": "İki cihaz ve gerçekçi depolama sınırı; silme onayı ve stale yazma koruması; kurtarma testi."
  },
  {
    "id": "performance",
    "title": "Performans",
    "group": "Teknik temel",
    "page": "settings",
    "state": "partial",
    "scope": [
      "Açılış/oluşturma",
      "büyük veri ve gerektiğinde yükleme",
      "indeks/arama",
      "simülasyon",
      "worker",
      "donma önleme",
      "çok hafta/tarihe kadar",
      "duraklama",
      "ilerleme",
      "bellek/çizim",
      "düşük donanım/pil",
      "istek/bulut maliyeti",
      "10/20/50 sezon",
      "gerçek cihaz ölçümü"
    ],
    "gate": "Ölçülebilir süre/bellek bütçesi; 50 sezon stres testi; düşük cihaz deneyi."
  },
  {
    "id": "platform",
    "title": "Platform desteği",
    "group": "Teknik temel",
    "page": "settings",
    "state": "partial",
    "scope": [
      "Chrome/Brave/Firefox/Edge/Safari",
      "Android/iOS/Windows/macOS",
      "PWA",
      "ana ekran",
      "tam ekran",
      "çevrimdışı solo",
      "cihaz geçişi",
      "isteğe bağlı native"
    ],
    "gate": "Tarayıcı ve cihaz matrisi; offline sınırı; erişilebilir dokunmatik arayüz."
  },
  {
    "id": "security-release",
    "title": "Güvenlik ve yayın",
    "group": "Teknik temel",
    "page": "settings",
    "state": "partial",
    "scope": [
      "Hesap izolasyonu",
      "Firebase kuralı",
      "yetkisiz erişim",
      "sunucu komut doğrulama",
      "transfer/finans geçerliliği",
      "XSS",
      "anahtarlar",
      "statik/birim/entegrasyon/tarayıcı/mobil/emülatör/uzun sezon/regresyon",
      "test-canlı ayrımı",
      "sürüm/not",
      "canlı doğrulama/rollback",
      "proje belgesi",
      "hata bildirme",
      "kota/maliyet",
      "lisans"
    ],
    "gate": "Tam aday commit testleri, Hosting doğrulaması ve kurtarma planı; gerçek backend sınırları açıklanır."
  },
  {
    "id": "acceptance",
    "title": "Tamamlanma kriterleri",
    "group": "Teknik temel",
    "page": "operations",
    "state": "gate",
    "scope": [
      "50 sezon",
      "kayıt güvenliği",
      "sürdürülebilir ekonomi/nüfus",
      "maç dağılımı",
      "ihtiyaç odaklı AI",
      "otomatik kadro",
      "kullanım kolaylığı",
      "görsel tutarlılık",
      "mobil",
      "ortak güvenlik",
      "performans",
      "kayıt uyumluluğu",
      "doğrulanmış yayın"
    ],
    "gate": "Her kapsam maddesi ayrı kanıtla değerlendirilir; plan veya kod tek başına tamamlandı sayılmaz."
  }
].map(x=>Object.freeze({...x,scope:Object.freeze(x.scope)})));
const fdFoundationVersion=1,fdFoundationHistoryLimit=104;
const fdFoundationNum=(x,fallback=0)=>Number.isFinite(x)?x:fallback;
function fdFoundationState(state){
 const x=state?.fdFoundation;
 return x&&x.version===fdFoundationVersion&&Array.isArray(x.reports)?x:null;
}
function fdFoundationSummary(team,club,manager,year,week){
 const num=fdFoundationNum,n=team.length;
 const mean=k=>n?Math.round(team.reduce((sum,p)=>sum+num(p[k]),0)/n):0;
 const expiring=team.filter(p=>Number.isFinite(p.contract)&&p.contract<=1);
 const young=team.filter(p=>p.age<=23);
 return {year,week,club:club?.id||0,players:n,fitness:mean('fitness'),morale:mean('morale'),injured:team.filter(p=>p.injury>0).length,
 tired:team.filter(p=>!p.injury&&p.fitness<75).length,expiring:expiring.length,young:young.length,
 cash:num(club?.cash),budget:num(club?.budget),debt:num(club?.debt),revenue:num(club?.revenue),payroll:team.reduce((n,p)=>n+Math.max(0,num(p.wage))*12,0)+(club?.id&&club.id===manager?.club?Math.max(0,num(manager.salary))*12:0),
 points:num(club?.stats?.pts),games:num(club?.stats?.p),wins:num(club?.stats?.w),
 wealth:num(manager?.cash)+num(manager?.savings)+(Array.isArray(manager?.assets)?manager.assets.reduce((n,a)=>n+num(a.value),0):0)};
}
function fdFoundationStore(state,report){
 if(!state||state.fdShared||!report||!Number.isInteger(report.year)||!Number.isInteger(report.week)||report.week<1||report.week>52)return false;
 const old=fdFoundationState(state);
 if(state.fdFoundation&&!old)return false; // never overwrite a future or incompatible schema
 const rows=(old?.reports||[]).filter(r=>r.year!==report.year||r.week!==report.week);
 state.fdFoundation={...old,version:fdFoundationVersion,reports:[...rows,report].slice(-fdFoundationHistoryLimit)};
 return true;
}
function fdFoundationOnWeek(){
 if(!S||S.fdShared)return;
 const c=me();fdFoundationStore(S,fdFoundationSummary(c?roster(c.id):[],c,S.manager,S.year,S.week));
}
function fdFoundationNeeds(team,slots){
 const rows=[];
 for(const pos of new Set(slots)){
  const target=slots.filter(x=>x===pos).length+1,available=team.filter(p=>p.pos===pos&&!p.injury),total=team.filter(p=>p.pos===pos).length;
  rows.push({pos,target,total,available,gap:Math.max(0,target-total),unavailable:total-available});
 }
 return rows.sort((a,b)=>b.gap-a.gap||b.unavailable-a.unavailable||a.pos.localeCompare(b.pos));
}
function fdFoundationAlerts(summary,team,club){
 const alerts=[];
 if(!club)return [{level:'info',title:'Kulüp sözleşmen yok',detail:'İş tekliflerini menajer merkezinden değerlendir.',page:'personal'}];
 if(club.ban)alerts.push({level:'critical',title:'Transfer yasağı',detail:club.ban+' hafta kaldı.',page:'finance'});
 if(summary.cash<summary.revenue*.08)alerts.push({level:'critical',title:'Nakit rezervi düşük',detail:'Transfer ve yatırım öncesinde maliyeyi kontrol et.',page:'finance'});
 if(summary.payroll>summary.revenue*.7)alerts.push({level:'critical',title:'Maaş yükü yüksek',detail:'Yıllık kadro maaşı temel gelirin %70 üstünde.',page:'finance'});
 if(summary.expiring)alerts.push({level:'important',title:summary.expiring+' oyuncunun sözleşmesi sona yaklaşıyor',detail:team.filter(p=>p.contract<=1).sort((a,b)=>b.ability-a.ability).slice(0,4).map(p=>p.name).join(', '),page:'deals'});
 if(summary.injured||summary.tired)alerts.push({level:'important',title:summary.injured+' sakat, '+summary.tired+' yorgun oyuncu',detail:'Sağlık raporu ve rotasyon kontrolü.',page:'training'});
 const unhappy=team.filter(p=>typeof fdRoleStatus==='function'&&fdRoleStatus(p)?.unhappy);
 if(unhappy.length)alerts.push({level:'important',title:unhappy.length+' forma süresi şikâyeti',detail:unhappy.slice(0,4).map(p=>p.name).join(', '),page:'staff'});
 if(!alerts.length)alerts.push({level:'info',title:'Acil uyarı yok',detail:'Kadro, maliye ve antrenman raporlarını düzenli izle.',page:'squad'});
 return alerts;
}
function fdFoundationSearch(players,clubs,query){
 const q=fdMarketNameKey(query);
 if(q.length<2)return {players:[],clubs:[]};
 const rank=name=>{const k=fdMarketNameKey(name);return k===q?0:k.startsWith(q)?1:2};
 const match=name=>fdMarketNameMatches(name,q);
 return {players:players.filter(p=>match(p.name)).sort((a,b)=>rank(a.name)-rank(b.name)||b.ability-a.ability||a.id-b.id).slice(0,12),
 clubs:clubs.filter(c=>match(c.name)).sort((a,b)=>rank(a.name)-rank(b.name)||b.rep-a.rep||a.id-b.id).slice(0,8)};
}
let fdFoundationTab='overview',fdFoundationQuery='',fdFoundationFilter='';
function fdFoundationResetUI(){fdFoundationTab='overview';fdFoundationQuery='';fdFoundationFilter='';fdMegaCompareIds=[];if(typeof fdScoutArchiveFilter!=='undefined')fdScoutArchiveFilter='all';if(typeof fdShortlistView!=='undefined')fdShortlistView={position:'',maxAge:0,sort:'ability'}}
function fdFoundationSetTab(value){if(!['overview','history','search','compare','sporting','academy','scope'].includes(value))return;fdFoundationTab=value;render()}
function fdFoundationFind(form){fdFoundationQuery=String(form.elements.namedItem('q')?.value||'').slice(0,120);render()}
function fdFoundationFilterScope(form){fdFoundationFilter=String(form.elements.namedItem('q')?.value||'').slice(0,120);render()}
function fdFoundationOpen(id){const entry=fdFoundationSystems.find(x=>x.id===id);if(entry?.page&&nav.some(x=>x[0]===entry.page)){go(entry.page);return}}
function fdFoundationControl(key,value){
 if(!S||S.fdShared||!me()||S.manager.retired)return;
 if(key==='mode'&&Object.hasOwn(modes,value)){setMode(value);return}
 if(key==='training'&&['off','balanced','development'].includes(value)){fdSetDelegation(value);return}
 if(key==='subs'&&typeof value==='boolean'){S.subAuto=value;commit('Oyuncu değişikliği tercihi kaydedildi.');return}
 if(key==='bench'&&typeof value==='boolean'){S.benchGK=value;commit('Yedek kaleci tercihi kaydedildi.');return}
}
function fdFoundationAction(page,label){return '<button type="button" onclick="go(\''+page+'\')">'+esc(label)+'</button>'}
function fdFinanceScenario(base,c,scenario){
 const {incomePct,wagePct,fee}=scenario;
 if(!base||!c||![base.total,base.costs,base.installments,base.payroll,c.cash,c.revenue,c.budget,base.reserve,incomePct,wagePct,fee].every(Number.isFinite)||incomePct< -50||incomePct>50||wagePct< -30||wagePct>50||fee<0||fee>1e9)return null;
 const income=base.total*(1+incomePct/100),payroll=base.payroll*(1+wagePct/100),costs=base.costs-base.payroll+payroll,net=income-costs-base.installments-fee,endCash=c.cash+net,reserve=Math.max(c.revenue*.12,(costs+base.installments)/52*6);
 return {income,payroll,costs,net,endCash,reserve,headroom:endCash-reserve,immediate:fee<=c.budget&&fee<=c.cash&&c.cash-fee>=base.reserve,wageRatio:(payroll+(base.loan||0))/Math.max(1,c.revenue)};
}
function fdFinanceScenarioBase(c){const o=fdEconomyObligations(c,S.fdDeals,playerById);return fdEconomyForecast(c,salaryTotal(c),(c.fdStaff||[]).reduce((n,p)=>n+p.wage*12,0),o.loan,o.installments)}
function fdFinanceScenarioHTML(q){return q?'<div class="cards">'+metric('12 ay net',money(q.net),q.net<0?'bad':'good')+metric('Tahmini dönem sonu nakit',money(q.endCash))+metric('Rezerv üzeri',money(q.headroom),q.headroom<0?'bad':'good')+metric('Maaş / temel gelir',Math.round(q.wageRatio*100)+'%',q.wageRatio>.7?'bad':'good')+'</div><p>'+(q.immediate?'Peşin bedel mevcut bütçe ve rezerv sınırına uygun.':'Peşin bedel mevcut bütçe veya nakit rezervini aşıyor.')+'</p>':'<p>Geçerli senaryo değerleri gir.</p>'}
function fdFinanceScenarioUpdate(form){
 const c=me(),out=$('fdFinanceScenarioResult');if(!c||!out||S.fdShared)return;
 const v=k=>Number(form.elements.namedItem(k)?.value);out.innerHTML=fdFinanceScenarioHTML(fdFinanceScenario(fdFinanceScenarioBase(c),c,{incomePct:v('income'),wagePct:v('wage'),fee:v('fee')*1e6}));
}
function fdFinanceScenarioPanel(c){
 if(!c||S.fdShared)return '';
 return '<section class="card" id="fdFinanceScenario"><div class="fd-kicker">MALİ PLANLAMA</div><h3>Bütçe senaryosu</h3><p class="muted">Varsayımsal gelir, maaş ve peşin transfer harcamasını dene. Hiçbir bütçe veya oyuncu değişmez. Otomatik borç ödemeleri ve yeni transfer gelirleri dahil değildir.</p><form class="toolbar" oninput="fdFinanceScenarioUpdate(this)" onsubmit="event.preventDefault();fdFinanceScenarioUpdate(this)"><label>Gelir değişimi (%) <input name="income" type="number" min="-50" max="50" value="0"></label><label>Maaş değişimi (%) <input name="wage" type="number" min="-30" max="50" value="0"></label><label>Peşin transfer (M €) <input name="fee" type="number" min="0" max="1000" step=".1" value="0"></label><button type="submit">Senaryoyu hesapla</button></form><div id="fdFinanceScenarioResult" role="status">'+fdFinanceScenarioHTML(fdFinanceScenario(fdFinanceScenarioBase(c),c,{incomePct:0,wagePct:0,fee:0}))+'</div></section>';
}
function fdFinanceLedgerRows(ledger){
 const entries=Object.entries(ledger||{}).filter(([,v])=>Number.isFinite(v)),income=entries.filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]),expense=entries.filter(([,v])=>v<0).sort((a,b)=>a[1]-b[1]),sum=rows=>rows.reduce((n,[,v])=>n+v,0);
 return {income,expense,inflow:sum(income),outflow:-sum(expense),net:sum(entries)};
}
function fdFinanceLedgerPanel(c){
 if(!c||S.fdShared)return '';const q=fdFinanceLedgerRows(c.ledger);
 const bars=(rows,total)=>rows.slice(0,6).map(([k,v])=>'<div class="fd-ledger-row"><span>'+esc(k)+'</span><strong>'+money(Math.abs(v))+'</strong><progress max="100" value="'+(total?Math.abs(v)/total*100:0)+'"></progress></div>').join('')||'<p>Henüz kayıt yok.</p>';
 return '<section class="card" id="fdFinanceLedger"><h3>Sezon nakit hareketleri</h3><p class="muted">Mevcut muhasebe kayıtlarının toplamı. Borçlanma gibi finansman hareketleri de içerir; faaliyet kârı değildir.</p><div class="cards">'+metric('Girişler',money(q.inflow))+metric('Çıkışlar',money(q.outflow))+metric('Net hareket',money(q.net))+'</div><div class="fd-foundation-grid"><div><h4>Başlıca girişler</h4>'+bars(q.income,q.inflow)+'</div><div><h4>Başlıca çıkışlar</h4>'+bars(q.expense,q.outflow)+'</div></div></section>';
}
function fdPreparationPanel(c){
 if(!c||S.fdShared)return '';
 const team=roster(c.id),slots=formationMap[S.formation]||POS,line=choose(c,S.mode,S.formation,true),bench=chooseBench(c,line,S.mode),active=line.map(playerById).filter(Boolean),ready=team.filter(fdReady),missing=slots.filter((pos,i)=>!line[i]||!fdReady(playerById(line[i]))),fatigue=active.filter(p=>p.fitness<70),cover=fdBenchCoverage(slots,bench,playerById,fit).filter(r=>r.viable===0&&r.pos!=='GK'),strong=ready.slice().sort((a,b)=>b.ability-a.ability||a.id-b.id).slice(0,3),pair=nextRound(c),rival=pair&&club(pair.find(id=>id!==c.id)),reasons=[];
 if(missing.length)reasons.push('Boş veya uygun olmayan mevki: '+missing.join(', '));
 if(fatigue.length)reasons.push('Yorgun ilk 11 oyuncuları: '+fatigue.map(p=>p.name).join(', '));
 if(cover.length)reasons.push('Yedek alternatifi olmayan mevkiler: '+cover.map(r=>r.pos).join(', '));
 return '<section class="card fd-preparation" id="fdPreparation"><div class="fd-kicker">MAÇ HAZIRLIĞI</div><h3>'+(rival?esc(c.name+' – '+rival.name):'Sonraki lig maçı bulunamadı')+'</h3><div class="cards">'+metric('Hazır futbolcu',ready.length)+metric('İlk 11 kondisyonu',active.length?Math.round(active.reduce((n,p)=>n+p.fitness,0)/active.length)+'%':'—')+metric('Eksik mevki',missing.length)+'</div><p><b>Hazır öne çıkanlar:</b> '+(strong.map(p=>esc(p.name)).join(', ')||'—')+'</p>'+(reasons.length?'<ul>'+reasons.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul>':'<p>Bu ölçütlere göre belirgin kadro sorunu yok.</p>')+'<div class="toolbar">'+fdFoundationAction('squad','Kadroyu incele')+fdFoundationAction('roles','Taktiği incele')+fdFoundationAction('training','Antrenmanı incele')+'</div></section>';
}
function fdFoundationOverview(c){
 const team=c?roster(c.id):[],q=fdFoundationSummary(team,c,S.manager,S.year,S.week),alerts=fdFoundationAlerts(q,team,c);
 const body='<div class="cards">'+metric('Kadro',q.players)+metric('Hazır kondisyon','%'+q.fitness)+metric('Moral','%'+q.morale)+metric('Son sözleşme yılı',q.expiring)+'</div><div class="fd-foundation-grid"><section class="card"><h3>Öncelikli gündem</h3>'+alerts.map(a=>'<div class="fd-foundation-alert"><div><strong>'+esc(a.title)+'</strong><p>'+esc(a.detail)+'</p></div>'+fdFoundationAction(a.page,'Aç')+'</div>').join('')+'</section><section class="card"><h3>Hızlı görev dağılımı</h3>'+(c?'<label>Kadro seçimi <select onchange="fdFoundationControl(\'mode\',this.value)">'+Object.entries(modes).map(([k,t])=>'<option value="'+esc(k)+'" '+(S.mode===k?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><label>Antrenman <select onchange="fdFoundationControl(\'training\',this.value)">'+[['off','Menajer'],['balanced','Ekip · dengeli'],['development','Ekip · genç gelişimi']].map(([k,t])=>'<option value="'+k+'" '+((c.fdTraining?.delegation||'off')===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label><input type="checkbox" '+(S.subAuto?'checked':'')+' onchange="fdFoundationControl(\'subs\',this.checked)"> Akıllı maç içi değişiklik</label><label><input type="checkbox" '+(S.benchGK!==false?'checked':'')+' onchange="fdFoundationControl(\'bench\',this.checked)"> Yedek kaleci</label><p class="muted">Transferler, satışlar ve sözleşmeler menajerin onayında kalır. Buradaki ayarlar mevcut motoru doğrudan kullanır.</p>':'<p>Görev devri için bir kulüp yönetmelisin.</p>')+'</section></div>';
 if(!c)return body;
 const needs=fdFoundationNeeds(team,formationMap[S.formation]||POS),o=fdEconomyObligations(c,S.fdDeals,playerById),finance=fdEconomyForecast(c,q.payroll,(c.fdStaff||[]).reduce((n,p)=>n+p.wage*12,0),o.loan,o.installments);
 return body+'<div class="fd-foundation-grid"><section class="card"><h3>Mevki derinliği</h3><p class="muted">Doğal mevki, ilk 11 yuvaları + bir yedek hedefi; çok mevkili uyumu göstermez.</p>'+table(['Mevki','Hazır','Toplam','Hedef','Eksik'],needs.map(n=>({cells:[esc(n.pos),n.available,n.total,n.target,n.gap]})))+fdFoundationAction('market','Transfer merkezini aç')+'</section><section class="card"><h3>Mali erken uyarı</h3><div class="cards">'+metric('Nakit',money(q.cash))+metric('Maaş / gelir','%'+Math.round(q.payroll/Math.max(1,q.revenue)*100))+metric('Borç',money(q.debt))+metric('İşletme tahmini',money(finance.net))+'</div><p class="muted">İşletme tahmini mevcut transfer taksitlerini ve kiralık maaş payını içerir; gelecekteki transferler hariç.</p>'+fdFoundationAction('finance','Mali rapor')+'</section></div>';
}
function fdFoundationHistory(){
 const rows=fdFoundationState(S)?.reports||[];
 return '<section class="card"><h3>Haftalık kariyer arşivi</h3><p>İlerletilen her tamamlanmış haftanın sonunda en fazla '+fdFoundationHistoryLimit+' özet saklanır. Eski haftalara geriye dönük veri uydurulmaz. Kulüp değişiminde önceki kulüp kayıtları korunur.</p>'+fdEliteHistoryCharts(rows,me())+table(['Sezon / hafta','Kulüp','Puan','Kond.','Moral','Sakat','Nakit','Borç','Servet'],rows.slice().reverse().map(x=>({cells:[x.year+' / '+x.week,esc(club(x.club)?.name||'İşsiz'),x.points,'%'+x.fitness,'%'+x.morale,x.injured,money(x.cash),money(x.debt),money(x.wealth)]})))+'</section>';
}
function fdFoundationSearchPage(){
 const q=fdFoundationSearch(S.players,S.clubs,fdFoundationQuery);
 return '<section class="card"><h3>Dünya genelinde arama</h3><form onsubmit="event.preventDefault();fdFoundationFind(this)" class="toolbar"><label>Futbolcu veya kulüp <input name="q" maxlength="120" value="'+esc(fdFoundationQuery)+'" placeholder="En az 2 karakter"></label><button type="submit" class="primary">Bul</button></form><p class="muted">Aksan ve kelime sırası toleranslı arama. En çok 12 futbolcu, 8 kulüp.</p><h4>Futbolcular</h4>'+table(['Oyuncu','Kulüp','Mevki','Yaş'],q.players.map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(club(p.club)?.name||'Serbest'),esc(p.pos),p.age]})))+'<h4>Kulüpler</h4>'+table(['Kulüp','Ülke','İtibar'],q.clubs.map(c=>({cells:['<button onclick="fdClubProfile('+c.id+')">'+esc(c.name)+'</button>',esc(c.country),c.rep]})))+'</section>';
}
function fdFoundationScopePage(){
 const key=fdMarketNameKey(fdFoundationFilter),rows=fdFoundationSystems.filter(x=>!key||fdMarketNameMatches([x.title,x.group,...x.scope].join(' '),key));
 return '<section class="card"><h3>41 sistem · Ana geliştirme planı</h3><p class="muted">Bu katalog hedef kapsamı gösterir. Her maddenin kalıcı kimliği vardır; ses kullanıcı isteğiyle kapsam dışıdır. “Kısmi altyapı” tüm maddelerin tamamlandığı anlamına gelmez. Her sistem ayrı kabul testine ihtiyaç duyar.</p><form class="toolbar" onsubmit="event.preventDefault();fdFoundationFilterScope(this)"><label>Sistem veya özellik <input name="q" maxlength="120" value="'+esc(fdFoundationFilter)+'"></label><button type="submit">Filtrele</button></form><p>'+rows.length+' / '+fdFoundationSystems.length+' sistem</p>'+rows.map(x=>'<details class="fd-foundation-system"><summary><strong>'+esc(x.title)+'</strong> <small>'+esc(x.state==='planned'?'Planlandı':x.state==='gate'?'Kabul kriteri':'Kısmi altyapı')+'</small></summary><p class="muted">'+esc(x.group)+'</p><ul>'+x.scope.map((t,i)=>'<li><small>'+esc(x.id+'-'+String(i+1).padStart(2,'0'))+'</small> · '+esc(t)+(x.id==='audio'?' · Kapsam dışı':'')+'</li>').join('')+'</ul><p><strong>Kabul koşulu:</strong> '+esc(x.gate)+'</p>'+(x.page?'<button onclick="fdFoundationOpen(\''+x.id+'\')">İlgili ekranı aç</button>':'<p>Henüz ayrı bir oynanabilir ekran yok.</p>')+'</details>').join('')+'</section>';
}
function fdFoundationPage(){
 return '<h2>Menajer gündemi</h2><p class="muted">Kulübün gerçek oyun verileri, görev ayarları, dünya araması ve haftalık gelişim arşivi.</p><div class="toolbar fd-foundation-tabs">'+[['overview','Gündem'],['history','Haftalık arşiv'],['search','Dünya araması'],['compare','Karşılaştırma'],['sporting','Sportif direktör'],['academy','Gelişim ligi'],['scope','Ana plan']].map(([k,t])=>'<button class="'+(fdFoundationTab===k?'primary':'')+'" onclick="fdFoundationSetTab(\''+k+'\')">'+t+'</button>').join('')+'</div>'+({overview:()=>fdFoundationOverview(me())+fdMegaBatchPanel(),history:()=>fdFoundationHistory()+fdMegaSeasonPanel(),search:fdFoundationSearchPage,compare:fdMegaComparePage,sporting:()=>fdSportAnalysisPanel(me())+fdSportScoutPanel(me())+fdSportInboxPanel(me())+fdSportAcademyPanel(me()),academy:()=>fdDevPage(me()),scope:fdFoundationScopePage}[fdFoundationTab]||(()=>fdFoundationOverview(me())))();
}

/* Optional solo career extension, v1. No parallel finance ledger. */
function fdMegaState(s,create=false){
 if(!s||s.fdShared)return null;
 if(s.fdMega)return s.fdMega.version===1&&s.fdMega.clubs&&Array.isArray(s.fdMega.clauses)&&Array.isArray(s.fdMega.settlements)&&Array.isArray(s.fdMega.seasons)?s.fdMega:null;
 return create?(s.fdMega={version:1,clubs:{},clauses:[],settlements:[],seasons:[]}):null;
}
function fdMegaClub(s,id,create=false){
 const x=fdMegaState(s,create);if(!x||!Number.isSafeInteger(id)||id<=0)return null;
 return x.clubs[id]||(create?(x.clubs[id]={templates:[],excluded:[]}):null);
}
function fdMegaEligible(c,p,honor){return !honor||!S||S.fdShared||c.id!==S.manager.club||!(fdMegaClub(S,c.id)?.excluded||[]).includes(p.id)}
function fdMegaCleanSlots(slots,positions,team,excluded=[],ready=()=>true,fitFor=()=>1){
 const byId=new Map(team.map(p=>[p.id,p])),used=new Set();return positions.map((pos,i)=>{const p=byId.get(slots?.[i]);if(!p||used.has(p.id)||excluded.includes(p.id)||!ready(p)||fitFor(pos,p)<=0)return null;used.add(p.id);return p.id});
}
function fdMegaTemplateStore(x,t){
 if(!x||!t||!Array.isArray(x.templates)||!Number.isInteger(t.slot)||t.slot<1||t.slot>4||typeof t.name!=='string'||!t.name.trim()||!Array.isArray(t.line)||t.line.length!==11)return false;
 x.templates=x.templates.filter(q=>q.slot!==t.slot).concat({...t,name:t.name.trim().slice(0,40),line:t.line.slice()}).sort((a,b)=>a.slot-b.slot);return true;
}
function fdTemplateRoleSnapshot(conf,positions,formation,team,clubId){
 const slots={};positions.forEach((pos,i)=>{const q=conf?.slots?.[formation]?.[i];if(q&&fdRoleDefs[q.role]?.pos.includes(pos)&&['defend','support','attack'].includes(q.duty))slots[i]={role:q.role,duty:q.duty}});
 const allowed={build:['short','mixed','direct'],line:['deep','normal','high'],tackle:['easy','normal','hard']},defaults={build:'mixed',line:'normal',tackle:'normal'},settings=Object.fromEntries(Object.entries(allowed).map(([k,v])=>[k,v.includes(conf?.team?.[k])?conf.team[k]:defaults[k]])),setpieces={},priorities={};
 for(const k of fdPriorityKeys){const list=fdPriorityNormalize(conf?.priorities?.[k]||[conf?.setpieces?.[k]].filter(Boolean),team,clubId,k);if(list.length)setpieces[k]=list[0];if(Array.isArray(conf?.priorities?.[k]))priorities[k]=list}
 return {slots,team:settings,setpieces,priorities};
}
function fdMegaSaveTemplate(slot){
 const c=me();if(!c||S.fdShared||S.manager.retired)return;const name=String($('fdMegaTemplateName')?.value||'').trim();if(!name){message='Şablona ad ver.';render();return}
 const x=fdMegaClub(S,c.id,true);if(x?.templates.some(t=>t.slot===slot)&&!confirm('Şablonun üzerine yazılsın mı?'))return;
 if(fdMegaTemplateStore(x,{slot,name,formation:S.formation,mode:S.mode,tactic:S.tactic,line:choose(c,S.mode,S.formation,true),manual:!!S.manualXI,manualSlots:S.manualXI?.slots.slice()||null,benchGK:S.benchGK!==false,subAuto:!!S.subAuto,instructions:{...S.fdInstructions},roleSnapshot:fdTemplateRoleSnapshot(c.fdTacticalRoles,formationMap[S.formation],S.formation,roster(c.id),c.id)}))commit('Kadro şablonu kaydedildi.');
}
function fdMegaTemplatePreview(slot){
 const c=me(),x=c&&fdMegaClub(S,c.id),t=x?.templates.find(t=>t.slot===slot);if(!c||!t||S.fdShared||!Object.hasOwn(formationMap,t.formation)||!Object.hasOwn(modes,t.mode)||fdEliteBlocked())return;
 const positions=formationMap[t.formation],line=t.manual?fdMegaCleanSlots(Array.isArray(t.manualSlots)?t.manualSlots:t.line,positions,roster(c.id),x.excluded||[],fdReady,fit):choose(c,t.mode,t.formation,true,true);
 showModal('<h2>'+esc(t.name)+' · Şablon önizleme</h2><p>'+esc(t.formation)+' · '+esc(modes[t.mode])+' · '+(t.manual?'Geçerli manuel tercihler; diğer mevkiler uygulamada otomatik doldurulur.':'Güncel otomatik kadro; kayıtlı futbolculara kilitli değildir.')+'</p>'+table(['Mevki','Oyuncu','Uyum'],positions.map((pos,i)=>{const p=playerById(line[i]);return {cells:[esc(pos),esc(p?.name||'Otomatik / boş'),p?Math.round(fit(pos,p)*100)+'%':'—']}}))+'<div class="toolbar"><button onclick="fdMegaApplyPreview('+slot+')">Şablonu uygula</button><button onclick="closeModal()">Kapat</button></div>');
}
function fdMegaApplyPreview(slot){if(!confirm('Mevcut diziliş, strateji ve manuel tercihler kayıtlı şablonla değişsin mi?'))return;closeModal();fdMegaLoadTemplate(slot)}
function fdMegaDeleteTemplate(slot){
 const c=me(),x=c&&fdMegaClub(S,c.id);if(!c||!x||S.fdShared||S.manager.retired||fdEliteBlocked()||!x.templates.some(t=>t.slot===slot)||!confirm('Bu kadro şablonu silinsin mi? Mevcut kadro değişmez.'))return;
 x.templates=x.templates.filter(t=>t.slot!==slot);commit('Kadro şablonu silindi.');
}
function fdMegaLoadTemplate(slot){
 const c=me(),x=c&&fdMegaClub(S,c.id),t=x?.templates.find(t=>t.slot===slot);if(!c||!t||S.fdShared||S.manager.retired||!Object.hasOwn(formationMap,t.formation)||!Object.hasOwn(modes,t.mode))return;
 S.formation=t.formation;S.mode=t.mode;S.tactic=['attack','balanced','defense'].includes(t.tactic)?t.tactic:'balanced';S.benchGK=!!t.benchGK;S.subAuto=!!t.subAuto;
 S.fdInstructions=Object.fromEntries(['press','tempo','width'].map(k=>[k,['low','normal','high'].includes(t.instructions?.[k])?t.instructions[k]:'normal']));
 if(t.roleSnapshot){const q=fdTemplateRoleSnapshot({slots:{[t.formation]:t.roleSnapshot.slots},team:t.roleSnapshot.team,setpieces:t.roleSnapshot.setpieces,priorities:t.roleSnapshot.priorities},formationMap[t.formation],t.formation,roster(c.id),c.id),conf=fdRoleConfig(c);conf.slots[t.formation]=q.slots;conf.team=q.team;conf.setpieces=q.setpieces;conf.priorities=q.priorities}
 delete S.manualXI;if(t.manual)S.manualXI={club:c.id,formation:S.formation,slots:fdMegaCleanSlots(Array.isArray(t.manualSlots)?t.manualSlots:t.line,formationMap[S.formation],roster(c.id),x.excluded||[],fdReady,fit)};
 autoLineup();commit('Şablon uygulandı; uygun olmayan futbolcular yeniden seçildi.');
}
function fdMegaExclude(id){
 const c=me(),p=playerById(id);if(!c||!p||p.club!==c.id||S.fdShared||S.manager.retired)return;
 const x=fdMegaClub(S,c.id,true);if(!x)return;const prev=x.excluded||[];
 if(prev.includes(id))x.excluded=prev.filter(v=>v!==id);
 else {const ready=roster(c.id).filter(q=>fdReady(q)&&!prev.includes(q.id)&&q.id!==id);
 if(ready.length<11||!ready.some(q=>q.pos==='GK')){message='Hazır 11 oyuncu ve kaleci korunmalı.';render();return}x.excluded=[...prev,id];p.locked=false}
 autoLineup();commit('Kadro dışı tercihi güncellendi.');
}
function fdMegaSquadPanel(c){
 if(!c||S.fdShared)return '';const x=fdMegaClub(S,c.id),excluded=x?.excluded||[];
 return '<section class="card"><h3>Kadro şablonları ve seçim kontrolü</h3><p>Otomatik şablonlar güncel kadroyu seçer; elle seçilenler uygun isimleri korur. Dört ayrı yuva. Yeni şablonlar rol, görev, takım talimatı ve duran top sıralarını da saklar. Eski şablonlarda bu bilgiler değiştirilmez.</p><label>Şablon adı <input id="fdMegaTemplateName" maxlength="40" placeholder="Avrupa ilk 11"></label>'+table(['Yuva','Kayıt','İşlem'],[1,2,3,4].map(slot=>{const t=x?.templates.find(t=>t.slot===slot);return {cells:[slot,t?esc(t.name)+' · '+esc(t.formation)+' · '+esc(modes[t.mode]):'Boş','<button onclick="fdMegaSaveTemplate('+slot+')">Şablonu kaydet</button> '+(t?'<button onclick="fdMegaLoadTemplate('+slot+')">Uygula</button> <button onclick="fdMegaTemplatePreview('+slot+')">Önizle</button> <button onclick="fdMegaDeleteTemplate('+slot+')">Şablonu sil</button>':'')]}}))+'<h4>Kadro dışı bırakma</h4><p>İlk 11 ve yedeklerden çıkarır. Sakatlık veya ceza sonrası eksik kadro oluşursa tercihleri gözden geçir.</p>'+table(['Oyuncu','Durum',''],roster(c.id).map(p=>({cells:[esc(p.name),excluded.includes(p.id)?'Kadro dışı':fdReady(p)?'Uygun':'Müsait değil','<button onclick="fdMegaExclude('+p.id+')">'+(excluded.includes(p.id)?'Geri al':'Kadro dışı bırak')+'</button>']})))+'</section>';
}
let fdMegaCompareIds=[];
function fdMegaCompareToggle(id){if(!playerById(id))return;if(fdMegaCompareIds.includes(id))fdMegaCompareIds=fdMegaCompareIds.filter(x=>x!==id);else if(fdMegaCompareIds.length<3)fdMegaCompareIds.push(id);else{message='En fazla üç oyuncu.';render();return}closeModal();go('operations');fdFoundationSetTab('compare')}
function fdMegaPer90(v,m){return Number.isFinite(v)&&Number.isFinite(m)&&m>=90?Math.round(v/m*9000)/100:null}
function fdMegaComparePage(){
 const ps=fdMegaCompareIds.map(playerById).filter(Boolean),metrics=[['Kulüp',p=>esc(club(p.club)?.name||'Serbest')],['Mevki',p=>esc(p.pos)],['Yaş',p=>p.age],['Yetenek',p=>p.ability],['Potansiyel',p=>p.potential],['Değer',p=>money(p.value)],['Maaş',p=>money(p.wage)],['Sözleşme',p=>fdContractMonths(p)+' ay'],['Kondisyon',p=>p.fitness+'%'],['Form',p=>p.form.toFixed(1)],['Dakika',p=>p.fdMinutes||0],['Gol / 90',p=>fdMegaPer90(p.goals,p.fdMinutes)??'—'],['Asist / 90',p=>fdMegaPer90(p.fdAssists||0,p.fdMinutes)??'—']];
 return '<section class="card"><h3>Futbolcu karşılaştırması</h3><p>Profilden veya dünya aramasından üç oyuncu seç. Güncel simülasyon verisi; 90 dakikadan az sürede oran yok.</p><button onclick="fdFoundationSetTab(\'search\')">Dünya araması</button> <button onclick="fdMegaCompareIds=[];render()">Temizle</button>'+(ps.length?table(['Ölçüt',...ps.map(p=>esc(p.name))],metrics.map(([n,fn])=>({cells:[n,...ps.map(fn)]})).concat([{cells:['İşlem',...ps.map(p=>'<button onclick="fdMegaCompareToggle('+p.id+')">Çıkar</button>')]}])):'<p>Henüz seçim yok.</p>')+'</section>';
}
const fdMegaProfileBefore=playerProfile;
playerProfile=function(id){fdMegaProfileBefore(id);const p=playerById(id);if(!p||!S||S.fdShared)return;$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Karşılaştırma ve performans</h3><p>Gol / 90: '+(fdMegaPer90(p.goals,p.fdMinutes)??'—')+' · Asist / 90: '+(fdMegaPer90(p.fdAssists||0,p.fdMinutes)??'—')+'</p><button onclick="fdMegaCompareToggle('+id+')">'+(fdMegaCompareIds.includes(id)?'Karşılaştırmadan çıkar':'Karşılaştırmaya ekle')+'</button></div>')};
function fdMegaAgent(p){
 const profiles=[['Kuzey Spor','Maaş odaklı',1.18,.06,'starter'],['Atlas Yönetim','Sportif kariyer',1.10,.035,'starter'],['Mavi Futbol','Uzun vadeli',1.08,.025,'rotation'],['Pera Temsil','Komisyon odaklı',1.12,.09,'rotation'],['Ufuk Spor','Genç gelişimi',1.06,.03,'prospect']];
 const a=profiles[Math.abs(Number(p.id)||0)%profiles.length]||profiles[0],w=Math.max(800,Math.ceil(p.wage*a[2]/100)*100);
 return {name:a[0],style:a[1],wage:w,agent:Math.round(w*12*a[3]/100)*100,role:p.age>23&&a[4]==='prospect'?'rotation':a[4],years:p.age<=23?4:3};
}
function fdMegaAgentApply(id){const p=playerById(id),c=me();if(!p||!c||p.club===c.id||S.fdShared||$('fdDealType')?.value==='loan')return;const a=fdMegaAgent(p);$('wage').value=a.wage;$('fdAgent').value=a.agent;$('fdRole').value=a.role;$('years').value=a.years;fdPreviewDeal(id)}
const fdMegaOfferBefore=offerDialog;
offerDialog=function(id){fdMegaOfferBefore(id);const p=playerById(id);if(!p||!me()||p.club===me().id||S.fdShared)return;const a=fdMegaAgent(p);$('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Temsilci ön görüşmesi</h3><p>'+esc(a.name)+' · '+esc(a.style)+' (kurgusal ajans)</p><p>Maaş '+money(a.wage)+'/ay · Komisyon '+money(a.agent)+' · '+a.years+' yıl · '+esc(fdRolesContract[a.role])+'</p><button onclick="fdMegaAgentApply('+id+')">Öneriyi forma uygula</button><small>Kiralıkta geçerli değil; mevcut mali ve sportif şartlar teklifi belirler.</small></div>')};
const fdMegaLicences=Object.freeze(['Lisans yok','Ulusal C','UEFA B','UEFA A','UEFA Pro']);
function fdMegaNextCourse(m){const i=fdMegaLicences.indexOf(m?.license);return i<0||i>=4?null:{from:fdMegaLicences[i],to:fdMegaLicences[i+1],cost:[1200,3500,9000,18000][i],remaining:[8,12,20,30][i]}}
function fdMegaStartCourse(m){const q=fdMegaNextCourse(m);if(!q||m.retired||m.fdCourse||!Number.isFinite(m.cash)||m.cash<q.cost)return false;m.cash-=q.cost;m.fdCourse=q;return true}
function fdMegaCourseTick(m){const q=m?.fdCourse;if(!q||m.retired)return false;if(q.from!==m.license||fdMegaLicences.indexOf(q.to)!==fdMegaLicences.indexOf(q.from)+1||!Number.isInteger(q.remaining)||q.remaining<1){delete m.fdCourse;return false}if(--q.remaining>0)return false;m.license=q.to;delete m.fdCourse;return true}
function fdMegaEnroll(){if(!S||S.fdShared||!fdMegaStartCourse(S.manager)){message='Uygun lisans veya kişisel bakiye yok.';render();return}commit('Antrenörlük eğitimi başladı.')}
function fdMegaCoursePanel(m){if(S.fdShared)return '';const q=fdMegaNextCourse(m),a=m.fdCourse;return '<div class="card"><h3>Antrenörlük lisansı eğitimi</h3><p>Mevcut: '+esc(m.license)+'</p>'+(a?'<p>'+esc(a.to)+' · '+a.remaining+' hafta kaldı.</p>':q?'<p>'+esc(q.to)+' · '+q.remaining+' hafta · '+money(q.cost)+' kişisel ücret</p><button '+(m.retired||m.cash<q.cost?'disabled':'')+' onclick="fdMegaEnroll()">Eğitime başla</button>':'<p>Üst eğitim bulunmuyor.</p>')+'<small>Simülasyon eğitimi, gerçek UEFA lisansı değil.</small></div>'}
function fdMegaClauseFee(fee){return Number.isFinite(fee)&&fee>=0?Math.floor(fee*.95/1000)*1000:0}
function fdMegaClausePayout(z,oldId,fee){return z&&z.holder===oldId&&z.beneficiary!==oldId&&z.rate===.1&&Number.isFinite(fee)&&fee>0?Math.round(fee*z.rate):0}
function fdMegaSaleClause(id,bid,original){
 const p=playerById(id),seller=me(),buyer=club(bid);if(!p||!seller||!buyer||S.fdShared||p.club!==seller.id)return;
 const q=fdSaleOptions(p).find(z=>z.buyer===bid),existing=fdMegaState(S);
 if(!q||q.fee!==original||existing?.clauses.length>=100){sellDialog(id);return}
 const fee=fdMegaClauseFee(q.fee);if(fee<p.value*.65||!affordable(buyer,fee,q.wage)){message='Satış payı şartları uygun değil.';closeModal();render();return}
 if(!confirm(money(fee)+' peşin + sonraki kalıcı satışın %10’u; satış onaylansın mı?'))return;
 const x=fdMegaState(S,true);if(!x)return;move(p,buyer,fee,q.wage,q.years);if(p.club!==buyer.id)return;
 x.clauses=x.clauses.filter(z=>z.player!==p.id);x.clauses.push({player:p.id,holder:buyer.id,beneficiary:seller.id,rate:.1,year:S.year,week:S.week});closeModal();autoLineup();commit('Sonraki satıştan %10 pay maddesiyle satıldı.');
}
const fdMegaMoveBefore=move;
move=function(p,b,fee,wage,years){
 const oldId=p.club,x=fdMegaState(S),old=x?.clauses.find(z=>z.player===p.id),loan=S.fdDeals?.loans?.some(z=>z.player===p.id&&z.buyer===b.id);
 fdMegaMoveBefore(p,b,fee,wage,years);
 if(!x||!old||loan||oldId===b.id||p.club!==b.id||old.holder!==oldId)return;
 const seller=club(oldId),beneficiary=club(old.beneficiary),amount=fdMegaClausePayout(old,oldId,fee);
 if(seller&&beneficiary&&amount>0){record(seller,'Sonraki satış payı gideri',-amount);record(beneficiary,'Sonraki satış payı geliri',amount);seller.budget=Math.max(0,seller.budget-amount*.7);beneficiary.budget+=amount*.7;fdEconomyEnsureCash(seller);fdEconomyEnsureCash(beneficiary);x.settlements.push({player:p.id,from:oldId,to:old.beneficiary,amount,year:S.year,week:S.week});x.settlements=x.settlements.slice(-100)}
 x.clauses=x.clauses.filter(z=>z!==old);
};
function fdMegaPrune(){const x=fdMegaState(S);if(!x)return;x.clauses=x.clauses.filter(z=>{const p=playerById(z.player);return p&&(p.club===z.holder||S.fdDeals?.loans?.some(l=>l.player===p.id&&l.parent===z.holder&&l.buyer===p.club))})}
function fdMegaClausePanel(c){const x=fdMegaState(S);if(!x||!c)return '';return '<section class="card"><h3>Sonraki satış payları</h3><p>%5 peşin indirim karşılığında sonraki kalıcı satıştan %10. Bedelsiz ayrılıkta gelir yok; kiralama tetiklemez. Taksitli sonraki satışlarda yalnızca peşin kısım dikkate alınır.</p>'+table(['Oyuncu','Ödeyecek','Alacaklı','Pay'],x.clauses.filter(z=>z.holder===c.id||z.beneficiary===c.id).map(z=>({cells:[esc(playerById(z.player)?.name||'—'),esc(club(z.holder)?.name||'—'),esc(club(z.beneficiary)?.name||'—'),'%10']})))+'<h4>Gerçekleşen</h4>'+table(['Sezon','Oyuncu','Tutar'],x.settlements.filter(z=>z.from===c.id||z.to===c.id).slice().reverse().map(z=>({cells:[z.year,esc(playerById(z.player)?.name||'Eski oyuncu'),money(z.amount)]})))+'</section>'}
function fdMegaSeasonStore(s,e){const x=fdMegaState(s,true);if(!x||!e||!Number.isInteger(e.year))return false;x.seasons=x.seasons.filter(z=>z.year!==e.year).concat(e).slice(-50);return true}
function fdSeasonReviewSnapshot(c,team,cups,year,rank,payroll,clubSample=null){
 const b=c.fdBoard?.year===year?c.fdBoard:null,stats=c.stats||{},minutes=team.filter(p=>Number.isFinite(p.fdMinutes)&&p.fdMinutes>=0),totalMinutes=minutes.reduce((n,p)=>n+p.fdMinutes,0),youthMinutes=minutes.filter(p=>p.age<=21).reduce((n,p)=>n+p.fdMinutes,0),trophies=(cups||[]).filter(q=>q.winner===c.id).map(q=>q.name),ledger=fdFinanceLedgerRows(c.ledger);
 return {year,club:c.id,name:c.name,rank,points:stats.pts,goals:stats.gf,against:stats.ga,cash:c.cash,debt:c.debt,review:{target:b?.target??null,met:Number.isInteger(b?.target)?rank<=b.target:null,games:stats.p,wins:stats.w,draws:stats.d,losses:stats.l,trophies,board:c.fdFans?.board??null,support:c.fdFans?.support??null,payroll,revenue:c.revenue,inflow:ledger.inflow,outflow:ledger.outflow,youthShare:clubSample?clubSample.share:totalMinutes?Math.round(youthMinutes/totalMinutes*100):null,minutesSample:clubSample?clubSample.count:minutes.length,...(clubSample?{minutesBasis:'club-recorded',recordedMinutes:clubSample.minutes}:{})}};
}
function fdMegaSeasonCapture(){if(!S||S.fdShared)return;const c=me();if(!c||!c.stats?.p)return;fdMegaSeasonStore(S,fdSeasonReviewSnapshot(c,roster(c.id),S.fdCups?.year===S.year?S.fdCups.competitions:[],S.year,rankings(c.tier,c.country).findIndex(z=>z.id===c.id)+1,salaryTotal(c)+(typeof fdLoanWageCommitment==='function'?fdLoanWageCommitment(c,S.fdDeals,playerById):0),typeof fdClubRecordedSummary==='function'?fdClubRecordedSummary(S.players,c.id,S.year):null))}
function fdSeasonReviewPanel(records){
 const rows=records.filter(r=>r.review).slice().reverse(),pct=v=>Number.isFinite(v)?v+'%':'—',amount=v=>Number.isFinite(v)?money(v):'—';
 return '<section class="card" id="fdSeasonReview"><h3>Sezon sonu performans karnesi</h3><p class="muted">Sezon sıfırlanmadan önce kaydedilen veriler. Yeni karnelerde genç dakika payı bu kulüp için kaydedilmiş maçlardan hesaplanır; sezon içinde ayrılan oyuncuların mevcut kayıtları da dahildir. Eski karneler sezon oyuncu toplamlarını içerebilir. Finansal hareketler muhasebe toplamlarıdır, faaliyet kârı değildir.</p>'+(rows.length?rows.map(r=>{const q=r.review;return '<details class="fd-season-review-row"><summary><b>'+r.year+' · '+esc(r.name)+'</b> · '+r.rank+'. sıra · '+(q.met===null?'Hedef kaydı yok':q.met?'Hedef karşılandı':'Hedef karşılanmadı')+'</summary><div class="cards">'+metric('Puan / maç',q.games?Number(r.points/q.games).toFixed(2):'—')+metric('Kupalar',q.trophies.length)+metric('Yönetim',pct(q.board))+metric('U21 dakika payı',pct(q.youthShare))+'</div>'+(q.minutesBasis==='club-recorded'?'<p class="muted">Kulüp bazında kaydedilen '+q.recordedMinutes+' dakika · '+q.minutesSample+' oyuncu. Kayıt kapsamı dışında kalan maçlar dahil değildir.</p>':'<p class="muted">Eski ölçüm: kulüp bazlı ayrım yok.</p>')+'<p>G / B / M: '+[q.wins,q.draws,q.losses].map(v=>v??'—').join(' / ')+' · '+(q.trophies.map(esc).join(' · ')||'Kupa şampiyonluğu kaydı yok')+'</p><p>Sezon sonu maaş / gelir: '+(q.revenue>0?Math.round(q.payroll/q.revenue*100)+'%':'—')+' · Nakit girişleri '+amount(q.inflow)+' · Çıkışları '+amount(q.outflow)+'</p></details>'}).join(''):'<p>Yeni kayıtlı sezon tamamlandığında karne oluşur.</p>')+'</section>';
}
function fdMegaSeasonPanel(){const records=fdMegaState(S)?.seasons||[];return '<section class="card"><h3>Sezonluk menajer arşivi</h3><p>En fazla 50 tamamlanmış lig sezonu.</p>'+table(['Sezon','Kulüp','Sıra','Puan','Gol','Yenen','Nakit','Borç'],records.slice().reverse().map(r=>({cells:[r.year,esc(r.name),r.rank,r.points,r.goals,r.against,money(r.cash),money(r.debt)]})))+'</section>'+fdSeasonReviewPanel(records)}
let fdMegaBatch=null;
function fdMegaStopReason(a,b,policy){if(b.retired)return 'Kariyer sona erdi.';if(a.club!==b.club)return 'Kulüp görevi değişti.';if(a.year!==b.year)return 'Yeni sezon başladı.';if(policy==='important'&&b.injured>a.injured)return 'Yeni sakatlık gündemi.';if(policy==='important'&&!a.ban&&b.ban)return 'Transfer yasağı başladı.';if(policy==='important'&&b.cash<b.revenue*.08&&a.cash>=a.revenue*.08)return 'Nakit rezervi düştü.';return ''}
function fdMegaBatchSnapshot(){const c=me();return {club:c?.id||0,year:S.year,retired:!!S.manager.retired,injured:c?roster(c.id).filter(p=>p.injury>0).length:0,ban:c?.ban||0,cash:c?.cash||0,revenue:c?.revenue||0}}
function fdMegaBatchCheck(){if(!fdMegaBatch)return false;const a=fdMegaBatchSnapshot(),reason=fdMegaStopReason(fdMegaBatch.before,a,fdMegaBatch.policy);fdMegaBatch.before=a;fdMegaBatch.done++;if(reason){fdMegaBatch.stopReason=reason;message=fdMegaBatch.done+' hafta ilerletildi. '+reason;return true}return false}
function fdMegaCancel(){if(fdMegaBatch){fdMegaBatch.cancelled=true;$('fdBatchStatus').textContent='Durma isteği alındı; hafta sınırında duracak.'}}
function fdMegaOverlay(show){
 $('fdBatchOverlay').classList.toggle('hidden',!show);
 for(const id of ['app','headerActions','cloudbar','careerHub','cloudgate'])$(id).inert=show;
}
const fdBatchAdvanceBefore=advance;
advance=function(n){if(fdMegaBatch&&!fdMegaBatch.stepping)return;return fdBatchAdvanceBefore(n)};
async function fdMegaAdvance(){
 if(!S||S.fdShared||S.manager.retired||fdLive||fdMegaBatch)return;
 const n=Number($('fdMegaWeeks')?.value),policy=$('fdMegaStop')?.value;if(![2,4,8].includes(n)||!['important','season'].includes(policy))return;
 const job={before:fdMegaBatchSnapshot(),policy,done:0,state:S,stepping:false,cancelled:false,stopReason:''};fdMegaBatch=job;
 fdMegaOverlay(true);$('fdBatchProgress').max=n;$('fdBatchProgress').value=0;
 try{
  while(job.done<n&&!job.cancelled&&!job.stopReason&&S===job.state){
   $('fdBatchStatus').textContent=job.done+'/'+n+' hafta tamamlandı · sonraki hafta hesaplanıyor';
   await new Promise(resolve=>setTimeout(resolve,60));
   if(job.cancelled||S!==job.state)break;
   job.stepping=true;try{advance(1)}finally{job.stepping=false}
   $('fdBatchProgress').value=job.done;
  }
  if(S===job.state){message=job.done+' / '+n+' hafta tamamlandı. '+(job.stopReason||(job.cancelled?'İlerleme durduruldu.':''));render()}
 }catch(e){if(S===job.state){message='İlerleme durdu. Son kayıt durumunu kontrol et: '+String(e.message||e);render()}}
 finally{fdMegaBatch=null;fdMegaOverlay(false)}
}
function fdMegaBatchPanel(){return '<section class="card"><h3>Kontrollü hızlı ilerleme</h3><p>Yeni sezon, görev değişimi ve emeklilikte durur; isteğe bağlı sakatlık, yasak, nakit uyarısı. Haftalar arasında ilerleme göstergesi ve iptal. Tek haftanın hesaplaması ana iş parçacığında kalır.</p><div class="toolbar"><label>Hafta <select id="fdMegaWeeks"><option>2</option><option>4</option><option>8</option></select></label><label>Durma koşulu <select id="fdMegaStop"><option value="important">Önemli olay</option><option value="season">Sezon veya görev değişimi</option></select></label><button onclick="fdMegaAdvance()" '+(S.manager.retired?'disabled':'')+'>İlerlet</button></div></section>'}

/* v1.7 Sporting Director: actual weekly actions and bounded, optional solo data. */
function fdSportData(s,create=false){
 if(!s||s.fdShared)return null;
 if(s.fdSport)return s.fdSport.version===1&&s.fdSport.clubs&&Array.isArray(s.fdSport.history)?s.fdSport:null;
 return create?(s.fdSport={version:1,clubs:{},history:[]}):null;
}
function fdSportClub(s,id,create=false){
 const x=fdSportData(s,create);if(!x||!Number.isSafeInteger(id)||id<=0)return null;
 return x.clubs[id]||(create?(x.clubs[id]={listed:[],offers:[],cursor:0,scout:null}):null);
}
function fdSportPositionAllowed(p,pos){return !!p&&p.pos!=='GK'&&pos!=='GK'&&pos!==p.pos&&fdPositions.includes(pos)&&(fdNear[p.pos]?.[pos]||0)>=.5}
function fdSportPositionFit(p,pos,base){
 const v=p?.fdSecondary?.[pos];
 return p?.pos!=='GK'&&pos!=='GK'&&Number.isFinite(v)?Math.max(base,Math.min(.92,Math.max(0,v))):base;
}
function fdSportPositionProgress(p,quality){
 const q=p?.fdPositionCourse;
 if(!q||p.injury||p.fitness<65||q.club!==p.club||!fdSportPositionAllowed(p,q.pos))return false;
 const old=fdSportPositionFit(p,q.pos,fdNear[p.pos]?.[q.pos]||.25);
 if(old>=.92){delete p.fdPositionCourse;return false}
 const next=Math.min(.92,Math.round((old+.012+Math.max(0,Math.min(100,quality))*.00028+(p.age<=23?.01:0))*1000)/1000);
 p.fdSecondary={...p.fdSecondary,[q.pos]:next};p.fitness=Math.max(0,p.fitness-2);
 if(next>=.92){delete p.fdPositionCourse;return true}return false;
}
function fdSportSetPosition(id,pos){
 const c=me(),p=playerById(id);if(!c||!p||p.club!==c.id||S.fdShared||S.manager.retired)return;
 if(!pos)delete p.fdPositionCourse;
 else {if(!fdSportPositionAllowed(p,pos)||fdSportPositionFit(p,pos,fdNear[p.pos]?.[pos]||.25)>=.92)return;p.fdPositionCourse={club:c.id,pos}}
 commit(pos?'Mevki eğitimi başladı.':'Mevki eğitimi durduruldu.');
}
function fdSportPositionPanel(c){
 if(!c||S.fdShared)return '';
 const team=roster(c.id).filter(p=>p.pos!=='GK'),rows=team.map(p=>{const active=p.fdPositionCourse?.club===c.id?p.fdPositionCourse.pos:'',options=fdPositions.filter(pos=>fdSportPositionAllowed(p,pos)&&fdSportPositionFit(p,pos,fdNear[p.pos]?.[pos]||.25)<.92);
 return {cells:[esc(p.name),p.pos,Object.entries(p.fdSecondary||{}).map(([k,v])=>esc(k)+' %'+Math.round(v*100)).join(' · ')||'—',active?esc(active)+' %'+Math.round(fit(active,p)*100):'—','<select aria-label="Mevki eğitimi" onchange="fdSportSetPosition('+p.id+',this.value)"><option value="">Eğitim yok / durdur</option>'+[...new Set([...options,...(active?[active]:[])])].map(pos=>'<option value="'+pos+'" '+(active===pos?'selected':'')+'>'+esc(fdPosNames[pos])+'</option>').join('')+'</select>']}});
 return '<section class="card"><h3>Yeni mevki eğitimi</h3><p>Yakın saha mevkileri haftalık antrenmanla en fazla %92 uyuma ulaşır. Sakat, dinlenme programındaki veya %65 altı kondisyonlu oyuncu ilerlemez; çalışma haftada 2 kondisyon puanı tüketir. Öğrenilen mevki ilk 11, rol puanı ve maç gücüne bağlanır.</p>'+table(['Oyuncu','Doğal mevki','Öğrenilen','Aktif eğitim','Plan'],rows)+'</section>';
}
function fdSportSample(p,year,week){return {year,week,ability:p.ability,potential:p.potential,value:p.value,fitness:p.fitness,minutes:p.fdMinutes||0,goals:p.goals||0,assists:p.fdAssists||0}}
function fdSportRecord(s,clubId,team,year,week){
 if(![1,5,9,13,17,21,25,29,33,37,41,45,49,52].includes(week))return false;
 const x=fdSportData(s,true);if(!x)return false;
 for(const p of team){let row=x.history.find(z=>z.player===p.id&&z.club===clubId);if(!row){row={player:p.id,club:clubId,points:[]};x.history.push(row)}
 row.points=row.points.filter(q=>q.year!==year||q.week!==week).concat(fdSportSample(p,year,week)).slice(-28);row.last=year*52+week}
 x.history=x.history.sort((a,b)=>b.last-a.last||a.player-b.player).slice(0,120);return true;
}
function fdSportAcademyRows(players,id){return players.filter(p=>p.fdAcademyOrigin?.club===id).sort((a,b)=>b.potential-a.potential||a.id-b.id)}
function fdDevelopmentTrendRows(history,clubId,team){
 const current=new Map(team.map(p=>[p.id,p])),rows=[];
 for(const r of Array.isArray(history)?history:[]){
  const p=current.get(r?.player);if(!p||r.club!==clubId||!Array.isArray(r.points))continue;
  const valid=r.points.filter(q=>Number.isFinite(q.ability)&&Number.isFinite(q.value)&&Number.isInteger(q.year)&&Number.isInteger(q.week)).slice().sort((a,b)=>a.year-b.year||a.week-b.week);if(valid.length<2)continue;
  const a=valid[0],b=valid.at(-1);rows.push({id:p.id,name:p.name,age:p.age,first:a,last:b,ability:b.ability-a.ability,value:b.value-a.value,samples:valid.length});
 }
 return rows.sort((a,b)=>b.ability-a.ability||b.value-a.value||a.id-b.id);
}
function fdDevelopmentTrendPanel(c){
 const rows=fdDevelopmentTrendRows(fdSportData(S)?.history,c.id,roster(c.id)),signed=v=>(v>0?'+':'')+v;
 return '<details class="card" id="fdDevelopmentTrend"><summary><b>Oyuncu gelişim karşılaştırması</b></summary><p class="muted">Kayıtlı ilk ve son ölçüm karşılaştırılır. Güncel değer veya yetenek tahminiyle eksik eski ölçümler doldurulmaz; en az iki kayıt gerekir.</p>'+(rows.length?table(['Oyuncu','Yaş','Ölçüm aralığı','Yetenek değişimi','Değer değişimi','Ölçüm'],rows.map(q=>({cells:['<button onclick="playerProfile('+q.id+')">'+esc(q.name)+'</button>',q.age,q.first.year+'/H'+q.first.week+' – '+q.last.year+'/H'+q.last.week,signed(q.ability),money(q.value),q.samples]}))):'<p>Henüz karşılaştırılabilir gelişim kaydı yok.</p>')+'</details>';
}
function fdSportAcademyPanel(c){
 if(!c||S.fdShared)return '';const own=roster(c.id),alumni=fdSportAcademyRows(S.players,c.id);
 const young=own.filter(p=>p.age<=21).sort((a,b)=>b.potential-a.potential||a.id-b.id);
 const row=p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',p.age,p.pos,p.ability,p.potential,p.fdMinutes||0,esc(club(p.club)?.name||'Serbest')]});
 return '<section class="card"><h3>Altyapı ve genç oyuncu yolu</h3><p>Mevcut kulübün 21 yaş ve altı oyuncuları ve bu sürümden sonra sezonluk altyapı alımında gerçekten üretilen mezunlar. Ayrı rezerv/U19 ligleri henüz yok.</p><div class="cards">'+metric('Genç oyuncu',young.length)+metric('Aktif mezun',alumni.length)+metric('Altyapı tesisi',(c.facilities?.academy||0)+'/20')+'</div>'+table(['Oyuncu','Yaş','Mevki','Yetenek','Potansiyel','Dakika','Kulüp'],young.map(row))+'<h4>Altyapı mezunları ve eski oyuncular</h4>'+table(['Oyuncu','Yaş','Mevki','Yetenek','Potansiyel','Dakika','Kulüp'],alumni.slice(0,60).map(row))+'</section>'+fdDevelopmentTrendPanel(c);
}
function fdSportPlayerHistory(id){
 const rows=(fdSportData(S)?.history||[]).filter(z=>z.player===id).flatMap(z=>z.points.map(p=>({...p,club:z.club}))).sort((a,b)=>b.year-a.year||b.week-a.week).slice(0,28);
 return '<div class="card"><h3>Gelişim geçmişi</h3><p>Gerçek kariyer içi ölçümler, yaklaşık dört haftada bir; önceki sürümler için veri üretilmez.</p>'+table(['Sezon/hafta','Kulüp','Yetenek','Potansiyel','Değer','Dakika'],rows.map(q=>({cells:[q.year+'/'+q.week,esc(club(q.club)?.name||'—'),q.ability,q.potential,money(q.value),q.minutes]})))+'</div>';
}
const fdSportProfileBefore=playerProfile;
playerProfile=function(id){fdSportProfileBefore(id);const p=playerById(id);if(!p||!S||S.fdShared)return;$('modalContent').insertAdjacentHTML('beforeend',fdSportPlayerHistory(id))};
function fdSaleProtected(p,clubId){return !!p&&Number.isSafeInteger(clubId)&&clubId>0&&p.club===clubId&&p.fdSaleProtection===clubId}
function fdSaleProtectionSet(p,c,x,on){
 if(!p||!c||p.club!==c.id||typeof on!=='boolean')return false;
 if(on){p.fdSaleProtection=c.id;if(x){x.listed=(x.listed||[]).filter(id=>id!==p.id);x.offers=(x.offers||[]).filter(q=>q.player!==p.id)}}
 else delete p.fdSaleProtection;
 return true;
}
function fdSaleProtectToggle(id){
 const c=me(),p=playerById(id);if(!c||!p||p.club!==c.id||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const on=!fdSaleProtected(p,c.id);if(!fdSaleProtectionSet(p,c,fdSportClub(S,c.id),on))return;
 closeModal();commit(on?'Oyuncu satışa kapatıldı.':'Satış koruması kaldırıldı.');
}
function fdSportToggleList(id){
 const c=me(),p=playerById(id);if(!c||!p||p.club!==c.id||S.fdShared||S.manager.retired)return;
 const x=fdSportClub(S,c.id,true);if(!x)return;const old=x.listed||[];
 if(old.includes(id)){x.listed=old.filter(v=>v!==id);x.offers=x.offers.filter(q=>q.player!==id)}
 else {if(fdSaleProtected(p,c.id)){message='Bu oyuncu satışa kapalı.';render();return}if(old.length>=12){message='En fazla 12 oyuncu satış listesine alınabilir.';render();return}x.listed=[...old,id]}
 closeModal();commit('Satış listesi güncellendi.');
}
function fdSportRefreshInbox(x,team,when,quotes,isOpen){
 const ids=new Set(team.filter(p=>!fdSaleProtected(p,p.club)).map(p=>p.id));x.listed=(x.listed||[]).filter(id=>ids.has(id));
 x.offers=(x.offers||[]).filter(q=>x.listed.includes(q.player)&&q.until>=when);
 if(!isOpen||!x.listed.length)return;
 const count=Math.min(3,x.listed.length),start=Math.max(0,Math.trunc(x.cursor||0))%x.listed.length;
 for(let i=0;i<count;i++){const id=x.listed[(start+i)%x.listed.length],p=team.find(z=>z.id===id);if(!p)continue;
 for(const q of quotes(p).slice(0,2)){if(x.offers.some(z=>z.player===id&&z.buyer===q.buyer))continue;x.offers.push({player:id,buyer:q.buyer,fee:q.fee,wage:q.wage,when,until:when+2})}}
 x.cursor=(start+count)%x.listed.length;x.offers=x.offers.slice(-24);
}
function fdSportAccept(id,buyer,fee,when){
 const c=me(),x=c&&fdSportClub(S,c.id),q=x?.offers.find(z=>z.player===id&&z.buyer===buyer&&z.fee===fee&&z.when===when),p=playerById(id);
 if(!q||!p||p.club!==c.id||S.fdShared||S.manager.retired||q.until<S.year*52+S.week)return;
 const current=fdSaleOptions(p).find(z=>z.buyer===buyer);
 if(!current||current.fee!==q.fee||current.wage!==q.wage){x.offers=x.offers.filter(z=>z!==q);message='Teklif değişti; güncel satış görüşmesini incele.';sellDialog(id);return}
 if(!confirm(p.name+' · '+money(fee)+' bedelle satılsın mı?'))return;
 x.offers=x.offers.filter(z=>z.player!==id);x.listed=x.listed.filter(z=>z!==id);sellTo(id,buyer,fee);
}
function fdSportInboxPanel(c){
 if(!c||S.fdShared)return '';const x=fdSportClub(S,c.id),when=S.year*52+S.week,listed=x?.listed||[];
 return '<section class="card"><h3>Satış listesi ve gelen teklifler</h3><p>Satış listendeki en fazla üç futbolcu her transfer haftasında değerlendirilir; teklifler iki hafta geçerli. Satış için onayın ve güncel mali koşullar gerekir. Transfer kapalıyken teklif oluşmaz.</p>'+table(['Oyuncu','Değer','Durum',''],roster(c.id).map(p=>({cells:[esc(p.name),money(p.value),fdSaleProtected(p,c.id)?'Satışa kapalı':listed.includes(p.id)?'Satış listesinde':'Listede değil',(fdSaleProtected(p,c.id)?'':'<button onclick="fdSportToggleList('+p.id+')">'+(listed.includes(p.id)?'Listeden çıkar':'Satış listesine al')+'</button> ')+'<button onclick="fdSaleProtectToggle('+p.id+')">'+(fdSaleProtected(p,c.id)?'Korumayı kaldır':'Satışa kapat')+'</button>']})))+'<h4>Gelen teklifler</h4>'+table(['Oyuncu','Alıcı','Bonservis','Süre','İşlem'],(x?.offers||[]).filter(q=>q.until>=when&&playerById(q.player)?.club===c.id).map(q=>({cells:[esc(playerById(q.player)?.name||'—'),esc(club(q.buyer)?.name||'—'),money(q.fee),Math.max(0,q.until-when)+' hafta','<button onclick="fdSportAccept('+q.player+','+q.buyer+','+q.fee+','+q.when+')">Teklifi kabul et</button> <button onclick="sellDialog('+q.player+')">Görüş</button>']})))+'</section>';
}
function fdSportScoutConfig(raw){
 if(!raw||!['off','on'].includes(raw.mode)||!Number.isInteger(raw.age)||raw.age<16||raw.age>35||!Number.isFinite(raw.fee)||raw.fee<0||raw.fee>1e9||!Number.isFinite(raw.cap)||raw.cap<0||raw.cap>1e6||raw.pos&&!fdPositions.includes(raw.pos))return null;
 if(raw.country!==undefined&&(typeof raw.country!=='string'||raw.country.length>80))return null;
 return {mode:raw.mode,age:raw.age,fee:raw.fee,cap:raw.cap,pos:raw.pos||'',country:raw.country||''};
}
function fdSportSaveScout(form){
 const c=me();if(!c||S.fdShared||S.manager.retired)return;const v=k=>form.elements.namedItem(k)?.value;
 const q=fdSportScoutConfig({mode:v('mode'),age:Number(v('age')),fee:Number(v('fee'))*1e6,cap:Number(v('cap')),pos:v('pos'),country:v('country')||''});
 if(!q)return;const x=fdSportClub(S,c.id,true);if(!x)return;x.scout=q;commit('Gözlemci otomasyonu kaydedildi.');
}
function fdSportScoutNext(players,c,q,reports,when){
 if(q?.mode!=='on'||reports.filter(r=>r.club===c.id&&r.ready>when).length>=5)return null;
 const known=new Set(reports.filter(r=>r.club===c.id&&['pending','ready'].includes(fdScoutStatus(r,when))).map(r=>r.player));
 return fdScoutDiscover(players.filter(p=>!known.has(p.id)),c,{position:q.pos,maxAge:q.age,maxFee:q.fee,country:q.country||'',countryFor:p=>club(p.club)?.country||''})[0]||null;
}
function fdSportScoutPanel(c){
 if(!c||S.fdShared)return '';const q=fdSportClub(S,c.id)?.scout||{mode:'off',age:23,fee:0,cap:5000,pos:''};
 return '<section class="card"><h3>Otomatik gözlemci görevi</h3><p>Etkinse haftada en fazla bir yeni gözlem; aktif görev sınırı 5. Maliyet üst sınırı ve nakit rezervi korunur. Teklif veya transfer yapılmaz.</p><form class="toolbar" onsubmit="event.preventDefault();fdSportSaveScout(this)"><label>Durum <select name="mode"><option value="off" '+(q.mode==='off'?'selected':'')+'>Kapalı</option><option value="on" '+(q.mode==='on'?'selected':'')+'>Açık</option></select></label><label>Mevki <select name="pos"><option value="">Tümü</option>'+fdPositions.map(p=>'<option '+(p===q.pos?'selected':'')+'>'+p+'</option>').join('')+'</select></label><label>Ülke / lig pazarı <select name="country"><option value="">Tümü</option>'+[...new Set(S.clubs.map(c=>c.country).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr')).map(v=>'<option '+(q.country===v?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label><label>Azami yaş <input name="age" type="number" min="16" max="35" value="'+q.age+'"></label><label>Azami değer (M €) <input name="fee" type="number" min="0" max="1000" value="'+q.fee/1e6+'"></label><label>Haftalık gözlem harcaması (€) <input name="cap" type="number" min="0" max="1000000" value="'+q.cap+'"></label><button type="submit">Gözlem planını kaydet</button></form></section>';
}
function fdSportRenewalCandidates(team){return team.filter(p=>p.contract<=1).sort((a,b)=>(b.ability+Math.max(0,b.potential-b.ability)*.5)-(a.ability+Math.max(0,a.potential-a.ability)*.5)||a.id-b.id).slice(0,10)}
function fdSportOpponent(c,rival){
 const summarize=(team)=>{const active=team.filter(p=>fdReady(p)&&!p.fdBan),strong=active.slice().sort((a,b)=>b.ability-a.ability||a.id-b.id).slice(0,11);return {available:active.length,quality:strong.length?Math.round(strong.reduce((n,p)=>n+p.ability,0)/strong.length):0,fitness:strong.length?Math.round(strong.reduce((n,p)=>n+p.fitness,0)/strong.length):0}};
 const a=summarize(roster(c.id)),b=summarize(roster(rival.id)),gap=a.quality-b.quality;
 return {a,b,advice:gap<-7?'Rakip hazır oyuncu kalitesinde önde: daha temkinli oyun ve geçiş hücumu değerlendir.':gap>7?'Hazır oyuncu kaliten önde: topa sahip olma ve kontrollü hücum değerlendir.':'Kalite yakın: kondisyon, mevki uyumu ve maç içi performansa göre karar ver.'};
}
function fdSportAnalysisPanel(c){
 if(!c||S.fdShared)return '';const fixture=typeof fdOpponentFixture==='function'?fdOpponentFixture(c):null,pair=fixture?.pair||fdLeagueFixtureNow(c),rival=pair&&club(pair.find(id=>id!==c.id));
 const renew=fdSportRenewalCandidates(roster(c.id)),o=fdEconomyObligations(c,S.fdDeals,playerById),fin=fdEconomyForecast(c,salaryTotal(c),(c.fdStaff||[]).reduce((n,p)=>n+p.wage*12,0),o.loan,o.installments);
 const match=rival?fdSportOpponent(c,rival):null;
 return '<section class="card"><h3>Rakip analizi ve sportif kararlar</h3>'+(match?'<h4>'+esc(c.name)+' – '+esc(rival.name)+(fixture?' · '+esc(fixture.name):'')+'</h4>'+table(['Ölçüt',esc(c.name),esc(rival.name)],[{cells:['Hazır oyuncu',match.a.available,match.b.available]},{cells:['En iyi 11 hazır oyuncu ort. yetenek (mevki bağımsız)',match.a.quality,match.b.quality]},{cells:['Kondisyon',match.a.fitness+'%',match.b.fitness+'%']},{cells:['Lig puanı',c.stats.pts,rival.stats.pts]},{cells:['Lig gol farkı',c.stats.gf-c.stats.ga,rival.stats.gf-rival.stats.ga]}])+'<p>'+esc(match.advice)+'</p>':'<p>Bu hafta belirlenmiş lig veya kupa rakibi yok.</p>')+'<p class="muted">Kural tabanlı ön analiz; maç sonucu veya taktik başarı garantisi değildir.</p><h4>Yenileme öncelikleri</h4>'+table(['Oyuncu','Yetenek','Potansiyel','Kalan ay','İşlem'],renew.map(p=>({cells:[esc(p.name),p.ability,p.potential,fdContractMonths(p),'<button onclick="fdRenewDialog('+p.id+')">Görüş</button>']})))+'<h4>Yükümlülükler dahil finansal görünüm</h4><div class="cards">'+metric('Kiralık maaş yükü',money(o.loan))+metric('Kalan taksit',money(o.installments))+metric('12 ay tahmini net',money(fin.net))+'</div></section>';
}
function fdSportWeek(){
 if(!S||S.fdShared)return;const c=me();if(!c)return;const team=roster(c.id),when=S.year*52+S.week;
 const quality=Math.min(100,(c.facilities?.training||10)*3+(c.fdStaff?.find(p=>p.role==='coach')?.rating||40)*.4);
 const plan=c.fdTraining||{focus:'balanced',intensity:'normal',individual:{}},last=plan.last,delegated=last?.year===S.year&&last.week===S.week&&last.delegated?{focus:last.focus,intensity:last.intensity}:null;
 for(const p of team){if(p.fdPositionCourse&&p.fdPositionCourse.club!==c.id)delete p.fdPositionCourse;else if(fdEffectiveTraining(plan,p,delegated,c.id,when).focus!=='recovery'&&fdSportPositionProgress(p,quality))log(p.name+' yeni mevki eğitimini tamamladı.')}
 fdSportRecord(S,c.id,team,S.year,S.week);
 const x=fdSportClub(S,c.id);if(!x)return;
 fdSportRefreshInbox(x,team,when,fdSaleOptions,isWindow());
 if(x.scout?.mode==='on'){const p=fdSportScoutNext(S.players,c,x.scout,S.fdDeals?.reports||[],when);if(p){const r=fdScoutQueue(p,c,x.scout.cap);if(r.ok)log(p.name+' için otomatik gözlem görevi verildi.')}}
}

// Historical analytics use recorded shots only. No reconstructed passes or tracking.
function fdShotAnalytics(report){
 const raw=report?.detail?.shots;if(!Array.isArray(raw))return null;
 const duration=report.extraTime===true||report.duration===120?120:90,ids=[report.a,report.b],shots=raw.filter(q=>q&&ids.includes(q.team)&&Number.isInteger(q.minute)&&q.minute>=1&&q.minute<=duration&&Number.isFinite(q.xg)&&q.xg>=0&&q.xg<=1).slice().sort((a,b)=>a.minute-b.minute);
 const series=ids.map(id=>({id,total:0,goals:0,on:0,count:0,points:[0],intervals:Array.from({length:duration/15},()=>({xg:0,shots:0,goals:0}))}));
 for(let minute=1,i=0;minute<=duration;minute++){
  while(i<shots.length&&shots[i].minute===minute){
   const q=shots[i++],s=series[ids.indexOf(q.team)],bin=s.intervals[Math.floor((minute-1)/15)];
   s.total+=q.xg;s.count++;s.goals+=Number(!!q.goal);s.on+=Number(!!q.on||!!q.goal);bin.xg+=q.xg;bin.shots++;bin.goals+=Number(!!q.goal);
  }
  for(const s of series)s.points.push(s.total);
 }
 return {series,shots,duration,partial:!!report.detail.shotsTruncated||shots.length!==raw.length,skipped:raw.length-shots.length};
}
function fdShotTimeline(report,d){
 const names=d.series.map(s=>club(s.id)?.name||'Kulüp'),colors=fdMatchPalette(club(report.a)||{id:report.a},club(report.b)||{id:report.b}),col=[colors.home,colors.away],max=Math.max(1,Math.ceil(Math.max(...d.series.map(s=>s.total))*2)/2),x=m=>38+m*282/d.duration,y=v=>150-v*116/max;
 const curves=d.series.map((s,i)=>'<path d="'+s.points.map((v,m)=>m===0?'M'+x(m)+' '+y(v):'H'+x(m).toFixed(2)+'V'+y(v).toFixed(2)).join(' ')+'" fill="none" stroke="'+col[i]+'" stroke-width="2.4" '+(i?'stroke-dasharray="5 2"':'')+' stroke-linejoin="round"/>'+d.shots.filter(q=>q.team===s.id&&q.goal).map(q=>'<circle cx="'+x(q.minute).toFixed(2)+'" cy="'+y(s.points[q.minute]).toFixed(2)+'" r="4" fill="'+col[i]+'" stroke="#fff" stroke-width=".8"><title>'+esc(fdReportMinute(q)+'′ '+q.player+' · Gol')+'</title></circle>').join('')).join('');
 const axis=Array.from({length:5},(_,i)=>{const v=max*i/4;return '<path d="M38 '+y(v)+'H320" stroke="#ffffff20"/><text x="32" y="'+(y(v)+3)+'" text-anchor="end">'+v.toFixed(2)+'</text>'}).join('') +Array.from({length:d.duration/15+1},(_,i)=>i*15).map(m=>'<text x="'+x(m)+'" y="166" text-anchor="middle">'+m+'′</text>').join('');
 const scale=Math.max(.1,...d.series.flatMap(s=>s.intervals.map(b=>b.xg)));
 return '<section class="fd-shot-analytics card"><div class="fd-elite-eyebrow">MAÇ ANALİTİĞİ</div><h3>Gol beklentisi akışı</h3><div class="fd-shot-legend">'+d.series.map((s,i)=>'<span><i style="background:'+col[i]+'"></i>'+esc(names[i])+' · '+s.total.toFixed(2)+' xG</span>').join('')+'</div><svg class="fd-xg-flow" viewBox="0 0 336 176" role="img" aria-label="Dakikalara göre birikimli gol beklentisi"><rect width="336" height="176" rx="7" fill="#10202c"/><g font-size="9" fill="#cbd8e1">'+axis+'</g><path d="M'+x(45)+' 34V150" stroke="#ffffff50" stroke-dasharray="2 3"/>'+curves+'</svg><p class="muted">Basamaklar kaydedilen şutları, daireler golleri gösterir. xG bir olasılık toplamıdır, skor tahmini değildir.</p><h4>15 dakikalık şut tehdidi</h4><div class="fd-shot-intervals">'+Array.from({length:d.duration/15},(_,i)=>{const a=d.series[0].intervals[i],b=d.series[1].intervals[i];return '<div class="fd-shot-interval"><small>'+String(i*15+1)+'–'+String((i+1)*15)+'′</small><div class="fd-shot-interval-bars"><span style="width:'+(a.xg/scale*100).toFixed(2)+'%;background:'+col[0]+'"></span><span style="width:'+(b.xg/scale*100).toFixed(2)+'%;background:'+col[1]+'"></span></div><span>'+a.xg.toFixed(2)+' / '+b.xg.toFixed(2)+'</span></div>'}).join('')+'</div>'+table(['Dakika',esc(names[0])+' şut / xG',esc(names[1])+' şut / xG'],Array.from({length:d.duration/15},(_,i)=>({cells:[String(i*15+1)+'–'+String((i+1)*15),...d.series.map(s=>s.intervals[i].shots+' / '+s.intervals[i].xg.toFixed(2))]})))+'<small>Şut tehdidi yalnızca şut verisidir; topa sahip olma veya saha baskısı ölçümü değildir.'+(d.partial?' Kayıt kısmi; toplamlar yalnızca geçerli kayıtları kapsar.':'')+'</small></section>';
}
function fdMatchShotPanel(report){
 const d=fdShotAnalytics(report);if(!d)return '<section class="card"><h3>Şut analizi</h3><p>Bu eski maçta ayrıntılı şut kaydı yok. Grafik oluşturulamadı.</p></section>';
 const sides=[report.a,report.b],colors=fdMatchPalette(club(report.a)||{id:report.a},club(report.b)||{id:report.b}),col=[colors.home,colors.away],shots=d.shots;
 const plot=(id,i)=>{const rows=shots.filter(q=>q.team===id&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=0&&q.x<=100&&q.y>=0&&q.y<=100);
 return '<section class="card fd-shot-map-card"><h4>'+esc(club(id)?.name||'Kulüp')+'</h4><svg viewBox="0 0 240 210" role="img" aria-label="'+(report.engineModel==='spatial-v1'?'Fiziksel motor şut konumları':'Tahmini şut konumları')+'" class="fd-shotmap"><rect x="6" y="6" width="228" height="198" rx="4" fill="#174d36" stroke="#9bbba7"/>'+Array.from({length:8},(_,j)=>'<rect x="'+(6+j*28.5)+'" y="6" width="28.5" height="198" fill="#fff" opacity="'+(j%2?.045:0)+'"/>').join('')+'<path d="M6 6h228v198H6z M150 45h84v120h-84z M204 77h30v56h-30z M234 91h5v28h-5z" fill="none" stroke="#cadbcf"/><circle cx="180" cy="105" r="2" fill="#cadbcf"/>'+rows.map(q=>{const x=Math.max(8,Math.min(232,(q.x-50)*4.5+6)),y=Math.max(8,Math.min(202,q.y*1.98+6)),r=3+Math.sqrt(q.xg)*8;return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+(q.goal?'#e8c65e':q.on?col[i]:'none')+'" stroke="'+(q.goal?'#e8c65e':col[i])+'" stroke-width="1.6" opacity=".9"><title>'+esc(fdReportMinute(q)+"′ "+q.player+" · xG "+q.xg.toFixed(2))+'</title></circle>'}).join('')+'</svg><p>'+rows.length+' konumlu şut · xG '+rows.reduce((n,q)=>n+q.xg,0).toFixed(2)+' · '+rows.filter(q=>q.goal).length+' gol</p></section>'};
 return '<h3>Şut analizi</h3><p>'+(report.engineModel==='spatial-v1'?'Şut konumları fiziksel maç motorunun vuruş anında hesapladığı saha koordinatlarıdır.':'Şut konumları olayın xG değeri ve türünden türetilmiş simülasyon tahminidir; gerçek hareket takibi değildir.')+' Sarı: gol, dolu: isabet, boş: isabetsiz. Büyük daire: daha yüksek xG.'+(d.partial?' Kayıt kısmi.':'')+'</p>'+fdShotTimeline(report,d)+'<div class="fd-foundation-grid">'+sides.map(plot).join('')+'</div>'+table(['Dakika','Kulüp','Oyuncu','Tür','xG','Sonuç','Hazırlayan'],shots.map(q=>({cells:[fdReportMinute(q),esc(club(q.team)?.name||'—'),esc(q.player||'—'),esc(({open:'Akan oyun',penalty:'Penaltı',corner:'Korner',freekick:'Frikik'})[q.kind]||q.kind||'—'),q.xg.toFixed(2),q.goal?'Gol':q.on?'İsabet':'Dışarı',esc(q.creator||'—')]})));
}
// Read saved telemetry without modifying the career or fabricating missing observations.
function fdTelemetrySummary(t){
 if(!t||!Array.isArray(t.zones)||t.zones.length!==24||!t.nodes||!t.edges)return null;
 const zones=t.zones.map(v=>Number.isFinite(v)&&v>=0?Math.floor(v):0);
 const links=Object.entries(t.edges).map(([key,count])=>{const [from,to]=key.split(':');return {from,to,count}}).filter(q=>q.from!==q.to&&Object.hasOwn(t.nodes,q.from)&&Object.hasOwn(t.nodes,q.to)&&Number.isInteger(q.count)&&q.count>0).sort((a,b)=>b.count-a.count||a.from.localeCompare(b.from)||a.to.localeCompare(b.to));
 return {zones,samples:zones.reduce((n,v)=>n+v,0),links,linked:links.reduce((n,q)=>n+q.count,0),completed:t.completed??0,unlinked:t.unlinked??0};
}
function fdTelemetryPanel(r){
 const telemetry=r?.detail?.telemetry;if(telemetry?.version!==1)return '<section class="card"><h3>Pas bağlantıları ve saha yerleşimi</h3><p>Bu maçta yeni analiz verileri kaydedilmemiş.</p></section>';
 return '<section class="card fd-telemetry"><div class="fd-elite-eyebrow">KONUM VE PAS MODELİ</div><h3>Pas bağlantıları ve saha yerleşimi</h3><p class="muted">'+(telemetry.model==='chain'?'Pas ağı, hücum zincirinde topu devralan modellenmiş oyuncuları gösterir.':'Pas alıcısı tamamlanan paslara mesafe, mevki ve pas tarzından atanır.')+' '+(telemetry.movement==='role-targets'?'Yerleşim, hücum/savunma anındaki rol ve kondisyon temelli hedef konumlardan örneklenir.':'Yerleşim, her dakika dizilişteki oyuncu konumlarından örneklenir.')+' Gerçek fiziksel hareket takibi değildir.</p><div class="fd-telemetry-grid">'+[r.a,r.b].map(id=>{
 const t=telemetry.teams?.[id],d=fdTelemetrySummary(t);if(!d)return '<div class="card">Bu takım için kayıt yok.</div>';
 const top=d.links.slice(0,12),peak=Math.max(1,...d.zones),name=key=>esc(t.nodes[key]?.name||'—');
 const zoneSvg='<svg viewBox="0 0 300 204" class="fd-zone-map" role="img" aria-label="Diziliş yerleşim yoğunluğu"><rect x="6" y="6" width="288" height="192" rx="4" fill="#123e2c"/>'+d.zones.map((v,i)=>'<rect x="'+(6+i%6*48)+'" y="'+(6+Math.floor(i/6)*48)+'" width="48" height="48" fill="#f0bb58" opacity="'+(v/peak*.83).toFixed(3)+'"><title>'+v+' oyuncu-dakika örneği</title></rect>').join('')+'<g stroke="#e0eee4" stroke-width="1" fill="none"><rect x="6" y="6" width="288" height="192"/><path d="M150 6V198 M6 48H54V156H6 M294 48H246V156H294"/><circle cx="150" cy="102" r="26"/></g></svg>';
 const positions={GK:[23,102],CB:[73,102],LB:[74,28],RB:[74,176],DM:[116,102],CM:[151,102],AM:[186,102],LM:[143,28],RM:[143,176],LW:[223,28],RW:[223,176],ST:[265,102]},keys=[...new Set(top.flatMap(q=>[q.from,q.to]))],coords={};
 for(const pos of Object.keys(positions)){const group=keys.filter(k=>t.nodes[k]?.pos===pos);group.forEach((k,i)=>{const [x,y]=positions[pos];coords[k]=[x,Math.max(14,Math.min(190,y+(i-(group.length-1)/2)*18))]})}
 const max=Math.max(1,...top.map(q=>q.count)),network='<svg class="fd-pass-network" viewBox="0 0 300 204" role="img" aria-label="En sık modellenen pas bağlantıları"><rect x="6" y="6" width="288" height="192" rx="4" fill="#12303d" stroke="#6b8790"/><path d="M150 6V198" stroke="#a5c3cd" opacity=".35"/>'+top.filter(q=>coords[q.from]&&coords[q.to]).map(q=>'<path d="M'+coords[q.from].join(' ')+'L'+coords[q.to].join(' ')+'" stroke="#82d9c4" stroke-width="'+(1+q.count/max*4).toFixed(1)+'" opacity=".65"><title>'+name(q.from)+' → '+name(q.to)+' · '+q.count+'</title></path>').join('')+keys.filter(k=>coords[k]).map((k,i)=>'<g transform="translate('+coords[k].join(' ')+')"><circle r="9" fill="#163b47" stroke="#a8dfd1"/><text text-anchor="middle" y="3" font-size="7" fill="#fff">'+(i+1)+'</text><title>'+name(k)+'</title></g>').join('')+'</svg>';
 return '<div class="card fd-telemetry-team"><h4>'+esc(club(id)?.name||'Kulüp')+'</h4><p>'+d.linked+' bağlantılı pas / '+d.completed+' tamamlanan pas · '+d.samples+' oyuncu-dakika örneği</p><h5>Yerleşim yoğunluğu → Hücum</h5>'+zoneSvg+'<small>Renk yoğunluğu, takımın en yoğun bölgesine göre ölçeklenir.</small><h5>Pas ağı · En sık 12 bağlantı</h5>'+network+(keys.length?'<div class="fd-pass-key">'+keys.map((k,i)=>'<span>'+String(i+1)+'. '+name(k)+'</span>').join('')+'</div>':'<p>Bağlantı kaydı yok.</p>')+table(['Pas veren','Pas alan (model)','Sayı'],top.map(q=>({cells:[name(q.from),name(q.to),q.count]})))+'</div>';
 }).join('')+'</div></section>';
}
// Replay is a schematic reconstruction of a recorded shot, not another simulation.
function fdReplayShots(report){
 const d=fdShotAnalytics(report);if(!d)return [];
 return d.shots.filter(q=>Number.isFinite(q.x)&&Number.isFinite(q.y)&&q.x>=0&&q.x<=100&&q.y>=0&&q.y<=100);
}
function fdReplayFrame(q,progress){
 const p=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0)),x=8+q.x*.96,y=8+q.y*.64;
 const result=q.goal?'goal':q.on?'on':'off',endX=result==='on'?104:106,endY=result==='off'?(q.y<50?29:51):40;
 const t=Math.max(0,(p-.22)/.78),curve=(result==='off'?1.8:1.1)*Math.sin(t*Math.PI);
 return {x:x+(endX-x)*t,y:y+(endY-y)*t-curve,startX:x,startY:y,endX,endY,result};
}
let fdReplayView={root:null,shots:[],index:0,progress:0,raf:0,last:null,running:false};
function fdReplayStop(){
 const v=fdReplayView;if(v.raf)cancelAnimationFrame(v.raf);v.raf=0;v.running=false;v.last=null;
 if(v.root?.isConnected){const b=v.root.querySelector('.fd-replay-play');if(b)b.textContent=v.progress>=1?'Tekrar oynat':'Oynat'}
}
function fdReplayPaint(){
 const v=fdReplayView,root=v.root,q=v.shots[v.index];if(!root?.isConnected||!q)return;
 const f=fdReplayFrame(q,v.progress),ball=root.querySelector('.fd-replay-ball'),shooter=root.querySelector('.fd-replay-shooter'),trail=root.querySelector('.fd-replay-trail');
 ball.setAttribute('cx',f.x.toFixed(2));ball.setAttribute('cy',f.y.toFixed(2));
 shooter.setAttribute('transform','translate('+f.startX.toFixed(2)+' '+f.startY.toFixed(2)+')');
 trail.setAttribute('d','M'+f.startX+' '+f.startY+'L'+f.x+' '+f.y);
 root.querySelector('.fd-replay-range').value=String(Math.round(v.progress*100));
 root.querySelector('.fd-replay-progress').textContent=Math.round(v.progress*100)+'%';
 const status=root.querySelector('.fd-replay-status'),label=v.progress>=1?(q.goal?'GOL':q.on?'İSABETLİ ŞUT · GOL DEĞİL':'İSABETSİZ ŞUT'):v.progress<.22?'Şut konumu':'Topun temsili hareketi';if(status.textContent!==label)status.textContent=label;
 root.dataset.result=f.result;
}
function fdReplaySelect(index){
 const v=fdReplayView;if(!v.root?.isConnected||!Number.isInteger(index)||index<0||index>=v.shots.length)return;
 fdReplayStop();v.index=index;v.progress=0;
 const q=v.shots[index],root=v.root,clubName=club(q.team)?.name||'Kulüp';
 root.querySelector('.fd-replay-select').value=String(index);
 root.querySelector('.fd-replay-title').textContent=fdReportMinute(q)+'′ · '+(q.player||'—')+' · '+clubName;
 root.querySelector('.fd-replay-meta').textContent=({open:'Akan oyun',penalty:'Penaltı',corner:'Korner',freekick:'Frikik'})[q.kind]||'Şut';
 root.querySelector('.fd-replay-meta').textContent+=' · '+q.xg.toFixed(2)+' xG'+(q.creator?' · Hazırlayan: '+q.creator:'');
 root.querySelector('.fd-replay-prev').disabled=index===0;root.querySelector('.fd-replay-next').disabled=index===v.shots.length-1;
 fdReplayPaint();root.querySelector('.fd-replay-play').textContent='Oynat';
}
function fdReplaySeek(value){const v=fdReplayView;if(!v.root?.isConnected)return;fdReplayStop();v.progress=Math.max(0,Math.min(1,Number(value)/100||0));fdReplayPaint();v.root.querySelector('.fd-replay-play').textContent=v.progress>=1?'Tekrar oynat':'Oynat'}
function fdReplayTick(now){
 const v=fdReplayView;if(!v.running||!v.root?.isConnected||document.hidden||$('modal')?.classList.contains('hidden')){fdReplayStop();return}
 if(v.last!==null)v.progress=Math.min(1,v.progress+Math.min(100,Math.max(0,now-v.last))/2600);v.last=now;fdReplayPaint();
 if(v.progress>=1){fdReplayStop();return}v.raf=requestAnimationFrame(fdReplayTick);
}
function fdReplayToggle(){
 const v=fdReplayView;if(!v.root?.isConnected||!v.shots.length)return;
 if(v.running){fdReplayStop();return}
 if(v.progress>=1)v.progress=0;
 if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){fdReplaySeek(100);return}
 v.running=true;v.last=null;v.root.querySelector('.fd-replay-play').textContent='Duraklat';fdReplayPaint();v.raf=requestAnimationFrame(fdReplayTick);
}
function fdReplayPanel(report){
 const shots=fdReplayShots(report);if(!shots.length)return '<section class="card"><h3>Pozisyon tekrarları</h3><p>Geçerli konumlu şut kaydı bulunmuyor.</p></section>';
 return '<section class="card fd-replay"><div class="fd-elite-eyebrow">POZİSYON STÜDYOSU · TEMSİLİ</div><h3>Pozisyon tekrarları</h3><label>Kaydedilen şut <select class="fd-replay-select" onchange="fdReplaySelect(Number(this.value))">'+shots.map((q,i)=>'<option value="'+i+'">'+fdReportMinute(q)+'′ · '+esc(q.player||'—')+' · '+(q.goal?'Gol':q.on?'İsabetli':'İsabetsiz')+'</option>').join('')+'</select></label><h4 class="fd-replay-title"></h4><p class="fd-replay-meta"></p><svg viewBox="0 0 114 80" class="fd-replay-pitch" role="img" aria-label="Şutun temsili hareketi, hücum yönü sağa"><rect width="114" height="80" rx="3" fill="#122a31"/><rect x="8" y="8" width="96" height="64" fill="#286443"/>'+Array.from({length:8},(_,i)=>'<rect x="'+(8+i*12)+'" y="8" width="12" height="64" fill="#fff" opacity="'+(i%2?.045:0)+'"/>').join('')+'<g fill="none" stroke="#dbe9de" stroke-width=".4"><rect x="8" y="8" width="96" height="64"/><path d="M56 8V72 M104 20H88V60H104 M104 31H98V49H104 M104 35H110V45H104 M8 20H24V60H8 M8 31H14V49H8"/><circle cx="56" cy="40" r="8"/></g><path class="fd-replay-trail" stroke="#e9d685" stroke-width=".75" fill="none" stroke-dasharray="1.2 .8"/><g class="fd-replay-shooter"><circle r="3" fill="#8bd6c6" stroke="#132c31" stroke-width=".55"/></g><circle class="fd-replay-ball" r="1.25" fill="#fff" stroke="#142b24" stroke-width=".3"/></svg><div class="fd-replay-status" aria-live="polite"></div><div class="fd-replay-controls"><button class="fd-replay-prev" onclick="fdReplaySelect(fdReplayView.index-1)">Önceki</button><button class="primary fd-replay-play" onclick="fdReplayToggle()">Oynat</button><button class="fd-replay-next" onclick="fdReplaySelect(fdReplayView.index+1)">Sonraki</button></div><label class="fd-replay-scrub">Gösterim ilerlemesi <input class="fd-replay-range" type="range" min="0" max="100" value="0" oninput="fdReplaySeek(this.value)"><span class="fd-replay-progress">0%</span></label><p class="muted">Kayıttaki dakika, oyuncu, şut sonucu ve xG korunur. Topun yolu ve bitiş noktası temsili olarak çizilir; pozisyonun gerçek hareket kaydı değildir. Maç yeniden simüle edilmez.</p></section>';
}
function fdReplayMount(report){
 fdReplayStop();const root=$('modalContent')?.querySelector('.fd-replay');
 fdReplayView={root,shots:fdReplayShots(report),index:0,progress:0,raf:0,last:null,running:false};
 if(root)fdReplaySelect(0);
}
function fdMatchShootoutPanel(r){
 const q=r?.shootout;if(!q)return '';
 return '<section class="card"><h3>Seri penaltılar · '+q.scores.join(' – ')+'</h3><p>Kazanan: '+esc(club(q.winner)?.name||'Kulüp')+(q.capped?' · Simülasyon güvenlik sınırıyla belirlendi.':q.administrative?' · Yeterli uygun oyuncu yok.':'')+'</p>'+table(['Tur','Kulüp','Oyuncu','Sonuç'],q.kicks.map(k=>({cells:[k.round,esc(club(k.side)?.name||'—'),esc(k.name),k.goal?'Gol':k.result==='save'?'Kurtarış':'Kaçtı']})))+'</section>';
}
const fdAdvancedReportBefore=fdMatchReport;
fdMatchReport=function(i){fdReplayStop();fdAdvancedReportBefore(i);const r=S.fdMatchReports?.[i];if(r){$('modalContent').insertAdjacentHTML('beforeend',fdReplayPanel(r)+fdMatchShotPanel(r)+fdMatchShootoutPanel(r)+fdTelemetryPanel(r));fdReplayMount(r)}};
const fdAdvancedProfileBefore=playerProfile;
playerProfile=function(id){fdAdvancedProfileBefore(id);const p=playerById(id);if(!p||!S||S.fdShared)return;
 $('modalContent').insertAdjacentHTML('beforeend','<div class="card"><h3>Gelişmiş maç performansı</h3><p>xG '+(p.fdXg||0).toFixed(2)+' · xA '+(p.fdXa||0).toFixed(2)+' · Maç puanı '+(p.fdRatingGames?(p.fdRatingSum/p.fdRatingGames).toFixed(2):'—')+'</p><small>Bu sürümde oynanan maçların birikimi; xA şutu hazırlayan oyuncuya yazılan şutun gol olasılığıdır. Eski maçlara dönük tahmin yapılmaz.</small></div>')};

/* Academy & Contracts: optional, solo-only career extension. */
function fdDevData(s,create=false){
 if(!s||s.fdShared)return null;
 if(s.fdDev)return s.fdDev.version===1&&Array.isArray(s.fdDev.history)&&(!s.fdDev.league||Array.isArray(s.fdDev.league.teams))?s.fdDev:null;
 return create?(s.fdDev={version:1,league:null,history:[]}):null;
}
function fdDevSchedule(ids){
 if(!Array.isArray(ids)||ids.length<4||ids.length>8||ids.length%2||new Set(ids).size!==ids.length)return [];
 const rotation=ids.slice(),first=[];
 for(let r=0;r<ids.length-1;r++){const pairs=[];for(let i=0;i<ids.length/2;i++){const a=rotation[i],b=rotation[rotation.length-1-i];pairs.push((r+i)%2?[b,a]:[a,b])}first.push(pairs);rotation.splice(1,0,rotation.pop())}
 return first.concat(first.map(round=>round.map(([a,b])=>[b,a])));
}
function fdDevYouth(p){return !!p&&p.age<=23&&p.age>=15}
function fdDevPool(team,ids,when){
 const allowed=ids?new Set(ids):null;
 return team.filter(p=>fdDevYouth(p)&&(!allowed||allowed.has(p.id))&&!p.injury&&p.fitness>=65&&p.fdDevSeniorWeek!==when&&!(p.fdBan>0)).sort((a,b)=>b.ability-a.ability||a.id-b.id);
}
function fdDevSide(team,history=null){
 // Reserve football gives comparable prospects a fairer share of minutes, with positional balance.
 const rank=p=>p.ability+Math.min(10,Math.max(0,(p.potential??p.ability)-p.ability)*.2)-Math.min(14,(history?.[p.id]?.minutes||0)/60*2);
 const pool=history?team.slice().sort((a,b)=>rank(b)-rank(a)||a.id-b.id):team;
 const keeper=pool.find(p=>p.pos==='GK'),limit=keeper?6:7,field=pool.filter(p=>p.pos!=='GK'),out=[];
 if(history){for(const group of [['LB','CB','RB'],['DM','CM','AM','LM','RM'],['LW','ST','RW']])out.push(...field.filter(p=>group.includes(p.pos)).slice(0,2))}
 for(const p of field){if(out.length>=limit)break;if(!out.includes(p))out.push(p)}
 const selected=keeper?[keeper,...out]:out;
 return {selected,power:selected.reduce((n,p)=>n+p.ability*(.65+.0035*p.fitness),0)/7*(keeper?1:.9)};
}
function fdDevRandom(seed){let x=(seed>>>0)||1;return ()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function fdDevScore(a,b,seed){
 if(a.selected.length<5||b.selected.length<5)return {g1:a.selected.length>=5?3:0,g2:b.selected.length>=5?3:0,forfeit:true};
 const rng=fdDevRandom(seed),lambdaA=Math.max(.5,Math.min(4,1.65+(a.power-b.power)*.035+.15)),lambdaB=Math.max(.5,Math.min(4,1.65+(b.power-a.power)*.035));
 const poisson=lambda=>{let n=0,k=1;do{k*=rng();n++}while(k>Math.exp(-lambda)&&n<12);return n-1};
 return {g1:poisson(lambdaA),g2:poisson(lambdaB),forfeit:false};
}
function fdDevTableUpdate(rows,a,b,result){
 const x=rows[a],y=rows[b];if(!x||!y||a===b)return false;
 const {g1,g2,forfeit}=result;
 for(const [r,g,h] of [[x,g1,g2],[y,g2,g1]]){r.p++;r.gf+=g;r.ga+=h;r.w+=Number(g>h);r.d+=Number(g===h);r.l+=Number(g<h);r.pts+=forfeit&&g===0&&h===0?0:g>h?3:g===h?1:0}
 return true;
}
function fdDevRanking(l){return Object.values(l?.rows||{}).slice().sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id-b.id)}
function fdDevCanAssign(team,ids){
 const ready=team.filter(p=>!ids.includes(p.id)&&!p.injury&&!(p.fdBan>0));
 return ready.filter(p=>p.pos!=='GK').length>=10&&ready.some(p=>p.pos==='GK');
}
function fdDevBuild(s,c,ids,clubs,getRoster){
 const own=getRoster(c.id),selected=[...new Set(ids)].filter(id=>own.some(p=>p.id===id&&fdDevYouth(p)));
 if(selected.length<7||selected.length>12||!fdDevCanAssign(own,selected))return null;
 const candidates=clubs.filter(z=>z.id!==c.id&&z.country===c.country).map(z=>({id:z.id,n:getRoster(z.id).filter(fdDevYouth).length})).filter(z=>z.n>=5).sort((a,b)=>b.n-a.n||a.id-b.id);
 const total=Math.min(8,2*Math.floor((candidates.length+1)/2));if(total<4)return null;
 const teams=[c.id,...candidates.slice(0,total-1).map(z=>z.id)],schedule=fdDevSchedule(teams);
 if(s.week+2*(schedule.length-1)>52)return null;
 return {club:c.id,year:s.year,start:s.week,teams,schedule,round:0,assigned:selected,rows:Object.fromEntries(teams.map(id=>[id,{id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}])),results:[],players:{}};
}
function fdDevSeniorPool(c,pool,honor){
 if(!honor||!S||S.fdShared||c.id!==S.manager.club)return pool;
 const l=fdDevData(S)?.league;if(!l||l.club!==c.id||l.year!==S.year||l.round>=l.schedule.length)return pool;
 const assigned=new Set(l.assigned),senior=pool.filter(p=>!assigned.has(p.id));
 return senior.filter(p=>p.pos!=='GK').length>=10&&senior.some(p=>p.pos==='GK')?senior:pool;
}
function fdDevMarkSenior(p,c,minutes){
 if(!minutes||!fdDevYouth(p)||!S||S.fdShared)return;
 const l=fdDevData(S)?.league;
 if(l&&l.year===S.year&&l.round<l.schedule.length&&l.teams.includes(c.id))p.fdDevSeniorWeek=S.year*52+S.week;
}
function fdDevSubmit(form){
 const c=me();if(!c||S.fdShared||S.manager.retired)return;
 const d=fdDevData(S),l=d?.league,team=roster(c.id),ids=[...new Set(Array.from(form.querySelectorAll('input[name="youth"]:checked'),x=>Number(x.value)))].filter(id=>team.some(p=>p.id===id&&fdDevYouth(p)));
 if(ids.length<7||ids.length>12||!fdDevCanAssign(team,ids)){message='7–12 genç seç; A takımda hazır 10 saha oyuncusu ve bir kaleci kalmalı.';render();return}
 if(l&&l.year===S.year){if(l.club!==c.id||l.round>=l.schedule.length)return;l.assigned=ids}
 else {const league=fdDevBuild(S,c,ids,S.clubs,roster);if(!league){message='En az üç bölgesel rakip ve yeterli sezon haftası gerekli.';render();return}const x=fdDevData(S,true);if(!x)return;x.league=league}
 autoLineup();commit('Gelişim kadrosu kaydedildi.');
}
function fdDevArchive(s){
 const x=fdDevData(s),l=x?.league;if(!l)return;
 if(l.year===s.year){for(const p of s.players){const minutes=l.players?.[p.id]?.minutes;if(p.club===l.club&&fdDevYouth(p)&&Number.isFinite(minutes)&&minutes>0)p.fdDevSeasonMinutes=Math.min(1800,minutes)}}
 const ranks=fdDevRanking(l);x.history=x.history.filter(q=>q.year!==l.year).concat({year:l.year,club:l.club,round:l.round,total:l.schedule.length,rank:ranks.findIndex(r=>r.id===l.club)+1,champion:l.round===l.schedule.length?ranks[0]?.id||0:0}).slice(-20);x.league=null;
}
function fdDevWeek(){
 const x=fdDevData(S),l=x?.league;if(!l||l.year!==S.year||l.round>=l.schedule.length||S.week<l.start+2*l.round)return;
 const when=S.year*52+S.week,owner=club(l.club);if(!owner)return;
 l.assigned=l.assigned.filter(id=>{const p=playerById(id);return p?.club===l.club&&fdDevYouth(p)});
 for(const [a,b] of l.schedule[l.round]){
  const first=fdDevSide(fdDevPool(roster(a),a===l.club?l.assigned:null,when),a===l.club?l.players:null),second=fdDevSide(fdDevPool(roster(b),b===l.club?l.assigned:null,when),b===l.club?l.players:null);
  const result=fdDevScore(first,second,(S.year*997+S.week*133+a*19+b*31)>>>0);
  fdDevTableUpdate(l.rows,a,b,result);l.results.push({a,b,...result,week:S.week});
  if(!result.forfeit&&(a===l.club||b===l.club)){
   const side=a===l.club?first:second,quality=(owner.facilities?.academy||10)/20;
   for(const p of side.selected){const r=l.players[p.id]||(l.players[p.id]={apps:0,minutes:0});r.apps++;r.minutes+=60;p.fitness=Math.max(0,p.fitness-5);
    if(p.ability<p.potential&&fdDevRandom((p.id*391+when*31)>>>0)()<.025+.075*quality*(p.professionalism||10)/20){p.ability++;updateValue(p)}}
   const cost=Math.max(500,Math.round(owner.revenue*.000012/100)*100);record(owner,'Gelişim ligi organizasyonu',-cost);fdEconomyEnsureCash(owner);
  }
 }
 l.round++;
 if(l.club===S.manager.club){const r=l.results.slice(-l.teams.length/2).find(z=>z.a===l.club||z.b===l.club);if(r)log('U23 gelişim ligi: '+club(r.a)?.name+' '+r.g1+'–'+r.g2+' '+club(r.b)?.name+(r.forfeit?' (hükmen)':''))}
}
function fdDevPage(c){
 if(!c||S.fdShared)return '';
 const x=fdDevData(S),l=x?.league,own=l?.club===c.id&&l.year===S.year,active=own&&l.round<l.schedule.length,young=roster(c.id).filter(fdDevYouth).sort((a,b)=>b.potential-a.potential||a.id-b.id);
 return '<section class="card"><div class="fd-v19-heading"><div><small>OYUNCU GELİŞİMİ / U23</small><h3>Gelişim ligi ve rezerv kadro</h3></div><span class="fd-v19-tag">'+(active?'Devam ediyor':own?'Tamamlandı':'İsteğe bağlı')+'</span></div><p>7 kişilik U23 bölgesel gelişim ligi; 4–8 kulüp, çift devre, iki haftada bir 60 dakikalık maç. En az beş hazır oyuncu gerekir. A takımda aynı hafta süre alanlar kullanılmaz. Gelişim kadrosunda mevki dengesi ve önceki forma süreleri dikkate alınır; rezerv dakikaları A takım istatistiklerini değiştirmeden gençlerin sezonluk gelişimine katkı sağlar. Resmi 11 kişilik rezerv ligi değildir.</p>'+
 ((!l||l.year!==S.year||active)?'<form onsubmit="event.preventDefault();fdDevSubmit(this)"><h4>Rezerv oyuncularını seç (7–12)</h4>'+table(['Seç','Oyuncu','Mevki','Yaş','Yetenek','Potansiyel','Hazır'],young.map(p=>({cells:['<input type="checkbox" name="youth" value="'+p.id+'" '+(own&&l.assigned.includes(p.id)?'checked':'')+' aria-label="'+esc(p.name)+'">',esc(p.name),p.pos,p.age,p.ability,p.potential,p.fitness+'%']})))+'<button type="submit" class="primary">'+(active?'Kadroyu güncelle':'Gelişim ligine katıl')+'</button></form>':'')+
 (own?'<h4>Puan durumu · '+l.round+'/'+l.schedule.length+' tur</h4>'+table(['Kulüp','O','G','B','M','AV','P'],fdDevRanking(l).map(r=>({cells:[esc(club(r.id)?.name||'—'),r.p,r.w,r.d,r.l,r.gf-r.ga,r.pts]})))+'<h4>Fikstür ve sonuçlar</h4>'+table(['Hafta','Ev sahibi','Skor','Deplasman'],l.schedule.flatMap((pairs,i)=>pairs.filter(([a,b])=>a===c.id||b===c.id).map(([a,b])=>{const r=l.results.find(z=>z.a===a&&z.b===b);return {cells:[l.start+i*2,esc(club(a)?.name||'—'),r?r.g1+'–'+r.g2+(r.forfeit?' (H)':''):'—',esc(club(b)?.name||'—')]}})))+'<h4>Ayrı gençlik istatistikleri</h4>'+table(['Oyuncu','Maç','Dakika'],Object.entries(l.players).map(([id,r])=>({cells:[esc(playerById(Number(id))?.name||'Eski oyuncu'),r.apps,r.minutes]}))):l&&l.year===S.year?'<p>Bu sezon başka bir kulüpte başlayan organizasyon mevcut.</p>':'')+
 '<h4>Geçmiş sezonlar</h4>'+table(['Sezon','Kulüp','Tur','Sıra','Şampiyon'],(x?.history||[]).slice().reverse().map(q=>({cells:[q.year,esc(club(q.club)?.name||'—'),q.round+'/'+q.total,q.rank,esc(club(q.champion)?.name||'Tamamlanmadı')]})))+'</section>';
}
const fdV19EndBefore=endSeason;
endSeason=function(){if(!S.fdShared)fdDevArchive(S);return fdV19EndBefore()};
function fdV19LoanQuote(p){
 const fee=Math.max(10000,Math.ceil(Math.max(p.value||0,p.value*(p.contract===1?.85:1.15+(p.potential-p.ability)*.012))*1.05/1000)*1000);
 return {fee,wage:Math.max(800,Math.ceil(p.wage*1.15/100)*100),years:3,role:'rotation'};
}
function fdV19LoanCheck(p,c,l,reserved,annual){
 const q=l?.option;
 if(!p||!c||!l||!q||p.club!==c.id||l.buyer!==c.id||l.parent===c.id||![q.fee,q.wage,q.years].every(Number.isFinite)||q.fee<=0||q.wage<800||q.years!==3)return 'Geçerli satın alma opsiyonu yok.';
 if(c.ban||q.fee>c.budget||q.fee>c.cash||annual+reserved+(q.wage-p.wage)*12>c.revenue*.70)return 'Nakit, bütçe, transfer yasağı veya maaş limiti uygun değil.';
 return '';
}
function fdV19Exercise(id){
 const c=me(),p=playerById(id),d=S.fdDeals,l=d?.loans.find(z=>z.player===id&&z.buyer===c?.id);
 if(!c||!p||S.fdShared||S.manager.retired||!isWindow()||!l||l.year!==S.year)return;
 const parent=club(l.parent),q=l.option,reason=fdV19LoanCheck(p,c,l,fdCommittedWageReserve(c),salaryTotal(c));
 if(!parent||reason){message=reason||'Ana kulüp bulunamadı.';render();return}
 if(!confirm(p.name+' · '+money(q.fee)+' satın alma ve '+money(q.wage)+'/ay maaş onaylansın mı?'))return;
 record(c,'Kiralık satın alma opsiyonu',-q.fee);c.budget-=q.fee;record(parent,'Oyuncu satışları',q.fee);parent.budget+=q.fee*.7;
 const x=fdMegaState(S),z=x?.clauses.find(z=>z.player===p.id&&z.holder===parent.id),beneficiary=z&&club(z.beneficiary);
 if(z){const amount=fdMegaClausePayout(z,parent.id,q.fee);if(amount&&beneficiary){record(parent,'Sonraki satış payı gideri',-amount);record(beneficiary,'Sonraki satış payı geliri',amount);parent.budget=Math.max(0,parent.budget-amount*.7);beneficiary.budget+=amount*.7;fdEconomyEnsureCash(beneficiary);x.settlements.push({player:p.id,from:parent.id,to:beneficiary.id,amount,year:S.year,week:S.week});x.settlements=x.settlements.slice(-100)}x.clauses=x.clauses.filter(r=>r!==z)}
 d.loans=d.loans.filter(z=>z!==l);p.wage=q.wage;p.contract=q.years;p.fdTerm={role:q.role,bonus:0,release:0,agent:0};delete p.fdRoleTrack;p.morale=clamp(p.morale+5,0,100);
 S.transferHistory.unshift({year:year(),name:p.name,from:parent.name,to:c.name,fee:q.fee,player:p.id,fromId:parent.id,toId:c.id,season:S.year,week:S.week,kind:'option'});S.transferHistory=S.transferHistory.slice(0,300);
 log(p.name+' satın alma opsiyonuyla kalıcı olarak katıldı.');fdEconomyEnsureCash(c);fdEconomyEnsureCash(parent);autoLineup();commit('Satın alma opsiyonu kullanıldı.');
}
function fdV19Return(id){
 const c=me(),p=playerById(id),d=S.fdDeals,l=d?.loans.find(q=>q.player===id&&q.buyer===c?.id),parent=l&&club(l.parent);
 if(!c||!p||p.club!==c.id||!l||!parent||S.fdShared||S.manager.retired||!l.earlyReturn||!isWindow())return;
 if(!confirm(p.name+' ana kulübüne dönsün mü? Kiralama ücreti iade edilmez.'))return;
 fdRosterMove(p,parent.id);p.wage=l.wage;p.contract=l.contract;if(l.term)p.fdTerm=l.term;else delete p.fdTerm;delete p.fdRoleTrack;p.locked=false;
 d.loans=d.loans.filter(q=>q!==l);autoLineup();commit('Kiralık oyuncu erken iade hakkıyla döndü.');
}
function fdV19LoansPanel(c){
 if(!c||S.fdShared)return '';const loans=(S.fdDeals?.loans||[]).filter(q=>q.buyer===c.id||q.parent===c.id);
 return '<section class="card"><div class="fd-v19-heading"><div><small>TRANSFER / KİRALIKLAR</small><h3>Satın alma ve iade hakları</h3></div><span class="fd-v19-tag">'+loans.length+' anlaşma</span></div><p>Yeni anlaşmalarda sabit satın alma bedeli ve erken iade hakkı seçilebilir. Transfer döneminde onay ve mali kontrol gerekir. Eski sözleşmelere geriye dönük hak eklenmez.</p>'+table(['Oyuncu','Ana kulüp','Alıcı','Opsiyon','İade','İşlem'],loans.map(l=>({cells:[esc(playerById(l.player)?.name||'—'),esc(club(l.parent)?.name||'—'),esc(club(l.buyer)?.name||'—'),l.option?money(l.option.fee)+' · '+money(l.option.wage)+'/ay':'Yok',l.earlyReturn?'Var':'Yok',l.buyer===c.id?(l.option?'<button '+(!isWindow()?'disabled':'')+' onclick="fdV19Exercise('+l.player+')">Satın al</button> ':'')+(l.earlyReturn?'<button '+(!isWindow()?'disabled':'')+' onclick="fdV19Return('+l.player+')">İade et</button>':''):'—']})))+'</section>';
}
function fdV19BonusAmount(term,match){
 if(!match||!(match.minutes>0))return 0;
 const n=k=>Math.max(0,Number.isFinite(term?.[k])?term[k]:0);
 return n('bonus')*(match.goals||0)+n('appearanceBonus')+n('assistBonus')*(match.assists||0)+(match.minutes>=60&&match.against===0&&['GK','CB','LB','RB'].includes(match.pos)?n('cleanBonus'):0);
}

/* Real archived data; no reconstructed or fabricated history. */
function fdEliteSeries(rows,key){
 return rows.filter(r=>Number.isFinite(r[key])).slice(-24).map(r=>({label:r.year+'/'+r.week,value:r[key]}));
}
function fdEliteChart(rows,key,title,format,range){
 const data=fdEliteSeries(rows,key);if(data.length<2)return '<section class="card"><h4>'+esc(title)+'</h4><p class="muted">Grafik için en az iki gerçek haftalık kayıt gerekli.</p></section>';
 let lo=range?.[0]??Math.min(...data.map(x=>x.value)),hi=range?.[1]??Math.max(...data.map(x=>x.value));if(lo===hi){lo-=1;hi+=1}
 const points=data.map((r,i)=>[12+i/(data.length-1)*276,86-(r.value-lo)/(hi-lo)*72]),line=points.map(q=>q.map(x=>x.toFixed(2)).join(',')).join(' '),last=data[data.length-1];
 return '<section class="card fd-trend-card"><div class="fd-elite-eyebrow">'+esc(title)+'</div><strong>'+esc(format(last.value))+'</strong><svg viewBox="0 0 300 100" role="img" aria-label="'+esc(title+' · '+data[0].label+' – '+last.label)+'"><path d="M12 14H288M12 50H288M12 86H288" fill="none" stroke="currentColor" opacity=".14"/><polygon points="12,86 '+line+' 288,86" fill="var(--accent)" opacity=".10"/><polyline points="'+line+'" fill="none" stroke="var(--accent)" stroke-width="2.2" stroke-linejoin="round"/>'+points.map((q,i)=>'<circle cx="'+q[0].toFixed(2)+'" cy="'+q[1].toFixed(2)+'" r="2.5" fill="var(--accent)"><title>'+esc(data[i].label+' · '+format(data[i].value))+'</title></circle>').join('')+'</svg><div class="fd-trend-labels"><small>'+esc(data[0].label)+'</small><small>'+esc(last.label)+'</small></div><small>Aralık: '+esc(format(Math.min(...data.map(x=>x.value))))+' – '+esc(format(Math.max(...data.map(x=>x.value))))+'</small></section>';
}
function fdEliteHistoryCharts(rows,c){
 const own=rows.filter(r=>r.club===(c?.id||0));
 return '<div class="fd-trend-grid">'+(c?fdEliteChart(own,'fitness','Kadro kondisyonu',v=>v+'%',[0,100])+fdEliteChart(own,'morale','Takım morali',v=>v+'%',[0,100])+fdEliteChart(own,'cash','Kulüp nakdi',money):'')+fdEliteChart(rows,'wealth','Menajer serveti',money)+'</div>';
}


/* Completion master: portable tactics, player dossier, and evidence-based scope tracking. */
function fdPortableTactic(raw){
 if(!raw||raw.version!==1||!Object.hasOwn(formationMap,raw.formation)||!['balanced','attack','defense'].includes(raw.tactic))return null;
 const slots=formationMap[raw.formation],ins=raw.instructions,team=raw.team;
 if(!ins||!team||!Array.isArray(raw.roles)||raw.roles.length!==slots.length)return null;
 if(!['press','tempo','width'].every(k=>['low','normal','high'].includes(ins[k]))||!['short','mixed','direct'].includes(team.build)||!['deep','normal','high'].includes(team.line)||!['easy','normal','hard'].includes(team.tackle))return null;
 const roles=raw.roles.map((q,i)=>q&&Object.hasOwn(fdRoleDefs,q.role)&&fdRoleDefs[q.role].pos.includes(slots[i])&&['defend','support','attack'].includes(q.duty)?{role:q.role,duty:q.duty}:null);
 if(roles.some(q=>!q))return null;
 return {version:1,formation:raw.formation,tactic:raw.tactic,instructions:{press:ins.press,tempo:ins.tempo,width:ins.width},team:{build:team.build,line:team.line,tackle:team.tackle},roles};
}
function fdPortableCurrent(c,s){
 const slots=formationMap[s.formation];if(!slots)return null;
 return fdPortableTactic({version:1,formation:s.formation,tactic:s.tactic,instructions:{press:'normal',tempo:'normal',width:'normal',...s.fdInstructions},team:{build:'mixed',line:'normal',tackle:'normal',...c.fdTacticalRoles?.team},roles:slots.map((p,i)=>fdSlotRole(c,s.formation,i,p))});
}
function fdPortableRead(raw){
 if(typeof raw!=='string'||raw.length>8192)return null;
 try{return fdPortableTactic(JSON.parse(raw))}catch{return null}
}
function fdPortableDialog(){
 const c=me();if(!c||S.fdShared||fdEliteBlocked())return;
 const data=fdPortableCurrent(c,S);if(!data)return;
 showModal('<div class="fd-kicker">TAKTİK STÜDYOSU</div><h2>Taşınabilir taktik</h2><p>Bu metin diziliş, roller, görevler ve takım talimatlarını içerir. Futbolcu kimlikleri, kaptan ve duran top tercihleri taşınmaz. Başka bir solo kariyerde de kullanabilirsin.</p><label for="fdPortableText">Taktik kodu</label><textarea id="fdPortableText" rows="12" maxlength="8192" spellcheck="false">'+esc(JSON.stringify(data,null,2))+'</textarea><div class="toolbar"><button type="button" onclick="document.getElementById(\'fdPortableText\').select()">Metni seç</button><button type="button" onclick="fdPortableDownload()">Mevcut taktiği indir</button><label>Taktik dosyası yükle <input id="fdPortableFile" type="file" accept=".json,application/json" onchange="fdPortableFile(this)"></label><button type="button" class="primary" onclick="fdPortableApply()">Taktiği uygula</button></div><p id="fdPortableError" role="status"></p>');
}
function fdPortableDownload(){
 const c=me(),q=c&&fdPortableCurrent(c,S);if(!q||S.fdShared||fdEliteBlocked())return;
 const blob=new Blob([JSON.stringify(q,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='fd27-taktik.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function fdPortableFile(input){
 const file=input?.files?.[0],field=$('fdPortableText'),status=$('fdPortableError'),c=me(),career=S;
 if(!file||!field||!status||!c||S.fdShared||fdEliteBlocked())return;
 if(file.size>8192){status.textContent='Taktik dosyası en fazla 8 KB olabilir.';input.value='';return}
 try{
  const raw=await file.text();if(S!==career||me()?.id!==c.id||$('fdPortableText')!==field||!field.isConnected)return;
  const q=fdPortableRead(raw);if(!q){status.textContent='Taktik dosyası geçersiz veya uyumsuz.';return}
  field.value=JSON.stringify(q,null,2);status.textContent='Taktik dosyası okundu. Uygulamak için onay ver.';
 }catch{if($('fdPortableText')===field)status.textContent='Dosya okunamadı.'}
 finally{input.value=''}
}
function fdPortableApply(){
 const c=me();if(!c||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 const q=fdPortableRead($('fdPortableText')?.value);
 if(!q){$('fdPortableError').textContent='Taktik kodu geçersiz veya bu sürümle uyumsuz.';return}
 if(!confirm(q.formation+' taktiği uygulansın mı? Manuel ilk 11 sıfırlanır, kadro mevcut tercihe göre yeniden seçilir.'))return;
 const conf=fdRoleConfig(c);S.formation=q.formation;S.tactic=q.tactic;S.fdInstructions=q.instructions;conf.team=q.team;conf.slots[q.formation]=q.roles;delete S.manualXI;
 autoLineup();closeModal();commit('Taşınabilir taktik uygulandı.');
}
const fdCompletionRolesBefore=fdRolesPage;
fdRolesPage=function(){const c=me();return fdCompletionRolesBefore()+(c&&!S.fdShared?'<section class="card"><h3>Taşınabilir taktik</h3><p>Rol ve talimatlarını başka bir kariyere taşı; oyuncular ve sözleşmeler değiştirilmez.</p><button onclick="fdPortableDialog()">Taktik kodunu aç / içe aktar</button></section>':'')};

function fdDossierGroups(p,groups){
 return Object.entries(groups).filter(([k])=>k!=='Kalecilik'||p.pos==='GK').map(([key,keys])=>{
  const attrs=keys.map(k=>({key:k,value:p.attrs?.[k]})).filter(q=>Number.isFinite(q.value)&&q.value>=1&&q.value<=20);
  return {key,attrs,mean:attrs.length?Math.round(attrs.reduce((n,q)=>n+q.value,0)/attrs.length*10)/10:null};
 });
}
function fdDossierRows(history,id){
 return (history||[]).filter(z=>z.player===id&&Array.isArray(z.points)).flatMap(z=>z.points.map(p=>({...p,club:z.club}))).filter(p=>Number.isInteger(p.year)&&Number.isInteger(p.week)&&p.week>=1&&p.week<=52).sort((a,b)=>a.year-b.year||a.week-b.week).slice(-28);
}
function fdCareerPlayerAssessment(p,rows,role){
 if(!p||typeof p!=='object')return null;
 const notes=[];
 if(Number.isFinite(p.professionalism))notes.push(p.professionalism>=16?'Profesyonellik yüksek.':p.professionalism<=8?'Profesyonellik düşük.':'Profesyonellik orta düzeyde.');
 if(Number.isFinite(p.morale))notes.push(p.morale>=80?'Moral yüksek.':p.morale<=40?'Moral düşük.':'Moral dengeli.');
 if(Number.isFinite(p.form))notes.push(p.form>=7.5?'Son form güçlü.':p.form<=5.5?'Son form düşük.':'Son form orta düzeyde.');
 if(p.injury>0)notes.push('Sakatlık: '+p.injury+' hafta.');
 if(p.fdBan>0)notes.push('Ceza: '+p.fdBan+' maç.');
 const gap=Number.isFinite(p.potential)&&Number.isFinite(p.ability)?Math.max(0,p.potential-p.ability):null;
 if(gap!==null&&gap>=8&&p.age<=23)notes.push('Genç futbolcuda en az 8 puanlık potansiyel farkı var; gelişim garanti değildir.');
 const samples=(Array.isArray(rows)?rows:[]).filter(r=>r&&Number.isInteger(r.year)&&Number.isInteger(r.week)&&r.week>=1&&r.week<=52&&Number.isFinite(r.value)&&r.value>=0).slice().sort((a,b)=>a.year-b.year||a.week-b.week);
 const first=samples[0],last=samples[samples.length-1],value=first&&last&&(first.year!==last.year||first.week!==last.week)?{change:last.value-first.value,from:first.year+'/H'+first.week,to:last.year+'/H'+last.week}:null;
 return {notes,gap,value,role:role&&Number.isFinite(role.share)&&Number.isFinite(role.target)?{actual:Math.round(role.share*100),target:Math.round(role.target*100),count:role.count,unhappy:!!role.unhappy}:null};
}
function fdCareerAssessmentHTML(p,rows){
 const a=fdCareerPlayerAssessment(p,rows,typeof fdRoleStatus==='function'?fdRoleStatus(p):null);if(!a)return '';
 const trend=a.value?(a.value.change>0?'+':'')+money(a.value.change)+' ('+a.value.from+' → '+a.value.to+')':'Karşılaştırma için yeterli tarihli ölçüm yok.';
 return '<div class="fd-career-assessment" id="fdCareerAssessment"><h3>Menajer değerlendirmesi</h3><div class="cards">'+metric('Potansiyel farkı',a.gap===null?'—':a.gap+' puan')+metric('Kayıtlı değer değişimi',esc(trend))+(a.role?metric('Son '+a.role.count+' uygun maçta süre','%'+a.role.actual+' / hedef %'+a.role.target):'')+'</div>'+(a.notes.length?'<ul>'+a.notes.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>':'<p class="muted">Değerlendirme için yeterli veri yok.</p>')+(a.role?.unhappy?'<p class="bad">Sözleşmedeki süre beklentisi karşılanmıyor.</p>':'')+'<small>Mevcut kariyer değerleri ve kaydedilmiş ölçümler kullanılır; ayrı moral sistemi veya tahmini piyasa getirisi oluşturulmaz.</small></div>';
}
function fdDossierPanel(p){
 const groups=fdDossierGroups(p,attrGroups),rows=fdDossierRows(fdSportData(S)?.history,p.id),c=me(),roles=c?fdMarketRoleOptions(p,c,S.formation).slice(0,3):[];
 const rate=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&b>0&&a>=0&&a<=b?Math.round(a/b*100)+'%':'—';
 const minutes=Number.isFinite(p.fdMinutes)?p.fdMinutes:0,perf=[['Dakika',minutes],['Gol / 90',fdMegaPer90(p.goals,minutes)??'—'],['Asist / 90',fdMegaPer90(p.fdAssists||0,minutes)??'—'],['Pas isabeti',rate(p.fdCompleted,p.fdPasses)],['Şut isabeti',rate(p.fdOnTarget,p.fdShots)],['Maç puanı',p.fdRatingGames?(p.fdRatingSum/p.fdRatingGames).toFixed(2):'—']];
 return '<section class="card fd-dossier"><div class="fd-kicker">GELİŞİM VE PERFORMANS</div>'+fdCareerAssessmentHTML(p,rows)+'<h3>Özellik grubu ortalamaları</h3><div class="cards fd-dossier-metrics">'+groups.map(g=>metric(esc(g.key),(g.mean??'—')+'/20')).join('')+'</div><h3>Sezon performansı</h3><div class="cards fd-dossier-metrics fd-dossier-season">'+perf.map(([k,v])=>metric(k,v)).join('')+'</div><h3>Mevcut taktiğe uyum</h3>'+(roles.length?table(['Mevki','Rol','Uyum'],roles.map(q=>({cells:[esc(q.pos),esc(q.name),q.score+'/100']}))):'<p class="muted">Uygun taktik yuvası bulunmuyor.</p>')+'<h3>Ölçülen gelişim</h3><div class="fd-trend-grid">'+fdEliteChart(rows,'ability','Yetenek',v=>v+'/100',[0,100])+fdEliteChart(rows,'potential','Potansiyel',v=>v+'/100',[0,100])+fdEliteChart(rows,'value','Piyasa değeri',money)+fdEliteChart(rows,'minutes','Sezon dakika kaydı',v=>String(v))+'</div><small>Yalnızca kayıtlı ölçümler kullanılır; eski sezonlara veri eklenmez. Dakika serisi sezon başında sıfırlanabilir.</small></section>';
}
const fdCompletionProfileBefore=playerProfile;
playerProfile=function(id){fdCompletionProfileBefore(id);const p=playerById(id);if(!p||!S||S.fdShared)return;const el=$('modalContent'),hero=el.querySelector('.fd-player-hero');if(hero)hero.insertAdjacentHTML('afterend',fdDossierPanel(p));else el.insertAdjacentHTML('beforeend',fdDossierPanel(p))};

function fdCompletionAgenda(c,s,team,scout,offers){
 if(!c)return [];
 const rows=[],add=(page,title,count,detail)=>{if(count>0)rows.push({page,title,count,detail})};
 add('training','Sakat futbolcular',team.filter(p=>p.injury>0).length,'Sağlık ve antrenman');
 add('squad','Cezalı futbolcular',team.filter(p=>p.fdBan>0).length,'Maç kadrosu');
 add('deals','Son sözleşme yılı',team.filter(p=>p.contract<=1).length,'Yenileme değerlendirmesi');
 add('deals','Tamamlanmış gözlem raporları',scout.length,'Transfer masası');
 add('operations','Geçerli satış teklifleri',offers.length,'Sportif direktör');
 add('finance','Mali yaptırım',c.ban>0?1:0,'Kulüp maliyesi');
 add('staff','Düşük moral',team.filter(p=>Number.isFinite(p.morale)&&p.morale<55).length,'Oyuncu görüşmeleri');
 add('squad','Düşük kondisyon',team.filter(p=>!p.injury&&!(p.fdBan>0)&&Number.isFinite(p.fitness)&&p.fitness<65).length,'Rotasyon ve dinlenme');
 add('staff','Transfer talebi',team.filter(p=>p.fdTransferRequest?.active===true&&p.fdTransferRequest.club===c.id).length,'Oyuncu beklentileri');
 return rows;
}
function fdCompletionAgendaPanel(c){
 if(!c||S.fdShared)return '';
 const now=S.year*52+S.week,scout=(S.fdDeals?.reports||[]).filter(q=>q.club===c.id&&q.snapshot&&fdScoutStatus(q,now)==='ready'&&playerById(q.player)),offers=(fdSportClub(S,c.id)?.offers||[]).filter(q=>q.until>=now),rows=fdCompletionAgenda(c,S,roster(c.id),scout,offers);
 return '<section class="card fd-completion-agenda"><div class="fd-kicker">KULÜP GÜNDEMİ</div><h3>İşlem gerektiren konular</h3>'+(rows.length?rows.map(q=>'<button onclick="go(\''+q.page+'\')"><span><b>'+esc(q.title)+'</b><small>'+esc(q.detail)+'</small></span><strong>'+q.count+'</strong></button>').join(''):'<p class="muted">Bu ölçütlerde açık uyarı yok.</p>')+'</section>';
}
const fdCompletionDashboardBefore=fdEliteDashboard;
fdEliteDashboard=function(c,results,team){return fdCompletionDashboardBefore(c,results,team)+fdCompletionAgendaPanel(c)};


function fdCompletionSelectionReasons(team,line,bench,manual,excluded,ready,compatible,benchGK){
 const used=new Set(line.filter(Boolean)),subs=new Set(bench),blocked=new Set(excluded||[]);
 return team.map(p=>{
  let code='reserve',detail='Küresel kadro optimizasyonu ve yedek sıralaması sonucunda seçilmedi.';
  if(!ready(p)){code='unavailable';detail=p.injury>0?'Sakatlık nedeniyle uygun değil.':p.fdBan>0?'Ceza nedeniyle uygun değil.':'Maça hazır değil.'}
  else if(blocked.has(p.id)){code='excluded';detail='Menajer tarafından kadro dışında bırakıldı.'}
  else if(used.has(p.id)){const i=line.indexOf(p.id);code='start';detail=manual?.[i]===p.id?'Geçerli manuel mevki tercihi.':p.locked&&compatible(i,p)>=.74?'Sabitleme önceliği ve kadro optimizasyonu.':'Mevki, rol ve seçili kadro stratejisinin ortak sonucu.'}
  else if(subs.has(p.id)){code='bench';detail='Hazır yedekler arasındaki sıralamadan seçildi.'}
  else if(p.pos==='GK'&&!benchGK){detail='Yedek kaleci tercihi kapalı.'}
  return {id:p.id,code,detail};
 });
}
function fdCompletionSelectionPanel(c){
 if(!c||S.fdShared)return '';
 const team=roster(c.id),slots=formationMap[S.formation]||POS,line=choose(c,S.mode,S.formation,true),bench=chooseBench(c,line,S.mode),manual=fdManual(c,true,S.formation),excluded=fdMegaClub(S,c.id)?.excluded||[],rows=fdCompletionSelectionReasons(team,line,bench,manual,excluded,fdReady,(i,p)=>fit(slots[i],p),S.benchGK!==false),names={start:'İlk 11',bench:'Yedek',reserve:'Seçilmedi',excluded:'Kadro dışı',unavailable:'Uygun değil'};
 const order={start:0,bench:1,unavailable:2,excluded:3,reserve:4},byId=new Map(team.map(p=>[p.id,p]));
 rows.sort((a,b)=>order[a.code]-order[b.code]||byId.get(b.id).ability-byId.get(a.id).ability||a.id-b.id);
 return '<section class="card fd-selection-report"><div class="fd-kicker">AKILLI ASİSTAN</div><h3>Kadro seçim raporu</h3><p>Mevcut '+esc(modes[S.mode]||S.mode)+' stratejisi · '+esc(S.formation)+' · Güncel kadro ön izlemesi. Seçim, tek oyuncunun puanından değil, bütün ilk 11 eşleştirmesinden kaynaklanır.</p>'+table(['Oyuncu','Durum','Gerekçe'],rows.map(q=>({cells:['<button onclick="playerProfile('+q.id+')">'+esc(byId.get(q.id).name)+'</button>',names[q.code],esc(q.detail)]})))+'</section>';
}
const fdCompletionOverviewBefore=fdFoundationOverview;
fdFoundationOverview=function(c){return fdCompletionOverviewBefore(c)+fdPreparationPanel(c)+fdCompletionSelectionPanel(c)};


/* Compare a small portfolio of permanent transfers, without signing or mutating any footballer. */
function fdCompletionTransferPlan(rows,c,payroll,reserved,open){
 if(!c||!Array.isArray(rows)||rows.length<1||rows.length>3||new Set(rows.map(r=>r.id)).size!==rows.length||![c.cash,c.budget,c.revenue,payroll,reserved].every(Number.isFinite)||c.revenue<=0||payroll<0||reserved<0||rows.some(r=>!Number.isSafeInteger(r.id)||r.id<=0||r.club===c.id||![r.fee,r.wage,r.interest].every(Number.isFinite)||r.fee<0||r.wage<800||r.club===0&&r.fee!==0||r.interest<0||r.interest>100))return null;
 const fee=rows.reduce((n,r)=>n+r.fee,0),wage=rows.reduce((n,r)=>n+r.wage,0),after=payroll+reserved+wage*12,limit=c.revenue*.70,issues=[],counts=new Map();
 if(!open)issues.push('Transfer dönemi kapalı.');
 if(c.ban)issues.push('Kulüp transfer yasağı altında.');
 if(fee>c.budget)issues.push('Toplam bonservis transfer bütçesini aşıyor.');
 if(fee>c.cash)issues.push('Toplam peşin ödeme nakdi aşıyor.');
 if(after>limit)issues.push('Toplam yıllık maaş, ön sözleşmeler dahil %70 sınırını aşıyor.');
 for(const r of rows)if(r.club>0)counts.set(r.club,(counts.get(r.club)||0)+1);
 const checks=rows.map(r=>({id:r.id,issues:[...(r.encumbered?['Kiralık / ön sözleşme kaydı var.']:[]),...(r.club>0&&(!Number.isInteger(r.sellerSize)||r.sellerSize-counts.get(r.club)<15)?['Satıcı kulüp tüm bu satışlardan sonra yeterli kadroyu koruyamıyor.']:[]),...(r.interest<52?['Varsayılan maaşla görüşme isteği düşük.']:[])]}));
 return {fee,wage,annual:wage*12,threeYear:fee+wage*36,budgetLeft:c.budget-fee,cashLeft:c.cash-fee,payrollAfter:after,payrollRoom:limit-after,issues,checks,ok:!issues.length&&checks.every(q=>!q.issues.length)};
}
function fdCompletionPlanPanel(c){
 if(!c||S.fdShared)return '';
 const picks=fdMegaCompareIds.map(playerById).filter(p=>p&&p.club!==c.id);
 if(!picks.length)return '';
 const deals=S.fdDeals||{},sizes=new Map(),rows=picks.map(p=>{
  if(p.club&&!sizes.has(p.club))sizes.set(p.club,roster(p.club).length);
  const wage=Math.max(800,Math.round(p.wage*1.2/100)*100);
  return {id:p.id,club:p.club,fee:asking(p),wage,interest:willingness(p,c,wage),sellerSize:sizes.get(p.club),encumbered:(deals.loans||[]).some(q=>q.player===p.id)||(deals.pre||[]).some(q=>q.player===p.id)};
 });
 const plan=fdCompletionTransferPlan(rows,c,salaryTotal(c),fdCommittedWageReserve(c),isWindow());
 if(!plan)return '<section class="card fd-transfer-plan"><h3>Toplu transfer planı</h3><p>Mevcut verilerle hesaplanamadı.</p></section>';
 const result=plan.issues.length?plan.issues.map(esc).join(' · '):plan.ok?'Bu varsayımlarda toplu mali sınırlar ve temel kontroller uygun.':'Mali sınırlar uygun; aşağıdaki oyuncu koşullarını kontrol et.';
 return '<section class="card fd-transfer-plan" id="fdPortfolioPlan"><div class="fd-kicker">SPORTİF PLANLAMA</div><h3>Toplu transfer planı · '+rows.length+' futbolcu</h3><p class="muted">Kalıcı transfer, tahmini peşin bonservis, varsayılan %20 maaş artışı (yuvarlanmış), 3 yıl, prim ve komisyon hariç. Bu bir senaryodur; teklifler gönderilmez. Gerçek teklif ayrıca doğrulanır.</p><div class="cards">'+metric('Peşin bonservis',money(plan.fee))+metric('Yıllık ek maaş',money(plan.annual))+metric('3 yıl toplam maliyet',money(plan.threeYear))+metric('Kalan bütçe',money(plan.budgetLeft))+metric('Kalan nakit',money(plan.cashLeft))+metric('Yıllık maaş kapasitesi',money(plan.payrollRoom))+'</div><p class="notice" role="status">'+result+'</p>'+table(['Futbolcu','Bonservis','Aylık maaş','Temel kontrol','İşlem'],rows.map((r,i)=>({cells:[esc(picks[i].name),money(r.fee),money(r.wage),plan.checks[i].issues.length?plan.checks[i].issues.map(esc).join(' · '):'Görüşülebilir','<button onclick="offerDialog('+r.id+')">Görüşmeyi aç</button>']})))+'<small>Satıcı kadro ve maaş sınırları toplu olarak kontrol edilir. Diğer kulüplerin eşzamanlı kararları ve pazarlık sonucunu öngörmez.</small></section>';
}


/* Eligible-match transfer requests, for the managed solo club only. No forced transfers. */
function fdCompletionRequestStep(p,concern,eligible,when){
 if(!p||!eligible||!Number.isSafeInteger(when)||!Number.isSafeInteger(p.club)||p.club<=0)return null;
 const role=p.fdTerm?.role,old=p.fdTransferRequest;
 if(!role||!concern?.status){if(old)delete p.fdTransferRequest;return null}
 const previous=old?.club===p.club&&old.role===role?old:null;
 if(!concern.status.unhappy&&!previous)return null;
 const x=previous?{...previous}:{club:p.club,role,unhappy:0,recovered:0,active:false,requested:null};
 let event=null;
 if(concern.status.unhappy){
  x.unhappy=Math.min(12,x.unhappy+1);x.recovered=0;
  const ambitious=(p.ambition??60)>=80,loyal=(p.loyalty??60)>=80,threshold=4+Number(loyal);
  if(!x.active&&x.unhappy>=threshold&&(p.morale<=65||ambitious)){x.active=true;x.requested=when;event='requested'}
 }else{
  x.unhappy=0;x.recovered=Math.min(3,x.recovered+1);
  if(x.recovered>=3){event=x.active?'withdrawn':null;delete p.fdTransferRequest;return event}
 }
 p.fdTransferRequest=x;return event;
}
function fdCompletionActiveRequests(team){
 return team.filter(p=>p.fdTransferRequest?.active===true&&p.fdTransferRequest.club===p.club&&p.fdTransferRequest.role===p.fdTerm?.role&&p.club>0).slice().sort((a,b)=>a.fdTransferRequest.requested-b.fdTransferRequest.requested||a.id-b.id);
}
function fdCompletionRequestPanel(c){
 if(!c||S.fdShared)return '';
 const team=roster(c.id),rows=fdCompletionActiveRequests(team),listed=fdSportClub(S,c.id)?.listed||[];
 return '<section class="card fd-request-desk"><div class="fd-kicker">SOYUNMA ODASI</div><h3>Transfer talepleri · '+rows.length+'</h3><p class="muted">Süregelen sözleşme rolü memnuniyetsizliği, moral ve kurgusal kişilik özellikleri talebi tetikleyebilir. Yalnızca uygun maçlar sayılır; üç memnun uygun maçtan sonra talep geri çekilebilir. Otomatik satış, maaş değişimi veya kadro cezası uygulanmaz.</p>'+(rows.length?table(['Oyuncu','Gerekçe','Sonraki adım'],rows.map(p=>{const q=p.fdTransferRequest,w=fdRoleStatus(p),pct=v=>Number.isFinite(v)?Math.round(v*100)+'%':'—';return {cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>','Forma beklentisi '+pct(w?.target)+' · Son uygun maçlar '+pct(w?.share)+' · Moral '+p.morale+'%','<button onclick="fdSportToggleList('+p.id+')">'+(listed.includes(p.id)?'Satış listesinden çıkar':'Satış listesine al')+'</button> <button onclick="fdRenewDialog('+p.id+')">Sözleşmeyi görüş</button>']}})):'<p>Şu anda etkin bir transfer talebi yok.</p>')+'</section>';
}
const fdCompletionMoodBefore=fdSquadMoodPanel;
fdSquadMoodPanel=function(c){return fdCompletionMoodBefore(c)+fdCompletionRequestPanel(c)};

/* Alternative fictional-agent packages use the same real offer form and acceptance rules. */
function fdCompletionAgentPackages(p,base){
 if(!p||!base||![p.wage,base.wage,base.agent].every(Number.isFinite)||p.wage<0||base.wage<800||base.agent<0||!Number.isInteger(base.years)||base.years<1||base.years>5)return [];
 const round=v=>Math.max(800,Math.ceil(v/100)*100),commission=v=>Math.max(0,Math.round(v/100)*100);
 const choices=[
 {key:'standard',title:'Temsilci önerisi',wage:base.wage,agent:base.agent,years:base.years,role:base.role},
 {key:'salary',title:'Yüksek maaş, düşük komisyon',wage:round(base.wage*1.06),agent:commission(base.agent*.35),years:base.years,role:base.role},
 {key:'security',title:'Uzun sözleşme, daha düşük maaş',wage:round(Math.max(p.wage*.95,base.wage*.95)),agent:commission(base.agent*1.15),years:Math.min(5,base.years+1),role:base.role}
 ];
 return choices.map(q=>({...q,total:q.wage*12*q.years+q.agent}));
}
function fdCompletionAgentSelect(id,key){
 const p=playerById(id),c=me();if(!p||!c||p.club===c.id||S.fdShared||S.manager.retired||$('fdDealType')?.value==='loan')return;
 const q=fdCompletionAgentPackages(p,fdMegaAgent(p)).find(x=>x.key===key);if(!q||!$('wage')||!$('fdAgent')||!$('years')||!$('fdRole'))return;
 $('wage').value=q.wage;$('fdAgent').value=q.agent;$('years').value=q.years;$('fdRole').value=q.role;fdPreviewDeal(id);
 const label=$('fdAgentPackageStatus');if(label)label.textContent=q.title+' forma aktarıldı. Henüz teklif gönderilmedi.';
}
function fdCompletionAgentPanel(p){
 const a=fdMegaAgent(p),choices=fdCompletionAgentPackages(p,a);
 return '<div class="card fd-agent-options"><h3>Temsilciyle alternatif şartlar</h3><p>'+esc(a.name)+' · '+esc(a.style)+' · Kurgusal ajans. Aşağıdaki seçenekler pazarlık taslağıdır; temsilci veya kulüp tarafından kabul edilmiş değildir. Kiralık görüşmede kullanılmaz.</p><div class="fd-agent-packages">'+choices.map(q=>'<article><h4>'+esc(q.title)+'</h4><small>'+q.years+' yıl · '+esc(fdRolesContract[q.role])+'</small><p>Aylık '+money(q.wage)+'<br>Komisyon '+money(q.agent)+'</p><strong>'+money(q.total)+'</strong><small>Toplam sabit sözleşme maliyeti</small><button onclick="fdCompletionAgentSelect('+p.id+',\''+q.key+'\')">Bu şartları uygula</button></article>').join('')+'</div><p id="fdAgentPackageStatus" role="status"></p><small>Bonservis, performans primleri ve diğer ücretler hariç. Mevcut transfer kuralları her seçeneği yeniden değerlendirir.</small></div>';
}
const fdCompletionAgentBefore=offerDialog;
offerDialog=function(id){fdCompletionAgentBefore(id);const p=playerById(id),c=me();if(p&&c&&p.club!==c.id&&!S.fdShared&&$('fdDealType'))$('modalContent').insertAdjacentHTML('beforeend',fdCompletionAgentPanel(p))};


/* Optional tracked negotiations. Actual AI recruitment selections create one-turn rival bids. */
function fdRaceData(s,create=false){
 if(!s||s.fdShared||s.worldVersion!==5)return null;
 if(s.fdRace)return s.fdRace.version===1&&Array.isArray(s.fdRace.watch)&&Array.isArray(s.fdRace.bids)?s.fdRace:null;
 return create?(s.fdRace={version:1,watch:[],bids:[]}):null;
}
function fdRaceBidAdd(x,p,buyer,fee,wage,when){
 if(!x||!x.watch.includes(p.id)||!Number.isSafeInteger(when)||!Number.isSafeInteger(buyer.id)||buyer.id===p.club||!Number.isFinite(fee)||fee<0||!Number.isFinite(wage)||wage<800||x.bids.length>=24||x.bids.some(q=>q.buyer===buyer.id)||x.bids.filter(q=>q.player===p.id).length>=3)return false;
 x.bids.push({player:p.id,seller:p.club,buyer:buyer.id,fee,wage,when});return true;
}
function fdRaceDue(x,when){
 return (x?.bids||[]).filter(q=>q.when===when-1).slice().sort((a,b)=>b.fee-a.fee||b.wage-a.wage||a.buyer-b.buyer||a.player-b.player);
}
function fdRaceRecord(x,q,when,state){
 if(!x||!Number.isSafeInteger(when))return;
 const history=Array.isArray(x.history)?x.history:[];
 history.push({player:q.player,buyer:q.buyer,seller:q.seller,fee:q.fee,wage:q.wage,when,state});
 x.history=history.slice(-30);
}
function fdRaceHistoryRows(x){
 return (Array.isArray(x?.history)?x.history:[]).filter(q=>q&&Number.isSafeInteger(q.player)&&q.player>0&&Number.isSafeInteger(q.buyer)&&q.buyer>0&&Number.isSafeInteger(q.when)&&Number.isFinite(q.fee)&&q.fee>=0&&['won','outbid','invalid'].includes(q.state)).slice(-30).reverse();
}
function fdRaceRunDue(x,when,find,findClub,valid,apply){
 const buyers=new Set(),players=new Set();
 if(!x)return {buyers,players};
 for(const q of fdRaceDue(x,when)){
  const p=find(q.player),b=findClub(q.buyer);
  if(players.has(q.player)){fdRaceRecord(x,q,when,'outbid');continue}
  if(!p||!b||p.club!==q.seller||buyers.has(b.id)||!valid(p,b,q)){fdRaceRecord(x,q,when,'invalid');continue}
  apply(p,b,q);buyers.add(b.id);players.add(p.id);fdRaceRecord(x,q,when,'won');
 }
 x.bids=[];return {buyers,players};
}
function fdRaceValid(p,b,q,human,deals,canAfford,minimum){
 if(!p||!b||p.club!==q.seller||human.has(p.club)||human.has(b.id)||b.id===p.club||b.ban||!Number.isFinite(q.fee)||q.fee<0||!Number.isFinite(q.wage)||q.wage<800||[...deals.pre,...deals.loans].some(d=>d.player===p.id)||!fdRecruitSellerSafe(p,minimum))return false;
 const team=roster(b.id),reserved=deals.pre.filter(d=>d.buyer===b.id).length;
 if(team.length+reserved>=28||!canAfford(b,q.fee,q.wage)||willingness(p,b,q.wage)<52||q.fee<asking(p)*.95)return false;
 const need=fdRecruitNeed(b,team,p.pos);
 if(p.ability<need.minimum||!need.missing&&p.ability<need.baseline+2)return false;
 return !fdRecruitPolicyActive(S)||fdRecruitPlanAllows(fdRecruitPlanFor(b,deals),q.fee,q.wage);
}
function fdRaceCurrent(p,c){
 const x=fdRaceData(S),when=S.year*52+S.week;
 if(!x||!p||!c||!isWindow()||p.club===c.id)return [];
 const deals=S.fdDeals||{pre:[],loans:[]};
 return fdRaceDue(x,when).filter(q=>q.player===p.id&&fdRaceValid(p,club(q.buyer),q,new Set([c.id]),deals,affordable,17));
}
function fdRaceOfferReason(p,c,t){
 if(t.type!=='permanent')return '';
 const rivals=fdRaceCurrent(p,c);if(!rivals.length)return '';
 const highest=Math.max(...rivals.map(q=>q.fee)),release=fdTerm(p).release;
 if(p.club&&!(release>0&&t.fee>=release)&&t.fee+t.deferred*.92<highest)return 'Rakip kulübün geçerli bonservis teklifini karşılamalısın: '+money(highest)+'.';
 // The player compares current interest, not wages in isolation.
 const rivalInterest=Math.max(...rivals.map(q=>willingness(p,club(q.buyer),q.wage)));
 const own=fdOfferInterest(p,c,t);
 return own<rivalInterest?'Oyuncu rakip kulübün şartlarını daha çekici buluyor. Maaş ve rol teklifini değerlendir.':'';
}
function fdRaceToggle(id){
 const p=playerById(id),c=me();if(!p||!c||p.club===c.id||S.manager.retired||S.fdShared||fdEliteBlocked())return;
 const x=fdRaceData(S,true);if(!x)return;
 if(x.watch.includes(id))x.watch=x.watch.filter(v=>v!==id);
 else {if(x.watch.length>=8){$('fdRaceStatus').textContent='En fazla sekiz hedef takip edilebilir.';return}x.watch.push(id)}
 // Already issued AI bids remain valid even when the user stops tracking.
 save();const n=$('fdRacePanel');if(n)n.outerHTML=fdRacePanel(p,c);
 const desk=$('fdRaceDesk');if(desk)desk.outerHTML=fdRaceDeskPanel(c);
}
function fdRacePanel(p,c){
 const x=fdRaceData(S);if(S.fdShared||S.worldVersion!==5)return '';
 const watched=!!x?.watch.includes(p.id),rows=fdRaceCurrent(p,c);
 return '<section class="card" id="fdRacePanel"><div class="fd-kicker">TRANSFER REKABETİ</div><h3>Rakip kulüp teklifleri</h3><p>Takip edilen hedefi AI kulübü kendi transfer sıralamasında gerçekten seçerse, bir sonraki haftaya kadar geçerli rakip teklif oluşur. İlerlediğinde rakip, mali ve sportif şartlar hâlâ uygunsa oyuncuyu alabilir. Takip tek başına teklif üretmez.</p><button onclick="fdRaceToggle('+p.id+')">'+(watched?'Rekabet takibini bırak':'Rekabeti takip et')+'</button><p id="fdRaceStatus" role="status">'+(watched?'Takip açık.':'Takip kapalı.')+'</p>'+(rows.length?table(['Rakip kulüp','Bonservis','Aylık maaş'],rows.map(q=>({cells:[esc(club(q.buyer)?.name||'—'),money(q.fee),money(q.wage)]}))):'<p>Şu an doğrulanmış rakip teklif yok.</p>')+'<small>Takibi bırakmak verilmiş teklifi iptal etmez. Kiralık ve ön sözleşme mevcut ayrı kurallarına tabidir.</small></section>';
}
const fdRaceOfferBefore=offerDialog;
offerDialog=function(id){fdRaceOfferBefore(id);const p=playerById(id),c=me();if(p&&c&&p.club!==c.id&&!S.fdShared&&$('fdDealType'))$('modalContent').insertAdjacentHTML('beforeend',fdRacePanel(p,c))};

// Stable item IDs track the original grouped list, not invented completion percentages.
// Audio is excluded by the manager's explicit silent-game requirement.
function fdCompletionItems(systems){
 return systems.flatMap(system=>system.scope.map((label,i)=>({id:system.id+'-'+String(i+1).padStart(2,'0'),system:system.id,label,state:system.id==='audio'?'excluded':'unverified'})));
}


/* Read-only transfer-race overview; removal never cancels an already issued bid. */
function fdRaceDeskRows(x,clubId,find,current){
 if(!x||!Array.isArray(x.watch))return [];
 return [...new Set(x.watch)].filter(id=>Number.isSafeInteger(id)&&id>0).map(id=>{
  const p=find(id),state=!p?'missing':p.club===clubId?'owned':'active';
  const bids=state==='active'?current(p):[];
  return {id,p:p||null,state,bids};
 }).sort((a,b)=>b.bids.length-a.bids.length||a.id-b.id);
}
function fdRaceRemoveWatch(x,id){
 if(!x||!Array.isArray(x.watch)||!Number.isSafeInteger(id)||id<=0||!x.watch.includes(id))return false;
 x.watch=x.watch.filter(q=>q!==id);return true;
}
function fdRaceDeskRemove(id){
 const c=me();if(!c||!S||S.fdShared||S.manager.retired||fdEliteBlocked())return;
 if(!fdRaceRemoveWatch(fdRaceData(S),id))return;
 save();const n=$('fdRaceDesk');if(n)n.outerHTML=fdRaceDeskPanel(c);
}
function fdRaceHistoryPanel(x){
 const rows=fdRaceHistoryRows(x);if(!rows.length)return '';
 const labels={won:'Transfer gerçekleşti',outbid:'Rakip kazandı',invalid:'Koşullar geçersiz'};
 return '<h4>Sonuçlanan rakip teklifler</h4><p class="muted">Son 30 gerçek teklif sonucu. Geçersiz teklifler, kapanan mali veya sportif koşulları da kapsar.</p>'+table(['Sezon / hafta','Futbolcu','Teklif veren','Bonservis','Sonuç'],rows.map(q=>({cells:[Math.floor((q.when-1)/52)+' / '+((q.when-1)%52+1),esc(playerById(q.player)?.name||('Oyuncu #'+q.player)),esc(club(q.buyer)?.name||('Kulüp #'+q.buyer)),money(q.fee),esc(labels[q.state])]})));
}
function fdRaceDeskPanel(c){
 if(!c||!S||S.fdShared||S.worldVersion!==5)return '';
 const rows=fdRaceDeskRows(fdRaceData(S),c.id,playerById,p=>fdRaceCurrent(p,c));
 const count=rows.reduce((n,r)=>n+r.bids.length,0);
 return '<section class="card fd-transfer-plan" id="fdRaceDesk"><div class="fd-kicker">TRANSFER REKABETİ</div><h3>Transfer takip masası</h3><div class="cards">'+metric('Takip edilen hedef',rows.length+'/8')+metric('Geçerli rakip teklif',count)+'</div><p class="muted">Rakip kulüpler yalnızca kendi gerçek AI transfer seçimleri sonucunda teklif verir. Takip listesinden çıkarmak mevcut rakip teklifi iptal etmez.</p>'+
 (rows.length?table(['Futbolcu','Durum','En yüksek rakip teklif','İşlem'],rows.map(r=>({cells:[r.p?esc(r.p.name):'Artık kayıtlı olmayan oyuncu #'+r.id,r.state==='missing'?'Kayıt bulunamadı':r.state==='owned'?'Kadromuzda':r.bids.length?r.bids.length+' rakip teklif':'Teklif yok',r.bids.length?money(Math.max(...r.bids.map(b=>b.fee))):'—',(r.state==='active'?'<button type="button" onclick="offerDialog('+r.id+')">Rekabeti incele</button> ':'')+'<button type="button" onclick="fdRaceDeskRemove('+r.id+')">Takipten çıkar</button>']}))):'<p>Henüz hedef takip edilmiyor. Transfer görüşmesinden rekabet takibini açabilirsin.</p>')+fdRaceHistoryPanel(fdRaceData(S))+'</section>';
}
const fdRaceDeskBefore=fdCompletionPlanPanel;
fdCompletionPlanPanel=function(c){return fdRaceDeskBefore(c)+fdRaceDeskPanel(c)};
