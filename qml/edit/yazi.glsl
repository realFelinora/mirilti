layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    vec4 genel;      // opaklik, zaman (satir basindan sn), saat (serbest akan sn), vurus
    vec4 genel2;     // en, boy, yayilma (em), enerji
    vec4 anim;       // giris turu, cikis turu, giris suresi, cikis suresi
    vec4 durus;      // suzulme, dalga, kaynama, titreme        (tanede: hiz x, hiz y, salinim, donus)
    vec4 durus2;     // vurusta buyume, jole, on gorunum, - (tanede: takla, vurusta buyume, opaklik, yanip sonme)
    vec4 malz;       // malzeme, kontur (em), parlama, parlama boyu (em)
    vec4 golge;      // kayma x, y (em), yumusaklik (em), opaklik
    vec4 ek;         // derinlik (em), plaka turu, derinlik yonu x, y
    vec4 renk[12];   // 0-1 yazi, 2 kontur, 3 parlama, 4 golge, 5-6 vurgu, 7 ikinci ses, 8-11 susler
};
