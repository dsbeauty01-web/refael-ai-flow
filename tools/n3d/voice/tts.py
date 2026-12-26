import onnxruntime as ort, numpy as np, soundfile as sf, librosa
from tokenizers import Tokenizer
D='/dev/shm/cb/'; so=ort.SessionOptions(); so.intra_op_num_threads=2
S=lambda n: ort.InferenceSession(D+n+'.onnx',so,providers=['CPUExecutionProvider'])
class TTS:
    def __init__(s, ref):
        s.tok=Tokenizer.from_file(D+'tokenizer.json'); a,_=librosa.load(ref,sr=24000); enc=S('speech_encoder_q4')
        s.cond,s.pt,s.se,s.sf=enc.run(None,{enc.get_inputs()[0].name:a[None].astype(np.float32)}); del enc
        s.emb=S('embed_tokens_fp16'); s.lm=S('language_model_q4'); s.dec=S('conditional_decoder_fp16')
    def say(s,text,seed=0,temp=.8,top_p=.95,top_k=1000,rep=1.2,mx=500):
        rng=np.random.default_rng(seed); ids=np.array([s.tok.encode(text).ids],np.int64); gen=[6561]; past=None
        for i in range(mx):
            e=s.emb.run(None,{s.emb.get_inputs()[0].name:ids})[0]
            if i==0:
                e=np.concatenate([s.cond.astype(e.dtype),e],1); L=e.shape[1]
                past={x.name:np.zeros([1,16,0,64],np.float16 if 'float16' in x.type else np.float32) for x in s.lm.get_inputs() if 'past_key' in x.name}; mask=np.ones((1,L),np.int64); pos=np.arange(L)[None].astype(np.int64)
            feed=dict(inputs_embeds=e,attention_mask=mask,**past); names=[x.name for x in s.lm.get_inputs()]
            if 'position_ids' in names: feed['position_ids']=pos
            lo,*pr=s.lm.run(None,feed); l=lo[0,-1].astype(np.float64); u=np.unique(gen); l[u]=np.where(l[u]<0,l[u]*rep,l[u]/rep); l/=temp
            o=np.argsort(-l)[:top_k]; p=np.exp(l[o]-l[o[0]]); p/=p.sum(); c=np.cumsum(p); k=max(1,(c-p<top_p).sum()); p=p[:k]/p[:k].sum(); t=int(rng.choice(o[:k],p=p)); gen.append(t); ids=np.array([[t]],np.int64)
            if t==6562: break
            mask=np.ones((1,mask.shape[1]+1),np.int64); pos=pos[:,-1:]+1; past=dict(zip(past,pr))
        sp=np.array([[x for x in gen[1:] if x<6561]+[4299]*3],np.int64); sp=np.concatenate([s.pt,sp],1)
        return s.dec.run(None,dict(speech_tokens=sp,speaker_embeddings=s.se,speaker_features=s.sf))[0].squeeze().astype(np.float32)
