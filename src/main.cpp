#include <cstring>
#include <functional>
#include <QFont>
#include <QFontDatabase>
#include <QElapsedTimer>
#include <QMutex>
#include <algorithm>
#include <QKeyEvent>
#include <QKeySequence>
#include <QJsonDocument>
#include <QJsonObject>
#include "isit.h"
#include "kopru.h"
#include "yazisahne.h"
#include <QGuiApplication>
#include <QLocalServer>
#include <QLocalSocket>
#include <QNetworkDiskCache>
#include <QQmlApplicationEngine>
#include <QQmlContext>
#include <QQmlExpression>
#include <QQmlNetworkAccessManagerFactory>
#include <QQuickItem>
#include <QQuickItemGrabResult>
#include <QQuickWindow>
#include <QStandardPaths>
#include <QTimer>
#include <malloc.h>
#include <unistd.h>

// yalnızca test modunda tuş göndermek için (QtTest'in kullandığı işlev)
Q_GUI_EXPORT bool qt_sendShortcutOverrideEvent(QObject *o, ulong zaman, int k, Qt::KeyboardModifiers mods, const QString &yazi, bool tekrar, ushort sayi);
struct YaziBekci : QObject {
    std::function<void()> f; YaziBekci(QObject *p, std::function<void()> f) : QObject(p), f(std::move(f)) {}
    bool eventFilter(QObject *o, QEvent *e) override { if (e->type() == QEvent::ApplicationFontChange) QMetaObject::invokeMethod(this, [this] { f(); }, Qt::QueuedConnection); return QObject::eventFilter(o, e); }
};
// HTTP/2 kapalı: Qt 6.12'de iptal edilen kapak indirmeleri QHttp2Stream içinde çökertiyordu
struct Ag : QNetworkAccessManager {
    using QNetworkAccessManager::QNetworkAccessManager;
    QNetworkReply *createRequest(Operation o, const QNetworkRequest &r, QIODevice *v) override { QNetworkRequest y(r); y.setAttribute(QNetworkRequest::Http2AllowedAttribute, false); return QNetworkAccessManager::createRequest(o, y, v); }
};
struct Fabrika : QQmlNetworkAccessManagerFactory {
    QNetworkAccessManager *create(QObject *p) override {
        auto *m = new Ag(p); auto *c = new QNetworkDiskCache(m);
        c->setCacheDirectory(QStandardPaths::writableLocation(QStandardPaths::GenericCacheLocation) + "/mirilti/kapak"); c->setMaximumCacheSize(300LL << 20); m->setCache(c); return m;
    }
};

