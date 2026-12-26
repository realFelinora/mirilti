#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Gokyuzu: anime gogu, kabarik bulutlar, isiltili deniz
float birles(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25; }
void main() {
    BAS; float y = uv.y; float ufuk = 0.82;
    vec3 c = mix(c0.rgb, c1.rgb, yu(0.0, 0.55, y)); c = mix(c, c4.rgb, yu(0.35, ufuk, y) * 0.9);
    vec2 g = vec2(mix(-0.55, 0.55, step(0.5, s)), -0.27 + 0.10 * h1(s * 9.0)); float gd = length(p - g); vec3 gc = mix(c4.rgb, vec3(1.0), 0.6);
    c = ekran(c, gc * (0.75 * exp(-7.0 * gd) + 0.28 * exp(-2.0 * gd) * (1.0 + 0.5 * v))); c = mix(c, vec3(1.0), 1.0 - yu(0.052, 0.058, gd));
    float dg = fbm(p * 7.0 + s * 9.0 + vec2(t * 0.02, 0.0)), dg2 = fbm3(p * 19.0 + 4.0 + vec2(t * 0.03, 0.0));
    float ince = yu(0.52, 0.78, fbm3(vec2(p.x * 1.3 + t * 0.012 + s * 7.0, p.y * 6.5 + p.x * 0.8))); c = mix(c, vec3(1.0), ince * 0.30 * yu(0.75, 0.1, y));
    for (int k = 0; k < 7; k++) {                                                                               // arkadan one bulutlar
        float q = float(k), r = h1(q * 3.1 + s * 40.0), yk = q / 6.0, sc = mix(0.13, 0.36, yk) * (0.8 + 0.5 * r); float gen = en + sc * 3.4; vec2 m = vec2(mod(r * 7.0 + q * 0.83 + t * mix(0.004, 0.016, yk), gen) - gen * 0.5, mix(0.24, -0.02, yk) + 0.20 * (h1(q * 5.7 + s * 11.0) - 0.35) * (1.0 + yk)); vec2 z = (p - m) / sc; if (abs(z.x) > 1.9 || z.y > 0.55 || z.y < -1.35) continue;
        float d = 1e3; for (int j = 0; j < 7; j++) { float a = (float(j) - 3.0) / 3.0, rj = h1(q * 9.0 + float(j) * 2.3 + s * 5.0); d = birles(d, length(z - vec2(a * 1.05, -0.12 - 0.42 * (1.0 - a * a) * (0.55 + 0.9 * rj))) - 0.40 * (1.0 - 0.45 * a * a) * (0.75 + 0.5 * rj), 0.12); }
        d -= (dg - 0.48) * 0.26 + (dg2 - 0.5) * 0.15; d = birles(-d, -(z.y - 0.06 + (dg2 - 0.5) * 0.16 + 0.03 * sin(z.x * 4.0 + q)), 0.10) * -1.0; float al = yu(0.02, -0.05, d);
        float isik = clamp(0.36 - z.y * 0.95 + (dg - 0.5) * 1.7 + (dg2 - 0.5) * 0.5 + dot(normalize(g - p), vec2(0.0, -1.0)) * 0.05, 0.0, 1.0); vec3 bc = mix(mix(mix(c1.rgb, c2.rgb, 0.55), c4.rgb, 0.28), vec3(1.0), yu(0.12, 0.72, isik)); bc = mix(bc, gc, 0.25 * exp(-3.0 * gd)); bc += gc * 0.35 * exp(-4.0 * gd) * yu(-0.14, 0.0, d); c = mix(c, mix(bc, c, 0.35 * (1.0 - yk)), al);
    }
    if (y > ufuk) {                                                                                             // deniz
        float d = (y - ufuk) / (1.0 - ufuk); vec2 z = vec2(p.x / (0.10 + d * 0.9), 1.0 / (0.06 + d * 0.8)); float w = gr(z * vec2(5.0, 9.0) + vec2(t * 0.5, t * 1.1)); vec3 su = mix(mix(c1.rgb, c4.rgb, 0.45), c0.rgb * 0.85, pow(d, 0.7)); su = mix(su, c2.rgb, 0.18 * w);
        float yan = exp(-abs(p.x - g.x) * (3.2 - 1.6 * d)); float pr = yu(0.76 - 0.14 * yan - 0.05 * v, 0.92, gr(z * vec2(20.0, 30.0) + vec2(-t * 0.8, t * 2.2))); c = su + gc * pr * (0.2 + 0.95 * yan); c = mix(c, c4.rgb, 0.7 * exp(-d * 26.0));
    }
    float hale = exp(-abs(gd - 0.34) * 30.0) * 0.05 + exp(-abs(length(p + g * 0.7) - 0.07) * 60.0) * 0.10 + (1.0 - yu(0.03, 0.045, length(p + g * 0.35))) * 0.07; c += c4.rgb * hale; SON(c);
}
