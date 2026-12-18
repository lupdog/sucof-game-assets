/* SUCOF Fashion 3D garments: shapes in rest-pose metres, value > 0 = inside */
var GAR=(function(){
function seg(px,py,ax,ay,bx,by){var dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-dx*t,py-ay-dy*t);}
function triIn(px,py,A,B,C){/* signed distance-ish: >0 inside */
 function e(P,Q){var nx=Q[1]-P[1],ny=P[0]-Q[0],l=Math.hypot(nx,ny);return ((px-P[0])*nx+(py-P[1])*ny)/l;}
 var s=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>0?-1:1;return Math.min(e(A,B)*s,e(B,C)*s,e(C,A)*s);}
/* landmarks measured from the body */
function marks(m){var r=m.cpu.rst,n=r.length/3,nip=[0,0,-9],cr=9;
 for(var i=0;i<n;i++){var x=r[i*3],y=r[i*3+1],z=r[i*3+2];if(x>0&&x<.2&&y>1.1&&y<1.45&&z>nip[2])nip=[x,y,z];if(Math.abs(x)<.004&&y>.55&&y<1.05&&y<cr)cr=y;}
 var hz=0,hn=0;for(i=0;i<n;i++){var yy=r[i*3+1];if(Math.abs(yy-(cr+.1))<.01&&Math.abs(r[i*3])<.2){hz+=r[i*3+2];hn++;}}
 return {nip:nip,cr:cr,lm:m.lm,hz:hn?hz/hn:0};}
/* woman base: triangle bikini (always on) */
function bikiniTop(M){var N=M.nip,ap=[N[0]-.012,N[1]+.1],bi=[N[0]-.07,N[1]-.06],bo=[N[0]+.048,N[1]-.054],yb=N[1]-.047,w=.0032;
 return function(x,y,z,s){if(s&&s[2]>.3)return -1;var ax=Math.abs(x),v=-1;
  v=Math.max(v,Math.min(triIn(ax,y,ap,bi,bo),(z-(N[2]-.12))*.25));
  return v;};}
function thongBand(M){var cr=M.cr;function ss(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}return function(a){return a<.5?cr+.095+.105*ss((a-.1)/.4):cr+.2-.03*ss((a-.5)/.35);};}
function bikiniBot(M){var cr=M.cr,hz=M.hz;function ss(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
 function ss(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);}
 /* string line: low in front, very high on the hips, a bit lower on the back (reference) */
 function band(a){return a<.5?cr+.095+.105*ss((a-.1)/.4):cr+.2-.03*ss((a-.5)/.35);}
 return function(x,y,z,s){if(s&&(s[2]>.3||s[4]>.3))return -1;var ax=Math.abs(x),h=y-cr,v=-1;
  if(y<cr-.012||(s&&s[3]>.6&&ax>.012))return -1;
  var a=Math.atan2(ax,z-hz)/Math.PI,yb=band(a);
  var t=ss((a-.3)/.4),hp=Math.max(0,h),wf=.013+hp*.52,wb=.0045+Math.max(0,h-.085)*.42,wc=.017*(1-ss((h-.01)/.06))*ss((z-hz+.045)/.035);wb=Math.max(wb,.0045);
  var wd=Math.max(wf*(1-t)+wb*t,wc);v=Math.max(v,Math.min(yb+.002-y,wd-ax));
  return v;};}
function briefs(M){var cr=M.cr,top=cr+.165,hz=M.hz;
 return function(x,y,z,s){if(s&&s[2]>.3)return -1;var ax=Math.abs(x),a=Math.atan2(ax,z-hz)/Math.PI;if(y>top)return top-y;
  /* leg opening: high on the sides, lower front and back, smooth curve */
  var leg=cr+.012+.05*Math.pow(Math.sin(Math.min(1,a)*Math.PI),1.5)*(a<.5?1:.6);
  return Math.min(top-y,y-leg+(ax<.03?.03:0));};}
return {thongBand:thongBand,marks:marks,bikiniTop:bikiniTop,bikiniBot:bikiniBot,briefs:briefs,seg:seg,triIn:triIn};
})();
/* cords: thin 3D strings that follow the body surface */
var CORD=(function(){
function band(m,y,dy,lim){var r=m.cpu.rst,o=[];for(var i=0,n=r.length/3;i<n;i++){var yy=r[i*3+1];if(Math.abs(yy-y)<dy&&lim(r[i*3],yy,r[i*3+2]))o.push(i);}return o;}
function midZ(m,y){var r=m.cpu.rst,a=9,b=-9;for(var i=0,n=r.length/3;i<n;i++){if(Math.abs(r[i*3+1]-y)<.006&&Math.abs(r[i*3])<.04){var z=r[i*3+2];if(z<a)a=z;if(z>b)b=z;}}return b>a?(a+b)/2:0;}
/* surface point around a vertical axis (cx,cz) at angle th (0 = front, +x side) and height y */
function radial(m,cx,cz,th,y,lim){var r=m.cpu.rst,b=band(m,y,.009,lim),best=-1,bv=-1e9,sx=Math.sin(th),sz=Math.cos(th);
 for(var k=0;k<b.length;k++){var i=b[k],dx=r[i*3]-cx,dz=r[i*3+2]-cz,l=Math.hypot(dx,dz),c=(dx*sx+dz*sz)/(l||1);var sc=c*4+l-Math.abs(r[i*3+1]-y)*3;if(c>.97&&sc>bv){bv=sc;best=i;}}
 if(best<0)return null;var R=Math.hypot(r[best*3]-cx,r[best*3+2]-cz)*(sx*(r[best*3]-cx)+sz*(r[best*3+2]-cz))/Math.hypot(r[best*3]-cx,r[best*3+2]-cz);return [cx+sx*R,y,cz+sz*R];}
/* surface point on front (dir=1) or back (dir=-1) at x,y */
function face(m,x,y,dir,lim){var r=m.cpu.rst,best=-1,bv=-1e9;for(var i=0,n=r.length/3;i<n;i++){var dx=r[i*3]-x,dy=r[i*3+1]-y;if(dx*dx+dy*dy<.00015&&(!lim||lim(r[i*3],r[i*3+1],r[i*3+2]))){var v=r[i*3+2]*dir;if(v>bv){bv=v;best=i;}}}return best<0?null:[x,y,r[best*3+2]];}
function nearK(m,p,K){var r=m.cpu.rst,b=[];for(var i=0,n=r.length/3;i<n;i++){var a=r[i*3]-p[0],c=r[i*3+1]-p[1],e=r[i*3+2]-p[2],d=a*a+c*c+e*e;if(b.length<K||d<b[b.length-1][1]){b.push([i,d]);b.sort(function(x,y){return x[1]-y[1];});if(b.length>K)b.pop();}}return b;}
function nearest(m,p){var r=m.cpu.rst,best=0,bd=1e9;for(var i=0,n=r.length/3;i<n;i++){var a=r[i*3]-p[0],b=r[i*3+1]-p[1],c=r[i*3+2]-p[2],d=a*a+b*b+c*c;if(d<bd){bd=d;best=i;}}return best;}
function resample(pts,step){var o=[pts[0]];for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.ceil(l/step));for(var k=1;k<=n;k++){var t=k/n;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);}}
 /* smooth */for(var it=0;it<10;it++){for(i=1;i<o.length-1;i++){o[i]=[(o[i-1][0]+o[i][0]*2+o[i+1][0])/4,(o[i-1][1]+o[i][1]*2+o[i+1][1])/4,(o[i-1][2]+o[i][2]*2+o[i+1][2])/4];}}return o;}
