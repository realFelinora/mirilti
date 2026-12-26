// Edit sözleri: harfleri uzaklık alanına (SDF) çevirip tek çizimde canlandıran öğe.
// Hazırlık (yazı şekillendirme, yerleşim, atlas) ayrı iş parçacığında; her karede yalnızca birkaç sayı değişir.
#pragma once
#include <QQuickItem>
#include <QVariantMap>
#include <memory>

struct YaziMal {
    int en = 0, boy = 0; QByteArray alan;                 // yarım duyarlı uzaklık atlası
    QList<float> kose; QList<quint32> dizin;              // köşe başına 20 sayı, üçgenler
    QRectF kutu; int harf = 0; bool yuklendi = false;     // ekran kartına yüklendi, alan boşaltıldı
};
struct YaziBirim {                                        // golgelendirici sabitleri (std140, edityazi.vert ile aynı sıra)
    float genel[4] = {1, 0, 0, 0}, genel2[4] = {1, 1, .3f, 0}, anim[4] = {1, 1, .4f, .3f}, durus[4] = {}, durus2[4] = {}, malz[4] = {}, golge[4] = {}, ek[4] = {}, renk[12][4] = {};
};

class YaziSahne : public QQuickItem {
    Q_OBJECT
    Q_PROPERTY(QVariantMap veri READ veri WRITE veriYaz NOTIFY veriDegisti)      // kelimeler, yerleşim, süsler
    Q_PROPERTY(QVariantMap stil READ stil WRITE stilYaz NOTIFY stilDegisti)      // renk ve hareket
    Q_PROPERTY(bool hazir READ hazir NOTIFY hazirDegisti)
    Q_PROPERTY(QRectF kutu READ kutu NOTIFY hazirDegisti)                        // yazının kapladığı alan
    Q_PROPERTY(int harf READ harf NOTIFY hazirDegisti)
public:
    explicit YaziSahne(QQuickItem *ust = nullptr) : QQuickItem(ust) { setFlag(ItemHasContents); }
    QVariantMap veri() const { return m_veri; }
    void veriYaz(const QVariantMap &v);
    QVariantMap stil() const { return m_stil; }
    void stilYaz(const QVariantMap &v);
    bool hazir() const { return m_mal && m_hazirNo == m_no; }
    QRectF kutu() const { return m_mal ? m_mal->kutu : QRectF(); }
    int harf() const { return m_mal ? m_mal->harf : 0; }
    // zaman: satırın başından beri sn, saat: serbest akan sn, vurus/enerji: 0-1
    Q_INVOKABLE void kare(double zaman, double saat, double vurus, double enerji);
    static std::shared_ptr<YaziMal> hazirla(const QVariantMap &v);
    static QStringList sekiller();
signals:
    void veriDegisti(); void stilDegisti(); void hazirDegisti();
protected:
    QSGNode *updatePaintNode(QSGNode *eski, UpdatePaintNodeData *) override;
private:
    QVariantMap m_veri, m_stil; std::shared_ptr<YaziMal> m_mal; YaziBirim m_b; int m_no = 0, m_hazirNo = -1;
};
