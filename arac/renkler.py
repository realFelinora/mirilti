"""Ayarlardaki renk menüsü: seçim, kalıcılık, masaüstü teması, eski ayar. Sahte Spotify ile; müziğe dokunmaz."""
import json,os,sys,threading,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from deney import M;from sahte import Sahte
F=sys.argv[1] if len(sys.argv)>1 else None;kotu=[];yazi={}
def ok(ad,k,ek=''):yazi[threading.current_thread().is_].append(('  ✓ ' if k else '  ✗ ')+ad+' '+str(ek));kotu.append(ad) if not k else None
def kos(f):
    threading.current_thread().is_=f.__name__;yazi[f.__name__]=[]
    try:f()
    except Exception as e:ok(f'{f.__doc__}: {type(e).__name__} {e}',False)
MASA=dict(alt=0,bg='#0a0d0a',surface='#101510',surface2='#182018',accent='#88dd99',accentSoft='#bbeecc',accent2='#44aa66',text='#eaf5ec',subtext='#95a898')
def ac(s,ad,boy=(1400,860)):m=M(ad,ek=s.ek,boy=boy);m.bekle('Kopru.hazir',8);return m
def menu(m):m.js('ayarlar.visible=true');time.sleep(.45)
def tik(m,kod):
    p=m.js(f'(function(){{const o=renkM.dugme("{kod}");if(!o)return "yok";const p=o.mapToItem(null,o.width/2,17);return p.x+" "+p.y}})()');m.yolla('tikla '+p) if p!='yok' else None;return p
renk=lambda m,a='vurgu':m.js(f'String(Tema.{a})');ayar=lambda s:open(s.ev+'/ayar.ini').read() if os.path.exists(s.ev+'/ayar.ini') else ''
def s1():
    'Masaüstü teması olan bilgisayar'
    s=Sahte();y=s.yaz('renk.json',json.dumps(MASA));m=ac(s,'mir-r1');time.sleep(.6);ok('açılışta masaüstünün rengi',renk(m)=='#88dd99',renk(m));menu(m);ok('menüde Masaüstü var ve seçili',m.js('renkM.secenekler.map(x=>x.kod).join(" ")').startswith('masaustu') and m.js('Tema.secili')=='masaustu',m.js('renkM.secenekler.length'));F and m.yolla(f'foto {F}/renk1.png')
    tik(m,'pembe');time.sleep(.8);p=m.js('Renk.bul("pembe").accent') if 'HATA' not in m.js('typeof Renk') else '';ok('Pembe seçilir',m.js('Tema.secili')=='pembe' and renk(m)!='#88dd99',renk(m));pb=renk(m);ok('zemin ve yazı da değişir',renk(m,'zemin')!='#0a0d0a' and renk(m,'yazi')!='#eaf5ec',renk(m,'zemin'));ok('seçim yazılır','renkSecimi=pembe' in ayar(s));F and m.yolla(f'foto {F}/renk2.png')
    s.yaz('renk.json',json.dumps(dict(MASA,accent='#ff0000')));time.sleep(1.1);ok('masaüstü değişince seçilen renk kalır',renk(m)==pb,renk(m));tik(m,'masaustu');time.sleep(.8);ok('Masaüstüne dönünce yeni rengi',renk(m)=='#ff0000',renk(m));s.yaz('renk.json',json.dumps(dict(MASA,accent='#00ffff')));time.sleep(1.1);ok('yine masaüstünü izler',renk(m)=='#00ffff',renk(m))
    tik(m,'spotify');time.sleep(.8);ok('Spotify siyah-yeşil',m.js('Tema.duz')=='true' and renk(m)=='#1ed760' and renk(m,'zemin')=='#000000');F and m.yolla(f'foto {F}/renk3.png');tik(m,'nane');time.sleep(.8);ok('Spotify görünümünden çıkılır',m.js('Tema.duz')=='false');g=renk(m);m.bitir()
    m=ac(s,'mir-r1');time.sleep(.6);ok('kapatıp açınca hatırlanır',renk(m)==g and m.js('Tema.secili')=='nane',renk(m));m.bitir()
