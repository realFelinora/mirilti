"""Mırıltı test sürücüsü: ekran dışı bir kopya açar, soketle sürer."""
import atexit,os,socket,subprocess,sys,time
class M:
    def __init__(s,ad='mirilti-deney',platform='offscreen',boy=None,ek=None):
        e=dict(os.environ,MIRILTI_TEST=ad,QT_QPA_PLATFORM=platform,QT_FORCE_STDERR_LOGGING='1',QT_QUICK_BACKEND='rhi',QSG_RHI_BACKEND='opengl',**(ek or {}));s.g=open(f'/tmp/{ad}.log','w')
        s.p=subprocess.Popen([os.environ.get('MIRILTI_IKILI') or os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'build','mirilti')],env=e,stderr=s.g,stdout=s.g);s.ad=ad;s.s=None;atexit.register(s.p.kill)
        for _ in range(int(os.environ.get("MIR_DENEME","200"))):
            try:s.s=socket.socket(socket.AF_UNIX);s.s.connect('/tmp/'+ad);break
            except OSError:time.sleep(.1)
        s.s.settimeout(12);s.f=s.s.makefile('r')
        if boy:s.js(f'width={boy[0]}');s.js(f'height={boy[1]}')
    def yolla(s,m):s.s.sendall((m+'\n').encode());return s.f.readline().strip()
    def js(s,x):return s.yolla('js '+x)
    def bekle(s,x,sure=10):
        t=time.time()
        while time.time()-t<sure:
            if s.js(x)=='true':return round(time.time()-t,2)
            time.sleep(.05)
        return None
    def bitir(s):
        s.p.terminate();s.p.wait(5);s.g.close();return [l for l in open(f'/tmp/{s.ad}.log').read().split('\n') if l and 'portal' not in l]
