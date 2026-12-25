// PillNet inference engine (NHWC, 128-bit SIMD). Whole pipeline: RGBA -> network -> decoded pills.
#include <wasm_simd128.h>
#include <math.h>
#include <string.h>
#include <stdint.h>
#define EXP(n) __attribute__((export_name(#n)))
typedef v128_t V;
#define LD wasm_v128_load
#define ST wasm_v128_store
#define SP wasm_v128_load32_splat
#ifdef RELAXED
#define MA(a,b,c) wasm_f32x4_relaxed_madd(b,c,a)
#else
#define MA(a,b,c) wasm_f32x4_add(a,wasm_f32x4_mul(b,c))
#endif
extern unsigned char __heap_base;
static uintptr_t top=0,mark=0;
static void*al(size_t n){if(!top)top=((uintptr_t)&__heap_base+63)&~63ul;uintptr_t p=top;top=(top+n+63)&~63ul;size_t need=(top>>16)+2,have=__builtin_wasm_memory_size(0);if(need>have)__builtin_wasm_memory_grow(0,need-have);return(void*)p;}
typedef struct{int i,o,k;float*w;float*b;}C; // conv
static C cv[96];static int nc=0;static int A[5],NB[4],D,HC;
static const float*rp;
static float*take(int n){float*r=(float*)rp;rp+=n;return r;}
static void pw_(int i,int o){C*c=&cv[nc++];c->i=i;c->o=o;c->k=1;float*w=take(i*o),*b=take(o);int P=(o+7)/8;c->w=al(4*P*8*(i+1));memset(c->w,0,4*P*8*(i+1));
 for(int p=0;p<P;p++){float*q=c->w+p*8*(i+1);for(int j=0;j<8&&p*8+j<o;j++){q[j]=b[p*8+j];for(int k=0;k<i;k++)q[8+k*8+j]=w[(p*8+j)*i+k];}}}
static void dw_(int ch,int k){C*c=&cv[nc++];c->i=c->o=ch;c->k=k;float*w=take(ch*k*k),*b=take(ch);c->w=al(4*ch*k*k);c->b=al(4*ch);memcpy(c->b,b,4*ch);for(int j=0;j<ch;j++)for(int t=0;t<k*k;t++)c->w[t*ch+j]=w[j*k*k+t];}
EXP(alloc) void*alloc_(int n){return al(n);}
// weights: f32 array in execution order; cfg: a0..a4, n0..n3, e0..e3, d, hc
EXP(init) void init(const float*w,const int*g){rp=w;nc=0;for(int i=0;i<5;i++)A[i]=g[i];for(int i=0;i<4;i++)NB[i]=g[5+i];const int*e=g+9;D=g[13];HC=g[14];
 {C*c=&cv[nc++];c->i=3;c->o=A[0];c->k=3;float*q=take(27*A[0]),*b=take(A[0]);c->w=al(4*27*A[0]);c->b=al(4*A[0]);for(int j=0;j<A[0];j++){float s=0;for(int t=0;t<27;t++){float x=q[j*27+t];s+=x;c->w[t*A[0]+j]=x*4/255.f;}c->b[j]=b[j]-2*s;}} // w reordered: (c,y,x) -> t=c*9+y*3+x
 for(int s=0;s<4;s++)for(int j=0;j<=NB[s];j++){int in=j?A[s+1]:A[s],h=in*0+ (j?A[s+1]:A[s])*e[s];pw_(in,h);dw_(h,j&&s>=2?5:3);pw_(h,A[s+1]);}
 for(int s=0;s<4;s++)pw_(A[s+1],D);for(int s=0;s<3;s++){dw_(D,3);pw_(D,D);}dw_(D,3);pw_(D,HC);pw_(HC,8);top=(top+63)&~63ul;mark=top;}
