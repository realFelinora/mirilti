// Edit ekranının zaman planı: satırları kelime kelime ritme oturtur, ekranlara böler, boşluklara başlık ve kapak sahneleri koyar.
// Bütün zamanlar saniye. Girdi ajan.js'teki edit() sonucudur: soz.l = [[ms, metin, bitiş]], an = {bars, beats, segs, secs, track}, bol/adBol = Japonca gibi boşluksuz dillerin kelimeleri.

export function kar(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0 }
export function rnd(t) { let s = (t >>> 0) || 1; const f = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s >>> 8) / 16777216 }; f(); f(); return f }
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x))
function yuzde(l, p) { if (!l.length) return 0; const s = l.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))] }
// sıralı dizide t'den büyük olmayan son öğenin yeri (-1: yok)
export function yerBul(l, t) { let a = 0, b = l.length; while (a < b) { const o = (a + b) >> 1; if (l[o] <= t) a = o + 1; else b = o } return a - 1 }

const UZAKDOGU = /[\u3005-\u3007\u3040-\u30ff\u3400-\u9fff\uf900-\ufaff]/, HANJI = /[\u3400-\u9fff\u3005]/, HANGUL = /[\uac00-\ud7af]/, KUCUKKANA = /[\u3041\u3043\u3045\u3047\u3049\u3083\u3085\u3087\u30a1\u30a3\u30a5\u30a7\u30a9\u30e3\u30e5\u30e7]/
const UNLU = /[aeiouy\u0131\u00e0-\u00e6\u00e8-\u00ef\u00f2-\u00f6\u00f8-\u00fd\u00ff\u0101\u0113\u012b\u014d\u016b\u0153\u0430\u0435\u0451\u0438\u043e\u0443\u044b\u044d\u044e\u044f\u0456\u0457\u0454]+/g
export function hece(w, dil) {                                   // yaklaşık hece sayısı: süreyi kelimelere paylaştırmak için
    if (UZAKDOGU.test(w)) { let n = 0; for (const c of w) n += HANJI.test(c) ? (dil === "ja" ? 1.8 : 1) : KUCUKKANA.test(c) ? 0 : UZAKDOGU.test(c) ? 1 : 0.4; return Math.max(0.8, n * (dil === "ja" ? 0.6 : 1)) }
    if (HANGUL.test(w)) { let n = 0; for (const c of w) if (HANGUL.test(c)) n++; return Math.max(1, n) }
    const k = w.toLowerCase(), m = k.match(UNLU); let n = m ? m.length : 1
    if (dil === "en" && n > 1 && /[^aeiouyl]e[sd]?[^a-z]*$/.test(k)) n--
    return Math.max(1, n)
}
// ekranda kapladığı yer: Japonca harf iki kat geniş
function genislik(w) { let n = 0; for (const c of w) n += UZAKDOGU.test(c) || HANGUL.test(c) ? 1.9 : 1; return n }

const GEREKSIZ = {}
for (const w of ("i a an the and or but of to in on at by for with from is am are was were be been it its it's i'm i'll i've i'd im you you're you'll your my me we he she they his her him them our us this that these those so if as do did does don't not no just can could would will what when where who how there then than too oh ooh yeah ah uh huh na la hey got get gonna wanna 'cause cause cuz like let let's all up out up down about into " +
    "ve bir bu şu o ben sen biz siz onlar de da ki mi mı mu mü ne ya için gibi ile ama çok daha en her hiç beni seni bana sana beni onu benim senin var yok diye " +
    "el la los las un una de y que en no me te se mi tu es lo le por con para si yo o e os um uma do da em não eu você meu minha " +
    "le les des du et je il elle nous vous ne pas est sur dans qui der die das und ich du er sie es ist nicht ein eine zu mit auf " +
    "и в я ты не на что он она мы вы с как а то все это мне меня у за по но").split(" ")) GEREKSIZ[w] = true
const EKLER = /^[\u3041-\u309f]{1,3}$/                    // tek başına ek/edat sayılacak kısa hiragana

