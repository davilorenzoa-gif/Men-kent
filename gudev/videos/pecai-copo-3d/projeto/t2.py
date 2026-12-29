import sys; import os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from montagem import *
sc=cena(540,960,20); copo(); recheio(); ms=mats_granola(); enterrados(ms); topo_pronto()
for k,o in dict(m1=morango('m1',True,1),m2=morango('m2',False,2),b1=banana('b1'),b2=banana('b2',3)).items(): poe(o,k)
sc.render.filepath=D+'/t2.png'; bpy.ops.wm.save_as_mainfile(filepath=D+'/t2.blend'); bpy.ops.render.render(write_still=True)
