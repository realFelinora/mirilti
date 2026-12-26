// Her şarkıya bir dünya: arka plan, renkler (kapaktan), yazı tipleri, malzeme, hareketler, süsler. Aynı şarkı hep aynı temayı alır.
import * as Soz from "./EditSoz.mjs"
import { renk, coz } from "./Renk.mjs"

const sinirla = (x, a, b) => Math.max(a, Math.min(b, x))
// ---------- renk (OKLCH) ----------
const fark = (a, b) => ((b - a) % 360 + 540) % 360 - 180
const oyna = (hex, dl, dc, dh) => { const k = coz(hex); return renk(k.l + (dl || 0), k.c * (dc === undefined ? 1 : dc), k.h + (dh || 0)) }
const koyula = (hex, L, c) => { const k = coz(hex); return renk(L, Math.min(k.c * (c === undefined ? 1 : c), 0.25), k.h) }

// kapak renklerinden iki ton: [{l,c,h,w}] (Kopru.palet)
export function tonlar(pal, r) {
    const l = (pal || []).map(x => ({ h: x.h, c: x.c, l: x.l, p: Math.pow(x.w, 0.55) * Math.min(x.c, 0.2) * (x.l < 0.16 || x.l > 0.96 ? 0.25 : 1) })).sort((a, b) => b.p - a.p), canli = l.filter(x => x.c > 0.035); let acik = 0, w = 0; for (const x of pal || []) { acik += x.l * x.w; w += x.w }
    const o = { gri: !canli.length, acik: w ? acik / w : 0.5, c: canli.length ? canli[0].c : 0 }; o.h1 = canli.length ? canli[0].h : [350, 25, 210, 285, 330, 160][Math.floor(r() * 6)]
    const iki = canli.find(x => Math.abs(fark(o.h1, x.h)) > 38 && x.p > canli[0].p * 0.18); o.h2 = iki ? iki.h : (o.h1 + [150, -140, 180, 60, -60, 120][Math.floor(r() * 6)] + 360) % 360; return o
}
// izin verilen ton aralıklarının en yakınına çeker: [[a,b],...]
export function izin(h, l) { let en = null, e = 1e9; for (const [a, b] of l) { const ic = ((h - a) % 360 + 360) % 360 <= ((b - a) % 360 + 360) % 360; if (ic) return h; for (const k of [a, b]) { const d = Math.abs(fark(h, k)); if (d < e) { e = d; en = k } } } return en }
const enYakin = (l, h, r) => { let en = 0, e = 1e9; for (let i = 0; i < l.length; i++) { const k = coz(l[i][2]), d = Math.abs(fark(h, k.h)) + r() * 50; if (d < e) { e = d; en = i } } return l[en] }

// ---------- yazı tipleri (hepsinde Japonca/Rusça/Korece yedek) ----------
const JA = { yuvarlak: "Rounded Mplus 1c", el: "Yomogi", kalin: "Dela Gothic One", piksel: "DotGothic16", boya: "Potta One" }
const F = (ad, yedek, agirlik, ek) => Object.assign({ aileler: [ad, JA[yedek] || JA.yuvarlak, yedek === "el" ? "Gaegu" : "Bagel Fat One", "Noto Sans CJK JP", "Noto Sans"], agirlik: agirlik || 400 }, ek || {})
const B = { bitisik: true }, K = { kucuk: true }, BK = { buyuk: true }, KB = { bitisik: true, kucuk: true }, KI = { kucuk: true, italik: true }

