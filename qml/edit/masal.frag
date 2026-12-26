#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Masal: saten kumas, dantel kenar, inciler, puslu kalpler
float kat(vec2 p) { float b = fbm3(p * vec2(1.1, 1.6) + s * 20.0 + vec2(t * 0.020, t * 0.012)); vec2 z = don(0.55) * p; return sin(z.x * 5.2 + b * 6.8 + t * 0.10) * 0.5 + 0.28 * sin(z.x * 11.0 - z.y * 3.0 + b * 9.0) + 0.16 * sin(z.y * 7.0 + b * 7.0 - t * 0.08); }
void main() {
    BAS; float h = 0.012, a = kat(p), ax = kat(p + vec2(h, 0.0)), ay = kat(p + vec2(0.0, h)); vec3 nn = normalize(vec3((a - ax) / h * 0.085, (a - ay) / h * 0.085, 1.0)); vec3 is = normalize(vec3(-0.45, -0.65, 0.62)); float di = clamp(dot(nn, is), 0.0, 1.0), sp = pow(clamp(dot(reflect(-is, nn), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 16.0);
    vec3 c = mix(mix(c0.rgb, c2.rgb, 0.30), c1.rgb, yu(0.18, 0.86, di)); c = mix(c, c4.rgb, sp * 0.62); c = mix(c, c0.rgb * 0.94, 0.25 * yu(0.1, -0.9, a)); c *= 0.985 + 0.02 * sin((p.x + p.y) * 1400.0 * 0.5);
    for (int k = 0; k < 9; k++) { float f = float(k), r = h1(f * 3.7 + s * 30.0), b = 0.045 + 0.075 * h1(f * 9.0); vec2 m = vec2((h1(f * 5.0 + s * 8.0) - 0.5) * en * 1.05 + 0.03 * sin(t * 0.3 + f), 0.62 - fract(r + t * (0.010 + 0.010 * r)) * 1.24); vec2 z = don(0.35 * sin(t * 0.4 + f * 2.0)) * (p - m) / b; float d = kalp(vec2(z.x, -z.y) * 0.62 + vec2(0.0, 0.52)); vec3 kc = mix(c2.rgb, mix(c3.rgb, c4.rgb, 0.3), mod(f, 2.0)); c = mix(c, mix(kc, vec3(1.0), 0.35), (0.20 + 0.16 * v * step(0.5, r)) * yu(0.16, -0.20, d)); }
    // dantel
    for (int k = 0; k < 2; k++) {
        float yon = k == 0 ? 1.0 : -1.0, y = (k == 0 ? p.y + 0.5 : 0.5 - p.y), w = 0.088, x = p.x + (k == 0 ? 0.0 : w * 0.5); float xf = fract(x / w) - 0.5, r = length(vec2(xf * w, y - 0.060)); float dis = min(r - w * 0.47, y - 0.060); float al = yu(0.0012, -0.0012, dis); c = mix(c, c * 0.72, 0.50 * yu(0.020, -0.008, dis - 0.004) * (1.0 - al));
        float dl = length(vec2(xf * w, y - 0.066)) - 0.0115; float q = 1e3; float an = atan(y - 0.066, xf * w); float cv = length(vec2(xf * w, y - 0.066)); float da = 6.2832 / 9.0; float ai = (fract(an / da) - 0.5) * da; q = length(vec2(cv * cos(ai) - 0.0265, cv * sin(ai))) - 0.0046; dl = min(dl, q); vec2 g = vec2(fract(x / w * 4.0) - 0.5, y - 0.022); dl = min(dl, length(vec2(g.x * w * 0.25, g.y)) - 0.0062); dl = min(dl, abs(y - 0.0385) - 0.0016 + 0.004 * step(0.62, fract(x / w * 8.0))); float ip = 0.965 + 0.035 * sin(x * 900.0) * sin(y * 900.0); vec3 lc = mix(vec3(1.0), c1.rgb, 0.10) * ip; c = mix(c, mix(c2.rgb, c0.rgb, 0.55), 0.55 * al); c = mix(c, lc, al * (0.10 + 0.88 * yu(-0.0008, 0.0008, dl)));
        float pf = fract(x / w * 2.0) - 0.5; vec2 pz = vec2(pf * w * 0.5, y - 0.0075); float pr = length(pz) / 0.0118; if (pr < 1.0) { vec3 pn = vec3(pz / 0.0118, sqrt(1.0 - pr * pr)); float pd = clamp(dot(pn, is), 0.0, 1.0); vec3 pc = mix(c0.rgb * 0.82, vec3(1.0, 0.985, 0.97), 0.35 + 0.65 * pd); pc += pow(clamp(dot(reflect(-is, pn), vec3(0, 0, 1)), 0.0, 1.0), 26.0); pc = mix(pc, c3.rgb, 0.16 * (1.0 - pn.z)); c = mix(c, pc, yu(1.0, 0.90, pr)); }
    }
    c = mix(c, c4.rgb, 0.20 * exp(-3.2 * length(p * vec2(0.7, 1.1)))); c *= 1.0 - 0.20 * dot(p * vec2(0.55, 0.9), p * vec2(0.55, 0.9)); SON(c);
}
