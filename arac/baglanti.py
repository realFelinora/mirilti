"""Bağlantı durumları: giriş yapılmamış hesap, bağlanamama, Spicetify'lı ve Spicetify'sız kurulum. Sahte Spotify ile; müziğe ve gerçek oturuma dokunmaz."""
import json,os,sys,threading,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from deney import M;from sahte import Sahte
F=sys.argv[1] if len(sys.argv)>1 else None;kotu=[]
yazi={}
def ok(ad,k,ek=''):
    yazi[threading.current_thread().is_].append(('  ✓ ' if k else '  ✗ ')+ad+' '+str(ek));kotu.append(ad) if not k else None
def kos(f):
    threading.current_thread().is_=f.__name__;yazi[f.__name__]=[]
    try:f()
    except Exception as e:ok(f'{f.__doc__}: {type(e).__name__} {e}',False)
def ac(s,ad):return M(ad,ek=s.ek,boy=(1400,860))
def orta(m,ifade):return m.js(f'(function(o){{const p=o.mapToItem(null,o.width/2,o.height/2);return p.x+" "+p.y}})({ifade})')
GIZLI='--remote-debugging-port=9222 --headless=new --enable-features=UseOzonePlatform --ozone-platform=wayland'
INI='.config/spicetify/config-xpui.ini'
def s1():
    'Spicetify yok'
    s=Sahte();m=ac(s,'mir-b1');ok('bağlanır',m.bekle('Kopru.hazir',6) is not None);time.sleep(.3);ok('Spicetify lafı edilmez',m.js('Kopru.spicetify')=='',m.js('Kopru.spicetify'));ok('giriş düğmesi görünmez',m.js('girisD.visible')=='false');m.bitir()
def s2():
    'Spicetify var, eklentisi yok'
    s=Sahte(spicetify=True);s.yaz(INI,'[AdditionalOptions]\nextensions            = \ncustom_apps           = \n');m=ac(s,'mir-b2');m.bekle('Kopru.hazir',6);time.sleep(.3);ok('yine sessiz',m.js('Kopru.spicetify')=='');m.bitir()
def s3():
    'Spicetify açık, eklentili'
    s=Sahte(spicetify=True);s.yaz(INI,'[Setting]\ncurrent_theme = x\n\n[AdditionalOptions]\nextensions            = adblock.js|shuffle+.js\ncustom_apps           = \n');onc=open(s.ev+'/'+INI).read();m=ac(s,'mir-b3');m.bekle('Kopru.hazir',6)
    ok('eklentilerin sürdüğü bilinir',m.bekle('Kopru.spicetify==="acik"',3) is not None,m.js('Kopru.spicetify'));m.js('ayarlar.visible=true');time.sleep(.4);ok('ayarlarda yazar','çalışmaya devam' in m.js('spiY.text') and m.js('spiY.visible')=='true',m.js('spiY.text'));ok('Spicetify ayarına dokunulmaz',open(s.ev+'/'+INI).read()==onc);F and m.yolla(f'foto {F}/spi_acik.png');m.bitir()
def s4():
    'Eklentiler kurulu ama yüklenmemiş (Spotify güncellenmiş)'
    s=Sahte(spicetify=False);s.yaz(INI,'[AdditionalOptions]\nextensions = adblock.js\n');m=ac(s,'mir-b4');ok('Mırıltı yine çalışır',m.bekle('Kopru.hazir',6) is not None)
    ok('bir kez haber verir',m.bekle('Kopru.spicetify==="kapali"',3) is not None and 'Spicetify' in m.js('bildiri.text'),m.js('bildiri.text'));m.js('ayarlar.visible=true');time.sleep(.4);ok('ayarlarda ne yapılacağı yazar','spicetify -n backup apply' in m.js('spiY.text'),m.js('spiY.text'));F and m.yolla(f'foto {F}/spi_kapali.png')
    m.js('bildir("x")');s.kopar();time.sleep(.2);ok('kopunca yeniden bağlanır',m.bekle('Kopru.hazir',6) is not None);time.sleep(.4);ok('aynı haberi tekrarlamaz',m.js('bildiri.text')=='x',m.js('bildiri.text'));m.bitir()