static void pw(const C*c,const float*x,float*y,int n,int relu,const float*addx){int I=c->i,O=c->o,P=(O+7)/8;V z=wasm_f32x4_splat(relu?0.f:-1e30f);
 int r=0;for(;r+4<=n;r+=4){const float*a0=x+r*I,*a1=a0+I,*a2=a1+I,*a3=a2+I;for(int p=0;p<P;p++){const float*w=c->w+p*8*(I+1);V c0=LD(w),d0=LD(w+4);V c1=c0,c2=c0,c3=c0,d1=d0,d2=d0,d3=d0;w+=8;int k=0;
   for(;k<I;k++){V w0=LD(w),w1=LD(w+4);w+=8;V s0=SP(a0+k),s1=SP(a1+k),s2=SP(a2+k),s3=SP(a3+k);c0=MA(c0,s0,w0);d0=MA(d0,s0,w1);c1=MA(c1,s1,w0);d1=MA(d1,s1,w1);c2=MA(c2,s2,w0);d2=MA(d2,s2,w1);c3=MA(c3,s3,w0);d3=MA(d3,s3,w1);}
   float*q=y+r*O+p*8;int full=p*8+8<=O;
   if(addx){const float*g=addx+r*O+p*8;c0=wasm_f32x4_add(c0,LD(g));c1=wasm_f32x4_add(c1,LD(g+O));c2=wasm_f32x4_add(c2,LD(g+2*O));c3=wasm_f32x4_add(c3,LD(g+3*O));if(full){d0=wasm_f32x4_add(d0,LD(g+4));d1=wasm_f32x4_add(d1,LD(g+O+4));d2=wasm_f32x4_add(d2,LD(g+2*O+4));d3=wasm_f32x4_add(d3,LD(g+3*O+4));}}
   ST(q,wasm_f32x4_pmax(c0,z));ST(q+O,wasm_f32x4_pmax(c1,z));ST(q+2*O,wasm_f32x4_pmax(c2,z));ST(q+3*O,wasm_f32x4_pmax(c3,z));
   if(full){ST(q+4,wasm_f32x4_pmax(d0,z));ST(q+O+4,wasm_f32x4_pmax(d1,z));ST(q+2*O+4,wasm_f32x4_pmax(d2,z));ST(q+3*O+4,wasm_f32x4_pmax(d3,z));}}}
 for(;r<n;r++){const float*a0=x+r*I;for(int p=0;p<P;p++){const float*w=c->w+p*8*(I+1);V c0=LD(w),d0=LD(w+4);w+=8;for(int k=0;k<I;k++,w+=8){V s=SP(a0+k);c0=MA(c0,s,LD(w));d0=MA(d0,s,LD(w+4));}float*q=y+r*O+p*8;int full=p*8+8<=O;if(addx){const float*g=addx+r*O+p*8;c0=wasm_f32x4_add(c0,LD(g));if(full)d0=wasm_f32x4_add(d0,LD(g+4));}ST(q,wasm_f32x4_pmax(c0,z));if(full)ST(q+4,wasm_f32x4_pmax(d0,z));}}}
static float*zero=0;
static void dw(const C*c,const float*x,float*y,int h,int w,int s){int O=c->o,K=c->k,pd=K/2,KK=K*K,oh=h/s,ow=w/s;const float*ip[25];const float*W=c->w;
 for(int r=0;r<oh;r++)for(int q=0;q<ow;q++){int t=0;for(int j=0;j<K;j++){int yy=r*s+j-pd;const float*row=(yy<0||yy>=h)?0:x+yy*w*O;for(int i=0;i<K;i++,t++){int xx=q*s+i-pd;ip[t]=(!row||xx<0||xx>=w)?zero:row+xx*O;}}
  float*o=y+(r*ow+q)*O;V z=wasm_f32x4_splat(0);int m=0;
  for(;m+8<=O;m+=8){V a=LD(c->b+m),b=LD(c->b+m+4);const float*wp=W+m;for(t=0;t<KK;t++,wp+=O){a=MA(a,LD(ip[t]+m),LD(wp));b=MA(b,LD(ip[t]+m+4),LD(wp+4));}ST(o+m,wasm_f32x4_pmax(a,z));ST(o+m+4,wasm_f32x4_pmax(b,z));}
  for(;m<O;m+=4){V a=LD(c->b+m);const float*wp=W+m;for(t=0;t<KK;t++,wp+=O)a=MA(a,LD(ip[t]+m),LD(wp));ST(o+m,wasm_f32x4_pmax(a,z));}}}