/* map rest points onto posed body; lift off the skin; build a tube */
function tube(m,pts,rad,lift,P,N,I){var R=m.cpu.rst,Q=m.cpu.pos,NN=m.cpu.nrm,base=P.length/3,path=[],nr=[];
 pts=resample(pts.filter(Boolean),.006);var UP=[];
 pts.forEach(function(p){var b=nearK(m,p,4),n=[0,0,0],q=[0,0,0],sp=[0,0,0],ws=0;b.forEach(function(e){var v=e[0],w=1/(Math.sqrt(e[1])+.002);ws+=w;for(var k=0;k<3;k++){n[k]+=NN[v*3+k]*w;q[k]+=(Q[v*3+k]-R[v*3+k])*w;sp[k]+=R[v*3+k]*w;}});var nl=Math.hypot(n[0],n[1],n[2])||1;n=n.map(function(x){return x/nl;});var dn=0;for(var k=0;k<3;k++)dn+=(p[k]-sp[k]/ws)*n[k];UP.push(Math.max(0,-dn));q=q.map(function(x,k){return x/ws+p[k];});path.push(q);nr.push(n);});
 for(var it=0;it<6;it++){var U2=UP.slice();for(var j=1;j<UP.length-1;j++)U2[j]=Math.max(UP[j],(UP[j-1]+UP[j]*2+UP[j+1])/4);UP=U2;}
 path=path.map(function(q,j){var n=nr[j],d=rad+lift+UP[j];return [q[0]+n[0]*d,q[1]+n[1]*d,q[2]+n[2]*d];});
 var S=6;for(var i=0;i<path.length;i++){var a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],tl=Math.hypot(t[0],t[1],t[2])||1;t=t.map(function(v){return v/tl;});
  var n=nr[i],u=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]],ul=Math.hypot(u[0],u[1],u[2])||1;u=u.map(function(v){return v/ul;});var w=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];
  for(var k=0;k<S;k++){var an=k/S*Math.PI*2,c=Math.cos(an),s=Math.sin(an),d=[u[0]*c+w[0]*s,u[1]*c+w[1]*s,u[2]*c+w[2]*s];P.push(path[i][0]+d[0]*rad,path[i][1]+d[1]*rad,path[i][2]+d[2]*rad);N.push(d[0],d[1],d[2]);}
  if(i>0)for(k=0;k<S;k++){var a0=base+(i-1)*S+k,a1=base+(i-1)*S+(k+1)%S,b0=base+i*S+k,b1=base+i*S+(k+1)%S;I.push(a0,b0,a1,a1,b0,b1);}}}
