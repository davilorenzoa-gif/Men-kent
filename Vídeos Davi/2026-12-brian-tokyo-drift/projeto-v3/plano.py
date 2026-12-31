BT=.47312*60; Q=lambda b:round(b*BT)
# clipe: pacote, quadro inicial, final, centro x do recorte 16:9 (0-1), ganho de luz, pasta ja ampliada (ou None)
C={
"olho":("pink",1368,1383,.5,1.5,"E1"),"veloc":("bridge",2786,2806,.5,.75,"E2"),"r34":("bridge",2709,2736,.5,1.9,"E3"),"azul":("bridge",1549,1563,.5,1.9,"E4"),
"serio":("kai",1160,1232,.5,1.,None),"dupla":("mc1",552,588,.5,1.,None),"eclipse":("fq",524,600,.55,2.2,None),"branca":("kai",330,482,.5,1.15,None),
"noite":("kai",955,1022,.5,1.5,None),"evo":("kai",1856,1884,.5,1.,None),"perfil":("kai",1936,1966,.5,1.05,None),"cruz":("kai",1590,1662,.5,1.,None),
"volante":("mc1",362,398,.30,1.1,None),"verde":("mc1",640,659,.5,1.05,None),"supra":("mc1",863,881,.5,1.,None),"quente":("mc1",1392,1424,.45,1.05,None),
"cavalo":("audr",3312,3341,.5,1.,None),"salto":("bridge",3292,3306,.35,2.2,"D2"),"faisca":("bridge",3333,3342,.5,1.9,"D3"),
"sol":("kai",3040,3140,.5,1.35,None),"filho":("f7",1193,1218,.33,.92,None),"sorriso":("f7",4478,4537,.36,.95,None),"lado":("f7",6060,6152,.5,.95,None),"estrada":("f7",6470,6575,.5,.98,None),"ceu":("f7",6850,6990,.5,1.,None)}
# tela cheia: clipe, batida de entrada, de saida
T=[("olho",0,2),("veloc",2,4),("r34",4,6),("azul",6,8),("serio",8,12),("dupla",12,15),("eclipse",15,18),("branca",18,22.9),("noite",22.9,24.75),("evo",24.75,26.35),("perfil",26.35,28.75),("cruz",28.75,30.8),("volante",30.8,33.75),("verde",33.75,35),("supra",35,37),("quente",37,40),
("cavalo",40,41),("salto",41,42),("faisca",42,43),("sol",43,45.5),("filho",45.5,48),("sorriso",48,51.5),("lado",51.5,54.5),("estrada",54.5,58),("ceu",58,61)]
FIM=Q(61)
# janelas da cena seguinte (ou de outra): clipe, entrada, saida, retangulo
J=[("cavalo",38.5,40,(0,0,1010,590)),("salto",39.25,40,(900,490,1920,1080))]
# letra: palavra, quadro em que e cantada, quadro final, tipo, cor, caixa (x0,x1,y0,y1), de onde vem
w="w";r="r"
def seg(b): return Q(b)-2
L=[("BRIAN",Q(15.75),seg(18),w,(70,600,330,760),"esq"),("O'CONNER",Q(16.5),seg(18),r,(1290,1860,330,760),"dir"),
("I",532,seg(22.9),w,(120,190,250,440),"esq"),("WONDER",560,seg(22.9),r,(222,660,232,432),"cima"),("IF",581,seg(22.9),w,(130,236,470,650),"esq"),("YOU",608,seg(22.9),w,(262,480,480,680),"baixo"),("KNOW",618,seg(22.9),r,(150,560,712,930),"esq"),
("HOW",652,seg(24.75),w,(90,350,250,430),"esq"),("THEY",664,seg(24.75),w,(370,626,262,436),"cima"),("LIVE",678,seg(24.75),r,(110,430,466,680),"esq"),("IN",694,seg(24.75),w,(456,556,480,654),"baixo"),
("TOKYO",705,seg(26.35),"vermelho",(330,1590,99,981),"esq"),
("IF",749,seg(28.75),w,(110,214,240,420),"esq"),("YOU",768,seg(28.75),w,(240,470,232,430),"cima"),("SEEN",785,seg(28.75),r,(110,520,456,670),"esq"),("IT",805,seg(28.75),w,(545,650,470,650),"baixo"),
("THEN",818,seg(30.8),w,(1360,1625,240,410),"dir"),("YOU",833,seg(30.8),w,(1645,1840,230,400),"cima"),("MEAN",847,seg(30.8),r,(1350,1715,436,626),"dir"),("IT",864,seg(30.8),w,(1738,1838,440,620),"baixo"),
("THEN",877,seg(33.75),w,(1180,1440,200,364),"dir"),("YOU",890,seg(33.75),w,(1462,1650,190,360),"cima"),("KNOW",906,seg(33.75),r,(1170,1560,390,592),"dir"),("YOU",917,seg(33.75),w,(1190,1370,622,780),"baixo"),("HAVE",929,seg(33.75),w,(1392,1660,614,786),"dir"),("TO",946,seg(33.75),w,(1684,1810,620,780),"baixo"),
("GO",959,seg(35),"vidro",(520,1400,99,981),"baixo"),
("FAST",993,seg(37),r,(110,470,180,390),"esq"),("AND",1005,seg(37),w,(494,700,200,370),"cima"),("FURIOUS",1016,seg(37),w,(120,760,416,620),"esq"),
("DRIFT",Q(40)+1,seg(41),"vidro",(380,1540,99,981),"nada"),("DRIFT",Q(41)+1,seg(42),"vidroc",(380,1540,99,981),"nada"),("DRIFT",Q(42)+1,seg(43),"vermelho",(380,1540,99,981),"nada")]

