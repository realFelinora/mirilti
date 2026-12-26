// ajan.js'i sahte bir Spotify ile dener: her düğme doğru komutu mu gönderiyor, olaylar geliyor mu. İnternet ve Spotify gerekmez: node arac/ajan-birim.mjs
import { readFileSync } from "node:fs"
import { deepStrictEqual as ayni } from "node:assert"
const KOD = readFileSync(process.env.AJAN || new URL("../src/ajan.js", import.meta.url), "utf8").replace("@DIL@", process.env.DIL === "en" ? readFileSync(new URL("../dil/en.json", import.meta.url), "utf8") : "{}").replace("@YEREL@", process.env.DIL === "en" ? "en-US" : "tr-TR").trim().replace(/;$/, "")
const bekle = ms => new Promise(r => setTimeout(r, ms)), T = "spotify:track:", KIM = "a".repeat(64)
const yayinci = () => { const l = {}; return { addListener(a, f) { (l[a] ||= []).push(f) }, removeListener(a, f) { l[a] = (l[a] || []).filter(x => x !== f) }, yay(a, d) { (l[a] || []).slice().forEach(f => f({ data: d })) }, sayi: () => Object.values(l).flat().length } }

function kur(ek = {}) {
    const komut = [], olay = [], kaydet = (api, adlar, donus) => Object.fromEntries(adlar.map(a => [a, async (...x) => { komut.push([api + "." + a, ...x]); return donus && donus[a] }]))
    const suren = new Set()      // Spotify, süren isteğin aynısını reddediyor
    const po = yayinci(), pb = yayinci(), lo = yayinci(), ro = yayinci()
    const durum = { item: { type: "track", uri: T + "A", uid: "u1", name: "Şarkı A", artists: [{ name: "Ses", uri: "spotify:artist:S" }], album: { uri: "spotify:album:L", images: [{ url: "spotify:image:kapak", label: "large" }] }, metadata: {} },
        isPaused: false, timestamp: Date.now(), positionAsOfTimestamp: 30000, duration: 200000, shuffle: false, repeat: 0, context: { uri: "spotify:playlist:P" }, ...ek.durum }
    const api = {
        PlayerAPI: { getState: () => ek.durumsuz ? null : durum, getEvents: () => po, getQueue: async () => ({ queued: [], nextUp: [] }), ...kaydet("P", ["play", "pause", "resume", "skipToNext", "skipToPrevious", "seekTo", "setShuffle", "setRepeat", "skipTo", "addToQueue", "removeFromQueue"]) },
        PlaybackAPI: { _volume: 0.6, getEvents: () => pb, async setVolume(v) { komut.push(["B.setVolume", v]); this._volume = v } },
        LibraryAPI: { getEvents: () => lo, contains: async () => [true], ...kaydet("L", ["add", "remove"]) }, PlaylistAPI: kaydet("Y", ["add", "remove"]), RootlistAPI: { getEvents: () => ro }, UserAPI: { getUser: async () => ({ username: "yedekad" }) },
        RequestBuilder: { build() { const i = {}; return { withHost(h) { i.h = h; return this }, withPath(p) { i.p = p; return this }, withQueryParameters(q) { i.q = q; return this }, async send() { if (suren.has(i.p)) throw Object.assign(new Error("Already sent this request"), { name: "DUPLICATE_REQUEST_ERROR" }); suren.add(i.p); komut.push(["istek", i.h + i.p, i.q]); await bekle(5); suren.delete(i.p); const c = (ek.http || (() => ({})))(i.p); if (c instanceof Error) throw c; return { status: 200, body: c } } } } }, ...ek.api }
    const harita = new Map(Object.keys(api).map(a => [Symbol(a), a]))
    const platform = { username: "kisi", getRegistry: () => ({ _map: harita, resolve: s => { if (!harita.has(s)) throw new Error("kayıt yok"); return api[harita.get(s)] } }), getHistory: () => kaydet("H", ["push", "replace"]), getGraphQLLoader: () => ek.gq || (async () => ({ data: {} })), ...ek.platform }
    const agac = { memoizedProps: null, child: { memoizedProps: { x: 1, bos: null }, sibling: { memoizedProps: { platform } } } }
    const kokler = ek.kokler || [{ id: "main", "__reactContainer$abc": { stateNode: { current: agac } } }], stil = []
    const document = { getElementById: i => kokler.find(k => k.id === i) || stil.find(s => s.id === i) || null, querySelectorAll: () => kokler, createElement: () => ({ remove() { stil.splice(stil.indexOf(this), 1) } }), head: { append: e => stil.push(e) }, title: "Spotify", ...ek.document }
    const window = { __mirOlay: x => olay.push(JSON.parse(x)), ...ek.window }
    const depo = {}, localStorage = { getItem: k => depo[k] ?? null, setItem: (k, v) => { depo[k] = v } }, location = { href: "https://xpui.app.spotify.com/index.html", hostname: "xpui.app.spotify.com", ...ek.location }
    const calistir = () => new Function("window", "Spicetify", "document", "localStorage", "location", "fetch", "return (\n" + KOD + "\n)")(window, window.Spicetify, document, localStorage, location, ek.fetch || (async () => { throw new Error("ağ yok") }))
    return { komut, olay, durum, api, po, pb, lo, ro, stil, depo, window, platform, calistir, baglanti: calistir(), I: window.__mir }
}

