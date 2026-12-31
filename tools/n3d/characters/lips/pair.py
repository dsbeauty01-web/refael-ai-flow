"""stills of a film run next to each other: python3 pair.py out.jpg a.png b.png ..."""
import sys,cv2,numpy as np
I=[cv2.imread(p) for p in sys.argv[2:]]; h=min(i.shape[0] for i in I); cv2.imwrite(sys.argv[1],np.hstack([cv2.resize(i,(round(i.shape[1]*h/i.shape[0]),h),interpolation=3) for i in I]),[1,93])
