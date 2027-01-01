export NPM=/dev/shm/g/npm SITE_DIR=/home/claude/refael-ai-flow/public/n3d TMPDIR=/dev/shm/g/tmp PYTHONPATH=/dev/shm/g/tools MODELS=/dev/shm/g/models
CAM=$(/dev/shm/g/venv/bin/python -c "import numpy as np;c=np.load('/dev/shm/g/w/ellie/mo/up.fit.npz')['cam'];print('[%.4f,%.4f,%.4f]'%tuple(c[:3]))"); export CAM
