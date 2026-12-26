#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Retro: 70'ler dalgali seritler, donen gunes, kumlu baski
void main() {
    BAS; float yon = s < 0.5 ? 1.0 : -1.0; vec2 m = vec2(-0.98 * yon, 0.62), q = p - m; float a = atan(q.y, q.x), r = length(q) + 0.040 * sin(a * 7.0 + t * 0.55) + 0.020 * sin(a * 13.0 - t * 0.4) + 0.014 * v * e * sin(a * 21.0); float N = 11.0, x = r * N - t * 0.42, i = floor(x), f = fract(x); vec3 pl[5]; pl[0] = c0.rgb; pl[1] = c1.rgb; pl[2] = c4.rgb; pl[3] = c2.rgb; pl[4] = c3.rgb; int no = int(mod(i, 5.0)), n2 = int(mod(i + 1.0, 5.0)); float w = fwidth(x); vec3 c = mix(pl[no], pl[n2], yu(1.0 - w, 1.0, f)); c *= 0.965 + 0.05 * yu(0.0, 0.35, f) - 0.05 * yu(0.75, 1.0, f);
    // karsi kosede gunes
    vec2 g = vec2((en * 0.5 - 0.155) * yon, -0.365), z = p - g; float gr2 = length(z), ga = atan(z.y, z.x), is = 0.200 + 0.022 * v * e + 0.022 * sin(ga * 16.0 + t * 0.6); c = mix(c, c4.rgb, 1.0 - yu(is + 0.014, is + 0.0165, gr2)); c = mix(c, c0.rgb, 1.0 - yu(is, is + 0.0025, gr2)); c = mix(c, c4.rgb, 1.0 - yu(0.150, 0.1525, gr2)); c = mix(c, mix(c1.rgb, c0.rgb, yu(-0.13, 0.13, z.y)), 1.0 - yu(0.138, 0.1405, gr2));
    float yz = 0.0; vec2 y = z / 0.138; yz = max(yz, 1.0 - yu(0.095, 0.115, length((y - vec2(-0.36, -0.14)) * vec2(1.25, 0.85)))); yz = max(yz, 1.0 - yu(0.095, 0.115, length((y - vec2(0.36, -0.14)) * vec2(1.25, 0.85)))); yz = max(yz, (1.0 - yu(0.050, 0.070, abs(length(y - vec2(0.0, 0.05)) - 0.50))) * step(0.22, y.y)); c = mix(c, vec3(0.24, 0.11, 0.09), yz);
    c *= 0.95 + 0.09 * gr(p * 460.0) - 0.05 * yu(0.62, 0.85, gr(p * 120.0 + s * 9.0)); c = mix(c, c4.rgb, 0.07); c *= 1.0 - 0.30 * dot(p * vec2(0.55, 0.9), p * vec2(0.55, 0.9)); SON(c);
}
