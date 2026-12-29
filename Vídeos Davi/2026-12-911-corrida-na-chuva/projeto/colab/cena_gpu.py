"""cena_gpu.py ../corrida_real.py SAIDA.py   a mesma cena da corrida, com as trocas pra placa de vídeo (qualidade alta, gotas e chuva de verdade)"""
import sys
s = open(sys.argv[1]).read()
def t(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
t("import numpy as np\n", "import numpy as np, time\nsys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import agua\n")
t("os.makedirs(OUT, exist_ok=True); AN = ", """cy.adaptive_threshold = float(os.environ.get('LIMIAR', '.02')); cy.max_bounces = 8; cy.glossy_bounces = 5; cy.diffuse_bounces = 3; cy.transmission_bounces = 6; cy.transparent_max_bounces = 48; cy.sample_clamp_indirect = 8; sc.render.motion_blur_shutter = .5; sc.render.image_settings.quality = 98; sc.render.threads_mode = 'AUTO'
if os.environ.get('GPU', '1') == '1':
    pf = bpy.context.preferences.addons['cycles'].preferences; achou = []
    for tipo in ('OPTIX', 'CUDA'):
        try: pf.compute_device_type = tipo; pf.get_devices_for_type(tipo)
        except Exception as e: print('sem', tipo, e); continue
        achou = [d for d in pf.devices if d.type == tipo]
        if achou: break
    if not achou: sys.exit('SEM PLACA: no Colab, menu Ambiente de execucao > Alterar tipo > GPU T4')
    for d in pf.devices: d.use = d in achou
    cy.device = 'GPU'; cy.denoising_use_gpu = True; print('PLACA', tipo, [d.name for d in achou], flush=True)
os.makedirs(OUT, exist_ok=True); AN = """)
t("    sc.frame_set(fr); sc.render.filepath = f;", "    t0 = time.time(); a_ = estado(t)[3]; agua.poe(bpy, sc, estado, t, tuple(c), tuple(a_), PL)\n    sc.frame_set(fr); sc.render.filepath = f;")
t("print('OK', PL, i, flush=True)", "print('FOTO', PL, i, '%.0f s' % (time.time()-t0), flush=True)")
open(sys.argv[2], 'w').write(s)
