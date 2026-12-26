#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Sinema: agir agir yaklasan fotograf, renk duzeltme, isik sizmasi, toz
void main() {
    BAS; float kes = mod(floor(n / 8.0), 4.0), ic = fract(n / 8.0) + (1.0 - v) * 0.125; vec2 mk = kes < 1.0 ? vec2(0.0, -0.03) : kes < 2.0 ? vec2(0.10, 0.04) : kes < 3.0 ? vec2(-0.09, 0.02) : vec2(0.02, -0.08); float zm = (kes < 1.0 ? 0.98 : kes < 2.0 ? 0.74 : kes < 3.0 ? 0.82 : 0.66) - 0.05 * ic;
    vec2 ks = kb; float ko = ks.x / max(ks.y, 1.0); vec2 q = ko > en ? vec2(p.x / ko, p.y) : vec2(p.x / en, p.y * ko / en); q = (q + (mk + vec2(sin(t * 0.11), cos(t * 0.13)) * 0.012) * 0.6) * zm + 0.5;
    const float ke = 0.0080, bi = 3.1; vec3 f = texture(kapak, q, bi).rgb * 0.24; f += (texture(kapak, q + vec2(ke, 0.0), bi).rgb + texture(kapak, q - vec2(ke, 0.0), bi).rgb + texture(kapak, q + vec2(0.0, ke), bi).rgb + texture(kapak, q - vec2(0.0, ke), bi).rgb) * 0.12 + (texture(kapak, q + ke * 1.2, bi).rgb + texture(kapak, q - ke * 1.2, bi).rgb + texture(kapak, q + vec2(ke, -ke) * 1.2, bi).rgb + texture(kapak, q + vec2(-ke, ke) * 1.2, bi).rgb) * 0.07;
    float l = dot(f, vec3(0.3, 0.59, 0.11)); vec3 iki = mix(mix(c0.rgb, c3.rgb * 0.62, yu(0.0, 0.5, l)), mix(c2.rgb, c4.rgb, 0.55), yu(0.38, 1.0, l)); vec3 c = mix(f * 0.86, iki, 0.42); c = mix(c, c * c * 1.5, 0.45); c *= 0.66 + 0.10 * v * e;
    float sz = fbm3(vec2(p.x * 0.8 + t * 0.07, p.y * 0.7 - t * 0.04) + s * 20.0); c = ekran(c, mix(c2.rgb, vec3(1.0, 0.45, 0.18), 0.45) * 0.55 * yu(0.52, 0.86, sz) * yu(0.10, 0.95, abs(p.x)) * (0.8 + 0.5 * v)); c = ekran(c, c4.rgb * 0.16 * yu(0.55, 0.9, fbm3(vec2(p.x * 0.6 - t * 0.05, p.y + 9.0) + s * 9.0)));
    float k = floor(t * 14.0); vec2 tz = p * vec2(9.0, 7.0) + vec2(h1(k) * 40.0, h1(k + 3.0) * 40.0); vec2 r = h22(floor(tz)); float td = length((fract(tz) - 0.5 - (r - 0.5) * 0.8) * vec2(1.0, 0.7 + r.y)); c += vec3(0.75) * step(0.965, r.x) * yu(0.028, 0.012, td); float cx = (h1(floor(t * 5.0)) - 0.5) * en; c += 0.07 * step(0.62, h1(floor(t * 5.0) + 9.0)) * yu(0.0016, 0.0, abs(p.x - cx + 0.002 * sin(p.y * 9.0)));
    c *= 1.0 - 0.72 * dot(p * vec2(0.58, 0.86), p * vec2(0.58, 0.86)); SON(c);
}
