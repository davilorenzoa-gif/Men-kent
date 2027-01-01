# barra.py : barras pretas semi-transparentes (gibi 1370-1486 e comeco do pb 1487-1531): fator(q,W) -> (W,1) multiplicador por linha
import sys; sys.path.insert(0,'/tmp/claude-0/s/511899159780/scratchpad/src')
import numpy as np,functools
from scipy.special import ndtr
T=dict([(1371,-4),(1377,4),(1383,8),(1386,16),(1389,18),(1395,28),(1398,38),(1401,42),(1404,52),(1408,56),(1416,62),(1419,86),(1425,100),(1428,104),(1431,114),(1437,126),(1443,126),(1446,150),(1452,160),(1456,166),(1464,176),(1470,178),(1476,180),(1485,188),(1488,188),(1494,174),(1497,162),(1500,130),(1503,98),(1506,72),(1509,60),(1512,44),(1515,28),(1518,24),(1521,16),(1524,10),(1527,4),(1530,-4),(1533,-12),(1536,-30)])
B=dict([(1368,1092),(1371,1084),(1377,1076),(1383,1070),(1387,1062),(1392,1052),(1398,1042),(1404,1030),(1410,1018),(1416,1006),(1422,990),(1428,978),(1434,968),(1440,946),(1446,940),(1452,930),(1458,918),(1464,910),(1470,902),(1476,896),(1485,892),(1488,892),(1494,904),(1497,922),(1500,950),(1503,974),(1506,1004),(1509,1022),(1512,1034),(1515,1046),(1521,1064),(1527,1078),(1530,1082),(1533,1092),(1536,1110)])
OP,SG=.745,9.4
@functools.lru_cache(1)
def _curva():
    from scipy.interpolate import UnivariateSpline
    qs=np.arange(1368,1537); r=[]
    for D,s in ((T,5.),(B,2.5)):
        x=np.array(sorted(D)); y=np.array([D[k] for k in x],float); r.append(UnivariateSpline(x,y,s=len(x)*s**2,k=3)(qs))
    return qs,r[0],r[1]
def bordas(q):
    qs,a,b=_curva(); return float(np.interp(q,qs,a)),float(np.interp(q,qs,b))
def fator(q,W):
    """multiplicador por linha (W,1,1) float32 ; 1 fora do trecho"""
    if not 1369<=q<=1534: return np.ones((W,1,1),np.float32)
    a,b=bordas(q); y=(np.arange(W)+.5)*1080/W-.5; return ((1-OP*ndtr((a-y)/SG))*(1-OP*ndtr((y-b)/SG))).astype(np.float32)[:,None,None]
if __name__=='__main__':
    for q in range(1371,1535,6): print(q,[round(v,1) for v in bordas(q)],T.get(q),B.get(q))
