import subprocess,os,sys
A='/tmp/ad/';K='/tmp/k2/';K1='/tmp/mus/k/';O='/tmp/own/';D='/home/claude/site/music/'
T={
'juno':(A+'Juno_Protect_You.ogg','Juno Protect You',215),'mediterranean':(A+'Mediterranean_Waves.ogg','Mediterranean Waves',215),'elysian':(A+'Elysian_Fields.ogg','Elysian Fields',215),'governor':(A+'The_Governor.ogg','The Governor',215),'ingenuity':(A+'Roman_Ingenuity.ogg','Roman Ingenuity',215),
'seikilos':(O+'seikilos.wav','Song of Seikilos',300),
'harvest':(A+'Harvest_Festival.ogg','Harvest Festival',215),'city-state':(A+'Forging_a_City-State.ogg','Forging a City-State',215),'helen':(A+'Helen_Leaves_Sparta.ogg','Helen Leaves Sparta',215),'olympus':(A+'In_the_Shadow_of_Olympus.ogg','In the Shadow of Olympus',215),'hellespont':(A+'The_Hellespont.ogg','The Hellespont',215),
'karmic':(A+'Karmic_Confluence.ogg','Karmic Confluence',215),'indus':(A+'Beyond_The_Indus.ogg','Beyond the Indus',240),'two-seas':(A+'Land_between_the_two_Seas.ogg','Land between the two Seas',215),'warhorse':(A+'An_old_Warhorse_goes_to_Pasture.ogg','An old Warhorse goes to Pasture',215),'dhaka':(K+'Dhaka.mp3','Dhaka',215),
'sands':(A+'Sands_of_Time.ogg','Sands of Time',215),'two-rivers':(A+'Land_Between_Rivers.ogg','Land between Rivers',215),'eastern-dreams':(A+'Eastern_Dreams.ogg','Eastern Dreams',215),
'red-dawn':(A+'Red_Dawn.ogg','Red Dawn',215),'sorrows':(A+'Hill_of_Sorrows.ogg','Hill of Sorrows',215),'jasmine':(O+'jasmine.wav','Mo Li Hua (Jasmine Flower)',300),
'virtutes-i':(K+'Virtutes Instrumenti.mp3','Virtutes Instrumenti',215),'virtutes-v':(K+'Virtutes Vocis.mp3','Virtutes Vocis',215),'lord-land':(K+'Lord of the Land.mp3','Lord of the Land',215),'teller':(K+'Teller of the Tales.mp3','Teller of the Tales',215),'procession':(K+'Procession of the King.mp3','Procession of the King',215),
'belle':(O+'belle.wav','Belle qui tiens ma vie',300),'milan':(O+'milan.wav','Pavana',300),
'sauvages':(O+'sauvages.wav','Les Sauvages',300),'tambourin':(O+'tambourin.wav','Tambourin',300),'turca':(O+'turca.wav','Rondo alla Turca',300),
'marseillaise':(A+'marseillaise.mp3','La Marseillaise',300),'paris':(O+'paris.wav','The Fall of Paris; Bonaparte Crossing the Rhine',300),'eroica-march':(O+'eroica-march.wav','Symphony No. 3 Eroica: Marcia funebre',318),'eroica-scherzo':(O+'eroica-scherzo.wav','Symphony No. 3 Eroica: Scherzo',300),'beethoven-7':(O+'beethoven-7.wav','Symphony No. 7: Allegretto',246),'egmont':(O+'egmont.wav','Egmont Overture',500),'mehul-menuet':(O+'mehul-menuet.wav','Symphony No. 1: Menuet',300),'mehul-finale':(O+'mehul-finale.wav','Symphony No. 1: Finale',250),'march-29':(O+'march-woo29.wav','March WoO 29',300),
'moonlight':(O+'moonlight.wav','Moonlight Sonata: Adagio',400),'danse-macabre':(K+'Danse Macabre.mp3','Danse Macabre',240),'dying-swan':(O+'swan.wav','The Dying Swan, Op. 100',300)}
W=[];PART=int(sys.argv[1])
done={l.split()[0] for l in open('/tmp/own/enc.log') if 'KB' in l}
for i,(k,(f,t,mx)) in enumerate(T.items()):
    if k in done or i%2!=PART:continue
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout);n=min(d,mx);cut=d>mx
    fo=5 if cut else 2.5
    r=subprocess.run(['ffmpeg','-threads','1','-v','error','-y','-t',str(n),'-i',f,'-vn','-map_metadata','-1','-af',f'loudnorm=I=-20:TP=-2:LRA=9,afade=t=in:d=0.6,afade=t=out:st={n-fo:.1f}:d={fo}','-ar','44100','-ac','2','-c:a','libmp3lame','-b:a','96k','-joint_stereo','1','-id3v2_version','3','-metadata','title='+t,D+k+'.mp3'],capture_output=True,text=True)
    print(k,round(d),round(n),os.path.getsize(D+k+'.mp3')//1024,'KB',r.stderr[:200],flush=True)
