#include "kopru.h"
#include "palet.h"
#include "x11pencere.h"
#include <QCoreApplication>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QFontDatabase>
#include <QImage>
#include <QJSEngine>
#include <QJsonArray>
#include <QJsonDocument>
#include <QJsonObject>
#include <QNetworkReply>
#include <QProcess>
#include <QQmlEngine>
#include <QThreadPool>
#include <malloc.h>
#include <signal.h>
#include <QLocale>
#include <QStandardPaths>

static const char *SPOTIFY = "spotify --remote-debugging-port=9222 --enable-features=UseOzonePlatform --ozone-platform=wayland";

static bool x11() { return qEnvironmentVariableIsEmpty("WAYLAND_DISPLAY") && !qEnvironmentVariableIsEmpty("DISPLAY"); }
// testte gerçek Spotify'a dokunulmasın diye yerine geçen program (tam yol)
static QString sahteSpotify() { static const QString s = qEnvironmentVariableIsSet("MIRILTI_TEST") ? qEnvironmentVariable("MIRILTI_SPOTIFY") : QString(); return s; }
static QByteArray komutSatiri(qint64 p) { QFile c(QString("/proc/%1/cmdline").arg(p)); return c.open(QIODevice::ReadOnly) ? c.readAll() : QByteArray(); }

static QList<qint64> spotifyPidleri() {
    QList<qint64> l;
    if (const auto sahte = sahteSpotify().toUtf8(); !sahte.isEmpty()) {
        for (const auto &d : QDir("/proc").entryList(QDir::Dirs)) { bool ok; const qint64 p = d.toLongLong(&ok); if (ok && komutSatiri(p).contains(sahte) && !komutSatiri(p).contains("--type=")) l << p; }
        return l;
    }
    for (const auto &d : QDir("/proc").entryList(QDir::Dirs)) {
        bool ok; const qint64 p = d.toLongLong(&ok); if (!ok) continue;
        QFile f("/proc/" + d + "/comm"); if (!f.open(QIODevice::ReadOnly) || f.readAll().trimmed() != "spotify") continue;
        QFile c("/proc/" + d + "/cmdline"); if (c.open(QIODevice::ReadOnly) && !c.readAll().contains("--type=")) l << p;
    }
    return l;
}

Kopru::Kopru(bool test, QObject *parent) : QObject(parent), m_test(test), m_ayar(test ? qEnvironmentVariable("MIRILTI_AYAR", QDir::tempPath() + "/mirilti-test.ini") : QDir::homePath() + "/.config/mirilti/ayar.ini", QSettings::IniFormat) {
    m_hypr = !qEnvironmentVariableIsEmpty("HYPRLAND_INSTANCE_SIGNATURE") && !QStandardPaths::findExecutable("hyprctl").isEmpty();
    m_renkYol = test && qEnvironmentVariableIsSet("MIRILTI_RENK") ? qEnvironmentVariable("MIRILTI_RENK") : QDir::homePath() + "/.config/pati/renk.json";
    // dil: seçilmişse o, yoksa sistemin dili (Türkçe değilse İngilizce)
    const QString d = qEnvironmentVariable("MIRILTI_DIL", m_ayar.value("dil").toString());
    dilKur(!d.isEmpty() ? d : test || QLocale::system().uiLanguages().value(0).startsWith("tr") ? "tr" : "en");
    renkOku();
    m_izle.addPath(QFileInfo(m_renkYol).path());
    connect(&m_izle, &QFileSystemWatcher::fileChanged, this, &Kopru::renkOku);
    connect(&m_izle, &QFileSystemWatcher::directoryChanged, this, &Kopru::renkOku);
    connect(&m_ws, &QWebSocket::textMessageReceived, this, &Kopru::gelen);
    connect(&m_ws, &QWebSocket::connected, this, [this] {
        yolla("Runtime.enable", {}); yolla("Runtime.addBinding", {{"name", "__mirOlay"}});
        m_deneme = 0; m_gecis = false; ajanKur();
    });
    connect(&m_ws, &QWebSocket::disconnected, this, [this] {
        m_ajan.stop(); hazirYaz(false);
        const auto isler = std::exchange(m_isler, {});
        for (const auto &i : isler) sonuclandir(i, {}, "Spotify bağlantısı koptu");
        if (!m_gecis) { mesajYaz("Spotify kapandı, yeniden bağlanılıyor…"); m_gorunur = false; }      // görünen pencereyi kişi kapattıysa gizli döner
        m_baslatildi = false; m_deneme = 0;
        QTimer::singleShot(1500, this, &Kopru::bul);
    });
    m_ajan.setSingleShot(true); m_ajan.setInterval(m_test && qEnvironmentVariableIsSet("MIRILTI_ARA") ? qEnvironmentVariableIntValue("MIRILTI_ARA") : 300);
    connect(&m_ajan, &QTimer::timeout, this, &Kopru::ajanKur);
    bul();
}

