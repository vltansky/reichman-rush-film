"""Signal, an original score and location mix. Times below are edit seconds."""
from pathlib import Path
from subprocess import check_output
import numpy as np
from scipy import signal
from scipy.io.wavfile import write

R = 48000
N = 30*R
rng = np.random.default_rng(9901)
music, fx = (np.zeros((N,2), 'f') for i in range(2))
tau = 2*np.pi
def seconds(d):
    return np.arange(round(R*d))/R

def place(bus,start,x,gain,pan=0):
    i = round(R*start)
    if i>=N: return
    v = x[:N-i]
    if v.ndim==1: v = v[:,None]
    bus[i:i+len(v)] += v*gain*np.sqrt([1-pan,1+pan])

def curve(t,*pts):
    x,y=zip(*pts)
    return np.interp(t,x,y)

def filter_audio(x,hz,kind='lowpass',n=2):
    return signal.sosfilt(signal.butter(n,hz,kind,fs=R,output='sos'),x,axis=0)

def air(d,lo,hi):
    v=filter_audio(rng.normal(size=round(d*R)),[lo,hi],'bandpass')
    return v/np.std(v)

def note(n):
    return 440*2**((n-69)/12)

# The acoustic piano is pitched from the nearest recorded key. Trim leading silence
# gently so the hammer and camera cues land together without cutting the attack.
library={}
for f in sorted(Path('music').glob('*.mp3')):
    key=(int(f.stem[-1])+1)*12+dict(C=0,Ds=3,Fs=6,A=9)[f.stem[:-1]]
    raw=check_output(['ffmpeg','-loglevel','error','-i',str(f),'-ar',str(R),'-ac','2','-f','f32le','-'])
    v=np.frombuffer(raw,'<f4').reshape(-1,2)
    v=v[max(0,np.argmax(np.max(abs(v),axis=1)>.004)-240):]
    library[key]=v/np.max(abs(v))

def piano(at,k,gain,d=3.72):
    key=min(library,key=lambda s:abs(s-k))
    v=library[key]
    t=seconds(d)
    x=t*R*2**((k-key)/12)
    data=np.stack([np.interp(x,np.arange(len(v)),s,right=0) for s in v.T],axis=1)
    env=np.minimum(1,t/.002)*np.minimum(1,(d-t)/min(.87,d*.61))**1.6
    place(music,at,data*env[:,None],gain,.23*np.tanh((k-60)/20))

def chirp(at,base,pan,gain):
    for i in range(rng.integers(2,5)):
        d=rng.uniform(.082,.23)
        t=seconds(d)
        p=base*rng.uniform(.8,1.2)
        f=p*(.9+.29*np.sin(3.9*t/d-.43)+.042*np.sin(74*t))
        x=tau*np.cumsum(f)/R
        y=(np.sin(x)+.124*np.sin(2*x))*np.sin(np.pi*t/d)**1.55
        place(fx,at,y,gain*rng.uniform(.58,1.3),pan)
        at+=d+rng.uniform(.047,.11)

# A new 12-bar cue around the game radio's A F C G roots and syncopation.
# One beat fits 15 video frames. Each sixteenth-note offset uses sample time.
beat=15/24
step=beat/4
T=seconds(30)
def hit(at,vec,gain,pan=0):
    place(music,at,vec,gain,pan)