const sonuc = []
async function dene(ad, f) { let d; try { await f(); sonuc.push([ad]) } catch (e) { sonuc.push([ad, String(e && e.message || e).split("\n").slice(0, 9).join("\n      ")]) } }
const komutlar = async (is, bekle_, ek) => { const m = kur(ek); try { ayni(m.baglanti, "hazir"); m.komut.length = 0; await is(m.I, m); ayni(m.komut, bekle_) } finally { m.I && m.I.kapat() } }

await dene("Spicetify olmadan bağlanır", () => { const m = kur(); m.I && m.I.kapat(); ayni(m.baglanti, "hazir") })
await dene("arayüz yüklenirken bekler", () => { ayni(kur({ kokler: [] }).baglanti, "bekle"); ayni(kur({ kokler: [{ id: "main", "__reactContainer$abc": { stateNode: { current: { memoizedProps: {} } } } }] }).baglanti, "bekle") })
await dene("kayıtlar daha hazır değilse bekler", () => ayni(kur({ api: { PlayerAPI: undefined }, platform: { getRegistry: () => ({ _map: new Map(), resolve() { throw new Error("yok") } }) } }).baglanti, "bekle"))
await dene("platform başka bir köktense de bulur", () => { const p = kur(), k = kur({ kokler: [{ id: "main", "__reactContainer$1": { stateNode: { current: { memoizedProps: {} } } } }, { id: "baska", "__reactContainer$2": { stateNode: { current: { memoizedProps: { sahne: p.platform } } } } }] }); ayni(k.baglanti, "hazir"); p.I.kapat(); k.I.kapat() })
await dene("ağaçta bulunamazsa Spicetify'ın verdiğiyle bağlanır", () => { const p = kur(), k = kur({ kokler: [], window: { Spicetify: { _platform: p.platform } } }); ayni(k.baglanti, "hazir"); p.I.kapat(); k.I.kapat() })
await dene("giriş sayfasını tanır", () => ayni(kur({ kokler: [], location: { href: "https://login.app.spotify.com/index.html", hostname: "login.app.spotify.com" } }).baglanti, "giris"))
await dene("aynı sürüm ikinci kez kurulmaz", async () => { const m = kur(), i = m.I, n = m.po.sayi(); ayni(m.calistir(), "hazir"); ayni(m.window.__mir === i, true); ayni(m.po.sayi(), n); i.kapat() })
await dene("kapatınca dinleyiciler bırakılır", () => { const m = kur(); ayni(m.po.sayi() > 0, true); m.I.kapat(); ayni([m.po, m.pb, m.lo, m.ro].map(x => x.sayi()), [0, 0, 0, 0]) })

