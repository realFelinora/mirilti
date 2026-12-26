import QtQuick
import QtQuick.Window
import "EditTema.mjs" as Temalar
// Tam ekran söz sahnesi: her şarkı kendi dünyasında, kelimeler ritimle gelir. Açılınca yüklenir, kapanınca bellekten gider.
FocusScope {
    id: ed
    required property Window pencere
    property color zeminRenk: "#1a1622"
    signal kapandi()
    readonly property var durum: Kopru.durum; readonly property bool kedi: Tema.kedi; readonly property bool caliyor: !!durum.caliyor
    property var simdi: null                                       // çalan şarkı
    property Item on: null; property Item arka: sB                 // ekrandaki sahne, hazırlanan (ya da çıkan) sahne
    property real t: 0; property real tEski: 0; property real bosta: 0
    property bool gecBekle: false; property int isNo: 0; property int simdiNo: 0; property int sonrakiNo: 0
    property var veriler: ({}); property var isler: ({}); property var kayit: ({}); property var renkler: []
    property real kayma: Kopru.ayar("editKayma", 0); property bool tamEkran: Kopru.ayar("editTamEkran", true); property int onceki: Window.Windowed
    property bool gizli: !kontrol.uyanik
    readonly property bool dolu: opacity >= 1 && !kapaniyor && !!on; property bool kapaniyor: false

    opacity: 0; focus: true
    Component.onCompleted: {
        Kopru.yaziYukle(); try { kayit = JSON.parse(Kopru.ayar("editTemalar", "{}")) } catch (e) { kayit = {} }
        onceki = pencere.visibility; if (tamEkran) pencere.showFullScreen(); forceActiveFocus(); belirA.restart(); sarkiDegisti(); uyandir()
    }
    NumberAnimation { id: belirA; target: ed; property: "opacity"; to: 1; duration: 260; easing.type: Easing.OutCubic }
    SequentialAnimation { id: kapanA; NumberAnimation { target: ed; property: "opacity"; to: 0; duration: 220; easing.type: Easing.InCubic } ScriptAction { script: ed.kapandi() } }
    function kapat() { if (kapaniyor) return; kapaniyor = true; if (pencere.visibility === Window.FullScreen && onceki !== Window.FullScreen) { if (onceki === Window.Maximized) pencere.showMaximized(); else pencere.showNormal() } kapanA.restart() }
    function ekranDegis() { tamEkran = !tamEkran; Kopru.ayarYaz("editTamEkran", tamEkran); if (tamEkran) pencere.showFullScreen(); else pencere.showNormal() }
    // SUPER+P ile gizlenip gelince pencere tam ekranlığını unutuyor
    Connections { target: ed.pencere; function onVisibleChanged() { if (ed.pencere.visible && ed.tamEkran && !ed.kapaniyor) tamT.restart() } }
    Timer { id: tamT; interval: 120; onTriggered: if (ed.tamEkran && !ed.kapaniyor && ed.pencere.visibility !== Window.FullScreen) ed.pencere.showFullScreen() }

    // ---------- şarkı ve hazırlık ----------
    Connections {
        target: Kopru
        function onDurumDegisti() { ed.bosta = 0; ed.sarkiDegisti() }
        function onHazirDegisti() { if (Kopru.hazir && ed.simdi && !(ed.on && ed.on.sarki.uri === ed.simdi.uri)) { delete ed.veriler[ed.simdi.uri]; ed.planla("simdi", ed.simdi, ed.secenek(ed.simdi)) } }
        function onSiraDegisti() { sonrakiT.restart() }
    }
    function sarkiAl() { const d = durum; return d.uri ? { uri: d.uri, ad: d.ad || "", sanatci: d.sanatci || "", kapak: d.kapak || "", sure: d.sure || 0 } : null }
    function buyukKapak(k) { return (k || "").replace(/ab67616d0000(4851|1e02)/, "ab67616d0000b273") }
    function sarkiDegisti() {
        const s = sarkiAl(); if (!s || simdi && simdi.uri === s.uri) return
        simdi = s; if (gecisA.running) gecisA.complete()
        if (arka.plan && arka.sarki && arka.sarki.uri === s.uri && !arka.eksik) { simdiNo = ++isNo; gecBekle = true; return }      // önceden hazırlanmıştı
        planla("simdi", s, secenek(s))
    }
    // söz + vuruşlar + hava (Spotify) ve kapak renkleri; ikisi de gelince f(kayıt)
    function getir(s, f) {
        let k = veriler[s.uri]; if (k && k.tamam) { f(k); return } if (k) { k.bekleyen.push(f); return }
        const l = Object.keys(veriler); if (l.length > 5) for (const u of l) if (!simdi || u !== simdi.uri) { delete veriler[u]; break }
        k = veriler[s.uri] = { veri: "{}", palet: "[]", bekleyen: [f], kalan: 2, tamam: false }
        const bit = () => { if (--k.kalan) return; k.tamam = true; const b = k.bekleyen; k.bekleyen = []; for (const g of b) g(k) }
        Kopru.cagir("edit", [s.uri, s.ad, s.sanatci], j => { k.veri = j || "{}"; bit() }, () => { k.veri = "{\"sozHata\":true}"; bit() })
        Kopru.palet(s.kapak, p => { k.palet = JSON.stringify(p); bit() })
    }
    function kimlik(s) { return s.uri.split(":").pop() }
    // aynı şarkı hep aynı temayı alır; yeni şarkı son üç dünyadan farklı bir yere düşer
    function secenek(s) { const id = kimlik(s), k = kayit[id]; if (k) return { kedi: kedi, dunya: k[0], tohum: k[1], son: [] }; const l = Object.keys(kayit).filter(x => x !== id).slice(-3).reverse().map(x => kayit[x][0]); if (on && on.tema && l[0] !== on.tema.ad) l.unshift(on.tema.ad); return { kedi: kedi, dunya: "", tohum: 0, son: l.slice(0, 4) } }
    function kaydet(s, tema) { const id = kimlik(s), k = kayit; delete k[id]; k[id] = [tema.ad, tema.tohum]; const l = Object.keys(k); for (let i = 0; i < l.length - 500; i++) delete k[l[i]]; Kopru.ayarYaz("editTemalar", JSON.stringify(k)) }
    function planla(amac, s, sec) {
        const no = ++isNo; if (amac === "simdi") { simdiNo = no; gecBekle = false } else sonrakiNo = no
        getir(s, k => { if (no !== simdiNo && no !== sonrakiNo) return; isler[no] = { amac: amac, s: s }; isci.sendMessage({ no: no, sarki: s, veri: k.veri, palet: k.palet, secenek: sec }) })
    }
    WorkerScript { id: isci; source: "EditIsci.mjs"; onMessage: m => ed.planGeldi(m) }
    function planGeldi(m) {
        const i = isler[m.no]; delete isler[m.no]; if (!i || m.no !== simdiNo && m.no !== sonrakiNo) return
        if (m.hata) { console.warn("edit planı:", m.hata); return } if (gecisA.running) gecisA.complete()
        if (i.amac === "sonraki" && gecBekle) return
        arka.visible = false; arka.kur(i.s, JSON.parse(m.plan), JSON.parse(m.tema)); arka.eksik = m.sozHata; arka.kare(i.amac === "simdi" ? hedef() : 0, 0); if (i.amac === "simdi") gecBekle = true
    }
    // sözler geçici bir hatadan gelmediyse az sonra yeniden sorulur
    Timer { interval: 4000; repeat: true; running: !!ed.on && ed.on.eksik && ed.caliyor && Kopru.hazir; onTriggered: { delete ed.veriler[ed.on.sarki.uri]; ed.planla("simdi", ed.simdi, ed.secenek(ed.simdi)) } }
    // sıradaki şarkının sahnesi şimdiden kurulur, geçiş beklemesiz olur
    Timer { id: sonrakiT; interval: 2500; onTriggered: ed.sonrakiHazirla() }
    function sonrakiHazirla() {
        if (!Kopru.hazir || gecBekle || gecisA.running || !on) return
        Kopru.cagir("sira", [], l => { const x = l[0]; if (!x || gecBekle || gecisA.running || simdi && x.uri === simdi.uri || arka.plan && arka.sarki.uri === x.uri) return; const s = { uri: x.uri, ad: x.ad, sanatci: x.sanatci, kapak: buyukKapak(x.kapak), sure: x.sure }; planla("sonraki", s, secenek(s)) }, () => {})
    }
    function gec() {
        const y = arka, e = on; gecBekle = false; arka = y === sA ? sB : sA; on = y; y.sekilNo = kedi ? 3 : y.tema.sekil; y.acilma = 0; y.cikan = false; arka.cikan = true; y.z = 2; arka.z = 1; y.visible = true; t = hedef(); gecisA.restart()
        kaydet(y.sarki, y.tema); renkler = []; if (!e || e.sarki.uri !== y.sarki.uri) { if (!y.plan.sozlu && !y.eksik) bildir(Tema.c("Bu şarkının zamanlı sözü yok, ritimle oynuyorum"), 3400) }
    }
    NumberAnimation { id: gecisA; target: ed.on; property: "acilma"; from: 0; to: 1; duration: 1000; easing.type: Easing.InOutCubic; onStopped: { if (ed.on) ed.on.acilma = 1; ed.arka.visible = false; ed.arka.bosalt(); sonrakiT.restart() } }

    // tema değiştirme: rastgele ya da listeden
    function temaSec(ad) {
        if (!on || !simdi || on.sarki.uri !== simdi.uri || gecBekle) return
        const t = on.tema; bildir(Tema.c("Tema: %1", Tema.c(ad ? Temalar.dunya(ad).isim : Tema.c("sürpriz"))), 1400); planla("simdi", simdi, { kedi: kedi, dunya: ad || "", tohum: (t.tohum || 0) + 1, son: ad ? [] : [t.ad, t.ad] })
    }

    // ---------- saat ----------
    function hedef() { return Math.max(0, (durum.konum || 0) + (caliyor ? Math.max(0, Date.now() - durum.an) : 0) + kayma) / 1000 }
    function kare(dt) {
        const h = hedef(); if (caliyor) { t += dt; const f = h - t; t = Math.abs(f) > 0.2 ? h : t + f * Math.min(1, dt * 5) } else { t += (h - t) * Math.min(1, dt * 12); bosta += dt }
        if (gecBekle) { arka.kare(h, 0); if (arka.hazir) gec() }
        tEski += dt; const u = simdi ? simdi.uri : ""; if (on) on.kare(on.sarki.uri === u ? t : tEski, dt); if (gecisA.running && arka.plan) arka.kare(arka.sarki.uri === u ? t : tEski, dt)
        if (on && on.sarki.uri === u) tEski = t
    }
    FrameAnimation { running: ed.pencere.visible && (ed.caliyor || ed.bosta < 20 || ed.gecBekle || gecisA.running); onTriggered: ed.kare(Math.min(0.1, frameTime)) }

    // ---------- görüntü ----------
    Rectangle { anchors.fill: parent; visible: !(ed.on && ed.on.acilma >= 1); gradient: Gradient { GradientStop { position: 0; color: Qt.tint(ed.zeminRenk, Qt.rgba(0, 0, 0, 0.25)) } GradientStop { position: 1; color: Qt.tint(ed.zeminRenk, Qt.rgba(0, 0, 0, 0.72)) } } }
    Item {
        anchors.fill: parent; visible: !ed.on; opacity: bekT.running ? 0 : 1; Behavior on opacity { NumberAnimation { duration: 300 } } Timer { id: bekT; interval: 250; running: true }
        KapakGecis { id: bk; anchors.centerIn: parent; anchors.verticalCenterOffset: -30; width: Math.min(280, ed.height * 0.36); height: width; kaynak: ed.simdi ? ed.simdi.kapak : ""; piksel: 420; yaricap: 22; visible: !!ed.simdi
            SequentialAnimation on scale { running: !ed.on; loops: Animation.Infinite; NumberAnimation { to: 1.035; duration: 700; easing.type: Easing.InOutSine } NumberAnimation { to: 1; duration: 700; easing.type: Easing.InOutSine } } }
        Text { anchors.horizontalCenter: parent.horizontalCenter; y: ed.simdi ? bk.y + bk.height + 28 : parent.height / 2 - height / 2; horizontalAlignment: Text.AlignHCenter; color: "white"; opacity: 0.85; font.pixelSize: 18; font.weight: Font.DemiBold; textFormat: Text.PlainText
            text: !Kopru.hazir && Kopru.mesaj ? Tema.c(Kopru.mesaj) : !ed.simdi ? (ed.kedi ? Tema.c("Önce bir şarkı aç ฅ^•ﻌ•^ฅ") : Tema.c("Önce bir şarkı aç")) : ed.kedi ? Tema.c("Sahne hazırlanıyor… ฅ") : Tema.c("Sahne hazırlanıyor…") }
    }
    EditSahne { id: sA; width: ed.width; height: ed.height; visible: false; property bool eksik: false }
    EditSahne { id: sB; width: ed.width; height: ed.height; visible: false; property bool eksik: false }

    // ---------- fare ve tuşlar ----------
    function uyandir() { kontrol.uyanik = true; uykuT.restart() }
    Timer { id: uykuT; interval: 2400; onTriggered: { if (kontrolH.hovered || temaP.visible || cubuk.suruyor) restart(); else kontrol.uyanik = false } }
    MouseArea {
        property point son: Qt.point(-1, -1); anchors.fill: parent; z: 5; hoverEnabled: true; acceptedButtons: Qt.LeftButton | Qt.RightButton; cursorShape: ed.gizli ? Qt.BlankCursor : Qt.ArrowCursor
        onPositionChanged: m => { if (son.x >= 0 && Math.abs(m.x - son.x) + Math.abs(m.y - son.y) > 3) ed.uyandir(); son = Qt.point(m.x, m.y) }
        onClicked: { if (temaP.visible) temaP.visible = false; else if (ed.gizli) ed.uyandir(); else if (!kontrolH.hovered) kontrol.uyanik = false }
        onWheel: w => { w.accepted = true; ed.sesle(w.angleDelta.y > 0 ? 1 : -1) }
    }
    function sesle(y) { const v = Math.max(0, Math.min(1, (durum.ses || 0) + y * 0.04)); Kopru.cagir("ses", [v]); bildir(Tema.c("Ses %%1", Math.round(v * 100)), 900) }
    function sar(ms) { Kopru.cagir("sar", [Math.max(0, Math.min(durum.sure || 0, ms))]) }
    function kaydir(ms) { kayma = Math.max(-1500, Math.min(1500, kayma + ms)); Kopru.ayarYaz("editKayma", kayma); bildir(kayma === 0 ? Tema.c("Sözler tam zamanında") : Tema.c(kayma > 0 ? Tema.c("Sözler %1 ms erken") : Tema.c("Sözler %1 ms geç"), Math.abs(kayma)), 1200) }
    function bildir(m, sure) { bild.text = m; bildT.interval = sure || 1400; bildT.restart() }
    Shortcut { sequence: "T"; onActivated: ed.temaSec("") }
    Shortcut { sequences: ["F", "F11"]; onActivated: ed.ekranDegis() }
    Shortcut { sequences: [",", "["]; onActivated: ed.kaydir(-50) }
    Shortcut { sequences: [".", "]"]; onActivated: ed.kaydir(50) }
    Shortcut { sequence: "Left"; onActivated: ed.sar(ed.hedef() * 1000 - ed.kayma - 5000) }
    Shortcut { sequence: "Right"; onActivated: ed.sar(ed.hedef() * 1000 - ed.kayma + 5000) }
    Shortcut { sequence: "Up"; onActivated: ed.sesle(1) }
    Shortcut { sequence: "Down"; onActivated: ed.sesle(-1) }

    Rectangle {                                                      // kısa bildirim
        z: 12; anchors.horizontalCenter: parent.horizontalCenter; y: 34; width: bild.implicitWidth + 40; height: 40; radius: 20; color: Qt.rgba(0.06, 0.05, 0.09, 0.72); border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.14)
        opacity: bildT.running ? 1 : 0; visible: opacity > 0; Behavior on opacity { NumberAnimation { duration: 200 } }
        Text { id: bild; anchors.centerIn: parent; color: "white"; font.pixelSize: 15; font.weight: Font.DemiBold; textFormat: Text.PlainText } Timer { id: bildT }
    }
    // ---------- kontroller (fare durunca kaybolur) ----------
    Rectangle {
        id: kontrol; property bool uyanik: false; z: 10; anchors.horizontalCenter: parent.horizontalCenter; width: Math.min(parent.width - 40, 960); height: 106; radius: 28; y: parent.height - (height + 30) * goster; property real goster: uyanik ? 1 : 0.8; opacity: uyanik ? 1 : 0; visible: opacity > 0
        Behavior on goster { NumberAnimation { duration: 260; easing.type: Easing.OutCubic } } Behavior on opacity { NumberAnimation { duration: 220 } }
        color: Qt.rgba(0.06, 0.05, 0.09, 0.74); border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.13)
        HoverHandler { id: kontrolH } TapHandler {}
        KapakGecis { id: kk; x: 16; y: 14; width: 52; height: 52; kaynak: ed.durum.kapak || ""; piksel: 128; yaricap: 12 }
        Column { anchors.left: kk.right; anchors.leftMargin: 12; anchors.right: orta.left; anchors.rightMargin: 10; y: 21; spacing: 3
            Yazi { width: parent.width; text: ed.durum.ad || ""; color: "white"; font.pixelSize: 15; font.weight: Font.Bold } Yazi { width: parent.width; text: ed.durum.sanatci || ""; color: "white"; opacity: 0.65; font.pixelSize: 12 } }
        Row { id: orta; anchors.horizontalCenter: parent.horizontalCenter; y: 16; spacing: 10
            Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 40; ikon: "geri"; onBas: Kopru.cagir("geri") }
            Dugme { boy: 48; dolu: true; dolgu: "white"; ikon: ed.caliyor ? "duraklat" : "oynat"; onBas: Kopru.cagir("oynat") }
            Dugme { anchors.verticalCenter: parent.verticalCenter; boy: 40; ikon: "ileri"; onBas: Kopru.cagir("ileri") } }
        Row { anchors.right: parent.right; anchors.rightMargin: 14; y: 20; spacing: 4
            Rectangle { height: 40; width: tz.width + 24; radius: 20; color: th.hovered || temaP.visible ? Qt.rgba(1, 1, 1, 0.2) : Qt.rgba(1, 1, 1, 0.09); Behavior on color { ColorAnimation { duration: 120 } }
                Row { id: tz; anchors.centerIn: parent; spacing: 8
                    Row { anchors.verticalCenter: parent.verticalCenter; spacing: -5; Repeater { model: ed.on && ed.on.tema ? [ed.on.tema.c[2], ed.on.tema.c[3], ed.on.tema.c[1]] : []; Rectangle { required property var modelData; width: 14; height: 14; radius: 7; color: modelData; border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.5) } } }
                    Text { anchors.verticalCenter: parent.verticalCenter; text: ed.on && ed.on.tema ? Tema.c(ed.on.tema.isim) : Tema.c("Tema"); color: "white"; font.pixelSize: 13; font.weight: Font.DemiBold } }
                HoverHandler { id: th; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: { if (!temaP.visible && ed.on && ed.on.sarki && ed.veriler[ed.on.sarki.uri]) ed.renkler = Temalar.liste(ed.on.sarki.uri, JSON.parse(ed.veriler[ed.on.sarki.uri].palet)); temaP.visible = !temaP.visible } } }
            Dugme { boy: 40; ikon: "zar"; ipucu: Tema.c("Başka tema (T)"); onBas: ed.temaSec("") }
            Dugme { boy: 40; ikon: ed.tamEkran ? "kucult" : "buyut"; ipucu: ed.tamEkran ? Tema.c("Pencerede göster (F)") : Tema.c("Tam ekran (F)"); onBas: ed.ekranDegis() }
            Dugme { boy: 40; ikon: "kapat"; ipucu: Tema.c("Kapat (Esc)"); onBas: ed.kapat() } }
        Text { x: 18; y: 78; width: 40; text: Tema.dk(cubuk.suruyor ? cubuk.suruk * (ed.durum.sure || 0) : konumT.ms); color: "white"; opacity: 0.7; font.pixelSize: 12 }
        Cubuk { id: cubuk; x: 62; y: 76; width: parent.width - 124; pati: ed.kedi; deger: ed.durum.sure ? konumT.ms / ed.durum.sure : 0; onBirakildi: v => { konumT.ms = v * (ed.durum.sure || 0); ed.sar(konumT.ms) } onTekerlek: y => ed.sar(konumT.ms + y * 5000) }
        Text { anchors.right: parent.right; anchors.rightMargin: 18; y: 78; width: 40; horizontalAlignment: Text.AlignRight; text: Tema.dk(ed.durum.sure); color: "white"; opacity: 0.7; font.pixelSize: 12 }
        Timer { id: konumT; property real ms: 0; interval: 250; repeat: true; running: kontrol.visible; triggeredOnStart: true; onTriggered: ms = Math.min(ed.durum.sure || 0, Math.max(0, ed.hedef() * 1000 - ed.kayma)) }
    }
    // tema listesi: her dünya bu şarkıda alacağı renklerle görünür
    Rectangle {
        id: temaP; visible: false; z: 11; anchors.right: kontrol.right; y: kontrol.y - height - 12; width: 12 + 3 * 160; height: izg.height + 24 + 34; radius: 24; color: Qt.rgba(0.06, 0.05, 0.09, 0.88); border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.14)
        onVisibleChanged: if (visible) temaGir.restart(); ParallelAnimation { id: temaGir; NumberAnimation { target: temaP; property: "opacity"; from: 0; to: 1; duration: 150 } NumberAnimation { target: temaP; property: "scale"; from: 0.95; to: 1; duration: 190; easing.type: Easing.OutCubic } } transformOrigin: Item.BottomRight
        HoverHandler {} TapHandler {}
        Text { x: 20; y: 14; text: Tema.c("Bu şarkının dünyası"); color: "white"; opacity: 0.7; font.pixelSize: 13; font.weight: Font.DemiBold }
        Text { anchors.right: parent.right; anchors.rightMargin: 20; y: 14; text: Tema.c("Söz zamanı: , ve . tuşları"); color: "white"; opacity: 0.45; font.pixelSize: 12 }
        Grid { id: izg; x: 12; y: 40; columns: 3; rowSpacing: 4; columnSpacing: 4
            Repeater { model: ed.renkler
                Rectangle { id: tk; required property var modelData; readonly property bool secili: !!ed.on && !!ed.on.tema && ed.on.tema.ad === modelData.ad; width: 153; height: 40; radius: 14; color: secili ? Qt.rgba(1, 1, 1, 0.22) : tkh.hovered ? Qt.rgba(1, 1, 1, 0.13) : "transparent"; Behavior on color { ColorAnimation { duration: 110 } }
                    Rectangle { x: 9; anchors.verticalCenter: parent.verticalCenter; width: 24; height: 24; radius: 12; border.width: 1; border.color: Qt.rgba(1, 1, 1, 0.45); rotation: 35; gradient: Gradient { GradientStop { position: 0; color: tk.modelData.c[0] } GradientStop { position: 0.55; color: tk.modelData.c[1] } GradientStop { position: 0.56; color: tk.modelData.c[2] } GradientStop { position: 1; color: tk.modelData.c[2] } } }
                    Text { x: 42; anchors.verticalCenter: parent.verticalCenter; width: parent.width - 48; elide: Text.ElideRight; text: tk.modelData.isim; color: "white"; font.pixelSize: 13; font.weight: tk.secili ? Font.Bold : Font.Medium }
                    HoverHandler { id: tkh; cursorShape: Qt.PointingHandCursor } TapHandler { onTapped: { if (!tk.secili) ed.temaSec(tk.modelData.ad); temaP.visible = false } } } } }
    }
}
