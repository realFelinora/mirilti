import QtQuick
// Yuvarlak köşeli kapak: tek çizim, ek katman yok (çok kapaklı sayfalarda hafif)
Item {
    id: k
    property string kaynak; property real yaricap: 4; property int piksel: 64; property string ikon: "sira"; property bool begenilen: false; property int belirme: 180
    readonly property bool hazir: !kaynak || im.status === Image.Ready || im.status === Image.Error
    Rectangle { anchors.fill: parent; radius: k.yaricap; color: k.begenilen ? "white" : Tema.duz ? "#282828" : Qt.rgba(1, 1, 1, 0.07); visible: im.status !== Image.Ready
        gradient: k.begenilen ? bg : null
        Gradient { id: bg; GradientStop { position: 0; color: Tema.duz ? "#450af5" : Tema.vurgu2 } GradientStop { position: 1; color: Tema.duz ? "#a5c9d8" : Tema.vurguYumusak } }
        Ikon { anchors.centerIn: parent; ad: k.begenilen ? "kalp" : k.ikon; boy: parent.width * 0.42; renk: k.begenilen ? "white" : Tema.soluk; visible: !k.kaynak } }
    Image { id: im; visible: false; source: k.kaynak; asynchronous: true; width: k.width; height: k.height; sourceSize.width: k.piksel }
    ShaderEffect {
        anchors.fill: parent; visible: opacity > 0; opacity: im.status === Image.Ready ? 1 : 0; Behavior on opacity { enabled: k.belirme > 0; NumberAnimation { duration: k.belirme; easing.type: Easing.OutQuad } }
        property var source: im; property real yaricap: Math.min(k.yaricap, k.width / 2); property real oran: im.implicitHeight > 0 ? im.implicitWidth / im.implicitHeight : 1; property size boyut: Qt.size(k.width, k.height)
        fragmentShader: "kose.frag.qsb"
    }
}
