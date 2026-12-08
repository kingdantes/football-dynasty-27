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
function fdFoundationResetUI(){fdFoundationTab='overview';fdFoundationQuery='';fdFoundationFilter=''}
function fdFoundationSetTab(value){if(!['overview','history','search','scope'].includes(value))return;fdFoundationTab=value;render()}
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
function fdFoundationOverview(c){
 const team=c?roster(c.id):[],q=fdFoundationSummary(team,c,S.manager,S.year,S.week),alerts=fdFoundationAlerts(q,team,c);
 const body='<div class="cards">'+metric('Kadro',q.players)+metric('Hazır kondisyon','%'+q.fitness)+metric('Moral','%'+q.morale)+metric('Son sözleşme yılı',q.expiring)+'</div><div class="fd-foundation-grid"><section class="card"><h3>Öncelikli gündem</h3>'+alerts.map(a=>'<div class="fd-foundation-alert"><div><strong>'+esc(a.title)+'</strong><p>'+esc(a.detail)+'</p></div>'+fdFoundationAction(a.page,'Aç')+'</div>').join('')+'</section><section class="card"><h3>Hızlı görev dağılımı</h3>'+(c?'<label>Kadro seçimi <select onchange="fdFoundationControl(\'mode\',this.value)">'+Object.entries(modes).map(([k,t])=>'<option value="'+esc(k)+'" '+(S.mode===k?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label><label>Antrenman <select onchange="fdFoundationControl(\'training\',this.value)">'+[['off','Menajer'],['balanced','Ekip · dengeli'],['development','Ekip · genç gelişimi']].map(([k,t])=>'<option value="'+k+'" '+((c.fdTraining?.delegation||'off')===k?'selected':'')+'>'+t+'</option>').join('')+'</select></label><label><input type="checkbox" '+(S.subAuto?'checked':'')+' onchange="fdFoundationControl(\'subs\',this.checked)"> Akıllı maç içi değişiklik</label><label><input type="checkbox" '+(S.benchGK!==false?'checked':'')+' onchange="fdFoundationControl(\'bench\',this.checked)"> Yedek kaleci</label><p class="muted">Transferler, satışlar ve sözleşmeler menajerin onayında kalır. Buradaki ayarlar mevcut motoru doğrudan kullanır.</p>':'<p>Görev devri için bir kulüp yönetmelisin.</p>')+'</section></div>';
 if(!c)return body;
 const needs=fdFoundationNeeds(team,formationMap[S.formation]||POS),finance=fdEconomyForecast(c,q.payroll,(c.fdStaff||[]).reduce((n,p)=>n+p.wage*12,0));
 return body+'<div class="fd-foundation-grid"><section class="card"><h3>Mevki derinliği</h3><p class="muted">Doğal mevki, ilk 11 yuvaları + bir yedek hedefi; çok mevkili uyumu göstermez.</p>'+table(['Mevki','Hazır','Toplam','Hedef','Eksik'],needs.map(n=>({cells:[esc(n.pos),n.available,n.total,n.target,n.gap]})))+fdFoundationAction('market','Transfer merkezini aç')+'</section><section class="card"><h3>Mali erken uyarı</h3><div class="cards">'+metric('Nakit',money(q.cash))+metric('Maaş / gelir','%'+Math.round(q.payroll/Math.max(1,q.revenue)*100))+metric('Borç',money(q.debt))+metric('İşletme tahmini',money(finance.net))+'</div><p class="muted">İşletme tahmini gelecek transfer taksitlerini ve kiralık maaş payını içermez; ayrıntı maliye ekranında.</p>'+fdFoundationAction('finance','Mali rapor')+'</section></div>';
}
function fdFoundationHistory(){
 const rows=fdFoundationState(S)?.reports||[];
 return '<section class="card"><h3>Haftalık kariyer arşivi</h3><p>İlerletilen her tamamlanmış haftanın sonunda en fazla '+fdFoundationHistoryLimit+' özet saklanır. Eski haftalara geriye dönük veri uydurulmaz. Kulüp değişiminde önceki kulüp kayıtları korunur.</p>'+table(['Sezon / hafta','Kulüp','Puan','Kond.','Moral','Sakat','Nakit','Borç','Servet'],rows.slice().reverse().map(x=>({cells:[x.year+' / '+x.week,esc(club(x.club)?.name||'İşsiz'),x.points,'%'+x.fitness,'%'+x.morale,x.injured,money(x.cash),money(x.debt),money(x.wealth)]})))+'</section>';
}
function fdFoundationSearchPage(){
 const q=fdFoundationSearch(S.players,S.clubs,fdFoundationQuery);
 return '<section class="card"><h3>Dünya genelinde arama</h3><form onsubmit="event.preventDefault();fdFoundationFind(this)" class="toolbar"><label>Futbolcu veya kulüp <input name="q" maxlength="120" value="'+esc(fdFoundationQuery)+'" placeholder="En az 2 karakter"></label><button type="submit" class="primary">Bul</button></form><p class="muted">Aksan ve kelime sırası toleranslı arama. En çok 12 futbolcu, 8 kulüp.</p><h4>Futbolcular</h4>'+table(['Oyuncu','Kulüp','Mevki','Yaş'],q.players.map(p=>({cells:['<button onclick="playerProfile('+p.id+')">'+esc(p.name)+'</button>',esc(club(p.club)?.name||'Serbest'),esc(p.pos),p.age]})))+'<h4>Kulüpler</h4>'+table(['Kulüp','Ülke','İtibar'],q.clubs.map(c=>({cells:['<button onclick="fdClubProfile('+c.id+')">'+esc(c.name)+'</button>',esc(c.country),c.rep]})))+'</section>';
}
function fdFoundationScopePage(){
 const key=fdMarketNameKey(fdFoundationFilter),rows=fdFoundationSystems.filter(x=>!key||fdMarketNameMatches([x.title,x.group,...x.scope].join(' '),key));
 return '<section class="card"><h3>41 sistem · Ana geliştirme planı</h3><p class="muted">Bu katalog hedef kapsamı gösterir. “Kısmi altyapı” tüm maddelerin tamamlandığı anlamına gelmez. Her sistem ayrı kabul testine ihtiyaç duyar.</p><form class="toolbar" onsubmit="event.preventDefault();fdFoundationFilterScope(this)"><label>Sistem veya özellik <input name="q" maxlength="120" value="'+esc(fdFoundationFilter)+'"></label><button type="submit">Filtrele</button></form><p>'+rows.length+' / '+fdFoundationSystems.length+' sistem</p>'+rows.map(x=>'<details class="fd-foundation-system"><summary><strong>'+esc(x.title)+'</strong> <small>'+esc(x.state==='planned'?'Planlandı':x.state==='gate'?'Kabul kriteri':'Kısmi altyapı')+'</small></summary><p class="muted">'+esc(x.group)+'</p><ul>'+x.scope.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul><p><strong>Kabul koşulu:</strong> '+esc(x.gate)+'</p>'+(x.page?'<button onclick="fdFoundationOpen(\''+x.id+'\')">İlgili ekranı aç</button>':'<p>Henüz ayrı bir oynanabilir ekran yok.</p>')+'</details>').join('')+'</section>';
}
function fdFoundationPage(){
 return '<h2>Menajer gündemi</h2><p class="muted">Kulübün gerçek oyun verileri, görev ayarları, dünya araması ve haftalık gelişim arşivi.</p><div class="toolbar fd-foundation-tabs">'+[['overview','Gündem'],['history','Haftalık arşiv'],['search','Dünya araması'],['scope','Ana plan']].map(([k,t])=>'<button class="'+(fdFoundationTab===k?'primary':'')+'" onclick="fdFoundationSetTab(\''+k+'\')">'+t+'</button>').join('')+'</div>'+({overview:()=>fdFoundationOverview(me()),history:fdFoundationHistory,search:fdFoundationSearchPage,scope:fdFoundationScopePage}[fdFoundationTab]||(()=>fdFoundationOverview(me())))();
}
