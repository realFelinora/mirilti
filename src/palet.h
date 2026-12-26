// Kapaktan renk paleti: küçük resimde OKLab k-ortalama. Sonuç: [{l, c, h, w}] ağırlığa göre sıralı.
#pragma once
#include <QImage>
#include <QVariantList>
#include <QVariantMap>
#include <algorithm>
#include <cmath>

inline QVariantList paletCikar(const QImage &kaynak) {
    if (kaynak.isNull()) return {};
    const QImage im = kaynak.scaled(48, 48, Qt::IgnoreAspectRatio, Qt::SmoothTransformation).convertToFormat(QImage::Format_RGB32);
    struct N { double l, a, b; }; QList<N> n; n.reserve(48 * 48);
    const auto ac = [](int x) { const double v = x / 255.; return v <= .04045 ? v / 12.92 : std::pow((v + .055) / 1.055, 2.4); };
    for (int y = 0; y < im.height(); y++) { const auto *s = reinterpret_cast<const QRgb *>(im.constScanLine(y)); for (int x = 0; x < im.width(); x++) {
        const double r = ac(qRed(s[x])), g = ac(qGreen(s[x])), b = ac(qBlue(s[x])), l = std::cbrt(.4122214708 * r + .5363325363 * g + .0514459945 * b), m = std::cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), q = std::cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
        n << N{.2104542553 * l + .793617785 * m - .0040720468 * q, 1.9779984951 * l - 2.428592205 * m + .4505937099 * q, .0259040371 * l + .7827717662 * m - .808675766 * q}; } }
    const auto uz = [](const N &x, const N &y) { return (x.l - y.l) * (x.l - y.l) * .6 + ((x.a - y.a) * (x.a - y.a) + (x.b - y.b) * (x.b - y.b)) * 3; };
    QList<N> m{n[n.size() / 2]};                                       // en uzak noktadan başlayan 7 merkez
    while (m.size() < 7) { int en = 0; double e = -1; for (int i = 0; i < n.size(); i += 3) { double d = 1e9; for (const auto &k : m) d = std::min(d, uz(n[i], k)); if (d > e) { e = d; en = i; } } m << n[en]; }
    QList<int> say(m.size(), 0);
    for (int t = 0; t < 12; t++) { QList<N> top(m.size(), N{0, 0, 0}); say.fill(0); for (const auto &x : n) { int en = 0; double e = 1e9; for (int k = 0; k < m.size(); k++) { const double d = uz(x, m[k]); if (d < e) { e = d; en = k; } } say[en]++; top[en].l += x.l; top[en].a += x.a; top[en].b += x.b; } for (int k = 0; k < m.size(); k++) if (say[k]) m[k] = N{top[k].l / say[k], top[k].a / say[k], top[k].b / say[k]}; }
    QVariantList c; QList<int> sira; for (int i = 0; i < m.size(); i++) sira << i; std::sort(sira.begin(), sira.end(), [&](int a, int b) { return say[a] > say[b]; });
    for (int i : sira) if (say[i]) { const double ch = std::hypot(m[i].a, m[i].b); c << QVariantMap{{"l", m[i].l}, {"c", ch}, {"h", std::fmod(std::atan2(m[i].b, m[i].a) * 180 / M_PI + 360, 360)}, {"w", double(say[i]) / n.size()}}; }
    return c;
}
