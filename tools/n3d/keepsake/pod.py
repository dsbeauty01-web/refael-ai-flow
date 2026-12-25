import sys,os,json,time,base64,secrets,urllib.request,importlib.util
P='/home/claude/flashtalk-state/wg/maya_launch/maya_launch/runpod_api.py'; s=importlib.util.spec_from_file_location('ra',P); RA=importlib.util.module_from_spec(s); s.loader.exec_module(RA)
K={}
for l in open('/root/.maya/host.env'):
    if '=' in l and l[0]!='#': k,v=l.strip().split('=',1); K[k.replace('export ','')]=v.strip('"\'')
KEY=K['RUNPOD_API_KEY']; ST='/home/claude/work/keepsake/st.json'
SRV=r'''
import os,json,subprocess
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
T=os.environ['JOBTOK']; W='/workspace'
class H(SimpleHTTPRequestHandler):
    protocol_version='HTTP/1.1'
    def __init__(s,*a,**k): super().__init__(*a,directory=W,**k)
    def log_message(s,*a): pass
    def ok(s): 
        if s.headers.get('X-Tok')==T: return True
        s.send_response(403); s.send_header('Content-Length','0'); s.end_headers(); return False
    def do_GET(s):
        if s.ok(): super().do_GET()
    def rep(s,b): s.send_response(200); s.send_header('Content-Length',str(len(b))); s.end_headers(); s.wfile.write(b)
    def do_PUT(s):
        if not s.ok(): return
        b=s.rfile.read(int(s.headers['Content-Length'])); p=W+s.path; os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(b); s.rep(b'ok')
    def do_POST(s):
        if not s.ok(): return
        c=s.rfile.read(int(s.headers['Content-Length'])).decode()
        try: r=subprocess.run(['bash','-c',c],capture_output=True,timeout=80); s.rep((r.stdout+r.stderr)[-12000:])
        except subprocess.TimeoutExpired: s.rep(b'TIMEOUT')
ThreadingHTTPServer(('0.0.0.0',8040),H).serve_forever()
'''
def up(minutes,gpus):
    tok=secrets.token_urlsafe(24)
    boot='mkdir -p /workspace; echo "$SRV_B64"|base64 -d>/srv.py; nohup python3 /srv.py >/srv.log 2>&1 &\n( sleep '+str(minutes*60)+'; '+RA.SHELL_KILL+'; runpodctl remove pod $RUNPOD_POD_ID ) &\nsleep infinity'
    for g in gpus:
        b={"name":"nova-keepsake","imageName":"runpod/pytorch:2.8.0-py3.11-cuda12.8.1-cudnn-devel-ubuntu22.04","computeType":"GPU","gpuTypeIds":[g],"gpuCount":1,"cloudType":"SECURE","containerDiskInGb":200,"volumeInGb":0,"ports":["8040/http"],"supportPublicIp":True,"dockerEntrypoint":["/bin/bash","-c"],"dockerStartCmd":[boot],"env":{"SRV_B64":base64.b64encode(SRV.encode()).decode(),"JOBTOK":tok}}
        try: d=RA.create_pod(b,KEY)
        except Exception as e: print(g,str(e)[:200]); continue
        json.dump(dict(id=d['id'],tok=tok,t=time.time(),gpu=g,cost=d.get('costPerHr')),open(ST,'w')); print('UP',d['id'],g,d.get('costPerHr')); return
def rq(m,path,data=None,t=95):
    s=json.load(open(ST)); r=urllib.request.Request(f"https://{s['id']}-8040.proxy.runpod.net{path}",data=data,method=m,headers={'X-Tok':s['tok'],'User-Agent':'maya-launch/0.1','Content-Type':'application/octet-stream'}); return urllib.request.urlopen(r,timeout=t).read()
c=sys.argv[1]
if c=='up': up(int(sys.argv[2]),sys.argv[3].split('|'))
elif c=='sh': print(rq('POST','/x',(sys.argv[2] if sys.argv[2]!='-' else sys.stdin.read()).encode()).decode('utf8','replace'))
elif c=='put': print(rq('PUT','/'+sys.argv[3],open(sys.argv[2],'rb').read(),300).decode())
elif c=='get': open(sys.argv[3],'wb').write(rq('GET','/'+sys.argv[2],t=300))
elif c=='ls': print([(p.get('id'),p.get('name'),p.get('desiredStatus')) for p in RA.list_pods(KEY)])
elif c=='down': s=json.load(open(ST)); print(RA.terminate(s['id'],KEY)); print('min',(time.time()-s['t'])/60,'usd',(time.time()-s['t'])/3600*float(s['cost'] or 0))