def s2():
    'Masaüstü teması olmayan bilgisayar'
    s=Sahte();m=ac(s,'mir-r2');time.sleep(.6);ok('açılışta mor',renk(m)=='#b794ff',renk(m));menu(m);l=m.js('renkM.secenekler.map(x=>x.kod).join(" ")').split();ok('Masaüstü seçeneği yok','masaustu' not in l and len(l)>=10,l);ok('Mor seçili görünür',m.js('renkM.gecerli')=='mor',m.js('renkM.gecerli'));F and m.yolla(f'foto {F}/renk4.png')
    ok('ton çubuğu gizli',m.js('renkM.ton.visible')=='false');tik(m,'ozel');time.sleep(.8);ok('Kendin seç: ton çubuğu açılır',m.js('renkM.ton.visible')=='true')
    p=m.js('(function(){const o=renkM.ton,p=o.mapToItem(null,o.width*0.5,o.height/2);return p.x+" "+p.y})()');m.yolla('tikla '+p);time.sleep(.8);h=float(m.js('Tema.ozelTon'));ok('çubuğun ortası 180°',abs(h-180)<4,h);a=renk(m);ok('renk o tona geçer',m.js('Tema.secili')=='ozel' and a!='#b794ff',a);F and m.yolla(f'foto {F}/renk5.png');m.bitir()
    m=ac(s,'mir-r2');time.sleep(.6);ok('kendi rengin de hatırlanır',renk(m)==a,renk(m));m.bitir()
def s3():
    'Eski ayardan geçiş ve küçük pencere'
    s=Sahte();s.yaz('ayar.ini','[General]\nspotifyRenk=true\n');m=ac(s,'mir-r3',(760,480));time.sleep(.6);ok('eskiden Spotify renklerini seçen öyle kalır',m.js('Tema.duz')=='true' and m.js('Tema.secili')=='spotify');menu(m);tik(m,'mavi');time.sleep(.8);ok('başka renge geçince eski ayar geri gelmez',m.js('Tema.duz')=='false');m.js('Tema.sec("ozel")');time.sleep(.4)
    ok('en küçük pencerede taşmaz',float(m.js('ayK.y+ayK.height'))<=480,m.js('ayK.y+ayK.height'));F and m.yolla(f'foto {F}/renk6.png');m.bitir();m=ac(s,'mir-r3');time.sleep(.6);ok('yeniden açınca da',m.js('Tema.duz')=='false');m.bitir()
    s.yaz('ayar.ini','[General]\nrenkSecimi=gelecekten\n');m=ac(s,'mir-r3');time.sleep(.6);ok('tanımadığı seçimde mora düşer',renk(m)=='#b794ff',renk(m));m.bitir()
def s5():
    'Geçişte bütün parçalar birlikte renk değiştirir'
    s=Sahte();m=ac(s,'mir-r5');time.sleep(.6);uzak=lambda a,b:max(abs(int(a[i:i+2],16)-int(b[i:i+2],16)) for i in(1,3,5))
    al=lambda:m.js('(function(){function g(o){for(let i=0;i<o.children.length;i++){const c=o.children[i];if(c.ikon==="oynat"&&c.dolu&&c.boy===36)return c;const r=g(c);if(r)return r}return null}return g(alt).color+" "+Tema.vurgu})()').split()
    m.js('Tema.sec("kiraz")');t=time.time();l=[]
    while time.time()-t<.8:l.append(uzak(*al()));time.sleep(.02)
    ok('çal düğmesi temayla aynı anda döner',max(l)<=2,f'en büyük fark {max(l)}, {len(l)} ölçüm');m.js('Tema.sec("ozel")');time.sleep(.7);m.js('Tema.ayarlaniyor=true');l=[]
    for h in range(200,360,5):m.js(f'Tema.ozelTon={h}');time.sleep(.016);l.append(uzak(*al()))
    m.js('Tema.ayarlaniyor=false');ok('ton çubuğu sürüklenirken de',max(l)<=2,max(l));time.sleep(.75);ok('bitince düğmelerin kendi yumuşatması geri gelir',m.js('Tema.degisiyor')=='false',m.js('Tema.degisiyor'));m.bitir()
def s4():
    'Kedi modu masaüstünü izler'
    s=Sahte();s.yaz('ayar.ini','[General]\nrenkSecimi=mavi\n');s.yaz('renk.json',json.dumps(dict(MASA,alt=1)));m=ac(s,'mir-r4');time.sleep(.6);ok('kedi modunda masaüstünün rengi',m.js('Tema.kedi')=='true' and renk(m)=='#88dd99',renk(m));s.yaz('renk.json',json.dumps(MASA));time.sleep(1.1);ok('çıkınca seçilen renk',m.js('Tema.kedi')=='false' and renk(m)!='#88dd99',renk(m));m.bitir()
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as h:[x.result() for x in [h.submit(kos,f) for f in (s1,s2,s3,s4,s5)]]
    for f in (s1,s2,s3,s4,s5):print(f.__doc__,*yazi[f.__name__],sep='\n')
    print('SONUC','TAMAM' if not kotu else 'KOTU: '+', '.join(kotu))
