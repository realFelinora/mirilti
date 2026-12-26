import QtQuick
import "Teker.js" as Teker
Item {
    id: k
    property var satirlar: []; property bool zamanli: false; property real konum: 0; property bool yukleniyor: false
    property int etkin: -1; property double elleT: 0
    signal sar(real ms)
    function bul() { if (!zamanli) { etkin = -1; return } let i = -1; for (let j = 0; j < satirlar.length && satirlar[j].t <= konum + 250; j++) i = j; etkin = i }
    onKonumChanged: bul()
    onSatirlarChanged: { etkin = -1; liste.model = satirlar; cark.basa(); bul(); if (satirlar.length) belir.restart() }
    NumberAnimation { id: belir; target: liste; property: "opacity"; from: 0; to: 1; duration: 350; easing.type: Easing.OutQuad }
    onEtkinChanged: if (Date.now() - elleT > 3500) ortala()
    function ortala() { const o = etkin >= 0 ? liste.itemAtIndex(etkin) : null; if (o) cark.git(o.y + o.height / 2 - liste.height / 2, 0.22) }
    Text { anchors.centerIn: parent; visible: !k.satirlar.length; text: k.yukleniyor ? Tema.c("Sözler geliyor…") : Tema.kedi ? Tema.c("Bu şarkının sözü yok\nฅ^•ﻌ•^ฅ") : Tema.c("Bu şarkının sözü yok"); horizontalAlignment: Text.AlignHCenter; color: Tema.soluk; font.pixelSize: 15 }
    ListView {
        id: liste; anchors.fill: parent; clip: true; interactive: false; cacheBuffer: 20000
        layer.enabled: true
        layer.effect: ShaderEffect { property real boy: cark.bulanik; property real en: Math.min(2.2, boy * liste.height * 0.07) / Math.max(1, liste.width); property real kose: 0; property size boyut: Qt.size(1, 1); fragmentShader: "bulanik.frag.qsb" }
        delegate: Item {
            id: s
            required property var modelData
            required property int index
            width: ListView.view.width; height: y0.implicitHeight + 18
            readonly property bool simdi: index === k.etkin
            readonly property real d: Math.max(-1, Math.min(1, (y - liste.contentY + height / 2 - liste.height / 2) / (liste.height / 2)))
            readonly property real e: cark.enAlt > 0 ? d : 0
            Text {
                id: y0; anchors.centerIn: parent; width: parent.width - 36; wrapMode: Text.Wrap; textFormat: Text.PlainText
                text: s.modelData.y + (s.simdi && Tema.kedi ? "  ฅ" : ""); font.pixelSize: k.width > 520 ? 30 : 22; font.weight: Font.ExtraBold
                color: s.simdi ? (Tema.duz ? "white" : Tema.vurgu) : k.zamanli && s.index < k.etkin ? Qt.alpha(Tema.yazi, 0.5) : k.zamanli ? Qt.alpha(Tema.yazi, 0.36) : Tema.yazi
                Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 300 } }
                transformOrigin: Item.Left; scale: (s.simdi ? 1.03 : 1) - 0.1 * Math.abs(s.e); Behavior on scale { enabled: !cark.donuyor; NumberAnimation { duration: 250 } }
                opacity: 1 - 0.55 * s.e * s.e
                transform: Rotation { origin.x: y0.width / 2; origin.y: y0.height / 2; axis { x: 1; y: 0; z: 0 } angle: -s.e * 30 }
            }
            HoverHandler { enabled: k.zamanli; cursorShape: Qt.PointingHandCursor }
            TapHandler { enabled: k.zamanli; onTapped: { k.elleT = 0; k.sar(s.modelData.t) } }
        }
    }
    Cark { id: cark; anchors.fill: parent; liste: liste; takip: 0.12; onCevrildi: k.elleT = Date.now() }
}
