pragma Singleton
import QtQuick
import "Renk.mjs" as Renk
QtObject {
    id: t
    // seçilen renk: "masaustu" (masaüstünün teması; yoksa mor), hazır bir renk, "spotify" ya da "ozel" (kendi tonun)
    property string secili: Kopru.ayar("renkSecimi", "") || (Kopru.ayar("spotifyRenk", false) ? "spotify" : "masaustu")
    property real ozelTon: Kopru.ayar("renkTonu", 200)
    property bool ayarlaniyor: false                       // ton çubuğu sürüklenirken renkler hemen izler
    readonly property int sure: ayarlaniyor ? 70 : 500
    // renk geçişi sürerken parçalar kendi yumuşatmasını bırakır; yoksa her karede baştan başlayıp geriden gelirler
    property bool degisiyor: false; property Timer gecisT: Timer { interval: t.sure + 60; onTriggered: t.degisiyor = false }
    function gecisBasla() { degisiyor = true; gecisT.restart() }
    onRChanged: gecisBasla(); onDuzChanged: gecisBasla()
    function sec(kod) { secili = kod; Kopru.ayarYaz("renkSecimi", kod) }
    readonly property bool masaustuVar: Kopru.renk.accent !== undefined
    readonly property bool kedi: Kopru.renk.alt === 1      // kedi modunda hep masaüstünün renkleri
    readonly property bool duz: secili === "spotify" && !kedi          // Spotify'ın siyah-yeşil renkleri
    readonly property var r: kedi || secili === "masaustu" ? Kopru.renk : secili === "ozel" ? Renk.ozel(ozelTon) : Renk.bul(secili)
    property color zemin: duz ? "#000000" : r.bg || "#08080d"
    property color yuzey: duz ? "#121212" : r.surface || "#12111a"
    property color yuzey2: duz ? "#282828" : r.surface2 || "#1a1824"
    property color vurgu: duz ? "#1ed760" : r.accent || "#b794ff"
    property color vurguYumusak: duz ? "#3be477" : r.accentSoft || "#dccbff"
    property color vurgu2: duz ? "#1ed760" : r.accent2 || "#7c6cff"
    property color yazi: duz ? "#ffffff" : r.text || "#ece9f7"
    property color soluk: duz ? "#b3b3b3" : r.subtext || "#9b97b3"
    readonly property color secim: duz ? Qt.rgba(1, 1, 1, 0.12) : Qt.alpha(vurgu, 0.16)
    readonly property real kose: duz ? 8 : 18                // panel köşesi
    readonly property color kutu: duz ? "#1f1f1f" : Qt.alpha(yazi, 0.07)
    readonly property color kutuUst: duz ? "#2a2a2a" : Qt.alpha(vurgu, 0.2)
    readonly property color ustYazi: duz ? "black" : zemin      // vurgu renginin üstündeki simge/yazı
    // arayüz dili: Türkçe metin anahtardır, karşılığı dil/en.json'da; %1 yerine değer girer
    function c(m, x) { const s = Kopru.ceviri[m] || m || ""; return x === undefined ? s : s.replace("%1", () => x) }
    // kapak rengini masaüstü temasına yaklaştırır
    function boya(c) { return duz ? c : Qt.tint(c, Qt.alpha(vurgu2, 0.55)) }
    readonly property color uzeri: Qt.rgba(1, 1, 1, 0.08)
    property bool bulaniklik: Kopru.ayar("bulaniklik", true)
    Behavior on zemin { ColorAnimation { duration: t.sure } }
    Behavior on yuzey { ColorAnimation { duration: t.sure } }
    Behavior on yuzey2 { ColorAnimation { duration: t.sure } }
    Behavior on vurguYumusak { ColorAnimation { duration: t.sure } }
    Behavior on vurgu { ColorAnimation { duration: t.sure } }
    Behavior on vurgu2 { ColorAnimation { duration: t.sure } }
    Behavior on yazi { ColorAnimation { duration: t.sure } }
    Behavior on soluk { ColorAnimation { duration: t.sure } }
    function dk(ms) { const s = Math.max(0, Math.floor((ms || 0) / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") }
}
