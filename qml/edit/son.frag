#version 440
// Son islem: vurusta yaklasma, sarsinti, renk ayrismasi, gren, kenar karartma, tarama cizgisi, sekilli gecis
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix; float qt_Opacity;
    float yakin;       // yaklasma orani
    float aci;         // egilme (radyan)
    float ayri;        // renk ayrismasi
    float gren;
    float vinyet;
    float tarama;      // VHS cizgileri
    float flas;        // beyaz parlama
    float acilma;      // 0-1: sahne sekil icinden acilir; 1 = tam
    float sekil;       // 0 kalp, 1 yildiz, 2 daire, 3 pati
    float zaman;
    vec2 kay;          // sarsinti
    vec2 boyut;
    vec4 cerceve;      // gecis cizgisinin rengi
};
layout(binding = 1) uniform sampler2D source;
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float kalp(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }
float yildiz5(vec2 p, float r, float rf) { const vec2 k1 = vec2(0.809016994, -0.587785252), k2 = vec2(-k1.x, k1.y); p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0, 1); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
void main() {
    float en = boyut.x / boyut.y; vec2 p = (qt_TexCoord0 - 0.5) * vec2(en, 1.0); float c0 = cos(aci), s0 = sin(aci); vec2 q = mat2(c0, -s0, s0, c0) * p / (1.0 + yakin) + kay;
    if (tarama > 0.0) { float st = floor(qt_TexCoord0.y * 90.0), k = floor(zaman * 24.0); q.x += (h2(vec2(st, k)) - 0.5) * 0.0022 * tarama; float bt = fract(zaman * 0.13) * 1.3 - 0.15; q.x += 0.012 * tarama * smoothstep(0.035, 0.0, abs(qt_TexCoord0.y - bt)) * sin(qt_TexCoord0.y * 300.0 + zaman * 40.0); }
    vec2 uv = q / vec2(en, 1.0) + 0.5, d = (uv - 0.5) * ayri; vec3 c = ayri > 0.0002 ? vec3(texture(source, uv + d).r, texture(source, uv).g, texture(source, uv - d).b) : texture(source, uv).rgb;
    c = mix(c, vec3(1.0), flas); if (tarama > 0.0) c *= 1.0 - tarama * (0.075 + 0.075 * sin(gl_FragCoord.y * 2.1));
    float g = h2(floor(gl_FragCoord.xy / 1.5) + fract(floor(zaman * 24.0) * 0.317) * 91.0) - 0.5; c += g * gren * (0.35 + 0.65 * (1.0 - dot(c, vec3(0.33)))); c *= 1.0 - vinyet * dot(p * vec2(0.6, 1.0), p * vec2(0.6, 1.0)) * 1.6;
    float a = 1.0;
    if (acilma < 1.0) {                                                                                          // kalbin icinden yeni sahne
        float b = acilma * acilma * (3.2 + en * 0.6) + 0.0001, m; vec2 z = p / b; if (sekil < 0.5) m = kalp(vec2(z.x, -z.y) + vec2(0.0, 0.55)); else if (sekil < 1.5) m = yildiz5(vec2(z.x, -z.y), 0.75, 0.48) - 0.04; else if (sekil < 2.5) m = length(z) - 0.62; else { m = length((z - vec2(0.0, 0.18)) * vec2(0.9, 1.1)) - 0.34; m = min(m, length(vec2(abs(z.x) - 0.17, z.y + 0.36)) - 0.15); m = min(m, length(vec2(abs(z.x) - 0.45, z.y + 0.12)) - 0.135); }
        m *= b; float w = fwidth(m); a = 1.0 - smoothstep(-w, w, m - 0.030); c = mix(c, cerceve.rgb, smoothstep(-w, w, m)); if (acilma <= 0.0) a = 0.0;
    }
    fragColor = vec4(clamp(c, 0.0, 1.0), 1.0) * a * qt_Opacity;
}
