# Mırıltı

A light desktop player for Spotify on Linux, with full screen lyrics that look like a fan edit. The name is Turkish for "purr".

[Türkçe](README.tr.md)

![Home](gorsel/home.jpg)

> **Beta.** This is the first public version. It's an unofficial project and has nothing to do with Spotify AB. You need the official Spotify app and your own account.

## Lyrics

Press `E` and the song gets its own scene. Every word lands on its timing, and the theme is picked from the song's mood and cover colours. There are 15 of them: neon sign, under the sea, rainy window, manga, notebook, pixel, synthwave and so on. `T` picks another one.

| | |
|---|---|
| ![Neon](gorsel/lyrics-neon.jpg) | ![Under the sea](gorsel/lyrics-sea.jpg) |
| ![Rainy window](gorsel/lyrics-rain.jpg) | ![Manga](gorsel/lyrics-manga.jpg) |

Songs without synced lyrics still get a scene that moves to the beat.

*The songs, covers and lyrics in these pictures are made up.*

## Everything else

- Home, search, library, playlists, albums, artist pages, queue and the normal lyrics panel
- Like, add to playlist, add to queue
- Colour themes, or your own colour
- English and Turkish

## How it works

Mırıltı doesn't stream anything itself. It starts the official Spotify app in the background and controls it, so the sound, your account and the ads (on a free account) all stay with Spotify. Mırıltı never sees your password: you log in in Spotify's own window. It downloads no songs and blocks no ads.

- On **Hyprland** (Lua config) Spotify sits in a hidden workspace.
- On **other Wayland desktops** Spotify runs without a window.
- On **X11** its window is hidden.

Two things to know:

- Spotify is started with a debugging port open on `127.0.0.1:9222`. It can't be reached from the network, but other programs on your computer can control Spotify through it while it runs.
- Controlling the app this way isn't something Spotify supports, and its terms may not allow it. Use it at your own risk. A Spotify update can also break Mırıltı until I fix it.

## Install

You need Qt 6.8 or newer and the Spotify app for Linux.

Arch:

```
sudo pacman -S --needed git base-devel cmake ninja qt6-base qt6-declarative qt6-websockets qt6-shadertools libxcb
```

For Spotify itself, `spotify` from the AUR is the one I use.

Then:

```
git clone https://github.com/realFelinora/mirilti
cd mirilti
make install
```

It goes into `~/.local`, no root needed. Start it from your app menu or with `mirilti` (if the command isn't found, add `~/.local/bin` to your `PATH`). `make uninstall` removes it.

If Spotify is already open, close it first: Mırıltı has to start it itself.

### What I tested

| | |
|---|---|
| Hyprland on Arch, Premium account | used every day |
| Sway and plain X11 | tested in a bare session: start, login window, hide, quit |
| KDE, GNOME, other distros | not tested yet |
| `spotify-launcher`, Flatpak Spotify | supported in the code, not tested yet |
| Free account with ads | not tested yet |

If you try one of the untested ones, please open an issue and tell me how it went.

## Keys

| Key | |
|---|---|
| `Space` | play / pause |
| `Ctrl+←` / `Ctrl+→` | previous / next |
| `Alt+←` / `Alt+→` | back / forward |
| `Ctrl+F` | search |
| `E` | full screen lyrics |
| `T`, `F`, `,` `.` | in the lyrics: other theme, full screen, shift the timing |

`mirilti --gecis` shows or hides the window, handy for a global shortcut.

## Licence

MIT. Fonts and icons have their own licences, see [THIRD-PARTY.md](THIRD-PARTY.md).

Spotify is a trademark of Spotify AB.