def s5():
    'Marketplace ile kurulu eklentiler'
    s=Sahte(spicetify=True);s.yaz(INI,'[AdditionalOptions]\nextensions = \ncustom_apps = marketplace\n');m=ac(s,'mir-b5');m.bekle('Kopru.hazir',6);ok('o da sayılır',m.bekle('Kopru.spicetify==="acik"',3) is not None);m.bitir()
def s6():
    'Hesaba giriş yapılmamış'
    s=Sahte('giris');m=ac(s,'mir-b6');ok('giriş gerektiğini söyler',m.bekle('Kopru.giris',6) is not None and 'giriş' in m.js('Kopru.mesaj'),m.js('Kopru.mesaj'));time.sleep(.3);ok('düğme görünür',m.js('girisD.visible')=='true');ok('boş liste başlığı görünmez',m.js('sarkiListe.visible')=='false');F and m.yolla(f'foto {F}/giris.png')
    ok('pencere kendiliğinden açılmaz',not s.hyprctl(),s.hyprctl());m.yolla('tikla '+orta(m,'girisD'));time.sleep(.5);ok('düğme gizli pencereyi açar',[x for x in s.hyprctl() if 'toggle_special' in x]!=[] ,s.hyprctl())
    open(s.dizin+'/monitors.json','w').write(json.dumps([dict(name='A',specialWorkspace=dict(id=-98,name='special:mirilti'))]));n=len([x for x in s.hyprctl() if 'toggle_special' in x]);s.durum='hazir';s.kopar()
    ok('giriş yapılınca kendisi bağlanır',m.bekle('Kopru.hazir && !Kopru.giris',8) is not None);time.sleep(.6);ok('açılan pencere geri gizlenir',len([x for x in s.hyprctl() if 'toggle_special' in x])==n+1,s.hyprctl());t=time.time()
    while time.time()-t<7 and not any(a=='hafif' for a,b in s.cagri):time.sleep(.1)
    ok('gizli sayfa sadeleşir',any(a=='hafif' and b==[True] for a,b in s.cagri),[x for x in s.cagri if x[0]=='hafif']);m.bitir()
def s7():
    'Kullanıcı pencereyi kendi gizlediyse'
    s=Sahte('giris');m=ac(s,'mir-b7');m.bekle('Kopru.giris',6);time.sleep(.3);m.yolla('tikla '+orta(m,'girisD'));time.sleep(.4);n=len([x for x in s.hyprctl() if 'toggle_special' in x]);s.durum='hazir';s.kopar();m.bekle('Kopru.hazir',8);time.sleep(.6);ok('yeniden açılmaz',len([x for x in s.hyprctl() if 'toggle_special' in x])==n,s.hyprctl());m.bitir()
def s8():
    'Spotify yanıt vermiyor'
    s=Sahte('bekle');s.ek['MIRILTI_ARA']='40';m=ac(s,'mir-b8');time.sleep(.5);ok('önce sabırla bekler','bağlan' in m.js('Kopru.mesaj').lower(),m.js('Kopru.mesaj'));m.bekle('Kopru.mesaj.indexOf("bağlanamadı")>=0',38);n=s.kurulum;ok('yavaş bilgisayara en az 1 dakika tanır',n*.3>=60,f'{n} deneme');t=True;ok('sonra anlaşılır yazar',t is not None and 'picetify' not in m.js('Kopru.mesaj'),m.js('Kopru.mesaj'));F and m.yolla(f'foto {F}/olmadi.png');s.durum='hazir';ok('düzelince kendisi bağlanır',m.bekle('Kopru.hazir',3) is not None);m.bitir()