static void stem(const C*c,const uint8_t*px,float*y,int h,int w){int O=c->o;float*pad=al(4*(h+2)*(w+2)*3+16);for(int i=0;i<(h+2)*(w+2)*3;i++)pad[i]=127.5f;for(int r=0;r<h;r++){float*d=pad+((r+1)*(w+2)+1)*3;const uint8_t*s=px+r*w*4;for(int q=0;q<w;q++){d[q*3]=s[q*4];d[q*3+1]=s[q*4+1];d[q*3+2]=s[q*4+2];}}
 int S=(w+2)*3;V z=wasm_f32x4_splat(0);for(int r=0;r<h/2;r++)for(int q=0;q<w/2;q++){const float*p=pad+r*2*S+q*2*3;float*o=y+(r*(w/2)+q)*O;for(int m=0;m<O;m+=4){V a=LD(c->b+m);for(int ch=0;ch<3;ch++)for(int j=0;j<3;j++)for(int i=0;i<3;i++)a=MA(a,SP(p+j*S+i*3+ch),LD(c->w+(ch*9+j*3+i)*O+m));ST(o+m,wasm_f32x4_pmax(a,z));}}}
static float*OUT_=0,*HT=0,*RG=0;
int decode(const float*ht,const float*reg,int h2,int w2,float thr,float nms,float*out,int maxn);
EXP(heat) float*heat(){return HT;}
EXP(run) int run(const uint8_t*px,int w,int h,float thr,float nms,float*out,int maxn){ // w,h multiples of 32
 top=mark;zero=al(4096);memset(zero,0,4096);int c=0;float*x=al(4*(h/2)*(w/2)*A[0]);{uintptr_t t=top;stem(&cv[c++],px,x,h,w);top=t;}int H=h/2,W=w/2;float*f[4];
 int e0=cv[1].o;size_t big=(size_t)H*W*e0*4;float*T1=al(big),*T2=al(big);
 for(int s=0;s<4;s++){float*P0=al(4*(H/2)*(W/2)*A[s+1]),*P1=al(4*(H/2)*(W/2)*A[s+1]);for(int j=0;j<=NB[s];j++){int st=j?1:2;float*y=(j&1)?P1:P0;pw(&cv[c],x,T1,H*W,1,0);dw(&cv[c+1],T1,T2,H,W,st);H/=st;W/=st;pw(&cv[c+2],T2,y,H*W,0,j?x:0);c+=3;x=y;}f[s]=x;}
 float*y=al(4*H*W*D);int L=c;c+=4;pw(&cv[L+3],f[3],y,H*W,1,0);
 for(int i=2;i>=0;i--){int h1=H*2,w1=W*2;float*l=al(4*h1*w1*D);pw(&cv[L+i],f[i],l,h1*w1,1,0);for(int r=0;r<h1;r++)for(int q=0;q<w1;q++){float*d=l+(r*w1+q)*D;const float*s=y+((r/2)*W+q/2)*D;for(int m=0;m<D;m+=4)ST(d+m,wasm_f32x4_add(LD(d+m),LD(s+m)));}
  H=h1;W=w1;dw(&cv[c],l,T1,H,W,1);y=al(4*H*W*D);pw(&cv[c+1],T1,y,H*W,1,0);c+=2;}
 dw(&cv[c],y,T1,H,W,1);pw(&cv[c+1],T1,T2,H*W,1,0);float*o=al(4*H*W*8);pw(&cv[c+2],T2,o,H*W,0,0);
 HT=al(4*H*W*4);RG=al(4*H*W*4);float lt=logf(thr/(1-thr))-2;for(int r=0;r<H;r++)for(int q=0;q<W;q++){const float*p=o+(r*W+q)*8;for(int k=0;k<4;k++){float v=p[k];HT[(r*2+k/2)*W*2+q*2+k%2]=v<lt?0:1/(1+expf(-v));RG[k*H*W+r*W+q]=p[4+k];}}
 return decode(HT,RG,H*2,W*2,thr,nms,out,maxn);}
