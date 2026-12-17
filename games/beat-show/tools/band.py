"""Original instrumental stems for the stage. No soundfont or prerecorded loops.
Optional rebuild with Python, NumPy, SciPy and FFmpeg (libmp3lame).
The score is in quarter notes. The performer and the four-key charts use the
same swing function and share an explicit first downbeat at four beats.
"""
from pathlib import Path
import json, math, subprocess, sys
from functools import lru_cache
import numpy as np
from scipy import signal as dsp

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "music"
OUT.mkdir(exist_ok=True, parents=True)
RATE = 44100
TAU = 2 * np.pi
# A through D are written call, response, bridge and hook. Each cell gives a
# start (sixteenths), melodic degree (diatonic, octave-neutral), optional length.
# Each title has its own written harmony, bass rhythm, lead and percussion.
BOOK = [
    dict(id="cherry", bpm=100, key=60, feel="pop", lead="pluck", hook="shine",
        chords=[[1,6,4,5],[3,6,2,5],[4,5,3,6],[4,5,1,1]],
        form="ABCBAD", changes=[4,16], swing=.0, melodies=[
        "0:5:3 4:3 6:5 8:6:3 12:5 14:3 | 0:1:5 6:2 8:3 11:5 14:6 | 0:4:3 4:6 6:8 8:9:3 12:8 14:6 | 0:5:6 8:2 10:3 12:5:3",
        "0:3:3 3:5 6:7 8:10:4 14:8 | 0:6:3 4:3 6:5 8:8:3 12:6 14:5 | 0:4 3:6 6:9:4 12:10 14:9 | 0:7:4 6:5 8:7 10:8 12:9:3",
        "0:8:6 8:6 10:8 12:9 | 0:7:5 6:5 8:2:4 14:3 | 0:5:7 8:7 12:8 14:7 | 0:6:6 8:3 10:6 12:8 14:9",
        "0:10:4 4:8 6:6 8:8:4 14:9 | 0:7:4 6:5 8:2 10:5 12:7 14:9 | 0:8:4 6:5 8:6 10:5 12:3 | 0:8:12"]),
    dict(id="soda", bpm=112, key=62, feel="funk", lead="marimba", hook="brass",
        chords=[[4,3,2,5],[1,6,2,5],[4,5,3,6],[2,5,1,1]],
        form="ABACBAD", changes=[8,16], swing=.045, melodies=[
        "0:6 3:8 6:9 10:8:3 14:6 | 2:5:3 6:3 8:7 11:5 14:3 | 0:4 3:6:3 7:8 10:6 14:4 | 0:2:4 6:5 10:7:3 14:9",
        "0:10:3 4:8 6:5 10:3 14:5 | 0:6 3:8 6:10:4 12:8 14:6 | 0:9:3 4:6 7:4 10:6 14:4 | 0:5:4 6:7:4 12:5 14:3",
        "0:4:3 6:6 8:8:5 14:6 | 0:7:3 6:5:4 10:7 14:9 | 0:10:3 6:7 10:5:3 14:3 | 0:6:5 6:5 8:6 11:8 14:10",
        "0:9:3 3:6 6:4:3 10:6 14:9 | 0:7 3:9:3 6:7 10:5:3 14:7 | 0:8:4 6:5 8:6 11:5 14:3 | 0:1:3 3:3 6:5 8:8:6"]),
    dict(id="luna", bpm=92, key=58, feel="sway", lead="box", hook="flute",
        chords=[[1,3,4,1],[6,2,5,1],[4,3,2,5],[2,5,1,1]],
        form="ABCBD", changes=[4,12], swing=1/6, melodies=[
        "0:3:4 4:5 6:8 8:10:5 14:9 | 0:7:6 8:5:3 12:3:3 | 0:4:3 4:6 6:8 8:9:4 12:6:3 | 0:5:8 10:3 12:2:3",
        "0:1:4 4:3 6:6 8:8:5 14:7 | 0:6:7 8:4:3 12:2:3 | 0:5:3 4:7 6:9 8:10:3 12:9:3 | 0:8:7 8:5:3 12:3:3",
        "0:6:6 8:8:4 12:9 | 0:10:7 8:7 10:8 12:10 | 0:9:7 8:6:4 12:4:3 | 0:5:5 6:2 8:5:3 12:7:3",
        "0:9:6 8:4:3 12:6:3 | 0:5:4 4:7 6:9 8:12:4 12:9:3 | 0:8:8 8:5 10:3 12:2:3 | 0:1:12"]),
    dict(id="koi", bpm=120, key=60, feel="lantern", lead="silk", hook="flute",
        chords=[[6,5,4,1],[2,6,5,1],[4,1,2,5],[6,5,1,1]],
        form="ABACBBD", changes=[8,20], swing=0., melodies=[
        "0:6:3 4:8 6:9 8:10:4 12:9 14:8 | 0:5:4 6:3 8:5 10:6 12:5:4 | 0:6:3 3:8 6:6 8:5:3 12:3 14:2 | 0:3:6 8:2 10:3 12:5 14:6",
        "0:9:4 4:8 6:6 8:8:3 12:9:3 | 0:10:3 4:9 6:8 8:6:4 14:3 | 0:5:3 4:6 6:8 8:9 10:8 12:6 14:5 | 0:3:6 8:5:4 12:8:3",
        "0:8:4 4:6 8:5:3 12:6 14:8 | 0:10:6 8:8 10:9 12:10:4 | 0:9:4 4:6:4 8:4 10:5 12:6:3 | 0:5:4 4:2 8:3 10:5 12:6 14:8",
        "0:10:3 4:9 6:8 8:6:4 12:3:3 | 0:5 2:6 4:8 6:9 8:5:3 12:6:3 | 0:8:5 6:5 8:3 10:2 12:3 14:5 | 0:8:10"]),
    dict(id="snow", bpm=126, key=65, feel="chimes", lead="chime", hook="reed",
        chords=[[1,4,5,1],[6,3,4,5],[4,3,2,5],[4,5,1,1]],
        form="ABBCABD", changes=[4,16], swing=.08, melodies=[
        "0:3:3 4:5 6:3 8:1:3 12:3:3 | 0:4 2:6 4:4 6:6 8:8:5 14:6 | 0:5:3 4:2 6:3 8:5:4 12:7:3 | 0:8:5 6:7 8:5 10:3 12:1:3",
        "0:6:3 4:8 6:6 8:3:3 12:6:3 | 0:7:4 4:10:4 8:7:3 12:5:3 | 0:6:3 4:8 6:9 8:10:4 12:8:3 | 0:9:6 8:7:4 12:5:3",
        "0:4:6 8:6:3 12:8 | 0:10:4 4:7:4 8:5:5 14:3 | 0:4:5 6:6 8:9:4 12:8:3 | 0:7:7 8:5 10:7 12:9 14:10",
        "0:11:3 4:8 6:6 8:8:5 14:6 | 0:5:3 4:7 6:9 8:12:3 12:9:3 | 0:10:4 4:8:3 8:5 10:3 12:5 14:7 | 0:8:10"]),
    dict(id="neon", bpm=138, key=59, feel="disco", lead="pulse", hook="shine",
        chords=[[6,4,1,5],[6,4,3,5],[2,3,4,5],[4,5,6,6]],
        form="AABCBABD", changes=[8,20], swing=0., melodies=[
        "0:6:3 4:3 6:6 8:8:3 11:9 14:10 | 0:11:4 6:10 8:8:4 14:6 | 0:5 2:8 4:10 6:8 8:5:3 12:3 14:5 | 0:7:3 3:9 6:7 8:5:5 14:3",
        "0:10:3 3:10 6:8 8:13:3 12:10 14:8 | 0:11:3 3:11 6:8 8:6:4 14:8 | 0:10:3 3:10 6:7 8:5:3 12:7 14:8 | 0:9:5 6:7 8:5 10:7 12:8 14:9",
        "0:9:6 8:6:6 | 0:10:7 8:7:4 12:5:3 | 0:8:4 4:6:4 8:4 10:6 12:8:4 | 0:9:3 4:5:4 8:7 10:8 12:9 14:10",
        "0:8:3 3:11 6:8 8:6 10:8 12:11:3 | 0:9:3 3:12 6:9 8:7 10:9 12:12:3 | 0:13:5 6:10 8:8 10:6 12:8 14:10 | 0:6:10"]),
]
# On the last record, six hooks trade places in the same tempo, with a new coda.
BOOK.append(dict(id="finale", bpm=128, key=60, feel="disco", lead="pulse", hook="shine",
    form="ABABABABABABAD", changes=[8,16,24,32,40,48], swing=0.,
    chords=BOOK[0]["chords"],melodies=BOOK[0]["melodies"]))


