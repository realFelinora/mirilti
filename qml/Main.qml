import QtQuick
import QtQuick.Window
import QtQuick.Effects

Window {
    id: win
    width: 1400; height: 860; minimumWidth: 760; minimumHeight: 480; visible: true
    title: durum.ad ? durum.ad + " • " + durum.sanatci : "Mırıltı"
    color: Tema.zemin
    property var durum: Kopru.durum
    property var kitaplik: []
    property var sayfa: ({ tur: "", ad: "", alt: "", kapak: "", sarkilar: [], kartlar: [] })
    property var gecmis: []
    property bool yukleniyor: false
    property int istek: 0
    property string sagPanel: Kopru.ayar("sagPanel", "calan")      // "", "calan", "soz", "sira"
    property var ileriler: []
    property color sayfaRenk: "#535353"; Behavior on sayfaRenk { ColorAnimation { duration: 800; easing.type: Easing.InOutQuad } }
    property color calanRenk: "#535353"; Behavior on calanRenk { ColorAnimation { duration: 800; easing.type: Easing.InOutQuad } }
    // panel açılma oranları (0-1); içerik hedef genişliğe bir kez yerleşir, yalnızca çerçeve kayar
    property real sagO: sagPanel !== "" ? 1 : 0; Behavior on sagO { NumberAnimation { duration: 280; easing.type: Easing.OutCubic } }
    property real yanO: yanDar ? 0 : 1; Behavior on yanO { NumberAnimation { duration: 280; easing.type: Easing.OutCubic } }
    property string oncekiTur: ""
    property var anaVeri: null; property double anaZaman: 0
    property var npSanatci: null
    property bool yanKucuk: Kopru.ayar("yanKucuk", false); readonly property bool yanDar: yanKucuk || dar
    property string suzgec: ""
    property var sira: []
    property string sozUri: ""
    property real konum: 0
    readonly property bool dar: width < 1080

    function bildir(m) { bildiri.text = m; bildiriT.restart() }
    function hata(m) { yukleniyor = false; bildir(Tema.c("Olmadı: %1", Tema.c(m))) }
    function ac(u, geriye) {
        const n = ++istek; yukleniyor = true
        if (u === "ana" && anaVeri && Date.now() - anaZaman < 1200000) { yukleniyor = false; if (sayfa.tur && sayfa.tur !== "ana") { gecmis = gecmis.concat([sayfa]).slice(-30); ileriler = [] } sayfa = anaVeri; return }
        Kopru.cagir("ac", [u], s => { if (n !== istek) return; yukleniyor = false; if (!geriye && sayfa.tur) { gecmis = gecmis.concat([sayfa]).slice(-30); ileriler = [] } if (u === "ana") { anaVeri = s; anaZaman = Date.now() } sayfa = s }, m => { if (n === istek) hata(m) })
    }
    function geriGit() { if (!gecmis.length) return; arama.text = gecmis[gecmis.length - 1].tur === "arama" ? gecmis[gecmis.length - 1].ad.replace(/[“”]/g, "") : ""; ++istek; yukleniyor = false; ileriler = ileriler.concat([sayfa]); sayfa = gecmis[gecmis.length - 1]; gecmis = gecmis.slice(0, -1) }
    function ileriGit() { if (!ileriler.length) return; ++istek; yukleniyor = false; const s = ileriler[ileriler.length - 1]; ileriler = ileriler.slice(0, -1); gecmis = gecmis.concat([sayfa]).slice(-30); arama.text = s.tur === "arama" ? s.ad.replace(/[“”]/g, "") : ""; sayfa = s }
    function git(u) { arama.text = ""; araT.stop(); if (sayfa.uri === u) return; ac(u) }
    function calBaglam(u) { if (durum.baglam === u) Kopru.cagir("oynat"); else Kopru.cagir("cal", [u, "", ""]) }
    function sarkiCal(s) { if (s.uri === durum.uri && (sayfa.tur === "arama" || durum.baglam === sayfa.uri)) { Kopru.cagir("oynat"); return } Kopru.cagir("cal", [sayfa.tur === "arama" ? "" : sayfa.uri, s.uri, sayfa.tur === "playlist" ? s.uid : ""]) }
    function renkBul(kapak, tur, f) { if (tur === "begenilen") f("#5038a0"); else if (!kapak) f("#535353"); else Kopru.cagir("renk", [kapak], r => f(r || "#535353"), () => f("#535353")) }
    function npYenile() {
        const u = durum.sanatciUri || ""; if (!Kopru.hazir || sagPanel !== "calan" || (npSanatci && npSanatci.uri === u)) return
        if (!u) { npSanatci = null; return }
        Kopru.cagir("sanatci", [u], s => { if (durum.sanatciUri === u) npSanatci = s }, () => { npSanatci = null })
    }
    function ara(q) {
        q = q.trim(); const n = ++istek; if (!q) { yukleniyor = false; if (sayfa.tur === "arama") geriGit(); return }
        yukleniyor = true
        Kopru.cagir("ara", [q], s => { if (n !== istek) return; yukleniyor = false; if (sayfa.tur !== "arama" && sayfa.tur) { gecmis = gecmis.concat([sayfa]).slice(-30); ileriler = [] } sayfa = s }, m => { if (n === istek) hata(m) })
    }
    function kitaplikYenile() { Kopru.cagir("kitaplik", [], l => { kitaplik = l }) }
    function siraYenile() { if (Kopru.hazir && (sagPanel === "sira" || sagPanel === "calan")) Kopru.cagir("sira", [], l => { sira = l }) }
    function sozYenile() {
        if (!Kopru.hazir || sagPanel !== "soz" || !durum.uri || sozUri === durum.uri) return
        const u = sozUri = durum.uri; sozler.satirlar = []; sozler.yukleniyor = true
        Kopru.cagir("soz", [u], s => { if (u !== sozUri) return; sozler.yukleniyor = false; sozler.zamanli = s.zamanli; sozler.konum = konum; sozler.satirlar = s.satirlar }, () => { sozler.yukleniyor = false; sozUri = "" })
    }
    function panel(p) { sagPanel = sagPanel === p ? "" : p; Kopru.ayarYaz("sagPanel", sagPanel); siraYenile(); sozYenile(); npYenile() }
    function sarkiMenusu(s, i, x, y, siradan) {
        Kopru.cagir("begenildiMi", [s.uri], b => {
            const l = [{ ad: Tema.c("Sıraya ekle"), is: () => Kopru.cagir("sirayaEkle", [s.uri], () => { bildir(Tema.c("Sıraya eklendi")); siraYenile() }) },
                { ad: b ? Tema.c("Beğenmekten vazgeç") : Tema.c("Beğen"), is: () => Kopru.cagir("begen", [s.uri, !b], () => { bildir(b ? Tema.c("Beğenilenlerden çıkarıldı") : Tema.c("Beğenildi")); if (sayfa.tur === "begenilen") tazele() }) }]
            const pl = kitaplik.filter(k => k.tur === "playlist" && k.benim)
            if (pl.length) l.push({ ad: Tema.c("Listeye ekle"), alt: pl.map(p => ({ ad: p.ad, is: () => Kopru.cagir("listeyeEkle", [p.uri, s.uri], () => bildir(Tema.c("“%1” listesine eklendi", p.ad))) })) })
            if (siradan && s.elle) l.push({ ad: Tema.c("Sıradan çıkar"), is: () => Kopru.cagir("siradanCikar", [s.uri, s.uid], () => siraYenile()) })
            if (!siradan && sayfa.tur === "playlist" && sayfa.benim && s.uid) l.push({ ad: Tema.c("Bu listeden çıkar"), is: () => Kopru.cagir("listedenCikar", [sayfa.uri, s.uri, s.uid], () => { bildir(Tema.c("Listeden çıkarıldı")); tazele() }) })
            if (s.sanatciUri) l.push({ ad: Tema.c("Sanatçıya git"), is: () => ac(s.sanatciUri) })
            if (s.albumUri && s.albumUri !== sayfa.uri) l.push({ ad: Tema.c("Albüme git"), is: () => ac(s.albumUri) })
            menu.ac(x, y, l)
        })
    }
    Timer { id: dilT; interval: 700; onTriggered: if (Kopru.hazir) { win.kitaplikYenile(); if (win.sayfa.uri) win.tazele(); win.npSanatci = null; win.npYenile() } }
    function tazele() { const u = sayfa.uri; Kopru.cagir("ac", [u], s => { if (sayfa.uri !== u) return; tazeleniyor = true; sayfa = s; tazeleniyor = false }) }
    property bool tazeleniyor: false
    property string renkKapak: ""
    readonly property string calanKapak: durum.kapak || ""
    onCalanKapakChanged: if (Kopru.hazir) renkBul(calanKapak, "", r => { calanRenk = r })
    onSayfaChanged: { if (sayfa.tur !== "ana" && sayfa.tur !== "arama") { const u = sayfa.uri; renkBul(sayfa.kapak || sayfa.afis, sayfa.tur, r => { if (sayfa.uri === u) sayfaRenk = r }) } listeyiKoy(); if (!tazeleniyor && !(sayfa.tur === "arama" && oncekiTur === "arama")) sayfaGir.restart(); oncekiTur = sayfa.tur }
    function listeyiKoy() { if (sayfa.tur === "ana") return; if (tazeleniyor) sarkiListe.ayniYerde(sayfa.sarkilar); else sarkiListe.sarkilar = sayfa.sarkilar }
    onDurumChanged: { saat(); sozYenile(); npYenile() }
    function saat() { if (!ilerleme.suruyor) konum = !durum.uri ? 0 : Math.min(durum.sure || 0, durum.konum + (durum.caliyor ? Math.max(0, Date.now() - durum.an) : 0)); if (sagPanel === "soz") sozler.konum = konum }
    Timer { interval: win.sagPanel === "soz" ? 80 : 250; repeat: true; running: !!win.durum.caliyor && win.visible; onTriggered: win.saat() }

    Connections {
        target: Kopru
        function onHazirDegisti() { if (!Kopru.hazir) return; win.sozUri = ""; win.kitaplikYenile(); win.siraYenile(); win.sozYenile(); win.npYenile(); win.renkBul(win.calanKapak, "", r => { win.calanRenk = r }); if (!win.sayfa.tur) win.ac("ana") }
        function onSiraDegisti() { siraT.restart() }
        function onKitaplikDegisti() { kitT.restart() }
        function onDilDegisti() { win.anaVeri = null; dilT.restart() }      // Spotify'daki yardımcı da öbür dile geçsin, sonra veriler tazelenir
        function onHataOldu(m) { win.hata(m) }
        function onSpicetifyDegisti() { if (Kopru.spicetify === "kapali") win.bildir(Tema.c("Spicetify eklentilerin şu an çalışmıyor, ne yapacağın Ayarlar'da yazıyor")) }
    }
    Timer { id: siraT; interval: 200; onTriggered: win.siraYenile() }
    Timer { id: kitT; interval: 600; onTriggered: win.kitaplikYenile() }
    onClosing: { if (!Kopru.ayar("muzikSursun", false)) Kopru.spotifyKapat() }

    Shortcut { sequences: ["Ctrl+F", "Ctrl+L"]; onActivated: arama.forceActiveFocus() }
    Shortcut { sequence: "Space"; enabled: !arama.activeFocus; onActivated: Kopru.cagir("oynat") }
    Shortcut { sequence: "Ctrl+Right"; onActivated: Kopru.cagir("ileri") }
    Shortcut { sequence: "Ctrl+Left"; onActivated: Kopru.cagir("geri") }
    Shortcut { sequence: "Alt+Left"; enabled: !win.editAcik; onActivated: win.geriGit() }
    Shortcut { sequence: "Alt+Right"; enabled: !win.editAcik; onActivated: win.ileriGit() }
    Shortcut { sequence: "E"; enabled: !arama.activeFocus; onActivated: win.editDegis() }
    Shortcut { sequence: "Escape"; onActivated: win.editAcik ? win.editDegis() : menu.visible ? menu.visible = false : ayarlar.visible ? ayarlar.visible = false : arama.activeFocus ? sarkiListe.forceActiveFocus() : win.geriGit() }

    // ---------- tam ekran söz sahnesi (açılınca yüklenir) ----------
    readonly property bool editAcik: editY.active
    function editDegis() { if (editY.item) editY.item.kapat(); else if (!editY.active) { menu.visible = ayarlar.visible = false; editY.active = true } }
    Loader { id: editY; anchors.fill: parent; z: 70; active: false; sourceComponent: Component { Edit { pencere: win; zeminRenk: win.calanRenk; onKapandi: { editY.active = false; sarkiListe.forceActiveFocus(); topT.restart() } } } }

    Timer { id: topT; interval: 1200; onTriggered: Kopru.bellekTopla() }

    Item { id: govde; anchors.fill: parent; visible: !(editY.item && editY.item.dolu)      // sahne açıkken arkadaki arayüz çizilmez
    // ---------- zemin (masaüstü temasında çalan kapağın bulanık hali) ----------
    Gecis {
        anchors.fill: parent; visible: !Tema.duz; sure: 900; kaynak: Tema.duz ? "" : win.calanKapak
        icerik: Item {
            id: zk; property string kaynak; readonly property bool hazir: !kaynak || zr.status === Image.Ready || zr.status === Image.Error
            Item { id: kucuk; width: 160; height: 100; visible: false
                Image { id: zr; anchors.fill: parent; source: zk.kaynak; asynchronous: true; fillMode: Image.PreserveAspectCrop; sourceSize.width: 160; onStatusChanged: if (status === Image.Ready) bgTex.scheduleUpdate() } }
            MultiEffect { id: bulanik; width: 160; height: 100; source: kucuk; visible: false; blurEnabled: true; blur: 1; blurMax: 32; saturation: 0.4; autoPaddingEnabled: false }
            ShaderEffectSource { id: bgTex; visible: !!zk.kaynak; anchors.fill: parent; sourceItem: bulanik; live: false; smooth: true; textureSize: Qt.size(160, 100) }
        }
    }
    Rectangle { anchors.fill: parent; color: Tema.zemin; opacity: Tema.duz ? 1 : 0.76 }
    MouseArea { anchors.fill: parent; acceptedButtons: Qt.BackButton | Qt.ForwardButton; onClicked: m => m.button === Qt.BackButton ? win.geriGit() : win.ileriGit() }

    // ---------- üst çubuk ----------
    Item {
        id: ustC; width: parent.width; height: 64; z: 5
        Row { x: 16; anchors.verticalCenter: parent.verticalCenter; spacing: 4
            Dugme { ikon: "sol"; altIpucu: true; ipucu: Tema.c("Geri"); enabled: win.gecmis.length > 0; opacity: enabled ? 1 : 0.35; onBas: win.geriGit() }
            Dugme { ikon: "sag"; altIpucu: true; ipucu: Tema.c("İleri"); enabled: win.ileriler.length > 0; opacity: enabled ? 1 : 0.35; onBas: win.ileriGit() }
            Text { visible: win.width > 980; anchors.verticalCenter: parent.verticalCenter; leftPadding: 10; text: Tema.kedi ? "Mırıltı ฅ" : "Mırıltı"; color: Tema.yazi; font.pixelSize: 18; font.weight: Font.ExtraBold } }
        Row {
            anchors.centerIn: parent; spacing: 8
            Rectangle { width: 48; height: 48; radius: 24; color: evh.hovered ? Tema.kutuUst : Tema.kutu; scale: evh.hovered ? 1.04 : 1
                Ikon { anchors.centerIn: parent; ad: "ev"; boy: 26; renk: win.sayfa.tur === "ana" ? (Tema.duz ? "white" : Tema.vurgu) : Tema.soluk } HoverHandler { id: evh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: win.git("ana") } }
            Rectangle {
                width: Math.min(474, win.width * 0.38); height: 48; radius: 24; color: arh.hovered || arama.activeFocus ? Tema.kutuUst : Tema.kutu; border.width: arama.activeFocus ? 2 : arh.hovered ? 1 : 0; border.color: arama.activeFocus ? (Tema.duz ? "white" : Tema.vurgu) : Qt.rgba(1, 1, 1, 0.25)
                HoverHandler { id: arh; cursorShape: Qt.IBeamCursor }
                Ikon { x: 14; anchors.verticalCenter: parent.verticalCenter; ad: "ara"; boy: 24; renk: arama.activeFocus || arh.hovered ? "white" : Tema.soluk }
                TextInput {
                    id: arama; anchors.fill: parent; anchors.leftMargin: 48; anchors.rightMargin: 44; verticalAlignment: TextInput.AlignVCenter; color: Tema.yazi; selectionColor: Tema.vurgu; font.pixelSize: 15; clip: true
                    onTextEdited: araT.restart(); onAccepted: { araT.stop(); win.ara(text) }
                    Text { visible: !parent.text; width: parent.width; elide: Text.ElideRight; anchors.verticalCenter: parent.verticalCenter; text: Tema.c("Ne çalmak istiyorsun?"); color: Tema.soluk; font.pixelSize: 15 }
                    Timer { id: araT; interval: 350; onTriggered: win.ara(arama.text) }
                }
                Dugme { visible: arama.text; anchors.right: parent.right; anchors.rightMargin: 8; anchors.verticalCenter: parent.verticalCenter; boy: 32; ikon: "kapat"; onBas: { arama.text = ""; win.ara("") } }
            }
        }
        Dugme { anchors.right: parent.right; anchors.rightMargin: 16; anchors.verticalCenter: parent.verticalCenter; ikon: "ayar"; altIpucu: true; ipucu: Tema.c("Ayarlar"); onBas: ayarlar.visible = true }
    }

    // ---------- kitaplık ----------
    Cam {
        id: yan; x: 8; y: 64; readonly property real tam: Math.max(260, Math.min(340, win.width * 0.21)); readonly property real hedef: win.yanDar ? 72 : tam; width: 72 + (tam - 72) * win.yanO; height: parent.height - 64 - 80
        readonly property var gorunen: win.suzgec ? win.kitaplik.filter(k => k.tur === win.suzgec || (win.suzgec === "playlist" && k.tur === "begenilen")) : win.kitaplik
        Item { id: kb; width: parent.width; height: 56
            Ikon { x: 23 - 5 * win.yanO; anchors.verticalCenter: parent.verticalCenter; ad: "kitaplik"; boy: 25; renk: kbh.hovered ? "white" : Tema.soluk }
            Text { opacity: Math.max(0, win.yanO * 2 - 1); visible: opacity > 0; x: 54; anchors.verticalCenter: parent.verticalCenter; text: Tema.c("Kitaplığın"); color: kbh.hovered ? Tema.yazi : Tema.duz ? "white" : Tema.yazi; font.pixelSize: 16; font.weight: Font.Bold }
            HoverHandler { id: kbh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: { win.yanKucuk = !win.yanKucuk; Kopru.ayarYaz("yanKucuk", win.yanKucuk) } } }
        Row { id: cip; opacity: Math.max(0, win.yanO * 4 - 3); visible: opacity > 0; x: 12; y: 56; spacing: 6
            Repeater { model: [["playlist", Tema.c("Listeler")], ["artist", Tema.c("Sanatçılar")], ["album", Tema.c("Albümler")]]
                Rectangle { id: cp; required property var modelData; readonly property bool a: win.suzgec === modelData[0]; width: ct.implicitWidth + 22; height: 32; radius: 16; color: a ? (Tema.duz ? "white" : Tema.vurgu) : Qt.rgba(1, 1, 1, ch.hovered ? 0.16 : 0.09); Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 160 } }
                    Text { id: ct; anchors.centerIn: parent; text: cp.modelData[1]; color: cp.a ? Tema.ustYazi : Tema.yazi; font.pixelSize: 13; font.weight: Font.Medium } HoverHandler { id: ch; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: win.suzgec = cp.a ? "" : cp.modelData[0] } } } }
        ListView {
            id: kit; anchors.fill: parent; anchors.topMargin: 56 + 44 * win.yanO; anchors.margins: 8; clip: true; interactive: false; model: yan.gorunen; cacheBuffer: 3000
            delegate: Rectangle {
                id: kd
                required property var modelData
                readonly property bool bu: win.durum.baglam === modelData.uri
                width: ListView.view.width; height: 64; radius: Tema.duz ? 6 : 14; color: win.sayfa.uri === modelData.uri ? (Tema.duz ? Qt.rgba(1, 1, 1, kh.hovered ? 0.18 : 0.13) : Qt.alpha(Tema.vurgu, kh.hovered ? 0.3 : 0.22)) : kh.hovered ? Tema.uzeri : "transparent"; Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 140 } }
                Kapak { id: kk; x: 4 + 4 * win.yanO; width: 48; height: 48; piksel: 96; anchors.verticalCenter: parent.verticalCenter; kaynak: kd.modelData.kapak || ""; yaricap: kd.modelData.tur === "artist" ? 24 : Tema.duz ? 4 : 9; begenilen: kd.modelData.tur === "begenilen" }
                Column { opacity: Math.max(0, win.yanO * 2 - 1); visible: opacity > 0; anchors.left: kk.right; anchors.leftMargin: 12; anchors.right: parent.right; anchors.rightMargin: kd.bu ? 34 : 8; anchors.verticalCenter: parent.verticalCenter; spacing: 3
                    Text { width: parent.width; elide: Text.ElideRight; textFormat: Text.PlainText; text: kd.modelData.ad; color: kd.bu ? Tema.vurgu : Tema.yazi; font.pixelSize: 15; font.weight: Font.Medium }
                    Text { width: parent.width; elide: Text.ElideRight; textFormat: Text.PlainText; text: kd.modelData.tur === "artist" ? Tema.c("Sanatçı") : kd.modelData.tur === "album" ? Tema.c("Albüm • %1", kd.modelData.alt) : kd.modelData.tur === "begenilen" ? Tema.c("Çalma listesi") : Tema.c("Çalma listesi • %1", kd.modelData.alt); color: Tema.soluk; font.pixelSize: 13 } }
                Ikon { visible: kd.bu && !win.yanDar; ad: "ses"; boy: 18; renk: Tema.vurgu; anchors.right: parent.right; anchors.rightMargin: 10; anchors.verticalCenter: parent.verticalCenter }
                HoverHandler { id: kh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: win.git(kd.modelData.uri) }
            }
        }
        Cark { anchors.fill: kit; liste: kit }
    }

    // ---------- orta ----------
    Cam {
        id: orta; x: yan.x + yan.width + 8; y: 64; height: yan.height; width: sag.x - x - 8
        Item { id: sayfalar; height: parent.height; clip: win.sagO % 1 !== 0 || win.yanO % 1 !== 0; width: parent.width
        readonly property real hedef: orta.parent.width - (yan.x + yan.hedef + 8) - 8 - (win.sagPanel !== "" ? sag.width + 8 : 0)
        transform: Translate { id: sayfaKay }
        ParallelAnimation { id: sayfaGir
            NumberAnimation { target: sayfalar; property: "opacity"; from: 0; to: 1; duration: 260; easing.type: Easing.OutQuad }
            NumberAnimation { target: sayfaKay; property: "y"; from: 16; to: 0; duration: 340; easing.type: Easing.OutCubic } }
        AnaSayfa { id: anaS; width: sayfalar.hedef; height: parent.height; visible: win.sayfa.tur === "ana"; opacity: win.yukleniyor ? 0.5 : 1; Behavior on opacity { NumberAnimation { duration: 200 } } veri: win.anaVeri; renk: Tema.boya(win.calanRenk); calan: win.durum.baglam || ""; caliyor: !!win.durum.caliyor; onAc: u => win.git(u); onCal: u => win.calBaglam(u) }
        SarkiListesi {
            id: sarkiListe; width: sayfalar.hedef; height: parent.height; visible: !!win.sayfa.tur && win.sayfa.tur !== "ana" && !Kopru.giris; kose: Tema.kose; kapakGoster: win.sayfa.tur !== "album"
            albumGoster: width > 560 && win.sayfa.tur !== "album" && win.sayfa.tur !== "artist"
            calanUri: win.durum.uri || ""; caliyor: !!win.durum.caliyor; opacity: win.yukleniyor ? 0.5 : 1; Behavior on opacity { NumberAnimation { duration: 200 } }
            onSecildi: (s, i) => win.sarkiCal(s)
            onSagTik: (s, i, x, y) => win.sarkiMenusu(s, i, x, y, false)
            onSanatciya: u => win.git(u); onAlbume: u => win.git(u)
            baslik: SayfaBasligi {
                width: sarkiListe.width; sayfa: win.sayfa; renk: Tema.boya(win.sayfaRenk); pencere: sarkiListe.height; album: sarkiListe.albumGoster; tarih: sarkiListe.tarihGoster; sutunAlbum: sarkiListe.sutunAlbum; sutunTarih: sarkiListe.sutunTarih
                caliyor: !!win.durum.caliyor && win.durum.baglam === win.sayfa.uri; karisik: !!win.durum.karisik; calan: win.durum.baglam || ""; calanVar: !!win.durum.caliyor
                onOynat: win.calBaglam(win.sayfa.uri); onKaristir: Kopru.cagir("karistir"); onAc: u => win.git(u); onCal: u => win.calBaglam(u); onSarkiCal: s => win.sarkiCal(s)
            }
            dip: Item { width: sarkiListe.width; readonly property bool v: win.sayfa.tur === "artist"; height: v ? r1.height + r2.height + 24 : 16
                Raf { id: r1; visible: parent.v && kartlar.length > 0; y: 12; width: parent.width; ad: Tema.c("Diskografi"); kartlar: win.sayfa.kartlar || []; calan: win.durum.baglam || ""; caliyor: !!win.durum.caliyor; onAc: u => win.git(u); onCal: u => win.calBaglam(u) }
                Raf { id: r2; visible: parent.v && kartlar.length > 0; y: 12 + r1.height; width: parent.width; ad: Tema.c("Hayranları bunları da seviyor"); kartlar: win.sayfa.benzer || []; calan: win.durum.baglam || ""; caliyor: !!win.durum.caliyor; onAc: u => win.git(u); onCal: u => win.calBaglam(u) } }
        }
        }
        // başlık kayınca üstte kalan çubuk
        Item {
            id: yap; width: parent.width; height: 64; readonly property bool ac: sarkiListe.visible && win.sayfa.tur !== "arama" && win.sayfa.sarkilar.length > 0 && sarkiListe.kaydi > sarkiListe.cark.bas - 150
            opacity: ac ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 160 } }
            Rectangle { anchors.fill: parent; topLeftRadius: Tema.kose; topRightRadius: Tema.kose; color: Qt.tint(Tema.boya(win.sayfaRenk), Qt.rgba(0, 0, 0, Tema.duz ? 0.45 : 0.55)); MouseArea { anchors.fill: parent } }
            Dugme { id: yo; x: 20; anchors.verticalCenter: parent.verticalCenter; boy: 46; dolu: true; ikon: win.durum.caliyor && win.durum.baglam === win.sayfa.uri ? "duraklat" : "oynat"; onBas: win.calBaglam(win.sayfa.uri) }
            Text { x: 80; width: parent.width - 100; anchors.verticalCenter: parent.verticalCenter; elide: Text.ElideRight; textFormat: Text.PlainText; text: win.sayfa.ad; color: "white"; font.pixelSize: 23; font.weight: Font.ExtraBold }
        }
        Column { anchors.centerIn: parent; width: parent.width - 60; spacing: 18
            Text { width: parent.width; wrapMode: Text.Wrap; horizontalAlignment: Text.AlignHCenter; lineHeight: 1.3; color: Tema.soluk; font.pixelSize: 16
                text: !Kopru.hazir ? Tema.c(Kopru.mesaj) : win.yukleniyor && !win.sayfa.tur ? Tema.c("Yükleniyor…") : !win.yukleniyor && win.sayfa.tur && win.sayfa.tur !== "ana" && !win.sayfa.sarkilar.length ? Tema.c("Burada şarkı yok") : "" }
            Rectangle { id: girisD; visible: Kopru.giris; anchors.horizontalCenter: parent.horizontalCenter; width: girisY.implicitWidth + 48; height: 44; radius: 22; color: Tema.vurgu; scale: girisH.hovered ? 1.04 : 1; Behavior on scale { NumberAnimation { duration: 120 } }
                Text { id: girisY; anchors.centerIn: parent; text: Tema.c("Giriş penceresini aç"); color: Tema.ustYazi; font.pixelSize: 15; font.weight: Font.Bold } HoverHandler { id: girisH; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: Kopru.girisAc() } } }
    }

    // ---------- sağ panel ----------
    Cam {
        id: sag; visible: win.sagO > 0; opacity: win.sagO; width: win.dar ? 280 : Math.max(300, Math.min(420, win.width * 0.22)); x: parent.width - (width + 8) * win.sagO; y: 64; height: yan.height; Behavior on color { enabled: !Tema.degisiyor; ColorAnimation { duration: 300 } }
        color: win.sagPanel === "soz" ? Qt.alpha(Qt.tint(Tema.boya(win.calanRenk), Qt.rgba(0, 0, 0, 0.35)), Tema.duz ? 1 : 0.6) : Tema.duz ? Tema.yuzey : Qt.alpha(Tema.yuzey, 0.45)
        Yazi { x: 16; y: 18; width: parent.width - 70; color: Tema.yazi; font.pixelSize: 16; font.weight: Font.Bold
            text: win.sagPanel === "soz" ? Tema.c("Şarkı sözleri") : win.sagPanel === "sira" ? Tema.c("Sıradakiler") : (win.kitaplik.find(k => k.uri === win.durum.baglam) || { ad: Tema.c("Şu an çalan") }).ad }
        Dugme { anchors.right: parent.right; anchors.rightMargin: 10; y: 11; boy: 34; ikon: "kapat"; onBas: win.panel(win.sagPanel) }
        Calan { opacity: win.sagPanel === "calan" ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 220 } } anchors.fill: parent; anchors.topMargin: 52; durum: win.durum; sanatci: win.npSanatci; sonraki: win.sira.length ? win.sira[0] : null
            onAc: u => win.git(u); onBegen: win.calaniBegen(); onSiraAc: win.panel("sira"); onSonrakiCal: Kopru.cagir("siradanCal", [win.sira[0].uri, win.sira[0].uid]) }
        Sozler { id: sozler; opacity: win.sagPanel === "soz" ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 220 } } anchors.fill: parent; anchors.topMargin: 52; anchors.bottomMargin: 10; onSar: ms => Kopru.cagir("sar", [ms]) }
        SarkiListesi { id: siraListe; opacity: win.sagPanel === "sira" ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 220 } } anchors.fill: parent; anchors.topMargin: 52; anchors.margins: 8; kucuk: true; albumGoster: false; sarkilar: win.sira
            onSecildi: (s, i) => Kopru.cagir("siradanCal", [s.uri, s.uid]); onSagTik: (s, i, x, y) => win.sarkiMenusu(s, i, x, y, true) }
    }
    function calaniBegen() { if (durum.uri) Kopru.cagir("begen", [durum.uri, !durum.begenildi], () => { if (sayfa.tur === "begenilen") tazele() }) }

    // ---------- çalma çubuğu ----------
    Item {
        id: alt; y: parent.height - 80; width: parent.width; height: 80
        Item {
            id: kapakKutu; x: 16; anchors.verticalCenter: parent.verticalCenter; width: 56; height: 56
            component Kulak: Rectangle { width: 16; height: 16; radius: 4; color: Tema.vurgu; property real egim; rotation: 45 + egim; y: -6; z: -1
                Rectangle { anchors.centerIn: parent; width: 9; height: 9; radius: 2; color: Tema.vurguYumusak } }
            Kulak { visible: Tema.kedi; x: 4; egim: -8; SequentialAnimation on egim { running: Tema.kedi && !!win.durum.caliyor && win.active; loops: Animation.Infinite; PauseAnimation { duration: 4200 } NumberAnimation { to: -24; duration: 110 } NumberAnimation { to: -4; duration: 130 } NumberAnimation { to: -8; duration: 90 } } }
            Kulak { visible: Tema.kedi; x: 36; egim: 8; SequentialAnimation on egim { running: Tema.kedi && !!win.durum.caliyor && win.active; loops: Animation.Infinite; PauseAnimation { duration: 5900 } NumberAnimation { to: 24; duration: 110 } NumberAnimation { to: 4; duration: 130 } NumberAnimation { to: 8; duration: 90 } } }
            KapakGecis { anchors.fill: parent; kaynak: win.durum.kapak || ""; piksel: 128; yaricap: Tema.duz ? 4 : 11 }
            HoverHandler { cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: win.panel("calan") }
        }
        Column { id: calY; x: 86; width: Math.min(Math.max(a1.implicitWidth, a2.implicitWidth), Math.max(60, orta2.x - x - 56)); anchors.verticalCenter: parent.verticalCenter; spacing: 3
            Yazi { id: a1; width: parent.width; text: win.durum.ad || Tema.c("Çalan yok"); color: Tema.yazi; font.pixelSize: 14; font.weight: Font.Medium; font.underline: a1h.hovered; HoverHandler { id: a1h; cursorShape: Qt.PointingHandCursor }
                TapHandler { onTapped: { if (win.durum.baglam === win.sayfa.uri) sarkiListe.calanaGit(); else if (win.durum.albumUri) win.git(win.durum.albumUri) } } }
            Yazi { id: a2; width: parent.width; text: win.durum.sanatci || ""; color: sh.hovered ? Tema.yazi : Tema.soluk; font.underline: sh.hovered; font.pixelSize: 12
                HoverHandler { id: sh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: if (win.durum.sanatciUri) win.git(win.durum.sanatciUri) } } }
        Dugme { x: calY.x + calY.width + 10; Behavior on x { NumberAnimation { duration: 260; easing.type: Easing.OutCubic } } anchors.verticalCenter: parent.verticalCenter; boy: 34; ikon: win.durum.begenildi ? "ekli" : "ekle"; acik: !!win.durum.begenildi; ipucu: win.durum.begenildi ? Tema.c("Beğenildi") : Tema.c("Beğenilenlere ekle"); onBas: win.calaniBegen() }
        Item {
            id: orta2; width: Math.min(640, parent.width * 0.4); height: parent.height; anchors.horizontalCenter: parent.horizontalCenter
            Row { anchors.horizontalCenter: parent.horizontalCenter; y: 9; spacing: 10
                Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 34; ikon: "karistir"; acik: !!win.durum.karisik; ipucu: Tema.c("Karıştır"); onBas: Kopru.cagir("karistir") }
                Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 34; ikon: "geri"; onBas: Kopru.cagir("geri") }
                Dugme { boy: 36; dolu: true; dolgu: Tema.duz ? "white" : Tema.vurgu; ikon: win.durum.caliyor ? "duraklat" : "oynat"; onBas: Kopru.cagir("oynat") }
                Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 34; ikon: "ileri"; onBas: Kopru.cagir("ileri") }
                Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 34; ikon: win.durum.tekrar === 2 ? "tekrar1" : "tekrar"; acik: win.durum.tekrar > 0; ipucu: win.durum.tekrar === 2 ? Tema.c("Bu şarkı tekrar") : win.durum.tekrar === 1 ? Tema.c("Liste tekrar") : Tema.c("Tekrar kapalı"); onBas: Kopru.cagir("tekrarla") } }
            Cubuk { id: ilerleme; y: 51; x: 46; width: parent.width - 92; pati: Tema.kedi; deger: win.durum.sure ? win.konum / win.durum.sure : 0
                onSuruklendi: v => win.konum = v * (win.durum.sure || 0); onBirakildi: v => Kopru.cagir("sar", [v * (win.durum.sure || 0)]); onTekerlek: y => Kopru.cagir("sar", [Math.max(0, Math.min(win.durum.sure, win.konum + y * 5000))]) }
            Text { y: 53; width: 38; horizontalAlignment: Text.AlignRight; text: Tema.dk(win.konum); color: Tema.soluk; font.pixelSize: 12 }
            Text { y: 53; anchors.right: parent.right; width: 38; text: Tema.dk(win.durum.sure); color: Tema.soluk; font.pixelSize: 12 }
        }
        Row { anchors.right: parent.right; anchors.rightMargin: 16; anchors.verticalCenter: parent.verticalCenter; spacing: 2
            Dugme { boy: 34; ikon: "calan"; acik: win.sagPanel === "calan"; ipucu: Tema.c("Şu an çalan"); onBas: win.panel("calan") }
            Dugme { boy: 34; ikon: "mikrofon"; acik: win.sagPanel === "soz"; ipucu: Tema.c("Sözler"); onBas: win.panel("soz") }
            Dugme { boy: 34; ikon: "sihir"; ipucu: Tema.c("Tam ekran sözler (E)"); onBas: win.editDegis() }
            Dugme { boy: 34; ikon: "sira"; acik: win.sagPanel === "sira"; ipucu: Tema.c("Sıra"); onBas: win.panel("sira") }
            Dugme { boy: 34; ikon: win.durum.sessiz || win.durum.ses === 0 ? "sessiz" : "ses"; ipucu: "%" + Math.round((win.durum.ses || 0) * 100); onBas: Kopru.cagir("sessiz") }
            Cubuk { id: sesC; width: win.dar ? 70 : 110; anchors.verticalCenter: parent.verticalCenter; deger: win.durum.sessiz ? 0 : win.durum.ses || 0
                onSuruklendi: v => { if (!sesT.running) sesT.start() } onBirakildi: v => Kopru.cagir("ses", [v]); onTekerlek: y => Kopru.cagir("ses", [Math.max(0, Math.min(1, (win.durum.ses || 0) + y * 0.04))])
                Timer { id: sesT; interval: 60; onTriggered: if (sesC.suruyor) Kopru.cagir("ses", [sesC.suruk]) } } }
        Rectangle { visible: Tema.kedi; anchors.right: parent.right; anchors.rightMargin: 24; y: -6; width: ny.width + 20; height: 20; radius: 10; gradient: Gradient { orientation: Gradient.Horizontal; GradientStop { position: 0; color: Tema.vurgu } GradientStop { position: 1; color: Tema.vurgu2 } }
            Text { id: ny; anchors.centerIn: parent; text: "nya~"; color: Tema.zemin; font.pixelSize: 11; font.weight: Font.ExtraBold } }
    }

    }
    // ---------- bildirim, menü, ayarlar ----------
    readonly property var renkM: renkY.item          // renk menüsü ayarlar ilk açılınca yüklenir
    Rectangle { anchors.horizontalCenter: parent.horizontalCenter; y: parent.height - 150; z: 80; width: Math.min(parent.width - 40, bildiri.implicitWidth + 36); height: 38; radius: 19; color: Tema.yuzey2; border.width: 1; border.color: Qt.alpha(Tema.vurgu, 0.5)
        opacity: bildiriT.running ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 180 } }
        Text { id: bildiri; anchors.centerIn: parent; width: Math.min(implicitWidth, parent.width - 30); elide: Text.ElideRight; textFormat: Text.PlainText; color: Tema.yazi; font.pixelSize: 14 } Timer { id: bildiriT; interval: 2600 } }
    Menu { id: menu }
    MouseArea {
        id: ayarlar; anchors.fill: parent; visible: false; z: 85; onVisibleChanged: if (visible) { renkY.active = true; ayGir.restart() }
        ParallelAnimation { id: ayGir
            NumberAnimation { target: ayK; property: "opacity"; from: 0; to: 1; duration: 160; easing.type: Easing.OutQuad }
            NumberAnimation { target: ayK; property: "scale"; from: 0.95; to: 1; duration: 200; easing.type: Easing.OutCubic } }
        onPressed: visible = false; onWheel: w => w.accepted = true
        Rectangle {
            id: ayK; transformOrigin: Item.TopRight; x: parent.width - width - 16; y: 60; width: 400; height: Math.min(ayS.height + 28, win.height - 72); clip: true; radius: Tema.duz ? 8 : 18; color: Tema.yuzey2; border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.13)
            MouseArea { anchors.fill: parent }
            component Anahtar: Item { property string ad; property bool acik; signal degis(); width: 372; height: 40
                Text { anchors.verticalCenter: parent.verticalCenter; text: parent.ad; color: Tema.yazi; font.pixelSize: 14 }
                Rectangle { anchors.right: parent.right; anchors.verticalCenter: parent.verticalCenter; width: 42; height: 24; radius: 12; color: parent.acik ? Tema.vurgu : Qt.rgba(1, 1, 1, 0.15)
                    Rectangle { width: 18; height: 18; radius: 9; y: 3; x: parent.parent.acik ? 21 : 3; color: "white"; Behavior on x { NumberAnimation { duration: 130 } } } }
                TapHandler { onTapped: parent.degis() } }
            Flickable { anchors.fill: parent; contentHeight: ayS.height + 28; boundsBehavior: Flickable.StopAtBounds; interactive: contentHeight > height
            Column { id: ayS; x: 14; y: 14
                Loader { id: renkY; active: false; sourceComponent: Component { Renkler { bottomPadding: 8 } } }
                Anahtar { ad: Tema.c("Kapatınca müzik çalmaya devam etsin"); property bool v: Kopru.ayar("muzikSursun", false); acik: v; onDegis: { v = !v; Kopru.ayarYaz("muzikSursun", v) } }
                Anahtar { ad: Tema.c("Kaydırırken motion blur"); acik: Tema.bulaniklik; onDegis: { Tema.bulaniklik = !Tema.bulaniklik; Kopru.ayarYaz("bulaniklik", Tema.bulaniklik) } }
                Item { width: 372; height: 40
                    Text { anchors.verticalCenter: parent.verticalCenter; text: Tema.c("Dil"); color: Tema.yazi; font.pixelSize: 14 }
                    Row { anchors.right: parent.right; anchors.verticalCenter: parent.verticalCenter; spacing: 6
                        Repeater { id: dilR; model: [["tr", "Türkçe"], ["en", "English"]]
                            Rectangle { id: dk; required property var modelData; readonly property bool a: Kopru.dil === modelData[0]; width: dkY.implicitWidth + 22; height: 28; radius: 14; color: a ? Tema.vurgu : Qt.rgba(1, 1, 1, dkH.hovered ? 0.16 : 0.09)
                                Text { id: dkY; anchors.centerIn: parent; text: dk.modelData[1]; color: dk.a ? Tema.ustYazi : Tema.yazi; font.pixelSize: 13; font.weight: Font.DemiBold }
                                HoverHandler { id: dkH; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: Kopru.dilSec(dk.modelData[0]) } } } } }
                Rectangle { width: 372; height: 40; radius: 12; color: sg.hovered ? Qt.alpha(Tema.vurgu, 0.25) : Qt.rgba(1, 1, 1, 0.07); Text { anchors.centerIn: parent; text: Tema.c("Gizli Spotify'ı göster / gizle"); color: Tema.yazi; font.pixelSize: 14 } HoverHandler { id: sg } TapHandler { onTapped: { ayarlar.visible = false; Kopru.spotifyGoster() } } }
                Text { id: spiY; visible: text; topPadding: 12; width: 372; wrapMode: Text.Wrap; lineHeight: 1.25; color: Tema.soluk; font.pixelSize: 12; textFormat: Text.PlainText
                    text: Kopru.spicetify === "acik" ? Tema.c("Spicetify açık. Eklentilerin arka planda çalışmaya devam ediyor, Mırıltı onlara karışmaz.") : Kopru.spicetify === "kapali" ? Tema.c("Spicetify eklentilerin yüklenmedi, Spotify güncellenmiş olabilir. Mırıltı onlarsız da çalışır. Geri getirmek için terminalde şunu çalıştır, sonra Mırıltı'yı kapatıp aç:\nspicetify -n backup apply") : "" } } }
        }
    }
}
