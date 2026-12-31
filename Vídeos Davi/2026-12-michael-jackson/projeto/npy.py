import numpy as np,sys
for n in sys.argv[1:]:
    d=np.load(f"cl/{n}.npz"); np.save(f"cl/{n}.npy",d["F"]); np.save(f"cl/{n}_t.npy",d["t"])
