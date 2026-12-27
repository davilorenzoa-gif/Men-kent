"""contorno à mão do carro no 1º quadro do farol (o recorte automático falha em close)"""
import cv2,numpy as np
P=[(560,78),(450,85),(420,112),(380,180),(333,262),(300,285),(250,320),(212,348),(175,378),(150,415),(131,460),(122,510),(120,555),(110,620),(106,690),(112,800),(125,860),(150,890),(230,935),(330,970),(560,970)]
R=[(234,212),(248,201),(300,198),(314,208),(314,240),(303,248),(322,268),(298,286),(284,262),(240,248)]
m=np.zeros((1920,1080),np.uint8)
for p in(P,R):cv2.fillPoly(m,[np.int32(np.array(p)*2)],255)
m=(cv2.GaussianBlur(m,(0,0),7)>128).astype(np.uint8)*255;cv2.imwrite('c/far/0_m.png',cv2.GaussianBlur(m,(0,0),1.5))
