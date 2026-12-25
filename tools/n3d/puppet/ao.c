#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float lo[3],hi[3];int l,r,s,n;}N; static N*nd;static int nn,*ix;static float*T,*C;
static int build(int s,int n){int k=nn++;N*a=nd+k;for(int c=0;c<3;c++){a->lo[c]=1e9;a->hi[c]=-1e9;}float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};
 for(int i=s;i<s+n;i++){float*t=T+9*ix[i];for(int v=0;v<9;v++){int c=v%3;if(t[v]<a->lo[c])a->lo[c]=t[v];if(t[v]>a->hi[c])a->hi[c]=t[v];}for(int c=0;c<3;c++){float q=C[3*ix[i]+c];if(q<cl[c])cl[c]=q;if(q>ch[c])ch[c]=q;}}
 a->s=s;a->n=n;if(n<=4)return k;int c=0;for(int d=1;d<3;d++)if(ch[d]-cl[d]>ch[c]-cl[c])c=d;float m=(cl[c]+ch[c])/2;int i=s,j=s+n-1;while(i<=j){if(C[3*ix[i]+c]<m)i++;else{int t=ix[i];ix[i]=ix[j];ix[j--]=t;}}int q=i-s;if(q==0||q==n)q=n/2;
 int l=build(s,q),r=build(s+q,n-q);nd[k].l=l;nd[k].r=r;nd[k].n=0;return k;}
static float hit(const float*o,const float*d,float R){float b=R,iv[3];for(int c=0;c<3;c++)iv[c]=1/(fabsf(d[c])<1e-9f?1e-9f:d[c]);int st[96],sp=0;st[sp++]=0;while(sp){N*a=nd+st[--sp];float t0=0,t1=b;for(int c=0;c<3;c++){float x=(a->lo[c]-o[c])*iv[c],y=(a->hi[c]-o[c])*iv[c];if(x>y){float z=x;x=y;y=z;}if(x>t0)t0=x;if(y<t1)t1=y;}if(t0>t1)continue;if(!a->n){st[sp++]=a->l;st[sp++]=a->r;continue;}
 for(int i=a->s;i<a->s+a->n;i++){float*t=T+9*ix[i],e[3],f[3],p[3],s[3],q[3];for(int c=0;c<3;c++){e[c]=t[3+c]-t[c];f[c]=t[6+c]-t[c];s[c]=o[c]-t[c];}
  p[0]=d[1]*f[2]-d[2]*f[1];p[1]=d[2]*f[0]-d[0]*f[2];p[2]=d[0]*f[1]-d[1]*f[0];float D=e[0]*p[0]+e[1]*p[1]+e[2]*p[2];if(fabsf(D)<1e-14f)continue;D=1/D;float u=(s[0]*p[0]+s[1]*p[1]+s[2]*p[2])*D;if(u<0||u>1)continue;
  q[0]=s[1]*e[2]-s[2]*e[1];q[1]=s[2]*e[0]-s[0]*e[2];q[2]=s[0]*e[1]-s[1]*e[0];float v=(d[0]*q[0]+d[1]*q[1]+d[2]*q[2])*D;if(v<0||u+v>1)continue;float w=(f[0]*q[0]+f[1]*q[1]+f[2]*q[2])*D;if(w>1e-5f&&w<b)b=w;}}return b;}
void init(float*t,int n){T=t;C=malloc(n*12);ix=malloc(n*4);nd=malloc(sizeof(N)*2*n);nn=0;for(int i=0;i<n;i++){ix[i]=i;for(int c=0;c<3;c++)C[3*i+c]=(t[9*i+c]+t[9*i+3+c]+t[9*i+6+c])/3;}build(0,n);}
void cast(float*o,float*d,int n,float R,float*r){for(int i=0;i<n;i++)r[i]=hit(o+3*i,d+3*i,R);}
