#include "yazisahne.h"
#include <QColor>
#include <QFontMetricsF>
#include <QFuture>
#include <QGlyphRun>
#include <QHash>
#include <QImage>
#include <QLocale>
#include <QPainter>
#include <QPainterPath>
#include <QPainterPathStroker>
#include <QPromise>
#include <QRandomGenerator>
#include <QRawFont>
#include <QSGGeometryNode>
#include <QSGMaterial>
#include <QSGTexture>
#include <QTextLayout>
#include <QThreadPool>
#include <QTransform>
#include <qfloat16.h>
#include <rhi/qrhi.h>
#include <algorithm>
#include <cmath>
#include <numeric>

// ---------- süs şekilleri (100x100 kutu; O: daire, E: elips, ~n: n kalınlıkta çizgi) ----------
static QPainterPath yolOku(const char *s) {
    QPainterPath p; p.setFillRule(Qt::WindingFill); double cizgi = 0;
    if (*s == '~') { char *b; cizgi = strtod(s + 1, &b); s = b; }
    char k = 0; auto say = [&s] { while (*s == ' ' || *s == ',') s++; char *b; const double v = strtod(s, &b); s = b; return v; };
    while (*s) {
        while (*s == ' ' || *s == ',') s++;
        if (!*s) break;
        if (isalpha(uchar(*s))) k = *s++;
        const QPointF c = p.currentPosition();
        switch (k) {
        case 'M': { const double x = say(), y = say(); p.moveTo(x, y); k = 'L'; break; }
        case 'L': { const double x = say(), y = say(); p.lineTo(x, y); break; }
        case 'H': p.lineTo(say(), c.y()); break;
        case 'V': p.lineTo(c.x(), say()); break;
        case 'C': { double a[6]; for (double &x : a) x = say(); p.cubicTo(a[0], a[1], a[2], a[3], a[4], a[5]); break; }
        case 'Q': { double a[4]; for (double &x : a) x = say(); p.quadTo(a[0], a[1], a[2], a[3]); break; }
        case 'O': { const double x = say(), y = say(), r = say(); p.addEllipse(QPointF(x, y), r, r); break; }
        case 'E': { const double x = say(), y = say(), r = say(), q = say(); p.addEllipse(QPointF(x, y), r, q); break; }
        case 'Z': p.closeSubpath(); break;
        default: return p;
        }
    }
    if (cizgi > 0) { QPainterPathStroker f; f.setWidth(cizgi); f.setCapStyle(Qt::RoundCap); f.setJoinStyle(Qt::RoundJoin); auto c = f.createStroke(p); c.setFillRule(Qt::WindingFill); return c; }
    return p;
}
static QPainterPath yildizYolu(int kol, double ic, double yumusak) {      // köşeleri yuvarlatılmış yıldız
    QList<QPointF> n; for (int i = 0; i < kol * 2; i++) { const double a = M_PI * i / kol - M_PI / 2, r = i % 2 ? 46 * ic : 46; n << QPointF(50 + r * cos(a), 50 + r * sin(a)); }
    QPainterPath p; const int m = n.size();
    for (int i = 0; i < m; i++) { const QPointF o = n[(i + m - 1) % m], b = n[i], s = n[(i + 1) % m], g = b + (o - b) * yumusak, c = b + (s - b) * yumusak; if (i) p.lineTo(g); else p.moveTo(g); p.quadTo(b, c); }
    p.closeSubpath(); return p;
}
static const QHash<QString, QPainterPath> &sekilTablosu() {
    static const QHash<QString, QPainterPath> t = [] {
        QHash<QString, QPainterPath> h; const auto y = [](const char *s) { return yolOku(s); };
        h["kalp"] = y("M50 90C22 68 5 52 5 32C5 17 16 8 28 8C38 8 46 14 50 23C54 14 62 8 72 8C84 8 95 17 95 32C95 52 78 68 50 90Z");
        h["yildiz"] = yildizYolu(5, .52, .28);
        h["sivriyildiz"] = yildizYolu(5, .42, .04);
        h["pirilti"] = y("M50 2C53 38 62 47 98 50C62 53 53 62 50 98C47 62 38 53 2 50C38 47 47 38 50 2Z");
        h["cicek"] = y("O50 25 20 O74 42 20 O65 70 20 O35 70 20 O26 42 20 O50 50 20").simplified().subtracted(y("O50 50 11"));
        h["papatya"] = [&] { QPainterPath p; p.setFillRule(Qt::WindingFill); for (int i = 0; i < 8; i++) { QTransform d; d.translate(50, 50); d.rotate(i * 45); QPainterPath e; e.addEllipse(QPointF(0, -29), 10, 18); p.addPath(d.map(e)); } return p.subtracted(yolOku("O50 50 12")); }();
        h["bulut"] = y("O28 58 20 O48 42 25 O72 52 21 M28 50H76V74H28Z O28 60 15 O76 60 14").simplified();
        h["ay"] = y("O50 50 44").subtracted(y("O68 40 37"));
        h["nota"] = y("E32 78 19 14 M43 78V14H51C53 32 76 32 74 56C68 46 58 44 51 43V78Z").simplified();
        h["ciftnota"] = y("E23 80 16 12 E72 72 16 12 M31 80V22L88 10V72H79V30L40 38V80Z").simplified();
        h["pati"] = y("M50 48C64 48 80 66 78 80C76 92 62 90 50 88C38 90 24 92 22 80C20 66 36 48 50 48Z E17 45 10 14 E37 24 11 15 E63 24 11 15 E83 45 10 14");
        h["damla"] = y("M50 4C60 28 83 46 83 66C83 84 68 96 50 96C32 96 17 84 17 66C17 46 40 28 50 4Z");
        h["alev"] = y("M54 3C60 26 86 38 86 64C86 84 70 97 50 97C30 97 14 84 14 65C14 52 23 44 29 33C32 42 37 46 43 46C53 40 47 20 54 3Z").subtracted(y("M52 58C56 68 66 72 66 82C66 90 59 94 50 94C41 94 34 90 34 81C34 74 40 72 42 66C45 70 50 66 52 58Z"));
        h["fiyonk"] = y("M46 44C30 20 8 14 5 26C2 42 4 62 8 70C14 78 34 68 46 56Z M54 44C70 20 92 14 95 26C98 42 96 62 92 70C86 78 66 68 54 56Z M42 38H58V62H42Z M44 60L28 92L42 86L50 64L58 86L72 92L56 60Z").simplified();
        h["tac"] = y("M10 34L30 54L50 18L70 54L90 34L82 82H18Z O10 30 7 O50 14 7 O90 30 7 M18 86H82V94H18Z").simplified();
        h["simsek"] = y("M60 3L16 56H44L34 97L84 38H54Z");
        h["kelebek"] = y("M50 46C36 14 8 8 6 26C4 44 24 54 46 54C26 56 16 70 24 82C32 92 46 78 50 60C54 78 68 92 76 82C84 70 74 56 54 54C76 54 96 44 94 26C92 8 64 14 50 46Z M47 34H53V74H47Z").simplified();
        h["kiraz"] = y("O28 74 19 O72 78 19").united(y("~5 M28 56C32 36 46 22 62 8C66 28 72 42 72 60")).united(y("M62 8C76 2 92 8 96 20C82 26 68 22 62 8Z"));
        h["kedi"] = y("M14 10L36 26C45 23 55 23 64 26L86 10C92 24 93 38 90 48C96 72 76 92 50 92C24 92 4 72 10 48C7 38 8 24 14 10Z").subtracted(y("E33 52 5 7 E67 52 5 7 M44 64H56L50 70Z"));
        h["balik"] = y("M4 50C20 22 50 18 72 44L96 24C92 42 92 58 96 76L72 56C50 82 20 78 4 50Z").subtracted(y("O24 45 5"));
        h["kabarcik"] = y("~6 O50 50 42").united(y("~6 M24 44C27 32 34 26 44 23"));
        h["gunes"] = [&] { QPainterPath p = yolOku("O50 50 22"); for (int i = 0; i < 8; i++) { QTransform d; d.translate(50, 50); d.rotate(i * 45); QPainterPath e; e.addRoundedRect(-4, -47, 8, 17, 4, 4); p.addPath(d.map(e)); } p.setFillRule(Qt::WindingFill); return p; }();
        h["kar"] = [&] { QPainterPath p; p.setFillRule(Qt::WindingFill); for (int i = 0; i < 6; i++) { QTransform d; d.translate(50, 50); d.rotate(i * 60); p.addPath(d.map(yolOku("~7 M0 0V-44 M0 -26L-12 -38 M0 -26L12 -38"))); } return p; }();
        h["yaprak"] = y("M50 6C76 24 86 50 72 80C66 92 58 92 50 80C42 92 34 92 28 80C14 50 24 24 50 6Z");
        h["serit"] = y("M6 34H94V66H6Z");
        h["ok"] = y("~8 M10 78C26 34 56 22 88 30 M66 10L90 30L68 52");
        h["altcizgi"] = y("~7 M4 44C30 34 62 32 96 38C64 42 40 50 18 60C44 54 70 54 88 58");
        h["daire"] = y("~3.4 M22 22C52 2 92 16 95 48C98 82 58 98 30 90C2 82 -2 46 18 26C34 10 66 6 84 20");
        h["carpi"] = y("~14 M20 20L80 80 M80 20L20 80");
        h["kirikkalp"] = y("M50 90C22 68 5 52 5 32C5 17 16 8 28 8C38 8 46 14 50 23C54 14 62 8 72 8C84 8 95 17 95 32C95 52 78 68 50 90Z").subtracted(y("~7 M50 14L40 34L58 48L42 64L51 96"));
        h["yarasa"] = y("M50 34L56 24L60 34C70 26 84 22 98 26C88 34 88 46 86 58C78 50 70 52 66 62C60 56 54 60 50 72C46 60 40 56 34 62C30 52 22 50 14 58C12 46 12 34 2 26C16 22 30 26 40 34L44 24Z");
        h["imlec"] = y("M20 4L80 58H54L68 90L54 96L40 64L20 82Z");
        h["pikselkalp"] = y("M14 14H42V28H58V14H86V28H100V56H86V70H72V84H58V98H42V84H28V70H14V56H0V28H14Z");
        h["pikselyildiz"] = y("M42 0H58V28H72V42H100V58H72V72H58V100H42V72H28V58H0V42H28V28H42Z");
        h["seker"] = y("O50 50 24 M30 40L4 24V76L30 60Z M70 40L96 24V76L70 60Z");
        h["parla"] = yildizYolu(12, .62, .1);
        h["nokta"] = y("O50 50 40");
        h["halka"] = y("~12 O50 50 40");
        h["dalga"] = y("~9 M4 56C16 30 28 30 38 52C48 74 60 74 70 50C78 32 88 32 96 46");
        h["ucgen"] = y("~10 M50 12L90 82H10Z");
        h["zarf"] = y("~8 M8 22H92V80H8Z M8 24L50 56L92 24");
        h["tas"] = y("M26 14H74L96 40L50 94L4 40Z").subtracted(y("~4 M4 40H96 M26 14L36 40L50 94L64 40L74 14 M36 40L50 14L64 40"));
        return h;
    }();
    return t;
}
QStringList YaziSahne::sekiller() { auto l = sekilTablosu().keys(); l.sort(); return l; }

