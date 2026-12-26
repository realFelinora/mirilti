"""ajan.js'i çalışan Spotify sayfasında kum havuzunda dener: Spicetify gizlenir (--var ile görünür), müziğe ve açık Mırıltı'ya dokunmaz."""
import asyncio,json,os,sys,urllib.request
import aiohttp
AJAN=os.environ.get('AJAN') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'src/ajan.js')
KAPI=os.environ.get('KAPI','9222')
async def _ev(js,sure):
    l=json.load(urllib.request.urlopen(f'http://127.0.0.1:{KAPI}/json'));u=next(x['webSocketDebuggerUrl'] for x in l if x['type']=='page' and 'spotify.com' in x['url'])
    async with aiohttp.ClientSession() as s,s.ws_connect(u,max_msg_size=0) as w:
        await w.send_json({'id':1,'method':'Runtime.evaluate','params':{'expression':js,'awaitPromise':True,'returnByValue':True}})
        while True:
            m=json.loads((await asyncio.wait_for(w.receive(),sure)).data)
            if m.get('id')==1:
                r=m['result']
                if 'exceptionDetails' in r:raise RuntimeError(r['exceptionDetails'].get('exception',{}).get('description') or r['exceptionDetails'].get('text'))
                return r['result'].get('value')
def ev(js,sure=40):return asyncio.run(_ev(js,sure))
def havuz(cagrilar,gorunur=False,yol=AJAN):
    """cagrilar: {ad: 'I.kitaplik()'}; dönen: {'baglanti':…, 'olaylar':[…], ad: {'d':sonuç} ya da {'h':hata}}"""
    return json.loads(ev('''(async()=>{const G=%s,olaylar=[],yerel={__mir:undefined,__mirOlay:x=>olaylar.push(JSON.parse(x))},o={olaylar};
const w=new Proxy(window,{get:(t,k)=>k in yerel?yerel[k]:k==="Spicetify"&&!G?undefined:typeof t[k]==="function"&&!t[k].prototype?t[k].bind(t):t[k],set:(t,k,v)=>(yerel[k]=v,true),has:(t,k)=>k in yerel||(k==="Spicetify"&&!G?false:k in t)});
o.baglanti=((window,Spicetify)=>(
%s
))(w,G?window.Spicetify:undefined);const I=yerel.__mir;if(!I)return JSON.stringify(o);await new Promise(r=>setTimeout(r,400));
try{for(const [ad,f] of [%s])try{o[ad]={d:await f()}}catch(e){o[ad]={h:String(e&&e.message||e).slice(0,300)}}}finally{I.kapat()}return JSON.stringify(o)})()'''%('true' if gorunur else 'false',open(yol).read().replace("@DIL@","{}").replace("@YEREL@","tr-TR").strip().rstrip(';'),','.join(f'[{json.dumps(a)},()=>{c}]' for a,c in cagrilar.items()))))
if __name__=='__main__':
    kotu=[]
    def ok(ad,k,ek=''):
        print(('  ✓ ' if k else '  ✗ ')+ad,ek);kotu.append(ad) if not k else None
    V='--var' in sys.argv;SW='spotify:track:2QjOHCTQ1Jl3zawyYOpxh6'
    r=havuz({'kitaplik':'I.kitaplik()'},V);ok('Spicetify '+('varken' if V else 'olmadan')+' bağlanır',r['baglanti']=='hazir',r['baglanti'])
    if r['baglanti']!='hazir':print('SONUC KOTU: '+', '.join(kotu));sys.exit(1)
    k=r.get('kitaplik',{}).get('d') or [];d=next((x['veri'] for x in r['olaylar'] if x['ad']=='durum'),None);bul=lambda t:next((x['uri'] for x in k if x['tur']==t),'')
    s=json.loads(ev('''(()=>{let f;for(const e of document.querySelectorAll("*")){const k=Object.keys(e).find(k=>k.startsWith("__reactContainer$"));if(k){f=e[k];break}}const y=[f.stateNode.current];while(y.length){const a=y.pop();if(!a)continue;const p=a.memoizedProps&&a.memoizedProps.platform;if(p&&p.getRegistry){const r=p.getRegistry(),s=r.resolve([...r._map.keys()].find(x=>x.description==="PlayerAPI")).getState();return JSON.stringify({uri:s.item&&s.item.uri,caliyor:!s.isPaused,sure:s.duration,konum:s.positionAsOfTimestamp+(s.isPaused?0:Date.now()-s.timestamp)})}y.push(a.sibling,a.child)}})()'''))
    ok('çalan şarkı doğru',bool(d) and (d.get('uri')==s['uri']) and d.get('caliyor')==s['caliyor'] and d.get('sure')==s['sure'],(d or {}).get('ad',''))
    ok('çalma konumu doğru',bool(d) and abs(d['konum']+(d['caliyor'] and s['konum']-d['konum'])-s['konum'])<1 and 0<=d['konum']<=d['sure'] and abs(s['konum']-d['konum'])<15000,d and round(d['konum']/1000))
    ok('ses 0-1 arası sayı',bool(d) and isinstance(d.get('ses'),(int,float)) and 0<=d['ses']<=1,d and d.get('ses'));ok('karıştır/tekrar bilgisi',bool(d) and isinstance(d.get('karisik'),bool) and d.get('tekrar') in(0,1,2))
    ok('kitaplık',len(k)>3 and k[0]['uri']=='spotify:collection' and all(x['ad'] and x['uri'] for x in k),len(k))
    r=havuz({'begen':'I.ac("spotify:collection")','liste':f'I.ac("{bul("playlist")}")','album':f'I.ac("{bul("album")}")','sanatci':f'I.ac("{bul("artist")}")','ana':'I.ac("ana")','ara':'I.ara("sweater weather")','bilgi':f'I.sanatci("{bul("artist")}")','sira':'I.sira()',
        'soz':f'I.soz("{SW}")','sozYok':'I.soz("spotify:track:0000000000000000000000")','edit':f'I.edit("{SW}","Sweater Weather","The Neighbourhood")','renk':f'I.renk("https://i.scdn.co/image/ab67616d00001e02ff9ca10b55ce82ae553c8228")','begenildi':f'I.begenildiMi("{SW}")'},V);D=lambda a:r.get(a,{}).get('d');H=lambda a:r.get(a,{}).get('h','')
    for a,t in(('begen','Beğenilen Şarkılar'),('liste','çalma listesi'),('album','albüm'),('sanatci','sanatçı')):x=D(a) or {};l=x.get('sarkilar') or [];ok(t+' sayfası',len(l)>0 and all(q['uri'] and q['ad'] and q['sure']>0 for q in l[:50]) and bool(x.get('ad')),H(a) or len(l))
    ok('ana sayfa rafları',len((D('ana') or {}).get('raflar') or [])>2,H('ana') or len(D('ana')['raflar']));ok('arama',(D('ara') or {}).get('enIyi') is not None and len(D('ara')['sarkilar'])>3,H('ara') or D('ara')['sarkilar'][0]['ad'])
    ok('sanatçı bilgisi',bool((D('bilgi') or {}).get('ad')),H('bilgi'));ok('sıra',isinstance(D('sira'),list),H('sira') or len(D('sira')))
    ok('zamanlı sözler',(D('soz') or {}).get('zamanli') is True and len(D('soz')['satirlar'])>20,H('soz') or len(D('soz')['satirlar']));ok('sözü olmayan şarkı hata vermez',D('sozYok')=={'zamanli':False,'satirlar':[]},H('sozYok'))
    e=json.loads(D('edit') or '{}');ok('sahne verisi: söz, vuruş, hava',bool(e.get('soz') and e.get('an') and len(e['an']['beats'])>100 and isinstance((e.get('oz') or {}).get('e'),(int,float))) and not e.get('sozHata'),H('edit'));ok('kapak rengi',str(D('renk')).startswith('#'),H('renk') or D('renk'));ok('beğeni bilgisi',isinstance(D('begenildi'),bool),H('begenildi'))
    print('SONUC','TAMAM' if not kotu else 'KOTU: '+', '.join(kotu))
