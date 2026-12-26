import QtQuick
Item {
    id: k
    property var sarkilar: []
    property bool albumGoster: width > 560
    property bool tarihGoster: albumGoster && width > 780 && sarkilar.length > 0 && !!sarkilar[0].eklendi
    property bool kapakGoster: true
    property bool kucuk: false
    property int kenar: kucuk ? 0 : 16
    property real kose: 0
    property string calanUri: ""; property bool caliyor: false
    property Component baslik: null; property Component dip: null
    signal secildi(var s, int i); signal sagTik(var s, int i, real x, real y); signal sanatciya(string u); signal albume(string u)
    readonly property alias cark: cark
    readonly property alias gorunum: liste
    readonly property real kaydi: liste.contentY + cark.bas            // en üstten ne kadar inildi
    readonly property real sutunAlbum: kenar + 16 + (width - 2 * kenar) * (tarihGoster ? 0.44 : 0.52)
    readonly property real sutunTarih: kenar + (width - 2 * kenar) * 0.73
    // Liste yalnızca sayıyı bilir, satır verisini diziden okur: diziyi model yapmak tamamını kopyalatıp büyük listelerde takılma yapıyordu
    property var veri: []; property bool yerinde: false
    onSarkilarChanged: { if (yerinde) { veri = sarkilar; liste.model = veri.length; return } liste.model = 0; veri = sarkilar; liste.model = veri.length; cark.basa() }
    function ayniYerde(l) { const y = cark.yer; yerinde = true; sarkilar = l; yerinde = false; liste.forceLayout(); cark.yer = cark.satira(y); cark.uygula(); cark.dur() }
    function calanaGit() { const i = sarkilar.findIndex(s => s.uri === calanUri); if (i >= 0) cark.ortala(i) }
    // seçili şarkının kutusu: kaydırırken geride kalır, sonra yumuşakça oturur
    Rectangle {
        visible: liste.count > 0; x: k.kenar; width: parent.width - 2 * k.kenar; height: liste.sh; radius: Tema.duz ? 4 : 13
        y: liste.odak - height / 2 - liste.sh * 0.9 * Math.tanh(cark.hiz * 0.0009)
        opacity: 1 - 0.75 * Math.min(1, Math.max(0, Math.abs(cark.hiz) - 500) / 2500)      // hızlıyken silikleşir, yavaşlayınca belirir
        color: Tema.secim; border.width: Tema.duz ? 0 : 1; border.color: Qt.alpha(Tema.vurgu, 0.45)
    }
    ListView {
        id: liste
        anchors.fill: parent; clip: true; interactive: false; boundsBehavior: Flickable.StopAtBounds
        readonly property int sh: 56
        cacheBuffer: Math.min(count, 400) * sh + 800     // satırlar ekrandan çıkınca silinmez
        readonly property real odak: cark.yer + height / 2 - contentY - cark.bas      // seçili satırın görünen yeri
        readonly property real yari: Math.max(1, odak, height - odak)
        header: k.baslik; footer: k.dip
        layer.enabled: true
        layer.effect: ShaderEffect { property real boy: cark.bulanik; property real en: Math.min(2.2, boy * liste.height * 0.07) / Math.max(1, liste.width); property real kose: k.kose; property size boyut: Qt.size(liste.width, liste.height); fragmentShader: "bulanik.frag.qsb" }
        delegate: Item {
            id: sat
            required property int index
            readonly property var modelData: k.veri[index] || ({ uri: "", ad: "", sanatci: "", album: "" })
            width: ListView.view.width; height: liste.sh
            readonly property real d: Math.max(-1, Math.min(1, (y + height / 2 - liste.contentY - liste.odak) / liste.yari))
            readonly property real a: Math.abs(d)
            readonly property bool calan: modelData.uri === k.calanUri
            readonly property bool uzer: f.hovered && !cark.donuyor
            Rectangle {
                id: ic
                x: k.kenar; width: parent.width - 2 * k.kenar; height: parent.height; radius: Tema.duz ? 4 : 13
                opacity: (1 - 0.45 * sat.a * sat.a) * (sat.modelData.calinir === false ? 0.45 : 1)
                scale: 1.0 - 0.08 * sat.a
                transform: [ Rotation { origin.x: sat.width / 2; origin.y: sat.height / 2; axis { x: 1; y: 0; z: 0 } angle: -sat.d * 22 }, Translate { y: cark.esneme * sat.a } ]
                color: sat.uzer ? Tema.uzeri : "transparent"
                // numara / çalıyor çubukları / üzerine gelince oynat
                Item { id: no; visible: !k.kucuk; x: 8; width: 28; height: parent.height
                    Text { anchors.centerIn: parent; visible: !sat.uzer && !(sat.calan && k.caliyor); text: sat.index + 1; color: sat.calan ? Tema.vurgu : Tema.soluk; font.pixelSize: 15 }
                    Ikon { anchors.centerIn: parent; visible: sat.uzer; ad: sat.calan && k.caliyor ? "duraklat" : "oynat"; boy: 20; renk: "white" }
                    Row { id: cub; anchors.centerIn: parent; height: 14; spacing: 2; visible: sat.calan && k.caliyor && !sat.uzer
                        property var b: [0.5, 0.9, 0.4, 0.7]
                        Timer { interval: 130; repeat: true; running: cub.visible && k.visible && cark.hiz === 0; onTriggered: cub.b = [0, 1, 2, 3].map(() => 0.25 + Math.random() * 0.75) }
                        Repeater { model: 4; Rectangle { required property int index; width: 3; height: 14 * cub.b[index]; anchors.bottom: parent.bottom; color: Tema.vurgu } } } }
                Kapak { id: kp; visible: k.kapakGoster; x: k.kucuk ? 8 : 52; width: k.kucuk ? 44 : 40; height: width; yaricap: Tema.duz ? 4 : 8; anchors.verticalCenter: parent.verticalCenter; kaynak: sat.modelData.kapak || "" }
                Column {
                    x: k.kapakGoster ? kp.x + kp.width + 12 : 52; anchors.verticalCenter: parent.verticalCenter; spacing: 2
                    width: (k.albumGoster ? k.sutunAlbum - k.kenar - 16 : parent.width - (k.kucuk ? 8 : 74)) - x
                    Text { width: parent.width; elide: Text.ElideRight; textFormat: Text.PlainText; text: sat.modelData.ad + (sat.calan && Tema.kedi ? "  ฅ^•ω•^ฅ" : ""); color: sat.calan ? Tema.vurgu : Tema.yazi; font.pixelSize: 15; font.weight: Font.Medium }
                    Text { id: saY; width: Math.min(implicitWidth, parent.width); elide: Text.ElideRight; textFormat: Text.PlainText; text: sat.modelData.sanatci; color: sat.uzer ? Tema.yazi : Tema.soluk; font.pixelSize: 13; font.underline: sa.hovered
                        HoverHandler { id: sa; enabled: !k.kucuk && !!sat.modelData.sanatciUri; margin: 0; cursorShape: Qt.PointingHandCursor } }
                }
                Text { id: abY; visible: k.albumGoster; x: k.sutunAlbum - k.kenar; width: Math.min(implicitWidth, Math.max(0, (k.tarihGoster ? k.sutunTarih - k.kenar - 12 : parent.width - 74) - x)); anchors.verticalCenter: parent.verticalCenter; elide: Text.ElideRight; textFormat: Text.PlainText; text: sat.modelData.album; color: sat.uzer ? Tema.yazi : Tema.soluk; font.pixelSize: 13; font.underline: ab.hovered
                    HoverHandler { id: ab; enabled: !!sat.modelData.albumUri; cursorShape: Qt.PointingHandCursor } }
                Text { visible: k.tarihGoster; x: k.sutunTarih - k.kenar; anchors.verticalCenter: parent.verticalCenter; text: sat.modelData.eklendi || ""; color: Tema.soluk; font.pixelSize: 13 }
                Text { visible: !k.kucuk && sat.modelData.sure > 0; anchors.right: parent.right; anchors.rightMargin: 22; anchors.verticalCenter: parent.verticalCenter; text: Tema.dk(sat.modelData.sure); color: Tema.soluk; font.pixelSize: 13 }
                HoverHandler { id: f }
                TapHandler { onTapped: p => {
                    const ust = y => y.visible && y.contains(y.mapFromItem(ic, p.position.x, p.position.y))
                    if (sa.enabled && ust(saY)) k.sanatciya(sat.modelData.sanatciUri); else if (ab.enabled && ust(abY)) k.albume(sat.modelData.albumUri); else sat.sec() } }
                TapHandler { acceptedButtons: Qt.RightButton; onTapped: p => { const g = sat.mapToItem(null, p.position.x, p.position.y); k.sagTik(sat.modelData, sat.index, g.x, g.y) } }
            }
            function sec() { cark.ortala(index); k.secildi(modelData, index) }
        }
    }
    Cark { id: cark; anchors.fill: parent; liste: liste; adim: liste.sh; bas: liste.headerItem ? liste.headerItem.height : 0; son: liste.footerItem ? liste.footerItem.height : 0 }
}