await dene("oynat: çalıyorsa duraklatır", () => komutlar(I => I.oynat(), [["P.pause"]]))
await dene("oynat: duruyorsa sürdürür", () => komutlar(I => I.oynat(), [["P.resume"]], { durum: { isPaused: true } }))
await dene("hiç şarkı çalmamış hesapta düğmeler hata vermez", () => komutlar(I => { I.oynat(); I.karistir(); I.tekrarla() }, [["P.resume"], ["P.setShuffle", true], ["P.setRepeat", 1]], { durumsuz: true }))
await dene("ileri", () => komutlar(I => I.ileri(), [["P.skipToNext"]])); await dene("geri", () => komutlar(I => I.geri(), [["P.skipToPrevious"]]))
await dene("sar tam sayıya yuvarlar", () => komutlar(I => { I.sar(61234.6); I.sar(0) }, [["P.seekTo", 61235], ["P.seekTo", 0]]))
await dene("ses 0-1 arasında kalır", () => komutlar(I => { I.ses(0.3); I.ses(1.7); I.ses(-1) }, [["B.setVolume", 0.3], ["B.setVolume", 1], ["B.setVolume", 0]]))
await dene("sessiz, sonra eski ses", () => komutlar(I => { I.sessiz(); I.sessiz() }, [["B.setVolume", 0], ["B.setVolume", 0.6]]))
await dene("karıştır aç", () => komutlar(I => I.karistir(), [["P.setShuffle", true]])); await dene("karıştır kapat", () => komutlar(I => I.karistir(), [["P.setShuffle", false]], { durum: { shuffle: true } }))
await dene("tekrar 0→1", () => komutlar(I => I.tekrarla(), [["P.setRepeat", 1]])); await dene("tekrar 2→0", () => komutlar(I => I.tekrarla(), [["P.setRepeat", 0]], { durum: { repeat: 2 } }))
await dene("listeden şarkı çal", () => komutlar(I => I.cal("spotify:playlist:P", T + "B", "u9"), [["P.play", { uri: "spotify:playlist:P" }, {}, { skipTo: { uri: T + "B", uid: "u9" } }]]))
await dene("albümden şarkı çal (kimliksiz)", () => komutlar(I => I.cal("spotify:album:L", T + "B", ""), [["P.play", { uri: "spotify:album:L" }, {}, { skipTo: { uri: T + "B" } }]]))
await dene("listeyi baştan çal", () => komutlar(I => I.cal("spotify:playlist:P", "", ""), [["P.play", { uri: "spotify:playlist:P" }, {}, {}]]))
await dene("aramadan ve sanatçıdan tek şarkı", () => komutlar(async I => { await I.cal("", T + "B", ""); await I.cal("spotify:artist:S", T + "C", "") }, [["P.play", { uri: T + "B" }, {}, {}], ["P.play", { uri: T + "C" }, {}, {}]]))
await dene("beğenilenlerden çal", () => komutlar(I => I.cal("spotify:collection", T + "B", ""), [["P.play", { uri: "spotify:user:kisi:collection" }, {}, { skipTo: { uri: T + "B" } }]]))
await dene("kullanıcı adı platformda yoksa sorulur", () => komutlar(I => I.cal("spotify:collection", "", ""), [["P.play", { uri: "spotify:user:yedekad:collection" }, {}, {}]], { platform: { username: undefined } }))
await dene("sıra komutları", () => komutlar(async I => { await I.siradanCal(T + "B", "u2"); await I.sirayaEkle(T + "B"); await I.siradanCikar(T + "B", "u2") }, [["P.skipTo", { uri: T + "B", uid: "u2" }], ["P.addToQueue", [{ uri: T + "B" }]], ["P.removeFromQueue", [{ uri: T + "B", uid: "u2" }]]]))
await dene("beğen / vazgeç", () => komutlar(async I => { await I.begen(T + "B", true); await I.begen(T + "B", false) }, [["L.add", { uris: [T + "B"] }], ["L.remove", { uris: [T + "B"] }]]))
await dene("listeye ekle / çıkar", () => komutlar(async I => { await I.listeyeEkle("spotify:playlist:P", T + "B"); await I.listedenCikar("spotify:playlist:P", T + "B", "u2") }, [["Y.add", "spotify:playlist:P", [T + "B"], { after: "end" }], ["Y.remove", "spotify:playlist:P", [{ uri: T + "B", uid: "u2" }]]]))
await dene("hafif kip aç / kapat", () => komutlar((I, m) => { ayni(I.hafif(true), true); ayni(m.stil.length, 1); ayni(I.hafif(false), false); ayni(m.stil.length, 0) }, [["H.replace", "/preferences"], ["H.push", "/"]]))

