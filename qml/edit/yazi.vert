#version 440
#extension GL_GOOGLE_include_directive : enable
layout(location = 0) in vec4 a_konum;    // kose, doku (plakada merkeze gore px)
layout(location = 1) in vec4 a_merkez;   // donme/buyume merkezi, 1 em'in doku karsiligi
layout(location = 2) in vec4 a_zaman;    // giris, cikis, kelime basi, kelime sonu
layout(location = 3) in vec4 a_ek;       // katman, renk, rastgele, kelime rastgelesi
layout(location = 4) in vec4 a_ek2;      // kelime icindeki oran (plakada yari en), vurgu (yari boy), em px, tur
layout(location = 0) out vec4 v_doku;    // doku, merkeze gore em
layout(location = 1) out vec4 v_ek;      // katman, renk, alfa, bulaniklik (em)
layout(location = 2) out vec4 v_ek2;     // oran, yazilma, em px, tur
layout(location = 3) out vec4 v_ek3;     // vurgu, rastgele, yanik (0-1), cozulme
layout(location = 4) out vec4 v_ek4;     // 1 em'in doku karsiligi, silinme, kelime rastgelesi
#include "yazi.glsl"
float geri(float p) { p -= 1.0; return 1.0 + 2.70158 * p * p * p + 1.70158 * p * p; }
float yay(float p) { return p <= 0.0 ? 0.0 : p >= 1.0 ? 1.0 : exp2(-9.0 * p) * sin((p * 8.0 - 0.75) * 2.0944) + 1.0; }
float sekme(float p) { const float n = 7.5625, d = 2.75; if (p < 1.0 / d) return n * p * p; if (p < 2.0 / d) { p -= 1.5 / d; return n * p * p + 0.75; } if (p < 2.5 / d) { p -= 2.25 / d; return n * p * p + 0.9375; } p -= 2.625 / d; return n * p * p + 0.984375; }
float ra(float x) { return fract(sin(x * 127.1 + 11.7) * 43758.5453); }
void main() {
    float zaman = genel.y, saat = genel.z, vurus = genel.w, em = a_ek2.z, r = a_ek.z, kr = a_ek.w, tur = a_ek2.w, kat = a_ek.x;
    vec2 m = a_merkez.xy, d = a_konum.xy - m, kay = vec2(0.0), olc = vec2(1.0), yerel = d / em;
    float aci = 0.0, alfa = 1.0, bul = 0.0, sil = 9.0, silCik = -1.0, yanik = 1.0, coz = 0.0;
    float p = clamp((zaman - a_zaman.x) / max(anim.z, 0.001), 0.0, 1.0), q = clamp((zaman - a_zaman.y) / max(anim.w, 0.001), 0.0, 1.0);
    if (tur > 4.5) {                                                   // ucusan tane
        float der = a_ek2.x, b = mix(0.45, 1.25, der);
        vec2 u = fract(vec2(r, kr) + durus.xy * saat * b * mix(0.75, 1.25, ra(r * 9.0)) + vec2(durus.z * sin(saat * (0.5 + r) + kr * 40.0), durus.z * 0.4 * cos(saat * (0.4 + kr) + r * 40.0)));
        m = (u * 1.24 - 0.12) * genel2.xy; aci = durus.w * saat * (r - 0.5) * 2.0 + r * 6.28; olc *= b * (1.0 + durus2.y * vurus * (0.5 + r));
        if (durus2.x > 0.0) olc.x *= mix(1.0, cos(saat * durus2.x * (0.6 + kr) + r * 30.0), 0.85);
        alfa = durus2.z * mix(1.0, 0.25 + 0.75 * pow(abs(sin(saat * (0.6 + 1.4 * kr) + r * 50.0)), 3.0), durus2.w) * mix(0.55, 1.0, der); bul = max(0.0, der - 0.78) * 0.5;
    } else if (tur > 1.5 && tur < 2.5) {                               // patlama
        float yas = zaman - a_zaman.x, omur = 0.8 + 0.55 * kr, h = clamp(yas / omur, 0.0, 1.0), a = r * 6.2832; vec2 yon = vec2(cos(a), sin(a));
        kay = yon * (a_ek2.xy * 0.72 + em * (1.2 + 2.6 * kr) * (1.0 - exp(-4.0 * h))) + vec2(0.0, em * 1.5 * h * h); olc *= geri(clamp(yas * 7.0, 0.0, 1.0)) * (1.0 - smoothstep(0.55, 1.0, h)); aci = (kr - 0.5) * 5.0 * h + (r - 0.5) * 0.8;
        if (yas < 0.0 || h >= 1.0) alfa = 0.0;
    } else if (tur > 2.5 && tur < 3.5) {                               // pirilti
        olc *= pow(abs(sin(saat * (1.1 + 1.6 * kr) + r * 40.0)), 2.5) * smoothstep(0.0, 1.0, p) * (1.0 - q) * (1.0 + 0.4 * vurus); aci = (r - 0.5) * 0.5; if (p <= 0.0) alfa = 0.0;
    } else {
        int gt = int(anim.x + 0.5), ct = int(anim.y + 0.5); float e = 1.0 - (1.0 - p) * (1.0 - p) * (1.0 - p), once = durus2.z;
        if (tur > 3.5) { olc *= max(0.0, yay(clamp((zaman - a_zaman.x) / 0.6, 0.0, 1.0))); sil = clamp((zaman - a_zaman.x) / 0.45, 0.0, 1.0); alfa = step(0.0001, p); }
        else if (once > 0.0) { alfa = smoothstep(0.0, 0.35, zaman); yanik = 0.0; if (p > 0.0) { float k = floor(zaman * 26.0); yanik = p >= 1.0 ? 1.0 : gt == 10 ? step(0.5 - p * 0.6, ra(k + kr * 19.0)) : e; } }
        else if (gt == 1) { kay.y = (1.0 - e) * 0.38 * em; bul = (1.0 - e) * 0.2; alfa = smoothstep(0.0, 0.6, p); olc *= 1.0 + 0.12 * (1.0 - e); }
        else if (gt == 2) { olc *= max(0.0, yay(p)); aci = (1.0 - geri(p)) * (kr - 0.5) * 1.1; alfa = step(0.0001, p); }
        else if (gt == 3) { alfa = step(0.0001, p); olc *= 1.0 + 0.2 * (1.0 - e); }
        else if (gt == 4) { float s = 0.17 * exp(-60.0 * (p - 0.38) * (p - 0.38)); kay.y = -(1.0 - sekme(p)) * 0.85 * em; alfa = smoothstep(0.02, 0.26, p); olc *= vec2(1.0 + s, 1.0 - s); }
        else if (gt == 5) { e = 1.0 - pow(1.0 - p, 4.0); olc *= mix(2.3, 1.0, e); bul = (1.0 - e) * 0.24; alfa = smoothstep(0.0, 0.3, p); aci = (1.0 - e) * (kr - 0.5) * 0.4; }
        else if (gt == 6) { e = 1.0 - pow(1.0 - p, 4.0); kay = (1.0 - e) * vec2(cos(r * 6.28), sin(r * 6.28)) * em * 2.4; aci = (1.0 - e) * (r - 0.5) * 3.0; bul = (1.0 - e) * 0.12; alfa = smoothstep(0.0, 0.35, p); }
        else if (gt == 7) { sil = clamp((zaman - a_zaman.z) / max(a_zaman.w - a_zaman.z, 0.22), 0.0, 1.0); alfa = step(a_zaman.z, zaman); }
        else if (gt == 8) { float a = (1.0 - geri(p)) * 1.5, z = d.y * sin(a); d.y *= cos(a); d /= 1.0 + z / (em * 3.0); alfa = smoothstep(0.0, 0.2, p); }
        else if (gt == 9) { float k = floor(zaman * 28.0); if (p < 1.0) { kay.x = (ra(k + floor(yerel.y * 3.0) + kr * 17.0) - 0.5) * em * 1.3 * (1.0 - p); olc.x *= 1.0 + (ra(k * 2.3 + kr) - 0.5) * (1.0 - p); } alfa = p <= 0.0 ? 0.0 : p > 0.6 ? 1.0 : step(0.35, ra(k * 1.7 + r * 5.0)); }
        else if (gt == 11) { kay = vec2(sin(r * 9.0) * 0.35, 0.95) * (1.0 - e) * em; aci = (1.0 - e) * (r - 0.5) * 0.7; bul = (1.0 - e) * 0.16; alfa = smoothstep(0.0, 0.7, p); }
        else if (gt == 12) { olc *= mix(0.25, 1.0, geri(p)); bul = (1.0 - p) * 0.12; alfa = smoothstep(0.0, 0.3, p); }
        // durus
        if (tur > 0.5 && tur < 1.5) sil = clamp((zaman - a_zaman.z) / max(a_zaman.w - a_zaman.z, 0.16), 0.0, 1.0) * 1.12;      // fosforlu kalem suruluyor
        float k = floor(saat * 8.0);
        kay += vec2(cos(saat * 0.7 + kr * 9.0) * 0.5, sin(saat * 1.1 + kr * 6.28)) * durus.x * em; aci += sin(saat * 0.8 + kr * 5.0) * durus.x * 0.3;
        kay.y += sin(saat * 2.6 - m.x / em * 0.9) * durus.y * em;
        aci += (ra(k + r * 31.0) - 0.5) * durus.z; kay += (vec2(ra(k * 1.3 + r * 7.0), ra(k * 2.1 + r * 13.0)) - 0.5) * durus.z * em * 0.4;
        float k2 = floor(saat * 36.0); kay += (vec2(ra(k2 + kr * 3.0), ra(k2 * 1.7 + kr * 5.0)) - 0.5) * durus.w * em * (0.25 + vurus);
        olc *= 1.0 + durus2.x * vurus * (0.5 + 0.9 * r) * (tur < 0.5 ? 1.0 + a_ek2.y : 1.0); float jl = durus2.y * sin(vurus * 9.0) * vurus; olc *= vec2(1.0 + jl, 1.0 - jl);
        // cikis
        if (q > 0.0) {
            if (ct == 1) { kay.y -= q * q * 0.35 * em; bul += q * 0.2; alfa *= 1.0 - q; }
            else if (ct == 2) { olc *= max(0.0, 1.0 - q * q * (2.70158 * q - 1.70158)); aci += q * (kr - 0.5); }
            else if (ct == 3) { kay += vec2(cos(r * 6.28), sin(r * 6.28)) * q * q * em * 5.0; aci += q * (r - 0.5) * 8.0; alfa *= 1.0 - q * q; }
            else if (ct == 4) { kay += vec2((r - 0.5) * q * 2.0, q * q * (6.0 + 4.0 * r) - q * 0.8) * em; aci += q * q * (r - 0.5) * 5.0; alfa *= 1.0 - smoothstep(0.6, 1.0, q); }
            else if (ct == 5) { vec2 c = genel2.xy * 0.5; kay += (m - c) * q * q * 2.0; olc *= 1.0 + q * q * 2.0; bul += q * 0.2; alfa *= 1.0 - smoothstep(0.2, 1.0, q); }
            else if (ct == 6) silCik = q;
            else if (ct == 7) { coz = q; kay.y -= q * q * 0.2 * em; }
            else if (ct == 8) { float g = floor(zaman * 30.0); kay.x += (ra(g + kr * 9.0) - 0.5) * em * 2.2 * q; olc.y *= 1.0 - 0.7 * q * ra(g * 1.9 + kr); alfa *= step(q * 0.9, ra(g * 1.3 + r * 7.0)); }
            else if (ct == 9) { kay.x -= q * q * genel2.x * 0.9; bul += q * 0.1; alfa *= 1.0 - smoothstep(0.5, 1.0, q); }
            else if (ct == 10) { kay += vec2(sin(q * 6.0 + r * 6.0) * 0.2, -q * (0.8 + 2.0 * r)) * em; bul += q * 0.1; alfa *= 1.0 - q; }
            if (q >= 1.0) alfa = 0.0;
        }
    }
    if (kat < 0.5) kay += golge.xy * em;
    d *= olc; float c = cos(aci), s = sin(aci); vec2 yer = m + kay + vec2(d.x * c - d.y * s, d.x * s + d.y * c);
    gl_Position = alfa <= 0.001 ? vec4(-2.0, -2.0, 0.0, 1.0) : qt_Matrix * vec4(yer, 0.0, 1.0);
    v_doku = vec4(a_konum.zw, yerel); v_ek = vec4(kat, a_ek.y, alfa, bul); v_ek2 = vec4(a_ek2.x, sil, em, tur); v_ek3 = vec4(a_ek2.y, r, yanik, coz); v_ek4 = vec4(a_merkez.zw, silCik, kr);
}
