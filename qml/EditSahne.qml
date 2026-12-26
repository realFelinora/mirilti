import QtQuick
import Mirilti.Cizim
import "EditSoz.mjs" as Soz
import "EditTema.mjs" as Temalar
// Tek şarkının edit sahnesi. Her şey şarkının o anına göre hesaplanır; sarınca, durunca da doğru kare gelir.
Item {
    id: k
    property var sarki: null; property var plan: null; property var tema: null
    readonly property Item kapakResim: resim.status === Image.Ready ? resim : bos
    property real acilma: 1; property bool canli: true                     // acilma < 1: şekil içinden açılıyor
    property real sekilNo: 0; property bool cikan: false                  // cikan: üstünde yenisi açılıyor, arka planı daha az noktayla çizilir
    readonly property bool hazir: !!plan && etkin >= 0 && (resim.status !== Image.Loading) && y0.uygun && y1.uygun && y2.uygun
    readonly property var satirlar: [y0, y1, y2]
    property int etkin: -1; property int vi: -1; property int zeminKare: -2; property real saat: 0; property real zz: 0
    readonly property real en: Math.max(16, Math.round(width)); readonly property real boy: Math.max(16, Math.round(height)); readonly property real sik: Screen.devicePixelRatio
    readonly property var renk: tema ? tema.c : ["#101014", "#1a1a22", "#ff7db8", "#8ecbff", "#ffffff"]
    readonly property var d: tema ? tema.d : null

    // s: {uri, ad, sanatci, kapak, sure}; p: EditSoz.plan sonucu; t: EditTema.yap sonucu (iş parçacığından gelirse d yoktur)
    function kur(s, p, t) {
        t.d = Temalar.dunya(t.ad); sarki = s; tema = t; plan = p; etkin = -1; vi = -1; for (const y of satirlar) y.no = -1
        if (t.tane) { taneArka.veri = Temalar.taneVeri(t, en, boy, false); taneArka.stil = Temalar.taneStil(t, false); if (t.d.tane2) { taneOn.veri = Temalar.taneVeri(t, en, boy, true); taneOn.stil = Temalar.taneStil(t, true) } }
    }
    function bosalt() { plan = null; sarki = null; etkin = -1; for (const y of satirlar) { y.no = -1; y.visible = false; y.veri = {}; y.alt.veri = {}; y.alt.visible = false; y.altDolu = false } taneArka.veri = {}; taneOn.veri = {} }
    function yenile() { for (const y of satirlar) y.no = -1; etkin = -1; if (plan) kare(zz, 0) }
    onEnChanged: boyT.restart()
    onBoyChanged: boyT.restart()
    Timer { id: boyT; interval: 180; onTriggered: { if (k.tema && k.tema.tane) { taneArka.veri = Temalar.taneVeri(k.tema, k.en, k.boy, false); if (k.d.tane2) taneOn.veri = Temalar.taneVeri(k.tema, k.en, k.boy, true) } k.yenile() } }

    function yukle(y, j, e) {
        const x = Temalar.ekranVeri(tema, plan, e, en, boy); x.veri.sik = sik; y.no = j; y.stil = x.stil; y.veri = x.veri
        const m = e.tip === "tanitim" || e.tip === "baslik" ? sarki.sanatci : e.tip === "sanatci" ? plan.baslik.ana : ""; y.altDolu = !!m; if (m) { const a = Temalar.altVeri(tema, plan, e, m, en, boy, x.veri); a.veri.sik = sik; y.alt.stil = a.stil; y.alt.veri = a.veri }
    }
    function yayOl(p) { return p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -9 * p) * Math.sin((p * 8 - 0.75) * 2.0944) + 1 }
    function gurultu(x) { const y = Math.sin(x * 127.1 + 11.7) * 43758.5453; return y - Math.floor(y) }

    // t: şarkının neresi (sn), dt: geçen gerçek süre (sn)
    function kare(t, dt) {
        if (!plan) return
        zz = t; saat += dt; const R = plan.ritim, E = plan.ekranlar, D = d, V = R.vur
        if (vi < 0 || vi >= V.length || V[vi] > t || (V[vi + 1] || 1e9) <= t) vi = Soz.yerBul(V, t)
        const vb = vi >= 0 ? V[vi] : -9, ara = vi >= 0 && V[vi + 1] ? V[vi + 1] - vb : R.ara, bt = t - vb, faz = Math.min(1, bt / ara), guc = vi >= 0 ? R.guc[vi] : 0
        const v = Math.exp(-bt * 6.2) * guc, oi = Soz.yerBul(R.olcu, t), ot = oi >= 0 ? t - R.olcu[oi] : 9, o = Math.exp(-ot * 3.2), ei = t * 10, e0 = R.enerji[Math.min(R.enerji.length - 1, Math.floor(ei))] || 0, e = e0 + ((R.enerji[Math.min(R.enerji.length - 1, Math.floor(ei) + 1)] || 0) - e0) * (ei - Math.floor(ei))
        const akan = (vi + faz + 0.75 * Math.sin(faz * 6.28318) / 6.28318) * R.ara * (0.8 + 0.5 * tema.o.e)
        const zk = D.kare ? Math.floor(saat * D.kare) : -1; if (!D.kare || zk !== zeminKare) { zeminKare = zk; zemin.t = akan; zemin.v = v; zemin.o = o; zemin.e = e; zemin.n = Math.max(0, vi) }   // çizgi film gibi olanlar saniyede 12 kare
        // ekranlar: önceki, şimdiki, sonraki hep hazır
        let i = etkin; if (i < 0 || i >= E.length || E[i].bas > t || (i + 1 < E.length && E[i + 1].bas <= t)) { i = Math.max(0, Soz.yerBul(plan.bas, t)); if (i !== etkin) { etkin = i } }
        for (let j = i - 1; j <= i + 1; j++) if (j >= 0 && j < E.length) { const y = satirlar[j % 3]; if (y.no !== j) yukle(y, j, E[j]) }
        for (const y of satirlar) { const x = y.no >= 0 ? E[y.no] : null, u = x ? t - x.bas : -1, g = !!x && u >= 0 && t < x.cikis + 0.75; y.visible = g; if (g) { y.kare(u, saat, v, e); if (y.alt) y.alt.kare(u - 0.15, saat, v, e) } if (y.alt) y.alt.visible = g && y.altDolu }
        if (tema.tane) { taneArka.kare(t, saat + akan * 0.8, v, e); if (D.tane2) taneOn.kare(t, saat + akan * 1.1, v, e) }
        // kapak kartı
        const x = E[i], u = t - x.bas, kal = x.cikis - t, kt = x.tip === "tanitim" || x.tip === "kart" || x.tip === "ucluk" || x.tip === "sanatci"
        const ol = Math.max(0, oi), sal = gurultu(ol * 1.7 + tema.s * 9) - 0.5, ks = D.vurusK || 1
        for (let q = 0; q < 3; q++) {
            const c = kartlar.itemAt(q); if (!c) continue; const var_ = kt && u >= 0 && (q === 0 || x.tip === "ucluk"), gir = yayOl((u - (x.tip === "ucluk" ? q * R.ara * 0.5 : 0)) / 0.6), cik = kal < 0.24 ? Math.max(0, kal / 0.24) : 1; c.visible = var_ && gir > 0 && cik > 0; if (!c.visible) continue
            const b = x.tip === "tanitim" ? 0.80 : x.tip === "sanatci" ? 0.60 : x.tip === "ucluk" ? 0.60 : 1.02, zip = 1 + (0.035 + 0.03 * e) * v * ks
            c.width = height * b; c.scale = gir * cik * cik * zip * (x.tip === "kart" ? 1 + 0.10 * (ol % 2 ? 1 : -0.3) * Math.min(1, ot * 9) : 1); c.x = width * (x.tip === "tanitim" ? 0.275 : x.tip === "ucluk" ? [0.5, 0.215, 0.785][q] : 0.5) - c.width / 2; c.y = height * (x.tip === "sanatci" ? 0.36 : x.tip === "ucluk" ? [0.47, 0.54, 0.54][q] : 0.5) - c.height / 2 + Math.sin(saat * 1.3 + q * 2) * height * 0.006
            c.rotation = (sal * 9 + (q === 1 ? -7 : q === 2 ? 7 : 0)) * (tema.ad === "piksel" ? 0 : 1) + (1 - gir) * 14; c.t = saat; c.v = v; c.e = e; c.iler = t / plan.sure; c.z = q === 0 ? 1 : 0
        }
        // kamera ve son işlem
        const h = Math.min(1, Math.max(0, u / Math.max(0.6, x.cikis - x.bas))), r1 = gurultu(x.tohum * 0.013), r2 = gurultu(x.tohum * 0.037), ic = r1 < 0.5 ? h : 1 - h, sars = (D.sars || 0) * v * (0.25 + 0.75 * e)
        son.yakin = 0.012 + 0.045 * (1 - Math.pow(1 - ic, 2)) + (0.010 + 0.026 * e) * v * ks; son.aci = (r2 - 0.5) * 0.020 * (h - 0.3) * (tema.ad === "piksel" ? 0 : 1)
        son.kayX = (gurultu(Math.floor(saat * 30)) - 0.5) * 0.016 * sars + (r2 - 0.5) * 0.010 * h; son.kayY = (gurultu(Math.floor(saat * 30) + 9) - 0.5) * 0.016 * sars
        let pat = 0; for (const b of R.bol) if (b.patla && t >= b.t && t < b.t + 1.2) pat = Math.max(pat, b.patla * Math.exp(-(t - b.t) * 5)); son.flas = pat * 0.42; son.ayri = (D.ayri || 0) + (0.004 * e * v * ks + pat * 0.012) * (D.ayri || D.sars ? 1 : 0.35); son.zaman = saat
    }

    Image { id: resim; visible: false; source: k.sarki && k.sarki.kapak || ""; asynchronous: true; sourceSize.width: 600; mipmap: true; smooth: true }     // 600: başka yerdeki 640 lık kopyayla dokusu ortak olmasın, orada mipmap yok
    // kapağı olmayan (yerel) şarkılar için
    Rectangle { id: bos; width: 256; height: 256; visible: false; layer.enabled: true; gradient: Gradient { GradientStop { position: 0; color: k.renk[2] } GradientStop { position: 1; color: k.renk[3] } }
        Text { anchors.centerIn: parent; text: "♪"; color: k.renk[4]; font.pixelSize: 170 } }

    // görünmez üst öğede çocukların visible değişimi işlenmiyor; bu yüzden katman değil hideSource
    ShaderEffectSource { id: doku; sourceItem: icerik; hideSource: true; visible: false; smooth: true }
    Item {
        id: icerik; anchors.fill: parent
        ShaderEffect {
            id: zemin; anchors.fill: parent; blending: false
            // ağır arka planlar daha az noktayla ya da daha seyrek çizilir, yazılar hep tam çözünürlük
            readonly property real oran: (k.d && k.d.oran || 1) * (k.cikan ? 0.5 : 1)
            layer.enabled: !!k.d && (oran < 1 || k.d.kare > 0); layer.smooth: true; layer.textureSize: Qt.size(Math.round(k.en * k.sik * oran), Math.round(k.boy * k.sik * oran))
            property real t: 0; property real v: 0; property real o: 0; property real e: 0.5; property real s: k.tema ? k.tema.s : 0; property real n: 0; property real tur: k.tema ? k.tema.tur : 0
            property size boyut: Qt.size(k.en, k.boy); property size kb: Qt.size(Math.max(1, resim.implicitWidth), Math.max(1, resim.implicitHeight))
            property color c0: k.renk[0]; property color c1: k.renk[1]; property color c2: k.renk[2]; property color c3: k.renk[3]; property color c4: k.renk[4]
            property var kapak: k.kapakResim; property var source: bos      // source: tema gelmeden önceki boş gölgelendirici ister
            fragmentShader: k.tema ? "edit/" + k.tema.ad + ".frag.qsb" : ""; visible: !!k.tema
        }
        YaziSahne { id: taneArka; anchors.fill: parent; visible: !!(k.tema && k.tema.tane) }
        Repeater { id: kartlar; model: 3; EditKart { visible: false; resim: k.kapakResim; renkler: k.renk; s: k.tema ? (k.tema.s + 0.37 * index) % 1 : 0; tur: k.d ? ["cikartma", "polaroid", "ay", "pencere", "panel", "ekran", "tabela", "film", "baloncuk", "fotokopi", "madalyon", "plak"].indexOf(k.d.kart) : 0; required property int index } }
        component Satir: YaziSahne {
            property int no: -1; property Item alt; property bool altDolu: false; readonly property bool uygun: no < 0 || hazir && (!altDolu || !alt || alt.hazir)
            anchors.fill: parent; visible: false; z: 2
        }
        // alt yazı (sanatçı adı), asıl yazının kutusunun altına oturur
        component AltYazi: YaziSahne { property Item ust; width: parent.width; height: parent.height; visible: false; y: ust && ust.kutu.height > 0 ? Math.min(ust.kutu.y + ust.kutu.height + height * 0.025, height * 0.86) : height * 0.7 }
        AltYazi { id: a0; ust: y0 } AltYazi { id: a1; ust: y1 } AltYazi { id: a2; ust: y2 }
        Satir { id: y0; alt: a0 } Satir { id: y1; alt: a1 } Satir { id: y2; alt: a2 }
        YaziSahne { id: taneOn; anchors.fill: parent; z: 3; visible: !!(k.d && k.d.tane2) }
        // sinema şeritleri
        Rectangle { visible: !!(k.d && k.d.bant); width: parent.width; height: parent.height * 0.105; color: "black"; z: 4 }
        Rectangle { visible: !!(k.d && k.d.bant); width: parent.width; height: parent.height * 0.105; y: parent.height - height; color: "black"; z: 4 }
    }
    ShaderEffect {
        id: son; anchors.fill: parent; blending: k.acilma < 1
        property var source: doku; property real yakin: 0; property real aci: 0; property real ayri: 0; property real flas: 0; property real zaman: 0; property real kayX: 0; property real kayY: 0; property vector2d kay: Qt.vector2d(kayX, kayY)
        property real gren: k.d ? k.d.gren : 0; property real vinyet: k.d ? k.d.vinyet : 0; property real tarama: k.d ? k.d.tarama || 0 : 0; property real acilma: k.acilma; property real sekil: k.sekilNo; property size boyut: Qt.size(k.en * k.sik, k.boy * k.sik); property color cerceve: k.tema ? k.tema.cizgi : "white"
        fragmentShader: "edit/son.frag.qsb"; visible: !!k.tema
    }
}