function arc(m,cx,cz,t0,t1,yf,lim){var o=[];for(var k=0;k<=36;k++){var t=t0+(t1-t0)*k/36;o.push(radial(m,cx,cz,t,yf(t),lim));}return o;}
/* bikini strings for the woman */
function bikini(m,M,part){var P=[],N=[],I=[],Nn=M.nip,torso=function(x,y,z){return Math.abs(x)<.2;},neck=function(x){return Math.abs(x)<.075;};
 var ap=Nn[1]+.088,yb=Nn[1]-.052,ny=Nn[1]+.235;
 if(part!=='bot'){
 [1,-1].forEach(function(s){var a0=face(m,s*(Nn[0]-.012),ap,1,torso),a1=radial(m,0,midZ(m,ny),s*Math.PI*.36,ny,neck);if(!a0||!a1)return;a0[2]+=.006;var pts=[];for(var k=0;k<=10;k++){var t=k/10;pts.push([a0[0]+(a1[0]-a0[0])*t,a0[1]+(a1[1]-a0[1])*t,a0[2]+(a1[2]-a0[2])*t]);}tube(m,pts,.0017,.0012,P,N,I);});
 tube(m,arc(m,0,midZ(m,ny),Math.PI*.36,Math.PI*1.64,function(){return ny;},neck),.0017,.0026,P,N,I);
 [1,-1].forEach(function(s){var c0=face(m,s*(Nn[0]+.05),Nn[1]-.049,1,torso);if(!c0)return;c0[2]+=.004;var c1=radial(m,0,midZ(m,yb),s*Math.PI*.5,yb+.012*Math.min(1,Math.abs(Math.cos(Math.PI*.5)-1)/1.2),torso);if(!c1)return;var pts=[];for(var k=0;k<=8;k++){var t=k/8;pts.push([c0[0]+(c1[0]-c0[0])*t,c0[1]+(c1[1]-c0[1])*t,c0[2]+(c1[2]-c0[2])*t]);}tube(m,pts,.0017,.0012,P,N,I);});
 tube(m,arc(m,0,midZ(m,yb),Math.PI*.5,Math.PI*1.5,function(t){return yb+.012*Math.min(1,Math.abs(Math.cos(t)-1)/1.2);},torso),.0017,.0026,P,N,I);
 tube(m,[face(m,-(Nn[0]-.072),yb,1,torso),face(m,0,yb+.006,1,torso),face(m,Nn[0]-.072,yb,1,torso)],.0017,.0028,P,N,I);
 }
 if(part!=='top'){var cr=M.cr,top=cr+.125,hip=function(x,y,z){return Math.abs(x)<.25;};
 var TB=GAR.thongBand(M);[1,-1].forEach(function(s){tube(m,arc(m,0,M.hz,s*Math.PI*.12,s*Math.PI*.9,function(t){return TB(Math.abs(t)/Math.PI)+.0015;},hip),.0017,.0012,P,N,I);});}
 return MHV.mk(P,N,I);}
