import cv2,numpy as np,json
P={
"BACK":(69,"w",120,120,630,450),"IN":(69,"r",360,430,590,720),"BLACK":(93,"k",1150,60,1850,520),
"I":(153,"w",180,150,240,430),"HIT":(153,"r",270,100,590,460),"THE1":(153,"w",210,450,420,630),
"IVE":(249,"w",150,250,372,430),"BEEN":(249,"r",360,200,710,455),"TOO":(249,"r",220,430,395,575),"LONG":(249,"r",396,462,740,700),
"IM1":(311,"w",360,250,520,440),"GLAD":(311,"r",520,220,770,470),"TO":(311,"w",350,440,535,720),"BE":(311,"w",540,450,730,800),
"YESIM":(361,"w",755,440,1062,640),
"LETTIN":(411,"w",140,130,560,375),"LOOSE":(411,"r",90,340,540,600),
"FROM":(479,"w",90,130,525,410),"THE2":(479,"w",30,388,290,605),"NOOSE":(479,"r",300,440,810,740),
"THATS":(625,"w",470,440,1440,640),
"IM2":(717,"w",320,220,490,400),"JUST":(717,"w",500,200,800,420),"LOOKIN":(717,"r",290,400,870,690),"AT":(717,"w",320,670,466,890),"THE3":(717,"w",470,680,612,830),"SKY":(717,"w",620,650,880,900),
"CAUSE1":(797,"w",210,200,575,405),"ITS":(797,"w",600,220,800,420),"GETTING":(797,"r",280,410,860,672),"ME":(797,"w",340,665,540,885),"HIGH":(797,"r",555,630,990,1000),
"FORGET":(895,"w",1200,120,1720,410),"THE4":(895,"w",1100,410,1325,640),"HEARSE":(895,"r",1290,360,1900,650),"CAUSE2":(895,"w",1270,625,1525,800),"ILL":(895,"w",1528,640,1730,860),
"I2":(979,"w",1400,160,1500,385),"GOT":(979,"w",1230,360,1640,700),
"ABUSIN":(1193,"r",1190,180,1590,370),"ONE":(1193,"r",1030,360,1300,615),"EVERY":(1193,"w",1300,330,1690,532),"OF":(1193,"w",1280,535,1395,695),"THEM":(1193,"w",1396,535,1690,725),
"AND":(1257,"w",1240,260,1480,455),"RUNNING":(1257,"w",1120,410,1830,665),"WILD":(1257,"r",1240,645,1720,980)}
def soft(im,c):
    b,g,r=[im[...,k].astype(np.float32) for k in range(3)]
    if c=="w": return np.clip((im.min(2).astype(np.float32)-150)/90,0,1)
    if c=="r": return np.clip((r-np.maximum(g,b)*1.6-110)/90,0,1)*np.clip((95-np.maximum(g,b))/50,0,1)
    return np.clip((26-im.max(2).astype(np.float32))/14,0,1)
def hard(im,c):
    if c=="w": return (im.min(2)>226)
    if c=="r": return (im[...,2]>195)&(im[...,:2].max(2)<48)
    return im.max(2)<10
if __name__=="__main__":
    out={}
    for n,(f,c,x0,y0,x1,y1) in P.items():
        im=cv2.imread(f"rp/{f:04d}.jpg"); H=hard(im,c).astype(np.uint8); H[:,x1:x1+3]=0; H[:,:x0]=0
        k,l,s,ce=cv2.connectedComponentsWithStats(H,connectivity=4); keep=np.zeros_like(H)
        for i in range(1,k):
            x,y,w,h,a=s[i]
            if a>250 and x0<=ce[i][0]<=x1 and y0<=ce[i][1]<=y1 and w<=x1-x0+8 and h<=y1-y0+8: keep[l==i]=1
        S=soft(im,c)*cv2.dilate(keep,np.ones((5,5),np.uint8)); 
        X0,Y0,X1,Y1=max(0,x0-10),max(0,y0-10),min(1920,x1+10),min(1080,y1+10)
        m=S[Y0:Y1,X0:X1]; big=cv2.resize(m,None,fx=4,fy=4,interpolation=cv2.INTER_CUBIC); big=cv2.GaussianBlur(big,(0,0),4.5)
        big=np.clip((big-.5)*5+.5,0,1); m=cv2.resize(big,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA)
        full=np.zeros((1080,1920),np.float32); full[Y0:Y1,X0:X1]=m
        cv2.imwrite(f"pl/{n}.png",(full*255).astype(np.uint8)); ys,xs=np.where(full>.5); out[n]=dict(f=f,c=c,bb=[int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1])
    json.dump(out,open("pl/placas.json","w")); 
    g=[]
    for f in sorted({v['f'] for v in out.values()}):
        a=np.zeros((1080,1920,3),np.uint8)
        for n,v in out.items():
            if v['f']==f: m=cv2.imread(f"pl/{n}.png",0); a=np.maximum(a,cv2.merge([m*(v['c']!='r')]*2+[m]))
        g.append(cv2.resize(a,(640,360),interpolation=3))
    while len(g)%4:g.append(g[0]*0)
    cv2.imwrite("placas.jpg",np.vstack([np.hstack(g[i:i+4]) for i in range(0,len(g),4)]))
