#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Kolaj: kareli defter kagidi, yirtik renkli parcalar, bant, tram
vec4 yirtik(vec2 p, vec2 m, vec2 b, float a, vec3 r, float k) {                                                 // renk, ortu
    vec2 z = don(a) * (p - m); float n = (gr(z * 60.0 + k) - 0.5) * 0.010 + (gr(z * 14.0 + k * 3.0) - 0.5) * 0.022, d = kutu(z, b) + n; vec3 q = mix(vec3(0.985, 0.975, 0.955), r * (0.95 + 0.10 * gr(z * 420.0)), yu(0.004, 0.0075, -d - (gr(z * 90.0 + 5.0) - 0.5) * 0.006)); return vec4(q, 1.0 - yu(0.0, 0.0016, d));
}
float golgesi(vec2 p, vec2 m, vec2 b, float a) { return 0.34 * (1.0 - yu(-0.012, 0.035, kutu(don(a) * (p - m - vec2(0.006, 0.012)), b))); }
void main() {
    BAS; float k8 = floor(t * 6.0); vec2 z = p + (vec2(h1(k8), h1(k8 + 5.0)) - 0.5) * 0.0012; float lif = gr(z * 520.0) * 0.5 + gr(z * vec2(900.0, 60.0)) * 0.5;
    vec3 c = c4.rgb * (0.955 + 0.065 * lif) * (0.97 + 0.05 * fbm3(z * 3.0 + s * 9.0)); vec2 kr = abs(fract(don(0.02) * z * 21.0) - 0.5); c = mix(c, mix(c3.rgb, c4.rgb, 0.45), 0.30 * yu(0.475, 0.49, max(kr.x, kr.y)));
    c = mix(c, c * mix(c0.rgb, vec3(1.0), 0.45), 0.55 * yu(0.52, 0.78, fbm3(z * 2.1 + s * 30.0)));                                                  // solgun leke
    float s1 = mix(-1.0, 1.0, step(0.5, s)); vec2 zt = don(0.6) * p * 62.0; float tr = length(fract(zt) - 0.5); vec2 tm = vec2(-0.52 * s1, 0.30); float ty = 0.52 * yu(0.42, 0.05, length(p - tm)); c = mix(c, c2.rgb, 0.8 * (1.0 - yu(ty - 0.05, ty + 0.05, tr)) * step(0.02, ty));
    vec2 m, b; float a; vec4 q;
    #define PARCA(M, Bo, A, R, K) m = M; b = Bo; a = A + (h1(k8 * 0.5 + K) - 0.5) * 0.006; c = mix(c, vec3(0.0), golgesi(p, m, b, a)); q = yirtik(p, m, b, a, R, K); c = mix(c, q.rgb, q.a);
    PARCA(vec2(0.70 * s1, -0.42), vec2(0.42, 0.20), 0.16 * s1, c2.rgb, 1.0 + s * 9.0)
    vec2 y = don(0.16 * s1) * (p - vec2(0.70 * s1, -0.42)); if (kutu(y, vec2(0.41, 0.19)) < 0.0) c = mix(c, vec3(1.0), 0.55 * yu(0.055, 0.045, length(fract(y * 17.0) - 0.5) - 0.12));
    PARCA(vec2(0.86 * s1, -0.20), vec2(0.20, 0.17), -0.22 * s1, mix(c4.rgb, c0.rgb, 0.55), 7.0 + s * 5.0)
    PARCA(vec2(-0.78 * s1, 0.47), vec2(0.46, 0.13), 0.08 * s1, c3.rgb, 3.0 + s * 7.0)
    y = don(0.08 * s1) * (p - vec2(-0.78 * s1, 0.47)); if (kutu(y, vec2(0.45, 0.12)) < 0.0) c = mix(c, vec3(1.0), 0.32 * step(0.5, fract((y.x + y.y) * 16.0)));
    PARCA(vec2(-0.90 * s1, 0.20), vec2(0.12, 0.24), -0.12 * s1, mix(c0.rgb, c1.rgb, 0.5), 5.0 + s * 3.0)
    for (int i = 0; i < 2; i++) { float f = float(i); vec2 bm = i == 0 ? vec2(0.36 * s1, -0.37) : vec2(-0.40 * s1, 0.44); vec2 bz = don(i == 0 ? -0.5 * s1 : 0.7 * s1) * (p - bm); float dis = 0.006 * abs(fract(bz.y * 70.0) - 0.5), bd = kutu(bz, vec2(0.075 - dis, 0.021)); vec3 br = i == 0 ? c3.rgb : c2.rgb; br = mix(br, vec3(1.0), 0.35 + 0.35 * step(0.5, fract((bz.x - bz.y) * 32.0))); c = mix(c, vec3(0.0), 0.16 * (1.0 - yu(-0.005, 0.012, kutu(bz - vec2(0.002, 0.004), vec2(0.075, 0.021))))); c = mix(c, br, 0.86 * (1.0 - yu(0.0, 0.002, bd))); }
    c *= 1.0 - 0.32 * dot(p * vec2(0.55, 0.95), p * vec2(0.55, 0.95)); SON(c);
}
