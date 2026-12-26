// Şarkının planı ve teması ayrı iş parçacığında hesaplanır, ekrandaki sahne takılmaz.
import * as Soz from "./EditSoz.mjs"
import * as Temalar from "./EditTema.mjs"
WorkerScript.onMessage = m => {
    const y = { no: m.no, uri: m.sarki.uri }
    try { const v = JSON.parse(m.veri || "{}"), p = Soz.plan(v, m.sarki, m.secenek.kedi), t = Temalar.yap(v, m.sarki, p, JSON.parse(m.palet || "[]"), m.secenek); delete t.d; delete t.puan; y.plan = JSON.stringify(p); y.tema = JSON.stringify(t); y.sozHata = !!v.sozHata } catch (e) { y.hata = String(e) }
    WorkerScript.sendMessage(y)
}
