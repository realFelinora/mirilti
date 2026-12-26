import QtQuick
Item {
    id: a
    property var veri: null; property string calan: ""; property bool caliyor: false; property color renk: "#1f3a5f"
    signal ac(string u); signal cal(string u)
    readonly property alias cark: cark
    Flickable {
        id: f; anchors.fill: parent; clip: true; interactive: false; contentWidth: width; contentHeight: s.height + 24
        layer.enabled: true
        layer.effect: ShaderEffect { property real boy: cark.bulanik; property real en: Math.min(2.2, boy * f.height * 0.07) / Math.max(1, f.width); property real kose: Tema.kose; property size boyut: Qt.size(f.width, f.height); fragmentShader: "bulanik.frag.qsb" }
        Rectangle { width: parent.width; height: 330; opacity: 0.55; gradient: Gradient { GradientStop { position: 0; color: a.renk } GradientStop { position: 1; color: "transparent" } } }
        Column {
            id: s; width: parent.width; topPadding: 24; spacing: 10
            Text { x: 24; text: { const h = new Date().getHours(); return h < 5 ? Tema.c("İyi geceler") : h < 12 ? Tema.c("Günaydın") : h < 18 ? Tema.c("İyi günler") : Tema.c("İyi akşamlar") } color: Tema.yazi; font.pixelSize: 30; font.weight: Font.ExtraBold; bottomPadding: 6 }
            Grid {
                id: g; x: 24; width: parent.width - 48; columns: width > 900 ? 4 : 2; spacing: 8; bottomPadding: 16
                Repeater {
                    model: a.veri ? a.veri.kisayol : []
                    Rectangle {
                        id: kk
                        required property var modelData
                        readonly property bool bu: a.caliyor && a.calan === modelData.uri
                        width: (g.width - (g.columns - 1) * 8) / g.columns; height: 56; radius: Tema.duz ? 4 : 13; color: !Tema.duz && kh.hovered ? Qt.alpha(Tema.vurgu, 0.24) : Qt.rgba(1, 1, 1, kh.hovered ? 0.18 : 0.09); Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 120 } }
                        Kapak { id: kc; width: 56; height: 56; piksel: 112; yaricap: Tema.duz ? 4 : 13; kaynak: kk.modelData.kapak || ""; begenilen: kk.modelData.tur === "begenilen" }
                        Text { anchors.left: kc.right; anchors.leftMargin: 10; anchors.right: parent.right; anchors.rightMargin: kh.hovered || kk.bu ? 50 : 10; anchors.verticalCenter: parent.verticalCenter; wrapMode: Text.Wrap; maximumLineCount: 2; elide: Text.ElideRight; textFormat: Text.PlainText; text: kk.modelData.ad; color: kk.bu ? Tema.vurgu : Tema.yazi; font.pixelSize: 14; font.weight: Font.DemiBold }
                        HoverHandler { id: kh; cursorShape: Qt.PointingHandCursor }
                        TapHandler { onTapped: p => { if (ko.visible && ko.contains(ko.mapFromItem(kk, p.position.x, p.position.y))) a.cal(kk.modelData.uri); else a.ac(kk.modelData.uri) } }
                        Rectangle { id: ko; visible: kh.hovered || kk.bu; width: 34; height: 34; radius: 17; color: Tema.vurgu; anchors.right: parent.right; anchors.rightMargin: 10; anchors.verticalCenter: parent.verticalCenter; Ikon { anchors.centerIn: parent; ad: kk.bu ? "duraklat" : "oynat"; boy: 20; renk: Tema.ustYazi } }
                    }
                }
            }
            Repeater { model: a.veri ? a.veri.raflar : []; Raf { required property var modelData; width: s.width; ad: modelData.ad; kartlar: modelData.kartlar; calan: a.calan; caliyor: a.caliyor; onAc: u => a.ac(u); onCal: u => a.cal(u) } }
        }
    }
    Cark { id: cark; anchors.fill: parent; liste: f }
}
