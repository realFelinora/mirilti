import QtQuick
// İki katmanlı yumuşak geçiş: yeni içerik arkada yüklenir, hazır olunca eskisinin üstünde belirir.
// icerik: "kaynak" (string) ve "hazir" (bool) özellikleri olan bir bileşen
Item {
    id: g
    property string kaynak; property int sure: 550; property Component icerik
    property int on: 0                                     // görünen katman
    property string bekleyen; property bool yuklenen: false
    readonly property Item gelen: on === 0 ? l1 : l0
    readonly property bool gelenHazir: !!gelen.item && gelen.item.hazir
    onKaynakChanged: basla()
    Component.onCompleted: basla()
    function basla() {
        if (an.running || !l0.item || !l1.item) return     // geçiş sürüyorsa bitince en son kapağa geçilir
        const o = on === 0 ? l0 : l1
        if (o.item.kaynak === kaynak) { yuklenen = false; return }
        yuklenen = true; gelen.item.kaynak = kaynak; bak()
    }
    function bak() { if (yuklenen && gelenHazir && gelen.item.kaynak === kaynak && !an.running) { yuklenen = false; gelen.opacity = 0; gelen.z = 1; (on === 0 ? l0 : l1).z = 0; an.target = gelen; an.restart() } }
    onGelenHazirChanged: bak()
    NumberAnimation { id: an; property: "opacity"; from: 0; to: 1; duration: g.sure; easing.type: Easing.InOutQuad
        onFinished: { const eski = g.on === 0 ? l0 : l1; g.on = 1 - g.on; eski.opacity = 0; g.basla() } }
    Loader { id: l0; anchors.fill: parent; sourceComponent: g.icerik }
    Loader { id: l1; anchors.fill: parent; sourceComponent: g.icerik; opacity: 0 }
}