def wave(phase):
    return np.sin(TAU*phase)


def envelope(t, d, att=.004, rel=.06):
    return np.minimum(1., t/att)*np.exp(-np.maximum(0,t-d)/rel)


def filt(samples, f, kind="lowpass", n=2):
    return dsp.sosfilt(dsp.butter(n,f,kind,fs=RATE,output="sos"),samples)


@lru_cache(maxsize=300)
def voice(kind, note, duration):
    """Pitched one-shots with their own attack, decay, partials and articulation."""
    d=duration/1000
    f=440*2**((note-69)/12)
    t=np.arange(round((d+(.92 if kind in ('box','chime','keys','pad') else .38))*RATE))/RATE
    p=f*t
    hit=np.exp(-48*t)
    if kind=="bass":
        q=p+.10*(1-np.exp(-t*100))
        out=.84*wave(q)+.32*wave(q*2)+.11*wave(q*3)
        out+=.17*hit*wave(5*p)
        out=np.tanh(out*1.5)*envelope(t,d,.005,.033)*(.61+.39*np.exp(-t*6))
    elif kind in ("box","marimba","chime","pluck","keys"):
        env=envelope(t,d,.0028,.18)
        if kind=="keys":
            q=p+.00068*wave(t*4.9)*f/4
            out=.92*wave(q+.077*wave(q*2)*np.exp(-4*t))+.17*wave(2.002*q)
            out+=.07*wave(p*7.01)*np.exp(-t*13)
            out*=env*np.exp(-t*1.55)
        elif kind=="pluck":
            q=p+.06*(1-np.exp(-t*90))
            out=wave(q+.19*wave(2*q)*np.exp(-t*14))+.32*wave(q*2.003)*np.exp(-t*5)
            out*=np.exp(-t*3.75)*envelope(t,d,.003,.06)
        else:
            partials={
                "box":[(1,1,1.6),(2,.23,2.9),(2.988,.16,5.9),(5.43,.12,9),(8.22,.045,11)],
                "chime":[(1,1,2.4),(2.001,.19,3),(3,.16,4.8),(4.09,.08,7.2),(6.43,.06,8)],
                "marimba":[(1,1,6.3),(2,.19,12),(3.98,.32,19),(9.16,.09,42)],
            }[kind]
            out=sum(v*wave(k*p)*np.exp(-r*t) for k,v,r in partials)*env
    elif kind in ("brass","flute","reed","shine","pulse","pad"):
        q=p-.013*f*(1-np.exp(-t*25))*(.20 if kind=="brass" else .042)
        q+=wave(5.5*t)*min(.11,.00017*f)*np.minimum(t*3,1)
        if kind=="pad":
            out=sum((wave(q*r)+.26*wave(2*q*r)+.12*wave(3*q*r))/3 for r in [.996,1,1.005])
            out*=envelope(t,d,.128,.25)
        elif kind=="flute":
            out=wave(q+.024*wave(q))+.09*wave(q*2)+.052*wave(q*3)
            breath=np.random.default_rng(note).normal(size=t.size)*.04
            out+=filt(breath,[f*1.6,f*3.3],"bandpass")
            out*=envelope(t,d,.026,.071)*(.94+.06*wave(t*5))
        elif kind=="reed":
            out=wave(q)+.11*wave(2*q)+.34*wave(q*3)*np.exp(-t*1.1)+.085*wave(q*5)
            out*=envelope(t,d,.014,.05)
        elif kind=="brass":
            out=wave(q)+.36*wave(q*2)+.26*wave(q*3)+.18*wave(q*4)
            out=np.tanh(out*1.15)*envelope(t,d,.018,.042)*(.65+.35*np.exp(-4*t))
        else:
            tone=lambda x:wave(x)+.175*wave(2*x)+.18*wave(3*x)+.07*wave(5*x)
            out=.56*tone(q)+.23*tone(q*1.005)+.26*tone(q*.996)
            if kind=="pulse":
                out+=.21*wave(q*3)*np.exp(-t*4)+.1*wave(q*5)*np.exp(-t*7)
            else:
                out+=.21*wave(2*q+.067*wave(4*q)*np.exp(-t*12))
            out*=envelope(t,d,.009,.072)*(.62+.38*np.exp(-2.9*t))
    elif kind in ("chop","silk"):
        # Two slightly detuned courses, with finger damping and pitch scoop.
        silk=kind=="silk"
        q=p-(.002 if silk else .00031)*f*(1-np.exp(-t*80))
        q+=.052*wave(6*t)*np.minimum(t*2.,1)
        out=0.
        for k in range(1,12):
            if f*k>15000:break
            a=math.sin(.24*math.pi*k)/k**.79
            z=q*k*(1+.000045*k*k)
            out+=a*(.55*wave(z)+.45*wave(z*1.004))*np.exp(-(2+k*1.68)*t)
        out*=envelope(t,d,.0025,.105 if silk else .023)
    else:
        raise KeyError(kind)
    out[-220:]*=np.linspace(1,0,220)
    return out.astype("float32")