bool Kopru::sistemFareSuzgeci() const { return QFile::exists("/etc/libinput/plugins/50-fare-duzelt.lua"); }

void Kopru::renkOku() {
    QFile f(m_renkYol); if (!f.open(QIODevice::ReadOnly)) return;
    const auto o = QJsonDocument::fromJson(f.readAll()).object(); if (o.isEmpty()) return;
    if (!m_izle.files().contains(m_renkYol)) m_izle.addPath(m_renkYol);
    const auto v = o.toVariantMap(); if (v != m_renk) { m_renk = v; emit renkDegisti(); }
}

void Kopru::bul() {
    static const QString kapi = m_test && qEnvironmentVariableIsSet("MIRILTI_KAPI") ? qEnvironmentVariable("MIRILTI_KAPI") : QStringLiteral("9222");      // testte sahte Spotify
    auto *r = m_nam.get(QNetworkRequest(QUrl("http://127.0.0.1:" + kapi + "/json")));
    connect(r, &QNetworkReply::finished, this, [this, r] {
        r->deleteLater();
        for (const auto &x : QJsonDocument::fromJson(r->readAll()).array()) {
            const auto o = x.toObject();
            if (o["type"] == "page" && o["url"].toString().contains("spotify.com")) { mesajYaz("Spotify'a bağlanılıyor…"); m_ws.open(QUrl(o["webSocketDebuggerUrl"].toString())); return; }
        }
        spotifyBaslat(); QTimer::singleShot(400, this, &Kopru::bul);
    });
}

void Kopru::spotifyBaslat() {
    if (m_kapaniyor) return;
    if (m_baslatildi) return;
    if (!spotifyPidleri().isEmpty()) {     // açık ama bağlantı kapısı yok ya da henüz açılıyor
        if (++m_deneme > 25) mesajYaz("Spotify açık ama Mırıltı ona bağlanamıyor.\nSpotify'ı kapat, Mırıltı kendisi yeniden açar.");
        return;
    }
    if (m_test && sahteSpotify().isEmpty()) { mesajYaz("test: Spotify kapalı"); return; }
    m_baslatildi = true; m_deneme = 0; mesajYaz(m_gorunur ? "Spotify penceresi açılıyor…" : "Spotify arka planda açılıyor…");
    if (m_hypr) hypr(QString("hl.dsp.exec_cmd(\"%1\", { workspace = \"special:mirilti silent\" })").arg(SPOTIFY), [this] { penceresizBaslat(); }); else penceresizBaslat();
}

// Hyprland'e komut; hyprctl yoksa ya da bu sürüm komutu anlamıyorsa (Lua'sız ayar) bir daha denenmez, öbür yola geçilir
void Kopru::hypr(const QString &komut, const std::function<void()> &olmazsa) {
    auto *p = new QProcess(this);
    connect(p, &QProcess::finished, this, [this, p, olmazsa](int kod) { const auto c = p->readAllStandardOutput().trimmed(); p->deleteLater(); if (kod || (!c.isEmpty() && c != "ok")) { qWarning("hyprctl: %s", c.constData()); m_hypr = false; olmazsa(); } });
    connect(p, &QProcess::errorOccurred, this, [this, p, olmazsa](QProcess::ProcessError h) { if (h != QProcess::FailedToStart) return; p->deleteLater(); m_hypr = false; olmazsa(); });
    p->start("hyprctl", {"dispatch", komut});
}