/* triangle cups as taut smooth fabric domes (no nipple detail), with edge piping */
function cups(m,M){var Nn=M.nip,R=m.cpu.rst,Q=m.cpu.pos,NN=m.cpu.nrm,n=R.length/3,G=22;
 var A=[Nn[0]-.012,Nn[1]+.088],B=[Nn[0]-.066,Nn[1]-.054],C=[Nn[0]+.052,Nn[1]-.048];
 function nrm2(P0,P1){var dx=P1[0]-P0[0],dy=P1[1]-P0[1],l=Math.hypot(dx,dy);return [dy/l,-dx/l];}var nAB=nrm2(A,B),nAC=nrm2(A,C);if(nAB[0]>0)nAB=[-nAB[0],-nAB[1]];if(nAC[0]<0)nAC=[-nAC[0],-nAC[1]];
 /* coarse height field of the front body around the breasts */
 function hAt(x,y){for(var rr=.00006;rr<.002;rr*=2.5){var best=-9;for(var i=0;i<n;i++){var dx=R[i*3]-x,dy=R[i*3+1]-y;if(dx*dx+dy*dy<rr&&R[i*3+2]>best&&Math.abs(R[i*3])<.2&&R[i*3+2]>-.02)best=R[i*3+2];}if(best>-9)return best;}return Nn[2]-.06;}
 var P=[],N=[],I=[],PP=[],PN=[],PI=[];
 [1,-1].forEach(function(s){var id=[],pts=[],H=[],Z=[];
  for(var u=0;u<=G;u++)for(var v=0;v<=G-u;v++){var a=u/G,b=v/G,c=1-a-b;var x=A[0]*c+B[0]*a+C[0]*b+.032*(nAB[0]*a*c+nAC[0]*b*c),y=A[1]*c+B[1]*a+C[1]*b-.045*a*b+.032*(nAB[1]*a*c+nAC[1]*b*c);id[u*(G+1)+v]=pts.length;pts.push([x,y]);var h=hAt(x,y);H.push(h);Z.push(h);}
  function nb(u,v){var o=[];[[1,0],[-1,0],[0,1],[0,-1],[1,-1],[-1,1]].forEach(function(d){var uu=u+d[0],vv=v+d[1];if(uu>=0&&vv>=0&&uu+vv<=G)o.push(id[uu*(G+1)+vv]);});return o;}
  var NB=[];for(var u=0;u<=G;u++)for(var v=0;v<=G-u;v++)NB[id[u*(G+1)+v]]=nb(u,v);
  /* stretch: smooth the field (fabric spans the hollows, ignores the nipple), never below skin */
  function blur(F,n){for(var it=0;it<n;it++){var F2=F.slice();for(var k=0;k<F.length;k++){var L=NB[k],sm=0;L.forEach(function(j){sm+=F[j];});F2[k]=(F[k]+sm/L.length)/2;}F=F2;}return F;}
  var Hs=blur(H,25),d=H.map(function(h,k){return Math.max(0,h-Hs[k]);}),D=blur(d,60),md=Math.max.apply(null,d),mD=Math.max.apply(null,D)||1;
  Z=Hs.map(function(h,k){return h+D[k]*md/mD+.0024;});
  for(var it=0;it<12;it++){var Z2=Z.slice();for(var k=0;k<Z.length;k++){var L=NB[k],sm=0;L.forEach(function(j){sm+=Z[j];});Z2[k]=Math.max(H[k]+.0022,(Z[k]+sm/L.length)/2);}Z=Z2;}
  /* fabric lifts a little more in the middle, hugs at the edges */
  var V0=P.length/3;
  for(u=0;u<=G;u++)for(v=0;v<=G-u;v++){var k=id[u*(G+1)+v],a=u/G,b=v/G,c=1-a-b,mid=Math.min(1,Math.min(a,b,c)*6),dxn=pts[k][0]-Nn[0],dyn=pts[k][1]-Nn[1],p=[s*pts[k][0],pts[k][1],Z[k]+.0016*mid+.0032*Math.exp(-(dxn*dxn+dyn*dyn)/.00008)];
   var bn=nearK(m,p,4),q=[0,0,0],ws=0;bn.forEach(function(e){var w=1/(Math.sqrt(e[1])+.002);ws+=w;for(var t=0;t<3;t++)q[t]+=(Q[e[0]*3+t]-R[e[0]*3+t])*w;});P.push(p[0]+q[0]/ws,p[1]+q[1]/ws,p[2]+q[2]/ws);N.push(0,0,1);}
  for(u=0;u<G;u++)for(v=0;v<G-u;v++){var i0=V0+id[u*(G+1)+v],i1=V0+id[(u+1)*(G+1)+v],i2=V0+id[u*(G+1)+v+1];if(s>0)I.push(i0,i1,i2);else I.push(i0,i2,i1);if(v<G-u-1){var i3=V0+id[(u+1)*(G+1)+v+1];if(s>0)I.push(i1,i3,i2);else I.push(i1,i2,i3);}}
  /* piping along the three edges */
  function E(u,v){var k=id[u*(G+1)+v];return [s*pts[k][0],pts[k][1],Z[k]-.0004];}
  var ring=[];for(u=0;u<=G;u++)ring.push(E(u,0));for(v=1;v<=G;v++)ring.push(E(G-v,v));for(v=G-1;v>=0;v--)ring.push(E(0,v));
  tube(m,ring,.0013,-.0012,PP,PN,PI);});
 /* smooth normals */
 var acc=new Float32Array(P.length);for(var t=0;t<I.length;t+=3){var a=I[t]*3,b=I[t+1]*3,c=I[t+2]*3,e1=[P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]],e2=[P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2]],nx=e1[1]*e2[2]-e1[2]*e2[1],ny=e1[2]*e2[0]-e1[0]*e2[2],nz=e1[0]*e2[1]-e1[1]*e2[0];[a,b,c].forEach(function(o){acc[o]+=nx;acc[o+1]+=ny;acc[o+2]+=nz;});}
 for(t=0;t<acc.length;t+=3){var l=Math.hypot(acc[t],acc[t+1],acc[t+2])||1;N[t]=acc[t]/l;N[t+1]=acc[t+1]/l;N[t+2]=acc[t+2]/l;}
 return {cup:MHV.mk(P,N,I),pipe:MHV.mk(PP,PN,PI)};}
