#include <math.h>
#include <string.h>
// decode: heat stride2 (prob), reg stride4; out n x 7 (x,y,a,b,ang,score,0)
int decode(const float*ht,const float*reg,int h2,int w2,float thr,float nms,float*out,int maxn){
 int h4=h2/2,w4=w2/2,n=0;static float c[4096][6];
 for(int y=0;y<h2;y++)for(int x=0;x<w2;x++){float v=ht[y*w2+x];if(v<thr)continue;int ok=1;float sx=0,sy=0,sw=0;for(int j=-1;j<=1&&ok;j++)for(int i=-1;i<=1;i++){int X=x+i,Y=y+j;if(X<0||Y<0||X>=w2||Y>=h2)continue;float u=ht[Y*w2+X];if(u>v||(u==v&&(j<0||(j==0&&i<0)))){ok=0;break;}sx+=u*i;sy+=u*j;sw+=u;}
  if(!ok||n>=4096)continue;int p=(y/2)*w4+x/2;float a=8*expf(reg[p]),b=8*expf(reg[h4*w4+p]),an=.5f*atan2f(reg[3*h4*w4+p],reg[2*h4*w4+p]);if(b>a)a=b;
  float*q=c[n++];q[0]=(x+.5f+sx/sw)*2;q[1]=(y+.5f+sy/sw)*2;q[2]=a;q[3]=b;q[4]=an;q[5]=v;}
 static int id[4096];for(int i=0;i<n;i++)id[i]=i;for(int i=1;i<n;i++){int k=id[i],j=i-1;while(j>=0&&c[id[j]][5]<c[k][5]){id[j+1]=id[j];j--;}id[j+1]=k;}
 int m=0;for(int i=0;i<n&&m<maxn;i++){float*q=c[id[i]];int ok=1;for(int j=0;j<m;j++){float*o=out+j*7;float dx=q[0]-o[0],dy=q[1]-o[1];float r=o[2]>q[2]?o[2]:q[2];if(dx*dx+dy*dy>r*r)continue;
   float co=cosf(o[4]),si=sinf(o[4]);float u=(dx*co+dy*si)/o[2],v=(-dx*si+dy*co)/o[3];co=cosf(q[4]);si=sinf(q[4]);float u2=(dx*co+dy*si)/q[2],v2=(-dx*si+dy*co)/q[3];float d1=u*u+v*v,d2=u2*u2+v2*v2;if(d1<nms*nms||d2<nms*nms){ok=0;break;}}
  if(ok){float*o=out+m*7;memcpy(o,q,24);o[6]=0;m++;}}
 return m;}
