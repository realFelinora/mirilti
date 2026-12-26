import QtQuick
// Başlıklı, yana kayan kart sırası
Item {
    id: r
    property string ad; property var kartlar: []; property string calan: ""; property bool caliyor: false; property int kenar: 16
    signal ac(string u); signal cal(string u)
    height: visible ? 284 : 0
    Text { x: r.kenar + 8; y: 8; width: r.width - 150; elide: Text.ElideRight; textFormat: Text.PlainText; text: r.ad; color: Tema.yazi; font.pixelSize: 22; font.weight: Font.Bold }
    HoverHandler { id: h }
    Row { anchors.right: parent.right; anchors.rightMargin: r.kenar + 6; y: 4; spacing: 2; opacity: h.hovered && l.contentWidth > l.width ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 150 } }
        Dugme { boy: 32; ikon: "sol"; onBas: r.kay(-1) } Dugme { boy: 32; ikon: "sag"; onBas: r.kay(1) } }
    function kay(y) { const b = an.running ? an.to : l.contentX, w = 176; an.to = Math.max(0, Math.min(l.contentWidth - l.width, Math.round((b + y * Math.max(w, l.width - w)) / w) * w)); an.restart() }
    NumberAnimation { id: an; target: l; property: "contentX"; duration: 420; easing.type: Easing.OutCubic }
    ListView {
        id: l; x: r.kenar - 4; y: 42; width: r.width - 2 * x; height: 236; orientation: ListView.Horizontal; interactive: false; clip: true; model: r.kartlar; cacheBuffer: 600
        delegate: Kart { required property var modelData; veri: modelData; caliyor: r.caliyor && r.calan === modelData.uri; onAc: r.ac(modelData.uri); onCal: r.cal(modelData.uri) }
    }
}
