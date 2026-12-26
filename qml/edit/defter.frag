#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Defter: cizgili sayfa, mum boya karalamalar, kipirdayan cizimler
float karala(vec2 z, float k, float sik) { float w = (gr(z * vec2(3.0, 22.0) + k) - 0.5) * 0.45 + (gr(z * 40.0 + k) - 0.5) * 0.25; float x = abs(fract(z.y * sik + w + 0.12 * sin(z.x * 9.0 + k)) - 0.5) * 2.0; return yu(0.95, 0.35, x) * yu(0.18, 0.62, gr(z * vec2(26.0, 150.0) + k * 3.0) * 0.6 + gr(z * 210.0) * 0.4); }
float cizgi(float d, float w, vec2 z, float k) { return yu(w, w * 0.45, abs(d) + (gr(z * 130.0 + k) - 0.5) * w * 1.1) * yu(0.12, 0.5, gr(z * 240.0 + k) * 0.55 + gr(z * 90.0) * 0.45); }
void main() {
    BAS; float k6 = floor(t * 5.0); vec2 ti = vec2(gr(p * 9.0 + k6 * 3.7) - 0.5, gr(p * 9.0 + k6 * 5.1 + 40.0) - 0.5) * 0.007, z = p + ti;
    vec3 c = c0.rgb * (0.975 + 0.035 * gr(p * 480.0)); float sa = 0.062, sy = fract(p.y / sa + 0.3); c = mix(c, c3.rgb, 0.38 * yu(0.035, 0.015, abs(sy - 0.5))); c = mix(c, c2.rgb, 0.55 * yu(0.0022, 0.0010, abs(p.x + en * 0.5 - 0.135)));
    float s1 = mix(-1.0, 1.0, step(0.5, s)); vec2 g, m;
    // gunes
    m = vec2((en * 0.5 - (s1 < 0.0 ? 0.21 : 0.14)) * s1, -0.385); g = z - m; float r = length(g), a = atan(g.y, g.x) + sin(t * 0.4) * 0.12; float ic = yu(0.105, 0.098, r); c = mix(c, c4.rgb, 0.92 * karala(don(0.7) * g, 3.0 + k6, 46.0) * ic); c = mix(c, c4.rgb * 0.93, cizgi(r - 0.108, 0.0075, z, k6)); float is = cizgi((abs(fract(a * 12.0 / 6.2832) - 0.5)) * r * 0.52, 0.0085, z, k6 + 2.0) * yu(0.135, 0.145, r) * yu(0.21 + 0.02 * v + 0.02 * h1(floor(a * 12.0 / 6.2832)), 0.19, r); c = mix(c, c4.rgb * 0.95, is);
    vec2 yz = g / 0.1; float yuz = max(max(yu(0.13, 0.08, length((yz - vec2(-0.33, -0.18)) * vec2(1.3, 0.9))), yu(0.13, 0.08, length((yz - vec2(0.33, -0.18)) * vec2(1.3, 0.9)))), yu(0.075, 0.04, abs(length(yz - vec2(0.0, 0.02)) - 0.42)) * step(0.16, yz.y)); c = mix(c, vec3(0.42, 0.26, 0.2), 0.85 * yuz); c = mix(c, c2.rgb, 0.5 * (yu(0.17, 0.08, length(yz - vec2(-0.62, 0.16))) + yu(0.17, 0.08, length(yz - vec2(0.62, 0.16)))));
    // bulut
    m = vec2(-0.55 * s1 + 0.02 * sin(t * 0.3), -0.405); g = z - m; float d = min(min(length(g - vec2(-0.09, 0.012)) - 0.052, length(g - vec2(-0.01, -0.022)) - 0.078), min(length(g - vec2(0.09, 0.008)) - 0.058, kutu(g - vec2(0.0, 0.035), vec2(0.10, 0.030)))); c = mix(c, vec3(1.0), 0.85 * yu(0.002, -0.002, d)); c = mix(c, c3.rgb, 0.45 * karala(don(-0.5) * g, 9.0 + k6, 40.0) * yu(0.0, -0.004, d) * yu(-0.03, 0.04, g.y)); c = mix(c, c3.rgb * 0.92, cizgi(d, 0.0065, z, k6));
    // cimen ve cicekler
    float yer = 0.405 + 0.012 * sin(p.x * 5.0 + s * 8.0); vec3 ye = mix(c3.rgb, c4.rgb, 0.55) * vec3(0.72, 1.0, 0.72); c = mix(c, ye, 0.80 * karala(don(1.25) * z, 5.0 + k6, 34.0) * yu(yer, yer + 0.012, z.y + 0.016 * sin(z.x * 95.0) * h1(floor(z.x * 15.0))));
    for (int i = 0; i < 9; i++) { float f = float(i), x = (f - 4.0) * 0.205 + (h1(f + s * 30.0) - 0.5) * 0.10, sl = 0.012 * sin(t * 1.3 + f * 2.0) + 0.012 * v * sin(f * 3.0); vec2 b = vec2(x, 0.415), u = vec2(x + sl, 0.415 - 0.055 - 0.05 * h1(f * 3.0)); vec2 e1 = u - b; float h = clamp(dot(z - b, e1) / dot(e1, e1), 0.0, 1.0); c = mix(c, ye * 0.82, cizgi(length(z - b - e1 * h), 0.0055, z, k6)); vec2 fz = z - u; float fr = length(fz), fa = atan(fz.y, fz.x), fd = fr - 0.024 - 0.009 * cos(fa * 5.0 + f); vec3 fc = mod(f, 3.0) < 1.0 ? c2.rgb : mod(f, 3.0) < 2.0 ? mix(c3.rgb, c2.rgb, 0.45) : c4.rgb; c = mix(c, fc, 0.95 * yu(0.002, -0.003, fd + (gr(z * 160.0 + k6) - 0.5) * 0.007)); c = mix(c, mix(c4.rgb, vec3(1.0), 0.3), yu(0.010, 0.0075, fr)); }
    for (int i = 0; i < 3; i++) { vec2 d = p - vec2(-en * 0.5 + 0.06, (float(i) - 1.0) * 0.32); float l = length(d); c = mix(c, vec3(0.42, 0.40, 0.46) * mix(c0.rgb, vec3(1.0), 0.2), 1.0 - yu(0.0165, 0.018, l)); c = mix(c, c * 0.86, 0.6 * yu(0.024, 0.018, l) * yu(0.0165, 0.018, l)); }
    c *= 1.0 - 0.14 * dot(p * vec2(0.55, 0.9), p * vec2(0.55, 0.9)); SON(c);
}