// ---------- dünyalar ----------
// uygun: (o: özellikler, t: tonlar) => puan; soz: metinde aranacak; renk: (h1, h2, r) => {c, yazi: [12 renk]}
export const DUNYALAR = {
    seker: { isim: "Şeker", koyu: false, kart: "cikartma", soz: /sugar|candy|sweet|love|baby|cute|şeker|tatlı|kawaii|honey|cherry|kiss|bubble|lollipop|aşk|pop|girl|好き|恋|かわいい/,
        uygun: (o, t) => 1.1 * o.v + 0.35 * o.d + (t.acik > 0.6 ? 0.35 : 0) + (Math.abs(fark(t.h1, 350)) < 45 && !t.gri ? 0.3 : 0) - (o.v < 0.3 ? 0.5 : 0),
        renk(h1, h2, r) { h1 = izin(h1, [[150, 70]]); h2 = izin(h2, [[135, 65]]); const c = [renk(0.888, 0.066, h1), renk(0.962, 0.024, h1), renk(0.735, 0.16, h1), renk(0.80, 0.11, h2), renk(0.99, 0.012, 90)]
            return { c: c, yazi: [renk(0.83, 0.12, h1), renk(0.66, 0.20, h1 - 4), "#ffffff", renk(0.95, 0.05, h1), renk(0.58, 0.17, h1 - 6), renk(0.88, 0.10, h2), renk(0.70, 0.16, h2), renk(0.60, 0.15, h1), renk(0.88, 0.15, 92), renk(0.74, 0.17, h1), renk(0.80, 0.12, h2), "#ffffff"], cizgi: renk(0.62, 0.17, h1) } },
        yazilar: [[F("DynaPuff", "yuvarlak", 700), F("Cherry Bomb One", "yuvarlak")], [F("Baloo 2", "yuvarlak", 800, { harfAra: -0.01 }), F("Rubik Bubbles", "yuvarlak")], [F("Cherry Bomb One", "yuvarlak"), F("Pacifico", "yuvarlak", 400, B)], [F("Gluten", "yuvarlak", 800), F("Cherry Bomb One", "yuvarlak")]],
        malzeme: [1, 0.062, 0, 0], golge: [0, 0.05, 0.05, 0.38], ek: [0.075, 0, 0.35, 0.94], katman: { konturlu: true, golgeli: true }, durus: [0.012, 0, 0, 0], durus2: [0.045, 0.05, 0, 0],
        giris: [[2, 0.55], [4, 0.5], [12, 0.4]], cikis: [[2, 0.26], [5, 0.28], [10, 0.32]], duzen: { merkez: 4, basamak: 1.4, daginik: 2, blok: 1.6, sol: 0.6, sag: 0.6 }, egim: 3, sus: ["kalp", "yildiz", "fiyonk", "seker", "cicek", "bulut"], tane: [["kalp", "yildiz", "pirilti"], 20, [0.018, 0.05], [0, -0.035, 0.02, 0.5], [0.8, 0.35, 0.75, 0.2]], turler: 3, gren: 0.012, vinyet: 0.05, vurusK: 1, bol: 1 },
    gokyuzu: { oran: 0.72, isim: "Gökyüzü", koyu: false, kart: "polaroid", soz: /sky|sun|summer|blue|day|morning|fly|wind|yaz|güneş|gök|spring|bahar|sakura|cloud|air|空|夏|風|桜|春|青/,
        uygun: (o, t) => 0.65 * o.v + 0.5 * (1 - Math.abs(o.e - 0.55) * 2) + (o.ja ? 0.35 : 0) - (o.phonk ? 0.35 : 0) + (Math.abs(fark(t.h1, 240)) < 45 && !t.gri && t.acik > 0.45 ? 0.4 : 0),
        paletler: [["#4f9bea", "#a5d8f7", "#8fb6e8", "#ff9ec4", "#fff1dc"], ["#5b6fd6", "#f7a8b8", "#c98ad9", "#ff8a7a", "#ffe3b8"], ["#7fb2ee", "#ffd5c2", "#e8a8c6", "#ffa58a", "#fff3e0"], ["#3fa9c9", "#b5ecde", "#6fc7b9", "#ff9fb5", "#fff7e0"], ["#6a63c9", "#e3b5e8", "#a98fe8", "#ff95c5", "#ffe9d6"], ["#e88a5a", "#ffd08a", "#f0986a", "#ff6f7a", "#fff2c9"]],
        renk(h1, h2, r) { const c = enYakin(this.paletler, h1, r), k = coz(c[0]); return { c: c, yazi: ["#ffffff", renk(0.965, 0.02, coz(c[4]).h), renk(0.42, 0.11, k.h), renk(0.93, 0.05, k.h), renk(0.36, 0.10, k.h), renk(0.93, 0.10, 95), renk(0.86, 0.13, 70), renk(0.92, 0.05, k.h), "#ffffff", c[3], renk(0.90, 0.12, 92), renk(0.88, 0.08, coz(c[3]).h)], cizgi: "#ffffff" } },
        yazilar: [[F("Bagel Fat One", "yuvarlak"), F("Bagel Fat One", "yuvarlak")], [F("Mali", "yuvarlak", 700), F("Pacifico", "yuvarlak", 400, B)], [F("Quicksand", "yuvarlak", 700), F("Cherry Bomb One", "yuvarlak")], [F("Comfortaa", "yuvarlak", 700), F("Kaushan Script", "yuvarlak", 400, B)]],
        malzeme: [0, 0.036, 0.28, 0.27], golge: [0, 0.03, 0.18, 0.60], ek: [0, 0, 0, 0], katman: { konturlu: true, parlak: true, golgeli: true }, durus: [0.03, 0.012, 0, 0], durus2: [0.03, 0, 0, 0],
        giris: [[1, 0.55], [11, 0.6], [2, 0.6]], cikis: [[10, 0.4], [1, 0.3], [9, 0.3]], duzen: { merkez: 3.5, sol: 1.2, sag: 1.2, basamak: 1.5, daginik: 1, dikey: 1.5 }, egim: 0, sus: ["cicek", "bulut", "kelebek", "gunes", "pirilti"], tane: [["yaprak", "cicek"], 26, [0.016, 0.04], [0.06, 0.05, 0.03, 0.9], [2.2, 0.1, 0.85, 0]], tane2: 1, turler: 1, gren: 0.010, vinyet: 0.05, vurusK: 0.7, bol: 0.6 },
    yildiz: { oran: 0.85, isim: "Yıldızlı gece", koyu: true, kart: "ay", soz: /star|night|moon|space|dream|gece|yıldız|\bay\b|rüya|cosmic|midnight|sleep|galaxy|heaven|星|夜|月|夢|宇宙/,
        uygun: (o, t) => 0.85 * (1 - o.e) + 0.4 * o.a + (t.acik < 0.4 ? 0.25 : 0) - (o.phonk ? 0.2 : 0) + (Math.abs(fark(t.h1, 280)) < 50 && !t.gri ? 0.3 : 0),
        renk(h1, h2, r) { h1 = izin(h1, [[195, 345]]); h2 = izin(h2, [[300, 90], [180, 215]]); const c = [renk(0.15, 0.055, h1), renk(0.29, 0.11, h1), renk(0.56, 0.20, h1 + 14), renk(0.74, 0.16, h2), renk(0.93, 0.05, 85)]
            return { c: c, yazi: ["#fffdf6", renk(0.93, 0.045, h1 + 10), renk(0.16, 0.06, h1), renk(0.80, 0.12, h1 + 20), renk(0.10, 0.05, h1), renk(0.94, 0.08, 88), renk(0.84, 0.13, h2), renk(0.80, 0.06, h1), renk(0.95, 0.06, 90), renk(0.82, 0.13, h2), renk(0.80, 0.11, h1 + 10), "#ffffff"], cizgi: renk(0.9, 0.06, 88) } },
        yazilar: [[F("Quicksand", "yuvarlak", 700, K), F("Sacramento", "el", 400, Object.assign({ olcek: 1.35 }, KB))], [F("Instrument Serif", "el", 400, KI), F("Great Vibes", "el", 400, Object.assign({ olcek: 1.25 }, B))], [F("Caveat", "el", 700, K), F("Caveat", "el", 700, K)], [F("Fraunces", "el", 500, KI), F("Dancing Script", "el", 700, KB)]],
        malzeme: [0, 0, 0.42, 0.29], golge: [0, 0.02, 0.16, 0.45], ek: [0, 0, 0, 0], katman: { parlak: true, golgeli: true }, durus: [0.035, 0.01, 0, 0], durus2: [0.025, 0, 0, 0],
        giris: [[1, 0.65], [7, 0.4], [11, 0.7]], cikis: [[10, 0.45], [7, 0.45], [1, 0.35]], duzen: { merkez: 4, sol: 1, sag: 1, basamak: 1.6, dikey: 1.2 }, egim: 0, sus: ["yildiz", "ay", "pirilti", "bulut"], tane: [["pirilti", "nokta", "yildiz"], 34, [0.008, 0.028], [0.004, -0.012, 0.02, 0.2], [0, 0.4, 0.9, 1]], turler: 1, gren: 0.016, vinyet: 0.16, vurusK: 0.6, bol: 0.7 },
    yagmur: { oran: 0.72, isim: "Yağmurlu cam", koyu: true, kart: "polaroid", soz: /rain|cry|tear|alone|sad\b|miss|yağmur|gözyaş|yalnız|özle|lonely|cold|goodbye|without|ağla|hüzün|umbrella|雨|涙|さよなら/,
        uygun: (o, t) => 0.95 * (1 - o.v) + 0.65 * (1 - o.e) + 0.2 * o.a - (o.e > 0.8 ? 0.5 : 0) - (o.phonk ? 0.3 : 0),
        renk(h1, h2, r) { h1 = izin(h1, [[165, 310]]); h2 = izin(h2, [[15, 95], [330, 14]]); const c = [renk(0.17, 0.032, h1), renk(0.29, 0.05, h1), renk(0.77, 0.14, h2), renk(0.71, 0.13, h1), renk(0.93, 0.05, 85)]
            return { c: c, yazi: ["#ffffff", renk(0.92, 0.025, h1), renk(0.16, 0.03, h1), renk(0.86, 0.06, h1), renk(0.08, 0.02, h1), renk(0.93, 0.08, h2 > 95 ? 60 : h2), renk(0.84, 0.13, h2), renk(0.90, 0.07, h1), "#ffffff", renk(0.80, 0.13, h2), renk(0.78, 0.11, h1), renk(0.90, 0.05, h1)], cizgi: renk(0.92, 0.04, h1) } },
        yazilar: [[F("Caveat", "el", 700, K), F("Caveat", "el", 700, K)], [F("Patrick Hand", "el", 400, K), F("Dancing Script", "el", 700, KB)], [F("Cutive Mono", "el", 400, K), F("Instrument Serif", "el", 400, KI)], [F("Instrument Serif", "el", 400, KI), F("Sacramento", "el", 400, Object.assign({ olcek: 1.35 }, KB))]],
        malzeme: [0, 0, 0.26, 0.29], golge: [0, 0.03, 0.18, 0.62], ek: [0, 0, 0, 0], katman: { parlak: true, golgeli: true }, durus: [0.014, 0, 0, 0], durus2: [0.012, 0, 0, 0],
        giris: [[7, 0.4], [1, 0.7], [3, 0.12]], cikis: [[7, 0.5], [4, 0.6], [1, 0.4]], duzen: { merkez: 3, sol: 1.8, sag: 1.4, basamak: 1, dikey: 1 }, egim: 0, sus: ["damla", "kirikkalp", "kalp", "bulut"], tane: null, turler: 1, gren: 0.018, vinyet: 0.12, vurusK: 0.4, bol: 0.4 },
    kolaj: { kare: 12, isim: "Kolaj", koyu: false, kart: "polaroid", soz: /memor|photo|young|remember|hatıra|fotoğraf|\bold\b|days|story|friend|time|paper|wall|room|ask|say|weather|bilmem/,
        uygun: (o, t) => 0.55 + 0.35 * (1 - Math.abs(o.e - 0.6) * 2) + 0.2 * (1 - Math.abs(o.v - 0.5) * 2) + (o.s > 0.08 ? 0.15 : 0),
        renk(h1, h2, r) { const c = [renk(0.83, 0.05, 80), renk(0.92, 0.03, 85), renk(0.62, 0.165, h1), renk(0.60, 0.085, h2), renk(0.975, 0.016, 85)], ink = renk(0.20, 0.02, h1)
            return { c: c, yazi: [ink, ink, "#ffffff", "#ffffff", "#000000", "#fffdf6", "#fffdf6", ink, "#fbf6ea", renk(0.60, 0.17, h1), renk(0.22, 0.02, h1), renk(0.88, 0.13, 92)], cizgi: renk(0.60, 0.17, h1) } },
        yazilar: [[F("Special Elite", "boya"), F("Abril Fatface", "kalin"), F("Anton", "kalin", 400, BK), F("DM Serif Display", "boya", 400, { italik: true }), F("Courier Prime", "yuvarlak", 700), F("Rammetto One", "kalin")], [F("Rammetto One", "kalin"), F("Shrikhand", "kalin"), F("Special Elite", "boya"), F("Bungee", "kalin", 400, BK), F("Abril Fatface", "kalin"), F("Caveat Brush", "el")]],
        karisik: true, plakaRenk: [[8, 0], [9, 1], [10, 1], [11, 0], [8, 0]], malzeme: [10, 0, 0, 0], golge: [0, 0, 0, 0], ek: [0, 1, 0, 0], katman: { plakali: true, kelimeBirim: true, kelimeSirasi: true, plakaPay: 0.13, plakaPayY: 0.10, ara: 0.36, satirAra: 0.34 }, durus: [0, 0, 0.022, 0], durus2: [0.03, 0, 0, 0],
        giris: [[5, 0.26], [2, 0.5], [6, 0.35]], cikis: [[2, 0.22], [9, 0.28], [4, 0.45]], duzen: { merkez: 4, daginik: 3, basamak: 1, blok: 1 }, egim: 6, sus: ["yildiz", "kalp", "ok", "altcizgi", "cicek", "carpi"], tane: null, turler: 1, gren: 0.02, vinyet: 0.05, vurusK: 0.8, bol: 0.9 },
    defter: { kare: 12, oran: .8, isim: "Defter", koyu: false, kart: "polaroid", soz: /school|letter|draw|paper|\bkid|child|çocuk|mektup|okul|\bhome\b|write|little|simple|easy|friend|colou?r|renk|絵|手紙|学校/,
        uygun: (o, t) => 0.75 * o.a + 0.4 * o.v + 0.45 * (1 - o.e) + 0.1 - (o.phonk ? 0.7 : 0),
        renk(h1, h2, r) { const tahta = r() < 0.26, a = izin(h1, [[340, 30], [270, 330], [140, 200]]), sayfa = r()
            const c = tahta ? [renk(0.33, 0.045, izin(h2, [[150, 260]])), renk(0.40, 0.04, 200), renk(0.82, 0.11, a), renk(0.84, 0.08, 235), renk(0.91, 0.12, 95)] : [sayfa < 0.55 ? renk(0.975, 0.018, 90) : renk(0.955, 0.028, h1), renk(0.92, 0.03, 240), renk(0.77, 0.14, a), renk(0.73, 0.13, 250), renk(0.87, 0.15, 88)]
            const t = (L, C, h) => tahta ? renk(L + 0.36, C * 0.62, h) : renk(L, C, h); return { c: c, koyu: tahta, yazi: [t(0.52, 0.17, 262), t(0.60, 0.16, 250), "#ffffff", "#ffffff", "#000000", t(0.63, 0.20, a), t(0.70, 0.17, a + 25), t(0.60, 0.12, 155), t(0.80, 0.16, 85), t(0.68, 0.19, a), t(0.66, 0.15, 250), t(0.66, 0.15, 150)], cizgi: t(0.63, 0.20, a) } },
        yazilar: [[F("Caveat Brush", "el"), F("Gluten", "el", 800)], [F("Shantell Sans", "el", 800), F("Shantell Sans", "el", 800)], [F("Patrick Hand", "el", 400), F("Caveat Brush", "el")], [F("Mali", "el", 700), F("DynaPuff", "el", 600)]],
        malzeme: [4, 0, 0, 0], golge: [0, 0, 0, 0], ek: [0, 0, 0, 0], katman: {}, durus: [0, 0, 0.035, 0], durus2: [0.03, 0, 0, 0],
        giris: [[7, 0.4], [2, 0.5], [4, 0.5]], cikis: [[1, 0.26], [2, 0.24], [4, 0.5]], duzen: { merkez: 3.5, sol: 1.2, sag: 1, basamak: 1.4, daginik: 1.5 }, egim: 3, sus: ["altcizgi", "daire", "ok", "kalp", "yildiz", "cicek"], cizgisel: 0.75, tane: null, turler: 1, gren: 0.008, vinyet: 0, vurusK: 0.6, bol: 0.9 },
    piksel: { isim: "Piksel", koyu: true, kart: "pencere", soz: /game|error|404|digital|cyber|robot|comput|internet|online|pixel|8.?bit|electr|hack|login|virus|crash|system|code|program|ゲーム|電/,
        uygun: (o, t) => 0.55 * o.e + 0.45 * o.d + 0.35 * (1 - o.a) + (o.hyper ? 0.6 : 0) + (o.vocaloid ? 0.35 : 0) - 0.35,
        paletler: [["#6a5cff", "#ff8ad8", "#ffd1f3", "#7df0ff", "#fffbe0"], ["#2b6fff", "#7fd0ff", "#ffb3e6", "#ffd1f0", "#fffde0"], ["#1b1446", "#5b2a9e", "#ff5fc0", "#45e0ff", "#ffe98a"], ["#ff6f91", "#ffb88a", "#ffe9b8", "#9ff0d0", "#fffdf0"], ["#0f7a72", "#6fdcb0", "#d6ffd9", "#ffe27a", "#fffff0"], ["#7a2fd0", "#ff6fb0", "#ffc0a0", "#ffe27a", "#fff6e0"]],
        renk(h1, h2, r) { const c = enYakin(this.paletler.map(p => [p[0], p[1], p[1], p[3], p[4], p]), h1, r)[5], k = coz(c[0]), a = coz(c[1]); return { c: c, yazi: ["#ffffff", renk(0.95, 0.04, a.h), renk(0.28, 0.12, k.h), "#ffffff", renk(0.68, 0.22, a.h), renk(0.95, 0.13, 100), renk(0.90, 0.15, 90), renk(0.90, 0.07, a.h), renk(0.93, 0.14, 98), renk(0.72, 0.21, 355), c[3], "#ffffff"], cizgi: renk(0.28, 0.12, k.h) } },
        yazilar: [[F("Pixelify Sans", "piksel", 700), F("Press Start 2P", "piksel", 400, { olcek: 0.72 })], [F("Pixelify Sans", "piksel", 700), F("Pixelify Sans", "piksel", 700)], [F("VT323", "piksel", 400, { olcek: 1.15 }), F("Pixelify Sans", "piksel", 700)], [F("Pixelify Sans", "piksel", 600), F("Jacquard 24", "piksel", 400, { olcek: 1.3 })]],
        malzeme: [0, 0.05, 0, 0], golge: [0.065, 0.065, 0, 1], ek: [0, 0, 0, 0], katman: { konturlu: true, golgeli: true }, durus: [0, 0.02, 0, 0], durus2: [0.03, 0, 0, 0],
        giris: [[3, 0.12], [2, 0.4], [9, 0.3], [4, 0.45]], cikis: [[8, 0.26], [2, 0.2], [3, 0.4]], duzen: { merkez: 3.5, blok: 1.4, sol: 1, basamak: 1.4, tek: 1 }, egim: 0, sus: ["pikselkalp", "pikselyildiz", "imlec"], tane: [["pikselkalp", "pikselyildiz"], 14, [0.016, 0.036], [0, -0.04, 0.012, 0], [0, 0.4, 0.9, 0.4]], turler: 1, gren: 0, vinyet: 0.04, vurusK: 1, bol: 1, tarama: 0.25 },
    manga: { isim: "Manga", koyu: false, kart: "panel", soz: /fight|\brun\b|hero|power|monster|\bkill|\bwar\b|battle|savaş|anime|\bop\b|kick|attack|punch|rage|強|戦|走/,
        uygun: (o, t) => 0.95 * o.e + (o.t > 150 ? 0.25 : 0) + (o.ja ? 0.5 : 0) + (o.phonk ? 0.25 : 0) - 0.3 * o.a - 0.35,
        renk(h1, h2, r) { h1 = izin(h1, [[340, 100], [130, 335]]); const c = [renk(0.16, 0.025, h1), renk(0.28, 0.03, h1), renk(0.66, 0.225, h1), renk(0.88, 0.17, Math.abs(fark(h1, 95)) < 40 ? h1 + 160 : 95), "#fffefa"]
            return { c: c, yazi: ["#ffffff", renk(0.90, 0.10, h1), renk(0.13, 0.02, h1), "#ffffff", renk(0.62, 0.23, h1), c[3], renk(0.78, 0.19, h1 + 25), renk(0.95, 0.02, h1), c[3], c[2], "#ffffff", c[3]], cizgi: c[2] } },
        yazilar: [[F("Bangers", "kalin", 400, { harfAra: 0.02 }), F("Bangers", "kalin", 400, { harfAra: 0.02 })], [F("Dela Gothic One", "kalin"), F("Bangers", "kalin", 400, { olcek: 1.15 })], [F("Anton", "kalin", 400, { italik: true, buyuk: true }), F("Rammetto One", "boya")], [F("Rammetto One", "boya"), F("Potta One", "boya")]],
        malzeme: [7, 0.066, 0, 0], golge: [0, 0, 0, 0], ek: [0.10, 0, 0.7, 0.7], katman: { konturlu: true }, durus: [0, 0, 0, 0.012], durus2: [0.06, 0, 0, 0],
        giris: [[5, 0.2], [12, 0.24], [6, 0.26]], cikis: [[5, 0.2], [9, 0.22], [2, 0.18]], duzen: { merkez: 2.6, blok: 3, basamak: 1.6, daginik: 1, tek: 2, dikey: 1.4 }, egim: 5, sus: ["parla", "simsek", "sivriyildiz"], tane: null, turler: 1, gren: 0.012, vinyet: 0, vurusK: 1.5, bol: 1, sars: 1 },
    sentez: { isim: "Sentez dalga", koyu: true, kart: "ekran", soz: /drive|driving|neon|retro|\b80|wave|miami|\bcar\b|highway|speed|future|electric|phonk|drift|night|synth|race|araba|chrome/,
        uygun: (o, t) => 0.5 * o.e + 0.45 * o.d + 0.25 * (1 - o.a) + (o.phonk ? 0.6 : 0) + 0.25 * o.i + (Math.abs(fark(t.h1, 320)) < 45 && !t.gri ? 0.2 : 0) - 0.25,
        paletler: [["#0b0524", "#3a0f6b", "#ff3fa4", "#ffb03a", "#66e0ff"], ["#04101f", "#0d3a5c", "#22d3c5", "#ff7a59", "#8be9ff"], ["#12021f", "#4a0a4a", "#ff4f6d", "#ffd166", "#b388ff"], ["#020b1c", "#123a8c", "#3fa0ff", "#ff5fd2", "#a6f0ff"], ["#140318", "#5a0f3c", "#ff2e63", "#ff9a3c", "#7afcff"], ["#06140f", "#0f4a3a", "#2ee6a0", "#f7e25a", "#a0fff0"], ["#0a0620", "#2a1470", "#8a5cff", "#ff7ad0", "#8df5ff"]],
        renk(h1, h2, r) { const c = enYakin(this.paletler, h1, r), a = coz(c[2]), b = coz(c[4]); return { c: c, yazi: [renk(0.82, 0.12, b.h), renk(0.70, 0.22, a.h), renk(0.14, 0.07, coz(c[0]).h), c[2], "#000000", renk(0.88, 0.13, 85), renk(0.68, 0.23, a.h), renk(0.85, 0.10, b.h), c[4], c[2], c[3], "#ffffff"], cizgi: c[4] } },
        yazilar: [[F("Audiowide", "kalin"), F("Audiowide", "kalin")], [F("Bungee", "kalin", 400, BK), F("Kaushan Script", "boya", 400, B)], [F("Anton", "kalin", 400, { italik: true, buyuk: true, harfAra: 0.03 }), F("Pacifico", "boya", 400, B)], [F("Audiowide", "kalin", 400, BK), F("Monoton", "kalin", 400, { olcek: 1.1 })]],
        malzeme: [2, 0.028, 0.85, 0.28], golge: [0, 0, 0, 0], ek: [0, 0, 0, 0], katman: { konturlu: true, parlak: true }, durus: [0.006, 0, 0, 0], durus2: [0.04, 0, 0, 0],
        giris: [[9, 0.28], [12, 0.3], [5, 0.26]], cikis: [[8, 0.24], [5, 0.26], [9, 0.24]], duzen: { merkez: 4, blok: 2, basamak: 1, tek: 1.4 }, egim: 0, sus: ["simsek", "ucgen", "yildiz", "pirilti"], tane: [["pirilti", "ucgen", "carpi"], 16, [0.010, 0.030], [0, -0.03, 0.01, 0.4], [0, 0.5, 0.65, 0.6]], turler: 1, gren: 0.03, vinyet: 0.12, vurusK: 1.3, bol: 0.7, tarama: 0.8, ayri: 0.0022, sars: 0.6 },
    neon: { isim: "Neon tabela", koyu: true, kart: "tabela", soz: /city|night|club|light|party|dance|downtown|street|\bbar\b|drunk|gece|şehir|sokak|dans|drink|neon|sign|街|踊/,
        uygun: (o, t) => 0.65 * o.d + 0.25 * (1 - o.v) + 0.25 * o.e + (t.acik < 0.42 ? 0.2 : 0) - 0.15,
        renk(h1, h2, r) { h1 = izin(h1, [[330, 60], [140, 325]]); h2 = Math.abs(fark(h1, h2)) < 50 ? h1 + (r() < 0.5 ? 160 : -140) : h2; const c = [renk(0.15, 0.022, h1), renk(0.24, 0.04, h1), renk(0.71, 0.225, h1), renk(0.82, 0.145, h2), renk(0.94, 0.05, h1)]
            return { c: c, yazi: [c[2], c[2], "#000000", c[2], "#000000", c[3], c[3], renk(0.80, 0.10, h1), renk(0.88, 0.15, 92), c[2], c[3], "#ffffff"], cizgi: c[3] } },
        yazilar: [[F("Tilt Neon", "yuvarlak"), F("Pacifico", "yuvarlak", 400, B)], [F("Comfortaa", "yuvarlak", 600, K), F("Sacramento", "yuvarlak", 400, Object.assign({ olcek: 1.4 }, KB))], [F("Tilt Neon", "yuvarlak", 400, BK), F("Kaushan Script", "yuvarlak", 400, B)], [F("Tilt Neon", "yuvarlak"), F("Monoton", "kalin", 400, {})]],
        malzeme: [3, 0, 1.0, 0.29], golge: [0.03, 0.05, 0.06, 0.5], ek: [0, 0, 0, 0], katman: { parlak: true, golgeli: true }, durus: [0, 0, 0, 0], durus2: [0, 0, 0.16, 0],
        giris: [[10, 0.34]], cikis: [[7, 0.3], [1, 0.24], [8, 0.24]], duzen: { merkez: 4, sol: 1, sag: 1, basamak: 1.6 }, egim: 0, sus: ["kalp", "ok", "yildiz", "simsek", "halka"], cizgisel: 0.4, tane: null, turler: 1, gren: 0.022, vinyet: 0.10, vurusK: 0.7, bol: 0.5 },
    sinema: { isim: "Sinema", koyu: true, kart: "film", soz: /movie|scene|\blife\b|time|forever|\bend\b|once|film|hayat|zaman|\bson\b|\bus\b|glimpse|history|yeniden|always|world|映画|人生/,
        uygun: (o, t) => 0.6 * o.a + 0.55 * (1 - o.e) + 0.35 * (1 - o.v) + (t.gri ? 0.25 : 0) - (o.phonk ? 0.3 : 0),
        renk(h1, h2, r) { const tur = Math.floor(r() * 4), c = tur === 0 ? [renk(0.14, 0.02, 230), renk(0.24, 0.02, 60), renk(0.77, 0.10, 62), renk(0.62, 0.08, 220), renk(0.965, 0.03, 80)] : tur === 1 ? [renk(0.14, 0.015, 150), renk(0.24, 0.02, 90), renk(0.80, 0.10, 95), renk(0.60, 0.06, 165), renk(0.96, 0.03, 95)] : tur === 2 ? [renk(0.13, 0, 0), renk(0.24, 0, 0), renk(0.78, 0.02, 80), renk(0.60, 0.01, 250), renk(0.96, 0.01, 90)] : [renk(0.15, 0.04, 300), renk(0.25, 0.04, 320), renk(0.80, 0.11, 50), renk(0.60, 0.10, 290), renk(0.96, 0.03, 60)]
            return { c: c, yazi: ["#fffaf0", renk(0.94, 0.03, 80), "#000000", c[2], "#000000", renk(0.93, 0.07, 88), renk(0.86, 0.11, coz(c[2]).h), renk(0.82, 0.03, 80), "#fffaf0", c[2], c[3], "#ffffff"], cizgi: "#fffaf0" } },
        yazilar: [[F("Instrument Serif", "el", 400), F("Instrument Serif", "el", 400, { italik: true })], [F("Playfair Display", "el", 600, KI), F("Playfair Display", "el", 800, KI)], [F("Courier Prime", "el", 700, K), F("Instrument Serif", "el", 400, KI)], [F("Anton", "kalin", 400, { buyuk: true, harfAra: 0.06, olcek: 0.8 }), F("Instrument Serif", "el", 400, Object.assign({ olcek: 1.2 }, KI))]],
        malzeme: [0, 0, 0.35, 0.29], golge: [0, 0.02, 0.27, 0.78], ek: [0, 0, 0, 0], katman: { parlak: true, golgeli: true }, durus: [0.008, 0, 0, 0], durus2: [0.012, 0, 0, 0],
        giris: [[1, 0.8], [3, 0.12], [7, 0.45]], cikis: [[1, 0.4], [7, 0.5]], duzen: { merkez: 3.4, alt: 1.6, sol: 1.2, sag: 1.2, dikey: 1 }, egim: 0, sus: ["pirilti"], tane: [["nokta"], 26, [0.003, 0.010], [0.008, -0.010, 0.02, 0], [0, 0.2, 0.55, 0.8]], turler: 1, gren: 0.05, vinyet: 0.20, vurusK: 0.35, bol: 0.12, bant: true, kapakZemin: true },
    deniz: { isim: "Denizin altı", koyu: true, kart: "baloncuk", soz: /\bsea\b|ocean|water|wave|deep|swim|fish|beach|mermaid|deniz|\bsu\b|dalga|drown|river|blue|float|under|海|水|波|泳/,
        uygun: (o, t) => 0.25 * (1 - o.e) + 0.25 * o.v + 0.2 * o.d + (Math.abs(fark(t.h1, 215)) < 42 && !t.gri ? 0.55 : 0) + 0.1,
        renk(h1, h2, r) { h1 = izin(h1, [[180, 290]]); h2 = izin(h2, [[320, 60]]); const c = [renk(0.25, 0.07, h1 + 12), renk(0.53, 0.10, h1 - 12), renk(0.84, 0.11, h1 - 28), renk(0.80, 0.125, h2), renk(0.96, 0.04, h1 - 30)]
            return { c: c, yazi: ["#ffffff", renk(0.90, 0.07, h1 - 20), renk(0.27, 0.08, h1 + 10), renk(0.86, 0.10, h1 - 25), renk(0.20, 0.07, h1 + 12), renk(0.90, 0.09, h2), renk(0.78, 0.15, h2), renk(0.85, 0.07, h1), "#ffffff", renk(0.80, 0.14, h2), renk(0.88, 0.10, h1 - 28), renk(0.92, 0.10, 95)], cizgi: renk(0.92, 0.06, h1 - 20) } },
        yazilar: [[F("Comfortaa", "yuvarlak", 700), F("Pacifico", "yuvarlak", 400, B)], [F("Baloo 2", "yuvarlak", 700), F("Cherry Bomb One", "yuvarlak")], [F("Quicksand", "yuvarlak", 700), F("Fraunces", "yuvarlak", 700, { italik: true })], [F("Mali", "yuvarlak", 700), F("Rubik Bubbles", "yuvarlak")]],
        malzeme: [1, 0.03, 0.55, 0.28], golge: [0, 0.04, 0.10, 0.35], ek: [0, 0, 0, 0], katman: { konturlu: true, parlak: true, golgeli: true }, durus: [0.03, 0.035, 0, 0], durus2: [0.03, 0.02, 0, 0],
        giris: [[11, 0.7], [2, 0.6], [1, 0.6]], cikis: [[10, 0.5], [1, 0.35], [2, 0.3]], duzen: { merkez: 4, basamak: 1.6, sol: 1, sag: 1, daginik: 1 }, egim: 2, sus: ["kabarcik", "balik", "yildiz", "dalga"], tane: [["kabarcik", "halka"], 24, [0.010, 0.040], [0.004, -0.06, 0.03, 0], [0, 0.3, 0.6, 0.1]], tane2: 1, turler: 1, gren: 0.012, vinyet: 0.10, vurusK: 0.6, bol: 0.6 },
    karanlik: { oran: 0.8, isim: "Karanlık", koyu: true, kart: "fotokopi", soz: /dead|death|hell|blood|devil|dark|pain|hate|broken|black|ghost|karanlık|ölüm|\bkan\b|\bacı|siyah|kill|demon|\bdie\b|grave|scar|sin\b|lost|abyss|slowed|死|闇|黒|血/,
        uygun: (o, t) => 0.35 * o.e + 0.75 * (1 - o.v) + (o.m === 0 ? 0.12 : 0) + (t.acik < 0.3 ? 0.35 : 0) + (o.phonk ? 0.35 : 0) + (t.gri ? 0.2 : 0) - 0.15 * o.a - 0.1,
        renk(h1, h2, r) { const h = r() < 0.4 ? 22 : izin(h1, [[340, 35], [125, 155], [195, 325], [100, 115]]), c = [renk(0.11, 0.015, h), renk(0.21, 0.055, h), renk(0.53, 0.215, h), renk(0.55, 0.02, h), renk(0.93, 0.015, h)]
            return { c: c, yazi: [renk(0.955, 0.01, h), renk(0.80, 0.02, h), "#070506", renk(0.55, 0.20, h), "#000000", renk(0.62, 0.235, h), renk(0.48, 0.20, h), renk(0.70, 0.03, h), renk(0.92, 0.01, h), renk(0.58, 0.22, h), renk(0.35, 0.02, h), "#ffffff"], cizgi: renk(0.60, 0.22, h) } },
        yazilar: [[F("Pirata One", "boya"), F("Grenze Gotisch", "boya", 800)], [F("Rubik Dirt", "kalin"), F("Rubik Wet Paint", "kalin")], [F("Special Elite", "boya", 400, K), F("Pirata One", "boya", 400, { olcek: 1.25 })], [F("Anton", "kalin", 400, BK), F("Rubik Dirt", "kalin", 400, BK)], [F("Grenze Gotisch", "boya", 700), F("Rubik Wet Paint", "kalin")]],
        malzeme: [10, 0.035, 0.35, 0.26], golge: [0.04, 0.05, 0.02, 0.85], ek: [0, 0, 0, 0], katman: { konturlu: true, golgeli: true, parlak: true }, durus: [0, 0, 0.012, 0.012], durus2: [0.04, 0, 0, 0],
        giris: [[9, 0.26], [5, 0.22], [3, 0.1]], cikis: [[8, 0.22], [7, 0.3], [3, 0.35]], duzen: { merkez: 3, blok: 2, daginik: 1.4, basamak: 1, tek: 1.6 }, egim: 4, sus: ["carpi", "kirikkalp", "yarasa", "sivriyildiz", "damla"], tane: null, turler: 2, gren: 0.045, vinyet: 0.18, vurusK: 1.3, bol: 0.6, ayri: 0.0015, sars: 1, kapakZemin: true },
    masal: { oran: 0.6, isim: "Masal", koyu: false, kart: "madalyon", soz: /princess|queen|doll|\brose|angel|ribbon|ballet|lace|\blove\b|beautiful|\bgirl|prenses|\bgül|melek|\başk|kraliçe|darling|\bdear\b|swan|diamond|pretty|lana|barbie|姫|薔薇|天使/,
        uygun: (o, t) => 0.25 * o.v + 0.6 * (1 - o.e) + 0.4 * o.a - (o.phonk ? 0.6 : 0) + (Math.abs(fark(t.h1, 0)) < 40 && !t.gri && t.acik > 0.5 ? 0.45 : 0),
        renk(h1, h2, r) { h1 = izin(h1, [[325, 30], [250, 310], [70, 92]]); h2 = izin(h2, [[250, 330], [340, 30]]); const koyu = r() < 0.24, c = koyu ? [renk(0.33, 0.125, h1), renk(0.46, 0.15, h1 + 3), renk(0.25, 0.09, h1), renk(0.78, 0.10, 80), renk(0.90, 0.05, h1)] : [renk(0.90, 0.050, h1), renk(0.962, 0.02, h1), renk(0.745, 0.115, h1), renk(0.82, 0.08, h2), renk(0.99, 0.01, 80)]
            return { c: c, koyu: koyu, yazi: koyu ? [renk(0.97, 0.02, 85), renk(0.90, 0.06, 85), renk(0.24, 0.09, h1), renk(0.85, 0.08, 85), renk(0.14, 0.06, h1), renk(0.93, 0.09, 88), renk(0.78, 0.12, 78), renk(0.88, 0.05, h1), renk(0.90, 0.09, 88), "#ffffff", renk(0.85, 0.07, h1), renk(0.80, 0.12, 78)] : [renk(0.62, 0.15, h1), renk(0.50, 0.15, h1 + 4), "#ffffff", "#ffffff", renk(0.52, 0.12, h1), renk(0.58, 0.18, h1), renk(0.44, 0.15, h1 + 6), renk(0.64, 0.10, h1), renk(0.78, 0.12, h1), renk(0.70, 0.15, h1), renk(0.80, 0.09, h2), renk(0.86, 0.09, 85)], cizgi: koyu ? renk(0.9, 0.09, 88) : renk(0.60, 0.15, h1) } },
        yazilar: [[F("Instrument Serif", "el", 400, KI), F("Great Vibes", "el", 400, Object.assign({ olcek: 1.35 }, B))], [F("Fraunces", "el", 500, KI), F("Parisienne", "el", 400, Object.assign({ olcek: 1.2 }, B))], [F("Dancing Script", "el", 700, KB), F("Great Vibes", "el", 400, Object.assign({ olcek: 1.25 }, B))], [F("DM Serif Display", "el", 400, KI), F("Sacramento", "el", 400, Object.assign({ olcek: 1.45 }, KB))]],
        malzeme: [5, 0.035, 0.42, 0.29], golge: [0, 0.03, 0.08, 0.30], ek: [0, 0, 0, 0], katman: { konturlu: true, parlak: true, golgeli: true }, durus: [0.016, 0, 0, 0], durus2: [0.022, 0, 0, 0],
        giris: [[7, 0.4], [1, 0.6], [11, 0.6]], cikis: [[10, 0.42], [1, 0.32], [7, 0.4]], duzen: { merkez: 4.5, basamak: 1.4, sol: 0.8, sag: 0.8 }, egim: 0, sus: ["fiyonk", "kalp", "pirilti", "cicek", "tac"], tane: [["pirilti", "kalp"], 22, [0.008, 0.026], [0.003, -0.016, 0.02, 0.2], [0, 0.4, 0.85, 1]], turler: 1, gren: 0.010, vinyet: 0.06, vurusK: 0.5, bol: 0.8, orta: [0.2, 0.6] },
    retro: { isim: "70'ler", koyu: false, kart: "plak", soz: /disco|funk|groove|boogie|sunshine|happy|dance|\b70|good|smile|nation|vintage|shake|\bparty|caramell|dansen|mutlu|oyna/,
        uygun: (o, t) => 0.8 * o.v + 0.55 * o.d + (Math.abs(fark(t.h1, 60)) < 45 && !t.gri ? 0.3 : 0) - 0.3,
        renk(h1, h2, r) { h1 = izin(h1, [[340, 75], [140, 325]]); h2 = Math.abs(fark(h1, h2)) < 70 ? h1 + 145 : h2; const c = [renk(0.66, 0.17, h1), renk(0.80, 0.13, h1 + 36), renk(0.52, 0.08, h2), renk(0.92, 0.05, 88), renk(0.965, 0.03, 88)]
            return { c: c, yazi: [renk(0.88, 0.14, h1 + 48), renk(0.80, 0.15, h1 + 36), renk(0.975, 0.025, 88), "#ffffff", renk(0.29, 0.08, h1), renk(0.38, 0.11, h2), renk(0.29, 0.09, h2), renk(0.40, 0.10, h1), renk(0.80, 0.15, h1 + 34), renk(0.72, 0.18, h1 + 14), renk(0.62, 0.19, h1 - 2), renk(0.50, 0.15, h1 - 14)], cizgi: renk(0.29, 0.08, h1) } },
        yazilar: [[F("Shrikhand", "boya"), F("Shrikhand", "boya")], [F("Rammetto One", "boya"), F("Shrikhand", "boya")], [F("Cherry Bomb One", "yuvarlak"), F("Shrikhand", "boya")], [F("Baloo 2", "yuvarlak", 800), F("Pacifico", "yuvarlak", 400, B)]],
        malzeme: [9, 0.058, 0, 0], golge: [0, 0, 0, 0], ek: [0.15, 0, 0.55, 0.83], katman: { konturlu: true }, durus: [0, 0.02, 0, 0], durus2: [0.05, 0.03, 0, 0],
        giris: [[8, 0.42], [4, 0.5], [2, 0.5]], cikis: [[9, 0.26], [2, 0.24], [4, 0.5]], duzen: { merkez: 3.4, blok: 2, basamak: 1.6, daginik: 1 }, egim: 2, sus: ["papatya", "gunes", "yildiz", "kalp"], tane: null, turler: 1, gren: 0.02, vinyet: 0.02, vurusK: 1, bol: 0.8 },
}
export const ADLAR = Object.keys(DUNYALAR)
// dünyaların dengesi: kitaplıktaki şarkılar üzerinde ayarlandı, hiçbiri öbürlerini boğmasın
const PAY = { seker: -0.46, gokyuzu: 0.11, yildiz: 0.40, yagmur: 0.10, kolaj: -0.16, defter: 0.25, piksel: -0.12, manga: 0.17, sentez: -0.32, neon: 0.08, sinema: 0.04, deniz: 0.31, karanlik: -0.56, masal: 0.28, retro: -0.13 }

