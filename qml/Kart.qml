import QtQuick
// Raflardaki kare kart (albüm, liste, sanatçı)
Rectangle {
    id: k
    property var veri: ({}); property bool caliyor: false
    signal ac(); signal cal()
    width: 176; height: 236; radius: Tema.duz ? 6 : 16; color: h.hovered ? (Tema.duz ? "#1f1f1f" : Tema.uzeri) : "transparent"; Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 140 } }
    Kapak { id: kp; x: 12; y: 12; width: k.width - 24; height: width; piksel: 304; yaricap: k.veri.tur === "artist" ? width / 2 : Tema.duz ? 6 : 11; kaynak: k.veri.kapak || ""; begenilen: k.veri.tur === "begenilen"; ikon: "kitaplik" }
    Text { id: a1; x: 12; y: kp.y + kp.height + 8; width: k.width - 24; elide: Text.ElideRight; textFormat: Text.PlainText; text: k.veri.ad || ""; color: Tema.yazi; font.pixelSize: 14; font.weight: Font.DemiBold }
    Text { x: 12; y: a1.y + 21; width: k.width - 24; height: 36; wrapMode: Text.Wrap; maximumLineCount: 2; elide: Text.ElideRight; textFormat: Text.PlainText; text: k.veri.alt || ""; color: Tema.soluk; font.pixelSize: 12 }
    HoverHandler { id: h; cursorShape: Qt.PointingHandCursor }
    TapHandler { onTapped: p => { if (oy.opacity > 0.5 && oy.contains(oy.mapFromItem(k, p.position.x, p.position.y))) k.cal(); else k.ac() } }
    Rectangle { id: oy; width: 46; height: 46; radius: 23; color: Tema.vurgu; x: kp.x + kp.width - 54; y: kp.y + kp.height - (h.hovered || k.caliyor ? 54 : 46); opacity: h.hovered || k.caliyor ? 1 : 0; visible: opacity > 0
        Behavior on opacity { NumberAnimation { duration: 160 } } Behavior on y { NumberAnimation { duration: 160; easing.type: Easing.OutCubic } }
        Ikon { anchors.centerIn: parent; ad: k.caliyor ? "duraklat" : "oynat"; boy: 26; renk: Tema.ustYazi } }
}
