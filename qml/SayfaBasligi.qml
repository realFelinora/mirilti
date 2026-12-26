import QtQuick
// Listenin tepesiyle birlikte kayan büyük başlık (kapak, ad, çal düğmesi, sütun adları)
Item {
    id: b
    property var sayfa: ({}); property color renk: "#535353"; property bool caliyor: false; property bool karisik: false; property real pencere: 700
    property bool album: false; property bool tarih: false; property real sutunAlbum: 0; property real sutunTarih: 0; property string calan: ""; property bool calanVar: false
    signal oynat(); signal karistir(); signal ac(string u); signal cal(string u); signal sarkiCal(var s)
    readonly property bool arama: sayfa.tur === "arama"
    readonly property bool sanatci: sayfa.tur === "artist"
    readonly property bool afisli: sanatci && !!sayfa.afis
    readonly property real kp: Math.round(Math.max(96, Math.min(232, pencere * 0.3, width * 0.26)))
    readonly property real ust: arama ? 0 : afisli ? Math.round(Math.min(340, pencere * 0.4)) : kp + 56
    height: arama ? 330 : ust + 88 + 36
    Rectangle { visible: !b.arama; width: parent.width; height: parent.height
        gradient: Gradient { GradientStop { position: 0; color: b.renk } GradientStop { position: b.ust / b.height; color: Qt.alpha(b.renk, 0.4) } GradientStop { position: 1; color: Qt.alpha(b.renk, 0) } } }
    Item { visible: b.afisli; width: parent.width; height: b.ust
        Image { anchors.fill: parent; source: b.sayfa.afis || ""; asynchronous: true; fillMode: Image.PreserveAspectCrop; verticalAlignment: Image.AlignTop; sourceSize.width: 1300; clip: true; opacity: status === Image.Ready ? 1 : 0; Behavior on opacity { NumberAnimation { duration: 250 } } }
        Rectangle { anchors.fill: parent; gradient: Gradient { GradientStop { position: 0.2; color: "transparent" } GradientStop { position: 1; color: Qt.rgba(0, 0, 0, 0.65) } } } }
    Kapak { id: k; visible: !b.arama && !b.afisli; x: 24; y: 32; width: b.kp; height: b.kp; piksel: 464; yaricap: b.sanatci ? width / 2 : Tema.duz ? 6 : 16; kaynak: b.sayfa.kapak || ""; begenilen: b.sayfa.tur === "begenilen"; ikon: "kitaplik" }
    Column {
        visible: !b.arama; x: b.afisli ? 24 : k.x + k.width + 24; width: b.width - x - 24; y: b.ust - 24 - height; spacing: 8
        Row { spacing: 6; Ikon { visible: !!b.sayfa.onayli; ad: "ekli"; boy: 20; renk: "#4cb3ff" } Text { text: b.sayfa.tip || ""; color: "white"; font.pixelSize: 14; font.weight: Font.Medium } }
        Text { id: ad; width: parent.width; height: Math.min(implicitHeight, 116); text: b.sayfa.ad || ""; textFormat: Text.PlainText; color: "white"; font.weight: Font.Black; elide: Text.ElideRight; maximumLineCount: 1
            font.pixelSize: Math.min(92, b.afisli ? 92 : b.kp * 0.42); fontSizeMode: Text.HorizontalFit; minimumPixelSize: 26 }
        Text { visible: !!text; width: parent.width; text: b.sayfa.aciklama || ""; textFormat: Text.PlainText; color: Qt.rgba(1, 1, 1, 0.7); font.pixelSize: 13; elide: Text.ElideRight }
        Text { width: parent.width; text: b.sayfa.alt || ""; textFormat: Text.PlainText; color: Qt.rgba(1, 1, 1, 0.9); font.pixelSize: 14; font.weight: Font.Medium; elide: Text.ElideRight }
    }
    Row { visible: !b.arama && (b.sayfa.sarkilar || []).length > 0; x: 24; y: b.ust + 16; spacing: 18
        Dugme { boy: 56; dolu: true; ikon: b.caliyor ? "duraklat" : "oynat"; onBas: b.oynat() }
        Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 44; ikon: "karistir"; acik: b.karisik; onBas: b.karistir() } }
    // sütun adları
    Text { visible: b.sanatci; x: 24; anchors.bottom: parent.bottom; anchors.bottomMargin: 10; text: Tema.c("Popüler"); color: Tema.yazi; font.pixelSize: 22; font.weight: Font.Bold }
    Item { visible: !b.arama && !b.sanatci && (b.sayfa.sarkilar || []).length > 0; x: 16; width: parent.width - 32; height: 32; anchors.bottom: parent.bottom; anchors.bottomMargin: 4
        component S: Text { anchors.verticalCenter: parent.verticalCenter; color: Tema.soluk; font.pixelSize: 13 }
        S { x: 8; width: 28; horizontalAlignment: Text.AlignHCenter; text: "#" } S { x: 52; text: Tema.c("Başlık") } S { visible: b.album; x: b.sutunAlbum - 16; text: Tema.c("Albüm") } S { visible: b.tarih; x: b.sutunTarih - 16; text: Tema.c("Eklenme tarihi") }
        Ikon { ad: "saat"; boy: 17; renk: Tema.soluk; anchors.right: parent.right; anchors.rightMargin: 26; anchors.verticalCenter: parent.verticalCenter }
        Rectangle { width: parent.width; height: 1; anchors.bottom: parent.bottom; color: Qt.rgba(1, 1, 1, 0.1) } }
    // arama: en iyi sonuç + kartlar
    Item { visible: b.arama; anchors.fill: parent
        readonly property var e: b.sayfa.enIyi || null
        id: ar
        Text { x: 24; y: 10; text: Tema.c("En iyi sonuç"); visible: !!ar.e; color: Tema.yazi; font.pixelSize: 22; font.weight: Font.Bold }
        Rectangle { id: ek; visible: !!ar.e; x: 24; y: 48; width: Math.min(340, b.width * 0.42); height: 226; radius: Tema.duz ? 6 : 18; color: Tema.duz ? (eh.hovered ? "#282828" : "#181818") : eh.hovered ? Tema.kutuUst : Tema.kutu; Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 120 } }
            Kapak { x: 20; y: 20; width: 92; height: 92; piksel: 184; yaricap: ar.e && ar.e.tur === "artist" ? 46 : 6; kaynak: ar.e ? ar.e.kapak : "" }
            Text { x: 20; y: 128; width: parent.width - 40; elide: Text.ElideRight; textFormat: Text.PlainText; text: ar.e ? ar.e.ad : ""; color: Tema.yazi; font.pixelSize: 28; font.weight: Font.ExtraBold }
            Text { x: 20; y: 172; width: parent.width - 90; elide: Text.ElideRight; textFormat: Text.PlainText; text: ar.e ? ar.e.alt : ""; color: Tema.soluk; font.pixelSize: 14 }
            HoverHandler { id: eh; cursorShape: Qt.PointingHandCursor }
            TapHandler { onTapped: p => { if (ar.e.tur === "track") b.sarkiCal(ar.e); else if (eo.contains(eo.mapFromItem(ek, p.position.x, p.position.y))) b.cal(ar.e.uri); else b.ac(ar.e.uri) } }
            Rectangle { id: eo; width: 48; height: 48; radius: 24; color: Tema.vurgu; anchors.right: parent.right; anchors.bottom: parent.bottom; anchors.margins: 18; opacity: eh.hovered ? 1 : 0; Behavior on opacity { NumberAnimation { duration: 150 } } Ikon { anchors.centerIn: parent; ad: "oynat"; boy: 27; renk: Tema.ustYazi } } }
        Raf { x: ek.x + ek.width - 4; y: 2; width: parent.width - x; ad: Tema.c("Sanatçılar, albümler ve listeler"); visible: (b.sayfa.kartlar || []).length > 0; kartlar: b.sayfa.kartlar || []; calan: b.calan; caliyor: b.calanVar; onAc: u => b.ac(u); onCal: u => b.cal(u) }
        Text { x: 24; anchors.bottom: parent.bottom; anchors.bottomMargin: 10; text: Tema.c("Şarkılar"); color: Tema.yazi; font.pixelSize: 22; font.weight: Font.Bold }
    }
}
