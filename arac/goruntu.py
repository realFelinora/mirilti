"""README görselleri: uydurma şarkılar, üretilmiş kapaklar, kendi yazdığımız sözler. Hesap ve internet gerekmez. python3 arac/goruntu.py <klasör> [en|tr]"""
import json,os,random,subprocess,sys,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from deney import M;from sahte import Sahte
F=os.path.abspath(sys.argv[1]);DIL=sys.argv[2] if len(sys.argv)>2 else 'en';os.makedirs(F,exist_ok=True);K=os.path.expanduser('~/.cache/mirilti-goruntu/');os.makedirs(K,exist_ok=True)
R=[('#ff9a8b','#6a3093'),('#43cea2','#185a9d'),('#f7971e','#7b2ff7'),('#fc5c7d','#2b1055'),('#89f7fe','#3a47d5'),('#ffd3a5','#c0392b'),('#c471f5','#12c2e9'),('#fddb92','#1f8a70'),('#ee9ca7','#42275a'),('#a8ff78','#134e5e')]
def kapak(i):
    y=f'{K}k{i}.png'
    if not os.path.exists(y):
        r=random.Random(i);a,b=R[i%len(R)];s=[]
        for _ in range(4):x,z,c=r.randint(0,640),r.randint(0,640),r.randint(60,220);s+=['-fill',f'rgba(255,255,255,{r.uniform(.06,.2):.2f})','-draw',f'circle {x},{z} {x+c},{z}']
        subprocess.run(['magick','-size','640x640',f'gradient:{a}-{b}','-distort','SRT',str(r.randint(-35,35)),*s,y],check=True)
    return 'file://'+y
