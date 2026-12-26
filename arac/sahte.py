"""Sahte Spotify: Mırıltı'nın bağlandığı kapıyı (CDP) taklit eder. Senaryo: hazir / giris / bekle. Müzik, hesap, internet yok."""
import asyncio,json,os,re,socket,stat,tempfile,threading,time
from aiohttp import web
SARKI=dict(uri='spotify:track:A',uid='u1',ad='Deneme şarkısı',sanatci='Deneme sesi',sanatciUri='spotify:artist:S',albumUri='spotify:album:L',kapak='',konum=30000,an=0,sure=200000,caliyor=False,ses=.6,sessiz=False,karisik=False,tekrar=0,begenildi=False,baglam='spotify:collection',reklam=False)
def satir(i):return dict(uri=f'spotify:track:{i}',uid=f'u{i}',ad=f'Şarkı {i}',sanatci='Ses',sanatciUri='spotify:artist:S',album='Albüm',albumUri='spotify:album:L',sure=180000,kapak='',eklendi='bugün',calinir=True,elle=False)
CEVAP=dict(kitaplik=[dict(tur='begenilen',uri='spotify:collection',ad='Beğenilen Şarkılar',alt='',kapak='',benim=False)]+[dict(tur='playlist',uri=f'spotify:playlist:{i}',ad=f'Liste {i}',alt='ben',kapak='',benim=True) for i in range(6)],
    ac=dict(tur='begenilen',uri='spotify:collection',tip='Çalma listesi',ad='Beğenilen Şarkılar',alt='40 şarkı',kapak='',sarkilar=[satir(i) for i in range(40)],kartlar=[],benim=False),sira=[satir(i) for i in range(5)],soz=dict(zamanli=False,satirlar=[]),renk='#5038a0',sanatci=dict(uri='spotify:artist:S',ad='Ses',bio='',dinleyici='',kapak=''))
class Sahte:
    def __init__(s,durum='hazir',spicetify=False):
        s.durum=durum;s.spicetify=spicetify;s.cagri=[];s.sarki=dict(SARKI);s.baglar=set();s.kurulum=0;s.cevap={}
        k=socket.socket();k.bind(('127.0.0.1',0));s.kapi=k.getsockname()[1];k.close()
        s.d=asyncio.new_event_loop();b=threading.Event();threading.Thread(target=s._calis,args=(b,),daemon=True).start();b.wait(5)
        # sahte hyprctl: çağrıları dosyaya yazar, gerçek masaüstüne dokunmaz
        s.dizin=tempfile.mkdtemp(prefix='mir-sahte-');s.hypr=s.dizin+'/hyprctl.txt';open(s.hypr,'w').close();open(s.dizin+'/monitors.json','w').write('[]')
        p=s.dizin+'/hyprctl';open(p,'w').write(f'#!/bin/sh\necho "$@" >> {s.hypr}\n[ "$1" = monitors ] && cat {s.dizin}/monitors.json\nexit 0\n');os.chmod(p,0o755)
        s.ev=s.dizin+'/ev';os.makedirs(s.ev);s.ek=dict(MIRILTI_KAPI=str(s.kapi),PATH=s.dizin+':/usr/bin:/bin',HOME=s.ev,XDG_CONFIG_HOME=s.ev+'/.config',XDG_CACHE_HOME=tempfile.gettempdir()+'/mir-sahte-onbellek',MIRILTI_RENK=s.ev+'/renk.json',MIRILTI_AYAR=s.ev+'/ayar.ini',HYPRLAND_INSTANCE_SIGNATURE='sahte');s.program=None
    def _calis(s,b):
        asyncio.set_event_loop(s.d);a=web.Application();a.router.add_get('/json',s._liste);a.router.add_get('/sayfa',s._ws);r=web.AppRunner(a);s.d.run_until_complete(r.setup());s.d.run_until_complete(web.TCPSite(r,'127.0.0.1',s.kapi).start());b.set();s.d.run_forever()
    def programla(s):
        # Mırıltı'nın açacağı sahte Spotify süreci: argümanlarını yazar, öldürülene kadar durur. Sayfa yalnızca süreç yaşarken görünür
        s.program=s.dizin+'/sahte-spotify';s.arg=s.dizin+'/arg.txt';open(s.arg,'w').close();open(s.program,'w').write(f'#!/bin/sh\necho "$@" >> {s.arg}\nwhile :; do sleep .1; done\n');os.chmod(s.program,0o755);s.ek['MIRILTI_SPOTIFY']=s.program;s.pid=None
        def bak():
            while s.program:
                p=s.surec()
                if s.pid and p!=s.pid:s.kopar()
                s.pid=p;time.sleep(.05)
        threading.Thread(target=bak,daemon=True).start()
    def surec(s):
        y=(s.program or "\0yok").encode()
        for d in os.listdir('/proc'):
            if d.isdigit():
                try:
                    if y in open(f'/proc/{d}/cmdline','rb').read():return int(d)
                except OSError:pass
    def acilis(s):return [x for x in open(s.arg).read().split('\n') if x]
    def bitir(s):
        p=s.surec();s.program=None
        if p:os.kill(p,9)
    async def _liste(s,i):
        if s.program and not s.pid:return web.json_response([])
        return web.json_response([dict(type='page',url='https://'+('login' if s.durum=='giris' else 'xpui')+'.app.spotify.com/index.html',webSocketDebuggerUrl=f'ws://127.0.0.1:{s.kapi}/sayfa')])
    async def _ws(s,i):
        w=web.WebSocketResponse();await w.prepare(i);s.baglar.add(w)
        async for m in w:
            d=json.loads(m.data);v=None
            if d['method']=='Runtime.evaluate':
                x=d['params']['expression'];c=re.match(r'\(async \(\) => JSON\.stringify\(\(await window\.__mir\.(\w+)\(\.\.\.(.*)\)\) \?\? null\)\)\(\)$',x,re.S)
                if c:a=json.loads(c[2]) if c[2].startswith('[') else json.loads('['+c[2]+']');s.cagri.append((c[1],json.loads(c[2])));y=s.cevap.get(c[1],CEVAP.get(c[1]));v=json.dumps(y(*a) if callable(y) else y,ensure_ascii=False)
                elif x=='!!window.Spicetify':v=s.spicetify
                else:s.kurulum+=1;v=s.durum
            await w.send_json({'id':d['id'],'result':{'result':{'value':v}}})
            if v=='hazir' and d['method']=='Runtime.evaluate':await s._olay(w,'durum',s.sarki)
        s.baglar.discard(w);return w
    async def _olay(s,w,ad,veri):await w.send_json({'method':'Runtime.bindingCalled','params':{'name':'__mirOlay','payload':json.dumps({'ad':ad,'veri':veri})}})
    def olay(s,ad,veri):
        for w in list(s.baglar):asyncio.run_coroutine_threadsafe(s._olay(w,ad,veri),s.d).result(3)
    def kopar(s):
        for w in list(s.baglar):asyncio.run_coroutine_threadsafe(w.close(),s.d).result(3)
    def hyprctl(s):return [x for x in open(s.hypr).read().split('\n') if x]
    def yaz(s,yol,metin):p=os.path.join(s.ev,yol);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,'w').write(metin);return p
