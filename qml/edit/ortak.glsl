layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix; float qt_Opacity;
    float t;      // akan saat (sn), vuruslarda hizlanir
    float v;      // vurus 1 -> 0
    float o;      // olcu basi 1 -> 0
    float e;      // enerji 0-1
    float s;      // sarkinin tohumu 0-1
    float n;      // vurus sayaci
    float tur;    // dunyanin alt cesidi
    vec2 boyut;
    vec2 kb;      // kapagin boyutu (px)
    vec4 c0, c1, c2, c3, c4;      // koyu zemin, ikinci zemin, vurgu, vurgu 2, isik
};
layout(binding = 1) uniform sampler2D kapak;
float h1(float x) { return fract(sin(x * 127.1 + 3.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p) { float q = h2(p); return vec2(q, h2(p + q * 17.0 + 3.7)); }
float gr(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = 0.5, x = 0.0; for (int i = 0; i < 5; i++) { x += a * gr(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return x; }
float fbm3(vec2 p) { return 0.57 * gr(p) + 0.29 * gr(p * 2.1 + 5.3) + 0.14 * gr(p * 4.3 + 9.1); }
mat2 don(float a) { float c = cos(a), q = sin(a); return mat2(c, -q, q, c); }
float yu(float a, float b, float x) { return smoothstep(a, b, x); }
float kalp(vec2 p) { p.x = abs(p.x); if (p.y + p.x > 1.0) return length(p - vec2(0.25, 0.75)) - 0.35355; vec2 a = p - vec2(0.0, 1.0), b = p - 0.5 * max(p.x + p.y, 0.0); return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y); }   // uc (0,0), y yukari
float yildiz5(vec2 p, float r, float rf) { const vec2 k1 = vec2(0.809016994, -0.587785252), k2 = vec2(-k1.x, k1.y); p.x = abs(p.x); p -= 2.0 * max(dot(k1, p), 0.0) * k1; p -= 2.0 * max(dot(k2, p), 0.0) * k2; p.x = abs(p.x); p.y -= r; vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0, 1); float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r); return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y); }
float kutu(vec2 p, vec2 b) { vec2 q = abs(p) - b; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
vec3 ekran(vec3 a, vec3 b) { return 1.0 - (1.0 - a) * (1.0 - b); }
#define BAS vec2 uv = qt_TexCoord0; vec2 p = (uv - 0.5) * vec2(boyut.x / boyut.y, 1.0); float en = boyut.x / boyut.y
#define SON(c) fragColor = vec4(clamp(c, 0.0, 1.0), 1.0) * qt_Opacity