// ---------- uzaklık alanı ----------
static void edt1(float *f, int n, int adim, float *g, int *v, float *z) {      // Felzenszwalb: karesel uzaklık, tek boyut
    for (int i = 0; i < n; i++) g[i] = f[qsizetype(i) * adim];
    int k = 0; v[0] = 0; z[0] = -1e20f; z[1] = 1e20f;
    for (int q = 1; q < n; q++) {
        float s; do { const int r = v[k]; s = (g[q] - g[r] + float(q) * q - float(r) * r) / float(2 * (q - r)); } while (s <= z[k] && --k > -1);
        k++; v[k] = q; z[k] = s; z[k + 1] = 1e20f;
    }
    k = 0; for (int q = 0; q < n; q++) { while (z[k + 1] < q) k++; const int r = v[k]; f[qsizetype(q) * adim] = g[r] + float(q - r) * (q - r); }
}
static void edt2(QList<float> &a, int w, int h) {
    const int n = qMax(w, h) + 1; QList<float> g(n), z(n + 1); QList<int> v(n);
    for (int x = 0; x < w; x++) edt1(a.data() + x, h, w, g.data(), v.data(), z.data());
    for (int y = 0; y < h; y++) edt1(a.data() + qsizetype(y) * w, w, 1, g.data(), v.data(), z.data());
}

namespace {
struct Hucre { QPainterPath yol; QRectF r; double olc = 1; int x = 0, y = 0, en = 0, boy = 0; QRectF kap; };   // kap: şeklin 100'lük birimde pay dahil kutusu
struct Rol { QFont f; double olcek = 1, cap = 70; bool buyuk = false, kucuk = false, bitisik = false; };
struct Parca { QString anahtar; QPainterPath yol; QPointF kon; QRectF r; };                                    // bir harf (ya da bitişik yazıda bütün kelime)
struct Kelime { QString y; double t = 0, s = 0, son = -1, k = 1, en = 0, ust = 0, alt = 0, x = 0, yy = 0, aci = 0; int v = 0, renk = 0, plaka = 0, rol = 0, satir = 0; QList<Parca> p; QRectF kutu; };
struct Rnd { quint32 s; double operator()() { s = s * 1664525u + 1013904223u; return (s >> 8) / 16777216.0; } double ara(double a, double b) { return a + (b - a) * (*this)(); } };
}

