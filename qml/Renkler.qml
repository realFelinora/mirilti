import QtQuick
import "Renk.mjs" as Renk
// Ayarlardaki renk seçimi: masaüstünün teması (varsa), hazır renkler, Spotify'ın siyah-yeşili, kendi tonun
Column {
    id: c; spacing: 6; property alias ton: ton
    readonly property var secenekler: (Tema.masaustuVar ? [{ kod: "masaustu", ad: "Masaüstü" }] : []).concat(Renk.HAZIR.map(x => ({ kod: x.kod, ad: x.ad })), [{ kod: "spotify", ad: "Spotify" }, { kod: "ozel", ad: "Kendin seç" }])
    readonly property string gecerli: Tema.secili === "masaustu" && !Tema.masaustuVar ? "mor" : Tema.secili
    function dugme(kod) { for (let i = 0; i < l.count; i++) if (l.itemAt(i).modelData.kod === kod) return l.itemAt(i); return null }
    Text { text: Tema.c("Renkler"); color: Tema.soluk; font.pixelSize: 12; font.weight: Font.DemiBold; bottomPadding: 2 }
    Grid {
        columns: 6; rowSpacing: 6
        Repeater { id: l; model: c.secenekler
            Item {
                id: d; required property var modelData; readonly property string kod: modelData.kod; readonly property bool secili: c.gecerli === kod; readonly property var p: kod === "masaustu" ? Kopru.renk : Renk.bul(kod)
                width: 62; height: 56
                Rectangle { anchors.centerIn: daire; width: 40; height: 40; radius: 20; color: "transparent"; border.width: 2; border.color: Tema.vurgu; visible: d.secili }
                Rectangle {
                    id: daire; anchors.horizontalCenter: parent.horizontalCenter; y: 3; width: 32; height: 32; radius: 16; rotation: 45; scale: th.hovered ? 1.08 : 1; Behavior on scale { NumberAnimation { duration: 120 } }
                    border.width: d.kod === "spotify" ? 1 : 0; border.color: Qt.rgba(1, 1, 1, 0.25); color: "black"; gradient: d.kod === "spotify" ? null : d.kod === "ozel" ? gokkusagi : iki
                    Gradient { id: iki; GradientStop { position: 0.15; color: d.p.accent || "#b794ff" } GradientStop { position: 1; color: d.p.accent2 || "#7c6cff" } }
                    Gradient { id: gokkusagi
                        GradientStop { position: 0.05; color: Renk.ozel(10).accent } GradientStop { position: 0.23; color: Renk.ozel(60).accent } GradientStop { position: 0.41; color: Renk.ozel(110).accent }
                        GradientStop { position: 0.59; color: Renk.ozel(180).accent } GradientStop { position: 0.77; color: Renk.ozel(250).accent } GradientStop { position: 0.95; color: Renk.ozel(320).accent } }
                    Rectangle { visible: d.kod === "spotify"; anchors.centerIn: parent; width: 14; height: 14; radius: 7; color: "#1ed760" }
                }
                Ikon { visible: d.kod === "masaustu"; anchors.centerIn: daire; ad: "ekran"; boy: 17; renk: d.p.bg || "#08080d" }
                Text { anchors.horizontalCenter: parent.horizontalCenter; y: 41; text: Tema.c(d.modelData.ad); color: d.secili ? Tema.yazi : Tema.soluk; font.pixelSize: 11; font.weight: d.secili ? Font.DemiBold : Font.Normal }
                HoverHandler { id: th; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: Tema.sec(d.kod) }
            }
        }
    }
    // kendi tonun: sürükleyince arayüz anında o renge döner
    Item {
        id: ton; visible: c.gecerli === "ozel"; width: 372; height: 30
        function koy(x) { Tema.ozelTon = Math.max(0, Math.min(359, Math.round(x / width * 360))) }
        Rectangle { anchors.verticalCenter: parent.verticalCenter; width: parent.width; height: 14; radius: 7
            gradient: Gradient { orientation: Gradient.Horizontal
                GradientStop { position: 0; color: Renk.ozel(0).accent } GradientStop { position: 0.083; color: Renk.ozel(30).accent } GradientStop { position: 0.167; color: Renk.ozel(60).accent } GradientStop { position: 0.25; color: Renk.ozel(90).accent }
                GradientStop { position: 0.333; color: Renk.ozel(120).accent } GradientStop { position: 0.417; color: Renk.ozel(150).accent } GradientStop { position: 0.5; color: Renk.ozel(180).accent } GradientStop { position: 0.583; color: Renk.ozel(210).accent }
                GradientStop { position: 0.667; color: Renk.ozel(240).accent } GradientStop { position: 0.75; color: Renk.ozel(270).accent } GradientStop { position: 0.833; color: Renk.ozel(300).accent } GradientStop { position: 0.917; color: Renk.ozel(330).accent } GradientStop { position: 1; color: Renk.ozel(360).accent } } }
        Rectangle { x: Tema.ozelTon / 360 * parent.width - 11; anchors.verticalCenter: parent.verticalCenter; width: 22; height: 22; radius: 11; color: Renk.ozel(Tema.ozelTon).accent; border.width: 3; border.color: "white" }
        MouseArea { anchors.fill: parent; cursorShape: Qt.PointingHandCursor; onPressed: m => { Tema.ayarlaniyor = true; ton.koy(m.x) } onPositionChanged: m => { if (pressed) ton.koy(m.x) } onReleased: { Tema.ayarlaniyor = false; Kopru.ayarYaz("renkTonu", Tema.ozelTon) } onCanceled: Tema.ayarlaniyor = false }
    }
}
