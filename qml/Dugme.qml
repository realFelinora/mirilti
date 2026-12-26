import QtQuick
Rectangle {
    id: d
    property string ikon; property bool acik: false; property bool dolu: false; property real boy: 38; property string ipucu; property color dolgu: Tema.vurgu; property bool altIpucu: false; signal bas()
    width: boy; height: boy; radius: boy / 2
    color: dolu ? dolgu : h.hovered ? Qt.rgba(1, 1, 1, 0.12) : "transparent"
    scale: t.pressed ? 0.9 : dolu && h.hovered ? 1.07 : 1
    Behavior on scale { NumberAnimation { duration: 120 } }
    Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 120 } }
    Ikon { anchors.centerIn: parent; ad: d.ikon; boy: d.boy * 0.52; renk: d.dolu ? Tema.ustYazi : d.acik ? Tema.vurgu : Tema.yazi; opacity: d.dolu || d.acik || h.hovered ? 1 : 0.75; Behavior on opacity { NumberAnimation { duration: 120 } } Behavior on renk { enabled: !Tema.degisiyor; ColorAnimation { duration: 180 } } }
    Rectangle { visible: d.acik && !d.dolu && d.ikon !== "ekli"; width: 4; height: 4; radius: 2; color: Tema.vurgu; anchors.horizontalCenter: parent.horizontalCenter; anchors.bottom: parent.bottom; anchors.bottomMargin: 2 }
    HoverHandler { id: h; cursorShape: Qt.PointingHandCursor }
    TapHandler { id: t; onTapped: d.bas() }
    Rectangle {
        visible: h.hovered && d.ipucu; z: 50; width: ip.width + 18; height: 26; radius: Tema.duz ? 4 : 13; color: Tema.yuzey2; border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.12)
        anchors.horizontalCenter: parent.horizontalCenter; y: d.altIpucu ? d.height + 6 : -height - 6
        Text { id: ip; anchors.centerIn: parent; text: d.ipucu; color: Tema.yazi; font.pixelSize: 12 }
    }
}