def s9():
    'Hyprland yok: Spotify penceresiz'
    s=Sahte('giris');s.programla();s.ek['HYPRLAND_INSTANCE_SIGNATURE']='';m=ac(s,'mir-b9');ok('Spotify penceresiz açılır',m.bekle('Kopru.giris',6) is not None and s.acilis()==[GIZLI],s.acilis());time.sleep(.3)
    m.yolla('tikla '+orta(m,'girisD'));t=time.time()
    while time.time()-t<5 and len(s.acilis())<2:time.sleep(.05)
    l=s.acilis();ok('giriş düğmesi görünür açar',len(l)==2 and 'headless' not in l[1],l);m.bekle('Kopru.giris',5);s.durum='hazir';s.kopar();t=time.time()
    while time.time()-t<8 and len(s.acilis())<3:time.sleep(.05)
    l=s.acilis();ok('girilince penceresiz döner',len(l)==3 and l[2]==GIZLI,l);ok('ve bağlanır',m.bekle('Kopru.hazir',6) is not None);time.sleep(.6);ok('sonra yerinde kalır',len(s.acilis())==3);ok('hyprctl çağrılmaz',not s.hyprctl(),s.hyprctl())
    m.js('Kopru.spotifyGoster()');t=time.time()
    while time.time()-t<5 and len(s.acilis())<4:time.sleep(.05)
    ok('ayarlardaki düğme gösterir',m.bekle('Kopru.hazir',6) is not None and 'headless' not in s.acilis()[-1],s.acilis()[-1]);time.sleep(.2);os.kill(s.surec(),15);t=time.time()
    while time.time()-t<6 and len(s.acilis())<5:time.sleep(.05)
    ok('kişi pencereyi kapatırsa gizli döner',len(s.acilis())==5 and 'headless' in s.acilis()[-1],s.acilis()[-1:]);m.bitir();s.bitir()
def s10():
    'Hyprland var ama komutu anlamıyor (Lua değil)'
    s=Sahte();s.programla();open(s.dizin+'/hyprctl','w').write(f'#!/bin/sh\necho "$@" >> {s.hypr}\necho Invalid dispatcher\n');m=ac(s,'mir-b10');ok('penceresiz yola geçer',m.bekle('Kopru.hazir',6) is not None and s.acilis()==[GIZLI],s.acilis());ok('hyprctl bir kez denenir',len(s.hyprctl())==1,s.hyprctl());m.bitir();s.bitir()
def s11():
    'Hyprland (Lua): eskisi gibi'
    s=Sahte();s.programla();m=ac(s,'mir-b11');time.sleep(1);ok('gizli çalışma alanında açılır',len(s.hyprctl())==1 and 'special:mirilti silent' in s.hyprctl()[0],s.hyprctl());ok('ayrıca kendisi açmaz',not s.acilis());m.bitir();s.bitir()
def s12():
    'Dil değiştirme'
    s=Sahte();m=ac(s,'mir-b12');m.bekle('Kopru.hazir',6);n=s.kurulum;ok('testte Türkçe',m.js('Tema.c("Ayarlar")')=='Ayarlar');m.js('Kopru.dilSec("en")');time.sleep(1.2)
    ok('İngilizceye geçer',m.js('Tema.c("Ayarlar")+"|"+Tema.c("Olmadı: %1","x")')=="Settings|Didn't work: x",m.js('Tema.c("Ayarlar")'));ok('Spotify içindeki yardımcı da yenilenir',s.kurulum>n and m.js('Kopru.hazir')=='true');ok('kitaplık yeniden istenir',[c[0] for c in s.cagri].count('kitaplik')>1);ok('seçim kaydedilir',m.bekle('Kopru.ayar("dil","")==="en"',2) is not None)
    m.js('Kopru.dilSec("tr")');ok('Türkçeye döner',m.js('Tema.c("Ayarlar")')=='Ayarlar');m.bitir()
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(3) as h:
        for f,_ in [(f,h.submit(kos,f)) for f in (s8,s9,s6,s7,s1,s2,s3,s4,s5,s10,s11,s12)]:_.result()
    for f in (s1,s2,s3,s4,s5,s6,s7,s8,s9,s10,s11,s12):print(f.__doc__,*yazi[f.__name__],sep='\n')
    print('SONUC','TAMAM' if not kotu else 'KOTU: '+', '.join(kotu))
