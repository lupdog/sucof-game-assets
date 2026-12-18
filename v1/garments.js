/* SUCOF Fashion 3D garments: shapes in rest-pose metres, value > 0 = inside */
var GAR=(function(){
function seg(px,py,ax,ay,bx,by){var dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/(dx*dx+dy*dy)));return Math.hypot(px-ax-dx*t,py-ay-dy*t);}
function triIn(px,py,A,B,C){/* signed distance-ish: >0 inside */
 function e(P,Q){var nx=Q[1]-P[1],ny=P[0]-Q[0],l=Math.hypot(nx,ny);return ((px-P[0])*nx+(py-P[1])*ny)/l;}
 var s=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>0?-1:1;return Math.min(e(A,B)*s,e(B,C)*s,e(C,A)*s);}
/* landmarks measured from the body */
function marks(m){var r=m.cpu.rst,n=r.length/3,nip=[0,0,-9],cr=9;
 for(var i=0;i<n;i++){var x=r[i*3],y=r[i*3+1],z=r[i*3+2];if(x>0&&x<.2&&y>1.1&&y<1.45&&z>nip[2])nip=[x,y,z];if(Math.abs(x)<.004&&y>.55&&y<1.05&&y<cr)cr=y;}
 return {nip:nip,cr:cr,lm:m.lm};}
/* woman base: triangle bikini (always on) */
function bikiniTop(M){var N=M.nip,ap=[N[0]-.012,N[1]+.1],bi=[N[0]-.07,N[1]-.05],bo=[N[0]+.068,N[1]-.042],yb=N[1]-.047,w=.0032;
 return function(x,y,z){var ax=Math.abs(x),v=-1;
  v=Math.max(v,Math.min(triIn(ax,y,ap,bi,bo),(z-.05)*.4));
  return v;};}
function bikiniBot(M){var cr=M.cr,top=cr+.125,w=.0032;
 return function(x,y,z){var ax=Math.abs(x),v=-1,h=y-cr;
  if(y<cr-.03)return -1;
  if(z>.02){v=Math.max(v,Math.min(top-y,(.018+h*.82)-ax));}
  else{v=Math.max(v,Math.min(top+.008-y,(.012+h*.78)-ax));}
  if(h<.03)v=Math.max(v,.022-ax);
  return v;};}
function briefs(M){var cr=M.cr,top=cr+.17;
 return function(x,y,z){var ax=Math.abs(x),h=y-cr;if(y>top)return top-y;var leg=y-(cr+.02+Math.max(0,ax-.03)*.55*(z>0?1:.4));return Math.min(top-y+.0,leg);};}
return {marks:marks,bikiniTop:bikiniTop,bikiniBot:bikiniBot,briefs:briefs,seg:seg,triIn:triIn};
})();
/* cords: thin 3D strings that follow the body surface */
var CORD=(function(){
function band(m,y,dy,lim){var r=m.cpu.rst,o=[];for(var i=0,n=r.length/3;i<n;i++){var yy=r[i*3+1];if(Math.abs(yy-y)<dy&&lim(r[i*3],yy,r[i*3+2]))o.push(i);}return o;}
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
 pts=resample(pts.filter(Boolean),.006);
 pts.forEach(function(p){var b=nearK(m,p,6),n=[0,0,0],q=[0,0,0],ws=0;b.forEach(function(e){var v=e[0],w=1/(Math.sqrt(e[1])+.002);ws+=w;for(var k=0;k<3;k++){n[k]+=NN[v*3+k]*w;q[k]+=(Q[v*3+k]-R[v*3+k])*w;}});var nl=Math.hypot(n[0],n[1],n[2])||1;n=n.map(function(x){return x/nl;});q=q.map(function(x,k){return x/ws+p[k]+n[k]*(rad+lift);});path.push(q);nr.push(n);});
 var S=6;for(var i=0;i<path.length;i++){var a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],tl=Math.hypot(t[0],t[1],t[2])||1;t=t.map(function(v){return v/tl;});
  var n=nr[i],u=[t[1]*n[2]-t[2]*n[1],t[2]*n[0]-t[0]*n[2],t[0]*n[1]-t[1]*n[0]],ul=Math.hypot(u[0],u[1],u[2])||1;u=u.map(function(v){return v/ul;});var w=[u[1]*t[2]-u[2]*t[1],u[2]*t[0]-u[0]*t[2],u[0]*t[1]-u[1]*t[0]];
  for(var k=0;k<S;k++){var an=k/S*Math.PI*2,c=Math.cos(an),s=Math.sin(an),d=[u[0]*c+w[0]*s,u[1]*c+w[1]*s,u[2]*c+w[2]*s];P.push(path[i][0]+d[0]*rad,path[i][1]+d[1]*rad,path[i][2]+d[2]*rad);N.push(d[0],d[1],d[2]);}
  if(i>0)for(k=0;k<S;k++){var a0=base+(i-1)*S+k,a1=base+(i-1)*S+(k+1)%S,b0=base+i*S+k,b1=base+i*S+(k+1)%S;I.push(a0,b0,a1,a1,b0,b1);}}}
function arc(m,cx,cz,t0,t1,yf,lim){var o=[];for(var k=0;k<=36;k++){var t=t0+(t1-t0)*k/36;o.push(radial(m,cx,cz,t,yf(t),lim));}return o;}
/* bikini strings for the woman */
function bikini(m,M){var P=[],N=[],I=[],Nn=M.nip,torso=function(x,y,z){return Math.abs(x)<.2;},neck=function(x){return Math.abs(x)<.09;};
 var ap=Nn[1]+.1,yb=Nn[1]-.047,ny=Nn[1]+.205;
 [1,-1].forEach(function(s){var pts=[face(m,s*(Nn[0]-.012),ap,1,torso)];for(var k=1;k<=6;k++){var t=k/6;pts.push(face(m,s*(Nn[0]-.012+(.052-Nn[0]+.012)*t),ap+(ny-ap)*t,1,torso));}tube(m,pts,.0016,.0015,P,N,I);});
 tube(m,arc(m,0,-.005,Math.PI*.33,Math.PI*1.67,function(){return ny;},neck),.0016,.0012,P,N,I);
 tube(m,arc(m,0,-.01,Math.PI*.38,Math.PI*1.62,function(t){return yb+.012*Math.min(1,Math.abs(Math.cos(t)-1)/1.2);},torso),.0016,.0012,P,N,I);
 tube(m,[face(m,-(Nn[0]-.07),yb,1,torso),face(m,0,yb+.006,1,torso),face(m,Nn[0]-.07,yb,1,torso)],.0016,.0015,P,N,I);
 var cr=M.cr,top=cr+.125,hip=function(x,y,z){return Math.abs(x)<.25;};
 [1,-1].forEach(function(s){tube(m,arc(m,0,.0,s*Math.PI*.17,s*Math.PI*.8,function(t){var a=Math.abs(t)/Math.PI;return top+.055*Math.sin(Math.min(1,(a-.17)/.63)*Math.PI*.85)+(a>.6?.004:0);},hip),.0018,.0012,P,N,I);});
 return MHV.mk(P,N,I);}
return {bikini:bikini,radial:radial,face:face,tube:tube};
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
