"""Step c: lay the approved picture on the generated head (they are the same drawing, a few pixels apart): face marks on both, one turn and size, then a small smooth rest. Reads the eye openings and the lip line FROM THE PICTURE.
-> $W/rh/marks.npz : A (2x3 picture -> 900 px view), residual marks, eye and lip curves in view pixels. python3 c_marks.py PLAIN_VIEW.png TARGET.png"""
from rc import *
import facelm
from scipy.interpolate import RBFInterpolator
V = facelm.load(sys.argv[1]); PIC = facelm.load(sys.argv[2]); LV, LP = facelm.detect(V), facelm.detect(PIC)
A, _ = cv2.estimateAffinePartial2D(LP[:468].astype(np.float32), LV[:468].astype(np.float32), method=cv2.LMEDS); p = LP@A[:, :2].T+A[:, 2]; E = LV-p
RING = [33,7,163,144,145,153,154,155,133,173,157,158,159,160,161,246,263,249,390,373,374,380,381,382,362,398,384,385,386,387,388,466]
print('turn and size', A.round(3).tolist(), 'rest px mean', np.abs(E[:468]).mean(0).round(2), 'eyes', np.abs(E[RING]).mean(0).round(2), ' (1 px = %.2f mm)' % (1e3*.42*AS/900))
K = 6; big = cv2.resize(PIC, None, fx=K, fy=K, interpolation=cv2.INTER_CUBIC).astype(np.float32)/255; eyes = []; iris = []
# the eye openings, traced by eye on the picture at 4 times its size (corner x, y of that cut: 300, 350); first point = outer corner, over the top
TR = dict(L=([(1223, 322), (1216, 290), (1196, 262), (1165, 247), (1120, 239), (1075, 241), (1030, 252), (990, 272), (955, 303), (930, 345), (915, 390), (904, 444), (920, 446), (970, 438), (1030, 429), (1090, 417), (1140, 403), (1185, 383), (1212, 356)], (1022, 332, 96)),
          R=([(266, 352), (288, 310), (328, 287), (380, 274), (430, 268), (480, 276), (520, 299), (550, 338), (570, 388), (587, 440), (584, 464), (540, 462), (490, 459), (430, 457), (380, 449), (330, 431), (290, 403), (271, 376)], (462, 355, 95)))
from scipy.interpolate import splprep, splev
for k_ in 'LR':
    q = np.array(TR[k_][0], float)/4+[300, 350]; q = np.r_[q, q[:1]]; tck, _ = splprep(q.T, s=1.2, per=1); eyes.append(np.stack(splev(np.linspace(0, 1, 257)[:-1], tck), 1)); i = np.array(TR[k_][1], float); iris.append([i[0]/4+300, i[1]/4+350, i[2]/4])
# the lip line: the darkest place between the lips, column by column
up = [61, 185, 40, 39, 37, 0]; inner = [61, 78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308, 291]; I = LP[inner]; lo = LP[[61, 78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 291]]; mid = (I+lo)/2; xs = np.linspace(mid[0, 0]-1, mid[-1, 0]+1, 161); yc = np.interp(xs, mid[:, 0], mid[:, 1]); lum = cv2.GaussianBlur(big@np.array([.3, .59, .11], np.float32), (0, 0), 2.5); ys = np.arange(-4.5, 4.5, 1/K)
prof = np.stack([lum[np.clip(((y+ys)*K).astype(int), 0, None), int(x*K)] for x, y in zip(xs, yc)]); prof = prof+.010*(ys/1.5)**2; prof = ndi.gaussian_filter1d(prof, 2.5, axis=0); k = prof.argmin(1); lip = np.stack([xs, ndi.gaussian_filter1d(yc+ys[k], 3)], 1); print('lip line', lip[[0, 40, 80, 120, 160]].round(1).tolist())
Z = 8; o = cv2.resize(PIC[395:475, 360:610], None, fx=Z, fy=Z, interpolation=cv2.INTER_CUBIC).copy(); T = lambda q: np.round((np.asarray(q)-[360, 395])*Z).astype(np.int32)
for e, i in zip(eyes, iris): cv2.polylines(o, [T(e)], True, (255, 0, 0), 1); cv2.circle(o, tuple(int(v) for v in T(i[:2])), int(i[2]*Z), (255, 255, 0), 1)
Image.fromarray(o).save(W+'tmp/marks.jpg', quality=90)
np.savez(RH+'marks.npz', A=A, LV=LV, LP=LP, eyeL=eyes[0], eyeR=eyes[1], lip=lip, iris=np.array(iris))