@lru_cache(None)
def drum(name, v):
    gen=np.random.default_rng(103+v)
    t=np.arange(int(RATE*(1.55 if name in ("crash","rise") else .7)))/RATE
    n=gen.normal(size=t.size)
    if name=="kick":
        out=wave(48*t+2.65*(1-np.exp(-42*t))+.49*(1-np.exp(-260*t)))*np.exp(-t*8.8)
        out+=.12*wp(n,2000)*np.exp(-t*220)
        out=np.tanh(out*1.51)
    elif name=="snare":
        shell=wave(184*t+.54*(1-np.exp(-t*170)))*np.exp(-t*19)
        air=wp(n,1500)
        out=.66*shell+.34*air*np.exp(-t*14)
        out+=.24*filt(n,[660,3800],'bandpass')*np.exp(-t*10)
    elif name=="clap":
        out=filt(n,[890,6000],"bandpass")
        out*=.73*sum(np.where(t>x,np.exp(-np.maximum(0,t-x)*y),0) for x,y in [(0,130),(.012,120),(.021,145),(.031,18)])
    elif name=="bell":
        out=sum(wave(f*t+v*.1) for f in (2217,2478,3287,3670,4390,6200))*.22
        out=(out+.25*wp(n,5200))*np.exp(-t*15)
    elif name=="tom":
        out=wave((119-v*16)*t+.8*(1-np.exp(-t*100)))*np.exp(-t*10)
        out+=.12*filt(n,3400)*np.exp(-t*37)
    elif name=="wood":
        out=(wave(t*710)+.5*wave(t*1020)+.26*wave(t*2340))*np.exp(-t*47)
    else:
        ringing=sum(wave(f*t) for f in [6592,9128,8198,7951,11282,5730])*.062
        out=wp(n,6700)*.61+ringing
        if name=="rise":
            out=wp(n,1850)*.33*(t/t[-1])**2
        else:
            out*=np.exp(-t*{"hat":69,"open":16,"crash":3.9,"shake":32}[name])
    out*=np.minimum(1,t*830)*np.minimum(1,(t[-1]-t)*30)
    return out.astype("float32")


