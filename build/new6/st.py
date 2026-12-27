from PIL import Image
D='/home/claude/build/new6/s-'
def st(L,o,w):
    I=[Image.open(D+k+'.png').convert('RGB') for k in L];H=sum(i.height+16 for i in I);c=Image.new('RGB',(max(i.width for i in I),H),'#fff');y=0
    for i in I:c.paste(i,(0,y));y+=i.height+16
    c.thumbnail((w,3000));c.save('/home/claude/build/new6/'+o)
st(['hand','men'],'v1.png',1240);st(['art','word'],'v2.png',1240);st(['guess','grain','elo'],'v3.png',1240)