await dene("durum: şarkı, konum, ses, beğeni", async () => { const m = kur(); await bekle(60); m.I.kapat(); const d = m.olay.filter(x => x.ad === "durum").pop().veri; ayni([d.uri, d.ad, d.sanatci, d.kapak, d.sure, d.caliyor, d.ses, d.sessiz, d.karisik, d.tekrar, d.begenildi, d.baglam], [T + "A", "Şarkı A", "Ses", "https://i.scdn.co/image/kapak", 200000, true, 0.6, false, false, 0, true, "spotify:playlist:P"]); ayni(Math.abs(d.konum - 30000) < 300, true) })
await dene("duraklatılmışken konum ilerlemez", async () => { const m = kur({ durum: { isPaused: true, timestamp: Date.now() - 50000 } }); await bekle(60); m.I.kapat(); const d = m.olay.filter(x => x.ad === "durum").pop().veri; ayni([d.konum, d.caliyor], [30000, false]) })
await dene("şarkı değişince durum ve sıra yenilenir", async () => { const m = kur(); await bekle(60); m.olay.length = 0; m.durum.item = { ...m.durum.item, uri: T + "Z", uid: "u7", name: "Yeni" }; m.po.yay("update", m.durum); await bekle(80); m.I.kapat(); ayni(m.olay.filter(x => x.ad === "sira").length, 1); ayni(m.olay.filter(x => x.ad === "durum").pop().veri.ad, "Yeni") })
await dene("aynı şarkıda sıra boşuna yenilenmez", async () => { const m = kur(); await bekle(60); m.olay.length = 0; m.durum.isPaused = true; m.po.yay("update", m.durum); await bekle(80); m.I.kapat(); ayni(m.olay.map(x => x.ad), ["durum"]) })
await dene("ses değişimi, sıra ve kitaplık olayları", async () => { const m = kur(); await bekle(60); m.olay.length = 0; m.api.PlaybackAPI._volume = 0.2; m.pb.yay("volume", { volume: 0.2 }); m.po.yay("queue_update"); m.lo.yay("update"); m.ro.yay("update"); await bekle(80); m.I.kapat(); ayni(m.olay.filter(x => x.ad === "durum").pop().veri.ses, 0.2); ayni(m.olay.filter(x => x.ad === "sira").length, 1); ayni(m.olay.filter(x => x.ad === "kitaplik").length, 2) })
await dene("hiç şarkı çalmamış hesapta boş durum", async () => { const m = kur({ durum: { item: null } }); ayni(m.baglanti, "hazir"); await bekle(40); m.I.kapat(); ayni(m.olay.filter(x => x.ad === "durum").pop().veri, {}) })

await dene("reklam çalarken adı Reklam görünür", async () => { const m = kur({ durum: { item: { type: "ad", uri: "spotify:ad:x", uid: "", name: "", metadata: { advertiser: "Firma" }, images: [] } } }); await bekle(60); m.I.kapat(); const d = m.olay.filter(x => x.ad === "durum").pop().veri; ayni([d.ad, d.sanatci, d.kapak, d.reklam], ["Reklam", "Firma", "", true]) })
await dene("şarkıda reklam işareti yok", async () => { const m = kur(); await bekle(60); m.I.kapat(); ayni(m.olay.filter(x => x.ad === "durum").pop().veri.reklam, false) })

const HTTP = d => Object.assign(new Error("HTTP " + d), { status: d }), SOZ = { lyrics: { syncType: "LINE_SYNCED", lines: [{ startTimeMs: "1200", words: "merhaba" }, { startTimeMs: "3400", words: "" }] } }
await dene("sözler doğru adresten istenir", () => komutlar(async I => ayni(await I.soz(T + "A"), { zamanli: true, satirlar: [{ t: 1200, y: "merhaba" }, { t: 3400, y: "♪" }] }), [["istek", "https://spclient.wg.spotify.com/color-lyrics/v2/track/A", { format: "json", vocalRemoval: "false" }]], { http: () => SOZ }))
await dene("sözü olmayan şarkı: tek istek, hata yok", () => komutlar(async I => ayni(await I.soz(T + "A"), { zamanli: false, satirlar: [] }), [["istek", "https://spclient.wg.spotify.com/color-lyrics/v2/track/A", { format: "json", vocalRemoval: "false" }]], { http: () => HTTP(404) }))
await dene("geçici hatada yeniden dener", async () => { let n = 0; const m = kur({ http: () => ++n < 3 ? HTTP(503) : SOZ }); try { ayni((await m.I.soz(T + "A")).satirlar.length, 2); ayni(n, 3) } finally { m.I.kapat() } })
await dene("aynı anda iki kez istenen söz tek istekle gelir", async () => { const m = kur({ http: () => SOZ }); try { m.komut.length = 0; const t = Date.now(), r = await Promise.all([m.I.soz(T + "A"), m.I.soz(T + "A")]); ayni(r.map(x => x.satirlar.length), [2, 2]); ayni(m.komut.length, 1); ayni(Date.now() - t < 200, true); await m.I.soz(T + "A"); ayni(m.komut.length, 2) } finally { m.I.kapat() } })
await dene("panel ve tam ekran aynı anda: vuruşlar ve hava eksilmez", async () => { const m = kur({ http: y => y.includes("lyrics") ? SOZ : y.includes("analysis") ? { beats: [{ start: 1, duration: 1, confidence: 1 }], bars: [], sections: [], segments: [] } : { energy: 0.5 } }); try { const r = (await Promise.all([m.I.edit(T + "A", "a", "b"), m.I.edit(T + "A", "a", "b"), m.I.soz(T + "A")])).slice(0, 2).map(JSON.parse); ayni(r.map(x => [!!x.soz, !!x.an, !!x.oz, x.sozHata]), [[true, true, true, false], [true, true, true, false]]) } finally { m.I.kapat() } })
await dene("yerel dosyada söz istenmez", () => komutlar(async I => ayni(await I.soz("spotify:local:x"), { zamanli: false, satirlar: [] }), []))

