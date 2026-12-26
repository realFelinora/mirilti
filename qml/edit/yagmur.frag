#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Yagmur: bugulu camda suzulen damlalar, arkada sehir isiklari
vec3 sehir(vec2 q, float yum) {
    vec3 c = mix(c0.rgb, c1.rgb, yu(-0.5, 0.6, q.y)) * 1.15 + mix(c2.rgb, c3.rgb, 0.5 + 0.5 * sin(q.x * 1.7 + s * 9.0)) * 0.10;
    for (int k = 0; k < 16; k++) { float f = float(k), a = h1(f + s * 40.0), b = h1(f * 3.7 + 1.0 + s * 20.0), r = 0.05 + 0.085 * h1(f * 7.0); vec2 m = vec2((a - 0.5) * 2.1 + 0.035 * sin(t * 0.13 + f), (b - 0.42) * 0.85 + 0.02 * sin(t * 0.17 + f * 2.0)); float d = length(q - m); vec3 l = f < 6.0 ? c2.rgb : f < 11.0 ? c3.rgb : c4.rgb; float g = 1.0 - yu(r - yum, r + yum, d); c += l * (g * (0.42 + 0.22 * yu(r * 0.6, r, d)) + 0.20 * exp(-d * 5.0)) * (0.55 + 0.45 * sin(t * (0.25 + a * 0.5) + f * 2.0) * 0.5 + 0.35 * v * step(0.6, b)); }
    return c;
}
vec3 damla(vec2 q, float ol, float hiz) {                                                                       // xy: kirilma, z: temizlenen iz
    vec2 g = q * vec2(ol * 1.9, ol * 0.62); float st = floor(g.x), r0 = h1(st + ol); g.y -= t * hiz * (0.6 + 0.6 * r0) + r0 * 9.0; vec2 i = vec2(st, floor(g.y)), f = fract(g) - vec2(0.5, 0.0); vec2 r = h22(i + ol); if (r.x < 0.32) return vec3(0.0);
    float w = (r.y - 0.5) * 0.45, tt = fract(t * 0.11 * (1.0 + r.y) + r.x * 7.0), yk = 0.12 + 0.72 * (0.5 - 0.5 * cos(3.14159 * tt * tt)); float x = w + 0.10 * sin(q.y * 38.0 + r.x * 20.0) * (0.5 - abs(w)); vec2 dm = (f - vec2(x, yk)) * vec2(1.0, 3.05); float d = length(dm), bas = 1.0 - yu(0.115, 0.15, d);
    float iz = (1.0 - yu(0.0, 0.085, abs(f.x - x))) * yu(yk, yk - 0.04, f.y) * yu(0.0, 0.25, f.y); float kc = floor(q.y * ol * 6.0); vec2 kd = vec2(f.x - x + 0.03 * sin(kc * 7.0), (fract(q.y * ol * 6.0) - 0.5) * 0.33); float ku = (1.0 - yu(0.022, 0.05, length(kd))) * iz; return vec3(dm * bas * 1.0 + kd * ku * 3.0, max(iz * 0.75, bas));
}
void main() {
    BAS; vec3 a = damla(p + s * 3.0, 4.2, 0.5), b = damla(p + vec2(2.7, 1.1), 7.5, 0.42);
    vec2 g = p * 24.0, i = floor(g); vec2 r = h22(i); float sd = length(fract(g) - 0.5 - (r - 0.5) * 0.6), so = yu(0.0, 0.3, sin(t * 0.25 + r.x * 6.28)); float sb = (1.0 - yu(0.10 * r.y + 0.05, 0.16 * r.y + 0.09, sd)) * step(0.45, r.x) * so; vec2 kir = a.xy * 0.55 + b.xy * 0.34 + (fract(g) - 0.5 - (r - 0.5) * 0.6) * sb * 0.35; float iz = clamp(max(a.z, b.z) + sb, 0.0, 1.0);
    vec3 bug = sehir(p, 0.045); bug = mix(bug, mix(c1.rgb, c4.rgb, 0.35), 0.13) * 0.9; vec3 net = sehir(p - kir * 2.4, 0.012) * 1.25; vec3 c = mix(bug, net, iz); float pr = max(yu(0.045, 0.10, dot(kir, vec2(-0.5, -0.8))), 0.0); c += vec3(1.0) * pr * 0.30; c -= 0.16 * yu(0.03, 0.09, dot(kir, vec2(0.4, 0.8)));
    c *= 1.0 - 0.55 * dot(p * vec2(0.62, 0.9), p * vec2(0.62, 0.9)); c += (gr(p * 700.0) - 0.5) * 0.012; SON(c);
}
