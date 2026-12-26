#include "x11pencere.h"
#include <cstdlib>
#include <cstring>
#include <memory>
#include <string>
#include <xcb/xcb.h>

template <class T> using Al = std::unique_ptr<T, decltype(&free)>;

static bool spotifyMi(xcb_connection_t *c, xcb_window_t w) {
    Al<xcb_get_property_reply_t> r(xcb_get_property_reply(c, xcb_get_property(c, 0, w, XCB_ATOM_WM_CLASS, XCB_ATOM_STRING, 0, 64), nullptr), free);
    if (!r) return false;
    const std::string s(static_cast<const char *>(xcb_get_property_value(r.get())), size_t(xcb_get_property_value_length(r.get()))); return s.find("potify") != std::string::npos;
}

// pencere yöneticisi pencereyi çerçeve içine alabilir: ağaçta birkaç kat aranır
static bool gez(xcb_connection_t *c, xcb_window_t kok, xcb_window_t w, bool goster, int kat) {
    Al<xcb_query_tree_reply_t> a(xcb_query_tree_reply(c, xcb_query_tree(c, w), nullptr), free); if (!a) return false;
    bool oldu = false; const auto *l = xcb_query_tree_children(a.get());
    for (int i = 0; i < xcb_query_tree_children_length(a.get()); i++) {
        if (!spotifyMi(c, l[i])) { if (kat < 3) oldu |= gez(c, kok, l[i], goster, kat + 1); continue; }
        Al<xcb_get_window_attributes_reply_t> o(xcb_get_window_attributes_reply(c, xcb_get_window_attributes(c, l[i]), nullptr), free);
        Al<xcb_get_geometry_reply_t> g(xcb_get_geometry_reply(c, xcb_get_geometry(c, l[i]), nullptr), free);
        if (!o || !g || g->width < 200 || g->height < 200 || o->override_redirect) continue;                 // yardımcı küçük pencereler
        if ((o->map_state != XCB_MAP_STATE_UNMAPPED) == goster) continue;
        if (goster) xcb_map_window(c, l[i]);
        else {                                       // ICCCM: pencere yöneticisine de haber verilir, görev çubuğundan silinir
            xcb_unmap_window(c, l[i]); xcb_unmap_notify_event_t e; memset(&e, 0, sizeof e); e.response_type = XCB_UNMAP_NOTIFY; e.event = kok; e.window = l[i];
            xcb_send_event(c, 0, kok, XCB_EVENT_MASK_SUBSTRUCTURE_REDIRECT | XCB_EVENT_MASK_SUBSTRUCTURE_NOTIFY, reinterpret_cast<const char *>(&e));
        }
        oldu = true;
    }
    return oldu;
}

bool x11Spotify(bool goster) {
    xcb_connection_t *c = xcb_connect(nullptr, nullptr); if (xcb_connection_has_error(c)) { xcb_disconnect(c); return false; }
    bool oldu = false; for (auto i = xcb_setup_roots_iterator(xcb_get_setup(c)); i.rem; xcb_screen_next(&i)) oldu |= gez(c, i.data->root, i.data->root, goster, 0);
    xcb_flush(c); free(xcb_get_input_focus_reply(c, xcb_get_input_focus(c), nullptr)); xcb_disconnect(c); return oldu;
}
