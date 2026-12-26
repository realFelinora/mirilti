#version 440
#extension GL_GOOGLE_include_directive : enable
layout(location = 0) in vec4 v_doku;
layout(location = 1) in vec4 v_ek;
layout(location = 2) in vec4 v_ek2;
layout(location = 3) in vec4 v_ek3;
layout(location = 4) in vec4 v_ek4;
layout(location = 0) out vec4 fragColor;
#include "yazi.glsl"
layout(binding = 1) uniform sampler2D alan;
float uz(vec2 u) { return (texture(alan, u).r - 0.5) * 2.0 * genel2.z; }        // kenara uzaklik (em), iceride +
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float gr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float kutu(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
vec4 ust(vec4 a, vec4 b) { return a + b * (1.0 - a.a); }                        // on carpimli
vec4 plaka() {
    vec2 y = v_doku.xy, hs = vec2(v_ek2.x, v_ek3.x); float em = v_ek2.z, kr = v_ek4.w; int t = int(ek.y + 0.5); vec4 c = renk[int(v_ek.y + 0.5)];
    if (t == 1) {                                                               // yirtik kagit
        float n = (gr(y / (em * 0.05) + kr * 90.0) - 0.5) * 0.045 + (gr(y / (em * 0.22) + kr * 40.0) - 0.5) * 0.09, d = kutu(y, hs, 0.0) / em + n, aa = fwidth(d);
        float g = 1.0 - smoothstep(-0.02, 0.16, kutu(y - vec2(0.03, 0.06) * em, hs, 0.0) / em), k = smoothstep(0.012, 0.035, -d - (gr(y / (em * 0.03) + 7.0) - 0.5) * 0.03);
        vec3 r = mix(vec3(0.97, 0.955, 0.93), c.rgb, k) * (0.94 + 0.09 * gr(y / 2.2) + 0.04 * gr(y / (em * 0.5) + 3.0)); float a = 1.0 - smoothstep(-aa, aa, d);
        return ust(vec4(r, 1.0) * a, vec4(0.0, 0.0, 0.0, g * 0.42));
    }
    if (t == 2) { float d = kutu(y, hs, min(hs.y, em * 0.5)) / em, aa = fwidth(d), g = 1.0 - smoothstep(-0.03, 0.2, kutu(y - vec2(0.0, 0.07) * em, hs, min(hs.y, em * 0.5)) / em); vec3 r = c.rgb * (1.04 - 0.1 * (y.y / hs.y)); r = mix(r, vec3(1.0), 0.5 * smoothstep(-0.05, -0.02, d)); return ust(vec4(r, 1.0) * (1.0 - smoothstep(-aa, aa, d)), vec4(renk[4].rgb, 1.0) * g * 0.3); }
    if (t == 3) {                                                               // fosforlu kalem: soldan saga suruluyor
        float o = y.x / (hs.x * 2.0) + 0.5; vec2 b = vec2(hs.x, hs.y * 0.42); float d = kutu(y - vec2((gr(vec2(y.y / 9.0, kr * 50.0)) - 0.5) * em * 0.14, hs.y * 0.36 + (gr(vec2(y.x / (em * 1.2), kr * 9.0)) - 0.5) * em * 0.06), b, em * 0.05) / em, aa = fwidth(d);
        float doku = 0.82 + 0.18 * gr(vec2(y.x / 60.0, y.y / 2.4) + kr * 30.0); return vec4(c.rgb, 1.0) * (1.0 - smoothstep(-aa, aa, d)) * doku * c.a * (1.0 - smoothstep(v_ek2.y - 0.05, v_ek2.y, o));
    }
    if (t == 4) { vec2 z = y; z.x += y.y * 0.22; float d = kutu(z, hs, 0.0) / em, aa = fwidth(d); vec2 z2 = y - vec2(0.07, 0.08) * em; z2.x += z2.y * 0.22; float g = kutu(z2, hs, 0.0) / em; return ust(vec4(c.rgb, 1.0) * (1.0 - smoothstep(-aa, aa, d)), vec4(renk[4].rgb, 1.0) * (1.0 - smoothstep(-aa, aa, g))); }
    return vec4(0.0);
}
void main() {
    float kat = v_ek.x, alfa = v_ek.z * genel.x, bul = v_ek.w, tur = v_ek2.w, kr = v_ek4.w, r = v_ek3.y, saat = genel.z; vec2 uv = v_doku.xy, y = v_doku.zw, ue = v_ek4.xy;
    if (tur > 0.5 && tur < 1.5) { fragColor = plaka() * alfa; return; }
    int mz = int(malz.x + 0.5); float d = uz(uv) + (mz == 3 ? 0.010 : mz == 5 ? 0.008 : 0.0), aa = max(fwidth(d) * 0.75, 0.0005) + bul;
    if (mz == 4) d += (gr(y * 24.0 + floor(saat * 8.0) * 5.3 + r * 60.0) - 0.5) * 0.045;                    // pastel: kenar titrer
    // yazılma / silinme: eğik, yumuşak kenar; parlama yazının biraz arkasından gelir
    float mask = 1.0, b1 = max(fwidth(v_ek2.x), 1e-5) * v_ek2.z, ys = (kat < 1.5 ? 0.55 : 0.10) * b1, xo = v_ek2.x + y.y * 0.16 * b1;
    if (v_ek2.y < 1.0) { float k = mix(-0.2 * b1, 1.0 + 0.8 * b1 + ys, v_ek2.y); mask = 1.0 - smoothstep(k - ys, k, xo); } if (v_ek4.z >= 0.0) { float k = mix(-0.8 * b1, 1.0 + 0.8 * b1 + ys, v_ek4.z); mask *= smoothstep(k - ys, k, xo); }
    if (v_ek3.w > 0.0) mask *= smoothstep(v_ek3.w * 1.25 - 0.2, v_ek3.w * 1.25, gr(y * 9.0 + r * 40.0) * 0.6 + gr(y * 30.0) * 0.4);
    if (tur > 1.5 && tur < 3.5 || tur > 4.5) mask = 1.0;
    alfa *= mask; int no = int(v_ek.y + 0.5); vec4 us = no == 0 ? renk[0] : no == 1 ? renk[5] : renk[no], al = no == 0 ? renk[1] : no == 1 ? renk[6] : vec4(renk[no].rgb * 0.92, renk[no].a);
    float once = durus2.z > 0.0 && tur < 0.5 ? durus2.z : -1.0;
    if (kat < 0.5) { float yu = max(golge.z, aa); fragColor = vec4(renk[4].rgb, 1.0) * smoothstep(-yu - malz.y, yu - malz.y, d) * golge.w * alfa * (once > 0.0 ? mix(once, 1.0, v_ek3.z) : 1.0); return; }
    if (kat < 1.5) {                                                                                           // parlama: disariya sonen isik
        float x = clamp(-d / max(malz.w, 0.01), 0.0, 1.0), g = pow(1.0 - x, 2.4) * malz.z * (1.0 + 0.45 * genel.w); vec3 c = no == 1 ? mix(renk[3].rgb, renk[5].rgb, 0.65) : renk[3].rgb; if (mz == 3) c = us.rgb * us.rgb * 0.85;                  // hale tüpten koyu: yazı içinde kaybolmasın
        g *= v_ek3.z; fragColor = vec4(c * g, g * 0.35) * alfa; return;
    }
    if (kat < 2.5) {
        float w = malz.y, a = smoothstep(-w - aa, -w + aa, d); vec4 c = vec4(renk[2].rgb, 1.0) * a * renk[2].a;
        if (ek.x > 0.0) { float dd = d; for (int i = 1; i <= 10; i++) dd = max(dd, uz(uv - ek.zw * ek.x * float(i) * 0.1 * ue)); c = ust(c, vec4(renk[4].rgb, 1.0) * smoothstep(-w - aa, -w + aa, dd)); }
        fragColor = c * alfa * (once > 0.0 ? mix(once, 1.0, v_ek3.z) : 1.0); return;
    }
    float a = smoothstep(-aa, aa, d), t = clamp(y.y + 0.5, 0.0, 1.0); vec3 c = mix(us.rgb, al.rgb, t);
    if (mz == 1 || mz == 2 || mz == 6) {                                                                       // kabartma icin egim
        float h = 0.018; vec2 g = vec2(uz(uv + vec2(h, 0.0) * ue) - uz(uv - vec2(h, 0.0) * ue), uz(uv + vec2(0.0, h) * ue) - uz(uv - vec2(0.0, h) * ue)); vec2 n = g / max(length(g), 1e-4); float isik = dot(n, vec2(0.5, 0.86));
        if (mz == 2) {                                                                                         // krom
            float q = t + n.y * 0.12 * (1.0 - smoothstep(0.0, 0.09, d)); vec3 gk = mix(us.rgb * 0.55, vec3(1.0), smoothstep(0.05, 0.47, q)), yr = mix(al.rgb * 0.28, mix(al.rgb, vec3(1.0), 0.35), smoothstep(0.5, 1.0, q)); c = mix(gk, yr, smoothstep(0.475, 0.505, q));
            c = mix(c, vec3(1.0), 0.75 * smoothstep(0.55, 0.95, isik) * (1.0 - smoothstep(0.02, 0.05, d))); float b = fract(y.x * 0.22 + y.y * 0.18 - saat * 0.22 + kr); c += 0.75 * smoothstep(0.07, 0.0, abs(b - 0.5));
        } else {
            if (mz == 6) { float f = y.x * 0.32 + y.y * 0.55 + saat * 0.14 + d * 1.6 + kr; vec3 hl = 0.5 + 0.5 * cos(6.2832 * (f + vec3(0.0, 0.33, 0.67))); c = mix(mix(vec3(1.0), hl, 0.55), us.rgb, 0.22); }
            c = mix(c * 0.8, c, smoothstep(0.0, 0.12, d));
            float p = smoothstep(0.028, 0.045, d) * (1.0 - smoothstep(0.07, 0.092, d)) * smoothstep(0.5, 0.85, isik); c = mix(c, vec3(1.0), p * 0.92);
            float alt = smoothstep(0.02, 0.04, d) * (1.0 - smoothstep(0.055, 0.09, d)) * smoothstep(0.55, 0.95, -isik); c = mix(c, mix(us.rgb, vec3(1.0), 0.45), alt * 0.6);
        }
    } else if (mz == 3) { float sk = step(1.5, tur), k = smoothstep(0.0, mix(0.024, 0.055, sk), d); c = mix(us.rgb * 0.24 + 0.045, mix(us.rgb, vec3(1.0), mix(0.88, 0.40, sk) * k), v_ek3.z); }                 // neon
    else if (mz == 4) { vec2 z = vec2(y.x * 0.8 - y.y * 0.6, y.x * 0.6 + y.y * 0.8); float n = gr(z * vec2(11.0, 70.0) + kr * 50.0) * 0.6 + gr(y * 85.0 + r * 9.0) * 0.4; a *= smoothstep(0.16, 0.44, n + d * 2.6); c = mix(us.rgb, al.rgb, gr(y * 2.5 + kr * 20.0)); }
    else if (mz == 5) { vec2 g = y * 58.0 + kr * 31.0, z = floor(g); float q = h2(z), q2 = h2(z + 7.3), n = length(fract(g) - 0.5 - (vec2(q, q2) - 0.5) * 0.45), k = pow(abs(sin(saat * (0.8 + q * 2.4) + q * 40.0)), 8.0), tan = smoothstep(0.55, 0.18, n); c = c * (0.80 + 0.42 * q2 * tan) + vec3(1.0) * k * step(0.42, q) * tan * 1.05; c = mix(c * 0.85, c, smoothstep(0.0, 0.05, d)); }  // sim
    else if (mz == 7) { vec2 z = vec2(y.x + y.y, y.x - y.y) * 9.0; float n = length(fract(z) - 0.5), s = smoothstep(0.3, 1.0, t) * 0.62, w = fwidth(z.x); c = mix(us.rgb, al.rgb, 1.0 - smoothstep(s - w, s + w, n)); }                       // tram
    else if (mz == 8) {                                                                                        // renk kaymasi
        float k = 0.018 + 0.06 * genel.w * genel2.w; float ar = smoothstep(-aa, aa, uz(uv + vec2(k, 0.0) * ue)), ab = smoothstep(-aa, aa, uz(uv - vec2(k, 0.0) * ue)); float cz = 0.86 + 0.14 * sin(gl_FragCoord.y * 1.6);
        fragColor = vec4(c.r * ar, c.g * a, c.b * ab, max(a, max(ar, ab) * 0.75)) * vec4(vec3(cz), 1.0) * alfa * us.a; return;
    } else if (mz == 9) { float b = floor(t * 5.0); c = b < 1.0 ? renk[0].rgb : b < 2.0 ? renk[8].rgb : b < 3.0 ? renk[9].rgb : b < 4.0 ? renk[10].rgb : renk[11].rgb; if (no == 1) c = us.rgb; }                                               // retro seritler
    else if (mz == 10) c *= 0.89 + 0.10 * gr(y * v_ek2.z / 1.6 + kr * 9.0) + 0.07 * gr(y * v_ek2.z / 5.0 + kr * 5.0);                                              // baski
    if (once > 0.0 && mz != 3) alfa *= mix(once, 1.0, v_ek3.z);
    fragColor = vec4(c, 1.0) * a * alfa * us.a;
}
