import QtQuick
// Sürüklenebilir çubuk (ilerleme, ses)
Item {
    id: c
    property real deger: 0; property bool pati: false; readonly property bool suruyor: ma.pressed
    property real suruk: 0; readonly property real gorunen: suruyor ? suruk : Math.max(0, Math.min(1, deger))
    // yalnızca sıçramalar canlandırılır; çalarken sürekli çizim yapmasın
    property real cizilen: gorunen; Behavior on cizilen { enabled: !c.suruyor && Math.abs(c.gorunen - c.cizilen) > 0.012; NumberAnimation { duration: 280; easing.type: Easing.OutCubic } }
    signal birakildi(real v); signal suruklendi(real v); signal tekerlek(real yon)
    height: 20
    Rectangle { anchors.verticalCenter: parent.verticalCenter; width: parent.width; height: 4; radius: 2; color: Qt.rgba(1, 1, 1, 0.3)
        Rectangle { height: parent.height; radius: 2; width: parent.width * c.cizilen; color: ma.containsMouse || c.suruyor ? Tema.vurgu : "white"; gradient: Tema.duz ? null : gr
            Gradient { id: gr; orientation: Gradient.Horizontal; GradientStop { position: 0; color: Tema.vurgu } GradientStop { position: 1; color: Tema.vurgu2 } } } }
    Rectangle { visible: !c.pati && (ma.containsMouse || c.suruyor); width: 12; height: 12; radius: 6; color: "white"; anchors.verticalCenter: parent.verticalCenter; x: c.width * c.cizilen - 6 }
    Text { visible: c.pati; text: "ฅ"; color: "white"; font.pixelSize: 17; anchors.verticalCenter: parent.verticalCenter; x: c.width * c.cizilen - width / 2; style: Text.Outline; styleColor: Tema.vurgu }
    MouseArea {
        id: ma; anchors.fill: parent; anchors.margins: -4; hoverEnabled: true; cursorShape: Qt.PointingHandCursor
        function o(x) { return Math.max(0, Math.min(1, (x - 4) / c.width)) }
        onPressed: m => { c.suruk = o(m.x); c.suruklendi(c.suruk) } onPositionChanged: m => { if (pressed) { c.suruk = o(m.x); c.suruklendi(c.suruk) } } onReleased: c.birakildi(c.suruk)
        onWheel: w => { c.tekerlek(w.angleDelta.y > 0 ? 1 : -1); w.accepted = true }
    }
}