// şarkının özellikleri (hepsi 0-1) ve adından tür ipuçları
function ozellik(oz, sarki, dil) {
    const o = oz || {}, n = (x, v) => typeof x === "number" && isFinite(x) ? x : v, ad = (sarki.ad + " " + sarki.sanatci).toLowerCase(), r = { e: n(o.e, 0.55), v: n(o.v, 0.45), a: n(o.a, 0.3), d: n(o.d, 0.55), t: n(o.t, 118), s: n(o.s, 0.05), i: n(o.i, 0), m: n(o.m, 1) }
    r.ja = dil === "ja" || /[\u3040-\u30ff]/.test(sarki.ad); r.phonk = /phonk|funk\b|montagem|hardtekk|tekk|slowed|sped up|ultra|super slowed/.test(ad) && r.i > 0.2 || r.i > 0.6 && r.e > 0.7; r.vocaloid = /miku|初音|kagamine|鏡音|vocaloid|\bgumi\b|kasane|teto|重音/.test(ad); r.hyper = /hyper|crash|100 gecs|glaive|nightcore|elyotto|rave|digital/.test(ad) || r.d > 0.6 && r.e > 0.75 && r.t > 150; return r
}
// secenek: {kedi, son: [son kullanılan dünyalar], dunya: zorla, tohum: yeniden karıştırma sayısı}
export function yap(v, sarki, plan, palet, secenek) {
    const sc = secenek || {}, ek = sc.tohum ? "/" + sc.tohum : "", r = Soz.rnd(Soz.kar(sarki.uri + ek)), t = tonlar(palet, Soz.rnd(Soz.kar(sarki.uri + "renk" + ek))), o = ozellik(v.oz, sarki, plan.dil), metin = (sarki.ad + " " + sarki.ad + " ").toLowerCase(), govde = plan.metin || ""
    const puan = {}; for (const ad of ADLAR) {
        const d = DUNYALAR[ad]; let p = d.uygun(o, t) + (PAY[ad] || 0) + (Soz.rnd(Soz.kar(sarki.uri + ad + ek))() - 0.5) * (sc.tohum ? 1.5 : 0.4); if (d.soz.test(metin)) p += 0.75
        if (govde) { const m = govde.match(new RegExp(d.soz.source, "g")); if (m) p += Math.min(0.55, m.length * 220 / govde.length * 0.12) } const y = (sc.son || []).indexOf(ad); if (y >= 0) p -= [0.9, 0.55, 0.35, 0.2][Math.min(3, y)]; puan[ad] = p
    }
    const ad = DUNYALAR[sc.dunya] ? sc.dunya : ADLAR.reduce((a, b) => puan[b] > puan[a] ? b : a), d = DUNYALAR[ad]; for (let i = 0; i < 3; i++) r()
    const R = d.renk(t.h1, t.h2, r), y = d.yazilar[Math.floor(r() * d.yazilar.length)], kart = d.kart
    const tema = { ad: ad, isim: d.isim, d: d, c: R.c, yazi: R.yazi, cizgi: R.cizgi, koyu: R.koyu !== undefined ? R.koyu : d.koyu, s: Math.round(r() * 1000) / 1000, tur: Math.floor(r() * (d.turler || 1)), yazilar: y, kart: kart, kedi: !!sc.kedi, dil: plan.dil, o: o, tohum: sc.tohum || 0, puan: puan, sekil: Math.floor(r() * 2) }
    // süsler: şarkının sözlerinde en çok geçen konular da katılır
    const say = {}; for (const e of plan.ekranlar) if (e.konu) for (const s of e.konu.s) say[s] = (say[s] || 0) + 1
    const cok = Object.keys(say).sort((a, b) => say[b] - say[a]).slice(0, 2), piksel = ad === "piksel" ? { kalp: "pikselkalp", yildiz: "pikselyildiz", pirilti: "pikselyildiz" } : {}
    tema.sus = d.sus.concat(cok.map(s => piksel[s] || s)).filter((x, i, l) => l.indexOf(x) === i); if (sc.kedi) tema.sus = tema.sus.concat(["pati", "pati", "kedi", "balik"]); tema.piksel = piksel
    if (d.tane) { const sk = d.tane[0].slice(); if (sc.kedi) sk.push("pati"); tema.tane = { sekiller: sk, adet: d.tane[1], boy: d.tane[2], durus: d.tane[3], durus2: d.tane[4] } }
    return tema
}

