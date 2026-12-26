#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf { mat4 qt_Matrix; float qt_Opacity; float boy; float en; float kose; vec2 boyut; };  // iz boyu / yukseklik, yan yumusatma / genislik
layout(binding = 1) uniform sampler2D source;
float maske() {      // panelin yuvarlak kosesi
    if (kose <= 0.0) return 1.0;
    vec2 q = abs((qt_TexCoord0 - 0.5) * boyut) - boyut * 0.5 + kose;
    return clamp(0.5 - (length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - kose), 0.0, 1.0);
}
void main() {
    if (boy < 0.0006) { fragColor = texture(source, qt_TexCoord0) * qt_Opacity * maske(); return; }
    vec4 t = vec4(0.0); float w = 0.0;
    // Gauss agirlikli, sik ornekli iz; hafif yan yumusatma harflerin barkod gibi cizgilenmesini onler
    for (int i = -12; i <= 12; i++) {
        float u = float(i) / 24.0, a = exp(-14.0 * u * u);
        for (int j = -1; j <= 1; j++) {
            float b = a * (j == 0 ? 1.0 : 0.7);
            t += texture(source, qt_TexCoord0 + vec2(float(j) * en, u * boy)) * b; w += b;
        }
    }
    fragColor = t / w * qt_Opacity * maske();
}