# trecho usado de cada clipe (camera lenta de verdade) e ponto em volta do qual a camera gira (olho, farol, volante)
U={"olho":(0,15),"veloc":(0,20),"r34":(0,23),"azul":(0,14),"serio":(0,39),"dupla":(0,30),"eclipse":(10,38),"branca":(62,105),"noite":(0,30),"evo":(0,25),"perfil":(0,27),"cruz":(8,38),"volante":(0,28),"verde":(0,8),"supra":(0,18),"quente":(0,30),"cavalo":(6,22),"salto":(1,12),"faisca":(0,9),"sol":(0,28),"filho":(0,25),"sorriso":(22,50),"lado":(0,34),"estrada":(28,74),"ceu":(0,62)}
AN={"olho":(.79,.46),"veloc":(.5,.82),"r34":(.5,.52),"azul":(.47,.34),"serio":(.43,.44),"dupla":(.5,.6),"eclipse":(.47,.38),"branca":(.47,.36),"noite":(.55,.4),"evo":(.45,.5),"perfil":(.5,.45),"cruz":(.5,.35),"volante":(.35,.35),"verde":(.5,.5),"supra":(.55,.55),"quente":(.35,.38),"cavalo":(.42,.5),"salto":(.42,.52),"faisca":(.55,.55),"sol":(.5,.42),"filho":(.4,.45),"sorriso":(.47,.4),"lado":(.5,.6),"estrada":(.5,.5),"ceu":(.5,.5)}
# passagem ao entrar em cada cena: (dx,dy,giro,zoom), quadros de saida e de entrada
GE={"veloc":((0,0,9,.35),16,26),"r34":((0,0,0,.45),14,24),"azul":((0,0,-8,.30),15,26),"serio":((0,0,8,.32),16,30),"dupla":((0,0,0,.04),13,22),"eclipse":((0,0,-9,.35),16,30),"branca":((0,0,7,.34),14,26),
"noite":((0,0,7,.30),14,24),"evo":((0,0,0,.45),12,20),"perfil":((0,0,0,.04),13,22),"cruz":((0,0,-8,.30),14,26),"volante":((0,0,8,.32),15,28),"verde":((0,0,0,.50),13,22),"supra":((0,0,0,.04),12,22),"quente":((0,0,-8,.32),14,26),
"cavalo":((0,0,8,.30),14,16),"salto":((0,0,8,.25),8,15),"faisca":((0,0,8,.25),8,15)}
FUS={"sol":12,"filho":12,"sorriso":20,"lado":24,"estrada":24,"ceu":30}
CLA={"r34":1.,"dupla":0,"evo":.5,"cruz":.4,"verde":.8,"cavalo":.8,"salto":.5,"faisca":.7,"filho":.0}
# batidas fortes dentro da cena: batida, forca
PU=[(5,.7),(7,.6),(10,1.),(14,.8),(16.5,.7),(20,.9),(21.5,.7),(24,1.),(28,1.),(32,1.),(34.5,1.),(36,.6),(37.5,.9),(44,.5),(48,0),(50,.35)]
DESL={"dupla":1,"perfil":-1,"supra":-1}
