import QtQuick
// Sağdaki "şu an çalan" görünümü
Item {
    id: c
    property var durum: ({}); property var sanatci: null; property var sonraki: null
    signal ac(string u); signal begen(); signal siraAc(); signal sonrakiCal()
    Flickable {
        id: f; anchors.fill: parent; clip: true; interactive: false; contentWidth: width; contentHeight: s.height + 16
        Column {
            id: s; x: 16; width: parent.width - 32; spacing: 16; topPadding: 4
            KapakGecis { width: parent.width; height: width; piksel: 640; yaricap: Tema.duz ? 8 : 16; kaynak: c.durum.kapak || ""; TapHandler { onTapped: if (c.durum.albumUri) c.ac(c.durum.albumUri) } HoverHandler { cursorShape: Qt.PointingHandCursor } }
            Item { width: parent.width; height: 54
                Yazi { width: parent.width - 48; text: c.durum.ad || Tema.c("Çalan yok"); color: Tema.yazi; font.pixelSize: 23; font.weight: Font.ExtraBold }
                Yazi { y: 31; width: Math.min(implicitWidth, parent.width - 48); text: c.durum.sanatci || ""; color: ah.hovered ? Tema.yazi : Tema.soluk; font.underline: ah.hovered; font.pixelSize: 15; HoverHandler { id: ah; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: if (c.durum.sanatciUri) c.ac(c.durum.sanatciUri) } }
                Dugme { anchors.right: parent.right; anchors.verticalCenter: parent.verticalCenter; boy: 40; ikon: c.durum.begenildi ? "ekli" : "ekle"; acik: !!c.durum.begenildi; onBas: c.begen() } }
            Rectangle { visible: !!c.sanatci; width: parent.width; height: sf.height + 24 + sb.height + 16; radius: Tema.duz ? 8 : 16; color: Tema.kutu
                KapakGecis { id: sf; width: parent.width; height: Math.round(width * 0.72); piksel: 640; yaricap: Tema.duz ? 8 : 16; kaynak: c.sanatci ? c.sanatci.kapak : ""
                    Rectangle { z: 2; width: parent.width; height: 70; radius: Tema.duz ? 8 : 16; gradient: Gradient { GradientStop { position: 0; color: Qt.rgba(0, 0, 0, 0.6) } GradientStop { position: 1; color: "transparent" } } }
                    Text { z: 2; x: 16; y: 14; text: Tema.c("Sanatçı hakkında"); color: "white"; font.pixelSize: 15; font.weight: Font.Bold } }
                Column { id: sb; x: 16; y: sf.height + 16; width: parent.width - 32; spacing: 6
                    Yazi { width: parent.width; text: c.sanatci ? c.sanatci.ad : ""; color: Tema.yazi; font.pixelSize: 16; font.weight: Font.Bold }
                    Text { text: c.sanatci ? c.sanatci.dinleyici : ""; color: Tema.soluk; font.pixelSize: 14 }
                    Text { visible: !!text; width: parent.width; wrapMode: Text.Wrap; maximumLineCount: 3; elide: Text.ElideRight; textFormat: Text.PlainText; text: c.sanatci ? c.sanatci.bio : ""; color: Tema.soluk; font.pixelSize: 13; lineHeight: 1.2 } }
                HoverHandler { cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: if (c.sanatci) c.ac(c.sanatci.uri) } }
            Rectangle { visible: !!c.sonraki; width: parent.width; height: 116; radius: Tema.duz ? 8 : 16; color: Tema.kutu
                Text { x: 16; y: 14; text: Tema.c("Sıradaki"); color: Tema.yazi; font.pixelSize: 15; font.weight: Font.Bold }
                Text { anchors.right: parent.right; anchors.rightMargin: 16; y: 15; text: Tema.c("Sırayı aç"); color: Tema.soluk; font.pixelSize: 13; font.weight: Font.DemiBold; font.underline: qh.hovered; HoverHandler { id: qh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: c.siraAc() } }
                Rectangle { x: 8; y: 44; width: parent.width - 16; height: 62; radius: Tema.duz ? 4 : 12; color: nh.hovered ? Tema.uzeri : "transparent"
                    KapakGecis { x: 8; y: 7; width: 48; height: 48; piksel: 96; kaynak: c.sonraki ? c.sonraki.kapak : "" }
                    Yazi { x: 68; y: 11; width: parent.width - 76; text: c.sonraki ? c.sonraki.ad : ""; color: Tema.yazi; font.pixelSize: 15; font.weight: Font.Medium }
                    Yazi { x: 68; y: 33; width: parent.width - 76; text: c.sonraki ? c.sonraki.sanatci : ""; color: Tema.soluk; font.pixelSize: 13 }
                    HoverHandler { id: nh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: c.sonrakiCal() } } }
        }
    }
    Cark { anchors.fill: parent; liste: f }
}
