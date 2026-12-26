// Spotify sayfasının içinde çalışır; Mırıltı buradaki işlevleri çağırır, olaylar __mirOlay ile geri gider.
(() => {
    const eski = window.__mir; if (eski && eski.surum === "@SURUM@") { eski.durumYolla(true); return "hazir" }
    if (/^(login|accounts)\./.test(location.hostname)) return "giris"
    // Spotify'ın kendi nesneleri: React ağacındaki "platform" ve onun kayıt defteri. Spicetify gerekmez; kuruluysa o ve eklentileri de
    // aynı nesneleri kullanır, hiçbirine dokunulmadan yan yana çalışılır
    const platformBul = () => {
        for (const e of document.querySelectorAll("*")) {
            const a = Object.keys(e).find(k => k.startsWith("__reactContainer$")); if (!a) continue
            const yigin = [(e[a].stateNode || {}).current || e[a]]
            for (let n = 0; yigin.length && n < 20000; n++) {
                const f = yigin.pop(); if (!f) continue
                const p = f.memoizedProps; if (p && typeof p === "object") for (const k of Object.keys(p)) if (p[k] && typeof p[k].getRegistry === "function") return p[k]
                yigin.push(f.sibling, f.child)
            }
        }
        return window.Spicetify && Spicetify._platform
    }
    const P = platformBul(); if (!P) return "bekle"
    const al = ad => { const r = P.getRegistry(); for (const k of r._map.keys()) if (k.description === ad) return r.resolve(k); throw new Error(ad + " yok") }
    let PL, PB, KT, CL, RL, G      // çalar, ses, kitaplık, çalma listeleri, liste ağacı, sorgular
    try { [PL, PB, KT, CL, RL] = ["PlayerAPI", "PlaybackAPI", "LibraryAPI", "PlaylistAPI", "RootlistAPI"].map(al); G = P.getGraphQLLoader() } catch (e) { return "bekle" }
    if (eski && eski.kapat) eski.kapat()
    const st = () => PL.getState() || {}
    const url = u => { u = u || ""; return u.startsWith("spotify:mosaic:") ? "https://mosaic.scdn.co/300/" + u.slice(15).split(":").join("") : u.replace("spotify:image:", "https://i.scdn.co/image/") }
    const gorsel = (l, boy) => {           // boy: "small" | "large"; etiketli ya da genişlikli diziler
        l = (l || []).filter(x => x && x.url); if (!l.length) return ""
        const e = l.find(x => x.label === boy); if (e) return url(e.url)
        const s = l.slice().sort((a, b) => (a.width || 300) - (b.width || 300))
        return url((boy === "small" ? s[0] : s[s.length - 1]).url)
    }
    // dil: Türkçe metin anahtar; "tekil|çoğul" olabilir
    const DIL = @DIL@, YEREL = "@YEREL@", cv = (m, ...x) => { const p = (DIL[m] || m).split("|"), t = p[x[0] === 1 || p.length < 2 ? 0 : 1]; return x.reduce((s, v, i) => s.replace("%" + (i + 1), () => typeof v === "number" ? v.toLocaleString(YEREL) : v), t) }
    const kis = a => (a || []).map(x => ({ ad: x.name || (x.profile && x.profile.name) || "", uri: x.uri || "" }))
    const AY = cv("Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara").split(" ")
    const tarih = x => {
        const d = x ? new Date(x) : null; if (!d || isNaN(d) || d.getFullYear() < 2007) return ""
        const g = Math.floor((Date.now() - d) / 864e5)
        return g < 1 ? cv("bugün") : g < 7 ? cv("%1 gün önce", g) : g < 28 ? cv("%1 hafta önce", Math.floor(g / 7)) : d.getDate() + " " + AY[d.getMonth()] + " " + d.getFullYear()
    }
    const duz = h => { const e = document.createElement("textarea"); e.innerHTML = String(h || "").replace(/<[^>]*>/g, ""); return e.value }
    const toplam = ms => { const d = Math.round(ms / 60000), s = Math.floor(d / 60); return s ? cv("%1 sa. %2 dk.", s, d % 60) : cv("%1 dk.", d) }
    const topla = l => l.reduce((a, x) => a + (x.sure || 0), 0)
    const sarki = t => {
        const s = kis(t.artists && t.artists.items ? t.artists.items : t.artists)
        const al = t.album || t.albumOfTrack || {}, im = al.images || (al.coverArt && al.coverArt.sources) || t.images
        return { uri: t.uri, uid: t.uid || "", ad: t.name || "", sanatci: s.map(x => x.ad).join(", "), sanatciUri: (s[0] || {}).uri || "",
            album: al.name || "", albumUri: al.uri || "", sure: (t.duration && (t.duration.milliseconds || t.duration.totalMilliseconds)) || 0,
            kapak: gorsel(im, "small"), eklendi: tarih(t.addedAt), calinir: t.isPlayable !== false && !(t.playability && t.playability.playable === false) }
    }
    const tur = u => /:collection$|^spotify:collection/.test(u) ? "begenilen" : (u || "").split(":")[1]
    // Sunucudaki hazır sorguların kimlikleri. Yanıtın biçimi kimliğe bağlı olduğundan önce bunlar denenir; sunucu artık tanımıyorsa Spotify'ın kendi kodundaki güncel kimlik bulunur
    const KIMLIK = { home: "5fb7da7a03ee2776c0670856609cb85a189a3cecc36cc160b91cde79063b9cf1",
        queryArtistOverview: "eafb1620d783ece118e72fbfede2b0064483e029d3c1aafafa1c2de0e25a89e7",
        getAlbum: "0b6ce3511e1b02e4a40fa95440f992acbe85080eb308af9194322d708fc1914f",
        fetchExtractedColors: "36e90fcaea00d47c695fce31874efeb2519b97d4cd0ee1abfb4f8dc9348596ea",
        searchModalResults: "9a79751378a306d87d9789fa0c4a8f7c7213891c47a3993a0d0b58ff26514e59" }
    const kodda = async ad => {
        const re = new RegExp('"' + ad + '","query","([0-9a-f]{64})"'); let b
        for (const m of Object.values(window.__webpack_modules__ || {})) if (b = re.exec(Function.prototype.toString.call(m))) return b[1]
        return (re.exec(await (await fetch("/xpui-root-dialogs.js")).text()) || [])[1]      // arama penceresi sonradan yüklenen bir parçada
    }
    const gq = async (ad, v) => {
        const iste = async k => { const r = await G({ name: ad, operation: "query", sha256Hash: k, value: null }, v); if (!r.data) throw new Error(JSON.stringify(r.errors).slice(0, 200)); return r.data }
        try { return await iste(KIMLIK[ad]) } catch (e) {
            const k = await kodda(ad).catch(() => ""); if (!k || k === KIMLIK[ad]) throw new Error(ad + ": " + (e && e.message || e))
            const d = await iste(k); KIMLIK[ad] = k; return d
        }
    }
    const suren = {}      // Spotify süren isteğin aynısını reddediyor (panel ve tam ekran sözler birlikte isteyebilir): cevap paylaşılır
    const spc = (yol, sorgu) => suren[yol] ||= (async () => (await al("RequestBuilder").build().withHost("https://spclient.wg.spotify.com").withPath(yol).withQueryParameters({ format: "json", ...sorgu }).send()).body)().finally(() => { delete suren[yol] })
    const kart = (t, d) => ({ tur: t, uri: d.uri, ad: d.name || (d.profile && d.profile.name) || "",
        alt: t === "artist" ? cv("Sanatçı") : t === "album" ? kis(d.artists && d.artists.items).map(x => x.ad).join(", ") || (d.date && String(d.date.year || "")) || cv("Albüm") : cv("Liste"),
        kapak: gorsel((d.coverArt && d.coverArt.sources) || (d.images && d.images.items && d.images.items[0] && d.images.items[0].sources) || (d.visuals && d.visuals.avatarImage && d.visuals.avatarImage.sources), "large") })
    const olay = (ad, veri) => { try { window.__mirOlay(JSON.stringify({ ad, veri })) } catch (e) {} }

    let oncekiSes = 0.5, sonIz = "", kalp = {}, bekleyen = 0
    // Spotify, Beğenilenler'den çalınca bağlam olarak kişiye özel bir liste kimliği bildiriyor; onu tanı
    const TAKMA = "mirilti:begenilen"
    const baglamAdi = u => u && (u === localStorage.getItem(TAKMA) || /:collection$/.test(u)) ? "spotify:collection" : u
    const durum = () => {
        const s = st(), i = s.item; if (!i) return null
        const m = i.metadata || {}, im = i.images || (i.album && i.album.images), ses = PB._volume, reklam = i.type === "ad"
        return { uri: i.uri, uid: i.uid || "", ad: reklam ? cv("Reklam") : i.name || m.title || "", sanatci: (i.artists || []).map(a => a.name).join(", ") || m.artist_name || (reklam && m.advertiser) || "", reklam,
            sanatciUri: (i.artists && i.artists[0] && i.artists[0].uri) || m.artist_uri || "", albumUri: (i.album && i.album.uri) || m.album_uri || "",
            kapak: gorsel(im, "large") || url(m.image_xlarge_url || m.image_url), konum: s.positionAsOfTimestamp + (s.isPaused ? 0 : Date.now() - s.timestamp), an: Date.now(), sure: s.duration || 0,
            caliyor: !s.isPaused, ses, sessiz: ses === 0, karisik: !!s.shuffle, tekrar: s.repeat | 0,
            begenildi: !!kalp[i.uri], baglam: baglamAdi((s.context && s.context.uri) || "") }
    }
    const durumYolla = async zorla => {
        const d = durum(); if (!d) { olay("durum", {}); return }
        if (!(d.uri in kalp) && d.uri.startsWith("spotify:track:")) { try { kalp = { [d.uri]: (await KT.contains(d.uri))[0] } } catch (e) {} return durumYolla(zorla) }
        const iz = JSON.stringify({ ...d, konum: 0, an: 0 }) + Math.round((d.an - d.konum * (d.caliyor ? 1 : 0)) / 700) + (d.caliyor ? "" : Math.round(d.konum / 300))
        if (!zorla && iz === sonIz) return
        sonIz = iz; olay("durum", d)
    }
    const dur = () => { if (!bekleyen) bekleyen = setTimeout(() => { bekleyen = 0; durumYolla() }, 25) }
    const kapa = []
    const bag = (h, a, f) => { h.addListener(a, f); kapa.push(() => h.removeListener && h.removeListener(a, f)) }
    let calan = ""; const guncel = () => { dur(); const i = st().item, k = i ? i.uri + i.uid : ""; if (k !== calan) { calan = k; olay("sira", null) } }
    guncel()
    for (const [api, ad, f] of [[PL, "update", guncel], [PL, "queue_update", () => olay("sira", null)], [PB, "volume", dur], [KT, "update", () => { kalp = {}; dur(); olay("kitaplik", null) }], [RL, "update", () => olay("kitaplik", null)]]) try { bag(api.getEvents(), ad, f) } catch (e) {}
    const sa = setInterval(dur, 1500); kapa.push(() => clearInterval(sa))

    const renkler = {}
    const BASLIK = { "Recents": "Son çalınanlar", "Recently played": "Son çalınanlar", "Made for you": "Senin için hazırlandı", "Recommended Stations": "Önerilen radyolar", "Recommended for today": "Bugün için öneriler", "Your favorite artists": "Favori sanatçıların", "Your top mixes": "En çok dinlediğin karışımlar", "Album picks": "Albüm önerileri", "Best of artists": "Sanatçıların en iyileri", "Jump back in": "Kaldığın yerden devam et", "It's New Music Friday!": "Yeni Müzik Cuması", "Friday drops picked for you": "Sana özel yeni çıkanlar", "More of what you like": "Sevdiklerinden daha fazlası", "Popular radio": "Popüler radyolar", "Today's biggest hits": "Günün hitleri" }
    const cevir = s => YEREL !== "tr-TR" ? s : BASLIK[s] || String(s || "").replace(/^More like (.+)/, "$1 benzerleri").replace(/^For fans of (.+)/, "$1 sevenlere").replace(/^Popular with listeners of (.+)/, "$1 dinleyenler bunları da seviyor")
    // Ana sayfa: üstte kısayollar, altta raflar (podcast ve sesli kitaplar atlanır)
    const ana = async () => {
        const h = (await gq("home", { timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone, sp_t: "", facet: "", sectionItemsLimit: 14, homeEndUserIntegration: "INTEGRATION_WEB_PLAYER" })).home
        const bir = i => {
            const d = i.content && i.content.data, t = d && { Playlist: "playlist", Album: "album", Artist: "artist" }[d.__typename]
            if (/:collection$/.test(i.uri || "")) return { tur: "begenilen", uri: "spotify:collection", ad: cv("Beğenilen Şarkılar"), alt: cv("Çalma listesi"), kapak: "" }
            if (!t || !d.uri) return null
            const k = kart(t, d); if (t === "playlist") k.alt = duz(d.description) || (d.ownerV2 && d.ownerV2.data && d.ownerV2.data.name) || cv("Çalma listesi")
            return k.ad ? k : null
        }
        const raf = [], tek = []; let kisa = []
        for (const s of h.sectionContainer.sections.items) {
            const ty = s.data && s.data.__typename, l = ((s.sectionItems && s.sectionItems.items) || []).map(bir).filter(Boolean); if (!l.length) continue
            if (ty === "HomeShortsSectionData") { kisa = kisa.concat(l); continue }
            const ad = cevir(s.data.title && (s.data.title.transformedLabel || s.data.title.text))
            if (ty === "HomeFeedBaselineSectionData") { tek.push(...l); continue }
            const v = raf.find(r => r.ad === ad); if (v) v.kartlar.push(...l); else raf.push({ ad: ad || cv("Öneriler"), kartlar: l })
        }
        const tekil = l => { const g = new Set(); return l.filter(x => !g.has(x.uri) && g.add(x.uri)) }
        if (tek.length > 2) raf.splice(1, 0, { ad: cv("Senin için hazırlandı"), kartlar: tek })
        for (const r of raf) r.kartlar = tekil(r.kartlar)
        return { tur: "ana", uri: "ana", ad: cv("Ana sayfa"), alt: "", kapak: "", sarkilar: [], kartlar: [], kisayol: tekil(kisa).slice(0, 8), raflar: raf.filter(r => r.kartlar.length > 1).slice(0, 14), benim: false }
    }
    // sözler: 404 "yok" demek; başka hatalar geçicidir, birkaç kez denenir ve olmazsa hata olarak döner
    const sozAl = async uri => {
        if (!/^spotify:track:/.test(uri || "")) return null
        let son; for (let i = 0; i < 3; i++) {
            if (i) await new Promise(r => setTimeout(r, 500 * i))
            try { const r = await spc("/color-lyrics/v2/track/" + uri.split(":")[2], { vocalRemoval: "false" }); if (r && r.lyrics) return r.lyrics; son = new Error(cv("sözler alınamadı")) } catch (e) { if (e && e.status === 404) return null; son = e }
        }
        throw son
    }
    const I = {
        surum: "@SURUM@", kapat() { I.surum = ""; for (const f of kapa) try { f() } catch (e) {} },      // sürümü silinir: durmuş yardımcı "hazir" sayılmasın, yeniden kurulsun
        async kitaplik() {
            const c = []
            const gez = l => { for (const i of l) { if (i.type === "folder") gez(i.items || []); else if (i.type === "playlist") c.push({ tur: "playlist", uri: i.uri, ad: i.name, alt: (i.owner && (i.owner.displayName || i.owner.name)) || cv("Liste"), kapak: gorsel(i.images, "small"), benim: !!(i.isOwnedBySelf || i.canAdd) }) } }
            gez((await RL.getContents({ limit: 1000 })).items)
            try { for (const i of (await KT.getContents({ limit: 1000, offset: 0 })).items) if (i.type === "album" || i.type === "artist") c.push({ tur: i.type, uri: i.uri, ad: i.name, alt: i.type === "album" ? kis(i.artists).map(x => x.ad).join(", ") : cv("Sanatçı"), kapak: gorsel(i.images, "small"), benim: false }) } catch (e) {}
            return [{ tur: "begenilen", uri: "spotify:collection", ad: cv("Beğenilen Şarkılar"), alt: "", kapak: "", benim: false }].concat(c)
        },
        async ac(u) {
            if (u === "ana") return ana()
            const t = tur(u)
            if (t === "begenilen") {
                let l = [], top = 1
                while (l.length < top) { const r = await KT.getTracks({ limit: 500, offset: l.length }); if (!r.items.length) break; l = l.concat(r.items); top = r.totalLength || r.unfilteredTotalLength || l.length }
                const sl = l.map(sarki); return { tur: t, uri: u, tip: cv("Çalma listesi"), ad: cv("Beğenilen Şarkılar"), alt: cv("%1 şarkı", l.length) + ", " + toplam(topla(sl)), kapak: "", sarkilar: sl, kartlar: [], benim: false }
            }
            if (t === "playlist") {
                const [m, r] = await Promise.all([CL.getMetadata(u), CL.getContents(u, { limit: 10000 })])
                const l = r.items.filter(x => x.type === "track")
                const sl = l.map(sarki)
                return { tur: t, uri: u, tip: m.isPublished ? cv("Herkese açık çalma listesi") : cv("Çalma listesi"), aciklama: duz(m.description), ad: m.name, alt: ((m.owner && (m.owner.displayName || m.owner.name)) || "") + " • " + cv("%1 şarkı", l.length) + ", " + toplam(topla(sl)), kapak: gorsel(m.images, "large"), sarkilar: sl, kartlar: [], benim: !!(m.isOwnedBySelf || m.canAdd) }
            }
            if (t === "album") {
                let a, l = [], top = 1
                while (l.length < top) { a = (await gq("getAlbum", { uri: u, locale: "", offset: l.length, limit: 50 })).albumUnion; const n = a.tracksV2.items; if (!n.length) break; l = l.concat(n); top = a.tracksV2.totalCount }
                const im = a.coverArt && a.coverArt.sources
                return { tur: t, uri: u, tip: a.type === "SINGLE" ? "Single" : a.type === "EP" ? "EP" : cv("Albüm"), ad: a.name, alt: kis(a.artists && a.artists.items).map(x => x.ad).join(", ") + " • " + (a.date && a.date.isoString || "").slice(0, 4) + " • " + cv("%1 şarkı", top), kapak: gorsel(im, "large"),
                    sarkilar: l.map(x => sarki({ ...x.track, uid: x.uid, album: { name: a.name, uri: a.uri, images: im } })), kartlar: [], benim: false }
            }
            if (t === "artist") {
                const a = (await gq("queryArtistOverview", { uri: u, locale: "", includePrerelease: false, preReleaseV2: false })).artistUnion, d = a.discography || {}
                const ler = ["popularReleasesAlbums", "albums", "singles"].flatMap(k => ((d[k] && d[k].items) || []).map(x => x.releases ? x.releases.items[0] : x)).filter(Boolean)
                const gor = new Set()
                const hd = a.headerImage && a.headerImage.data
                return { tur: t, uri: u, onayli: !!a.profile.verified, tip: a.profile.verified ? cv("Onaylanmış Sanatçı") : cv("Sanatçı"), afis: hd ? gorsel((hd.sources || []).map(x => ({ url: x.url, width: x.maxWidth })).filter(x => x.width <= 1920), "large") : "",
                    benzer: ((a.relatedContent && a.relatedContent.relatedArtists && a.relatedContent.relatedArtists.items) || []).slice(0, 15).map(x => kart("artist", x)), ad: a.profile.name, alt: a.stats && a.stats.monthlyListeners ? cv("%1 aylık dinleyici", a.stats.monthlyListeners) : cv("Sanatçı"), kapak: gorsel(a.visuals && a.visuals.avatarImage && a.visuals.avatarImage.sources, "large"),
                    sarkilar: ((d.topTracks && d.topTracks.items) || []).map(x => sarki(x.track)), kartlar: ler.filter(x => !gor.has(x.uri) && gor.add(x.uri)).map(x => kart("album", x)), benim: false }
            }
            throw new Error(cv("Bu tür açılamıyor: %1", u))
        },
        async ara(q) {
            const v = o => ({ searchTerm: q, query: q, offset: o, limit: 50, numberOfTopResults: 50, includeAudiobooks: false, includeArtistHasConcertsField: false, includePreReleases: false, includeAuthors: false, sectionFilters: ["GENERIC"] })
            const l = ((await gq("searchModalResults", v(0))).searchV2.topResultsV2.itemsV2 || []).map(x => x.item && x.item.data).filter(Boolean)
            const sec = t => l.filter(x => x.__typename === t && x.uri)
            const b = l.find(x => ["Track", "Artist", "Album", "Playlist"].includes(x.__typename) && x.uri), TR = { Track: cv("Şarkı"), Artist: cv("Sanatçı"), Album: cv("Albüm"), Playlist: cv("Çalma listesi") }
            const enIyi = !b ? null : b.__typename === "Track" ? { ...sarki(b), kapak: gorsel(b.albumOfTrack && b.albumOfTrack.coverArt && b.albumOfTrack.coverArt.sources, "large"), tur: "track", alt: cv("Şarkı • %1", sarki(b).sanatci) } : { ...kart(b.__typename.toLowerCase(), b), alt: TR[b.__typename] }
            return { enIyi, tur: "arama", uri: "", ad: "“" + q + "”", alt: cv("Arama sonuçları"), kapak: "", sarkilar: sec("Track").map(sarki),
                kartlar: [].concat(sec("Artist").slice(0, 8).map(x => kart("artist", x)), sec("Album").map(x => kart("album", x)), sec("Playlist").map(x => kart("playlist", x))), benim: false }
        },
        async renk(u) {
            if (!/^https/.test(u || "")) return ""
            if (!(u in renkler)) { try { renkler[u] = (await gq("fetchExtractedColors", { uris: [u], imageUris: [u] })).extractedColors[0].colorDark.hex } catch (e) { renkler[u] = "" } }
            return renkler[u]
        },
        async sanatci(u) {
            const a = (await gq("queryArtistOverview", { uri: u, locale: "", includePrerelease: false, preReleaseV2: false })).artistUnion, hd = a.headerImage && a.headerImage.data
            return { uri: u, ad: a.profile.name, bio: duz(a.profile.biography && a.profile.biography.text).slice(0, 400), dinleyici: a.stats && a.stats.monthlyListeners ? cv("%1 aylık dinleyici", a.stats.monthlyListeners) : "",
                kapak: gorsel(a.visuals && a.visuals.avatarImage && a.visuals.avatarImage.sources, "large") || (hd ? gorsel(hd.sources, "large") : "") }
        },
        async cal(baglam, uri, uid) {
            const t = tur(baglam), cal = (u, s) => PL.play({ uri: u }, {}, s || {})
            if (t === "begenilen") setTimeout(() => { const c = st().context; if (c && c.uri) { localStorage.setItem(TAKMA, c.uri); dur() } }, 1200)
            if (!uri) { await cal(t === "begenilen" ? await begenilenUri() : baglam); return true }
            if (!baglam || t === "artist") { await cal(uri); return true }
            await cal(t === "begenilen" ? await begenilenUri() : baglam, { skipTo: uid ? { uri, uid } : { uri } }); return true
        },
        async sira() { const q = await PL.getQueue(); const f = (l, e) => (l || []).filter(x => x.type === "track" || /^spotify:track:/.test(x.uri)).map(x => ({ ...sarki(x), elle: e })); return f(q.queued, true).concat(f(q.nextUp, false)).slice(0, 100) },
        async siradanCal(uri, uid) { await PL.skipTo({ uri, uid }); return true },
        async sirayaEkle(uri) { await PL.addToQueue([{ uri }]); return true },
        async siradanCikar(uri, uid) { await PL.removeFromQueue([{ uri, uid }]); return true },
        async begenildiMi(uri) { return !!(await KT.contains(uri))[0] },
        async begen(uri, ac) { await KT[ac ? "add" : "remove"]({ uris: [uri] }); kalp[uri] = ac; durumYolla(); return ac },
        async listeyeEkle(l, uri) { await CL.add(l, [uri], { after: "end" }); return true },
        async listedenCikar(l, uri, uid) { await CL.remove(l, [{ uri, uid }]); return true },
        async soz(uri) {
            const l = await sozAl(uri); if (!l) return { zamanli: false, satirlar: [] }
            return { zamanli: l.syncType === "LINE_SYNCED" || l.syncType === "SYLLABLE_SYNCED", satirlar: l.lines.map(x => ({ t: +x.startTimeMs || 0, y: x.words || "♪" })) }
        },
        // tam ekran söz sahnesi: sözler, vuruşlar, şarkının havası ve boşluksuz dillerde kelime sınırları (JSON metni döner)
        async edit(uri, ad, sanatci) {
            const y = { soz: null, an: null, oz: null, bol: null, adBol: null, sanatciBol: null, sozHata: false }, k = x => Math.round(x * 1e4) / 1e4
            if (/^spotify:track:/.test(uri)) {
                const sure = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error("zaman aşımı")), ms))]), id = uri.split(":")[2]
                const [l, a, f] = await Promise.all([sure(sozAl(uri), 9000).catch(() => { y.sozHata = true; return null }), sure(spc("/audio-attributes/v1/audio-analysis/" + id), 7000).catch(() => null),
                    sure(spc("/audio-attributes/v1/audio-features/" + id), 5000).catch(() => null)])
                if (l) y.soz = { tip: l.syncType, dil: l.language || "", l: l.lines.map(x => [+x.startTimeMs || 0, x.words || "", +x.endTimeMs || 0]) }
                if (a && a.beats && a.beats.length) y.an = { bars: (a.bars || []).map(x => [k(x.start), k(x.duration), k(x.confidence)]), beats: a.beats.map(x => [k(x.start), k(x.duration), k(x.confidence)]), secs: (a.sections || []).map(x => [k(x.start), k(x.duration), k(x.confidence), x.loudness, x.tempo]),
                    segs: (a.segments || []).map(x => [k(x.start), k(x.duration), k(x.confidence), x.loudness_start, k(x.loudness_max_time), x.loudness_max]), track: a.track ? { duration: a.track.duration, tempo: a.track.tempo, loudness: a.track.loudness, ts: a.track.time_signature, tc: a.track.tempo_confidence } : null }
                if (f && f.energy !== undefined) y.oz = { e: f.energy, v: f.valence, a: f.acousticness, d: f.danceability, t: f.tempo, s: f.speechiness, i: f.instrumentalness, m: f.mode, l: f.loudness }
            }
            const bol = m => /[\u3040-\u30ff\u3400-\u9fff\u0e00-\u0e7f]/.test(m || "") && Intl.Segmenter ? [...new Intl.Segmenter(/[\u3040-\u30ff]/.test(m) ? "ja" : (y.soz && y.soz.dil) || "ja", { granularity: "word" }).segment(m)].map(x => x.segment) : null
            if (y.soz) { const l = y.soz.l.map(x => bol(x[1])); if (l.some(Boolean)) y.bol = l } y.adBol = bol(ad); y.sanatciBol = bol(sanatci)
            return JSON.stringify(y)
        },
        oynat() { st().isPaused === false ? PL.pause() : PL.resume() }, ileri() { PL.skipToNext() }, geri() { PL.skipToPrevious() },
        sar(ms) { PL.seekTo(Math.round(ms)); dur() }, ses(v) { PB.setVolume(Math.max(0, Math.min(1, v))); dur() },
        sessiz() { const v = PB._volume; if (v > 0) { oncekiSes = v; PB.setVolume(0) } else PB.setVolume(oncekiSes); dur() },
        karistir() { PL.setShuffle(!st().shuffle); dur() }, tekrarla() { PL.setRepeat(((st().repeat | 0) + 1) % 3); dur() },
        // gizliyken Spotify'ın kendi sayfası boş tutulur (bellek); gösterilince geri gelir
        hafif(ac) {
            let e = document.getElementById("mir-hafif")
            if (ac && !e) { e = document.createElement("style"); e.id = "mir-hafif"; e.textContent = "body > * { display: none !important }"; document.head.append(e); try { P.getHistory().replace("/preferences") } catch (x) {} }
            if (!ac && e) { e.remove(); e = null; try { P.getHistory().push("/") } catch (x) {} }
            return !!e
        },
        durumYolla
    }
    const begenilenUri = async () => "spotify:user:" + (P.username || (await al("UserAPI").getUser()).username) + ":collection"
    window.__mir = I
    durumYolla(true)
    return "hazir"
})()