// Her Wayland masaüstünde aynı çalışan yol: Spotify hiç pencere açmaz (ses ve arayüzü çalışır). Giriş için pencere gerekince görünür açılır.
// X11'de o kip boş bir pencere bırakıyor; orada normal açılır, penceresi gizlenir
void Kopru::penceresizBaslat() {
    QString program; QStringList arg;
    if (!sahteSpotify().isEmpty()) program = sahteSpotify();
    else if (program = QStandardPaths::findExecutable("spotify"); program.isEmpty()) {
        const QString indirilen = QDir::homePath() + "/.local/share/spotify-launcher/install/usr/share/spotify/spotify", flatpak = QStandardPaths::findExecutable("flatpak");
        if (QFile::exists(indirilen)) program = indirilen;
        else if (!flatpak.isEmpty()) for (const QString &k : {QString("/var/lib/flatpak/app/"), QDir::homePath() + "/.local/share/flatpak/app/"}) if (QFile::exists(k + "com.spotify.Client")) { program = flatpak; arg = {"run", "com.spotify.Client"}; break; }
    }
    if (program.isEmpty()) { m_baslatildi = false; mesajYaz("Spotify bulunamadı.\nSpotify'ın Linux uygulamasını kur, Mırıltı kendisi açar."); return; }
    arg << "--remote-debugging-port=9222"; if (!m_gorunur && !x11()) arg << "--headless=new";
    if (!qEnvironmentVariableIsEmpty("WAYLAND_DISPLAY"))          // penceresizken de gerekli: verilmezse X11 arıyor, XWayland yoksa çöküyor
        arg << "--enable-features=UseOzonePlatform" << "--ozone-platform=wayland";
    if (!QProcess::startDetached(program, arg)) { m_baslatildi = false; mesajYaz("Spotify açılamadı."); }
    else if (x11() && !m_gorunur) x11Gizle(400);
}

void Kopru::x11Gizle(int kalan) {        // pencere geç gelebilir, bazen iki kez açılır: ~20 sn göz kulak ol
    if (m_gorunur || kalan <= 0) return;
    x11Spotify(false); QTimer::singleShot(50, this, [this, kalan] { x11Gizle(kalan - 1); });
}

// Penceresiz Spotify SIGTERM'i dinlemiyor, Browser.close'da çöküp döküm bırakıyor: müzik duraklatılır, yarım sn sonra süreç bitirilir
// (Mırıltı o sırada çıkmış olabilir, işi ayrı süreç yapar). Giriş pencereli Spotify'da yapılır, o SIGTERM ile düzgün kapanır
void Kopru::sonlandir(const QList<qint64> &l) {
    QStringList gizli; for (auto p : l) if (komutSatiri(p).contains("--headless")) gizli << QString::number(p); else ::kill(pid_t(p), SIGTERM);
    if (gizli.isEmpty()) return;
    if (m_hazir && m_durum["caliyor"].toBool()) { cagir("oynat"); m_ws.flush(); }
    QProcess::startDetached("sh", {"-c", "sleep .5; kill -9 " + gizli.join(' ')});
}

void Kopru::yenidenAc(bool gorunur) {
    if (x11()) { m_gorunur = gorunur; if (gorunur) x11Spotify(true); else x11Gizle(20); return; }
    m_gorunur = gorunur; m_gecis = true; m_baslatildi = false; const auto l = spotifyPidleri(); if (m_test && sahteSpotify().isEmpty()) return;
    mesajYaz(gorunur ? "Spotify penceresi açılıyor…" : "Spotify arka plana alınıyor…");
    sonlandir(l);              // kapanınca bağlantı kopar, bul() yenisini açar
}

void Kopru::ajanKur() {
    static const QByteArray kaynak = [] { QFile f(":/ajan.js"); return f.open(QIODevice::ReadOnly) ? f.readAll() : QByteArray(); }();
    const QByteArray dil = QJsonDocument(QJsonObject::fromVariantMap(m_ceviri)).toJson(QJsonDocument::Compact);
    const QString js = QString::fromUtf8(kaynak).replace("@SURUM@", QString::number(qHash(kaynak + dil), 16)).replace("@YEREL@", m_dil == "tr" ? "tr-TR" : "en-US").replace("@DIL@", QString::fromUtf8(dil));
    Is is; is.ic = [this](const QVariant &v, const QString &h) {
        const auto s = v.toString(); girisYaz(s == "giris");
        if (s == "hazir") { baglandi(); return; }
        if (!h.isEmpty()) qWarning("ajan: %s", qPrintable(h));
        if (m_giris) { m_deneme = 0; mesajYaz("Spotify hesabına giriş yapılmamış.\nGiriş penceresini aç ve giriş yap, gerisini Mırıltı halleder."); }
        else if (++m_deneme > 200) mesajYaz("Spotify açıldı ama Mırıltı ona bağlanamadı.\nMırıltı'yı kapatıp yeniden aç. Düzelmezse Spotify'ın yeni sürümünde bir şey değişmiş demektir.");
        if (m_ws.state() == QAbstractSocket::ConnectedState) m_ajan.start();
    };
    yolla("Runtime.evaluate", {{"expression", js}, {"returnByValue", true}, {"awaitPromise", true}}, is);
}

