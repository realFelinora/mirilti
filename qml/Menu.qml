import QtQuick
// Sağ tık menüsü. ac(x, y, [{ad, is, alt: [...]}])
MouseArea {
    id: m
    property var ogeler: []; property var ust: []
    anchors.fill: parent; visible: false; z: 90; acceptedButtons: Qt.LeftButton | Qt.RightButton
    onPressed: visible = false; onWheel: w => w.accepted = true
    ParallelAnimation { id: gir
        NumberAnimation { target: kutu; property: "opacity"; from: 0; to: 1; duration: 140; easing.type: Easing.OutQuad }
        NumberAnimation { target: kutu; property: "scale"; from: 0.94; to: 1; duration: 180; easing.type: Easing.OutCubic } }
    function ac(x, y, l) { ust = []; ogeler = l; visible = true; gir.restart(); kutu.x = Math.max(8, Math.min(width - kutu.width - 8, x)); kutu.y = Math.max(8, Math.min(height - kutu.height - 8, y)) }
    function sec(o) { if (o.alt) { ust = ogeler; ogeler = o.alt; kutu.y = Math.max(8, Math.min(height - kutu.height - 8, kutu.y)) } else { visible = false; o.is() } }
    Rectangle {
        id: kutu; transformOrigin: Item.TopLeft; width: 250; height: Math.min(m.height - 16, ic.contentHeight + 12); radius: Tema.duz ? 4 : 16; color: Tema.yuzey2; border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.13)
        MouseArea { anchors.fill: parent }
        ListView {
            id: ic; anchors.fill: parent; anchors.margins: 6; clip: true; model: m.ogeler; boundsBehavior: Flickable.StopAtBounds
            delegate: Rectangle {
                required property var modelData
                width: ListView.view.width; height: 40; radius: Tema.duz ? 2 : 10; color: mh.hovered ? (Tema.duz ? Qt.rgba(1, 1, 1, 0.1) : Qt.alpha(Tema.vurgu, 0.22)) : "transparent"
                Text { anchors.fill: parent; anchors.leftMargin: 12; anchors.rightMargin: 12; verticalAlignment: Text.AlignVCenter; elide: Text.ElideRight; textFormat: Text.PlainText; text: modelData.ad + (modelData.alt ? "  ›" : ""); color: Tema.yazi; font.pixelSize: 14 }
                HoverHandler { id: mh } TapHandler { onTapped: m.sec(modelData) }
            }
        }
    }
}
