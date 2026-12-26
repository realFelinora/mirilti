"""Müziğe dokunmadan (kuru mod) tıklama, gezinme ve görünüm denemesi."""
import json,os,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from deney import M
F=sys.argv[1] if len(sys.argv)>1 else '/tmp';m=M('mir-tik',ek={'MIRILTI_KURU':'1'},boy=(1600,900));kotu=[]
def ok(ad,k,ek=''):
    print(('  ✓ ' if k else '  ✗ ')+ad,ek);kotu.append(ad) if not k else None
def kuru():
    time.sleep(.25);l=[x for x in open('/tmp/mir-tik.log').read().split('\n') if 'KURU' in x];return l[-1].split('KURU ')[1] if l else ''
def tik(ifade,x='width/2',y='height/2',b=''):
    p=m.js(f'(function(o){{const p=o.mapToItem(null,o.{x} ,o.{y});return p.x+" "+p.y}})({ifade})'.replace('o.width/2 ','o.width/2').replace('o.height/2)','o.height/2)'));m.yolla(f'tikla {p} {b}');return p
def tikp(x,y,b=''):m.yolla(f'tikla {x} {y} {b}')
hazir=lambda t:m.bekle(f'!yukleniyor&&sayfa.tur==="{t}"',10) is not None
ok('ana sayfa',hazir('ana'));time.sleep(.6)
tikp(1000,232);ok('kisayola tikla',m.bekle('!yukleniyor&&sayfa.tur!=="ana"',6) is not None,m.js('sayfa.ad'))
tikp(560,32);ok('ev dugmesi',hazir('ana'));m.js('geriGit()');m.js('ileriGit()');ok('geri/ileri',m.js('sayfa.tur')=='ana')
time.sleep(.4);tikp(450,540);ok('raf kartina tikla',m.bekle('!yukleniyor&&sayfa.tur!=="ana"',6) is not None,m.js('sayfa.ad'))
tikp(150,196);ok('kitapliktan begenilenler',hazir('begenilen'));time.sleep(.6)
y=float(m.js('sarkiListe.mapToItem(null,0,sarkiListe.cark.bas+28).y'))
tikp(690,y);ok('satira tikla = cal',kuru().startswith('cal spotify:collection '+m.js('sayfa.sarkilar[0].uri')),kuru())
tikp(404,64+305+22);k=kuru();ok('buyuk yesil dugme',k.startswith(('cal spotify:collection','oynat')),k)
n=len(open('/tmp/mir-tik.log').read().split('KURU'));tikp(485,y+56+10);ok('sanatci adina tikla: sadece sayfa acilir',hazir('artist') and len(open('/tmp/mir-tik.log').read().split('KURU'))==n,m.js('sayfa.ad'))
m.yolla('tus Alt+Left');time.sleep(.3);ok('Alt+Sol',m.js('sayfa.tur')=='begenilen');tikp(772,y+56);ok('album adina tikla',hazir('album'),m.js('sayfa.ad'));time.sleep(1.2);m.yolla(f'foto {F}/t1.png')
tikp(1347,860);ok('sozler paneli',m.js('sagPanel')=='soz' and m.bekle('!sozler.yukleniyor',5) is not None,m.js('sozler.satirlar.length'));time.sleep(1);m.yolla(f'foto {F}/t2.png')
tikp(1383,860);ok('tam ekran sozler acilir',m.bekle('win.editAcik && !!editY.item && !!editY.item.on && editY.item.on.acilma>=1',10) is not None,m.js('editY.item.on.tema.isim'));m.yolla(f'foto {F}/t2e.png');m.yolla('tus Escape');ok('Esc kapatir',m.bekle('!win.editAcik && govde.visible && !editY.item',4) is not None);time.sleep(.3)
tikp(1419,860);ok('sira paneli',m.js('sagPanel')=='sira' and m.bekle('sira.length>3',5) is not None);time.sleep(.6)
tikp(1400,180);k=kuru();ok('siradan cal',k.startswith('siradanCal'),k)
m.yolla('tikla 1400 236 sag');ok('sag tik menusu',m.bekle('menu.visible',4) is not None);m.js('menu.visible=false')
tikp(800,846);ok('oynat dugmesi',kuru().startswith('oynat'));tikp(844,846);ok('ileri',kuru().startswith('ileri'));tikp(711,846);ok('karistir',kuru().startswith('karistir'))
tikp(55,136);ok('kitaplik suzgeci',m.js('suzgec')=='playlist');tikp(55,136)
tikp(1565,32);ok('ayarlar',m.js('ayarlar.visible')=='true');time.sleep(.3);m.yolla(f'foto {F}/t3.png');m.yolla('tus Escape')
m.js('panel("calan")') if m.js('sagPanel')!='calan' else 0
m.js('ara("queen")');hazir('arama');time.sleep(.5);tikp(500,160);e=m.js('sayfa.enIyi.uri');ok('en iyi sonuc',(e in kuru()) if ':track:' in e else m.bekle(f'!yukleniyor&&sayfa.uri==="{e}"',6) is not None,e)
m.js('ac("spotify:collection")');hazir('begenilen')
for w,h in((800,520),(1000,700),(1920,1040)):
    m.js(f'width={w}');m.js(f'height={h}');time.sleep(.7);m.yolla(f'foto {F}/b{w}.png');o,H=float(m.js('sarkiListe.gorunum.odak')),float(m.js('sarkiListe.gorunum.height'));ok(f'{w}x{h}: secim gorunur',0<o<H,f'{o:.0f}/{H:.0f}')
print([x[:200] for x in m.bitir() if 'scenegraph' not in x and 'KURU' not in x][:8]);print('SONUC','TAMAM' if not kotu else 'KOTU: '+', '.join(kotu))