const LISTE = { data: { albumUnion: { name: "Albüm", uri: "spotify:album:L", tracksV2: { totalCount: 1, items: [{ uid: "u1", track: { uri: T + "A", name: "A", artists: { items: [] }, duration: { totalMilliseconds: 1000 } } }] } } } }
await dene("bilinen sorgu kimliğiyle ister", async () => { const g = []; const m = kur({ gq: async (t, v) => { g.push(t); return LISTE } }); try { ayni((await m.I.ac("spotify:album:L")).sarkilar.length, 1); ayni(g.length, 1); ayni([g[0].name, g[0].operation, /^[0-9a-f]{64}$/.test(g[0].sha256Hash)], ["getAlbum", "query", true]) } finally { m.I.kapat() } })
const YOK = () => { throw Object.assign(new Error('Fallback query for "x" is not available!'), { name: "GraphQLFallbackUnavailableError" }) }      // Spotify tanımadığı kimlikte böyle fırlatıyor
await dene("kimlik eskidiyse Spotify'ın kendi kodundan bulur ve hatırlar", async () => { const g = [], m = kur({ gq: async t => { g.push(t.sha256Hash); return t.sha256Hash === KIM ? LISTE : YOK() }, window: { __webpack_modules__: { 1: function () { return "boş" }, 2: new Function(`return ["getAlbum","query","${KIM}",null]`) } } }); try { ayni((await m.I.ac("spotify:album:L")).ad, "Albüm"); ayni((await m.I.ac("spotify:album:L")).ad, "Albüm"); ayni([g.length, g[1], g[2]], [3, KIM, KIM]) } finally { m.I.kapat() } })
await dene("yüklenmemiş parçadaki sorguyu dosyadan bulur", async () => { const g = [], m = kur({ gq: async t => { g.push(t.sha256Hash); return t.sha256Hash === KIM ? { data: { searchV2: { topResultsV2: { itemsV2: [] } } } } : YOK() }, window: { __webpack_modules__: {} }, fetch: async u => ({ text: async () => u === "/xpui-root-dialogs.js" ? `x("searchModalResults","query","${KIM}")` : "" }) }); try { ayni((await m.I.ara("q")).tur, "arama"); ayni(g[1], KIM) } finally { m.I.kapat() } })
await dene("sorgu hiç bulunamazsa anlaşılır hata", async () => { const m = kur({ gq: async () => YOK(), window: { __webpack_modules__: {} } }); let h = ""; try { await m.I.ac("spotify:album:L") } catch (e) { h = e.message } finally { m.I.kapat() } ayni(/getAlbum/.test(h), true) })
await dene("kapatılan yardımcı sağlam sayılmaz", async () => { const m = kur(); m.I.kapat(); ayni(m.I.surum, "") })

for (const [ad, h] of sonuc) console.log(h ? "  ✗ " + ad + "\n      " + h : "  ✓ " + ad)
const k = sonuc.filter(x => x[1]).length; console.log("SONUC", k ? `KOTU: ${k}/${sonuc.length}` : `TAMAM (${sonuc.length})`); process.exit(k ? 1 : 0)
