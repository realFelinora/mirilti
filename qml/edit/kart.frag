#version 440
// Kapak kartı: dünyaya göre çerçeve (çıkartma, polaroid, ay, piksel pencere, manga paneli, ekran, tabela, film, baloncuk, fotokopi, madalyon, plak)
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix; float qt_Opacity;
    float t, v, e, s;     // saat, vuruş, enerji, tohum
    float tur;            // 0-11
    float iler;           // şarkının neresinde (0-1)
    float px;             // kenarın piksel boyu
    vec4 c0, c1, c2, c3, c4;
};
layout(binding = 1) uniform sampler2D kapak;
float h1(float x) { return fract(sin(x * 127.1 + 3.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float gr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
mat2 don(float a) { float c = cos(a), q = sin(a); return mat2(c, -q, q, c); }
float kutu(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
float kalp(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
vec3 kap(vec2 q) { return texture(kapak, clamp(q + 0.5, 0.0, 1.0)).rgb; }
float gri(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
vec4 us(vec4 a, vec4 b) { return a + b * (1.0 - a.a); }          // ön çarpımlı
float AA;
float ic(float d) { return 1.0 - smoothstep(-AA, AA, d); }
vec4 R(vec3 c, float a) { return vec4(c, 1.0) * a; }
void main() {
    vec2 p = (qt_TexCoord0 - 0.5) * 1.6; AA = 1.1 * 1.6 / px * 0.7; int k = int(tur + 0.5); vec4 o = vec4(0.0);      // fotoğraf ±0.5
    if (k == 0) {                                                // çıkartma: kurabiye kenarlı ya da kalp
        float a = atan(p.y, p.x), d = s < 0.6 ? length(p) - 0.50 - 0.022 * cos(a * 14.0) : kalp(vec2(p.x, -p.y) / 1.05 + vec2(0.0, 0.56)) * 1.05 - 0.02; vec2 g = p - vec2(0.012, 0.035); float a2 = atan(g.y, g.x), gd = s < 0.6 ? length(g) - 0.55 : kalp(vec2(g.x, -g.y) / 1.05 + vec2(0.0, 0.56)) * 1.05 - 0.07;
        vec3 f = kap(s < 0.6 ? p * 0.94 : (p + vec2(0.0, 0.02)) * 0.78); f = mix(f, vec3(1.0), 0.28 * smoothstep(0.10, 0.0, abs(p.x + p.y * 0.6 + 0.30)) ); o = R(f, ic(d)); o = us(o, R(mix(c2.rgb, vec3(1.0), 0.15), ic(d - 0.012))); o = us(o, R(vec3(1.0), ic(d - 0.055))); o = us(o, vec4(c2.rgb * 0.55, 1.0) * 0.40 * (1.0 - smoothstep(-0.03, 0.06, gd)));
    } else if (k == 1) {                                         // polaroid ve bant
        float foto = kutu(p - vec2(0.0, -0.045), vec2(0.40), 0.004), cer = kutu(p, vec2(0.455, 0.535), 0.012); vec3 f = kap((p - vec2(0.0, -0.045)) / 0.80); f = mix(f, f * vec3(1.05, 1.0, 0.93) + 0.025, 0.7); f *= 1.0 - 0.25 * smoothstep(0.25, 0.60, length(p + vec2(0.0, 0.045)));
        vec3 kg = vec3(0.985, 0.975, 0.955) * (0.965 + 0.05 * gr(p * 160.0)); o = R(f, ic(foto)); o = us(o, R(kg * (1.0 - 0.18 * (1.0 - smoothstep(0.0, 0.014, foto))), ic(cer))); o = us(o, vec4(0, 0, 0, 1) * 0.42 * (1.0 - smoothstep(-0.02, 0.085, kutu(p - vec2(0.02, 0.045), vec2(0.45, 0.53), 0.02))));
        vec2 b = don(-0.10 + 0.2 * s) * (p - vec2(0.0, -0.545)); float bd = kutu(b, vec2(0.150 - 0.010 * abs(fract(b.y * 34.0) - 0.5), 0.042), 0.0); vec3 br = mix(mix(c3.rgb, vec3(1.0), 0.35), vec3(1.0), 0.45 * step(0.5, fract((b.x - b.y) * 13.0))); o = us(R(br, 0.88 * ic(bd)), o);
    } else if (k == 2) {                                         // ay: yuvarlak, hale, yörünge
        float r = length(p), d = r - 0.44; vec3 n = vec3(p / 0.44, sqrt(max(0.0, 1.0 - r * r / 0.1936))); vec3 f = kap(p * 1.08); f *= 0.55 + 0.6 * clamp(dot(n, normalize(vec3(-0.45, -0.5, 0.75))), 0.0, 1.0); f += c4.rgb * 0.35 * pow(1.0 - n.z, 3.0); o = R(f, ic(d)); o = us(o, R(mix(c4.rgb, vec3(1.0), 0.4), ic(abs(d - 0.004) - 0.005)));
        float yr = abs(length(don(0.42) * p * vec2(1.0, 3.1)) - 0.70) / 2.0 - 0.0016; vec2 z = don(0.42) * p; float on = step(0.0, z.y); vec4 yo = R(c4.rgb, 0.85 * ic(yr)); float a = t * 0.8; vec2 u = transpose(don(0.42)) * vec2(0.70 * cos(a), 0.70 / 3.1 * sin(a)); float ud = length(p - u); vec4 yl = R(vec3(1.0), clamp(exp(-ud * 60.0) * 1.8, 0.0, 1.0)); o = on > 0.5 ? us(yo, o) : us(o, yo); o = sin(a) > 0.0 ? us(yl, o) : us(o, yl);
        o = us(o, vec4(c4.rgb, 0.0) * 0.36 * exp(-max(d, 0.0) * 9.0) * (0.8 + 0.6 * v) * smoothstep(0.79, 0.55, r));
    } else if (k == 3) {                                         // piksel pencere
        float q = 1.6 / 96.0; vec2 z = (floor(p / q) + 0.5) * q, m = vec2(0.505, 0.535); float d = max(abs(z.x) - m.x, abs(z.y) - m.y); vec2 gz = z - vec2(0.05, 0.055); float gd = max(abs(gz.x) - m.x, abs(gz.y) - m.y); vec3 kn = c0.rgb * 0.45; AA = 0.0001;
        if (d < 0.0) { o = vec4(mix(c4.rgb, vec3(1.0), 0.4), 1.0); if (d > -q) o.rgb = kn; float bas = -m.y + q * 7.0; if (z.y < bas && d < -q) { o.rgb = mix(c2.rgb, c1.rgb, clamp(floor((z.x + 0.5) * 8.0) / 8.0, 0.0, 1.0)); for (int i = 0; i < 3; i++) { vec2 b = z - vec2(m.x - q * (4.0 + 6.0 * float(i)), -m.y + q * 4.0); float bd = max(abs(b.x), abs(b.y)); if (bd < q * 2.4) o.rgb = i == 0 ? c2.rgb * 0.85 : i == 1 ? c3.rgb : c4.rgb; if (bd < q * 2.4 && bd > q * 1.4) o.rgb = kn; } } if (abs(z.y - bas) < q * 0.6) o.rgb = kn;
            vec2 f = z - vec2(0.0, 0.028); if (max(abs(f.x), abs(f.y)) < 0.395) { vec2 w = floor(f / 0.79 * 64.0 + 0.5) / 64.0; vec3 r = kap(w); float dt = (mod(floor(p.x / q) + floor(p.y / q) * 2.0, 4.0) - 1.5) / 4.0; o.rgb = floor(r * 7.0 + 0.5 + dt * 0.7) / 7.0; } else if (max(abs(f.x), abs(f.y)) < 0.395 + q) o.rgb = kn;
            vec2 b = z - vec2(0.0, m.y - q * 4.0); if (abs(b.x) < 0.42 && abs(b.y) < q * 1.6) { o.rgb = kn; if (abs(b.y) < q * 0.9 && abs(b.x) < 0.42 - q) o.rgb = (b.x + 0.42) / 0.84 < iler ? c2.rgb : c4.rgb; } }
        else if (gd < 0.0) o = vec4(kn, 1.0) * 0.45;
    } else if (k == 4) {                                         // manga paneli
        vec2 z = p; z.x += z.y * 0.13; float d = kutu(z, vec2(0.50, 0.50), 0.0); vec3 f = kap(p * 0.90); float l = smoothstep(0.08, 0.92, gri(f)), n = length(fract(don(0.785) * p * 46.0) - 0.5), ton = smoothstep(0.62, 0.30, l) * 0.70; vec3 m = mix(vec3(1.0), c2.rgb, 1.0 - smoothstep(ton - 0.07, ton + 0.07, n)); m = mix(m, vec3(0.05), smoothstep(0.32, 0.22, l)); m = mix(m, f * 1.05, 0.34);
        o = R(m, ic(d)); o = us(o, R(vec3(0.04), ic(d - 0.030))); o = us(o, R(vec3(1.0), ic(d - 0.052))); vec2 g = p - vec2(0.055, 0.06); g.x += g.y * 0.13; o = us(o, R(c2.rgb, ic(kutu(g, vec2(0.535), 0.0))));
    } else if (k == 5) {                                         // tüplü ekran
        vec2 z = p * (1.0 + 0.10 * dot(p, p)); float d = kutu(z, vec2(0.505, 0.505), 0.075); float ky = 0.006 + 0.012 * v; vec2 q = z * 0.98; q.x += (h1(floor(q.y * 40.0) + floor(t * 20.0)) - 0.5) * 0.010 * (0.3 + v); vec3 f = vec3(kap(q + vec2(ky, 0)).r, kap(q).g, kap(q - vec2(ky, 0)).b); f = mix(f, mix(c1.rgb, c4.rgb, gri(f)), 0.28) * (0.84 + 0.16 * sin(p.y * 330.0)) * 1.12; f += 0.10 * smoothstep(0.08, 0.0, abs(fract(q.y * 0.5 - t * 0.17) - 0.5)); f *= 1.0 - 0.9 * dot(z * 0.75, z * 0.75); f += 0.16 * smoothstep(0.02, 0.0, abs(z.x + z.y * 0.4 + 0.25) - 0.05) * smoothstep(0.3, -0.5, z.y);
        o = R(f, ic(d)); vec3 cr = mix(c2.rgb, c4.rgb, 0.5 + 0.5 * sin(atan(p.y, p.x) + t)); o = us(o, R(mix(cr, vec3(1.0), 0.35), ic(abs(d - 0.014) - 0.007))); o = us(o, vec4(cr, 0.12) * 0.62 * exp(-max(d, 0.0) * 14.0) * (0.75 + 0.6 * v) * smoothstep(0.80, 0.64, max(abs(p.x), abs(p.y))));
    } else if (k == 6) {                                         // neon çerçeveli tablo
        float d = kutu(p, vec2(0.44), 0.02), tp = abs(d - 0.062); float ti = 0.9 + 0.1 * sin(t * 50.0) * step(0.88, h1(floor(t * 11.0))); vec3 f = kap(p / 0.88); f = f * 0.78 + c2.rgb * 0.16 * exp(-abs(d) * 9.0); o = R(f, ic(d)); o = us(o, R(vec3(0.05, 0.045, 0.055), ic(d - 0.014)));
        vec4 bo = R(mix(c2.rgb, vec3(1.0), 0.82 * smoothstep(0.010, 0.0, tp)), ic(tp - 0.011)); o = us(bo * ti, o); o += vec4(c2.rgb, 0.10) * 0.62 * exp(-tp * 17.0) * ti * (0.85 + 0.5 * v) * smoothstep(0.80, 0.62, max(abs(p.x), abs(p.y)));
        o = us(o, vec4(0, 0, 0, 1) * 0.35 * (1.0 - smoothstep(-0.02, 0.10, kutu(p - vec2(0.03, 0.04), vec2(0.45), 0.02))));
    } else if (k == 7) {                                         // film karesi
        float d = kutu(p, vec2(0.62, 0.50), 0.012); vec3 f = kap(p * vec2(0.92, 0.92) / vec2(0.98, 0.98)); f = mix(f, mix(c0.rgb, c4.rgb, gri(f)), 0.30) * 0.95; float fo = kutu(p, vec2(0.50, 0.44), 0.02); vec2 dl = vec2(abs(p.x) - 0.565, mod(p.y + t * 0.03, 0.125) - 0.0625); float de = kutu(dl, vec2(0.022, 0.032), 0.008); float g = ic(d) * (1.0 - ic(de));
        o = R(f, ic(fo)); o = us(o, R(vec3(0.045, 0.040, 0.038), g)); o = us(o, vec4(0, 0, 0, 1) * 0.5 * (1.0 - smoothstep(-0.02, 0.12, kutu(p - vec2(0.015, 0.03), vec2(0.62, 0.50), 0.02))) * (1.0 - ic(de) * ic(d)));
    } else if (k == 8) {                                         // baloncuk
        float a = atan(p.y, p.x), r = length(p) - 0.010 * sin(a * 3.0 + t * 2.0) - 0.008 * sin(a * 5.0 - t * 2.6) * (1.0 + v), d = r - 0.50, q = clamp(r / 0.50, 0.0, 1.0); vec2 z = p * (1.0 - 0.32 * pow(q, 5.0)); vec3 f = kap(z * 1.02); float kn = pow(q, 5.0); vec3 gk = 0.5 + 0.5 * cos(6.28 * (a / 6.28 * 2.0 + t * 0.10 + vec3(0.0, 0.33, 0.67))); f = mix(f, mix(c2.rgb, gk, 0.45), 0.55 * kn); f += 0.65 * smoothstep(0.055, 0.0, length((p - vec2(-0.21, -0.25)) * don(0.6) * vec2(0.55, 1.5)) - 0.05); f += 0.5 * smoothstep(0.03, 0.0, length(p - vec2(0.24, 0.27)) - 0.02); o = R(f, ic(d) * mix(1.0, 0.86, kn)); o = us(o, R(vec3(1.0), 0.9 * ic(abs(d) - 0.004))); o = us(o, vec4(c4.rgb, 0.0) * 0.28 * exp(-max(d, 0.0) * 12.0) * smoothstep(0.79, 0.6, r));
    } else if (k == 9) {                                         // fotokopi: yırtık, bantlı, siyah beyaz
        float n = (gr(p * 34.0 + s * 9.0) - 0.5) * 0.022 + (gr(p * 9.0 + s * 5.0) - 0.5) * 0.035, d = kutu(p, vec2(0.485), 0.0) + n; float l = gri(kap(p)), ku = gr(p * 190.0 + floor(t * 8.0) * 3.7) - 0.5; l = smoothstep(0.34, 0.60, l + ku * 0.34 + (gr(p * 60.0) - 0.5) * 0.12); vec3 f = mix(vec3(0.045), vec3(0.90, 0.89, 0.87), l); f = mix(f, f * mix(c2.rgb, vec3(1.0), l), 0.75 * smoothstep(-0.1, 0.4, p.y + 0.3 * sin(p.x * 4.0))); f -= 0.10 * step(0.93, gr(vec2(p.x * 170.0, p.y * 2.0)));
        o = R(f, ic(d + 0.012)); o = us(o, R(vec3(0.93, 0.92, 0.90), ic(d))); o = us(o, vec4(0, 0, 0, 1) * 0.55 * (1.0 - smoothstep(-0.02, 0.08, kutu(p - vec2(0.02, 0.035), vec2(0.48), 0.02)))); for (int i = 0; i < 2; i++) { float y = i == 0 ? -1.0 : 1.0; vec2 b = don(0.78 * -1.0) * (p - vec2(0.44, 0.44) * y); float bd = kutu(b, vec2(0.13, 0.035) + 0.004 * gr(vec2(b.y * 90.0, 1.0)), 0.0); o = us(R(vec3(0.075) + 0.05 * gr(b * vec2(20.0, 160.0)), 0.95 * ic(bd)), o); }
    } else if (k == 10) {                                        // madalyon: inci dizili oval ya da kalp
        bool kl = s > 0.5; vec2 q = p / vec2(0.90, 1.0); float d = kl ? kalp(vec2(p.x, -p.y) / 0.98 + vec2(0.0, 0.57)) * 0.98 + 0.015 : length(q) - 0.46; vec3 f = kap(kl ? (p + vec2(0.0, 0.02)) * 0.80 : p * 1.0); f = mix(f, mix(c2.rgb * 0.5, vec3(1.0, 0.97, 0.94), gri(f)), 0.28); f *= 1.0 - 0.35 * smoothstep(-0.12, 0.0, d); o = R(f, ic(d)); float ci = d - 0.030, me = 0.5 + 0.5 * sin(atan(p.y, p.x) * 2.0 + 0.8 + ci * 60.0); vec3 al = mix(vec3(0.72, 0.50, 0.28), vec3(1.0, 0.93, 0.76), me); o = us(o, R(al, ic(ci)));
        float a = atan(q.y, q.x); if (!kl) { float N = 30.0, b = (fract(a / 6.2832 * N) - 0.5) * 6.2832 / N; float r = length(q); vec2 z = vec2(r * cos(b) - 0.530, r * sin(b)); float id = length(z) - 0.043; vec3 nr = vec3(z / 0.043, sqrt(max(0.0, 1.0 - dot(z, z) / 0.00185))); float a0 = (floor(a / 6.2832 * N) + 0.5) * 6.2832 / N; nr.xy = transpose(don(-a0)) * nr.xy; float is = clamp(dot(nr, normalize(vec3(-0.5, -0.65, 0.6))), 0.0, 1.0); vec3 in2 = mix(mix(c0.rgb, vec3(0.80, 0.76, 0.78), 0.6), vec3(1.0, 0.99, 0.97), is) + pow(is, 22.0); o = us(R(in2, ic(id)), o); }
        else { o = us(o, R(vec3(1.0, 0.985, 0.97) * (0.93 + 0.07 * sin(a * 60.0)), ic(d - 0.055 - 0.010 * cos(a * 34.0)))); }
        o = us(o, vec4(c2.rgb * 0.4, 1.0) * 0.38 * (1.0 - smoothstep(-0.02, 0.075, d - 0.055 - (kl ? 0.0 : 0.02) + 0.0 * p.x)) * smoothstep(-0.8, 0.1, p.y + 0.5));
    } else {                                                     // plak: kapak ve arkasından çıkan plak
        vec2 m = vec2(0.20 + 0.012 * v, 0.0), q = p - m - vec2(0.02, 0.0); float r = length(q), a = atan(q.y, q.x) + t * 1.9; float pd = r - 0.47; float oy = 0.5 + 0.5 * sin(r * 420.0); float pr = pow(abs(cos(a * 1.0 - t * 1.9 - 0.7)), 26.0) * 0.55; vec3 pc = vec3(0.045, 0.040, 0.045) + 0.035 * oy + pr * smoothstep(0.17, 0.25, r) * 0.8; vec2 et = don(t * 1.9) * q; if (r < 0.165) { pc = mix(c2.rgb, c1.rgb, step(0.11, r)); pc = mix(pc, c4.rgb, step(abs(r - 0.11), 0.004)); pc *= 0.92 + 0.10 * step(0.0, et.x * et.y); } if (r < 0.018) pc = vec3(0.95); vec4 pl = R(pc, ic(pd)); vec2 kp = p + vec2(0.18, 0.0); float d = kutu(kp, vec2(0.45), 0.008); vec3 f = kap(kp / 0.90); f = mix(f, f * vec3(1.06, 1.0, 0.88) + 0.02, 0.75); f *= 0.97 + 0.06 * gr(p * 150.0); f = mix(f, vec3(1.0), 0.10 * smoothstep(0.012, 0.0, abs(length(kp) - 0.36)));
        o = R(f, ic(d)); vec4 gl = vec4(0, 0, 0, 1) * 0.40 * (1.0 - smoothstep(-0.02, 0.07, kutu(kp - vec2(0.025, 0.02), vec2(0.45), 0.02))); o = us(o, us(gl * ic(pd), pl)); o = us(o, vec4(0, 0, 0, 1) * 0.34 * (1.0 - smoothstep(-0.02, 0.09, min(kutu(kp - vec2(0.02, 0.045), vec2(0.45), 0.02), length(q - vec2(0.02, 0.045)) - 0.47))));
    }
    fragColor = o * qt_Opacity;
}
