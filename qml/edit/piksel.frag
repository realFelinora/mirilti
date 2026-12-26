#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Piksel: titrek renk gecisi (dither), piksel bulutlar, kayan dama zemin
float bayer(vec2 a) { a = mod(a, 4.0); float x = a.x, y = a.y; float b = mod(x + y * 2.0, 4.0); vec2 q = floor(a / 2.0), w = mod(a, 2.0); float m1 = mod(2.0 * w.x + 3.0 * w.y, 4.0), m2 = mod(2.0 * q.x + 3.0 * q.y, 4.0); return (m1 * 4.0 + m2) / 16.0; }
void main() {
    float N = 180.0; vec2 iz = floor(qt_TexCoord0 * vec2(N * boyut.x / boyut.y, N)); vec2 uv = (iz + 0.5) / vec2(N * boyut.x / boyut.y, N), p = (uv - 0.5) * vec2(boyut.x / boyut.y, 1.0); float en = boyut.x / boyut.y, dt = bayer(iz) - 0.47;
    float y = uv.y, ufuk = 0.70; float g = floor(clamp(y / ufuk, 0.0, 0.999) * 6.0 + dt) / 5.0; vec3 c = mix(c0.rgb, c1.rgb, clamp(g, 0.0, 1.0)); c = mix(c, c2.rgb, clamp(floor(yu(0.55, 1.0, y / ufuk) * 4.0 + dt) / 4.0, 0.0, 1.0));
    for (int k = 0; k < 2; k++) { vec2 q = iz + vec2(0.0, float(k) * 31.0); vec2 i = floor(q / 19.0), f = mod(q, 19.0); vec2 r = h22(i + s * 9.0 + float(k)); vec2 m = floor(r * 12.0) + 3.0; vec2 d = abs(f - m); float ac = step(0.45, fract(r.x * 7.0 + t * 0.35)); float yl = step(d.x + d.y, 0.5) + ac * (step(d.x, 0.5) * step(d.y, 2.5) + step(d.y, 0.5) * step(d.x, 2.5)); if (r.x > 0.62 && y < ufuk - 0.08) c = mix(c, mix(c4.rgb, vec3(1.0), 0.5), clamp(yl, 0.0, 1.0)); }
    vec2 gm = vec2(mix(-0.5, 0.5, step(0.5, s)), 0.10); float gd = length(p - gm), gs = 0.235 + 0.012 * floor(v * 2.99) ; float bant = step(0.42, fract((p.y - gm.y) * 15.0 + 0.2)) + step(p.y, gm.y - 0.02); if (gd < gs && y < ufuk) c = mix(c, mix(c4.rgb, c2.rgb, clamp(floor((p.y - gm.y + 0.24) * 9.0 + dt) / 4.0, 0.0, 1.0)), step(0.5, bant));
    for (int k = 0; k < 3; k++) {                                                                               // bulutlar
        float q = float(k), kay = floor(t * (3.0 + 3.0 * q)), yb = floor(N * (0.24 + 0.165 * q)); vec2 z = iz + vec2(kay + q * 57.0 + s * 200.0, 0.0); float w = 74.0 - q * 6.0, i = floor(z.x / w), f = mod(z.x, w); float r = h1(i + q * 9.0); if (r < 0.30) continue; float d = 1e3; for (int j = 0; j < 5; j++) { float fj = float(j); vec2 m = vec2(w * 0.5 + (fj - 2.0) * 8.5, yb - 3.0 * (2.0 - abs(fj - 2.0)) * (0.6 + r)); d = min(d, length(vec2(f, z.y) - m) - (5.5 + 4.0 * h1(i * 3.0 + fj))); } d = max(d, z.y - yb - 4.0); vec3 bc = z.y > yb + 1.0 ? mix(c3.rgb, vec3(1.0), 0.45) : vec3(1.0); if (d < 0.0) c = bc; else if (d < 1.0) c = mix(c0.rgb, c3.rgb, 0.35); }
    if (y > ufuk) { float d = (y - ufuk) / (1.0 - ufuk), pz = 1.0 / (d + 0.09); vec2 z = vec2(p.x * pz * 1.5, pz * 2.2 + t * 1.4); float dm = mod(floor(z.x) + floor(z.y), 2.0); vec3 a = mix(c0.rgb, c1.rgb, 0.25), b = mix(c2.rgb, c3.rgb, 0.5); c = mix(a, b, dm); c = mix(c, c2.rgb, clamp(floor((1.0 - d) * 1.3 * 5.0 - 1.4 + dt) / 5.0, 0.0, 1.0)); if (iz.y == floor(N * ufuk) + 0.0) c = vec3(1.0); }
    SON(c);
}
