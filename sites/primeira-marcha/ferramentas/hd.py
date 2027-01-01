import bpy,numpy as np
i=bpy.data.images.load('hd.exr');w,h=i.size;a=np.empty(w*h*4,'f');i.pixels.foreach_get(a);a=a.reshape(h,w,4)[...,:3]
l=a.mean(2);y,x=np.unravel_index(l.argmax(),l.shape);print('SOL az',x/w*360,'el',(y/h-.5)*180,'max',l.max(),'mediana',np.median(l[h//2:]))
c=np.minimum(a,6*np.median(l[h//2:]));el=(np.arange(h)+.5)/h*np.pi-np.pi/2;d=np.cos(el)*(np.pi/h)*(2*np.pi/w);E=(c*(np.maximum(np.sin(el),0)*d)[:,None,None]).sum((0,1));print('E ceu',E)
o=np.ones((h,w,4),'f');o[...,:3]=c/E.mean();n=bpy.data.images.new('n',w,h,float_buffer=True);n.pixels.foreach_set(o.ravel());n.filepath_raw='ceu.exr';n.file_format='OPEN_EXR';n.save()
