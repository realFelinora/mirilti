#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Manga: hiz cizgileri, tram, murekkep; her olcude duzen degisir
void main() {
    BAS; float ol = floor(n / 8.0), dz = mod(ol + floor(s * 4.0), 4.0), k = floor(t * 12.0); vec2 m = vec2((h1(ol + s * 9.0) - 0.5) * 0.35, (h1(ol + 7.0) - 0.5) * 0.16), q = p - m; float a = atan(q.y, q.x), r = length(q * vec2(0.72, 1.0)); bool gece = dz > 2.5;
    vec3 kagit = gece ? c0.rgb : c4.rgb, murekkep = gece ? c4.rgb : c0.rgb, c = kagit; vec2 zt = don(0.785) * p * 74.0; float tn = length(fract(zt) - 0.5);
    float ya = dz < 0.5 ? yu(0.10, 0.62, uv.y) : dz < 1.5 ? yu(0.25, 0.95, uv.x * 0.6 + uv.y * 0.6) : yu(0.20, 0.75, r); float tb = 0.68 * ya; c = mix(c, c2.rgb, (1.0 - yu(tb - 0.06, tb + 0.06, tn)) * (gece ? 0.75 : 0.95));
    if (dz > 0.5 && dz < 1.5) { float e2 = dot(p - vec2(0.36, 0.0), normalize(vec2(1.0, -0.42))); c = mix(c, c2.rgb, yu(0.0, 0.002, e2)); vec2 z2 = don(0.785) * p * 52.0; c = mix(c, mix(c2.rgb, c0.rgb, 0.45), (1.0 - yu(0.20, 0.24, length(fract(z2) - 0.5))) * yu(0.0, 0.002, e2) * yu(0.0, 0.5, e2)); c = mix(c, c0.rgb, 1.0 - yu(0.007, 0.009, abs(e2))); e2 = dot(p + vec2(0.62, 0.0), normalize(vec2(-1.0, 0.42))); c = mix(c, c3.rgb, yu(0.0, 0.002, e2)); c = mix(c, c0.rgb, 1.0 - yu(0.007, 0.009, abs(e2))); }
    // hiz cizgileri: her karede yeniden cizilmis gibi
    float N = 150.0, ai = (a / 6.2832 + 0.5) * N, i = floor(ai), f = abs(fract(ai) - 0.5) * 2.0; float r1 = h1(i + k * 13.0 + s * 50.0), ic = mix(0.30, 0.62, h1(i * 1.7 + k * 7.0)) - 0.05 * v * e; float kal = 0.55 * r1 * yu(ic, ic + 0.55, r); float cz = step(0.42, r1) * (1.0 - yu(kal - 0.10, kal + 0.02, f)) * step(ic, r); c = mix(c, murekkep, cz);
    float N2 = 46.0, a2 = (a / 6.2832 + 0.5) * N2, i2 = floor(a2), f2 = abs(fract(a2) - 0.5) * 2.0, r2 = h1(i2 * 3.1 + floor(n) + s * 9.0), ic2 = 0.55 + 0.25 * r2 - 0.10 * v; c = mix(c, murekkep, step(0.55, r2) * step(ic2, r) * (1.0 - yu(-0.04, 0.02, f2 - 0.95 * yu(ic2, ic2 + 0.5, r))));
    // murekkep sicramasi
    for (int j = 0; j < 9; j++) { float fj = float(j); vec2 d = vec2((h1(fj + ol * 3.0) - 0.5) * 1.9, (h1(fj * 2.3 + ol) - 0.5) * 1.05); if (abs(d.x) < 0.5 && abs(d.y) < 0.30) continue; float b = 0.010 + 0.034 * h1(fj * 5.0 + ol); vec2 z = p - d; float ua = atan(z.y, z.x); c = mix(c, murekkep, 1.0 - yu(0.0, 0.003, min(length(z) - b * (0.8 + 0.10 * sin(ua * 3.0 + fj) + 0.07 * sin(ua * 7.0 + fj * 2.0)), length(z - b * 1.5 * vec2(cos(fj * 2.0), sin(fj * 2.0))) - b * 0.22))); }
    c = mix(c, mix(c3.rgb, vec3(1.0), 0.5), 0.40 * o * e * (gece ? 0.6 : 0.35)); float cer = kutu(p, vec2(en * 0.5 - 0.022, 0.478)); c = mix(c, vec3(1.0), yu(0.0, 0.002, cer)); c = mix(c, vec3(0.03), 1.0 - yu(0.0025, 0.0045, abs(cer))); SON(c);
}