void Kopru::baglandi() {
    if (m_girisAcildi && !m_hypr && x11()) yenidenAc(false);
    else if (m_girisAcildi && !m_hypr) {          // giriş yapıldı: oturum diske yazılsın, sonra pencere gitsin
        m_girisAcildi = false; m_deneme = 0; mesajYaz("Giriş tamam, Spotify arka plana alınıyor…"); QTimer::singleShot(m_test ? 300 : 3000, this, [this] { yenidenAc(false); }); return;
    }
    m_deneme = 0; mesajYaz({}); hazirYaz(true);
    Is sp; sp.ic = [this](const QVariant &v, const QString &) { spicetifyYaz(v.toBool()); };
    yolla("Runtime.evaluate", {{"expression", "!!window.Spicetify"}, {"returnByValue", true}}, sp);
    if (m_girisAcildi && m_hypr) spotifyGizle();
    if (!m_gorunur && (m_baslatildi || m_girisAcildi)) QTimer::singleShot(4000, this, [this] { if (m_hazir) cagir("hafif", {true}); });
    if (m_baslatildi) QTimer::singleShot(25000, this, [this] { if (m_hazir) { yolla("HeapProfiler.collectGarbage", {}); yolla("Memory.simulatePressureNotification", {{"level", "critical"}}); } });
    m_girisAcildi = false;
}

// Spicetify'a dokunulmaz; yalnızca kişinin eklentileri (reklam engelleyici, kısayollar…) çalışıyor mu bilinir. Spotify güncellenince sessizce kapanabiliyorlar
void Kopru::spicetifyYaz(bool acik) {
    const QSettings s(QDir::homePath() + "/.config/spicetify/config-xpui.ini", QSettings::IniFormat);
    const auto dolu = [&s](const char *k) { return !s.value(QString("AdditionalOptions/") + k).toStringList().join(QString()).trimmed().isEmpty(); };
    const QString y = !dolu("extensions") && !dolu("custom_apps") ? "" : acik ? "acik" : "kapali";
    if (y != m_spicetify) { m_spicetify = y; emit spicetifyDegisti(); }
}

void Kopru::yolla(const QString &metot, const QJsonObject &p, Is is) {
    const int id = ++m_id; m_isler.insert(id, is);
    m_ws.sendTextMessage(QString::fromUtf8(QJsonDocument(QJsonObject{{"id", id}, {"method", metot}, {"params", p}}).toJson(QJsonDocument::Compact)));
}

void Kopru::sonuclandir(const Is &is, const QVariant &v, const QString &hata) {
    if (is.ic) { is.ic(v, hata); return; }
    auto *e = qjsEngine(this);
    if (!hata.isEmpty()) { qWarning("spotify: %s", qPrintable(hata)); if (is.hata.isCallable()) is.hata.call({QJSValue(hata)}); else if (is.geri.isCallable() || !hata.contains("koptu")) emit hataOldu(hata); return; }
    // sonuç JSON metni gelir, doğrudan arayüz motorunda çözülür (büyük listelerde QVariant çevriminden çok daha hızlı)
    if (is.geri.isCallable() && e) { QJSValue coz = e->globalObject().property("JSON").property("parse"); const auto r = is.geri.call({v.typeId() == QMetaType::QString ? coz.call({v.toString()}) : e->toScriptValue(v)}); if (r.isError()) qWarning("geri: %s", qPrintable(r.toString())); }
}

