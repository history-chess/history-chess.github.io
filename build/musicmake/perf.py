import mido,random,subprocess,os,math
from mido.midifiles import meta
for k in range(-20,21):
    for mo in (0,1):meta._key_signature_decode.setdefault((k,mo),"C")
SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3'
def notes(f):
    """[(track, program, start s, dur s, pitch, vel)] + tempo in seconds"""
    m=mido.MidiFile(f);tp=m.ticks_per_beat;tm=[]
    for t in m.tracks:
        a=0
        for e in t:
            a+=e.time
            if e.type=='set_tempo':tm.append((a,e.tempo))
    tm.sort();tm=tm or [(0,500000)]
    if tm[0][0]>0:tm.insert(0,(0,500000))
    def sec(x):
        s=0
        for i,(a,q) in enumerate(tm):
            b=tm[i+1][0] if i+1<len(tm) else 1e18
            if x<=a:break
            s+=(min(x,b)-a)*q/tp/1e6
        return s
    R=[]
    for ti,t in enumerate(m.tracks):
        a=0;pr=None;on={}
        for e in t:
            a+=e.time
            if e.type=='program_change':pr=e.program
            if e.type=='note_on' and e.velocity:on.setdefault(e.note,[]).append((a,e.velocity,pr))
            elif e.type in('note_off','note_on') and on.get(e.note):
                s,v,p=on[e.note].pop(0);R.append([ti,p,sec(s),max(.03,sec(a)-sec(s)),e.note,v,s/tp])
    return R
def write(N,inst,out,rate=1,seed=3,jit=.007,rev=(.75,.35,.8,.45),gain=.5,end=2.5,lift=0,ped=None):
    """N: list of (key,start,dur,pitch,vel); inst: key -> (bank,prog,pan,vol)"""
    rnd=random.Random(seed);ks=list(inst);m=mido.MidiFile(ticks_per_beat=1000);ev=[]
    chs={};c=0
    for k in ks:
        if inst[k][0]==128:chs[k]=9
        else:
            if c==9:c+=1
            chs[k]=c;c+=1
    for k in ks:
        b,p,pan,vol=inst[k];ch=chs[k]
        for cc,v in((0,b>>7),(32,b&127)):ev.append((0,0,mido.Message('control_change',channel=ch,control=cc,value=v)))
        ev.append((0,1,mido.Message('program_change',channel=ch,program=p)))
        for cc,v in((7,vol),(10,pan),(91,90),(93,0)):ev.append((0,2,mido.Message('control_change',channel=ch,control=cc,value=v)))
    if ped:
        for k,L in ped.items():
            for t,v in L:ev.append((t/rate+.4,2.5,mido.Message('control_change',channel=chs[k],control=64,value=v)))
    for k,s,d,p,v in N:
        s=s/rate+.4+rnd.uniform(-jit,jit);d=d/rate;vv=max(8,min(127,int(v+lift+rnd.uniform(-4,4))))
        ev.append((max(0.05,s),4,mido.Message('note_on',channel=chs[k],note=p,velocity=vv)));ev.append((max(.08,s+d*.97),3,mido.Message('note_off',channel=chs[k],note=p,velocity=0)))
    ev.sort(key=lambda e:(e[0],e[1]));t=mido.MidiTrack();m.tracks.append(t);t.append(mido.MetaMessage('set_tempo',tempo=1000000,time=0));last=0
    for a,_,e in ev:
        x=round(a*1000);t.append(e.copy(time=max(0,x-last)));last=max(last,x)
    t.append(mido.MetaMessage('end_of_track',time=int(end*1000)));m.save(out+'.mid')
    r=subprocess.run(['nice','fluidsynth','-ni','-q','-o','synth.midi-bank-select=mma','-o','synth.polyphony=512','-o','synth.cpu-cores=2','-o',f'synth.reverb.room-size={rev[0]}','-o',f'synth.reverb.damp={rev[1]}','-o',f'synth.reverb.width={rev[2]}','-o',f'synth.reverb.level={rev[3]}','-o','synth.chorus.active=0','-g',str(gain),'-r','44100','-O','s16','-F',out+'.wav',SF,out+'.mid'],capture_output=True,text=True)
    if r.stderr.strip():print(r.stderr[:400])
    print(out.split('/')[-1],'%.0f s'%last,len(N),'notes',flush=True)
