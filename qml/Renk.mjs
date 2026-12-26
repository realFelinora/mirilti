// Renk hesabı (OKLCH) ve arayüzün hazır renkleri. Her ton aynı parlaklıkta üretilir, yazılar hepsinde okunaklı kalır
const sinirla = (x, a, b) => Math.max(a, Math.min(b, x))
function rgb(L, C, h) { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180), l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.291485548 * b, 3); return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s] }
export function renk(L, C, h, alfa) {                            // ekranın gösterebildiği en yakın renk (doygunluk düşürülerek)
    L = sinirla(L, 0, 1); let r = rgb(L, C, h), a = 0, b = C; if (r.some(x => x < -0.002 || x > 1.002)) { for (let i = 0; i < 12; i++) { const o = (a + b) / 2; if (rgb(L, o, h).some(x => x < -0.002 || x > 1.002)) b = o; else a = o } r = rgb(L, a, h) }
    const k = x => { x = sinirla(x, 0, 1); x = x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055; return Math.round(x * 255).toString(16).padStart(2, "0") }; return "#" + (alfa !== undefined ? Math.round(alfa * 255).toString(16).padStart(2, "0") : "") + r.map(k).join("")
}
export function coz(hex) { const n = i => { const x = parseInt(hex.substr(1 + i * 2, 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4) }, r = n(0), g = n(1), b = n(2), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459945 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s; return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.sqrt(A * A + B * B), h: (Math.atan2(B, A) * 180 / Math.PI + 360) % 360 } }

// arayüz paleti: h ton, c doygunluk, l vurgunun parlaklığı, d ikinci vurgunun ton kayması
function palet(h, c, l, d) {
    const k = Math.min(1, c / 0.15)
    return { bg: renk(0.137, 0.011 * k, h - 13), surface: renk(0.183, 0.018 * k, h - 8), surface2: renk(0.217, 0.023 * k, h - 6), accent: renk(l, c, h), accentSoft: renk(Math.min(0.93, l + 0.13), c * 0.47, h + 2),
        accent2: renk(l - 0.12, c * 1.36, h + (d === undefined ? -15 : d)), text: renk(0.94, 0.019 * k, h - 2), subtext: renk(0.7, 0.041 * k, h - 6) }
}
export const HAZIR = [
    { kod: "mor", ad: "Mor", palet: { bg: "#08080d", surface: "#12111a", surface2: "#1a1824", accent: "#b794ff", accentSoft: "#dccbff", accent2: "#7c6cff", text: "#ece9f7", subtext: "#9b97b3" } },
    { kod: "pembe", ad: "Pembe", palet: palet(350, 0.15, 0.77) },
    { kod: "kiraz", ad: "Kiraz", palet: palet(20, 0.19, 0.68) },
    { kod: "seftali", ad: "Şeftali", palet: palet(52, 0.14, 0.78) },
    { kod: "bal", ad: "Bal", palet: palet(90, 0.155, 0.85) },
    { kod: "nane", ad: "Nane", palet: palet(168, 0.12, 0.84) },
    { kod: "turkuaz", ad: "Turkuaz", palet: palet(205, 0.12, 0.78) },
    { kod: "mavi", ad: "Mavi", palet: palet(255, 0.15, 0.72, 20) },
    { kod: "gri", ad: "Gri", palet: palet(270, 0, 0.88) }
]
export function bul(kod) { const x = HAZIR.find(a => a.kod === kod); return x ? x.palet : {} }
export function ozel(h) { h = ((h % 360) + 360) % 360; return palet(h, 0.15, 0.75 + 0.09 * Math.exp(-(((h - 100) / 45) ** 2))) }      // sarılar koyu kalmasın
