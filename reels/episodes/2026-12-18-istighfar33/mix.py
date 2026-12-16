# Builds vo.mp3 (3 takes cycled, 1 rep / P s) and the full mix with per-rep SFX. Writes episode reps to reps.json.
import subprocess, numpy as np, json, sys
SR=48000; P=3.6; LEAD=0.4; N=33
RAW=sys.argv[1]  # ist2_raw.mp3
SOFT='--soft' in sys.argv; UNTIL=float(sys.argv[sys.argv.index('--until')+1]) if '--until' in sys.argv else None
def load(f,ss=None,t=None,rate=1.0):
    cmd=['ffmpeg','-v','quiet']+(['-ss',str(ss)] if ss is not None else [])+(['-t',str(t)] if t else [])+['-i',f]
    af=f'asetrate={int(SR*rate)},aresample={SR}' if rate!=1 else 'anull'
    cmd+=['-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(cmd,capture_output=True).stdout,np.float32).copy()
def fade(x,fi=0.01,fo=0.08):
    n=len(x); a=int(fi*SR); b=int(fo*SR)
    if a: x[:a]*=np.linspace(0,1,a)
    if b: x[-b:]*=np.linspace(1,0,b)
    return x
takes=[fade(load(RAW,0.00,2.85)),fade(load(RAW,3.60,2.85)),fade(load(RAW,7.12,2.85))]
LAST=LEAD+(N-1)*P+2.73; OUT0=LAST+0.9; OUT1=OUT0+6.5; TOTAL=OUT1+4.5
L=int((TOTAL+0.2)*SR)
vo=np.zeros(L,np.float32); fx=np.zeros(L,np.float32); bed=np.zeros(L,np.float32)
def put(buf,x,t,g=1.0):
    i=int(t*SR); j=min(L,i+len(x)); 
    if i<L: buf[i:j]+=x[:j-i]*g
reps=[]
for k in range(N):
    t0=LEAD+k*P; put(vo,takes[k%3],t0); reps.append({'s':round(k*P+0.09,3),'e':round(k*P+2.73,3)})
db=lambda d:10**(d/20)
tink=[fade(load('sfx/fs-198385.mp3',0,0.9,r),0.002,0.3) for r in (1.0,0.89,1.12)]
shim=fade(load('sfx/fs-361704.mp3',0.5,2.8),0.15,1.2)
chime=fade(load('sfx/fs-398661.mp3',0,1.32),0.003,0.3)
rng=np.random.default_rng(3)
def whomp():  # soft flame flare: lowpassed noise swell
    n=int(0.7*SR); x=rng.standard_normal(n).astype(np.float32)
    y=np.zeros_like(x); a=0.02
    for i in range(1,n): y[i]=y[i-1]+a*(x[i]-y[i-1])
    env=np.sin(np.linspace(0,np.pi,n))**2; return y*env/ (np.abs(y).max()+1e-9)
wh=whomp()
def lp(x,a):
    y=np.zeros_like(x); 
    for i in range(1,len(x)): y[i]=y[i-1]+a*(x[i]-y[i-1])
    return y
def bell(f,dur=3.2):  # warm soft bell: sine partials, gentle attack, long decay
    tt=np.arange(int(dur*SR))/SR; x=np.zeros_like(tt)
    for r,a,dk in ((1,1,1.6),(2.0,.35,1.0),(3.01,.12,.6),(0.5,.25,2.2)):
        x+=a*np.sin(2*np.pi*f*r*tt)*np.exp(-tt/dk)
    att=np.clip(tt/0.035,0,1); return (x*att/np.abs(x).max()).astype(np.float32)
def reverb(x,sec=3.0,mix=.35):
    n=int(sec*SR); ir=rng.standard_normal(n).astype(np.float32)*np.exp(-np.arange(n)/SR/0.7).astype(np.float32)
    ir=lp(ir,0.08); ir/=np.sqrt((ir**2).sum())
    from numpy.fft import rfft,irfft
    m=len(x)+n; F=1<<(m-1).bit_length(); w=irfft(rfft(x,F)*rfft(ir,F),F)[:len(x)].astype(np.float32)
    return x*(1-mix)+w*mix*1.4
if SOFT:
    notes=[392.0,440.0,329.6,293.7]   # G A E D — pentatonic, calm
    bells=[bell(f) for f in notes]; lowbell=bell(196.0,5.0)
    shs=lp(shim.copy(),0.25)
    tt=np.arange(int(0.9*SR))/SR; fq=58*np.exp(-tt*0.6)   # soft felt pulse, non-musical
    thum=(np.sin(2*np.pi*np.cumsum(fq)/SR)*np.clip(tt/0.04,0,1)*np.exp(-tt/0.28)).astype(np.float32)
    for k in range(N):
        e=LEAD+reps[k]['e']; mile=(k+1)%11==0
        put(fx,thum,e+0.03,db(-29 if not mile else -25))
        put(fx,shs,e+0.08,db(-31 if not mile else -26))
    fx=reverb(fx,2.4,.35)
for k in (range(N) if not SOFT else []):
    e=LEAD+reps[k]['e']; mile=(k+1)%11==0
    put(fx,tink[k%3],e+0.02,db(-15 if not mile else -12))
    put(fx,shim,e+0.05,db(-21 if not mile else -15))
    put(fx,wh,e-0.05,db(-24))
    if mile: put(fx,chime,e+0.05,db(-13))
    # soft air swell into each repetition
    put(fx,wh[::-1].copy(),LEAD+k*P-0.35,db(-30))
# beds
t=np.arange(L)/SR
drone=(np.sin(2*np.pi*49*t)+0.5*np.sin(2*np.pi*98*t))*(0.8+0.2*np.sin(2*np.pi*0.1*t))
bed+=drone.astype(np.float32)*db(-31 if not SOFT else -34)
if False:
    pad=sum(a*np.sin(2*np.pi*f*t+ph) for f,a,ph in ((98,1,0),(146.8,.6,1),(196,.5,2),(246.9,.25,3)))*(0.75+0.25*np.sin(2*np.pi*0.05*t))
    bed+=lp(pad.astype(np.float32),0.05)*db(-30)*np.clip(t/4,0,1)
cand=load('sfx/fs-651861.mp3'); cand=np.tile(cand,int(np.ceil(L/len(cand))))[:L]
bed+=cand*db(-8)*np.clip(t/3,0,1)*(0 if SOFT else 1)          # candle wick crackle (source is quiet)
bowl=load('sfx/fs-48325.mp3'); bowl=np.tile(bowl,int(np.ceil(L/len(bowl))))[:L]
bowlg=db(-34)+ (db(-24)-db(-34))*np.clip((t-OUT0)/2,0,1)
bed+=bowl*bowlg*(0 if SOFT else 1)
birds=load('sfx/fs-624015.mp3'); bb=np.zeros(L,np.float32); put(bb,birds,TOTAL-len(birds)/SR if len(birds)/SR<45 else TOTAL-45)
bed+=bb*db(-22)*np.clip((t-(LAST-35))/20,0,1)
sw=load('sfx/fs-521052.mp3'); put(fx,fade(sw,0.01,0.4),OUT0-0.4,db(-20)); put(fx,fade(sw,0.01,0.4),OUT1-0.4,db(-22))
# duck beds under voice
env=np.abs(vo); k=int(0.05*SR); env=np.convolve(env,np.ones(k)/k,'same')
duck=1-0.45*np.clip(env/0.05,0,1)
mix=vo*db(0)+fx+bed*duck
fend=int(1.5*SR); mix[-fend:]*=np.linspace(1,0,fend)
if UNTIL: mix=mix[:int(UNTIL*SR)]; mix[-int(1.5*SR):]*=np.linspace(1,0,int(1.5*SR))
for name,x in (('vo_only.wav',vo),('mix_soft.wav' if SOFT else 'mix_raw.wav',mix)):
    subprocess.run(['ffmpeg','-v','quiet','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-ac','2',name],input=x.astype(np.float32).tobytes())
json.dump(reps,open('reps.json','w'))
print('TOTAL',round(TOTAL,2),'LAST',round(LAST,2))