int main(int argc, char **argv) {
    if (argc > 1 && !strcmp(argv[1], "--isit") && qEnvironmentVariableIsEmpty("DISPLAY") && qEnvironmentVariableIsEmpty("WAYLAND_DISPLAY")) return 0;      // ekransız kurulum: ilk açılışta ısınır
    const QByteArray test = qgetenv("MIRILTI_TEST");            // dolu ise: test soketi adı, ayrı ayarlar
    const QString soket = test.isEmpty() ? "mirilti-" + QString::number(getuid()) : QString::fromUtf8(test);
    mallopt(M_MMAP_THRESHOLD, 256 << 10); mallopt(M_ARENA_MAX, 3);      // büyük geçici diziler (kapaklar, yazı atlasları) bitince sisteme geri verilsin
    const bool yaziAyari = Kopru::yaziHazirla(argv[0]);
    QGuiApplication app(argc, argv);
    if (app.arguments().contains("--isit")) { QElapsedTimer z; z.start(); const bool t = isit(); printf("sahne gölgelendiricileri %s (%lld ms)\n", t ? "hazır" : "derlenemedi", (long long)z.elapsed()); return !t; }
    // masaüstü teması yazı tipini sonradan değiştirince geri al
    const auto yazi = [&app] { static bool ic = false; if (ic || app.font().family() == "Montserrat") return; ic = true; QFont y; y.setFamilies({"Montserrat", "Noto Sans", "Noto Sans CJK JP"}); app.setFont(y); ic = false; };
    yazi(); app.installEventFilter(new YaziBekci(&app, yazi));
    { QLocalSocket s; s.connectToServer(soket); if (s.waitForConnected(150)) { s.write(app.arguments().contains("--gecis") ? "gecis\n" : "goster\n"); s.waitForBytesWritten(300); return 0; } }
    if (yaziAyari) { QFontDatabase::families(); qunsetenv("FONTCONFIG_FILE"); }      // okundu; Spotify gibi alt programlara geçmesin
    QLocalServer::removeServer(soket); QLocalServer sunucu; sunucu.setSocketOptions(QLocalServer::UserAccessOption); sunucu.listen(soket);
    if (test.isEmpty() && isitGerekli()) isit();
    qmlRegisterType<YaziSahne>("Mirilti.Cizim", 1, 0, "YaziSahne");
    Fabrika fab; Kopru kopru(!test.isEmpty());
    QQmlApplicationEngine e; e.setNetworkAccessManagerFactory(&fab);
    e.rootContext()->setContextProperty("Kopru", &kopru);
    QObject::connect(&e, &QQmlApplicationEngine::objectCreationFailed, &app, [] { QCoreApplication::exit(1); }, Qt::QueuedConnection);
    e.loadFromModule("Mirilti", "Main");
    if (e.rootObjects().isEmpty()) return 1;
    auto *w = qobject_cast<QQuickWindow *>(e.rootObjects().first());
    QObject::connect(&sunucu, &QLocalServer::newConnection, &app, [&] {
        auto *s = sunucu.nextPendingConnection(); QObject::connect(s, &QLocalSocket::disconnected, s, &QObject::deleteLater);
        QObject::connect(s, &QLocalSocket::readyRead, s, [&, s] {
            while (s->canReadLine()) {
                const auto l = QString::fromUtf8(s->readLine()).trimmed();
                // SUPER+P: ekrandaysa gizle (müzik sürer), değilse getir. Başka/gizli çalışma alanındaysa isExposed false olur: kapatıp açınca bulunduğun alana gelir
                if (l == "gecis" && w->isVisible()) { const bool ekranda = w->isExposed(); w->hide(); if (!ekranda) QTimer::singleShot(50, w, [w] { w->show(); w->requestActivate(); }); }
                else if (l == "goster" || l == "gecis") { w->show(); w->raise(); w->requestActivate(); }
                else if (test.isEmpty()) continue;                // aşağısı yalnızca testte
                else if (l.startsWith("js ")) { QQmlExpression x(qmlContext(w), w, l.mid(3)); bool bos; auto v = x.evaluate(&bos); s->write((x.hasError() ? "HATA " + x.error().toString() : v.metaType() == QMetaType::fromType<QJSValue>() ? v.value<QJSValue>().toString() : v.toString()).toUtf8().replace('\n', ' ') + "\n"); s->flush(); }
                else if (l.startsWith("durum ")) { kopru.deneDurum(QJsonDocument::fromJson(l.mid(6).toUtf8()).object().toVariantMap()); s->write("tamam\n"); s->flush(); }
                else if (l.startsWith("foto ")) { auto g = w->contentItem()->grabToImage(); QObject::connect(g.data(), &QQuickItemGrabResult::ready, s, [g, s, y = l.mid(5)] { s->write(g->saveToFile(y) ? "tamam\n" : "HATA\n"); s->flush(); }); }
                else if (l == "kare") { static QList<double> d; static QElapsedTimer z; static bool b = false; static QMutex k; QMutexLocker q(&k);   // son çağrıdan beri kare süreleri
                    if (!b) { b = true; z.start(); QObject::connect(w, &QQuickWindow::frameSwapped, w, [] { QMutexLocker q(&k); d << z.nsecsElapsed() / 1e6; z.restart(); }, Qt::DirectConnection); s->write("basladi\n"); }
                    else { auto e = d; d.clear(); std::sort(e.begin(), e.end()); double t = 0; for (auto x : e) t += x; const int n = e.size(); s->write(n ? QString("%1 kare, %2 fps, orta %3 ms, %99 %4 ms, en uzun %5 ms\n").arg(n).arg(n * 1000 / t, 0, 'f', 0).arg(e[n / 2], 0, 'f', 1).arg(e[int(n * .99)], 0, 'f', 1).arg(e.last(), 0, 'f', 1).toUtf8() : QByteArray("kare yok\n")); } s->flush(); }
                else if (l.startsWith("tus ")) { const auto c = QKeySequence(l.mid(4))[0]; const QString y = c.keyboardModifiers() ? QString() : c.key() == Qt::Key_Space ? " " : c.key() < 128 ? QString(QChar(int(c.key()))).toLower() : QString();
                    if (!qt_sendShortcutOverrideEvent(w, 0, c.key(), c.keyboardModifiers(), y, false, 1)) for (auto t : {QEvent::KeyPress, QEvent::KeyRelease}) { QKeyEvent o(t, c.key(), c.keyboardModifiers(), y); QCoreApplication::sendEvent(w, &o); } s->write("tamam\n"); s->flush(); }
                else if (l.startsWith("teker ")) { const QPointF p(l.section(' ', 1, 1).toDouble(), l.section(' ', 2, 2).toDouble()); QWheelEvent o(p, p, {}, {0, int(-120 * l.section(' ', 3, 3).toDouble())}, Qt::NoButton, Qt::NoModifier, Qt::NoScrollPhase, false); QCoreApplication::sendEvent(w, &o); s->write("tamam\n"); s->flush(); }
                else if (l.startsWith("tikla ")) { const QPointF p(l.section(' ', 1, 1).toDouble(), l.section(' ', 2, 2).toDouble()); const auto b = l.section(' ', 3, 3) == "sag" ? Qt::RightButton : Qt::LeftButton;
                    for (auto t : {QEvent::MouseButtonPress, QEvent::MouseButtonRelease}) { QMouseEvent o(t, p, p, p, b, t == QEvent::MouseButtonPress ? b : Qt::NoButton, Qt::NoModifier); QCoreApplication::sendEvent(w, &o); } s->write("tamam\n"); s->flush(); }
            }
        });
    });
    return app.exec();
}
