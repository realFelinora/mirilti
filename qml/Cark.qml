import QtQuick
import "Teker.js" as Teker
// Bir ListView'e çark hissi verir: hız birikir, sürtünmeyle durur, liste arkadan takip eder.
// ListView'in üstüne konur (tekerlek olayını cihaz türünden bağımsız almak için).
MouseArea {
    id: c
    required property var liste
    property real takip: 0.10              // sn: büyüdükçe daha geriden gelir
    property var tk: Teker.yeni(Kopru.sistemFareSuzgeci ? { gerek: 1, pencere: 350 } : undefined)
    property int adim: 0                   // >0: satır yüksekliği; çark hep bir satırı tam ortalayarak durur
    readonly property real enUst: adim ? bas + (adim - liste.height) / 2 : 0
    readonly property real enAlt: adim ? Math.max(enUst, bas + (liste.count - 0.5) * adim - liste.height / 2) : Math.max(0, liste.contentHeight - liste.height)
    property real bas: 0; property real son: 0     // satırlardan önceki/sonraki içerik (başlık, raflar) yüksekliği
    property real eskiUst: 0
    property var hedef: null
    property real yer: 0                   // çarkın konumu; adimli listede liste kenarda durur, kutu ilk/son satıra gider
    property real hizListe: 0              // satırların gerçek hızı (kenarda kutu kayarken 0)
    onYerChanged: uygula()
    // seçili satır başta/sondayken başlık ve alttaki raflar da tam görünsün diye uçlarda liste daha hızlı kayar
    function icerik(y) {
        const enc = Math.max(0, bas + liste.count * adim + son - liste.height), r0 = enUst, r1 = enAlt
        if (r1 <= r0) return 0
        const ustB = Math.max(0, r0), altB = Math.max(0, enc - r1)
        if (r0 + ustB > r1 - altB) return Math.max(0, Math.min(enc, (y - r0) / (r1 - r0) * enc))
        if (ustB && y < r0 + ustB) y = 2 * (y - r0)
        else if (altB && y > r1 - altB) y = 2 * y - (r1 - altB)
        return Math.max(0, Math.min(enc, y))
    }
    function uygula() { liste.contentY = adim ? icerik(yer) - bas : yer }
    property real poz: 0
    property real hiz: 0
    property real takipSimdi: takip
    readonly property real esneme: Math.max(-22, Math.min(22, hizListe * 0.007))
    readonly property real bulanik: { const h = Math.abs(hizListe); return !Tema.bulaniklik || h < 350 ? 0 : Math.min(44, (h - 350) * 0.009) / Math.max(1, liste.height) }
    readonly property alias donuyor: don.running
    signal cevrildi()
    acceptedButtons: Qt.NoButton
    function sinir(y) { return Math.max(enUst, Math.min(enAlt, y)) }
    function satira(y) { return adim ? sinir(enUst + Math.round((y - enUst) / adim) * adim) : y }
    function ortala(i) { git(enUst + i * adim); }
    // pencere ya da başlık boyu değişince seçili satır aynı kalır
    onEnUstChanged: { const f = enUst - eskiUst; eskiUst = enUst; poz += f; yer += f; if (hedef !== null) hedef += f; Qt.callLater(uygula) }
    Connections { target: c.liste; enabled: c.adim > 0; function onHeightChanged() { Qt.callLater(c.uygula) } function onContentHeightChanged() { Qt.callLater(c.uygula) } function onOriginYChanged() { Qt.callLater(c.uygula) } }
    function dur() { hedef = null; tk.v = 0; don.running = false; if (!adim) yer = liste.contentY; poz = yer; hiz = 0; hizListe = 0 }
    function basa() { dur(); yer = enUst; poz = enUst; uygula() }
    function git(y, sure) { tk.v = 0; takipSimdi = sure || takip
        if (!don.running) { if (!adim) yer = liste.contentY; poz = yer }
        if (sure) { hedef = null; poz = sinir(y) } else hedef = sinir(y)      // süresiz: yumuşak kalkıp yumuşak durur
        don.running = true }
    function teker(d) { if (!don.running) { if (!adim) yer = liste.contentY; poz = yer }; if (Teker.cevir(tk, d, Date.now())) {
            hedef = null; takipSimdi = takip
            if (adim && Math.abs(d) >= 0.5) {      // hızı, tam bir satırda duracak kadar düzelt
                let y = satira(poz + tk.v * Teker.TAU); if ((y - poz) * d <= 0) y = sinir(y + Math.sign(d) * adim)
                tk.v = (y - poz) / Teker.TAU
            }
            don.running = true; cevrildi() } }
    onWheel: w => { teker(w.angleDelta.y ? -w.angleDelta.y / 120 : -w.pixelDelta.y / 15); w.accepted = true }
    onEnAltChanged: if (!adim && poz > enAlt) { poz = enAlt; if (!don.running) yer = enAlt }
    FrameAnimation {
        id: don
        onTriggered: {
            const dt = Math.min(0.05, frameTime), once = c.yer, onceL = c.liste.contentY
            if (dt <= 0) return
            if (c.hedef !== null) { const f = c.hedef - c.poz; c.poz = Math.abs(f) < 0.3 ? c.hedef : c.poz + f * (1 - Math.exp(-dt / 0.12)); if (c.poz === c.hedef) c.hedef = null }
            else {
                const vardi = c.tk.v !== 0, y = c.poz + Teker.ilerle(c.tk, dt)
                if (y <= c.enUst || y >= c.enAlt) c.tk.v = 0
                c.poz = c.sinir(y)
                if (vardi && !c.tk.v && c.adim) c.hedef = c.satira(c.poz)
            }
            const fark = c.poz - once
            c.yer = Math.abs(fark) < 0.3 ? c.poz : once + fark * (1 - Math.exp(-dt / c.takipSimdi))
            c.hiz += ((c.yer - once) / dt - c.hiz) * (1 - Math.exp(-dt / 0.07))
            c.hizListe += ((c.liste.contentY - onceL) / dt - c.hizListe) * (1 - Math.exp(-dt / 0.07))
            if (!c.tk.v && c.hedef === null && c.yer === c.poz && Math.abs(c.hiz) < 4 && Math.abs(c.hizListe) < 4) { c.hiz = 0; c.hizListe = 0; running = false }
        }
    }
    // kaydırma çubuğu
    Rectangle {
        visible: c.enAlt > c.enUst; width: 6; radius: 3; x: c.width - 6; color: sm.containsMouse || sm.pressed ? (Tema.duz ? Qt.rgba(1, 1, 1, 0.7) : Tema.vurgu) : Qt.rgba(1, 1, 1, 0.2)
        height: Math.max(36, c.height * c.height / Math.max(1, c.liste.contentHeight)); y: (c.height - height) * (c.enAlt > c.enUst ? Math.max(0, Math.min(1, (c.yer - c.enUst) / (c.enAlt - c.enUst))) : 0)
        MouseArea { id: sm; anchors.fill: parent; anchors.leftMargin: -6; hoverEnabled: true; preventStealing: true; property real b
            onPressed: m => b = m.y
            onPositionChanged: m => { if (pressed) c.git((mapToItem(c, 0, m.y).y - b) / (c.height - parent.height) * (c.enAlt - c.enUst) + c.enUst, 0.03) }
            onReleased: if (c.adim) c.git(c.satira(c.poz)) }
    }
}
