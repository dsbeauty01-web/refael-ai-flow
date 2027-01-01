import numpy as np, torch
from skimage import measure
def marching_cubes(vol, thr):
    v,f,_,_ = measure.marching_cubes(vol.detach().cpu().numpy(), thr)
    # torchmcubes returns verts in (x,y,z) index order reversed vs skimage
    return torch.from_numpy(v[:, ::-1].copy()).float(), torch.from_numpy(f[:, ::-1].copy()).long()
