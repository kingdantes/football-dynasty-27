# Football Dynasty 27 — Tam Simülasyon Yol Haritası

## Durum: Mantık katmanlarının büyük kısmı eklendi

### Tüm modüller (public/)
- player-psychology.js
- academy-depth.js
- transfer-dynamics.js
- squad-intelligence.js
- media-fans.js
- club-ai.js
- finance-depth.js
- manager-career.js
- training-health.js
- board-management.js
- history-awards.js
- game-modes.js
- scouting-network.js
- stadium-sponsors.js
- statistics-center.js
- fd-modules-loader.js  ← tek satırla hepsini yükler

### Entegrasyon
index.html içine şunu eklemek yeterli:
<script src="fd-modules-loader.js"></script>

Ardından mevcut fonksiyonlarda (haftalık tick, profil, kadro, transfer) ilgili window.* fonksiyonları çağrılabilir.

Liste kapsamının çekirdek mantığı hazır. Canlı bağlantı bir sonraki adım.
