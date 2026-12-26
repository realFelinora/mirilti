import QtQuick
// Kapak kartı: çerçevesi dünyaya göre (edit/kart.frag). Kare 1.6 birim, fotoğraf 1 birim.
ShaderEffect {
    property Item resim; property var renkler: ["#000", "#000", "#fff", "#fff", "#fff"]
    property real t: 0; property real v: 0; property real e: 0.5; property real s: 0.3; property real tur: 0; property real iler: 0; readonly property real px: width * scale
    readonly property color c0: renkler[0]; readonly property color c1: renkler[1]; readonly property color c2: renkler[2]; readonly property color c3: renkler[3]; readonly property color c4: renkler[4]
    readonly property var kapak: resim
    height: width; fragmentShader: "edit/kart.frag.qsb"
}
