import QtQuick
// Metni değişince sönüp yenisiyle beliren yazı
Text {
    id: y
    elide: Text.ElideRight; textFormat: Text.PlainText
    Behavior on text { SequentialAnimation {
        NumberAnimation { target: y; property: "opacity"; to: 0; duration: 130; easing.type: Easing.InQuad }
        PropertyAction {}
        NumberAnimation { target: y; property: "opacity"; to: 1; duration: 260; easing.type: Easing.OutQuad } } }
}