// yazı tipinde ğ ş İ gibi harfler yoksa gövdesine kendi kalınlığında işaret eklenir (yoksa başka yazı tipinden sırıtan harf geliyor)
static QPainterPath isaret(ushort i, const QRawFont &rf, const QRectF &t) {
    double d = 16; const auto no = rf.glyphIndexesForString("i"); QRectF u; if (!no.isEmpty()) for (const auto &p : rf.pathForGlyph(no[0]).toSubpathPolygons()) if (u.isNull() || p.boundingRect().top() < u.top()) u = p.boundingRect(); if (!u.isEmpty() && u.height() < 45) d = u.width();
    const double x = t.center().x(), y = t.top() - d * .22, b = t.bottom(); QPainterPath c; QPainterPathStroker f; f.setWidth(d * .62); f.setCapStyle(Qt::RoundCap); f.setJoinStyle(Qt::RoundJoin);
    if (i == 0x307) { c.addEllipse(QPointF(x, y - d * .5), d * .5, d * .5); return c; }
    if (i == 0x306) { c.moveTo(x - d * .8, y - d * .85); c.quadTo(x, y + d * .25, x + d * .8, y - d * .85); }
    else if (i == 0x301) { c.moveTo(x - d * .25, y - d * .3); c.lineTo(x + d * .35, y - d * .85); }
    else if (i == 0x30C) { c.moveTo(x - d * .65, y - d * .9); c.lineTo(x, y - d * .3); c.lineTo(x + d * .65, y - d * .9); }
    else { const double q = i == 0x328 ? -1 : 1; f.setWidth(d * .5); c.moveTo(x, b - d * .15); c.lineTo(x - d * .08 * q, b + d * .22); c.cubicTo(x + d * .75 * q, b + d * .2, x + d * .7 * q, b + d * .95, x - d * .4 * q, b + d * .8); }
    return f.createStroke(c);
}
static void sekillendir(Kelime &k, const Rol &r, int rolNo, const QLocale &dil, bool dikey) {      // 100 px'te harf yolları
    QString m = r.buyuk ? dil.toUpper(k.y) : r.kucuk ? dil.toLower(k.y) : k.y;
    // bağlı el yazısında baştan sona büyük harf okunmuyor: PADRES -> Padres
    if (r.bitisik && m.size() > 2 && m == dil.toUpper(m) && m != dil.toLower(m)) m = m.left(1) + dil.toLower(m.mid(1));
    // küçük harfi de büyük çizilen yazı tiplerinde "i" noktasız kalıyor: Türkçede İ/I ayrımı elle yapılır
    if (dil.language() == QLocale::Turkish || dil.language() == QLocale::Azerbaijani) if (m.contains(u'i')) {
        const auto f = QRawFont::fromFont(r.f); const auto boy = [&](QChar c) { const auto n = f.glyphIndexesForString(QString(c)); return n.isEmpty() || !n[0] ? 0. : f.pathForGlyph(n[0]).boundingRect().height(); };
        const double i = boy(u'i'), I = boy(u'I'), x = boy(u'x'), X = boy(u'X'); if (i > 0 && X > 0 && i < I * 1.08 && x > X * .93) m.replace(u'i', QChar(0x130)).replace(QChar(0x131), u'I');
    }
    const auto dizgi = [&](const QString &s, double ox, double oy) {
        QString duz = s; QHash<int, ushort> ek; const auto ana = QRawFont::fromFont(r.f);
        for (int i = 0; i < duz.size(); i++) if (duz[i].unicode() > 127 && !ana.supportsCharacter(duz[i])) { const QString a = duz[i].decomposition(); if (a.size() == 2 && ana.supportsCharacter(a[0]) && QStringLiteral("\u0306\u0327\u0307\u0301\u030C\u0328").contains(a[1])) { duz[i] = a[0]; ek[i] = a[1].unicode(); } }
        // önce yedek yazı tipi aramadan: arama, yazı tipi kilidini onlarca ms tutup ekrandaki öbür yazıları bekletiyor. Eksik harf çıkarsa yedekli dizilir
        QTextLayout tl(duz, r.f); QTextLine l; const auto diz = [&](const QFont &f) { tl.clearLayout(); tl.setFont(f); tl.beginLayout(); l = tl.createLine(); l.setLineWidth(1e6); tl.endLayout(); return tl.glyphRuns(-1, -1, QTextLayout::RetrieveAll); };
        auto kosu = diz(r.f); if (std::any_of(kosu.cbegin(), kosu.cend(), [](const QGlyphRun &g) { return g.glyphIndexes().contains(0u); })) { QFont y = r.f; y.setStyleStrategy(QFont::StyleStrategy(y.styleStrategy() & ~QFont::NoFontMerging)); kosu = diz(y); }
        const double tab = l.ascent();
        for (const auto &g : std::as_const(kosu)) {
            const auto rf = g.rawFont(); const auto no = g.glyphIndexes(); const auto kn = g.positions(); const auto si = g.stringIndexes(); const bool sahteEgik = r.f.italic() && rf.style() == QFont::StyleNormal;
            for (int i = 0; i < no.size(); i++) {
                QPainterPath y = rf.pathForGlyph(no[i]); if (y.isEmpty()) continue;
                const ushort im = ek.isEmpty() ? 0 : ek.value(int(si.value(i, -1)), 0); if (im) { y.setFillRule(Qt::WindingFill); y = y.united(isaret(im, rf, y.boundingRect())); }
                if (sahteEgik) y = QTransform(1, 0, -.2, 1, 0, 0).map(y);
                y.setFillRule(Qt::WindingFill); QPointF p = kn[i] - QPointF(0, tab) + QPointF(ox, oy);
                if (const int s = si.value(i, -1); !dikey && s >= 0 && s < duz.size() && QStringLiteral("'\u2019").contains(duz[s])) p.ry() += qMax(0., -r.cap * .95 - (y.boundingRect().top() + p.y()));      // kesme işareti harflerin üstünde uçmasın
                k.p << Parca{QString("%1/%2/%3/%4/%5").arg(rolNo).arg(rf.familyName()).arg(rf.weight()).arg(no[i]).arg(im), y, p, y.boundingRect().translated(p)};
            }
        }
        return l.naturalTextWidth();
    };
    if (dikey) {                                          // Japonca dikey dizim: harfler alt alta
        double y = 0; for (const QChar c : m) { const int n = k.p.size(); const double w = dizgi(QString(c), 0, y + 88); for (int i = n; i < k.p.size(); i++) { auto &p = k.p[i]; p.kon.rx() += 50 - w / 2; if (QStringLiteral("ー〜～（）「」…―-()").contains(c)) { const auto mr = p.yol.boundingRect().center(); QTransform d; d.translate(mr.x(), mr.y()); d.rotate(90); d.translate(-mr.x(), -mr.y()); p.yol = d.map(p.yol); p.anahtar += "d"; } p.r = p.yol.boundingRect().translated(p.kon); } y += 104; }
        k.en = 100; k.ust = 0; k.alt = y;
    } else {
        k.en = dizgi(m, 0, 0); if (k.p.isEmpty()) return;
        // harflerin gerçek sınırı: taşan başlangıç/kuyruklar da hesaba katılsın
        QRectF b; for (const auto &p : k.p) b |= p.r; const double sol = qMin(0., b.left()), sag = qMax(k.en, b.right());
        for (auto &p : k.p) { p.kon.rx() -= sol; p.r.translate(-sol, 0); } k.en = sag - sol;
        k.ust = qMax(-b.top(), r.cap * .92); k.alt = qMax(b.bottom(), 0.);
    }
    if (r.bitisik && k.p.size() > 1) {                    // bağlı el yazısı: kelime tek parça
        QPainterPath t; t.setFillRule(Qt::WindingFill); for (const auto &p : k.p) t.addPath(p.yol.translated(p.kon));
        k.p = {Parca{"kelime/" + QString::number(rolNo) + "/" + m, t, {}, t.boundingRect()}};
    }
}