void Kopru::gelen(const QString &m) {
    const auto d = QJsonDocument::fromJson(m.toUtf8()).object();
    if (d.contains("id")) {
        const Is is = m_isler.take(d["id"].toInt()); const auto r = d["result"].toObject();
        QString h;
        if (d.contains("error")) h = d["error"].toObject()["message"].toString();
        else if (r.contains("exceptionDetails")) { const auto x = r["exceptionDetails"].toObject(); h = x["exception"].toObject()["description"].toString().section('\n', 0, 0); if (h.isEmpty()) h = x["text"].toString() + " " + QString::fromUtf8(QJsonDocument(x["exception"].toObject()).toJson(QJsonDocument::Compact)).left(200); }
        sonuclandir(is, r["result"].toObject()["value"].toVariant(), h);
        return;
    }
    const auto metot = d["method"].toString();
    if (metot == "Runtime.executionContextsCleared") { hazirYaz(false); mesajYaz("Spotify yenileniyor…"); m_deneme = 0; m_ajan.start(); }
    else if (metot == "Runtime.bindingCalled") {
        const auto o = QJsonDocument::fromJson(d["params"].toObject()["payload"].toString().toUtf8()).object(); const auto ad = o["ad"].toString();
        if (ad == "durum") { if (m_taklit) return; m_durum = o["veri"].toObject().toVariantMap(); emit durumDegisti(); }
        else if (ad == "sira") emit siraDegisti();
        else if (ad == "kitaplik") emit kitaplikDegisti();
    }
}

void Kopru::cagir(const QString &ad, const QVariantList &arg, const QJSValue &geri, const QJSValue &hata) {
    Is is{geri, hata, {}};
    if (!m_hazir) { sonuclandir(is, {}, "Spotify henüz hazır değil"); return; }
    static const bool kuru = m_test && qEnvironmentVariableIsSet("MIRILTI_KURU");      // test: müziğe dokunmadan komutu yaz
    if (kuru && QStringList{"cal", "oynat", "ileri", "geri", "siradanCal", "begen", "karistir", "tekrarla", "sar", "ses", "sessiz"}.contains(ad)) {
        QStringList y; for (const auto &x : arg) y << (x.metaType() == QMetaType::fromType<QJSValue>() ? x.value<QJSValue>().toString() : x.toString()); qWarning("KURU %s %s", qPrintable(ad), qPrintable(y.join(" "))); sonuclandir(is, true, {}); return; }
    QVariantList a; for (const auto &x : arg) a << (x.metaType() == QMetaType::fromType<QJSValue>() ? x.value<QJSValue>().toVariant() : x);
    const auto j = QString::fromUtf8(QJsonDocument(QJsonArray::fromVariantList(a)).toJson(QJsonDocument::Compact));
    yolla("Runtime.evaluate", {{"expression", "(async () => JSON.stringify((await window.__mir." + ad + "(..." + j + ")) ?? null))()"}, {"returnByValue", true}, {"awaitPromise", true}, {"userGesture", true}}, is);
}