return {midZ:midZ,bikini:bikini,cups:cups,radial:radial,face:face,tube:tube};
})();
/* hair extras built on top of MakeHuman hair: bun + see-through bangs */
var HAIRX=(function(){
function bun(c,r){var P=[],N=[],U=[],I=[],S=24,T=16;for(var j=0;j<=T;j++){var v=j/T,ph=v*Math.PI;for(var i=0;i<=S;i++){var u=i/S,th=u*Math.PI*2;var n=[Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)];
  var tw=.18*Math.sin(th*3+ph*4);/* bumpy twisted bun */var rr=1+.06*Math.sin(th*5+ph*3);
  P.push(c[0]+n[0]*r[0]*rr,c[1]+n[1]*r[1]*rr,c[2]+n[2]*r[2]*rr);N.push(n[0],n[1],n[2]);
  /* swirl of the texture: angle around the back axis -> spiral */var a=Math.atan2(n[1],n[0])+ph*1.6,rad=.012+.05*Math.min(1,ph/Math.PI*1.3);U.push(.44+Math.cos(a)*rad,.585+Math.sin(a)*rad);}}
 for(j=0;j<T;j++)for(i=0;i<S;i++){var a0=j*(S+1)+i,a1=a0+1,b0=a0+S+1,b1=b0+1;I.push(a0,a1,b0,a1,b1,b0);}return MHV.mk(P,N,I,U);}
function bangs(body,y0,y1,xw,lift){var P=[],N=[],U=[],I=[],C=15,R=10;
 for(var c=0;c<C;c++){var x0=-xw+(2*xw)*c/C,x1=x0+2*xw/C*1.6,base=P.length/3,uo=.455+(c%3)*.012;
  for(var j=0;j<=R;j++){var t=j/R,y=y0+(y1-y0)*t+(c%2?.004:0)*t;for(var s=0;s<2;s++){var x=s?x1:x0;var p=CORD.face(body,x,y,1,function(xx,yy){return yy>1.55;});var z=p?p[2]:.1;var bulge=lift+.004*Math.sin(t*Math.PI);
    P.push(x*(1+.06*t),y,z+bulge);N.push(x*3,.25,1);U.push(uo+(s?.035:0),.49-.4*t);}
   if(j>0){var k=base+(j-1)*2;I.push(k,k+2,k+1,k+1,k+2,k+3);}}}
 for(var i=0;i<N.length;i+=3){var l=Math.hypot(N[i],N[i+1],N[i+2]);N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return MHV.mk(P,N,I,U);}
return {bun:bun,bangs:bangs};
})();