def shimmer(at,n,d,gain,pan):
    t=seconds(d)
    f=note(n)
    p=tau*f*t
    x=np.zeros_like(t)
    for h,g in [(1,1),(2,.37),(3.01,.21),(4.005,.14),(6.02,.06)]:
        x+=g*np.exp(-t*(2.85+h*1.25))*np.sin(p*h+.77*np.exp(-34*t)*np.sin(p*2.005))
    x*=np.minimum(1,t/.003)*np.minimum(1,(d-t)/.11)
    hit(at,x,gain,pan)
    # A dotted eighth echoes between the stereo channels.
    for j,g in [(3,.28),(6,.125),(9,.056)]:
        hit(at+step*j,x,g*gain,(-1)**(j//3)*.65)

def synth(at,notes,d,amp):
    t=seconds(d)
    for side in [-1,1]:
        v=np.zeros(len(t))
        for n in notes:
            f=note(n)
            phi=tau*f*t*(1+.0017*side)+rng.random()*6+.14*np.sin(4*t)
            for h in range(1,8):
                v+=np.sin(h*phi)*np.exp(-1.6*t*(h-1))/h**1.24
        env=np.minimum(1,t/.085)*np.minimum(1,(d-t)/.65)**1.7
        hit(at,v*env,amp,side*.83)

def pulse(at,n,d,g):
    t=seconds(d)
    p=tau*note(n)*t+.38*(1-np.exp(-63*t))
    env=np.minimum(1,t/.013)*np.minimum(1,(d-t)/.062)*np.exp(-1.72*t)
    v=np.sin(p)+.34*np.sin(p*2)+np.exp(-9*t)*(.29*np.sin(3*p)+.11*np.sin(5*p))
    hit(at,env*np.tanh(v*1.32),g)

def kick(at,g):
    t=seconds(.48)
    body=np.sin(tau*(49*t+2.3*(1-np.exp(-39*t))+.32*(1-np.exp(-336*t))))
    x=1.15*body*np.exp(-10.5*t)+.16*air(.48,1200,4600)*np.exp(-236*t)
    hit(at,np.tanh(1.44*x)*np.minimum(1,t/.00075)*np.minimum(1,(.48-t)/.03),g)

def snap(at,g):
    t=seconds(.31)
    v=np.sin(tau*(177*t+.49*(1-np.exp(-120*t))))*np.exp(-32*t)
    hit(at,v,g*.52)
    for side in (-1,1):
        p=air(.31,820,9120)
        env=np.exp(-18*t)*.34
        for j in [0,.009,.019]:env+=np.exp(-209*abs(t-j))*.73
        hit(at+.003*side,p*env*np.minimum(1,t/.001),g*.46,side*.66)
def hat(at,g,pan,d=.092):
    t=seconds(d)
    x=air(d,6600,15600)+.21*air(d,3730,5700)
    hit(at,x*np.exp(-5*t/d)*np.minimum(1,t/.0025),g,pan)

# The fifth bar drops the drums away for the correction. Bring in the full
# bass and stereo lead with the first coloured buildings on the downbeat.
roots=[33,29,36,31,29,33,29,36,31,33,29,36]
harmony={33:[52,55,59,60,64],29:[48,52,55,57,60],36:[48,55,59,62,64],31:[50,55,57,59,62]}
motif=[(1,76),(6,81),(9,79),(13,74)]
for b,n in enumerate(roots):
    start=b*2.5
    chord=harmony[n]
    drop=b in [4,11]
    strong=5<=b<=10
    synth(start,chord,3.34,.034 if strong else .026)
    for i,key in enumerate(chord[1:]):
        piano(start+.008*i,key,.083 if b!=11 else .14,2.92)
    if b in [0,2,5,7,9]:
        for j,key in motif:
            shimmer(start+j*step,key if b!=2 else key-12,1.31,.119 if strong else .101,(j-8)/21)
    elif b in [1,3,6,8,10]:
        for j,key in ([(0,72),(3,76),(10,69)] if n==29 else [(0,71),(3,74),(7,76),(14,67)]):
            shimmer(start+j*step,key,1.43,.108,.29-j/22)
    elif b==11:
        piano(start,48,.21,2.5)
        shimmer(start,72,2.42,.142,0)
        shimmer(start+.025,79,2.35,.066,-.23)
    if b==4:
        for j,key in enumerate([57,60,64,67,69,72,76,79]):
            shimmer(start+j*2*step,key,1.3,.051+.009*j,(-1)**j*.48)
    if drop:
        pulse(start,n,1.4,.22)
        kick(start,.31)
        continue
    for j in [0,3,7,8,11,14]:
        if b<3 and j not in [0,7,11]:continue
        if b==10 and j>=11:continue
        pulse(start+j*step,n+(7 if j==7 else 0),(.151 if j==7 else .28 if j in [3,11,14] else .42),.192 if strong else .144)
    for j in ([0,4,8,12] if strong and b not in [8,10] else [0,6,10] if b else [0,10]):
        kick(start+j*step,.421 if strong else .304)
    if b:
        for j in [4,12]:
            snap(start+j*step+.011,.196 if strong else .153)
        for j in [2,6,10,14]:
            hat(start+step*j+.008,.036 if strong else .023,(-1)**(j//4)*.36,.176 if j in [6,14] else .089)
    if strong:
        for j in [1,3,5,7,9,11,13,15]:
            hat(start+j*step+.023,rng.uniform(.008,.022),np.sin(j)*.58,.064)
        for j in [2,10]:
            for key in chord[2:]:
                shimmer(start+j*step,key,.42,.038,-.34)
    if b==10:
        for j in [13,14,15]:snap(start+j*step,.063+(j-13)*.022)
# A little room tone connects the digital study to the outdoor walk.
for side in (-1,1):
    gust=curve(T,*list(enumerate(rng.uniform(.45,1,31))))
    place(fx,0,(air(30,110,430)*.012+air(30,1800,7500)*.004)*gust,1,side*.91)
for a in [.48,20.93,23.12,25.83,28.1]:
    chirp(a,rng.uniform(1840,2570),rng.uniform(-.8,.8),.006)
for a,count in [(2.69,7),(3.56,1),(5.14,6),(5.96,1),(7.65,2),(11.45,3),(17.32,2),(25.12,3)]:
    for j in range(count):
        t=seconds(.07)
        key=air(.07,550,4100)*np.exp(-110*t)+np.sin(tau*1123*t)*np.exp(-180*t)
        place(fx,a,key,.061,rng.uniform(-.3,.3))
        a+=rng.uniform(.077,.126)
for a,d,gain in [(2.15,.51,.013),(4.79,.48,.009),(7.21,1.41,.016),(9.44,1,.014),(10.38,2.36,.024),(12.84,2.91,.019),(17.21,1.16,.017),(19.94,1.84,.009),(22.23,.53,.01),(26.51,1.38,.02)]:
    t=seconds(d)
    pulseEnv=np.sin(np.pi*t/d)**2
    layer=air(d,98,330)*.68+air(d,530,2080)*.36
    for side in [-1,1]:
        place(fx,a,pulseEnv*layer*(.63+side*(t/d-.5)),gain,side*.82)
for i in range(10):
    t=seconds(.68)
    place(fx,22.41+i*.236,air(.68,380,2440)*np.sin(19*t+i)**4*np.sin(t*np.pi/.68)**2,.012,.52)
for at,k in [(3.53,81),(5.95,76),(13.3,81),(18.28,84),(26.71,81),(26.87,84),(27.02,88)]:
    shimmer(at,k,.8,.061,.31)
music=filter_audio(music,[28,16000],'bandpass')
for bus,decay,amp in [(music,1.9,.22),(fx,.71,.137)]:
    for side in [0,1]:
        t=seconds(decay)
        h=air(decay,220,7500)*np.exp(-5*t/decay)
        h[:1170]=0
        h/=np.linalg.norm(h)
        bus[:,side]+=amp*signal.oaconvolve(bus[:,side],h)[:N]
mix=music+fx
mix*=np.minimum(1,np.minimum(T/.026,(30-T)/.72))[:,None]
mix=np.tanh(1.92*mix)
mix*=min(.83/np.max(abs(mix)),.158/np.std(mix))
write('mix.wav',R,(32767*mix).astype('<i2'))
print('Stereo RMS',20*np.log10(np.sqrt(np.mean(mix**2,axis=0))))