// ---------- ekran başına yazı verisi ----------
function secim(r, tablo) { let t = 0; for (const k in tablo) t += tablo[k]; let x = r() * t; for (const k in tablo) { x -= tablo[k]; if (x <= 0) return k } return "merkez" }
const ALAN = { merkez: [0.07, 0.13, 0.86, 0.74], blok: [0.08, 0.10, 0.84, 0.80], daginik: [0.09, 0.15, 0.82, 0.70], tek: [0.08, 0.16, 0.84, 0.68], sol: [0.07, 0.14, 0.60, 0.72], sag: [0.33, 0.14, 0.60, 0.72], basamak: [0.07, 0.13, 0.86, 0.74], alt: [0.08, 0.56, 0.84, 0.32], dikey: [0.16, 0.08, 0.68, 0.84] }
function stil(tema, giris, cikis, ek) { const d = tema.d; return Object.assign({ anim: [giris[0], cikis[0], giris[1], cikis[1]], durus: d.durus, durus2: d.durus2, malzeme: d.malzeme, golge: d.golge, ek: d.ek, renkler: tema.yazi }, ek || {}) }
export function ekranVeri(tema, plan, e, en, boy) {
    const d = tema.d, r = Soz.rnd(e.tohum + tema.tohum * 7919 + 11), n = e.kel.length, onde = 0.07, cjk = n && /[\u3040-\u30ff\u3400-\u9fff]/.test(e.kel[0].y), sure = e.cikis - e.bas
    let duzen = secim(r, d.duzen), alan, g = d.giris[Math.floor(r() * d.giris.length)], c = d.cikis[Math.floor(r() * d.cikis.length)]; const gen = e.kel.reduce((a, w) => a + w.g + 1, 0)
    if (duzen === "dikey" && !cjk) duzen = "merkez"; if (duzen === "tek" && (n < 2 || n > 5 || sure / n < 0.17 || sure / n > 0.75 || tema.o.e < 0.55)) duzen = "merkez"
    if (duzen === "blok" && (n < 2 || gen > 34)) duzen = "merkez"; if ((duzen === "sol" || duzen === "sag") && gen < 9) duzen = "merkez"; if (duzen === "basamak" && n < 3) duzen = "daginik" in d.duzen ? "daginik" : "merkez"; if (duzen === "alt" && gen < 14) duzen = "merkez"
    let enBuyuk = n === 1 ? 0.40 : gen < 12 ? 0.36 : gen < 22 ? 0.30 : 0.25
    if (e.tip === "tek") duzen = "tek"; else if (e.tip === "tekrar") duzen = "merkez"; else if (e.tip === "baslik") duzen = n > 1 && gen < 30 ? "blok" : "merkez"; else if (e.tip === "sanatci") duzen = "merkez"
    alan = ALAN[duzen]; if (e.tip === "tanitim") { alan = [0.47, 0.20, 0.46, 0.56]; duzen = "sol"; enBuyuk = 0.24 } if (d.bant && duzen !== "alt") alan = [alan[0], Math.max(alan[1], 0.17), alan[2], Math.min(alan[3], 0.66)]; if (d.bant && duzen === "alt") alan = [0.10, 0.52, 0.80, 0.31]; if (d.orta) alan = [alan[0] + 0.02, Math.max(alan[1], d.orta[0]), alan[2] - 0.04, d.orta[1]]
    // çıkış süresi ekran kısaysa kısalır; hızlı satırda giriş de hızlanır
    const hizli = sinirla(sure / 1.1, 0.45, 1), gs = [g[0], g[1] * hizli], cs = [c[0], Math.min(c[1], Math.max(0.14, sure * 0.25))], kel = []; const roller = tema.yazilar.slice(); const HERO = roller.length > 2 ? 1 : 1
    for (let i = 0; i < n; i++) {
        const w = e.kel[i], v = i === e.v ? 1 : 0, k = { y: w.y, t: Math.max(0, w.t - e.bas - onde), s: Math.max(0.05, w.s - e.bas - onde), v: v, renk: w.geri ? 7 : v ? 1 : 0, rol: v ? HERO : 0, olcek: w.geri ? 0.62 : v ? 1.22 : 1 }
        if (d.karisik) { k.rol = Math.floor(r() * roller.length); const p = v ? [9, 1] : d.plakaRenk[Math.floor(r() * d.plakaRenk.length)]; k.plaka = p[0]; k.renk = p[1]; k.olcek = v ? 1.3 : 0.85 + r() * 0.35 }
        if (duzen === "tek") { k.son = i + 1 < n ? e.kel[i + 1].t - e.bas - 0.10 : sure; if (!d.karisik) k.renk = v ? 1 : 0; cs[1] = Math.min(cs[1], 0.13); gs[1] = Math.min(gs[1], 0.26) }
        kel.push(k)
    }
    if (duzen === "tek" && [1, 7, 10].indexOf(cs[0]) >= 0) cs[0] = 2
    // başlık sahnelerinde altta sanatçı adı
    const sus = susler(tema, e, kel, r, duzen, sure)
    const kt = d.katman, veri = { en: en, boy: boy, tohum: e.tohum % 65521, dil: tema.dil, alan: alan, duzen: duzen, yayilma: kt.parlak ? 0.3 : 0.24, ara: kt.ara || (cjk ? 0.12 : 0.27), satirAra: kt.satirAra || 0.2, enBuyuk: enBuyuk, egim: duzen === "blok" ? 0 : d.egim * (duzen === "daginik" ? 1.6 : 1), yazilar: roller, kelimeler: kel, cikis: sure, basamak: 0.6, orta: 0, susler: sus,
        golgeli: !!kt.golgeli, parlak: !!kt.parlak, konturlu: !!kt.konturlu, plakali: !!kt.plakali, kelimeBirim: !!kt.kelimeBirim, kelimeSirasi: !!kt.kelimeSirasi, plakaPay: kt.plakaPay || 0.14, plakaPayY: kt.plakaPayY || 0.1, cikisAra: Math.min(0.12, sure * 0.12) }
    return { veri: veri, stil: stil(tema, gs, cs) }
}
function susler(tema, e, kel, r, duzen, sure) {
    const d = tema.d, l = [], sus = tema.sus, sec = () => sus[Math.floor(r() * sus.length)], renkler = [8, 9, 10, 11], hk = e.v >= 0 ? e.v : kel.length - 1, dolu = kel.length > 0
    const kon = e.konu ? e.konu.s.map(s => tema.piksel[s] || s) : null; const bk = kon ? e.konu.k : hk
    if (dolu && (kon || r() < 0.55 * d.bol)) l.push({ tur: "patlama", sekiller: kon ? kon.concat(kon, ["pirilti"]).map(s => tema.piksel[s] || s) : [sec(), sec()], kelime: bk, adet: kon ? 16 : 9, boy: [0.10, kon ? 0.34 : 0.24], renkler: renkler, t: kel[bk].t + 0.05 })
    const cz = d.cizgisel || 0.22; if (dolu && duzen !== "tek" && !d.katman.plakali && r() < cz * (kel.length > 1 ? 1 : 0.6)) l.push(r() < 0.65 || kel[hk].y.length > 9 ? { tur: "yapisik", sekiller: ["altcizgi"], kelime: hk, yer: [0, 1.32], genis: 1.12, yassi: 0.55, aci: -2 + r() * 4, renkler: [9], t: kel[hk].t + 0.18 } : { tur: "yapisik", sekiller: ["daire"], kelime: hk, yer: [0, 0.04], genis: 1.42, yassi: 0.52, aci: -4 + r() * 8, renkler: [9], t: kel[hk].t + 0.18 })
    if (dolu && duzen !== "tek" && r() < 0.62 * d.bol) l.push({ tur: "yapisik", sekiller: [kon ? kon[0] : sec()].map(s => ["altcizgi", "daire", "dalga", "serit"].indexOf(s) >= 0 ? "yildiz" : s), kelime: hk, yer: [r() < 0.5 ? -1.12 : 1.12, -1.0], boy: [0.42, 0.62], aci: -22 + r() * 44, renkler: [renkler[Math.floor(r() * 4)]], t: kel[hk].t + 0.22 })
    if (d.sus.indexOf("pirilti") >= 0 || tema.sus.indexOf("pirilti") >= 0) l.push({ tur: "pirilti", sekiller: ["pirilti"], adet: 7, boy: [0.02, 0.055], renkler: [8, 11], t: dolu ? kel[0].t + 0.1 : 0.1 })
    if (!dolu || e.ara) l.push({ tur: "patlama", sekiller: [sec(), sec(), sec()], adet: 14, boy: [0.03, 0.085], renkler: renkler, t: 0.08 })
    return l
}
// uçuşan tanecikler (dünyaya göre sürekli)
export function taneVeri(tema, en, boy, onde) { const t = tema.tane; return { en: en, boy: boy, tohum: Math.floor(tema.s * 1000) + (onde ? 77 : 5), yayilma: 0.12, konturlu: !!tema.d.katman.konturlu && tema.ad === "seker", susler: [{ tur: "tane", sekiller: t.sekiller, adet: onde ? Math.ceil(t.adet * 0.22) : t.adet, boy: onde ? [t.boy[1] * 1.3, t.boy[1] * 2.4] : t.boy, renkler: [8, 9, 10, 11] }] } }
export function taneStil(tema, onde) { const t = tema.tane, d2 = t.durus2.slice(); if (onde) d2[2] *= 0.75; return { durus: onde ? t.durus.map((x, i) => i < 2 ? x * 1.9 : x) : t.durus, durus2: d2, malzeme: [tema.ad === "seker" ? 1 : tema.ad === "defter" ? 4 : 0, 0.07, 0, 0], golge: [0, 0, 0, 0], ek: [0, 0, 0, 0], renkler: tema.yazi } }
// başlık sahnelerinde küçük alt yazı (sanatçı ya da şarkı adı)
export function altVeri(tema, plan, e, metin, en, boy, ust) {
    const d = tema.d, kel = Soz.kelimele(metin, null, tema.dil).slice(0, 8), al = ust.alan, r = Soz.rnd(e.tohum + 5), t0 = 0.25, kt = d.katman, f = Object.assign({}, tema.yazilar[0], { olcek: 1 }); if (d.karisik) Object.assign(f, tema.yazilar[2 % tema.yazilar.length], { olcek: 1 })
    const veri = { en: en, boy: boy, tohum: (e.tohum + 3) % 65521, dil: tema.dil, alan: [al[0], 0.02, al[2], 0.10], duzen: ust.duzen === "sol" ? "sol" : "merkez", yayilma: kt.parlak ? 0.3 : 0.24, ara: kt.ara || 0.3, enBuyuk: 0.075, enCokSatir: 1, kahramanAyri: false, egim: d.karisik ? 2 : 0, yazilar: [f], cikis: e.cikis - e.bas - 0.15,
        kelimeler: kel.map((w, i) => ({ y: w.y, t: t0 + i * 0.09, s: t0 + i * 0.09 + 0.3, v: 0, renk: d.karisik ? 1 : 7, plaka: 10, rol: 0 })), golgeli: !!kt.golgeli, parlak: !!kt.parlak, konturlu: !!kt.konturlu, plakali: !!kt.plakali, kelimeBirim: !!kt.kelimeBirim, kelimeSirasi: !!kt.kelimeSirasi, plakaPay: 0.2, plakaPayY: 0.14, susler: [] }
    return { veri: veri, stil: stil(tema, d.giris[0], d.cikis[0], { durus: d.durus, ek: [d.ek[0] * 0.7, d.ek[1], d.ek[2], d.ek[3]] }) }
}
export function dunya(ad) { return DUNYALAR[ad] }
// tema seçme penceresi: her dünyanın bu şarkıda alacağı renkler
export function liste(uri, palet) { return ADLAR.map(ad => { const t = tonlar(palet || [], Soz.rnd(Soz.kar(uri + "renk"))), c = DUNYALAR[ad].renk(t.h1, t.h2, Soz.rnd(Soz.kar(uri + ad))).c; return { ad: ad, isim: DUNYALAR[ad].isim, c: c } }) }