def wp(n,hz):
    return filt(n,hz,"highpass")


def emit(book):
    total=len(book["form"])*4
    beat=60./book["bpm"]
    swing=book["swing"]
    last=total*4+4
    length=round(RATE*(last*beat+1.65))
    bus=np.zeros((4,length,2),dtype="float32")
    attacks=[]
    gen=np.random.default_rng(book["bpm"]*23)
    def pulse(x):
        # Delay even eighths in swinging titles. The quarter beats never move.
        return x+min(x%1,1-x%1)*2*swing
    def put(row,audio,sec,level,pan=0.):
        i=round(sec*RATE)
        src=audio[:length-i]
        bus[row,i:i+len(src),0]+=src*(level*math.sqrt(1-pan))
        bus[row,i:i+len(src),1]+=src*(level*math.sqrt(1+pan))
    def kit(name,x,vol,pan=0.):
        put(0,drum(name,int(gen.integers(4))),pulse(x)*beat,vol,pan)
    def play(name,pitch,x,length,vol,pan=0.,row=1,time=0.):
        put(row,voice(name,pitch,round((pulse(x+length)-pulse(x))*beat*1000)),
            pulse(x)*beat+time,vol,pan)
    def pitch(deg):
        return book['key']+((deg-1)//7)*12+[0,2,4,5,7,9,11][(deg-1)%7]
    # A real four-tick lead-in so the very first note has room to travel.
    for x in range(4):
        kit('wood',x,.32 if not x else .19)
        kit('hat',x,.16)
    for bar in range(total):
        group=bar//4
        src=BOOK[min(5,bar//8)] if book["id"]=="finale" and bar<48 else book
        section=ord(book['form'][group])-65
        chord=src['chords'][section][bar%4]
        root=pitch(chord)
        bass=root-24 if root-24>=32 else root-12
        voicelead=[pitch(chord+i) for i in [0,2,4,6]]
        harmony=sorted(n-12 if n>=book['key']+9 else n for n in voicelead)
        feel=src["feel"]
        final=bar==total-1
        drop=section==2
        high=group>0 and section!=2
        accent=bar in book["changes"] or bar==0
        b=(bar+1)*4
        if accent or final:
            kit("crash",b,.245,.27)
            if b>8:
                put(0,drum("rise",1),b*beat-1.55,.195,-.16)
        # Chord voicings change register as the parts move.
        for k,n in enumerate(harmony):
            if final and n==voicelead[-1]:continue
            play("pad",n,b,3.8 if not final else 4.,.075 if high else .063,(k-1.5)*.36,2)
        if final:
            kicks=[0]
            stabs=[0]
            lows=[0]
        elif drop:
            kicks=[0,2.5]
            stabs=[0,2]
            lows=[0,2]
        else:
            kicks={"pop":[0,1.5,2,3.5],"funk":[0,.75,2,2.75],"sway":[0,2.5],
                   "lantern":[0,1.5,2,3.25],"chimes":[0,2,2.5],"disco":[0,1,2,3]}[feel]
            stabs={"pop":[0,1.5,2.5,3.5],"funk":[.5,1.5,2.75,3.5],"sway":[0,1,2,3],
                   "lantern":[0,1.5,2.5],"chimes":[0,1,2.5,3],"disco":[.5,1.5,2.5,3.5]}[feel]
            lows={"pop":[0,1.5,2,3.5],"funk":[0,.75,1.5,2,2.75,3.5],"sway":[0,2],
                  "lantern":[0,1.5,2,3],"chimes":[0,1.5,2,3.5],"disco":[0,.5,1.5,2,2.5,3.5]}[feel]
        for q in kicks:
            kit('kick',b+q,(.65 if q%1==0 else .48)*(.84 if feel=='sway' else 1))
        if not final:
            for q in ([2] if drop else [1,3]):
                kit("snare",b+q,.34 if feel=="sway" else .47)
                if feel not in ["sway","lantern"]:
                    kit("clap",b+q,.36,.12)
                elif feel=="lantern":kit("wood",b+q,.25,.29)
            for i in range(8):
                if drop and i%2:continue
                q=i*.5
                kit("open" if i%2 and feel=="disco" else "hat",b+q,
                   (.112 if i%2 else .075)*gen.uniform(.87,1.12),-.28)
                if feel=="chimes":kit("bell",b+q,.15 if i%2 else .083,.38)
                if i%2 and feel in ['sway','funk','pop']:kit("shake",b+q,.08,.43)
                if feel in ['funk','disco'] and i in [1,5,6]:kit("hat",b+q+.25,.057,.37)
            if bar%4==3:
                for i,q in enumerate([3.,3.5,3.75]):
                    kit('tom' if feel in ['lantern','pop','sway'] else 'snare',b+q,.23+.047*i,.35-.32*i)
        for i,q in enumerate(lows):
            tail=lows[i+1] if i+1<len(lows) else 4
            key=bass+(12 if i and i%3==1 and not drop else 7 if i and q>=3 and bar%2 else 0)
            play('bass',key,b+q,(tail-q)*(.85 if not final else .94),.34 if not drop else .27,0,3)
        for i,q in enumerate(stabs):
            for j,n in enumerate(harmony):
                if final and j==3:continue
                up=feel=='funk' and q%1!=0
                play('chop' if up else 'keys',n+12*up,b+q,
                     2.6 if final else 1.5 if drop else .19 if up else .40,
                     .106 if up else .074,(-1 if i%2 else 1)*.31,2,time=.004*j)
        if high and not final or drop:
            for k in range(8):
                n=harmony[[0,1,2,3,1,3,2,1][k]]
                if feel in ['sway','lantern'] or drop:
                    play("silk" if feel=='lantern' else 'box',n,b+.5*k,.42,.09,.5 if k%2 else -.52,2)
                elif k%2 or feel=='disco':
                    play('chop',n+12,b+.5*k,.21,.071,(-.52 if k%2 else .5),2)
        part=src["melodies"][section].split('|')[bar%4].split()
        for item in part:
            cells=list(map(int,item.split(':')))
            q,degree=cells[0]/4,cells[1]
            span=(cells[2] if len(cells)>2 else 2)/4
            note=pitch(degree)+12
            if note>84:note-=12
            primary=src["hook"] if high and section in (1,3) else src["lead"]
            att=.33 if primary in ['pluck','box','chime','silk','marimba'] else .249
            play(primary,note,b+q,span*.86,att*(1.06 if q==0 else .95))
            if high or q==0:
                play('keys' if primary not in ['shine','brass'] else 'pluck',note-12,b+q,span*.92,.14,-.13)
            if feel=='lantern' and span>=.72 and q>0:
                play('silk',pitch(degree-1)+12,b+q-.18,.14,.161,.16)
            if high and (q==0 or q==2) and primary not in ['marimba','box']:
                play('chime',pitch(degree+2),b+q,span*.63,.075,.26)
            attacks.append([bar,round(q*4),degree,round(span*4)])
        if final:
            for i,n in enumerate([0,2,4,7]):
                play("chime",pitch(chord+n)+(12 if n<7 else 0),b+1+i*.25,.85,.17,-.47+i*.3)
    # Side-chain the keys to the downbeats. Short room reflections, a tempo
    # delay on the melodic bus and a stereo plate tail keep the attacks clean.
    phase=np.arange(length,dtype='float32')/(RATE*beat)%1
    bus[2]*=(1-.31*np.exp(-phase*8))[:,None]
    offset=round(RATE*beat*.75)
    mix=np.sum(bus,axis=0)
    for i,v in [(1,.162),(2,.087),(3,.044)]:
        mix[offset*i:]+=v*bus[1,:-offset*i,::-1 if i%2 else 1]
    size=round(RATE*(2.28 if book['feel']=='sway' else 1.44))
    for ch in range(2):
        t=np.arange(size)/size
        ir=np.exp(-6.1*t)*gen.normal(size=size)
        ir[:1100]=0
        ir=filt(ir,[270,7200],'bandpass')
        ir=(ir/np.sqrt((ir*ir).sum())).astype("float32")
        wet=bus[1,:,ch]+.39*bus[2,:,ch]+.14*bus[0,:,ch]
        mix[:,ch]+=dsp.oaconvolve(wet,ir)[:length]*.225
        mix[:,ch]=filt(mix[:,ch],30,"highpass")
    mix[-RATE:]*=np.linspace(1.,0.,RATE)[:,None]
    # A common RMS target, with mild tape saturation to catch simultaneous attacks.
    rms=np.sqrt(np.mean(mix**2))
    mix=(.946*np.tanh(mix*.215/rms)).astype("<f4")
    dst=OUT/(book["id"]+".mp3")
    run=subprocess.run(["ffmpeg","-v","error","-nostdin","-y","-f","f32le","-ar",str(RATE),
        "-ac","2","-i","pipe:0","-metadata","title="+book["id"],"-metadata","artist=APU Beat Show",
        "-codec:a","libmp3lame","-b:a","192k",str(dst)],input=mix.tobytes(),check=True)
    data=dict(id=book['id'],bpm=book['bpm'],bars=total,swing=swing,changes=book['changes'],
              seconds=length/RATE,attacks=attacks)
    (OUT/(book['id']+'.json')).write_text(json.dumps(data,separators=(',',':')))
    print(f"{book['id']} • {total} bars, {length/RATE:.2f} s • {len(attacks)} phrases / notes • {dst.stat().st_size} bytes",flush=True)
    voice.cache_clear()

if __name__=="__main__":
    for song in BOOK:
        if len(sys.argv)==1 or song['id'] in sys.argv[1:]:
            emit(song)