// kelimeleri r satıra böl: en geniş satır en dar olsun
static QList<int> bol(const QList<Kelime> &k, int bas, int son, int r, double ara) {
    const int n = son - bas; QList<QList<double>> d(n + 1, QList<double>(r + 1, 1e18)); QList<QList<int>> o(n + 1, QList<int>(r + 1, 0)); d[0][0] = 0;
    for (int i = 1; i <= n; i++) for (int s = 1; s <= qMin(i, r); s++) { double w = 0; for (int j = i - 1; j >= s - 1; j--) { w += k[bas + j].en * k[bas + j].k + (j < i - 1 ? ara * (k[bas + j].k + k[bas + j + 1].k) / 2 : 0); const double m = qMax(d[j][s - 1], w); if (m < d[i][s] - 1e-6) { d[i][s] = m; o[i][s] = j; } } }
    QList<int> c; for (int i = n, s = r; s > 0; i = o[i][s], s--) c.prepend(bas + o[i][s]); return c;                    // satır başları
}
struct Satir { int a, b; double w = 0, ust = 0, alt = 0, olc = 1; };
static QList<Satir> satirlar(const QList<Kelime> &k, const QList<int> &bas, double ara) {
    QList<Satir> l; for (int i = 0; i < bas.size(); i++) { Satir s{bas[i], i + 1 < bas.size() ? bas[i + 1] : int(k.size())}; for (int j = s.a; j < s.b; j++) { s.w += k[j].en * k[j].k + (j > s.a ? ara * (k[j].k + k[j - 1].k) / 2 : 0); s.ust = qMax(s.ust, k[j].ust * k[j].k); s.alt = qMax(s.alt, k[j].alt * k[j].k); } l << s; }
    return l;
}

