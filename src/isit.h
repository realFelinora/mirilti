// Edit dünyalarının gölgelendiricilerini önceden derletir. Sürücü bunları diskte saklar, böylece bir dünya
// ilk kez açılırken ekran takılmaz. Kurulumda (mirilti --isit), bir de sürücü ya da program değişince açılışta çalışır.
#pragma once
bool isitGerekli();      // sürücü/program en son ısıtmadan beri değişti mi
bool isit();             // pencere açılmadan önce çağrılır, ~1-2 sn