AD=['Window Seat','Paper Lanterns','Slow Tide','Half Past Rain','Velvet Static','Midnight Laundry','Orange Peel Sky','Soft Landing','Tin Can Telephone','Northbound','Sleepy Satellites','Lemon Tree Radio','Glass Elevator','Warm Concrete','Two Left Shoes','Harbour Lights']
SES=['Luna Park Cats','The Quiet Hours','Mirra','Coastal Static','June & the Moths','Oto Kaya'];ALB=['Nine Lives','Small Weather','After Hours Garden','Blue Kitchen']
def sarki(i,**e):return dict(uri=f'spotify:track:{i}',uid=f'u{i}',ad=AD[i%16],sanatci=SES[i%6],sanatciUri=f'spotify:artist:{i%6}',album=ALB[i%4],albumUri=f'spotify:album:{i%4}',sure=(150+i*37%110)*1000,kapak=kapak(i%10),eklendi=('3 days ago' if DIL=='en' else '3 gün önce') if i<4 else '2 weeks ago' if DIL=='en' else '2 hafta önce',calinir=True,elle=False,**e)
def kart(t,i,ad,alt):return dict(tur=t,uri=f'spotify:{t}:{i}',ad=ad,alt=alt,kapak=kapak(i%10))
LIS=['Rainy Day Tapes','Night Drive','Kitchen Dancing','Focus, Please','Songs for Cats','Old Favourites','Sunday Slow','Loud Ones'];MIX=[kart('playlist',i,a,', '.join(SES[(i+j)%6] for j in range(2))) for i,a in enumerate(LIS)]
SOZ=['the window is open and the rain is slow','I counted every light along the road','you left your coat and half a song','I hummed the rest the whole night long','oh, stay a little, stay awhile','the city sleeps beneath the tiles','a small black cat walks through the dark','and leaves the moon a tiny spark','oh, stay a little, stay awhile','we have the night, we have the miles']
def soz():return [[8000+i*4200,x,8000+i*4200+3800] for i,x in enumerate(SOZ)]
def edit(*a):
    v=60/92;n=int(190/v);return json.dumps(dict(soz=dict(tip='LINE_SYNCED',dil='en',l=soz()),an=dict(beats=[[round(i*v,4),round(v,4),.8] for i in range(n)],bars=[[round(i*v*4,4),round(v*4,4),.8] for i in range(n//4)],secs=[[i*24,24,.9,-9+i%3*2,92] for i in range(8)],segs=[[round(i*v/2,4),round(v/2,4),.7,-22,.05,-8-i%4*2] for i in range(n*2)],track=dict(duration=190,tempo=92,loudness=-8,ts=4,tc=.9)),oz=dict(e=.5,v=.6,a=.4,d=.6,t=92,s=.05,i=0,m=1,l=-8),bol=None,adBol=None,sanatciBol=None,sozHata=False))
def ac(u,*a):
    if u=='ana':return dict(tur='ana',uri='ana',ad='Home',alt='',kapak='',sarkilar=[],kartlar=[],kisayol=MIX[:8],raflar=[dict(ad='Made for you',kartlar=MIX[::-1]+MIX[:3]),dict(ad='Jump back in',kartlar=[kart('album',i+3,ALB[i%4] if i<4 else AD[i],SES[i%6]) for i in range(9)])],benim=False)
    if 'artist' in u:return dict(tur='artist',uri=u,tip='Verified Artist' if DIL=='en' else 'Onaylanmış Sanatçı',onayli=True,afis='',benzer=[kart('artist',i,SES[i],'Artist') for i in range(1,6)],ad=SES[0],alt='1,204,511 monthly listeners' if DIL=='en' else '1.204.511 aylık dinleyici',kapak=kapak(3),sarkilar=[sarki(i) for i in range(10)],kartlar=[kart('album',i,ALB[i],str(2023+i%3)) for i in range(4)],benim=False)
    return dict(tur='playlist',uri=u,tip='Playlist' if DIL=='en' else 'Çalma listesi',aciklama='',ad='Rainy Day Tapes',alt='me • 32 songs, 1 h 48 min' if DIL=='en' else 'ben • 32 şarkı, 1 sa. 48 dk.',kapak=kapak(0),sarkilar=[sarki(i) for i in range(32)],kartlar=[],benim=True)
s=Sahte();s.sarki.update(sarki(1),konum=31000,caliyor=False,baglam='spotify:playlist:0',begenildi=True)
s.cevap=dict(kitaplik=[dict(tur='begenilen',uri='spotify:collection',ad='Liked Songs' if DIL=='en' else 'Beğenilen Şarkılar',alt='',kapak='',benim=False)]+[dict(k,alt='me',benim=True) for k in MIX]+[kart('artist',9,SES[0],'Artist')],ac=ac,
    ara=lambda q,*a:dict(enIyi=dict(kart('artist',3,SES[0],'Artist')),tur='arama',uri='',ad='“'+q+'”',alt='',kapak='',sarkilar=[sarki(i) for i in range(4,12)],kartlar=MIX,benim=False),sira=[sarki(i) for i in range(2,14)],soz=dict(zamanli=True,satirlar=[dict(t=a,y=b) for a,b,_ in soz()]),edit=edit,renk=lambda u,*a:R[int(u.split('/k')[-1][0])][1] if '/k' in u else '#5038a0',
    sanatci=dict(uri='spotify:artist:1',ad=SES[1],bio='Two friends, one tape recorder and a very patient neighbour.',dinleyici='482,113 monthly listeners' if DIL=='en' else '482.113 aylık dinleyici',kapak=kapak(4)))
m=M('mir-goruntu',ek={**s.ek,'MIRILTI_DIL':DIL,'MIRILTI_YAZI':os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/yazitipi'},boy=(1500,900));m.bekle('Kopru.hazir',8);m.bekle('!yukleniyor&&sayfa.tur==="ana"',6);time.sleep(1.6)
def foto(a):print(a,m.yolla(f'foto {F}/{a}.png'),flush=True)
m.js('if(sagPanel!=="calan")panel("calan")');time.sleep(1.2);foto('home')
m.js('ac("spotify:playlist:0")');m.bekle('sayfa.tur==="playlist"',5);m.js('panel("soz")');time.sleep(1.4);foto('playlist')
m.js('ac("spotify:artist:0")');m.bekle('sayfa.tur==="artist"',5);m.js('panel("sira")');time.sleep(1.4);foto('artist')
m.js('ara("cats")') if 'HATA' not in m.js('typeof ara') else None;time.sleep(1.4);foto('search')
m.js('ac("ana")');m.js('ayarlar.visible=true');time.sleep(1);foto('settings');m.js('ayarlar.visible=false')
m.js('panel("sira")');m.js('Kopru.ayarYaz("editTamEkran",false)');m.js('editDegis()');m.js('width=1600');m.js('height=900');P='editY.item.'
print('sahne',m.bekle(f'editAcik&&!!editY.item&&!!{P}on&&{P}on.acilma>=1',12))
for n,(w,t) in enumerate((('yildiz',26.2),('manga',30.6),('neon',34.8),('defter',38.8),('yagmur',22.4),('kolaj',30.8),('deniz',39),('retro',26.4))):
    d=dict(sarki([4,2,6,5,1,3,9,7][n]),konum=1000,an=int(time.time()*1000),caliyor=False,ses=.6,tekrar=0);m.yolla('durum '+json.dumps(d,ensure_ascii=False));m.bekle(f'{P}on.sarki.uri===durum.uri&&{P}on.acilma>=1',8);m.js(f'{P}temaSec("{w}")');m.bekle(f'{P}on.tema.ad==="{w}"&&{P}on.acilma>=1&&!{P}gecBekle',8);d.update(konum=int(t*1000),an=int(time.time()*1000));m.yolla('durum '+json.dumps(d,ensure_ascii=False));time.sleep(2.2);foto('lyrics-'+w)
print(m.bitir()[-5:])
