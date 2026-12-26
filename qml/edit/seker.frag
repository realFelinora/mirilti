#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Seker: donen isinlar, kalp deseni, ziplayan pofuduk bulutlar
void main() {
    BAS; vec2 m = p - vec2(0.0, 0.42); float a = atan(m.y, m.x), r = length(m);
    float is = yu(-0.03 / (r + 0.05), 0.03 / (r + 0.05), sin(a * 14.0 + t * 0.22)); vec3 c = mix(c0.rgb, c1.rgb, is * 0.85); c = mix(c, c4.rgb, 0.55 * exp(-2.2 * length(p * vec2(0.8, 1.0))));
    // kalp / yildiz / puan deseni
    vec2 g = don(-0.35) * p * 6.5 + vec2(t * 0.18, t * 0.1); vec2 i = floor(g), f = fract(g) - 0.5; f = don(sin(t * 0.8 + h2(i) * 6.28) * 0.35 + 0.35) * f; float b = 0.2 + 0.05 * h2(i + 3.0) + 0.05 * v; float d;
    if (tur < 0.5) d = kalp(vec2(f.x, -f.y) / b * 0.9 + vec2(0.0, 0.55)) * b; else if (tur < 1.5) d = yildiz5(vec2(f.x, -f.y), b, 0.5) - 0.02; else d = length(f) - b * 0.8;
    c = mix(c, mix(c2.rgb, c3.rgb, h2(i + 9.0)), 0.2 * (1.0 - yu(-0.012, 0.012, d)) * (0.55 + 0.45 * h2(i)));
    // pofuduk bulutlar
    for (int k = 0; k < 3; k++) {
        float q = float(k), w = 0.30 - q * 0.055, y0 = 0.335 + q * 0.075 - 0.018 * v * (3.0 - q) * (0.5 + e), x = p.x + t * 0.016 * (q + 1.0) * (k == 1 ? -1.0 : 1.0) + q * 0.37; float h = floor(x / w);
        float dd = 1e3; for (int j = -1; j <= 1; j++) { float hh = h + float(j), rr = w * (0.55 + 0.2 * h1(hh + q * 31.0)); dd = min(dd, length(vec2(x - (hh + 0.5) * w, p.y - y0 - 0.05 - 0.012 * sin(t * 1.4 + hh * 2.0))) - rr * 0.8); }
        dd = min(dd, y0 + 0.05 - p.y); vec3 ren = mix(mix(c2.rgb, vec3(1.0), 0.45), mix(c3.rgb, vec3(1.0), 0.5), mod(q, 2.0)); ren = mix(ren, vec3(1.0), q * 0.32);
        c = mix(c, mix(c2.rgb, c0.rgb, 0.4) * 0.8, 0.28 * (1.0 - yu(-0.01, 0.05, dd + 0.0))); c = mix(c, vec3(1.0), 1.0 - yu(0.0, 0.0025, dd - 0.006)); c = mix(c, mix(ren, ren * 0.93, yu(-0.12, 0.0, -dd - 0.05)), 1.0 - yu(0.0, 0.0025, dd));
    }
    SON(c);
}