std::shared_ptr<YaziMal> YaziSahne::hazirla(const QVariantMap &v) {
    auto mal = std::make_shared<YaziMal>();
    const double W = v["en"].toDouble(), H = v["boy"].toDouble(); if (W < 8 || H < 8) return mal;
    Rnd rnd{quint32(v["tohum"].toUInt() * 2654435761u + 12345u)}; const QLocale dil(v.value("dil", "en").toString());
    const auto al = v["alan"].toList(); const QRectF A = al.size() == 4 ? QRectF(al[0].toDouble() * W, al[1].toDouble() * H, al[2].toDouble() * W, al[3].toDouble() * H) : QRectF(W * .1, H * .2, W * .8, H * .6);
    const QString duzen = v.value("duzen", "merkez").toString(); const bool dikey = duzen == "dikey";
    const double yayilma = v.value("yayilma", .3).toDouble(), sik = qBound(1., v.value("sik", 1).toDouble(), 3.), araK = v.value("ara", .26).toDouble() * 100, satirAra = v.value("satirAra", .2).toDouble() * 100, enBuyuk = v.value("enBuyuk", .3).toDouble() * H;

    QList<Rol> roller;
    for (const auto &x : v["yazilar"].toList()) {
        const auto m = x.toMap(); Rol r; r.f.setFamilies(m["aileler"].toStringList()); r.f.setPixelSize(100); const int ag = m.value("agirlik", 400).toInt(); r.f.setWeight(QFont::Weight(ag)); r.f.setVariableAxis("wght", ag); r.f.setItalic(m["italik"].toBool()); r.f.setHintingPreference(QFont::PreferNoHinting); r.f.setStyleStrategy(QFont::StyleStrategy(QFont::PreferOutline | QFont::PreferAntialias | QFont::NoFontMerging));
        if (const double h = m["harfAra"].toDouble(); h != 0) r.f.setLetterSpacing(QFont::AbsoluteSpacing, h * 100);
        r.olcek = m.value("olcek", 1).toDouble(); r.buyuk = m["buyuk"].toBool(); r.kucuk = m["kucuk"].toBool(); r.bitisik = m["bitisik"].toBool(); r.cap = qBound(45., QFontMetricsF(r.f).capHeight(), 90.); roller << r;
    }
    if (roller.isEmpty()) roller << Rol{};

    // ---------- kelimeler ----------
    QList<Kelime> k;
    for (const auto &x : v["kelimeler"].toList()) {
        const auto m = x.toMap(); Kelime w; w.y = m["y"].toString(); w.t = m["t"].toDouble(); w.s = m.value("s", w.t + .3).toDouble(); w.son = m.value("son", -1).toDouble(); w.v = m["v"].toInt(); w.renk = m["renk"].toInt(); w.plaka = m.value("plaka", 8).toInt();
        w.rol = qBound(0, m["rol"].toInt(), int(roller.size()) - 1); const Rol &r = roller[w.rol]; w.k = r.olcek * m.value("olcek", 1).toDouble(); sekillendir(w, r, w.rol, dil, dikey); if (!w.p.isEmpty()) k << w;
    }
    const double cikis = v.value("cikis", 1e6).toDouble(), egim = v.value("egim", 0).toDouble();
    if (!k.isEmpty()) {
        const int n = k.size(); double s = 1; const auto sig = [&](double w, double h) { return qMin(qMin(A.width() / qMax(1., w), A.height() / qMax(1., h)), enBuyuk / 100); };
        if (duzen == "tek") {                             // her an tek kelime, tam ortada
            for (auto &w : k) { const double z = sig(w.en * w.k, (w.ust + w.alt) * w.k); w.k *= z; w.x = A.center().x() - w.en * w.k / 2; w.yy = A.center().y() + (w.ust - w.alt) * w.k / 2; }
        } else if (dikey) {                               // sütunlar sağdan sola
            double x = 0, y = 0, enAlt = 0; const double sinir = 1040; for (auto &w : k) { if (y > 0 && y + w.alt * w.k > sinir) { y = 0; x -= 135; } w.x = x; w.yy = y; y += w.alt * w.k + 30; enAlt = qMax(enAlt, y); }
            const double w0 = -x + 100; s = sig(w0, enAlt); for (auto &w : k) { w.x = A.center().x() + (w.x + w0 / 2 - 100) * s; w.yy = A.center().y() + (w.yy - enAlt / 2) * s; w.k *= s; }
        } else {
            int hero = -1; for (int i = 0; i < n; i++) if (k[i].v == 1 && hero < 0) hero = i;
            QList<Satir> en; double enS = -1; const bool blok = duzen == "blok"; const int enCok = qMin(n, v.value("enCokSatir", 5).toInt());
            const auto dene = [&](const QList<int> &bas, double pay) {
                auto l = satirlar(k, bas, araK); double w = 0, h = 0; for (const auto &x : l) w = qMax(w, x.w);
                if (blok) { double enDar = 1e9; for (auto &x : l) enDar = qMin(enDar, w / x.w); for (auto &x : l) x.olc = qMin(w / x.w, enDar * 2.6); }
                for (int i = 0; i < l.size(); i++) h += (l[i].ust + l[i].alt) * l[i].olc + (i ? satirAra * .5 * (l[i].olc + l[i - 1].olc) : 0);
                double z = sig(w, h); if (blok) { double hz = 1e9; for (const auto &x : l) hz = qMin(hz, enBuyuk * 1.5 / ((x.ust + x.alt) * x.olc)); z = qMin(qMin(A.width() / w, A.height() / h), hz); }
                if (z * pay > enS) { enS = z * pay; en = l; s = z; }
            };
            for (int r = 1; r <= enCok; r++) dene(bol(k, 0, n, r, araK), r == 1 && n > 3 ? .8 : 1);
            if (hero >= 0 && n > 2 && v.value("kahramanAyri", true).toBool())                                   // vurgulu kelime kendi satırında
                for (int a = hero ? 1 : 0; a <= (hero ? 2 : 0) && a <= hero; a++) for (int b = hero < n - 1 ? 1 : 0; b <= (hero < n - 1 ? 2 : 0) && b <= n - 1 - hero; b++) { QList<int> c; if (a) c += bol(k, 0, hero, a, araK); c << hero; if (b) c += bol(k, hero + 1, n, b, araK); if (c.size() <= enCok + 1) dene(c, 1.12); }
            double h = 0; for (int i = 0; i < en.size(); i++) h += (en[i].ust + en[i].alt) * en[i].olc + (i ? satirAra * .5 * (en[i].olc + en[i - 1].olc) : 0);
            double y = A.center().y() - h * s / 2, enW = 0; for (const auto &x : en) enW = qMax(enW, x.w * x.olc); if (duzen == "alt") y = A.bottom() - h * s;
            const bool sagdan = std::any_of(k.begin(), k.end(), [](const Kelime &w) { return w.y.isRightToLeft(); }); const double basamak = duzen == "basamak" ? v.value("basamak", .5).toDouble() * 100 * s : 0;
            for (int i = 0; i < en.size(); i++) {
                const auto &r = en[i]; if (i) y += satirAra * .5 * (r.olc + en[i - 1].olc) * s; y += r.ust * r.olc * s;
                double x = duzen == "sol" || duzen == "basamak" ? A.center().x() - enW * s / 2 : duzen == "sag" ? A.center().x() + enW * s / 2 - r.w * r.olc * s : A.center().x() - r.w * r.olc * s / 2;
                if (basamak != 0) x = qBound(A.left(), A.center().x() - r.w * r.olc * s / 2 + (i - (en.size() - 1) / 2.) * basamak * 2, qMax(A.left(), A.right() - r.w * r.olc * s));
                double ilerle = sagdan ? r.w * r.olc * s : 0;
                for (int j = r.a; j < r.b; j++) {
                    auto &w = k[j]; const double kk = w.k * r.olc * s, on = j > r.a ? araK * (k[j - 1].k / (r.olc * s) + w.k) / 2 * r.olc * s : 0;
                    if (sagdan) { ilerle -= on + w.en * kk; w.x = x + ilerle; } else { ilerle += on; w.x = x + ilerle; ilerle += w.en * kk; }
                    // satırdaki küçük kelimeler dikeyde biraz ortalansın
                    w.yy = y - (r.ust - w.ust * w.k) * r.olc * s * v.value("orta", 0).toDouble(); w.k = kk; w.satir = i;
                }
                y += r.alt * r.olc * s;
            }
        }
        if (duzen == "daginik") for (auto &w : k) { w.x += rnd.ara(-.1, .1) * 100 * w.k; w.yy += rnd.ara(-.13, .13) * 100 * w.k * (v["plakali"].toBool() ? .35 : 1); }
        for (auto &w : k) w.aci = egim ? rnd.ara(-egim, egim) : 0;
        // geniş kağıt eğilince ucu komşu satırı örtüyor: kelime uzadıkça eğim azalır
        if (v["plakali"].toBool() && n > 1) for (auto &w : k) { const double enCok = std::atan(22 / qMax(1., w.en)) * 180 / M_PI; w.aci = qBound(-enCok, w.aci, enCok); }
    }

    // kağıtlar gerçek boylarıyla ölçülür: alt satırın kağıdı üsttekinin yazısını örtüyorsa aşağı iner, sonra hepsi yeniden ortalanır
    if (v["plakali"].toBool() && !dikey && duzen != "tek" && k.size() > 1) {
        const double payX = v.value("plakaPay", .14).toDouble(), payY = v.value("plakaPayY", .1).toDouble();
        const auto kagit = [&](const Kelime &w) { QRectF b; for (const auto &p : w.p) b |= p.r; const double e = 100 * w.k, a = std::abs(w.aci) * M_PI / 180, x = b.width() * w.k / 2 + e * payX, y = b.height() * w.k / 2 + e * payY; const QPointF m(w.x + b.center().x() * w.k, w.yy + b.center().y() * w.k); const double X = x * cos(a) + y * sin(a), Y = y * cos(a) + x * sin(a); return QRectF(m.x() - X, m.y() - Y, 2 * X, 2 * Y); };
        const int son = k.last().satir; double in = 0;
        for (int s = 1; s <= son; s++) {
            double it = 0; for (const auto &alt : k) if (alt.satir == s) for (const auto &ust : k) if (ust.satir == s - 1) { const QRectF u = kagit(ust), a = kagit(alt); if (a.left() < u.right() && a.right() > u.left()) it = qMax(it, u.bottom() - a.top() - 100 * ust.k * payY); }
            if (it > 0) { in += it; for (auto &w : k) if (w.satir >= s) w.yy += it; }
        }
        if (in > 0) {
            QRectF b; for (const auto &w : k) b |= kagit(w); const double z = qMin(1., H * .92 / b.height()); const QPointF m = b.center(); const double ortaY = qBound(H * .04 + b.height() * z / 2, m.y() - in / 2, H * .96 - b.height() * z / 2);
            for (auto &w : k) { w.x = m.x() + (w.x - m.x()) * z; w.yy = ortaY + (w.yy - m.y()) * z; w.k *= z; }
        }
    }

    // ---------- atlas hücreleri ----------
    QHash<QString, int> yer; QList<Hucre> h;
    const auto hucre = [&](const QString &ad, const QPainterPath &yol, double px, double ust) {                  // px: 100 birimin ekrandaki boyu
        const QString a = ad + "@" + QString::number(qRound(px)); if (const auto i = yer.constFind(a); i != yer.constEnd()) return *i;
        Hucre c; c.r = yol.boundingRect(); c.olc = qBound(.02, qMin(qMin(px, ust) / 100, 1500 / qMax(1., qMax(c.r.width(), c.r.height()))), 12.); const double pay = yayilma * 100 + 2 / c.olc; c.kap = c.r.adjusted(-pay, -pay, pay, pay); c.yol = yol; c.en = std::ceil(c.kap.width() * c.olc) + 1; c.boy = std::ceil(c.kap.height() * c.olc) + 1;
        yer.insert(a, h.size()); h << c; return int(h.size() - 1);
    };
    QList<float> &K = mal->kose; QList<quint32> &D = mal->dizin; QRectF butun;
    struct Dort { int hc; QPointF m; double px, aci; QPointF pivot; float z[4], e[4], e2[4]; bool oranli; double x0, x1; QPointF yarim; };
    QList<QList<Dort>> kat(5);                            // 0 gölge 1 parlama 2 kontur 3 dolgu 4 (plaka, en altta çizilir)
    const bool golge = v["golgeli"].toBool(), parla = v["parlak"].toBool(), kontur = v["konturlu"].toBool(), birim = v["kelimeBirim"].toBool(), plaka = v["plakali"].toBool(), kelimeSirasi = v["kelimeSirasi"].toBool();
    const double harfAra = v.value("harfAra", .5).toDouble(), cikisAra = v.value("cikisAra", .12).toDouble();
    int harfNo = 0, topHarf = 0; for (const auto &w : k) topHarf += w.p.size(); mal->harf = topHarf;
    QList<QList<Dort>> hepsi;                             // kelime sırasıyla çizim isteniyorsa her kelime ayrı grup
    const auto kosele = [&](const Dort &d) {
        const quint32 b = K.size() / 20; double x0, y0, x1, y1, u0 = 0, v0 = 0, u1 = 0, v1 = 0, ku = 0, kv = 0;
        if (d.hc >= 0) { const auto &c = h[d.hc]; x0 = c.kap.left() * d.px / 100; y0 = c.kap.top() * d.px / 100; x1 = x0 + (c.en / c.olc) * d.px / 100; y1 = y0 + (c.boy / c.olc) * d.px / 100; u0 = double(c.x) / mal->en; v0 = double(c.y) / mal->boy; u1 = double(c.x + c.en) / mal->en; v1 = double(c.y + c.boy) / mal->boy; ku = 100 * c.olc / mal->en; kv = 100 * c.olc / mal->boy; }
        else { x0 = -d.yarim.x() - d.px * .4; x1 = -x0; y0 = -d.yarim.y() - d.px * .4; y1 = -y0; u0 = x0; u1 = x1; v0 = y0; v1 = y1; }
        const double ca = cos(d.aci), sa = sin(d.aci);
        for (int i = 0; i < 4; i++) {
            const double x = i & 1 ? x1 : x0, y = i & 2 ? y1 : y0, X = d.m.x() + x * ca - y * sa, Y = d.m.y() + x * sa + y * ca;
            const float o = d.oranli ? float((x - d.x0) / qMax(1e-3, d.x1 - d.x0)) : d.e2[0];
            const float q[20] = {float(X), float(Y), float(i & 1 ? u1 : u0), float(i & 2 ? v1 : v0), float(d.m.x() + d.pivot.x() * ca - d.pivot.y() * sa), float(d.m.y() + d.pivot.x() * sa + d.pivot.y() * ca), float(ku), float(kv), d.z[0], d.z[1], d.z[2], d.z[3], d.e[0], d.e[1], d.e[2], d.e[3], o, d.e2[1], d.e2[2], d.e2[3]};
            const int bas = K.size(); K.resize(bas + 20); std::copy(q, q + 20, K.begin() + bas);
        }
        D << b << b + 1 << b + 2 << b + 1 << b + 3 << b + 2;
    };
    for (int i = 0; i < k.size(); i++) {
        auto &w = k[i]; const double kr = rnd(), ck = w.son >= 0 ? w.son : cikis; QRectF b; for (const auto &p : w.p) b |= p.r; const QPointF om = b.center() * w.k; const double px = 100 * w.k, a = w.aci * M_PI / 180, ca = cos(a), sa = sin(a);
        // kelime kendi ortasında döner
        const QPointF mer(w.x + om.x(), w.yy + om.y()); w.kutu = QRectF(mer - QPointF(b.width(), b.height()) * w.k / 2, QSizeF(b.width(), b.height()) * w.k); butun |= w.kutu;
        QList<QList<Dort>> yk(5);
        const auto zaman = [&](Dort &d, double gir, double cik) { d.z[0] = gir; d.z[1] = cik; d.z[2] = w.t; d.z[3] = w.s; };
        if (plaka) { Dort d{-1, mer, px, a, {}, {}, {4, float(w.plaka), float(rnd()), float(kr)}, {0, 0, float(px), 1}, false, 0, 0, QPointF(w.kutu.width() / 2 + px * v.value("plakaPay", .14).toDouble(), w.kutu.height() / 2 + px * v.value("plakaPayY", .1).toDouble())}; d.e2[0] = d.yarim.x(); d.e2[1] = d.yarim.y(); zaman(d, w.t, ck); yk[4] << d; }
        for (int j = 0; j < w.p.size(); j++) {
            const auto &p = w.p[j]; const int hc = hucre(p.anahtar, p.yol, px * sik, 190 * sik); const double r = rnd(); const QPointF g = p.kon * w.k - om; const QPointF yer2(mer.x() + g.x() * ca - g.y() * sa, mer.y() + g.x() * sa + g.y() * ca), pm = p.yol.boundingRect().center() * w.k;
            Dort d{hc, yer2, px, a, birim ? QPointF(-g.x(), -g.y()) : pm, {}, {3, float(w.renk), float(r), float(kr)}, {0, float(w.v), float(px), 0}, true, (b.left() * w.k - p.kon.x() * w.k), (b.right() * w.k - p.kon.x() * w.k), {}};
            zaman(d, w.t + (birim ? 0 : qMin((w.s - w.t) * harfAra, .07 * w.p.size()) * j / qMax(1, int(w.p.size()))), w.son >= 0 ? ck : ck + cikisAra * (harfNo + r) / qMax(1, topHarf)); harfNo++;
            if (golge) { d.e[0] = 0; yk[0] << d; } if (parla) { d.e[0] = 1; yk[1] << d; } if (kontur) { d.e[0] = 2; yk[2] << d; } d.e[0] = 3; yk[3] << d;
        }
        if (kelimeSirasi) { QList<Dort> t; for (int q : {4, 0, 1, 2, 3}) t += yk[q]; hepsi << t; } else for (int q = 0; q < 5; q++) kat[q] += yk[q];
    }

    // ---------- süsler: patlama (2), pırıltı (3), yapışık (4), uçuşan tane (5) ----------
    QList<Dort> sus, susArka;
    for (const auto &x : v["susler"].toList()) {
        const auto m = x.toMap(); const QString tur = m["tur"].toString(); const auto sk = m["sekiller"].toStringList(); if (sk.isEmpty()) continue;
        const int ki = m.value("kelime", -1).toInt(); const int adet = m.value("adet", 1).toInt(); const auto by = m["boy"].toList(); const double b0 = by.value(0).toDouble(), b1 = by.value(1, b0).toDouble(); const auto rl = m["renkler"].toList(); const bool ks = m.value("konturlu", kontur).toBool(), arkaV = m["arka"].toBool();
        const Kelime *w = ki >= 0 && ki < k.size() ? &k[ki] : nullptr; const QRectF kt = w ? w->kutu : butun.isNull() ? QRectF(A) : butun;
        for (int i = 0; i < adet; i++) {
            const QString s = sk[int(rnd() * sk.size()) % sk.size()]; const auto sy = sekilTablosu().constFind(s); if (sy == sekilTablosu().constEnd()) continue;
            const double r = rnd(), kr = rnd(), px = rnd.ara(b0, b1) * (tur == "tane" ? H : w ? qMax(24., 100 * w->k) : H); const double genis = tur == "yapisik" ? m.value("genis", 0).toDouble() : 0; const int hc = genis > 0 ? -1 : hucre("sekil/" + s, *sy, (tur == "tane" ? b1 * H : px) * sik, 150 * sik); const float rn = rl.isEmpty() ? 8 : rl[int(rnd() * rl.size()) % rl.size()].toFloat();
            Dort d{hc, {}, px, 0, QPointF(px / 2, px / 2), {}, {3, rn, float(r), float(kr)}, {0, 0, float(px), 2}, false, 0, 0, {}}; const double t = m.value("t", w ? w->t : 0).toDouble(); d.z[0] = t; d.z[1] = m.value("cikis", w && w->son >= 0 ? w->son : cikis).toDouble(); d.z[2] = t; d.z[3] = w ? w->s : t + .4;
            QPointF mer = kt.center(); bool arka = arkaV;
            if (tur == "patlama") { d.e2[0] = kt.width() / 2; d.e2[1] = kt.height() / 2; }
            else if (tur == "pirilti") { d.e2[3] = 3; const double q = rnd.ara(0, 2 * M_PI), u = rnd.ara(.86, 1.12); mer += QPointF(cos(q) * (kt.width() / 2 + px * .3) * u, sin(q) * (kt.height() / 2 + px * .3) * u); }
            else if (tur == "yapisik") { d.e2[3] = 4; const auto yr = m["yer"].toList(); const double dx = yr.value(0).toDouble(), dy = yr.value(1).toDouble(), bx = genis; mer += QPointF(dx * kt.width() / 2, dy * kt.height() / 2); d.aci = m["aci"].toDouble() * M_PI / 180; d.oranli = true; d.x0 = 0; d.x1 = px;
                if (bx > 0 && w) {                     // kelimeyi saran çizgi: kalınlığı yazıya göre, boyu kelimeye göre
                    const bool alti = s == "altcizgi"; const double em = qMax(24., 100 * w->k), sigan = 2 * qMin(kt.center().x(), W - kt.center().x()) - W * .05, yeni = qMin(kt.width() * bx + em * .2, sigan), by = alti ? 1.05 : kt.height() * 1.62 / em; QTransform q; q.scale(yeni / em, by); QPainterPathStroker f; f.setWidth(alti ? 8 : 7); f.setCapStyle(Qt::RoundCap); f.setJoinStyle(Qt::RoundJoin); auto c = f.createStroke(q.map(yolOku(alti ? "M4 44C30 34 62 32 96 38C64 42 40 50 18 60C44 54 70 54 88 58" : "M22 22C52 2 92 16 95 48C98 82 58 98 30 90C2 82 -2 46 18 26C34 10 66 6 84 20"))); c.setFillRule(Qt::WindingFill);
                    d.hc = hucre(QString("cizgi/%1/%2/%3").arg(s).arg(yeni).arg(by), c, em * sik, 420 * sik); d.px = em; d.e2[2] = em; d.pivot = QPointF(yeni / 2, by * em / 2); d.x1 = yeni; // kelime eğikse çizgi de onunla eğilir; uzun kelimede kendi eğimi azalır ki ucu harflere girmesin
                    const double wa = w->aci * M_PI / 180, kay = alti ? kt.height() / 2 + em * .3 : 0; d.aci = wa + d.aci * qMin(1., em * 2.5 / yeni); mer = kt.center() + QPointF(-sin(wa) * kay, cos(wa) * kay);
                    // sığmayan çizgi çizilmez; çizgi ve halka hep yazının arkasında
                    const double yb = (alti ? em * .22 : by * em / 2) + std::abs(sin(d.aci)) * yeni / 2; if (yeni < kt.width() * (alti ? .9 : 1.12) || mer.y() + yb > H * .985 || mer.y() - yb < H * .015) continue;
                    arka = true; } }
            else { d.e2[3] = 5; d.e2[0] = rnd(); mer = QPointF(0, 0); }
            const double c = cos(d.aci), q = sin(d.aci); d.m = mer - QPointF(d.pivot.x() * c - d.pivot.y() * q, d.pivot.x() * q + d.pivot.y() * c);
            auto &hd = arka ? susArka : sus; if (ks) { d.e[0] = 2; hd << d; } d.e[0] = 3; hd << d;
        }
    }

    // ---------- yerleştir ve uzaklık alanını hesapla ----------
    QList<int> sirala(h.size()); std::iota(sirala.begin(), sirala.end(), 0); std::sort(sirala.begin(), sirala.end(), [&](int a, int b) { return h[a].boy > h[b].boy; });
    double top = 0; int enG = 256; for (const auto &c : h) { top += double(c.en + 1) * (c.boy + 1); enG = qMax(enG, c.en + 1); } mal->en = qMin(8192, qMax(enG, int(std::ceil(std::sqrt(top * 1.15) / 64) * 64)));
    int x = 0, y = 0, sb = 0; for (int i : sirala) { auto &c = h[i]; if (x + c.en + 1 > mal->en) { x = 0; y += sb + 1; sb = 0; } c.x = x; c.y = y; x += c.en + 1; sb = qMax(sb, c.boy); } mal->boy = y + sb;
    if (h.isEmpty() || mal->boy < 1) return mal;
    QList<float> alan(qsizetype(mal->en) * mal->boy, 0.f);
    for (const auto &c : h) {
        QImage im(c.en, c.boy, QImage::Format_Grayscale8); im.fill(0); { QPainter p(&im); p.setRenderHint(QPainter::Antialiasing); p.scale(c.olc, c.olc); p.translate(-c.kap.left(), -c.kap.top()); p.fillPath(c.yol, Qt::white); }
        QList<float> dis(c.en * c.boy), ic(c.en * c.boy);
        for (int yy = 0; yy < c.boy; yy++) { const uchar *s = im.constScanLine(yy); for (int xx = 0; xx < c.en; xx++) { const float a = s[xx] / 255.f; const int i = yy * c.en + xx; dis[i] = s[xx] == 255 ? 0 : s[xx] == 0 ? 1e20f : std::pow(qMax(0.f, .5f - a), 2.f); ic[i] = s[xx] == 255 ? 1e20f : s[xx] == 0 ? 0 : std::pow(qMax(0.f, a - .5f), 2.f); } }
        edt2(dis, c.en, c.boy); edt2(ic, c.en, c.boy); const float bol2 = float(1 / (yayilma * 100 * c.olc));      // yayılma payı -> 1
        for (int yy = 0; yy < c.boy; yy++) { float *g = alan.data() + qsizetype(c.y + yy) * mal->en + c.x; for (int xx = 0; xx < c.en; xx++) { const int i = yy * c.en + xx; g[xx] = qBound(0.f, .5f + .5f * (std::sqrt(ic[i]) - std::sqrt(dis[i])) * bol2, 1.f); } }
    }
    mal->alan.resize(alan.size() * sizeof(qfloat16)); qFloatToFloat16(reinterpret_cast<qfloat16 *>(mal->alan.data()), alan.constData(), alan.size());
    for (const auto &d : susArka) kosele(d);
    if (kelimeSirasi) for (const auto &g : hepsi) for (const auto &d : g) kosele(d); else for (int q : {4, 0, 1, 2, 3}) for (const auto &d : kat[q]) kosele(d);
    for (const auto &d : sus) kosele(d);
    mal->kutu = butun; return mal;
}

