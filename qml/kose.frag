#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf { mat4 qt_Matrix; float qt_Opacity; float yaricap; float oran; vec2 boyut; };  // oran: resmin en/boy orani
layout(binding = 1) uniform sampler2D source;
void main() {
    vec2 t = qt_TexCoord0 - 0.5; float k = oran / (boyut.x / boyut.y);          // tasan kenari kirp
    if (k > 1.0) t.x /= k; else t.y *= k;
    vec2 q = abs((qt_TexCoord0 - 0.5) * boyut) - boyut * 0.5 + yaricap;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - yaricap;
    fragColor = texture(source, t + 0.5) * clamp(0.5 - d, 0.0, 1.0) * qt_Opacity;
}
