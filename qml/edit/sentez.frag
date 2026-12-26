#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Sentez: retro gunes, isikli izgara, tel daglar
float dag(float x, float k) { float i = floor(x), f = fract(x); return mix(h1(i + k), h1(i + 1.0 + k), f); }
void main() {
    BAS; float ufuk = 0.16; vec3 c = mix(c0.rgb, c1.rgb, yu(-0.55, ufuk, p.y)); c += c2.rgb * 0.55 * exp(-abs(p.y - ufuk) * 6.5) * (0.85 + 0.5 * v * e);
    vec2 g = p * 26.0 + s * 40.0, i = floor(g); vec2 r = h22(i); float d = length(fract(g) - 0.5 - (r - 0.5) * 0.7); if (p.y < ufuk && length(p - vec2(0.0, -0.04)) > 0.28) c += vec3(1.0) * exp(-d * d * 260.0) * step(0.72, r.x) * (0.55 + 0.45 * sin(t * 2.0 + r.y * 40.0)) * yu(ufuk, -0.3, p.y) * 1.2;
    vec2 gm = vec2(0.0, -0.04); float gd = length(p - gm), gs = 0.265 + 0.010 * v * e; float yy = (p.y - gm.y) / gs; float bn = yy > -0.10 ? step(0.10 + 0.40 * (yy + 0.10) / 1.1, fract(yy * 7.0 - t * 0.35)) : 1.0; vec3 gc = mix(c3.rgb, c2.rgb, yu(-0.75, 0.75, yy)); gc = mix(gc, vec3(1.0), 0.12 * yu(0.0, -1.0, yy)); c = mix(c, gc * 1.06, (1.0 - yu(gs - 0.0015, gs + 0.0015, gd)) * bn * step(p.y, ufuk)); c += mix(c3.rgb, c2.rgb, 0.6) * 0.42 * exp(-max(gd - gs, 0.0) * 7.5) * step(gs, gd) * (0.8 + 0.5 * v);
    for (int k = 0; k < 2; k++) { float q = float(k), x = p.x * (6.0 + 3.0 * q) + s * 30.0 + q * 11.0, h = dag(x, q * 7.0) * (0.17 - 0.07 * q) * yu(0.08, 0.62, abs(p.x)) + 0.004; float ust = ufuk - h; if (p.y > ust && p.y < ufuk) { float fx = fract(x), kose = abs(fract((p.y - ust) * 26.0 + dag(x, q * 7.0) * 3.0) - 0.5); vec3 dc = mix(c0.rgb * 0.75, c1.rgb * 0.7, (p.y - ust) / max(h, 0.01)); dc += mix(c2.rgb, c4.rgb, q) * (0.55 * yu(0.05, 0.0, min(fx, 1.0 - fx)) + 0.30 * yu(0.47, 0.5, kose)); c = dc; } c += mix(c2.rgb, c4.rgb, 0.35 + 0.4 * q) * 0.9 * yu(0.0035, 0.0, abs(p.y - ust)) * step(p.y, ufuk) * step(0.006, h); }
    if (p.y > ufuk) {
        float z = 1.0 / (p.y - ufuk + 0.018), x = p.x * z; vec2 iz = vec2(x * 1.35, z * 0.62 + t * 1.5); vec2 f = abs(fract(iz) - 0.5), w = vec2(z * 0.0030, z * z * 0.0021) + 0.004; vec2 l = smoothstep(vec2(0.0), vec2(1.0), (f - 0.5 + w * 2.2) / (w * 1.4)); float cz = max(l.x, l.y); vec2 hl = exp(-(0.5 - f) * 9.0 / (1.0 + w * 9.0)); float uzak = exp(-(p.y - ufuk) * 2.0);
        vec3 zc = mix(c0.rgb * 0.8, c1.rgb * 0.55, uzak); zc += gc * 0.0; float ay = exp(-abs(p.x) * (3.2 - 3.0 * (p.y - ufuk))); zc += mix(c3.rgb, c2.rgb, 0.7) * 0.34 * ay * uzak * (0.75 + 0.25 * sin(p.y * 260.0 - t * 5.0)); vec3 nc = mix(c4.rgb, c2.rgb, 0.45 + 0.35 * sin(t * 0.2)); zc += nc * (cz * 1.05 * yu(0.0, 0.10, p.y - ufuk) + (hl.x + hl.y) * 0.16 * yu(0.0, 0.05, p.y - ufuk)) * (0.72 + 0.7 * v * (0.35 + e)); c = zc; c += c2.rgb * 0.60 * exp(-(p.y - ufuk) * 34.0);
    }
    c += c4.rgb * 0.8 * yu(0.0025, 0.0, abs(p.y - ufuk)); c *= 1.0 - 0.38 * dot(p * vec2(0.55, 0.9), p * vec2(0.55, 0.9)); SON(c);
}