// ---------- çizim ----------
namespace {
struct AlanDoku : QSGTexture {
    QByteArray v; QSize b; QRhiTexture *d = nullptr;
    ~AlanDoku() override { if (d) d->deleteLater(); }
    qint64 comparisonKey() const override { return qint64(quintptr(this)); }
    QRhiTexture *rhiTexture() const override { return d; }
    QSize textureSize() const override { return b; }
    bool hasAlphaChannel() const override { return true; }
    bool hasMipmaps() const override { return false; }
    void commitTextureOperations(QRhi *r, QRhiResourceUpdateBatch *u) override {
        if (v.isEmpty()) return;
        d = r->newTexture(QRhiTexture::R16F, b); if (!d->create()) qWarning("yazı atlası oluşturulamadı");
        QRhiTextureSubresourceUploadDescription y(v); y.setDataStride(b.width() * 2); u->uploadTexture(d, QRhiTextureUploadDescription({0, 0, y})); v.clear();
    }
};
struct YaziMalzeme : QSGMaterial {
    YaziBirim b; std::unique_ptr<AlanDoku> doku;
    YaziMalzeme() { setFlag(Blending); setFlag(NoBatching); }
    QSGMaterialType *type() const override { static QSGMaterialType t; return &t; }
    QSGMaterialShader *createShader(QSGRendererInterface::RenderMode) const override;
    int compare(const QSGMaterial *o) const override { return this == o ? 0 : this < o ? -1 : 1; }
};
struct YaziGolge : QSGMaterialShader {
    YaziGolge() { setShaderFileName(VertexStage, ":/qt/qml/Mirilti/edit/yazi.vert.qsb"); setShaderFileName(FragmentStage, ":/qt/qml/Mirilti/edit/yazi.frag.qsb"); }
    bool updateUniformData(RenderState &s, QSGMaterial *y, QSGMaterial *) override {
        auto *m = static_cast<YaziMalzeme *>(y); char *u = s.uniformData()->data(); if (s.isMatrixDirty()) memcpy(u, s.combinedMatrix().constData(), 64);
        YaziBirim b = m->b; b.genel[0] = s.opacity(); memcpy(u + 64, &b, sizeof b); return true;
    }
    void updateSampledImage(RenderState &s, int, QSGTexture **t, QSGMaterial *y, QSGMaterial *) override {
        auto *m = static_cast<YaziMalzeme *>(y); m->doku->setFiltering(QSGTexture::Linear); m->doku->commitTextureOperations(s.rhi(), s.resourceUpdateBatch()); *t = m->doku.get();
    }
};
QSGMaterialShader *YaziMalzeme::createShader(QSGRendererInterface::RenderMode) const { return new YaziGolge; }
struct YaziDugum : QSGGeometryNode {
    std::shared_ptr<YaziMal> mal; YaziMalzeme m; QSGGeometry g{ozellik(), 0, 0, QSGGeometry::UnsignedIntType};
    static const QSGGeometry::AttributeSet &ozellik() {
        static const QSGGeometry::Attribute a[] = {QSGGeometry::Attribute::create(0, 4, QSGGeometry::FloatType, true), QSGGeometry::Attribute::create(1, 4, QSGGeometry::FloatType), QSGGeometry::Attribute::create(2, 4, QSGGeometry::FloatType), QSGGeometry::Attribute::create(3, 4, QSGGeometry::FloatType), QSGGeometry::Attribute::create(4, 4, QSGGeometry::FloatType)};
        static const QSGGeometry::AttributeSet s = {5, 80, a}; return s;
    }
    YaziDugum() { g.setDrawingMode(QSGGeometry::DrawTriangles); setGeometry(&g); setMaterial(&m); }
    void kur(const std::shared_ptr<YaziMal> &y) {
        mal = y; g.allocate(y->kose.size() / 20, y->dizin.size()); memcpy(g.vertexData(), y->kose.constData(), y->kose.size() * 4); memcpy(g.indexData(), y->dizin.constData(), y->dizin.size() * 4);
        m.doku = std::make_unique<AlanDoku>(); m.doku->b = QSize(y->en, y->boy); m.doku->v = std::move(y->alan); y->alan.clear(); y->yuklendi = true; markDirty(DirtyGeometry | DirtyMaterial);
    }
};
}