QVariant Kopru::ayar(const QString &k, const QVariant &vars) const {
    const auto v = m_ayar.value(k, vars);
    if (vars.typeId() == QMetaType::Bool) return v.toBool();
    if (vars.typeId() == QMetaType::Int || vars.typeId() == QMetaType::Double) return v.toDouble();
    return v;
}
void Kopru::dilKur(const QString &kod) {
    m_dil = kod == "tr" ? "tr" : "en"; m_ceviri.clear(); if (m_dil == "tr") return;
    QFile f(":/en.json"); if (f.open(QIODevice::ReadOnly)) m_ceviri = QJsonDocument::fromJson(f.readAll()).object().toVariantMap();
}
void Kopru::dilSec(const QString &kod) { if (kod == m_dil) return; dilKur(kod); m_ayar.setValue("dil", m_dil); emit dilDegisti(); if (m_hazir) ajanKur(); }
void Kopru::ayarYaz(const QString &k, const QVariant &v) { m_ayar.setValue(k, v); }
void Kopru::palet(const QString &url, const QJSValue &geri) {
    const auto ver = [this, geri](const QVariantList &l) { auto *e = qjsEngine(this); if (!e || !geri.isCallable()) return; const auto r = geri.call({e->toScriptValue(l)}); if (r.isError()) qWarning("palet: %s", qPrintable(r.toString())); };
    auto *e = qobject_cast<QQmlEngine *>(qjsEngine(this)); if (url.isEmpty() || !e) { QTimer::singleShot(0, this, [ver] { ver({}); }); return; }
    QNetworkRequest q((QUrl(url))); q.setAttribute(QNetworkRequest::CacheLoadControlAttribute, QNetworkRequest::PreferCache); q.setTransferTimeout(6000);
    auto *r = e->networkAccessManager()->get(q);
    connect(r, &QNetworkReply::finished, this, [this, r, ver] { r->deleteLater(); QThreadPool::globalInstance()->start([this, ver, b = r->readAll()] { const auto l = paletCikar(QImage::fromData(b)); QMetaObject::invokeMethod(this, [ver, l] { ver(l); }, Qt::QueuedConnection); }); });
}
static QStringList yaziYerleri(const QString &d) { return {qEnvironmentVariable("MIRILTI_YAZI"), d + "/../share/mirilti/yazitipi", d + "/../yazitipi"}; }
// Edit yazı tiplerini fontconfig'e klasör olarak tanıtır: diskte önbelleklenir, açılışta tek tek yüklenmez. QGuiApplication'dan önce çağrılır
bool Kopru::yaziHazirla(const char *program) {
    if (qEnvironmentVariableIsSet("FONTCONFIG_FILE")) return false;
    const QString p = QFile::symLinkTarget("/proc/self/exe"), d = QFileInfo(p.isEmpty() ? QString::fromLocal8Bit(program) : p).absolutePath();
    for (const QString &y : yaziYerleri(d)) if (const QString c = QDir(y).absoluteFilePath("fonts.conf"); !y.isEmpty() && QFile::exists(c)) return qputenv("FONTCONFIG_FILE", QFile::encodeName(c));
    return false;
}
void Kopru::yaziYukle() {                 // yukarıdaki olmadıysa eski yol
    static bool oldu = false; if (oldu || QFontDatabase::hasFamily("Bagel Fat One")) return; oldu = true;
    for (const QString &y : yaziYerleri(QCoreApplication::applicationDirPath())) {
        const auto l = y.isEmpty() ? QFileInfoList() : QDir(y).entryInfoList({"*.ttf"}, QDir::Files); if (l.isEmpty()) continue;
        for (const auto &f : l) QFontDatabase::addApplicationFont(f.filePath());
        return;
    }
    qWarning("edit yazı tipleri bulunamadı");
}
void Kopru::bellekTopla() { if (auto *e = qjsEngine(this)) e->collectGarbage(); QThreadPool::globalInstance()->start([] { malloc_trim(0); }); }
static const QString GIZLI_ALAN = QStringLiteral("hl.dsp.workspace.toggle_special(\"mirilti\")");
void Kopru::spotifyGoster() {
    const auto cevir = [this] { if (x11()) { yenidenAc(!m_gorunur); return; } const auto l = spotifyPidleri(); yenidenAc(!l.isEmpty() && komutSatiri(l.first()).contains("--headless")); };
    if (!m_hypr) { cevir(); return; }
    if (m_hazir) cagir("hafif", {false});
    hypr(GIZLI_ALAN, cevir);
}
void Kopru::girisAc() { m_girisAcildi = true; if (m_hypr) hypr(GIZLI_ALAN, [this] { yenidenAc(true); }); else yenidenAc(true); }
void Kopru::spotifyGizle() {               // hâlâ ekrandaysa; kişi kendisi kapattıysa yeniden açılmasın
    auto *p = new QProcess(this);
    connect(p, &QProcess::finished, this, [this, p] {
        for (const auto &x : QJsonDocument::fromJson(p->readAllStandardOutput()).array()) if (x.toObject()["specialWorkspace"].toObject()["name"] == "special:mirilti") { hypr(GIZLI_ALAN, [] {}); break; }
        p->deleteLater();
    });
    connect(p, &QProcess::errorOccurred, p, &QObject::deleteLater);
    p->start("hyprctl", {"monitors", "-j"});
}
void Kopru::spotifyKapat() {
    m_kapaniyor = true;        // kapanırken yeniden başlatma
    if (m_test && sahteSpotify().isEmpty()) { for (auto p : spotifyPidleri()) qWarning("kapatilacak: %lld", (long long)p); return; }
    sonlandir(spotifyPidleri());
}
