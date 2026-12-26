#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Neon: gece tugla duvar, tabeladan vuran isik, islak zemin
vec3 duvar(vec2 p, float en) {
    float sh = 0.062, sw = 0.165; vec2 z = p + 10.0; float st = floor(z.y / sh); z.x += mod(st, 2.0) * sw * 0.5; vec2 i = vec2(floor(z.x / sw), st), f = vec2(fract(z.x / sw) * sw, fract(z.y / sh) * sh); float kn = min(min(f.x, sw - f.x), min(f.y, sh - f.y)) + (gr(p * 60.0) - 0.5) * 0.004; float tg = yu(0.0022, 0.0055, kn), r = h2(i + s * 7.0), doku = 0.68 + 0.34 * fbm3(p * 24.0 + i) + 0.10 * gr(p * 210.0); float ustk = yu(0.012, 0.003, f.y) * tg;
    vec3 tas = mix(mix(c0.rgb, c1.rgb, 0.55 + 0.45 * r), vec3(0.22, 0.13, 0.12), 0.30) * doku; vec3 c = mix(vec3(0.028, 0.026, 0.03), tas * 0.55, tg);
    float ttr = 0.93 + 0.07 * sin(t * 43.0) * step(0.5, h1(floor(t * 9.0))); vec2 a = p - vec2(-0.26, -0.03), b = p - vec2(0.30, 0.04); float la = exp(-dot(a * vec2(0.8, 1.35), a * vec2(0.8, 1.35)) * 5.0), lb = exp(-dot(b * vec2(0.8, 1.35), b * vec2(0.8, 1.35)) * 5.0); float kab = tg * doku * (0.55 + 0.45 * r) + 0.45 * ustk + 0.08;
    c += (c2.rgb * la * 0.62 * ttr + c3.rgb * lb * 0.56) * kab * (0.80 + 0.55 * v * (0.3 + e)); return c;
}
void main() {
    BAS; float yer = 0.335; vec3 c;
    if (p.y < yer) { c = duvar(p, en); c *= 0.42 + 0.58 * yu(yer, yer - 0.05, p.y); float bo = abs(p.x - (s < 0.5 ? -0.80 : 0.80)); c = mix(c, vec3(0.05, 0.045, 0.055) + (c2.rgb + c3.rgb) * 0.11 * yu(0.02, 0.004, abs(p.x - (s < 0.5 ? -0.80 : 0.80) + 0.006)), 1.0 - yu(0.021, 0.023, bo)); }
    else { float d = (p.y - yer) / 0.165; float z = 1.0 / (0.25 + d); vec2 k = vec2(gr(vec2(p.x * z * 16.0, z * 34.0)) - 0.5, gr(vec2(p.x * z * 11.0 + 9.0, z * 60.0 + t * 0.12)) - 0.5); float su = yu(0.36, 0.60, fbm3(vec2(p.x * z * 3.4 + s * 20.0, z * 5.5))); vec2 yp = vec2(p.x + k.x * 0.045 * su, yer - (p.y - yer) * 1.55 - 0.02 + k.y * 0.07 * su); vec3 yan = duvar(yp, en); vec2 a = vec2(p.x + 0.26, 0.0), b = vec2(p.x - 0.30, 0.0); vec3 is = c2.rgb * exp(-a.x * a.x * 11.0) + c3.rgb * exp(-b.x * b.x * 11.0); c = vec3(0.022, 0.021, 0.027) * (0.8 + 0.4 * gr(p * 300.0)); c += yan * (0.26 + 0.62 * su) + is * (0.035 + 0.17 * su * (0.5 + 0.5 * gr(vec2(p.x * 90.0, z * 90.0)))) * (1.0 - 0.45 * d) * (0.8 + 0.6 * v); c *= yu(0.0, 0.05, d) * 0.6 + 0.4; }
    float du = fbm3(vec2(p.x * 1.6 - t * 0.03, p.y * 2.3 + t * 0.05) + s * 5.0); c += mix(c2.rgb, c3.rgb, yu(-0.5, 0.5, p.x)) * 0.085 * yu(0.35, 0.85, du) * (1.0 + 0.6 * v); c *= 1.0 - 0.52 * dot(p * vec2(0.6, 0.9), p * vec2(0.6, 0.9)); SON(c);
}
