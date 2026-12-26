#include "isit.h"
#include <QCoreApplication>
#include <QCryptographicHash>
#include <QDateTime>
#include <QDir>
#include <QFile>
#include <QFileInfo>
#include <QHash>
#include <QImage>
#include <QOffscreenSurface>
#include <QSet>
#include <QStandardPaths>
#include <memory>
#include <rhi/qrhi.h>
#include <vector>

static QString izDosya() { return QStandardPaths::writableLocation(QStandardPaths::GenericCacheLocation) + "/mirilti/isindi"; }
static QByteArray iz() {
    QCryptographicHash h(QCryptographicHash::Sha1); QFile s("/proc/driver/nvidia/version"); if (s.open(QIODevice::ReadOnly)) h.addData(s.readAll());
    for (const QString &y : {QCoreApplication::applicationFilePath(), QString("/usr/lib/libGLX_mesa.so.0")}) { const QFileInfo f(y); h.addData(QByteArray::number(f.size()) + ' ' + QByteArray::number(f.lastModified().toSecsSinceEpoch())); }
    return h.result().toHex();
}
bool isitGerekli() { QFile f(izDosya()); return !f.open(QIODevice::ReadOnly) || f.readAll() != iz(); }

static QShader oku(const QString &y) { QFile f(y); return f.open(QIODevice::ReadOnly) ? QShader::fromSerialized(f.readAll()) : QShader(); }
struct Hedef { std::unique_ptr<QRhiTexture> t; std::unique_ptr<QRhiTextureRenderTarget> h; std::unique_ptr<QRhiRenderPassDescriptor> g; };

// küçük bir üçgen çizdirir: sürücü asıl derlemeyi ilk çizimde bitirir. toplu: Qt'nin birleştirilmiş çizimlerde kullandığı köşe gölgelendiricisi
static bool derle(QRhi *r, const Hedef &hd, const QShader &v, const QShader &f, bool toplu) {
    if (!v.isValid() || !f.isValid()) return false;
    std::vector<std::unique_ptr<QRhiResource>> l; const auto ekle = [&l](auto *x) { l.emplace_back(x); return x; }; QHash<int, int> birim; QSet<int> doku; QList<QRhiShaderResourceBinding> b;
    for (const auto &s : {v, f}) { for (const auto &x : s.description().uniformBlocks()) birim[x.binding] = qMax(birim.value(x.binding), x.size); for (const auto &x : s.description().combinedImageSamplers()) doku << x.binding; }
    auto *u = r->nextResourceUpdateBatch(); const auto iki = QRhiShaderResourceBinding::VertexStage | QRhiShaderResourceBinding::FragmentStage;
    for (auto i = birim.cbegin(); i != birim.cend(); ++i) { auto *x = ekle(r->newBuffer(QRhiBuffer::Dynamic, QRhiBuffer::UniformBuffer, i.value())); x->create(); u->updateDynamicBuffer(x, 0, i.value(), QByteArray(i.value(), 0).constData()); b << QRhiShaderResourceBinding::uniformBuffer(i.key(), iki, x); }
    QImage beyaz(4, 4, QImage::Format_RGBA8888); beyaz.fill(Qt::white);
    for (int i : doku) { auto *t = ekle(r->newTexture(QRhiTexture::RGBA8, {4, 4})); t->create(); u->uploadTexture(t, beyaz); auto *o = ekle(r->newSampler(QRhiSampler::Linear, QRhiSampler::Linear, QRhiSampler::None, QRhiSampler::ClampToEdge, QRhiSampler::ClampToEdge)); o->create(); b << QRhiShaderResourceBinding::sampledTexture(i, QRhiShaderResourceBinding::FragmentStage, t, o); }
    auto *s = ekle(r->newShaderResourceBindings()); s->setBindings(b.cbegin(), b.cend()); s->create();
    QList<QRhiVertexInputAttribute> a; int adim = 0; for (const auto &x : v.description().inputVariables()) { const int n = x.type == QShaderDescription::Vec4 ? 4 : x.type == QShaderDescription::Vec3 ? 3 : x.type == QShaderDescription::Vec2 ? 2 : 1; const QRhiVertexInputAttribute::Format c[] = {QRhiVertexInputAttribute::Float, QRhiVertexInputAttribute::Float2, QRhiVertexInputAttribute::Float3, QRhiVertexInputAttribute::Float4}; a << QRhiVertexInputAttribute(0, x.location, c[n - 1], adim); adim += n * 4; }
    if (toplu) { a << QRhiVertexInputAttribute(0, 7, QRhiVertexInputAttribute::Float, adim); adim += 4; }      // _qt_order (yeri 7: qsb -b varsayılanı)
    QRhiVertexInputLayout y; y.setBindings({{quint32(adim)}}); y.setAttributes(a.cbegin(), a.cend()); QRhiGraphicsPipeline::TargetBlend kar; kar.enable = true;
    auto *p = ekle(r->newGraphicsPipeline()); p->setTargetBlends({kar}); p->setShaderStages({{QRhiShaderStage::Vertex, v, toplu ? QShader::BatchableVertexShader : QShader::StandardShader}, {QRhiShaderStage::Fragment, f}}); p->setVertexInputLayout(y); p->setShaderResourceBindings(s); p->setRenderPassDescriptor(hd.g.get()); if (!p->create()) return false;
    auto *k = ekle(r->newBuffer(QRhiBuffer::Immutable, QRhiBuffer::VertexBuffer, adim * 3)); k->create(); u->uploadStaticBuffer(k, QByteArray(adim * 3, 0).constData());
    QRhiCommandBuffer *c; if (r->beginOffscreenFrame(&c) != QRhi::FrameOpSuccess) return false;
    c->beginPass(hd.h.get(), Qt::black, {1, 0}, u); c->setGraphicsPipeline(p); c->setViewport({0, 0, 8, 8}); c->setShaderResources(); const QRhiCommandBuffer::VertexInput g(k, 0); c->setVertexInput(0, 1, &g); c->draw(3); c->endPass(); r->endOffscreenFrame(); return true;
}

bool isit() {
    if (qgetenv("QSG_RHI_BACKEND") == "vulkan" || qgetenv("QT_QUICK_BACKEND") == "software") return false;
    QOffscreenSurface y; y.create(); QRhiGles2InitParams p; p.fallbackSurface = &y; std::unique_ptr<QRhi> r(QRhi::create(QRhi::OpenGLES2, &p)); if (!r) return false;
    bool tamam = true;
    { Hedef h; h.t.reset(r->newTexture(QRhiTexture::RGBA8, {8, 8}, 1, QRhiTexture::RenderTarget)); h.t->create(); h.h.reset(r->newTextureRenderTarget({{h.t.get()}})); h.g.reset(h.h->newCompatibleRenderPassDescriptor()); h.h->setRenderPassDescriptor(h.g.get()); h.h->create();
        const QString d = ":/qt/qml/Mirilti/edit/"; const auto kose = oku(":/qt-project.org/scenegraph/shaders_ng/shadereffect.vert.qsb");
        for (const auto &f : QDir(d).entryList({"*.frag.qsb"})) { const auto g = oku(d + f); if (f == "yazi.frag.qsb") tamam &= derle(r.get(), h, oku(d + "yazi.vert.qsb"), g, false); else for (bool t : {false, true}) tamam &= derle(r.get(), h, kose, g, t); } r->finish(); }
    if (tamam) { QDir().mkpath(QFileInfo(izDosya()).path()); QFile f(izDosya()); if (f.open(QIODevice::WriteOnly)) f.write(iz()); } return tamam;
}
