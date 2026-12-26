PREFIX ?= $(HOME)/.local

derle:
	cmake -S . -B build -G Ninja -DCMAKE_BUILD_TYPE=Release
	cmake --build build

install kur: derle
	cmake --install build --prefix $(PREFIX)
	-@$(PREFIX)/bin/mirilti --isit
	-@update-desktop-database -q $(PREFIX)/share/applications 2>/dev/null
	-@gtk-update-icon-cache -q -t $(PREFIX)/share/icons/hicolor 2>/dev/null

uninstall kaldir:
	rm -f $(PREFIX)/bin/mirilti $(PREFIX)/share/applications/mirilti.desktop $(PREFIX)/share/icons/hicolor/scalable/apps/mirilti.svg
	rm -rf $(PREFIX)/share/mirilti

# hesap ve internet gerektirmeyen denemeler (node, python-aiohttp)
test: derle
	node arac/ajan-birim.mjs
	node arac/renk-birim.mjs
	node arac/dil-birim.mjs
	python3 arac/baglanti.py
	python3 arac/renkler.py

.PHONY: derle install kur uninstall kaldir test