QSGNode *YaziSahne::updatePaintNode(QSGNode *eski, UpdatePaintNodeData *) {
    auto *n = static_cast<YaziDugum *>(eski);
    if (!m_mal || m_mal->dizin.isEmpty()) { delete n; return nullptr; }
    if ((!n || n->mal != m_mal) && m_mal->yuklendi) {       // doku düğümle birlikte gitmiş (pencere yeniden kuruldu): baştan hazırla
        delete n; QMetaObject::invokeMethod(this, [this] { const auto v = m_veri; m_veri.clear(); veriYaz(v); }, Qt::QueuedConnection); return nullptr;
    }
    if (!n) n = new YaziDugum;
    if (n->mal != m_mal) n->kur(m_mal);
    m_b.genel2[0] = width(); m_b.genel2[1] = height(); n->m.b = m_b; n->markDirty(QSGNode::DirtyMaterial); return n;
}

void YaziSahne::veriYaz(const QVariantMap &v) {
    if (v == m_veri) return;
    m_veri = v; const int no = ++m_no; m_b.genel2[2] = v.value("yayilma", .3).toFloat(); emit veriDegisti(); emit hazirDegisti();
    if (v.isEmpty()) { m_mal.reset(); m_hazirNo = no; update(); return; }
    auto p = std::make_shared<QPromise<std::shared_ptr<YaziMal>>>(); auto f = p->future(); p->start();
    f.then(this, [this, no](const std::shared_ptr<YaziMal> &m) { if (no != m_no) return; m_mal = m; m_hazirNo = no; emit hazirDegisti(); update(); });
    static QThreadPool *const havuz = [] { auto *h = new QThreadPool; h->setObjectName("yazi"); h->setMaxThreadCount(2); h->setExpiryTimeout(180000); return h; }();      // yazı tipi önbelleği iş parçacığıyla yaşıyor, hemen kapanmasın
    havuz->start([p, v] { p->addResult(hazirla(v)); p->finish(); });
}

