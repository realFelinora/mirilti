// Çeviri dosyası: koddaki her metnin İngilizcesi var mı, kullanılmayan var mı, %1'ler tutuyor mu
import { readFileSync, readdirSync } from "fs"
const kok = new URL("..", import.meta.url).pathname, oku = f => readFileSync(kok + f, "utf8"), D = JSON.parse(oku("dil/en.json")), kotu = []
const qml = readdirSync(kok + "qml").filter(f => /\.(qml|mjs|js)$/.test(f)).map(f => ["qml/" + f, oku("qml/" + f)]), ajan = oku("src/ajan.js"), cpp = oku("src/kopru.cpp")
const M = /"((?:[^"\\\n]|\\.)*)"/g, coz = s => JSON.parse('"' + s + '"'), hepsi = new Set()
for (const [f, s] of [...qml, ["src/ajan.js", ajan], ["src/kopru.cpp", cpp]]) for (const m of s.matchAll(M)) { try { hepsi.add(coz(m[1])) } catch {} }
const iste = (f, t) => { if (!(t in D)) kotu.push(f + ": çevirisi yok: " + t) }
for (const [f, s] of qml) for (const m of s.matchAll(/Tema\.c\((?:[^"()]*\? )?"((?:[^"\\\n]|\\.)*)"(?: : "((?:[^"\\\n]|\\.)*)")?/g)) for (const x of [m[1], m[2]]) if (x !== undefined) iste(f, coz(x))
for (const m of ajan.matchAll(/\bcv\("((?:[^"\\\n]|\\.)*)"/g)) iste("ajan.js", coz(m[1]))
for (const m of cpp.matchAll(/mesajYaz\((?:[^"();]*\? )?"((?:[^"\\\n]|\\.)*)"(?: : "((?:[^"\\\n]|\\.)*)")?/g)) for (const x of [m[1], m[2]]) if (x && !x.startsWith("test:")) iste("kopru.cpp", coz(x))
for (const x of oku("qml/EditTema.mjs").matchAll(/isim: "([^"]*)"/g)) iste("EditTema", x[1])
for (const x of oku("qml/Renk.mjs").matchAll(/\bad: "([^"]*)"/g)) iste("Renk", x[1])
// çevrilmeden ekrana giden Türkçe metin
for (const [f, s] of qml) if (f.endsWith(".qml")) s.split("\n").forEach((l, i) => { for (const m of l.replace(/(?<!:)\/\/.*/, "").matchAll(M)) if (/[çğıöşüÇĞİÖŞÜ]/.test(m[1]) && !/Tema\.c\([^"]*$/.test(l.slice(0, l.indexOf(m[0]))) && !["Masaüstü", "Kendin seç", "Türkçe", "Mırıltı", "Mırıltı ฅ", "edit planı:"].includes(m[1]) && !/ : $/.test(l.slice(0, l.indexOf(m[0])))) kotu.push(`${f}:${i + 1}: Tema.c yok: ${m[1]}`) })
for (const [k, v] of Object.entries(D)) { if (!hepsi.has(k)) kotu.push("kullanılmıyor: " + k); for (const p of v.split("|")) if ((k.match(/%\d/g) || []).sort().join() !== (p.match(/%\d/g) || []).sort().join()) kotu.push("%1 tutmuyor: " + k) }
console.log(kotu.length ? kotu.join("\n") + "\nSONUC KOTU" : "SONUC TAMAM (" + Object.keys(D).length + " metin)"); process.exit(kotu.length ? 1 : 0)
