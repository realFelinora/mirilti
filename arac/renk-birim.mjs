// Hazır renkler ve kendi tonun: her yerde okunaklı mı, birbirinden ayrı mı: node arac/renk-birim.mjs
import * as R from "../qml/Renk.mjs"
const sonuc = [], ok = (ad, k, ek) => sonuc.push([k, ad, ek ?? ""]), AN = ["bg", "surface", "surface2", "accent", "accentSoft", "accent2", "text", "subtext"]
const isik = h => { const [r, g, b] = [1, 3, 5].map(i => { const x = parseInt(h.substr(i, 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const zit = (a, b) => { const [x, y] = [isik(a), isik(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
const uzak = (a, b) => { const x = R.coz(a), y = R.coz(b), k = o => [o.l, o.c * Math.cos(o.h * Math.PI / 180), o.c * Math.sin(o.h * Math.PI / 180)]; return Math.hypot(...k(x).map((v, i) => v - k(y)[i])) }
const hepsi = R.HAZIR.map(x => [x.ad, R.bul(x.kod)]); for (let h = 0; h < 360; h += 3) hepsi.push(["ton " + h, R.ozel(h)])
ok("en az 8 hazır renk", R.HAZIR.length >= 8, R.HAZIR.map(x => x.ad).join(", ")); ok("kodlar ve adlar tekil", new Set(R.HAZIR.map(x => x.kod)).size === R.HAZIR.length && new Set(R.HAZIR.map(x => x.ad)).size === R.HAZIR.length)
ok("masaüstü, spotify, ozel adları kullanılmamış", !R.HAZIR.some(x => ["masaustu", "spotify", "ozel"].includes(x.kod)))
ok("mor, bugünkü varsayılanla birebir", JSON.stringify(R.bul("mor")) === JSON.stringify({ bg: "#08080d", surface: "#12111a", surface2: "#1a1824", accent: "#b794ff", accentSoft: "#dccbff", accent2: "#7c6cff", text: "#ece9f7", subtext: "#9b97b3" }))
ok("bilinmeyen kod boş döner", Object.keys(R.bul("yokboyle")).length === 0)
ok("bütün renkler geçerli", hepsi.every(([, p]) => AN.every(a => /^#[0-9a-f]{6}$/.test(p[a]))))
for (const [ad, on, arka, en] of [["yazı kartın üstünde", "text", "surface2", 10], ["soluk yazı kartın üstünde", "subtext", "surface2", 4.5], ["vurgu rengi yazı olarak", "accent", "surface2", 4.5], ["düğmenin içindeki koyu simge", "bg", "accent", 4.5], ["yumuşak vurgu", "accentSoft", "bg", 7], ["ikinci vurgu", "accent2", "bg", 3]]) { const l = hepsi.map(([n, p]) => [zit(p[on], p[arka]), n]).sort((a, b) => a[0] - b[0])[0]; ok(ad + " okunur (en az " + en + ")", l[0] >= en, l[0].toFixed(1) + " " + l[1]) }
const ayri = []; for (let i = 0; i < R.HAZIR.length; i++) for (let j = i + 1; j < R.HAZIR.length; j++) ayri.push([uzak(R.bul(R.HAZIR[i].kod).accent, R.bul(R.HAZIR[j].kod).accent), R.HAZIR[i].ad + "/" + R.HAZIR[j].ad]); ayri.sort((a, b) => a[0] - b[0]); ok("hazır renkler birbirinden ayırt edilir", ayri[0][0] > 0.055, ayri[0][0].toFixed(3) + " " + ayri[0][1])
const sp = R.HAZIR.map(x => [uzak(R.bul(x.kod).accent, "#1ed760"), x.ad]).sort((a, b) => a[0] - b[0])[0]; ok("Spotify yeşilinden de ayrı", sp[0] > 0.055, sp[0].toFixed(3) + " " + sp[1])
let k = 0; for (let h = 0; h < 360; h += 3) { const d = Math.abs(((R.coz(R.ozel(h).accent).h - h) % 360 + 540) % 360 - 180); k = Math.max(k, d) } ok("seçilen ton neyse vurgu o", k < 4, k.toFixed(1) + "°")
ok("0 ile 360 aynı", JSON.stringify(R.ozel(0)) === JSON.stringify(R.ozel(360)))
for (const [k, ad, ek] of sonuc) console.log(k ? "  ✓" : "  ✗", ad, ek); const n = sonuc.filter(x => !x[0]).length; console.log("SONUC", n ? "KOTU " + n : "TAMAM"); process.exit(n ? 1 : 0)
