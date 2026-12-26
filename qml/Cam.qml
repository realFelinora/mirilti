import QtQuick
// Panel: masaüstü temasında cam, Spotify renklerinde düz
Rectangle {
    radius: Tema.kose; color: Tema.duz ? Tema.yuzey : Qt.alpha(Tema.yuzey, 0.45); border.width: Tema.duz ? 0 : 1; border.color: Qt.rgba(1, 1, 1, 0.09)
    Rectangle { visible: !Tema.duz; anchors.fill: parent; radius: parent.radius; gradient: Gradient { GradientStop { position: 0; color: Qt.rgba(1, 1, 1, 0.07) } GradientStop { position: 0.35; color: "transparent" } } }
}
