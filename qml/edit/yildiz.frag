#version 440
#extension GL_GOOGLE_include_directive : enable
#include "ortak.glsl"
// Yildiz: samanyolu, hilal, kayan yildiz, tepeler ve camlar
float tepe(float x, float k) { return 0.055 * sin(x * 1.7 + k * 5.0) + 0.03 * sin(x * 3.9 + k * 2.0) + 0.012 * gr(vec2(x * 9.0, k)); }
float cam(vec2 q, float ol, float k) { q.x /= ol; float i = floor(q.x), f = fract(q.x) - 0.5, r = h1(i + k * 17.0); if (r < 0.35) return 1.0; float h = (1.2 + 1.5 * r) * ol, yy = (q.y - tepe((i + 0.5) * ol, k)) / h; if (yy < -0.35 || yy > 1.0) return 1.0; return abs(f) - (yy < 0.08 ? 0.05 : 0.34 * (1.0 - yy) * (0.55 + 0.45 * (1.0 - fract(yy * 4.0)))); }
void main() {
    BAS; float y = uv.y; vec3 c = mix(c0.rgb, c1.rgb, pow(y, 1.5)); vec2 z = don(0.55) * p;
    float bant = exp(-z.y * z.y * 9.0), n = fbm(z * vec2(2.2, 3.4) + s * 30.0 + vec2(t * 0.006, 0.0)), n2 = fbm3(z * 5.0 + 11.0 + s * 9.0); c += mix(c2.rgb, c3.rgb, n2) * bant * pow(n, 2.0) * 1.15; c += c4.rgb * bant * pow(n * n2, 2.0) * 1.3; c *= 1.0 - 0.45 * bant * yu(0.45, 0.75, fbm3(z * vec2(3.0, 7.0) + 5.0)) * 0.8;
    for (int k = 0; k < 3; k++) {                                                                               // yildizlar
        float ol = 16.0 + 15.0 * float(k); vec2 g = p * ol + s * 50.0, i = floor(g), f = fract(g) - 0.5; vec2 r = h22(i + float(k) * 7.0); if (r.x < 0.5 + 0.12 * float(k)) continue; vec2 m = f - (r.yx - 0.5) * 0.7; float d = length(m), par = 0.55 + 0.45 * sin(t * (1.0 + 3.0 * r.y) + r.x * 40.0), b = 0.05 + 0.06 * r.y;
        float l = exp(-d * d / (b * b * 0.35)) + 0.35 * exp(-d * 9.0) * step(0.86, r.x); if (r.x > 0.93) l += (0.7 + 1.3 * v) * exp(-abs(m.x) * 42.0) * exp(-abs(m.y) * 6.5) + (0.7 + 1.3 * v) * exp(-abs(m.y) * 42.0) * exp(-abs(m.x) * 6.5); c += mix(vec3(1.0), mix(c4.rgb, c3.rgb, r.y), 0.45) * l * par * yu(1.0, 0.72, y);
    }
    vec2 ay = vec2((en * 0.5 - 0.115) * mix(-1.0, 1.0, step(0.5, h1(s * 5.0))), -0.395); float ad = length(p - ay), ic = length(p - ay - vec2(0.034, -0.016)); float hl = (1.0 - yu(0.071, 0.0735, ad)) * yu(0.062, 0.066, ic); vec3 ayc = mix(vec3(1.0, 0.98, 0.93), c4.rgb, 0.35); c = mix(c, ayc, hl); c += ayc * (0.20 * exp(-ad * 9.0) + 0.10 * exp(-ad * 3.0)) * (1.0 + 0.4 * v);
    float kz = floor(n / 8.0), kt = fract(n / 8.0) * 8.0 + (1.0 - v) * 0.6; vec2 kb = vec2((h1(kz) - 0.3) * en * 0.7, -0.46 + 0.22 * h1(kz + 3.0)), ky = normalize(vec2(-1.0, 0.42 + 0.3 * h1(kz + 7.0))); float ki = clamp(kt / 1.6, 0.0, 1.0); vec2 kp = p - kb - ky * ki * 0.75; float ku = dot(kp, -ky), kd = abs(dot(kp, vec2(-ky.y, ky.x))); c += vec3(1.0) * exp(-kd * 520.0) * yu(0.0, 0.004, ku) * exp(-ku * 8.0) * (1.0 - yu(0.75, 1.0, ki)) * step(0.001, ki) * 1.2;
    vec3 sis = mix(c1.rgb, c2.rgb, 0.35); c = mix(c, sis, 0.38 * yu(0.55, 0.95, y));
    for (int k = 0; k < 3; k++) { float q = float(k), x = p.x * (1.0 + q * 0.25) + q * 3.7 + s * 9.0 + t * 0.004 * (q + 1.0), b0 = 0.28 + q * 0.085; vec2 h = vec2(x, -(p.y - b0)); float ustu = (p.y - b0) + tepe(x, q); float m = yu(-0.0015, 0.0015, ustu); m = max(m, 1.0 - yu(-0.03, 0.03, cam(vec2(x, h.y), 0.036 + 0.02 * q, q))); vec3 tc = mix(sis * 0.62, c0.rgb * 0.42, (q + 1.0) / 3.0); c = mix(c, tc, m); }
    SON(c);
}