// kelimeye göre süs: [desen, şekiller]
const KONULAR = [
    [/^(love[sdr]?|lovers?|loving|lovin'?|aşk.*|sevgi.*|sev(iyor|iyorum|dim|din|di|mek|en|dam?|dik.*|eceğ.*)|amor|amore|amour|liebe|hearts?|heartbeat|kalb.*|kalp.*|yürek.*|yüreğ.*|coraz[oó]n|coraç[aã]o|sweetheart|crush|kiss.*|öp(tüm|erim|ücük|üş.*)|beso.*|darling|baby|babe|honey|valentine|canım|sevgilim|любовь|люблю|сердце.*|사랑.*)$/, ["kalp"]],
    [/好き|愛|恋|心/, ["kalp"]],
    [/^(broken?|break|breaks|breaking|heartbreak.*|hurts?|hurting|kırık.*|kırıl.*|kırdı.*|unut.*|goodbye|elveda|leave|leaving|left|gitti.*|gidiyor.*|ayrıl.*)$/, ["kirikkalp"]],
    [/^(cry|cries|cried|crying|tears?|ağla.*|gözyaş.*|rain.*|yağmur.*|storm.*|lluvia|chuva|pleur.*|blood|bleed.*|kan|kanı.*)$/, ["damla"]], [/雨|涙|泣/, ["damla"]],
    [/^(stars?|starlight|yıldız.*|shin(e|es|ing|y)|glow.*|sparkl.*|glitter.*|parla.*|estrell.*|bright.*|wish.*|dilek.*)$/, ["yildiz", "pirilti"]], [/星|光|輝/, ["yildiz", "pirilti"]],
    [/^(nights?|tonight|moon.*|gece.*|midnight|dream.*|rüya.*|hayal.*|sleep.*|uyku.*|uyu.*|noche|luna|noite|lua|ночь|луна)$/, ["ay", "yildiz"]], [/夜|月|夢|眠/, ["ay", "yildiz"]],
    [/^(sun|sunshine|sunlight|sunny|sunrise|sunset|güneş.*|summer.*|yaz|morning|sabah.*|sol|soleil|солнце)$/, ["gunes"]], [/太陽|夏|朝/, ["gunes"]],
    [/^(fire|burn.*|flames?|ateş.*|yanıyor.*|yandı.*|yanar.*|alev.*|hot|hell|heat|fuego|fogo|огонь)$/, ["alev"]], [/火|炎|燃/, ["alev"]],
    [/^(flowers?|roses?|bloom.*|blossoms?|çiçe.*|gül|güller.*|gülüm|garden|spring|bahar.*|daisy|lily|flor(es)?|fleurs?)$/, ["cicek", "papatya"]], [/花|桜|春|咲/, ["cicek"]],
    [/^(music|songs?|sing.*|sang|danc(e|es|ing|er|in'?)|şarkı.*|dans.*|melody|radio|guitar|piano|beat|rhythm|müzi.*|baila.*|canta.*|dansen)$/, ["nota", "ciftnota"]], [/歌|音|踊/, ["nota", "ciftnota"]],
    [/^(king|queen|crown|kral.*|kraliçe.*|princes?s?|prens.*|royal.*|rey|reina)$/, ["tac"]],
    [/^(power.*|electric.*|lightning|thunder.*|shock.*|crash.*|boom|bang|energy|şimşek.*|kick|fast|faster|speed)$/, ["simsek"]], [/雷|電/, ["simsek"]],
    [/^(fly|flying|flew|wings?|butterfl.*|kelebe.*|uçuyor.*|uçmak|uçur.*|kanat.*|free|freedom|özgür.*)$/, ["kelebek"]], [/蝶|飛/, ["kelebek"]],
    [/^(angel.*|heaven|cennet.*|mele[kğ].*|clouds?|sky|skies|gökyüzü.*|bulut.*|cielo)$/, ["bulut", "pirilti"]], [/空|雲/, ["bulut"]],
    [/^(snow.*|cold|colder|ice|icy|winter.*|freez.*|frozen|kış.*|soğuk.*|buz.*|sweater)$/, ["kar"]], [/雪|冬|凍/, ["kar"]],
    [/^(cherry|cherries|kiraz.*|lips|dudak.*)$/, ["kiraz"]],
    [/^(sugar.*|candy.*|sweet.*|sweets|şeker.*|tatlı.*|cute|dulce|doce)$/, ["seker", "kalp"]],
    [/^(sea|seas|ocean.*|waves?|deniz.*|dalga.*|swim.*|drown.*|water.*|river.*|mar|beach|sahil.*)$/, ["dalga", "kabarcik"]], [/海|波/, ["dalga", "kabarcik"]],
    [/^(cats?|kitty|kitten|kedi.*|meow|miyav|nya+n?|gato|gata|paws?|pati.*)$/, ["pati", "kedi"]], [/猫|ニャ|にゃ/, ["pati", "kedi"]],
    [/^(fish|fishes|balık.*|mermaid)$/, ["balik"]],
    [/^(diamonds?|gold.*|money|rich|jewel.*|para|paralar.*|altın.*|elmas.*)$/, ["tas"]],
    [/^(dead|death|die|dies|died|dying|kill.*|ghosts?|vampires?|demons?|monsters?|öl(üm|dü|ür|mek|düm|üyor).*|muerte|haunt.*)$/, ["yarasa", "carpi"]], [/死|殺/, ["carpi"]],
    [/^(never|stop|asla|hayır|dur|nunca|wrong|error|lost|kayıp)$/, ["carpi"]],
    [/^(letters?|write|wrote|mektup.*|message)$/, ["zarf"]],
]
export function konuBul(w) { const k = w.toLowerCase().replace(/[^0-9a-z'\u0080-\uffff]/g, "").replace(/[\u2000-\u206f\u3000-\u303f]/g, ""); for (const [d, s] of KONULAR) if (d.test(k)) return s; return null }

// metni kelimelere ayır; parantez içi arka vokaldir
export function kelimele(metin, bol, dil) {
    const l = []; let ic = 0, ham
    if (bol && bol.length) { ham = []; for (const x of bol) { const b = String(x); if (!b.trim()) continue; const o = ham[ham.length - 1]; if (o !== undefined && (EKLER.test(b) && genislik(o) < 11 || /^[\u3063\u3093\u3083\u3085\u3087]/.test(b) || /^[\u30fc\u3001\u3002\uff01\uff1f!?…、。」』)）~〜]+$/.test(b))) ham[ham.length - 1] = o + b; else ham.push(b) } }
    else ham = metin.split(/\s+/)
    for (let x of ham) {
        const ac = /[(（]/.test(x), kapa = /[)）]/.test(x); if (ac) ic = 1
        const nok = /[,;:.!?…、。！？\u2014]["'”’)]*$/.test(x), y = x.replace(/[()（）"“”„«»♪♫♬「」『』\[\]]/g, "").replace(/^[-\u2013\u2014.,'‘’]+(?=.)/, m => /['‘’]/.test(m) ? "’" : "").replace(/[,;:.、。\u2013\u2014-]+$/, "")
        if (/[^\s'’\-~]/.test(y)) l.push({ y: y, hece: hece(y, dil), geri: ic === 1, nok: nok, g: genislik(y) })
        else if (l.length && nok) l[l.length - 1].nok = true
        if (kapa) ic = 0
    }
    if (l.length && l.every(w => w.geri)) for (const w of l) w.geri = false
    return l
}

// kelime başlarını hece ağırlığıyla yay, sonra gerçek ses başlangıçlarına çek (en ucuz yol)
function zamanla(kel, bas, son, hiz, ada, adaG) {
    let top = 0; for (const w of kel) top += w.hece + (w.nok ? 0.6 : 0)
    const bos = Math.max(0.12, son - bas), sure = Math.min(bos * 0.95, Math.max(top * hiz, Math.min(bos * 0.8, 0.13 * kel.length)))
    let x = 0; for (const w of kel) { w.t0 = bas + sure * x / top; x += w.hece + (w.nok ? 0.6 : 0) }
    const PEN = Math.min(0.2, sure / kel.length * 0.55); let onceki = null
    const yollar = kel.map((w, i) => {
        const c = [{ t: w.t0, m: 0 }]; let j = yerBul(ada, w.t0 - PEN) + 1
        for (; j < ada.length && ada[j] <= w.t0 + PEN; j++) { const d = (ada[j] - w.t0) / PEN; c.push({ t: ada[j], m: d * d * (i ? 0.5 : 0.9) - adaG[j] * 0.8 }) }
        if (i === 0) for (const q of c) { q.top = q.m; q.o = null }
        else { const bek = w.t0 - kel[i - 1].t0; for (const q of c) { q.top = 1e9; for (const p of onceki) { const ara = q.t - p.t; if (ara < Math.max(0.05, bek * 0.4)) continue; const s = (ara - bek) / Math.max(0.1, bek), m = p.top + q.m + s * s * 0.3; if (m < q.top) { q.top = m; q.o = p } } } }
        const g = c.filter(q => q.top < 1e8); onceki = g.length ? g : [{ t: Math.max(w.t0, (onceki ? onceki[0].t : 0) + 0.05), top: 0, o: onceki ? onceki[0] : null }]; return onceki
    })
    let q = yollar.length ? yollar[yollar.length - 1].reduce((a, b) => b.top < a.top ? b : a) : null
    for (let i = kel.length - 1; i >= 0; i--) { kel[i].t = q ? q.t : kel[i].t0; q = q && q.o || (i ? { t: kel[i - 1].t0, o: null } : null) }
    for (let i = 0; i < kel.length; i++) { if (i && kel[i].t < kel[i - 1].t + 0.04) kel[i].t = kel[i - 1].t + 0.04; kel[i].bek = kel[i].hece * hiz }
    for (let i = 0; i < kel.length; i++) kel[i].s = i + 1 < kel.length ? kel[i + 1].t : Math.max(kel[i].t + 0.12, Math.min(son, kel[i].t + Math.max(0.28, kel[i].bek * 1.5)))
}

// uzun satırı ekranlara böl: dengeli, noktalamadan ve nefes aralarından
function parcala(kel, enG, enN, enAz) {
    const n = kel.length, G = kel.reduce((a, w) => a + w.g + 1, 0), sure = kel[n - 1].s - kel[0].t; let p = Math.max(Math.ceil(G / enG), Math.ceil(n / enN)); p = Math.min(p, Math.max(1, Math.floor(sure / enAz)), n); if (p < 2) return [kel]
    const ort = G / p, D = []; for (let i = 0; i <= n; i++) D.push(new Array(p + 1).fill(null)); D[0][0] = { m: 0, o: 0 }
    for (let i = 1; i <= n; i++) for (let k = 1; k <= Math.min(i, p); k++) { let g = 0; for (let j = i - 1; j >= k - 1; j--) { g += kel[j].g + 1; if (!D[j][k - 1]) continue; const s = (g - ort) / ort; let m = D[j][k - 1].m + s * s; if (j > 0) { m -= kel[j - 1].nok ? 0.35 : 0; m -= Math.min(0.3, Math.max(0, kel[j].t - kel[j - 1].t - kel[j - 1].bek * 1.3)); if (GEREKSIZ[kel[j - 1].y.toLowerCase()]) m += 0.12 } if (!D[i][k] || m < D[i][k].m) D[i][k] = { m: m, o: j } } }
    const l = []; for (let i = n, k = p; k > 0; k--) { const o = D[i][k].o; l.unshift(kel.slice(o, i)); i = o } return l
}

function kahraman(kel, baslik, r) {                       // ekranın vurgulu kelimesi
    if (kel.length < 2) return kel.length && r() < 0.55 ? 0 : -1
    let en = -1, e = -1e9; for (let i = 0; i < kel.length; i++) { const w = kel[i], k = w.y.toLowerCase().replace(/[!?…'’]+$/, ""); if (w.geri) continue
        const p = Math.min(w.g, 9) / 9 * 0.8 + (GEREKSIZ[k] ? -1.1 : 0) + (baslik[k] ? 0.7 : 0) + (w.konu ? 0.6 : 0) + (i === kel.length - 1 ? 0.25 : 0) + Math.min(1, w.s - w.t) * 0.45 + (w.g > 15 ? -0.4 : 0) + r() * 0.25; if (p > e) { e = p; en = i } }
    return e > -0.35 ? en : -1
}

export function baslikTemizle(ad) {
    const a = String(ad || "").replace(/\s*[(\[][^()\[\]]*\b(feat|ft|with|prod|remaster(ed)?|explicit)\b[^()\[\]]*[)\]]/ig, ""), p = a.split(/\s+[-\u2013|]\s+/); let ana = p[0].trim(), ek = p.slice(1).join(" ").trim()
    const m = ana.match(/^(.*?[^\s(\[])\s*[(\[]([^()\[\]]+)[)\]]\s*$/); if (m) { ana = m[1]; ek = m[2] + (ek ? " " + ek : "") }
    return { ana: ana || String(ad || ""), ek: ek }
}

// ---------- ritim ----------
function ritim(an, oz, sure) {
    let vur = [], guc = [], olcu = [], segT = [], segG = [], bol = [], enerji = []; const track = an && an.track || {}
    if (an && an.beats && an.beats.length > 8) {
        vur = an.beats.map(b => b[0]); olcu = (an.bars || []).map(b => b[0]); const seg = an.segs || an.segments || []
        for (const s of seg) { segT.push(s[0]); segG.push(sinirla((s[5] - s[3]) / 16, 0, 1) * (0.35 + 0.65 * s[2])) }
        // 0.1 sn'lik ses yüksekliği eğrisi
        const N = Math.max(1, Math.ceil(sure * 10)), h = new Array(N).fill(-60); for (let i = 0; i < seg.length; i++) { const a = Math.floor(seg[i][0] * 10), b = Math.min(N, Math.ceil((seg[i][0] + seg[i][1]) * 10)); for (let j = Math.max(0, a); j < b; j++) h[j] = Math.max(h[j], seg[i][5]) }
        const y = []; let t = 0; const W = 12; for (let i = 0; i < N + W; i++) { t += Math.max(-40, h[Math.min(N - 1, i)]); if (i >= 2 * W) t -= Math.max(-40, h[i - 2 * W]); if (i >= W) y.push(t / Math.min(i + 1, 2 * W)) }
        const a = yuzde(y, 0.08), b = yuzde(y, 0.93); enerji = y.map(v => sinirla((v - a) / Math.max(3, b - a), 0, 1))
        for (let i = 0; i < vur.length; i++) { const j = yerBul(segT, vur[i] + 0.05); let g = 0; for (let k = Math.max(0, j - 1); k <= Math.min(segT.length - 1, j + 1); k++) if (Math.abs(segT[k] - vur[i]) < 0.09) g = Math.max(g, segG[k]); guc.push(0.35 + 0.65 * g) }
        const sec = an.secs || an.sections || []; for (let i = 1; i < sec.length; i++) { const fark = sec[i][3] - sec[i - 1][3]; let t = sec[i][0]; const o = yerBul(olcu, t + 0.6); if (o >= 0 && Math.abs(olcu[o] - t) < 1.3) t = olcu[o]; bol.push({ t: t, patla: fark > 1.8 && sec[i][3] > (track.loudness || -9) - 3 ? sinirla(fark / 7, 0.4, 1) : 0 }) }
        const ilk = vur[0], ara = vur[1] - vur[0]; if (ara > 0.2) for (let x = ilk - ara; x > 0; x -= ara) { vur.unshift(x); guc.unshift(0.35) }
    } else {                                              // analiz yoksa tempodan düz ritim
        const tempo = sinirla(oz && oz.t || 100, 55, 200), ara = 60 / tempo; for (let x = 0.1, i = 0; x < sure; x += ara, i++) { vur.push(x); guc.push(i % 4 ? 0.5 : 0.8) }
        for (let i = 0; i < Math.ceil(sure * 10); i++) enerji.push(oz && oz.e !== undefined ? oz.e * 0.8 : 0.5)
    }
    if (olcu.length < 4) olcu = vur.filter((x, i) => i % 4 === 0)
    return { vur: vur, guc: guc, olcu: olcu, segT: segT, segG: segG, bol: bol, enerji: enerji, ara: vur.length > 2 ? yuzde(vur.slice(1).map((x, i) => x - vur[i]), 0.5) : 0.6 }
}

// ---------- plan ----------
export function plan(v, sarki, kedi) {
    const sure = Math.max(1, (sarki.sure || 0) / 1000), R = ritim(v.an, v.oz, sure), soz = v.soz, zamanli = !!(soz && soz.tip && soz.tip !== "UNSYNCED" && soz.l && soz.l.length), dil = zamanli ? String(soz.dil || "en").slice(0, 2) : /[ığşİ]/.test(sarki.ad) ? "tr" : UZAKDOGU.test(sarki.ad) ? "ja" : "en"
    const r = rnd(kar(sarki.uri)), bas = baslikTemizle(sarki.ad), baslik = {}; for (const w of kelimele(bas.ana, null, dil)) { const k = w.y.toLowerCase(); if (!GEREKSIZ[k]) baslik[k] = true }
    const ada = [], adaG = []; { let i = 0, j = 0; const S = R.segT, V = R.vur; while (i < S.length || j < V.length) if (j >= V.length || i < S.length && S[i] <= V[j] + 0.03) { while (j < V.length && Math.abs(V[j] - S[i]) <= 0.03) j++; ada.push(S[i]); adaG.push(Math.min(1, R.segG[i])); i++ } else { ada.push(V[j]); adaG.push(0.2); j++ } }
    const soyle = []
    if (zamanli) {
        const L = []; for (let i = 0; i < soz.l.length; i++) { const x = soz.l[i], k = kelimele(String(x[1] || ""), v.bol && v.bol[i], dil); L.push({ t: (+x[0] || 0) / 1000, kel: k, h: k.reduce((a, w) => a + w.hece, 0) }) }
        const oran = []; for (let i = 0; i < L.length; i++) { L[i].son = i + 1 < L.length ? Math.max(L[i].t, L[i + 1].t) : sure; L[i].o = L[i].h ? (L[i].son - L[i].t) / L[i].h : 0; if (L[i].h > 1.5 && L[i].o > 0.04) oran.push(L[i].o) }
        const genel = sinirla(yuzde(oran, 0.35) || 0.22, 0.09, 0.42)
        for (let i = 0; i < L.length; i++) {
            const s = L[i]; if (!s.kel.length || s.son - s.t < 0.08) continue
            const y = []; for (let j = Math.max(0, i - 4); j <= Math.min(L.length - 1, i + 4); j++) if (L[j].h > 1.5 && L[j].o > 0.04) y.push(L[j].o)
            zamanla(s.kel, s.t, s.son, sinirla(yuzde(y, 0.35) || genel, genel * 0.65, genel * 1.5), ada, adaG); for (const w of s.kel) w.konu = konuBul(w.y)
            const cjk = UZAKDOGU.test(s.kel[0].y), pr = parcala(s.kel, cjk ? 30 : 27, cjk ? 6 : 7, 0.62); for (let j = 0; j < pr.length; j++) soyle.push({ tip: "soz", satir: i, parca: j, kel: pr[j], t0: pr[j][0].t, son: pr[j][pr[j].length - 1].s, sinir: j + 1 < pr.length ? pr[j + 1][0].t : s.son })
        }
    }
    // boşluklara başlık/kapak sahneleri: ölçü başlarında kesilir
    const E = [], olcuS = R.olcu.length > 3 ? (R.olcu[R.olcu.length - 1] - R.olcu[0]) / (R.olcu.length - 1) : 2.2, hiz = v.oz && v.oz.e !== undefined ? v.oz.e : 0.5; let sayac = 0
    const sahneBoy = Math.max(2.4, olcuS * (olcuS > 3 ? 1 : hiz > 0.72 ? 2 : olcuS > 1.9 ? 3 : 4)), baslikKel = kelimele(bas.ana, v.adBol, dil), sanatciKel = kelimele(String(sarki.sanatci || "").split(",").slice(0, 2).join(" &"), v.sanatciBol, dil)
    const SIRA = ["tek", "kart", "baslik", "ucluk", "sanatci", "kart", "tekrar", "baslik"], kay = Math.floor(r() * SIRA.length)
    function doldur(a, b, tur) {
        if (b - a < (tur === "giris" ? 1.1 : 2.6)) return
        const kes = [a]; let x = a; while (b - x > sahneBoy * 1.6) { let y = x + sahneBoy; const o = yerBul(R.olcu, y + olcuS * 0.5); if (o >= 0 && R.olcu[o] > x + 1.8) y = R.olcu[o]; if (b - y < 1.8) break; kes.push(y); x = y } kes.push(b)
        for (let i = 0; i + 1 < kes.length; i++) {
            const p = kes[i], q = kes[i + 1]; let s = tur === "giris" && i === 0 || tur === "son" && i === 0 ? "tanitim" : SIRA[(kay + sayac++) % SIRA.length]; if (q - p < 1.9 && s !== "tanitim") s = "kart"; if (tur === "ara" && kes.length === 2) s = "kart"
            const kaynak = s === "sanatci" ? sanatciKel : s === "kart" || s === "ucluk" ? [] : baslikKel, kel = []; let vb = yerBul(R.vur, p + 0.12) + 1; const adim = kaynak.length * R.ara > (q - p) * 0.55 ? 0.5 : 1; let t = i === 0 && tur === "giris" ? p + 0.15 : Math.max(p + 0.08, R.vur[vb] !== undefined && R.vur[vb] < q - 1 ? R.vur[vb] : p + 0.1)
            const tur2 = s === "tek" ? Math.max(1, Math.floor((q - p) / Math.max(0.3, kaynak.length * R.ara * adim))) : 1
            for (let d = 0; d < Math.min(tur2, 6); d++) for (let j = 0; j < kaynak.length; j++) { if (t > q - 0.35) break; const w = kaynak[j]; kel.push({ y: w.y, hece: w.hece, g: w.g, geri: false, t: t, s: t + R.ara * adim * 0.9, konu: konuBul(w.y) }); t += R.ara * adim }
            E.push({ tip: s, kel: kel, t0: p + 0.1, son: kel.length ? kel[kel.length - 1].s : p + 0.4, sinir: q, ara: true, bitis: q })
        }
    }
    if (!soyle.length) doldur(0, sure, "giris")
    else {
        doldur(0, soyle[0].t0 - 0.1, "giris")
        for (let i = 0; i < soyle.length; i++) {
            const e = soyle[i]; E.push(e); const s = i + 1 < soyle.length ? soyle[i + 1].t0 : sure, bos = s - e.son
            if (bos > 4.2) { e.bitis = e.son + Math.min(1.5, bos * 0.3); doldur(e.bitis + 0.1, i + 1 < soyle.length ? s - 0.15 : sure, i + 1 < soyle.length ? "ara" : "son") }
        }
    }
    // giriş/çıkış anları (kelimeler ekran başına göre)
    for (let i = 0; i < E.length; i++) {
        const e = E[i], s = i + 1 < E.length ? E[i + 1].t0 : sure + 5; e.no = i; e.bas = Math.max(0, e.t0 - 0.12); const enGec = Math.max(s - 0.17, (e.kel.length ? e.kel[e.kel.length - 1].t : e.t0) + 0.16)
        e.cikis = Math.min(e.bitis !== undefined ? e.bitis : e.son + 2.2, enGec); if (e.ara) e.cikis = enGec; e.v = kahraman(e.kel, baslik, r); e.tohum = Math.floor(r() * 1e6); e.sure = e.cikis - e.bas
        for (let j = 0; j < e.kel.length; j++) if (e.kel[j].konu) { if (!e.konu || j === e.v) e.konu = { k: j, s: e.kel[j].konu } }
        if (e.konu && !kedi && e.konu.s[0] === "pati") e.konu.s = ["kalp"]
    }
    let ses = ""; for (const e of soyle) ses += e.kel.map(w => w.y).join(" ") + " "
    return { ekranlar: E, bas: E.map(e => e.bas), ritim: R, sozlu: soyle.length > 0, dil: dil, baslik: bas, metin: ses.toLowerCase(), sure: sure }
}
