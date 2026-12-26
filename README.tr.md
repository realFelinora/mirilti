# Mırıltı

Linux'ta Spotify için hafif bir müzik penceresi. Tam ekran sözleri fan edit'i gibi oynuyor.

[English](README.md)

![Ana sayfa](gorsel/home.jpg)

> **Beta.** Bu ilk açık sürüm. Resmi değil, Spotify AB ile hiçbir ilgisi yok. Resmi Spotify uygulaması ve kendi hesabın gerekiyor.

## Sözler

`E`'ye basınca şarkı kendi sahnesine giriyor. Her kelime zamanında geliyor, tema da şarkının havasına ve kapağının renklerine göre seçiliyor. 15 dünya var: neon tabela, denizin altı, yağmurlu cam, manga, defter, piksel, sentez dalga... `T` başkasını seçiyor.

| | |
|---|---|
| ![Neon tabela](gorsel/lyrics-neon.jpg) | ![Denizin altı](gorsel/lyrics-sea.jpg) |
| ![Yağmurlu cam](gorsel/lyrics-rain.jpg) | ![Manga](gorsel/lyrics-manga.jpg) |

Zamanlı sözü olmayan şarkılarda sahne ritimle oynuyor.

*Görsellerdeki şarkılar, kapaklar ve sözler uydurma.*

## Nasıl çalışıyor

Mırıltı kendisi müzik yayınlamıyor. Resmi Spotify'ı arka planda açıp onu yönetiyor. Ses, hesabın ve (ücretsiz hesapta) reklamlar Spotify'da kalıyor. Şifreni görmüyor, girişi Spotify'ın kendi penceresinde yapıyorsun. Şarkı indirmiyor, reklam engellemiyor.

Bilmen gereken iki şey:

- Spotify, `127.0.0.1:9222` üzerinde bir hata ayıklama kapısıyla açılıyor. Ağdan erişilmiyor ama açıkken bilgisayarındaki başka programlar da Spotify'ı buradan yönetebilir.
- Uygulamayı böyle yönetmek Spotify'ın desteklediği bir şey değil, koşullarına uymayabilir. Riski sana ait. Bir Spotify güncellemesi de Mırıltı'yı ben düzeltene kadar bozabilir.

## Kurulum

Qt 6.8 ya da üstü ve Spotify'ın Linux uygulaması gerekiyor. Arch'ta:

```
sudo pacman -S --needed git base-devel cmake ninja qt6-base qt6-declarative qt6-websockets qt6-shadertools libxcb
git clone https://github.com/realFelinora/mirilti
cd mirilti
make install
```

`~/.local` içine kuruluyor, root gerekmiyor. Uygulama menüsünden ya da `mirilti` yazarak aç. Kaldırmak için `make uninstall`. Spotify açıksa önce onu kapat, Mırıltı kendisi açacak.

Hyprland + Arch + Premium'da her gün kullanıyorum. Sway ve yalın X11'de açılış, giriş penceresi, gizleme ve kapanış denendi. KDE, GNOME, başka dağıtımlar, Flatpak/`spotify-launcher` ve ücretsiz hesap henüz denenmedi. Denersen issue açıp nasıl gittiğini yaz.

Tuşlar ve ayrıntılar için [İngilizce README](README.md#keys).

## Lisans

MIT. Yazı tiplerinin ve simgelerin kendi lisansları var: [THIRD-PARTY.md](THIRD-PARTY.md). Spotify, Spotify AB'nin markasıdır.
