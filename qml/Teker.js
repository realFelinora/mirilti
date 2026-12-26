.pragma library
// Tekerlek: ters sinyal suzgeci + carkin hiz/surtunme hesabi. Birim: px, s. Durum: {v, yon, son, ters}
var TAU = 1.0           // surtunme: buyudukce daha uzun doner
var CENTIK = 140        // tek yavas centigin toplam yolu (px)
var AZAMI = 12000       // en yuksek hiz (px/s)
// Suzgec ayari (ogrenme ekrani degistirir): yon degisimi icin art arda kac ters sinyal gerekir, ne kadar sure supheli sayilir
var VARSAYILAN = { gerek: 2, pencere: 450 }
function yeni(ayar) { return { v: 0, yon: 0, son: -1e9, ters: 0, tersT: -1e9, seri: 0, atilan: 0, geri: null, ayar: ayar || VARSAYILAN } }
// d: centik (+ asagi). Donen: sinyal kabul edildi mi
function cevir(s, d, simdi) {
    if (!d) return false
    var yon = d > 0 ? 1 : -1, ara = simdi - s.son, P = s.ayar.pencere
    if (s.yon && yon !== s.yon) {
        if (s.ayar.gerek > 1 && s.geri && s.geri.yon === yon && simdi - s.geri.t < P) {
            // az once bosta gelen "yon degisimi" yanlismis: eski yone ve hiza don
            s.v = s.geri.v * Math.exp(-(simdi - s.geri.t) / 1000 / TAU); s.seri = 0; s.geri = null; s.atilan++
        } else if (ara < P) {
            s.ters = simdi - s.tersT < P ? s.ters + 1 : 1; s.tersT = simdi
            if (s.ters < s.ayar.gerek) { s.atilan++; return false }   // hiz aynen surer
            s.atilan -= s.ters - 1; s.v = 0; s.seri = 0; s.geri = null
        } else {
            s.geri = { yon: s.yon, v: s.v, t: simdi, onay: 0 }; s.v = 0; s.seri = 0
        }
    } else if (s.geri && ++s.geri.onay >= s.ayar.gerek - 1) s.geri = null   // ayni yonde devam etti: degisim gercekmis
    s.ters = 0
    s.seri = ara < 260 ? Math.min(s.seri + Math.abs(d), 12) : 0
    s.yon = yon; s.son = simdi
    s.v += d * CENTIK / TAU * (1 + s.seri * 0.6)         // hizli cevirdikce her centik daha guclu iter
    s.v = Math.max(-AZAMI, Math.min(AZAMI, s.v))
    return true
}
// dt saniyede gidilen yol; hizi da azaltir (kare hizindan bagimsiz)
function ilerle(s, dt) {
    var k = Math.exp(-dt / TAU), yol = s.v * TAU * (1 - k)
    s.v *= k; if (Math.abs(s.v) < 8) s.v = 0
    return yol
}