void YaziSahne::stilYaz(const QVariantMap &v) {
    m_stil = v; const auto dort = [&v](const char *ad, float *h, std::initializer_list<float> vars) { const auto l = v[ad].toList(); int i = 0; for (float x : vars) { h[i] = i < l.size() ? l[i].toFloat() : x; i++; } };
    dort("anim", m_b.anim, {1, 1, .4f, .3f}); dort("durus", m_b.durus, {0, 0, 0, 0}); dort("durus2", m_b.durus2, {0, 0, 0, 0}); dort("malzeme", m_b.malz, {0, 0, 0, 0}); dort("golge", m_b.golge, {0, 0, 0, 0}); dort("ek", m_b.ek, {0, 0, 0, 0});
    const auto r = v["renkler"].toList(); for (int i = 0; i < 12; i++) { const auto x = r.value(i); const QColor c = x.metaType() == QMetaType::fromType<QColor>() ? x.value<QColor>() : QColor(x.toString()); if (c.isValid()) { m_b.renk[i][0] = c.redF(); m_b.renk[i][1] = c.greenF(); m_b.renk[i][2] = c.blueF(); m_b.renk[i][3] = c.alphaF(); } }
    emit stilDegisti(); update();
}

void YaziSahne::kare(double zaman, double saat, double vurus, double enerji) { m_b.genel[1] = zaman; m_b.genel[2] = saat; m_b.genel[3] = vurus; m_b.genel2[3] = enerji; update(); }
