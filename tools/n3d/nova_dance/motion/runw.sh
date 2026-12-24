cd /workspace
export LD_LIBRARY_PATH=$(python3 -c 'import nvidia,glob;b=list(nvidia.__path__)[0];print(":".join(glob.glob(b+"/*/lib")))' 2>/dev/null)
python3 -u worker.py > w.log 2>&1; echo EXIT $? >> w.log
