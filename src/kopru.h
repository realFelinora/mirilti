// Mırıltı — Spotify köprüsü (CDP), tema, ayarlar
#pragma once
#include <QFileSystemWatcher>
#include <QJSValue>
#include <QHash>
#include <QNetworkAccessManager>
#include <QObject>
#include <QSettings>
#include <QTimer>
#include <QVariantMap>
#include <QWebSocket>

class Kopru : public QObject {
    Q_OBJECT
    Q_PROPERTY(QVariantMap renk READ renk NOTIFY renkDegisti)
    Q_PROPERTY(QVariantMap durum READ durum NOTIFY durumDegisti)
    Q_PROPERTY(bool hazir READ hazir NOTIFY hazirDegisti)
    Q_PROPERTY(QString mesaj READ mesaj NOTIFY mesajDegisti)
    Q_PROPERTY(bool giris READ giris NOTIFY girisDegisti)                     // Spotify açık ama hesaba girilmemiş
    Q_PROPERTY(QString spicetify READ spicetify NOTIFY spicetifyDegisti)      // eklentili Spicetify: "acik" çalışıyor, "kapali" kurulu ama yüklenmemiş, "" yok
    Q_PROPERTY(QString dil READ dil NOTIFY dilDegisti)                        // "tr" ya da "en"
    Q_PROPERTY(QVariantMap ceviri READ ceviri NOTIFY dilDegisti)               // Türkçe metin -> öteki dildeki karşılığı (Türkçede boş)
    Q_PROPERTY(bool sistemFareSuzgeci READ sistemFareSuzgeci CONSTANT)
public:
    explicit Kopru(bool test, QObject *parent = nullptr);
    QVariantMap renk() const { return m_renk; }
    QVariantMap durum() const { return m_durum; }
    bool hazir() const { return m_hazir; }
    QString mesaj() const { return m_mesaj; }
    bool giris() const { return m_giris; }
    QString spicetify() const { return m_spicetify; }
    QString dil() const { return m_dil; }
    QVariantMap ceviri() const { return m_ceviri; }
    Q_INVOKABLE void dilSec(const QString &kod);
    bool sistemFareSuzgeci() const;
    // window.__mir.<ad>(...arg) çağırır; geri(sonuc) ya da hata(metin)
    Q_INVOKABLE void cagir(const QString &ad, const QVariantList &arg = {}, const QJSValue &geri = {}, const QJSValue &hata = {});
    Q_INVOKABLE QVariant ayar(const QString &k, const QVariant &vars) const;
    Q_INVOKABLE void ayarYaz(const QString &k, const QVariant &v);
    Q_INVOKABLE void palet(const QString &url, const QJSValue &geri);      // kapağın renkleri: [{l, c, h, w}]
    Q_INVOKABLE void yaziYukle();                                          // edit ekranının yazı tipleri (ilk açılışta)
    static bool yaziHazirla(const char *program);
    void deneDurum(const QVariantMap &d) { if (m_test) { m_taklit = true; m_durum = d; emit durumDegisti(); } }      // yalnızca testte: çalan şarkıyı taklit eder
    Q_INVOKABLE void bellekTopla();                                        // boşalan belleği sisteme geri verir
    Q_INVOKABLE void spotifyGoster();
    Q_INVOKABLE void spotifyKapat();
    Q_INVOKABLE void girisAc();                                            // giriş sayfasını gösterir; girilince pencere geri gizlenir
signals:
    void renkDegisti(); void durumDegisti(); void hazirDegisti(); void mesajDegisti();
    void dilDegisti(); void girisDegisti(); void spicetifyDegisti();
    void siraDegisti(); void kitaplikDegisti(); void hataOldu(const QString &m);
private:
    struct Is { QJSValue geri, hata; std::function<void(const QVariant &, const QString &)> ic; };
    void renkOku();
    void bul();
    void spotifyBaslat();
    void ajanKur();
    void baglandi();
    void spicetifyYaz(bool acik);
    void spotifyGizle();
    void hypr(const QString &komut, const std::function<void()> &olmazsa);
    void penceresizBaslat();
    void x11Gizle(int kalan);
    void sonlandir(const QList<qint64> &l);
    void yenidenAc(bool gorunur);                                          // Hyprland dışında gösterme/gizleme: Spotify öbür kipte yeniden açılır
    void mesajYaz(const QString &m) { if (m != m_mesaj) { m_mesaj = m; emit mesajDegisti(); } }
    void girisYaz(bool g) { if (g != m_giris) { m_giris = g; emit girisDegisti(); } }
    void hazirYaz(bool h) { if (h != m_hazir) { m_hazir = h; emit hazirDegisti(); } }
    void yolla(const QString &metot, const QJsonObject &p, Is is = {});
    void gelen(const QString &m);
    void sonuclandir(const Is &is, const QVariant &v, const QString &hata);
    QVariantMap m_renk, m_durum;
    QString m_mesaj, m_renkYol, m_spicetify;
    bool m_giris = false, m_girisAcildi = false, m_taklit = false, m_hazir = false, m_test, m_baslatildi = false, m_kapaniyor = false, m_hypr = false, m_gorunur = false, m_gecis = false;
    int m_id = 0, m_deneme = 0;
    QHash<int, Is> m_isler;
    QWebSocket m_ws;
    QNetworkAccessManager m_nam;
    QFileSystemWatcher m_izle;
    QTimer m_ajan;
    void dilKur(const QString &kod);
    QString m_dil; QVariantMap m_ceviri;
    QSettings m_ayar;
};
