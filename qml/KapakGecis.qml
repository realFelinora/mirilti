import QtQuick
// Şarkı değişince eskisinden yenisine eriyen kapak (tek tük yerlerde; listelerde hafif olan Kapak kullanılır)
Gecis {
    id: kg
    property real yaricap: 4; property int piksel: 64
    icerik: Kapak { yaricap: kg.yaricap; piksel: kg.piksel; belirme: 0 }
}
