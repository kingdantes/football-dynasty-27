# Football Dynasty 27 — Tam Simülasyon Yol Haritası

## Durum (tek seferde eklenen katmanlar)

### Eklenen modüller
- player-psychology.js — Kişilik, moral, maç/gelişim etkisi, profil paneli
- academy-depth.js — Genç oyuncu üretimi
- transfer-dynamics.js — Transfer talebi ve pazarlık modifier’ları
- squad-intelligence.js — Moral/form/kişilik ağırlıklı kadro skoru
- media-fans.js — Taraftar memnuniyeti ve haber şablonları
- club-ai.js — AI kulüp karar iskeleti
- finance-depth.js — Projeksiyon ve finansal sağlık

### Sonraki entegrasyon adımları
1. index.html içine script tag’leri eklemek
2. Haftalık döngüde fdWeeklyPsychologyTick çağrısı
3. Oyuncu profiline fdPsychologyPanelHTML eklemek
4. Mevcut autoLineup / choose fonksiyonlarına fdSquadScore bağlamak
5. Transfer ekranına talep ve pazarlık modifier kullanmak

Tüm modüller window üzerinden erişilebilir ve geriye uyumlu tasarlandı.
