# Ajusta o código recortado do Originkit pro Lacre (roda depois de puxar-originkit.sh).
p='src/cera-base.ts'; s=open(p).read()
s=s[:s.index('// The emblem pressed into the wax')]
s='import * as THREE from "three"\n'+s
# material de cera (o original é ouro polido)
for a,b in [('GLOSS = 2.0;','GLOSS = 1.15;'),('SPECULAR = 1.2;','SPECULAR = 0.85;'),('GOLD_DEPTH = 1.0;','GOLD_DEPTH = 0.12;'),('WARMTH = 0.0;','WARMTH = 0.35;')]:
    s=s.replace('const float '+a,'const float '+b)
s+='\nexport { buildSealTexture, VERTEX_SHADER, FRAGMENT_SHADER, FIXED, TEXTURE_SIZE, smoothstepJS, easeOutCubic, easeOutBack, easeInOutCubic, clamp, map, makeEaseFn, DEFAULTS }\n'
open(p,'w').write(s)
p='src/brasa-base.ts'; s=open(p).read()
s=s[:s.index('interface LiquidBurnRevealProps')]
s+='\nexport { VERTEX_SRC, FRAGMENT_SRC, PLANE_H, OVERSCAN, TILT, REF_RATE, REF_BURN_VEL, MOUSE_RATE, RAGGED_CAP, FOV, CAM_Z }\n'
open(p,'w').write(s)
