/* SUCOF Fashion 3D: wardrobe built on MakeHuman (CC0) bodies */
var F3=(function(){
var BASE='mh/',CH={},ART=null,cv=null,ok=false;
function lin(h){h=(h||'#000').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255].map(function(v){return Math.pow(v/255,2.2);});}
function sstep(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
/* ---------- character loading ---------- */
function load(sex){if(CH[sex])return CH[sex].p;var c=CH[sex]={sex:sex,cache:{}};
 c.p=MHV.load(sex,BASE+'mh_'+sex+'.q.bin').then(function(m){c.m=m;var T=function(n){return n?MHV.tex(BASE+n.replace(/\.(png|jpg)$/,'.webp')):Promise.resolve(null);};
  var CL=MHV.load('cl'+sex,BASE+'cl_'+sex+'.q.bin').then(function(cl){c.cl=cl;return MHV.tex(BASE+'snk.jpg').then(function(t){c.snkT=t;});},function(){c.cl=null;});
  return Promise.all([T('skin_'+sex+'.jpg'),T('eye.png'),T(m.brow.tex),T(m.lash.tex),T(m.hair.tex),CL]).then(function(t){c.t=t;marks(c);if(sex==='m'&&c.cl)lenTops(c);return c;});});return c.p;}
/* blusas do ELE: alonga a barra at\u00e9 o quadril, por fora da cal\u00e7a, sempre por fora da pele */
function lenTops(c){var K=c.K,B=c.m.body.cpu,y0=K.nip[1]-.02;['tee','polo','tank'].forEach(function(k){var g=c.cl[k];if(!g||g._len)return;var P=g.cpu.pos,R=g.cpu.rst||P,lo=9;for(var i=1;i<P.length;i+=3)lo=Math.min(lo,P[i]);
  var tgt=K.cr+.045;if(lo<=tgt+.01){g._hem=lo+.05;return;}var bd=.03,s=(y0-(tgt+bd))/(y0-(lo+bd)),cache={};/* a barra em si só desce, sem esticar: fica reta como era */
  function sup(y){var key=Math.round(y*200);if(cache[key])return cache[key];var pts=[],cx=0,cz=0;for(var q=0,n=B.pos.length/3;q<n;q++){var yy=B.pos[q*3+1];if(Math.abs(yy-y)<.012&&B.seg[q*5+2]<.3&&B.seg[q*5+4]<.3){pts.push(B.pos[q*3],B.pos[q*3+2]);cx+=B.pos[q*3];cz+=B.pos[q*3+2];}}var n2=pts.length/2||1;return cache[key]={cx:cx/n2,cz:cz/n2,p:pts};}
  var NP=P.slice(),NR=R.slice();for(i=0;i<P.length;i+=3){var y=P[i+1];if(y>=y0)continue;var ny=y>lo+bd?y0-(y0-y)*s:tgt+(y-lo),dy=ny-y;NP[i+1]=ny;NR[i+1]=R[i+1]+dy;
   var S=sup(ny),dx=P[i]-S.cx,dz=P[i+2]-S.cz,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d,hm=0;for(var q=0;q<S.p.length;q+=2){var pr=(S.p[q]-S.cx)*ux+(S.p[q+1]-S.cz)*uz;if(pr>hm)hm=pr;}var need=hm+.014;if(d<need){NP[i]=S.cx+ux*need;NP[i+2]=S.cz+uz*need;NR[i]+=NP[i]-P[i];NR[i+2]+=NP[i+2]-P[i+2];}}
  var nm=MHV.mk(Array.from(NP),Array.from(g.cpu.nrm),Array.from(g.cpu.idx),Array.from(g.cpu.uv),Array.from(NR));g.pos=nm.pos;g.rst=nm.rst;g.cpu.pos=NP;g.cpu.rst=NR;g._len=1;g._hem=tgt+.024;});}
function marks(c){var b=c.m.body,M=GAR.marks(b),L=b.lm,e=c.m.eyes.cpu.pos,ex=[0,0,0],n=0,ez=-9;for(var i=0;i<e.length;i+=3){if(e[i]>0){ex[0]+=e[i];ex[1]+=e[i+1];ex[2]+=e[i+2];n++;}ez=Math.max(ez,e[i+2]);}
 c.M=M;c.K={neck:L.neck01[1],sh:L['clavicle.L'][1],nip:M.nip,cr:M.cr,hip:L['upperleg01.L'][1],knee:L['lowerleg01.L'][1],ank:L['foot.L'][1],top:L.head_t[1],eye:[ex[0]/n,ex[1]/n,ex[2]/n],eyeF:ez,w:c.sex==='w'};
 c.K.shx=Math.abs(L['upperarm01.L'][0]);c.K.waist=c.K.cr+(c.K.w?.205:.2);c.K.brow=c.K.eye[1]+.03;}
/* ---------- decals: one canvas per item (front | back | 2nd front) ---------- */
var DS=1024,SPAN=.44;/* atlas cell 512px = SPAN metres */
function decalTex(c,id,spec){if(!spec)return null;var k=document.createElement('canvas');k.width=DS*2;k.height=DS/2;var x=k.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 var out={},sides=[['f',0],['b',1],['f2',2],['s',3]];sides.forEach(function(s){var L=spec[s[0]];if(!L)return;var ox=s[1]*DS/2,cy=null;
  L.forEach(function(d){/* d=[kind,name,col,yMetres,wMetres,xMetres] */var px=DS/2/(spec.span||SPAN),y=d[3],w=d[4],xx=d[5]||0;if(cy===null)cy=y;var X=ox+DS/4+xx*px,Y=DS/4-(y-cy)*px;
   x.save();x.beginPath();x.rect(ox,0,DS/2,DS/2);x.clip();
   if(d[0]==='pr'){if(ART.light&&ART.light(d[1])){var t=document.createElement('canvas');t.width=t.height=DS/2;var tx=t.getContext('2d');ART.print(tx,d[1],DS/4+xx*px,Y,w*px);var im=tx.getImageData(0,0,t.width,t.height),q=im.data;for(var i=0;i<q.length;i+=4){var mx=Math.max(q[i],q[i+1],q[i+2]);var al=Math.min(1,Math.max(0,(mx-28)/90));q[i+3]=al*q[i+3];}tx.putImageData(im,0,0);x.drawImage(t,ox,0);}else ART.print(x,d[1],X,Y,w*px);}else if(d[0]==='logo')ART.logo(x,X,Y,w*px,d[2]);else if(d[0]==='logoV'){x.translate(X,Y);x.rotate(-Math.PI/2);ART.logo(x,0,0,w*px,d[2]);}else if(d[0]==='sym')ART.sym(x,X,Y,w*px/1.5,d[2]);else if(d[0]==='nil'){}else if(d[0]==='txt'){/* texto escrito (ex.: FULL COFFEE) */var TL=String(d[1]).split('|'),fs=100;x.font='900 '+fs+'px "Arial Black",Impact,sans-serif';var tw=Math.max.apply(null,TL.map(function(s){return x.measureText(s).width;}))||1;fs=fs*w*px/tw;x.font='900 '+fs+'px "Arial Black",Impact,sans-serif';x.fillStyle=d[2];x.textAlign='center';x.textBaseline='middle';TL.forEach(function(s,k){x.fillText(s,X,Y+(k-(TL.length-1)/2)*fs*1.02);});}else if(d[0]==='oval'){var ow=w*px,oh=ow*.34;x.fillStyle=d[1];x.beginPath();x.ellipse(X,Y,ow/2,oh/2,0,0,Math.PI*2);x.fill();x.strokeStyle=d[6]||'rgba(255,255,255,.35)';x.lineWidth=Math.max(1.5,ow*.025);x.stroke();ART.logo(x,X,Y,ow*.62,d[2]);}else if(d[0]==='pocket'){var pw=w*px,ph=d[6]*px;x.fillStyle='rgba(0,0,0,.10)';x.beginPath();x.moveTo(X-pw*.32,Y-ph/2);x.lineTo(X+pw*.32,Y-ph/2);x.lineTo(X+pw/2,Y+ph*.15);x.lineTo(X+pw/2,Y+ph/2);x.lineTo(X-pw/2,Y+ph/2);x.lineTo(X-pw/2,Y+ph*.15);x.closePath();x.fill();x.strokeStyle=d[2];x.lineWidth=Math.max(2,pw*.012);x.lineJoin='round';x.beginPath();x.moveTo(X-pw*.32,Y-ph/2);x.lineTo(X+pw*.32,Y-ph/2);x.lineTo(X+pw/2,Y+ph*.15);x.lineTo(X+pw/2,Y+ph/2);x.moveTo(X-pw/2,Y+ph/2);x.lineTo(X-pw/2,Y+ph*.15);x.lineTo(X-pw*.32,Y-ph/2);x.stroke();x.globalAlpha=.5;x.beginPath();x.moveTo(X-pw*.3,Y-ph/2+pw*.025);x.lineTo(X+pw*.3,Y-ph/2+pw*.025);x.stroke();x.globalAlpha=1;}else if(d[0]==='bar'){x.fillStyle=d[2];x.fillRect(X-w*px/2,Y-d[6]*px/2,w*px,d[6]*px);}
   x.restore();});
  out[s[0]]=[[s[1]/4,0,1/4,1],[0,cy,spec.span||SPAN,spec.span||SPAN]];});
 out.tex=MHV.tex2(k);return out;}
/* ---------- garment shapes (rest pose metres; s=[armT,legT,armW,legW,headW]) ---------- */
function neckRib(c,ocn,off,w,G2){/* gola canelada lisa: anel que segue o decote em volta do pescoço */var K=c.K,B=c.m.body.cpu.pos,M=120,RW=5,i,k,j;var zs=0,zn=0;for(i=0;i<B.length;i+=3)if(Math.abs(B[i+1]-(K.neck-.03))<.01&&Math.abs(B[i])<.09){zs+=B[i+2];zn++;}var cz=zn?zs/zn:0;
 var VB=[],VG=[];[[B,VB],[G2||[],VG]].forEach(function(SS){var S=SS[0];for(i=0;i<S.length;i+=3){var y=S[i+1];if(y<K.neck-.16||y>K.neck+.03||Math.abs(S[i])>.2)continue;SS[1].push(S[i],y,S[i+2]-cz);}});/* segue o corpo e a própria malha da camiseta */
 function radV(V,th,y,cap){var best=0,dw=Math.PI*2/M*1.6;for(var q=0;q<V.length;q+=3){if(Math.abs(V[q+1]-y)>.007)continue;var a=Math.atan2(V[q],V[q+2]),da=Math.abs(Math.atan2(Math.sin(a-th),Math.cos(a-th)));if(da>dw)continue;var r=Math.hypot(V[q],V[q+2]);if(r<cap&&r>best)best=r;}return best;}
 function rad(th,y){var rb=radV(VB,th,y,9);if(!VG.length||!rb)return rb;return Math.max(rb+.012,radV(VG,th,y,rb+.03));}
 function nl(x,z){var f=sstep(-.04,.04,z),ax=Math.abs(x),front=K.neck-.05+3*ax*ax,back=K.neck-.012;return front*f+back*(1-f);}
 var Y0=[],RR=[];for(k=0;k<M;k++){var th=k/M*Math.PI*2,y=K.neck-.03,r=.06;for(var it=0;it<4;it++){r=rad(th,y)||r;y=nl(Math.sin(th)*r,Math.cos(th)*r+cz);}Y0.push(y);RR.push([]);for(j=0;j<RW;j++){var yy=y-w*j/(RW-1);RR[k].push(rad(th,yy)||r);}}
 for(var s=0;s<3;s++){Y0=Y0.map(function(v,k){return (Y0[(k+M-1)%M]+2*v+Y0[(k+1)%M])/4;});RR=RR.map(function(row,k){return row.map(function(v,j){return (RR[(k+M-1)%M][j]+2*v+RR[(k+1)%M][j])/4;});});}
 var P=[],N=[],I=[];for(j=0;j<RW;j++)for(k=0;k<=M;k++){var kk=k%M,th2=kk/M*Math.PI*2,r2=RR[kk][j]+off,y2=Y0[kk]-w*j/(RW-1);P.push(Math.sin(th2)*r2,y2,cz+Math.cos(th2)*r2);N.push(Math.sin(th2),.15,Math.cos(th2));}
 for(j=0;j<RW-1;j++)for(k=0;k<M;k++){var a0=j*(M+1)+k,a1=a0+1,b0=a0+M+1,b1=b0+1;I.push(a0,b0,a1,a1,b0,b1);}return MHV.mk(P,N,I);}
function neckCut(K,o,x,y,z){var f=sstep(-.04,.04,z),ax=Math.abs(x);var back=K.neck-.012,front=K.neck-.05+3*ax*ax;
 if(o.neck==='v')front=Math.min(front,K.neck-.04-(o.vd||.1)*Math.max(0,1-ax/.075));
 if(o.neck==='scoop')front=Math.min(front,K.neck-.06-(o.vd||.06)*Math.max(0,1-Math.pow(ax/.09,2)));
 if(o.neck==='high')front=K.neck-.005,back=K.neck+.01;
 if(o.neck==='cami'){/* vestido slip: decote reto por cima do busto + alçinhas finas */var sx=o.strapX||.085,sw=o.strap||.009,ds=sw-Math.abs(ax-sx),ln=K.nip[1]+.065-.025*Math.max(0,1-Math.pow(ax/.1,2)),lb=K.nip[1]+.035;if(ds>0)return K.neck+.03-y;return Math.max(ln*f+lb*(1-f)-y,Math.min(ds*4+.004,K.neck+.03-y));}
 return (front*f+back*(1-f))-y;}
function topFn(K,o){var hem=o.hem;return function(x,y,z,s){if(s[4]>.45&&!(o.tank&&o.sx&&Math.abs(x)>.06&&Math.abs(x)<(o.strapX||.085)+(o.strap||.03)+.01&&y<K.neck+.02))return -1;if(s[3]>.5&&y<(o.legY!=null?o.legY:K.cr+.04))return -1;var NC=neckCut(K,o.tank&&o.neck==='crew'?Object.assign({},o,{neck:'scoop',vd:.03}):o,x,y,z);if(o.tank&&o.sx){var ax0=Math.abs(x),sx0=(o.strapX||.085)-.005;if(ax0>sx0-.03)NC=Math.max(NC,Math.min(K.neck+.04-y,(ax0-sx0)*1.2+(NC>0?NC:0)*0));}/* alça contínua por cima do ombro */var v=Math.min(NC,s[2]>.6?9:y-hem+(s[2]>.3?s[2]*.2:0));
  var SZ=0;if(o.tank){var ax=Math.abs(x),top0=(o.strapX||.085)+(o.strap||.03);SZ=o.sx&&ax<top0+.01&&y>K.nip[1];/* alça: passa por cima do ombro até as costas */if(s[2]>.3&&!SZ)v=Math.min(v,(K.shx-.012-Math.abs(x))*.5);{var top=top0,t2=sstep(K.nip[1]-.03,K.nip[1]+.09,y),xa=K.shx+.01+(top-K.shx-.01)*t2;if(y>K.waist)v=Math.min(v,xa-ax);}}
  if(s[2]>.3&&!SZ)v=Math.min(v,(((o.tank||o.tube||o.halter)?-.08:(o.sl==null?.4:o.sl))-s[0])*.1);
  if(o.tube)v=Math.min(v,o.tube-y,.35-s[2]*1.6);
  if(o.halter){var ax2=Math.abs(x);v=Math.min(v,.35-s[2]*1.6);if(y>K.nip[1]+.03)v=Math.min(v,z>0?.028-Math.abs(ax2-(.05-(y-K.nip[1])*.25)):-1);}
  return v;};}
function botFn(K,o){return function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;var v=o.top-y;if(s[3]>.5){if(y<K.cr+.06)v=Math.min(v,(o.len-s[1])*.1);}else v=Math.min(v,y-(K.cr-.04-(o.len>.3?.09:.02)));return v;};}
function sockFn(K,o){return function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(s[1]-1.55,o.h-y);};}
function shoeFn(K,o){return function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(s[1]-(o.from||1.93),y<.012?-1:1);};}
function headFn(K,o){return function(x,y,z,s){if(s[4]<.5)return -1;var f=sstep(-.06,.06,z),cut=(K.brow+(o.fr||.035))*f+(o.bk||K.eye[1]+.035)*(1-f);if(o.ear&&Math.abs(x)>.07&&z<.04&&z>-.06)cut=Math.max(cut,K.eye[1]+.045);return y-cut;};}
/* ---------- lofted (loose) pieces in posed space ---------- */
function hull(c,yl,filt){var P=c.m.body.cpu.pos,S=c.m.body.cpu.seg,pts=[];for(var i=0,n=P.length/3;i<n;i++){if(Math.abs(P[i*3+1]-yl)<.014&&S[i*5+2]<.3&&S[i*5+4]<.3&&(!filt||filt(P[i*3],P[i*3+1],P[i*3+2],i)))pts.push(P[i*3],P[i*3+2]);}return pts;}
/* saia justa abaixo da virilha: contorno por fora das duas coxas, centro fixo, sem ondula\u00e7\u00e3o */
/* anel liso em volta de cada perna (punho da meia): borda reta e limpa */
function legRing(c,y0,y1,off,lip){var B=c.m.body.cpu,A=48,L=4,P=[],I=[];
 [1,-1].forEach(function(sd){var ys=[y0,y1],cx=0,cz=0,n=0,pts=[];for(var i=0,m=B.pos.length/3;i<m;i++){var y=B.pos[i*3+1];if(y>y0-.012&&y<y1+.012&&B.seg[i*5+3]>.5&&B.pos[i*3]*sd>0){pts.push(B.pos[i*3],B.pos[i*3+2]);cx+=B.pos[i*3];cz+=B.pos[i*3+2];n++;}}if(!n)return;cx/=n;cz/=n;
  var rr=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,dx=Math.sin(th),dz=Math.cos(th),hm=0;for(var q=0;q<pts.length;q+=2){var d=(pts[q]-cx)*dx+(pts[q+1]-cz)*dz;if(d>hm)hm=d;}rr.push(hm);}
  for(var s=0;s<3;s++)rr=rr.map(function(v,a){return (rr[(a+A-1)%A]+2*v+rr[(a+1)%A])/4;});
  var base=P.length/3,W=A+1;for(var j=0;j<=L;j++){var t=j/L,y=y0+(y1-y0)*t,ex=off+(lip||0)*Math.sin(t*Math.PI*.5);for(a=0;a<=A;a++){var th2=a/A*Math.PI*2,r=rr[a%A]+ex;P.push(cx+Math.sin(th2)*r,y,cz+Math.cos(th2)*r);}}
  var tp=P.length/3;for(a=0;a<=A;a++){th2=a/A*Math.PI*2;r=rr[a%A]+off*.4;P.push(cx+Math.sin(th2)*r,y1+.001,cz+Math.cos(th2)*r);}
  for(j=0;j<=L;j++)for(a=0;a<A;a++){var p0=base+j*W+a,p1=p0+1,q0=(j<L?p0+W:tp+a),q1=q0+1;I.push(p0,q0,p1,p1,q0,q1);}});
 return MHV.mk(P,accN(P,I),I);}
function tubeFall(K,yTop,yFall){var f=/* como nas fotos de refer\u00eancia: cola no quadril e no bumbum; do ponto mais largo para baixo cai reto (tubo), barra reta passando por cima das duas coxas */
 function(P,N,I){var n=P.length/3,A=64,BS=.008,i,j,a,U=new Uint8Array(n);for(i=0;i<I.length;i++)U[I[i]]=1;
  var zs=-9,zb=9;for(i=0;i<n;i++){if(!U[i])continue;var y=P[i*3+1];if(Math.abs(y-(K.cr+.03))<.01){var z=P[i*3+2];if(z>zs)zs=z;if(z<zb)zb=z;}}var cz=(zs+zb)/2;
  var yMin=9;for(i=0;i<n;i++)if(U[i]&&P[i*3+1]<yMin)yMin=P[i*3+1];var J0=Math.floor(yMin/BS)-1,J1=Math.ceil((yTop+.02)/BS)+1,NJ=J1-J0+1,R=[];for(j=0;j<NJ;j++)R.push(new Float32Array(A));
  function ang(x,z){var t=Math.atan2(x,z-cz);if(t<0)t+=Math.PI*2;return t/(Math.PI*2)*A;}
  for(i=0;i<n;i++){if(!U[i])continue;var x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(y>yTop+.02)continue;var r=Math.hypot(x,z-cz),aj=Math.round(ang(x,z))%A,jj=Math.round(y/BS)-J0;if(jj<0||jj>=NJ)continue;if(r>R[jj][aj])R[jj][aj]=r;}
  /* preenche buracos de \u00e2ngulo e suaviza sem afundar */
  R=R.map(function(row){var o=Array.from(row);for(var k=0;k<A;k++)if(!(o[k]>0)){var l=1,rr=1;while(l<A&&!(o[(k-l+A)%A]>0))l++;while(rr<A&&!(o[(k+rr)%A]>0))rr++;var vl=o[(k-l+A)%A]||0,vr=o[(k+rr)%A]||0;o[k]=(vl*rr+vr*l)/(l+rr);}
   var raw=o.slice();for(var s=0;s<3;s++)o=o.map(function(v,k){return (o[(k+A-1)%A]+2*v+o[(k+1)%A])/4;});return o.map(function(v,k){return Math.max(v,row[k]>0?raw[k]:0);});});
  /* cai reto: de cima para baixo, abaixo do ponto mais largo nunca entra */
  for(j=NJ-2;j>=0;j--){var y=(j+J0)*BS;if(y>yFall)continue;var up=R[j+1],dd=yFall-y,tp=dd<.02?.995:.982;R[j]=R[j].map(function(v,k){return Math.max(v,up[k]*tp);});/* abaixo do bumbum o tecido volta para dentro aos poucos (saia lápis), sem entrar entre as pernas */}
  for(var s2=0;s2<4;s2++)R=R.map(function(row,j){var y=(j+J0)*BS;if(y>yFall+.03)return row;var u=R[Math.min(NJ-1,j+1)],dn=R[Math.max(0,j-1)];return row.map(function(v,k){return Math.max(v,(u[k]+2*v+dn[k]+row[(k+A-1)%A]+row[(k+1)%A])/6);});});
  function Rat(y,t){var fj=y/BS-J0,j0=Math.max(0,Math.min(NJ-1,Math.floor(fj))),j1=Math.min(NJ-1,j0+1),fy=Math.max(0,Math.min(1,fj-j0)),k0=Math.floor(t)%A,k1=(k0+1)%A,ft=t-Math.floor(t);var a0=R[j0][k0]+(R[j0][k1]-R[j0][k0])*ft,a1=R[j1][k0]+(R[j1][k1]-R[j1][k0])*ft;return a0+(a1-a0)*fy;}
  f.R=Rat;f.cz=cz;f.A=A;f.nrm=function(y,t){var th=t/A*Math.PI*2,dt=1.2,dy=.012,r=Rat(y,t),ra=Rat(y,(t+dt)%A),rb=Rat(y,(t-dt+A)%A),ru=Rat(y+dy,t),rd=Rat(y-dy,t),dth=dt/A*Math.PI*2;var s=Math.sin(th),c=Math.cos(th),Tt=[ (ra-rb)/(2*dth)*s+r*c,0,(ra-rb)/(2*dth)*c-r*s],Ty=[(ru-rd)/(2*dy)*s,1,(ru-rd)/(2*dy)*c],nx=Tt[1]*Ty[2]-Tt[2]*Ty[1],ny=Tt[2]*Ty[0]-Tt[0]*Ty[2],nz=Tt[0]*Ty[1]-Tt[1]*Ty[0],l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;if(nx*s+nz*c<0){nx=-nx;ny=-ny;nz=-nz;}return [nx,ny,nz];};
  var ch=new Uint8Array(n);
  for(i=0;i<n;i++){if(!U[i])continue;var x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(y>yTop)continue;var dz=z-cz,r=Math.hypot(x,dz),t=ang(x,z),T=Rat(y,t),w=sstep(yTop,yFall,y);if(T<=r)continue;var nr=r+(T-r)*w;if(r<1e-5){dz=1e-5;r=1e-5;}var k=nr/r;P[i*3]=x*k;P[i*3+2]=cz+dz*k;ch[i]=1;}
  var NN=new Float32Array(n*3);for(var q=0;q<I.length;q+=3){var a1=I[q],b1=I[q+1],c1=I[q+2];if(!ch[a1]&&!ch[b1]&&!ch[c1])continue;var ux=P[b1*3]-P[a1*3],uy=P[b1*3+1]-P[a1*3+1],uz=P[b1*3+2]-P[a1*3+2],vx=P[c1*3]-P[a1*3],vy=P[c1*3+1]-P[a1*3+1],vz=P[c1*3+2]-P[a1*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,fl=Math.hypot(nx,ny,nz)||1;
   var mx=(P[a1*3]+P[b1*3]+P[c1*3])/3,mz=(P[a1*3+2]+P[b1*3+2]+P[c1*3+2])/3-cz,ml=Math.hypot(mx,mz)||1;if(Math.abs(nx*mx+nz*mz)/ml<.3*fl&&Math.abs(ny)<.7*fl)continue;/* tri\u00e2ngulos de lado (dobrados por dentro) n\u00e3o mexem na luz */
   if(nx*mx+nz*mz<0){nx=-nx;ny=-ny;nz=-nz;}[a1,b1,c1].forEach(function(v){NN[v*3]+=nx;NN[v*3+1]+=ny;NN[v*3+2]+=nz;});}
  for(i=0;i<n;i++){if(!ch[i])continue;var l=Math.hypot(NN[i*3],NN[i*3+1],NN[i*3+2]);if(!(l>0))continue;N[i*3]=NN[i*3]/l;N[i*3+1]=NN[i*3+1]/l;N[i*3+2]=NN[i*3+2]/l;}for(i=0;i<n;i++){if(!U[i])continue;var y=P[i*3+1];if(y>yFall+.03)continue;var g=f.nrm(y,ang(P[i*3],P[i*3+2])),wn=sstep(yFall+.03,yFall+.005,y),ax=N[i*3]+(g[0]-N[i*3])*wn,ay=N[i*3+1]+(g[1]-N[i*3+1])*wn,az=N[i*3+2]+(g[2]-N[i*3+2])*wn,l2=Math.hypot(ax,ay,az)||1;N[i*3]=ax/l2;N[i*3+1]=ay/l2;N[i*3+2]=az/l2;}};return f;}
function tubeRing(TF,y0,y1,out,rise){/* parte de baixo: anel liso com a mesma superfície do vestido (emenda invisível) */var A=TF.A,M=120,L=24,P=[],N=[],I=[],G=[],j,k;for(j=0;j<=L;j++){G[j]=[];for(k=0;k<=M;k++){var t=k/M*A,th=k/M*Math.PI*2,bk=Math.max(0,1-Math.abs(th-Math.PI)/.55),bk2=bk*bk*(3-2*bk),yt=y0+(rise||0)*bk2,y=yt+(y1-yt)*j/L,r=TF.R(y,t%A)+out;G[j][k]=[Math.sin(th)*r,y,TF.cz+Math.cos(th)*r];}}for(j=0;j<=L;j++)for(k=0;k<=M;k++){var p=G[j][k],pa=G[j][(k+1)%M===0&&k===M?1:Math.min(M,k+1)],pb=G[j][Math.max(0,k-1)===k?M-1:k-1],pu=G[Math.max(0,j-1)][k],pd=G[Math.min(L,j+1)][k];var tx=[pa[0]-pb[0],pa[1]-pb[1],pa[2]-pb[2]],ty=[pd[0]-pu[0],pd[1]-pu[1],pd[2]-pu[2]];var g=TF.nrm(p[1],(k/M*A)%A);P.push(p[0],p[1],p[2]);N.push(g[0],g[1],g[2]);}for(j=0;j<L;j++)for(k=0;k<M;k++){var a=j*(M+1)+k,b=a+1,c=a+M+1,d=c+1;I.push(a,c,b,b,c,d);}return MHV.mk(P,N,I);}
function closeLegs(K,y1,y2){var f=/* pe\u00e7a \u00fanica: a parte de dentro de cada coxa \u00e9 puxada para o meio e as duas se encontram, fechando reto como vestido (sem cara de short) */function(P,N,I){var n=P.length/3,B={},bk=function(y){return Math.round(y/.01);};
 for(var i=0;i<n;i++){var x=P[i*3],y=P[i*3+1];if(y>y1+.01)continue;var sd=x>=0?1:-1,k=sd+':'+bk(y),e=B[k]||(B[k]={mn:9,mx:-9,zf:-9,zb:9});var ax=x*sd,z0=P[i*3+2];if(ax<e.mn)e.mn=ax;if(ax>e.mx)e.mx=ax;if(z0>e.zf)e.zf=z0;if(z0<e.zb)e.zb=z0;}
 var ch=new Uint8Array(n);for(i=0;i<n;i++){var x=P[i*3],y=P[i*3+1];if(y>y1)continue;var sd=x>=0?1:-1,e=B[sd+':'+bk(y)];if(!e)continue;var xc=(e.mn+e.mx)/2,ax=x*sd;if(ax>=xc)continue;var u=Math.max(0,Math.min(1,(ax-e.mn)/Math.max(1e-4,xc-e.mn))),nx=(-.007+(xc+.007)*u)*sd,t=sstep(y1,y2,y);P[i*3]=x+(nx-x)*t;ch[i]=1;}
 /* frente como saia: o tecido passa reto de uma coxa à outra por cima da virilha, sem afundar no púbis */ var y3=K.cr+.075,y4=K.cr+.035,BS=.008,GB={};for(i=0;i<n;i++){var yv=P[i*3+1];if(yv>y3+BS)continue;var kb=Math.round(yv/BS);(GB[kb]=GB[kb]||[]).push(i);} var HZ={};Object.keys(GB).forEach(function(kb){var L=GB[kb],zmx=-9,zmn=9;L.forEach(function(v){var z=P[v*3+2];if(z>zmx)zmx=z;if(z<zmn)zmn=z;});var zc=(zmx+zmn)/2,pts=L.filter(function(v){return P[v*3+2]>zc;}).map(function(v){return [P[v*3],P[v*3+2]];}).sort(function(p,q){return p[0]-q[0];}),U=[]; pts.forEach(function(pt){while(U.length>=2){var o=U[U.length-2],m=U[U.length-1];if((m[0]-o[0])*(pt[1]-o[1])-(m[1]-o[1])*(pt[0]-o[0])>=0)U.pop();else break;}U.push(pt);});HZ[kb]={U:U,zc:zc};}); function hzAt(kb,x){var e=HZ[kb];if(!e||e.U.length<2)return null;var U=e.U;if(x<=U[0][0]||x>=U[U.length-1][0])return null;for(var s=1;s<U.length;s++)if(x<=U[s][0]){var t2=(x-U[s-1][0])/Math.max(1e-6,U[s][0]-U[s-1][0]);return U[s-1][1]+(U[s][1]-U[s-1][1])*t2;}return null;} for(i=0;i<n;i++){var yv=P[i*3+1];if(yv>y3)continue;var kb=Math.round(yv/BS),fr=(Math.round(yv/BS)*BS-yv)/BS,e=HZ[kb];if(!e||P[i*3+2]<=e.zc)continue;var x=P[i*3],za=hzAt(kb,x),zb2=hzAt(kb+(fr>0?-1:1),x);if(za==null)continue;var hz=(zb2==null?za:za+(zb2-za)*Math.abs(fr)),z=P[i*3+2],w=sstep(y3,y4,yv)*sstep(.11,.07,Math.abs(x));if(hz>z){P[i*3+2]=z+Math.min(.14,hz-z)*w;ch[i]=1;}}
 f.hzf=function(x,y){var kb=Math.round(y/BS),fr=(kb*BS-y)/BS,za=hzAt(kb,x),zb=hzAt(kb+(fr>0?-1:1),x);if(za==null)return zb;return zb==null?za:za+(zb-za)*Math.abs(fr);};
 /* alisa a frente: cada ponto segue a média dos vizinhos e nunca afunda (cai como saia, sem calombo) */ var NB=[];for(var q=0;q<I.length;q+=3){var t3=[I[q],I[q+1],I[q+2]];for(var e2=0;e2<3;e2++){var A2=t3[e2],B2=t3[(e2+1)%3];(NB[A2]=NB[A2]||[]).push(B2);(NB[B2]=NB[B2]||[]).push(A2);}} var FZ=new Uint8Array(n);for(i=0;i<n;i++){var yv=P[i*3+1];if(yv>y3+.01)continue;var e=HZ[Math.round(yv/BS)];if(e&&P[i*3+2]>e.zc-.03&&Math.abs(P[i*3])<.1)FZ[i]=1;} for(var it=0;it<14;it++){var Z2=new Float32Array(n);for(i=0;i<n;i++){Z2[i]=P[i*3+2];if(!FZ[i]||!NB[i])continue;var s3=0,c3=0;NB[i].forEach(function(v){if(FZ[v]){s3+=P[v*3+2];c3++;}});if(!c3)continue;var av=(s3+P[i*3+2]*2)/(c3+2),w=sstep(y3+.01,y4,P[i*3+1])*sstep(.1,.07,Math.abs(P[i*3]));var nz=P[i*3+2]+(Math.max(P[i*3+2],av)-P[i*3+2])*w;if(nz!==P[i*3+2]){Z2[i]=nz;ch[i]=1;}}for(i=0;i<n;i++)P[i*3+2]=Z2[i];}
 var NN=new Float32Array(n*3);for(var q=0;q<I.length;q+=3){var a=I[q],b=I[q+1],c2=I[q+2];if(!ch[a]&&!ch[b]&&!ch[c2])continue;var ux=P[b*3]-P[a*3],uy=P[b*3+1]-P[a*3+1],uz=P[b*3+2]-P[a*3+2],vx=P[c2*3]-P[a*3],vy=P[c2*3+1]-P[a*3+1],vz=P[c2*3+2]-P[a*3+2],nx2=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(Math.abs(nz)<.6*Math.hypot(nx2,ny,nz)&&Math.abs(P[a*3])<.035&&Math.abs(P[b*3])<.035&&Math.abs(P[c2*3])<.035&&Math.max(P[a*3+2],P[b*3+2],P[c2*3+2])>.08)continue;/* a parede de dentro da coxa não escurece a frente */[a,b,c2].forEach(function(v){NN[v*3]+=nx2;NN[v*3+1]+=ny;NN[v*3+2]+=nz;});}
 for(i=0;i<n;i++){if(!ch[i])continue;var l=Math.hypot(NN[i*3],NN[i*3+1],NN[i*3+2])||1,dx=NN[i*3]/l,dy=NN[i*3+1]/l,dz=NN[i*3+2]/l;if(FZ[i]&&Math.abs(P[i*3])<.03?dz<0:dx*N[i*3]+dy*N[i*3+1]+dz*N[i*3+2]<0){dx=-dx;dy=-dy;dz=-dz;}N[i*3]=dx;N[i*3+1]=dy;N[i*3+2]=dz;}var EV=[];for(i=0;i<n;i++){var yv=P[i*3+1];if(yv>y3+.02||Math.abs(P[i*3])>.07)continue;var e=HZ[Math.round(yv/BS)];if(e&&P[i*3+2]>e.zc+.05)EV.push(P[i*3],yv,P[i*3+2]);}f.env=function(x,y){var s=0,ws=0,R=.02;for(var q=0;q<EV.length;q+=3){var dx=EV[q]-x,dy=EV[q+1]-y,d=Math.sqrt(dx*dx+dy*dy);if(d>R)continue;var w=1-d/R;w*=w;s+=EV[q+2]*w;ws+=w;}return ws>0?s/ws:null;};};return f;}
function hugLoft(c,o){var A=72,L=o.L||36,B=c.m.body.cpu,P=[],N=[],I=[],rows=[],acts=[],cz=null;
 for(var j=0;j<=L;j++){var y=o.top+(o.hem-o.top)*j/L,pts=[];for(var i=0,n=B.pos.length/3;i<n;i++){var yy=B.pos[i*3+1];if(Math.abs(yy-y)<.02&&B.seg[i*5+2]<.3&&B.seg[i*5+4]<.3)pts.push(B.pos[i*3],B.pos[i*3+2]);}
  if(cz===null){var s=0;for(var q=1;q<pts.length;q+=2)s+=pts[q];cz=pts.length?s/(pts.length/2):0;}
  var hp=[];for(q=0;q<pts.length;q+=2)hp.push([pts[q],pts[q+1]-cz]);hp.sort(function(p1,p2){return p1[0]-p2[0]||p1[1]-p2[1];});
  function cr2(o2,a2,b2){return (a2[0]-o2[0])*(b2[1]-o2[1])-(a2[1]-o2[1])*(b2[0]-o2[0]);}var lw=[],up=[];hp.forEach(function(p2){while(lw.length>1&&cr2(lw[lw.length-2],lw[lw.length-1],p2)<=0)lw.pop();lw.push(p2);});for(var k2=hp.length-1;k2>=0;k2--){var p3=hp[k2];while(up.length>1&&cr2(up[up.length-2],up[up.length-1],p3)<=0)up.pop();up.push(p3);}var HL=lw.slice(0,-1).concat(up.slice(0,-1));
  /* raio do contorno (casca convexa) em cada dire\u00e7\u00e3o: justo por fora, reto s\u00f3 no v\u00e3o entre as coxas */var row=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,dx=Math.sin(th),dz=Math.cos(th),hm=0;for(var e=0;e<HL.length;e++){var p4=HL[e],p5=HL[(e+1)%HL.length],ex=p5[0]-p4[0],ez=p5[1]-p4[1],den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;var tt2=(p4[0]*ez-p4[1]*ex)/den,uu=(p4[0]*dz-p4[1]*dx)/den;if(tt2>0&&uu>=-1e-6&&uu<=1+1e-6&&tt2>hm)hm=tt2;}row.push(hm);}
  /* contorno real do corpo em cada dire\u00e7\u00e3o (para o tecido afundar de leve entre as coxas) */var act=new Array(A).fill(0);for(q=0;q<pts.length;q+=2){var px=pts[q],pz=pts[q+1]-cz,rq=Math.hypot(px,pz),bq=Math.round((Math.atan2(px,pz)/(Math.PI*2)+1)*A)%A;for(var w2=-1;w2<=1;w2++){var bb=(bq+w2+A)%A;if(rq>act[bb])act[bb]=rq;}}
  if(!pts.length&&rows.length){row=rows[rows.length-1].slice();act=acts[acts.length-1].slice();}rows.push(row);acts.push(act);}
 for(var p=0;p<5;p++)rows=rows.map(function(r,j){return r.map(function(v,a){var u=rows[Math.max(0,j-1)][a],d=rows[Math.min(L,j+1)][a],m=(u+2*v+d)/4;return Math.max(v,m);});});/* nunca menor que o corpo: a perna não atravessa */
 for(p=0;p<2;p++)rows=rows.map(function(r){return r.map(function(v,a){return Math.max(v,(r[(a+A-1)%A]+2*v+r[(a+1)%A])/4);});});
 if(o.cr!=null){/* tecido de verdade: cola em cada coxa, afunda suave s\u00f3 no v\u00e3o entre elas, nunca entra no corpo */var raw=acts;for(p=0;p<8;p++)acts=acts.map(function(r,j){return r.map(function(v,a){return (r[(a+A-1)%A]+r[(a+1)%A]+acts[Math.max(0,j-1)][a]+acts[Math.min(L,j+1)][a]+2*v)/6;});});acts=acts.map(function(r,j){return r.map(function(v,a){return Math.max(v,raw[j][a]-.003);});});
  var H=rows,DP=rows.map(function(r,j){var y=o.top+(o.hem-o.top)*j/L;var mx=o.tight?.024:.014;return y>o.cr+.01?0:y>o.cr-.05?mx*(o.cr+.01-y)/.06:mx*(1-Math.min(1,(o.cr-.05-y)/(o.tight?.6:.22)));});if(o.nodip)DP=DP.map(function(){return 0;});/* reto entre as pernas, como saia de verdade */
  rows=rows.map(function(r,j){return r.map(function(v,a){var th=a/A*Math.PI*2,wa=o.tight?1:sstep(.5,.15,Math.abs(Math.sin(th))),g=v-acts[j][a];return v-Math.min(g,DP[j])*wa*sstep(.006,.022,g);});});
  /* da cintura ao bumbum: segue o corpo de verdade (cintura fechada, bumbum marcado), sem passar reto por cima */var WU=rows.map(function(r,j){var y=o.top+(o.hem-o.top)*j/L;return sstep(o.cr-.005,o.cr+.045,y);});
  rows=rows.map(function(r,j){return r.map(function(v,a){var b2=Math.min(H[j][a],acts[j][a]+.0035);return v+(b2-v)*WU[j];});});
  for(p=0;p<6;p++)rows=rows.map(function(r,j){return r.map(function(v,a){var u=rows[Math.max(0,j-1)][a],d=rows[Math.min(L,j+1)][a],m=(r[(a+A-1)%A]+r[(a+1)%A]+u+d+4*v)/8;var lo=WU[j]>0?Math.min(H[j][a],acts[j][a]+.0035):H[j][a]-DP[j];m=Math.max(m,lo);return DP[j]>0?Math.max(m,Math.min(H[j][a],acts[j][a]+.0035)):m;});});}
 if(o.ref){/* emenda invis\u00edvel: no come\u00e7o, a mesma superf\u00edcie da parte de cima; depois fecha suave nas coxas */var RP=o.ref,mg=(o.margin||.007),RNs=o.refN;if(o.refI){var used={},RQ=[],RN2=[];for(var q0=0;q0<o.refI.length;q0++){var vi=o.refI[q0];if(used[vi])continue;used[vi]=1;RQ.push(RP[vi*3],RP[vi*3+1],RP[vi*3+2]);if(RNs)RN2.push(RNs[vi*3],RNs[vi*3+1],RNs[vi*3+2]);}RP=RQ;if(RNs)RNs=RN2;}hugLoft._RP=RP;hugLoft._RN=RNs;rows=rows.map(function(r,j){var y=o.top+(o.hem-o.top)*j/L,w=sstep(o.blo,o.bhi,y);if(w<=0)return r;var ra=new Array(A).fill(0);for(var q=0;q<RP.length;q+=3){if(Math.abs(RP[q+1]-y)>.012)continue;var px=RP[q],pz=RP[q+2]-cz,rq=Math.hypot(px,pz),bq=Math.round((Math.atan2(px,pz)/(Math.PI*2)+1)*A)%A;if(o.refExact&&rq>r[bq]+.035)continue;/* ignora a manga/braço ao lado do quadril */for(var w2=o.refExact?0:-1;w2<=(o.refExact?0:1);w2++){var bb=(bq+w2+A)%A;if(rq>ra[bb])ra[bb]=rq;}}
  for(var s2=0;s2<3;s2++)ra=ra.map(function(v,a){var l=ra[(a+A-1)%A],rr2=ra[(a+1)%A];return v>0&&l>0&&rr2>0?(l+2*v+rr2)/4:v;});var ro=o.rout0!=null?o.rout0+((o.rout||-.0015)-o.rout0)*sstep(o.top-.01,o.top-.05,y):(o.rout||-.0015);return r.map(function(v,a){return ra[a]>0?v+(Math.max(ra[a]+ro-mg,v)-v)*w:v;});});/* nunca afunda nos vincos: passa reto por cima */
  var HB=rows;for(p=0;p<14;p++)rows=rows.map(function(r,j){var y=o.top+(o.hem-o.top)*j/L;if(y>o.bhi-.012||y<o.blo-.06)return r;return r.map(function(v,a){var u=rows[Math.max(0,j-1)][a],d=rows[Math.min(L,j+1)][a];return Math.max((u+2*v+d)/4,y<o.blo-.01?HB[j][a]-.004:0);});});/* caimento suave do bumbum para baixo, sem dobra */}
 if(o.cr!=null){/* cai reto a partir do ponto mais saliente do bumbum/quadril: o tecido n\u00e3o entra embaixo dele */var hy=o.cr+(o.fallY!=null?o.fallY:.07),tpr=o.taper||.9965;for(var jd=1;jd<=L;jd++){var yd=o.top+(o.hem-o.top)*jd/L;if(yd>hy)continue;rows[jd]=rows[jd].map(function(v,a){return Math.max(v,rows[jd-1][a]*tpr);});}
  for(p=0;p<3;p++)rows=rows.map(function(r,j){var y=o.top+(o.hem-o.top)*j/L;if(y>hy+.03)return r;return r.map(function(v,a){return Math.max(v,(r[(a+A-1)%A]+2*v+r[(a+1)%A]+rows[Math.max(0,j-1)][a]+rows[Math.min(L,j+1)][a])/6);});});}
 rows.forEach(function(r,j){var t=j/L,y=o.top+(o.hem-o.top)*t;for(var a=0;a<=A;a++){var th=a/A*Math.PI*2,rr=r[a%A]+(o.margin||.007)+(o.flare||0)*Math.pow(t,1.3);if(o.pleat)rr+=o.pleat*Math.abs(Math.sin(th*(o.pn||22)))*t;P.push(Math.sin(th)*rr,y,cz+Math.cos(th)*rr);}});
 var W=A+1;for(j=0;j<=L;j++)for(var a=0;a<=A;a++){var l=j*W+(a+A-1)%A,r2=j*W+(a+1)%A,u=Math.max(0,j-1)*W+a,dn=Math.min(L,j+1)*W+a;
  var tx=[P[r2*3]-P[l*3],P[r2*3+1]-P[l*3+1],P[r2*3+2]-P[l*3+2]],ty=[P[dn*3]-P[u*3],P[dn*3+1]-P[u*3+1],P[dn*3+2]-P[u*3+2]],nn=[tx[1]*ty[2]-tx[2]*ty[1],tx[2]*ty[0]-tx[0]*ty[2],tx[0]*ty[1]-tx[1]*ty[0]],ll=Math.hypot(nn[0],nn[1],nn[2])||1;N.push(-nn[0]/ll,-nn[1]/ll,-nn[2]/ll);}
 for(j=0;j<L;j++)for(a=0;a<A;a++){var th2=(a+.5)/A*Math.PI*2,y2=o.top+(o.hem-o.top)*(j+.5)/L;if(o.slit&&y2<o.slit[1]&&Math.abs(Math.atan2(Math.sin(th2-o.slit[0]),Math.cos(th2-o.slit[0])))<.12)continue;var a0=j*W+a,a1=a0+1,b0=a0+W,b1=b0+1;I.push(a0,b0,a1,a1,b0,b1);}
 if(o.refN&&hugLoft._RN){var RP3=hugLoft._RP,RN3=hugLoft._RN;for(var vq=0;vq<P.length/3;vq++){var yv=P[vq*3+1],wv=sstep(o.top-.11,o.top-.035,yv);if(wv<=0)continue;var bd=1e9,bi=-1;for(var q3=0;q3<RP3.length;q3+=3){var dy3=RP3[q3+1]-yv;if(dy3>.02||dy3<-.02)continue;var d3=(RP3[q3]-P[vq*3])*(RP3[q3]-P[vq*3])+dy3*dy3+(RP3[q3+2]-P[vq*3+2])*(RP3[q3+2]-P[vq*3+2]);if(d3<bd){bd=d3;bi=q3;}}if(bi<0||bd>1e-4)continue;var gx=RN3[bi],gy=RN3[bi+1],gz=RN3[bi+2];if(gx*N[vq*3]+gy*N[vq*3+1]+gz*N[vq*3+2]<0){gx=-gx;gy=-gy;gz=-gz;}var ax=N[vq*3]+(gx-N[vq*3])*wv,ay=N[vq*3+1]+(gy-N[vq*3+1])*wv,az=N[vq*3+2]+(gz-N[vq*3+2])*wv,lq=Math.hypot(ax,ay,az)||1;N[vq*3]=ax/lq;N[vq*3+1]=ay/lq;N[vq*3+2]=az/lq;}}
 return MHV.mk(P,N,I);}
function loft(c,o){/* o:{top,hem,flare,margin,pleat,slit,side,A} */var A=o.A||72,L=o.L||30,P=[],N=[],I=[],grid=[],prev=null,cx0=0,cz0=0;
 for(var j=0;j<=L;j++){var y=o.top+(o.hem-o.top)*j/L,pts=hull(c,y,o.side?function(x,yy,z,i){return x*o.side>0&&c.m.body.cpu.seg[i*5+3]>.5;}:null),cx=0,cz=0,n=pts.length/2;
  if(n){for(var q=0;q<pts.length;q+=2){cx+=pts[q];cz+=pts[q+1];}cx/=n;cz/=n;if(!o.side)cx=0;cx0=cx;cz0=cz;}else{cx=cx0;cz=cz0;}
  var row=[],raw=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,sx=Math.sin(th),sz=Math.cos(th),h=0;var hl=0,cw=Math.cos(o.hug!=null?.32:.21);for(q=0;q<pts.length;q+=2){var px=pts[q]-cx,pz=pts[q+1]-cz,d=px*sx+pz*sz;if(d>h)h=d;if(o.fit&&d>0&&d>hl){var pl=Math.hypot(px,pz);if(pl>0&&d/pl>cw)hl=d;}}
   if(o.fit&&n){var ft=o.fitTop!=null?o.fitTop:o.top,wf=Math.max(0,Math.min(1,(ft-y)/(ft-o.fit)));wf=wf*wf*(3-2*wf);h=Math.max(hl,hl+(h-hl)*wf);}
   if(!n&&prev)h=prev[a];raw.push(h);if(prev&&o.drop)h=Math.max(h,prev[a]*o.drop);else if(prev&&!o.tight)h=Math.max(h,prev[a]*.995);row.push(h);}
  for(var it=0;it<3;it++)row=row.map(function(v,a){return (row[(a+A-1)%A]+v*2+row[(a+1)%A])/4;});
  for(var it4=0;it4<3;it4++)raw=raw.map(function(v,a){return Math.max(v,(raw[(a+A-1)%A]+v*2+raw[(a+1)%A])/4);});
  prev=row;grid.push({y:y,cx:cx,cz:cz,r:row,h:raw});}
 if(o.taper){/* contorno das pernas, liso de cima a baixo: a barra afina sem entrar no corpo */var env=grid.map(function(g,j){return g.h.map(function(v,a){var m=v;var DJ=o.hug!=null?0:3;for(var dj=-DJ;dj<=DJ;dj++){var gg=grid[Math.max(0,Math.min(L,j+dj))];if(gg.h[a]>m)m=gg.h[a];}return m;});});
  for(var es=0;es<(o.hug!=null?6:8);es++)env=env.map(function(row,j){return row.map(function(v,a){var u=env[Math.max(0,j-1)][a],d=env[Math.min(L,j+1)][a],m=(u+2*v+d)/4;return o.hug!=null&&es<3?Math.max(v,m):m;});});
  if(o.hug!=null)for(var as=0;as<3;as++)env=env.map(function(row){return row.map(function(v,a){return Math.max(v,(row[(a+A-1)%A]+2*v+row[(a+1)%A])/4);});});grid.forEach(function(g,j){g.h=env[j];});}
 for(var vs=0;vs<6;vs++){var nr=grid.map(function(g,j){if(j===0||j===L)return g.r;return g.r.map(function(v,a){return (grid[j-1].r[a]+2*v+grid[j+1].r[a])/4;});});grid.forEach(function(g,j){g.r=nr[j];});var ncx=grid.map(function(g,j){return j&&j<L?[(grid[j-1].cx+2*g.cx+grid[j+1].cx)/4,(grid[j-1].cz+2*g.cz+grid[j+1].cz)/4]:[g.cx,g.cz];});grid.forEach(function(g,j){g.cx=ncx[j][0];g.cz=ncx[j][1];});}
 grid.forEach(function(g,j){var t=j/L;for(var a=0;a<=A;a++){var th=a/A*Math.PI*2,rb=g.r[a%A];if(o.taper)rb=Math.max(Math.min(g.h[a%A]+.004,rb),rb*(1-o.taper*Math.pow(t,1.1)));if(o.hug!=null)rb=g.h[a%A]+o.hug+.003;var r=rb+(o.margin||.012)+(o.flare||0)*Math.pow(t,1.3);if(o.pleat)r+=o.pleat*Math.abs(Math.sin(th*(o.pn||22)))*t;
   P.push(g.cx+Math.sin(th)*r,g.y,g.cz+Math.cos(th)*r);}});
 var W=A+1;for(j=0;j<=L;j++)for(var a=0;a<=A;a++){var i0=j*W+a,l=j*W+(a+A-1)%A,r2=j*W+(a+1)%A,u=Math.max(0,j-1)*W+a,dn=Math.min(L,j+1)*W+a;
  var tx=[P[r2*3]-P[l*3],P[r2*3+1]-P[l*3+1],P[r2*3+2]-P[l*3+2]],ty=[P[dn*3]-P[u*3],P[dn*3+1]-P[u*3+1],P[dn*3+2]-P[u*3+2]],nn=[tx[1]*ty[2]-tx[2]*ty[1],tx[2]*ty[0]-tx[0]*ty[2],tx[0]*ty[1]-tx[1]*ty[0]],ll=Math.hypot(nn[0],nn[1],nn[2])||1;N.push(-nn[0]/ll,-nn[1]/ll,-nn[2]/ll);}
 for(j=0;j<L;j++)for(a=0;a<A;a++){var th2=(a+.5)/A*Math.PI*2,yy=o.top+(o.hem-o.top)*(j+.5)/L;if(o.slit&&yy<o.slit[1]&&Math.abs(Math.atan2(Math.sin(th2-o.slit[0]),Math.cos(th2-o.slit[0])))<.12)continue;
  var a0=j*W+a,a1=a0+1,b0=a0+W,b1=b0+1;I.push(a0,b0,a1,a1,b0,b1);}
 return MHV.mk(P,N,I);}
/* closed shoe shell lofted along the foot (z) */
function shell(c,collar,m,toe){var BP=c.m.body.cpu.pos,S=c.m.body.cpu.seg,P=[],N=[],I=[];[1,-1].forEach(function(sd){var pts=[],z0=9,z1=-9;
  for(var i=0,n=BP.length/3;i<n;i++)if(S[i*5+3]>.5&&BP[i*3]*sd>0&&BP[i*3+1]<collar){pts.push([BP[i*3],BP[i*3+1],BP[i*3+2]]);z0=Math.min(z0,BP[i*3+2]);z1=Math.max(z1,BP[i*3+2]);}
  var L=34,A=36,rows=[],prev=null;z0-=m*.6;var zt=z1+(toe||.018);
  for(var j=0;j<=L;j++){var z=z0+(zt-z0)*j/L,sl=pts.filter(function(p){return Math.abs(p[2]-z)<.009;}),cx=0,cy=0;
   if(sl.length>3&&z<=z1){var xa=9,xb=-9,yb=0;sl.forEach(function(p){xa=Math.min(xa,p[0]);xb=Math.max(xb,p[0]);yb=Math.max(yb,p[1]);});cx=(xa+xb)/2;var hw=(xb-xa)/2+m,ht=(yb+m)/2;cy=ht;var r=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),ex=sn>0?2.6:5,px=Math.sign(cs)*Math.pow(Math.abs(cs),2/ex)*hw,py=Math.sign(sn)*Math.pow(Math.abs(sn),2/ex)*ht;r.push(Math.hypot(px,py));}
    for(var it=0;it<3;it++)r=r.map(function(v,a){return (r[(a+A-1)%A]+2*v+r[(a+1)%A])/4;});prev={cx:cx,cy:cy,r:r,z:z};rows.push(prev);}
   else if(prev&&z>z1){var t=(z-z1)/(zt-z1),k=Math.sqrt(Math.max(0,1-t*t));rows.push({cx:prev.cx,cy:prev.cy-(1-k)*.004,r:prev.r.map(function(v){return v*Math.max(k,.02);}),z:z});}}
  for(var it2=0;it2<18;it2++){var nr=rows.map(function(rw,j){if(j===0||j===rows.length-1)return rw.r;var p=rows[j-1],q=rows[j+1];return rw.r.map(function(v,a){return Math.max(v,(p.r[a]+2*v+q.r[a])/4);});});rows.forEach(function(rw,j){rw.r=nr[j];});var ny=rows.map(function(rw,j){return j&&j<rows.length-1?(rows[j-1].cy+2*rw.cy+rows[j+1].cy)/4:rw.cy;});rows.forEach(function(rw,j){rw.cy=ny[j];});}
  /* heel end: round it off too */
  var f=rows[0];if(f)for(var e=1;e<=4;e++){var k2=Math.sqrt(1-Math.pow(e/4.2,2));rows.unshift({cx:f.cx,cy:f.cy,r:f.r.map(function(v){return v*k2;}),z:f.z-.006*e});}
  var b=P.length/3,W=A+1;rows.forEach(function(rw){for(var a=0;a<=A;a++){var th=a/A*Math.PI*2,x=rw.cx+Math.cos(th)*rw.r[a%A],y=Math.max(-.002,rw.cy+Math.sin(th)*rw.r[a%A]);P.push(x,y,rw.z);N.push(Math.cos(th),Math.sin(th),0);}});
  for(var j2=0;j2<rows.length-1;j2++)for(a=0;a<A;a++){var a0=b+j2*W+a,a1=a0+1,b0=a0+W,b1=b0+1;I.push(a0,a1,b0,a1,b1,b0);}
  /* recompute normals from geometry */
  for(j2=0;j2<rows.length;j2++)for(a=0;a<=A;a++){var i0=b+j2*W+a,l=b+j2*W+(a+A-1)%A,rr=b+j2*W+(a+1)%A,u=b+Math.max(0,j2-1)*W+a,dn=b+Math.min(rows.length-1,j2+1)*W+a;
   var tx=[P[rr*3]-P[l*3],P[rr*3+1]-P[l*3+1],P[rr*3+2]-P[l*3+2]],tz=[P[dn*3]-P[u*3],P[dn*3+1]-P[u*3+1],P[dn*3+2]-P[u*3+2]],nn=[tx[1]*tz[2]-tx[2]*tz[1],tx[2]*tz[0]-tx[0]*tz[2],tx[0]*tz[1]-tx[1]*tz[0]],ll=Math.hypot(nn[0],nn[1],nn[2]);if(ll>1e-9){N[i0*3]=nn[0]/ll;N[i0*3+1]=nn[1]/ll;N[i0*3+2]=nn[2]/ll;}}});
 return MHV.mk(P,N,I);}
/* soles: prism under each foot */

/* pés: medidas de cada pé para chinelos e sandálias */
function footGeo(c){if(c._fg)return c._fg;var BP=c.m.body.cpu.pos,S=c.m.body.cpu.seg,G={};[1,-1].forEach(function(sd){var fp=[];for(var i=0,n=BP.length/3;i<n;i++)if(S[i*5+3]>.5&&S[i*5+1]>1.9&&BP[i*3]*sd>0&&BP[i*3+1]<.12)fp.push([BP[i*3],BP[i*3+1],BP[i*3+2]]);
  var hz=9,tz=-9;fp.forEach(function(p){hz=Math.min(hz,p[2]);tz=Math.max(tz,p[2]);});var L=tz-hz,bot=fp.filter(function(p){return p[1]<.03;}),cx=0,cz=0;bot.forEach(function(p){cx+=p[0];cz+=p[2];});cx/=bot.length;cz/=bot.length;
  var A=72,ring=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,sx=Math.sin(th),sz=Math.cos(th),hh=0;bot.forEach(function(p){var dx=p[0]-cx,dz=p[2]-cz,l=Math.hypot(dx,dz);if(l>0&&(dx*sx+dz*sz)/l>.985&&l>hh)hh=l;});ring.push(hh);}
  for(var a2=0;a2<A;a2++)if(!ring[a2])ring[a2]=Math.max(ring[(a2+A-1)%A],ring[(a2+1)%A]);
  for(var it=0;it<2;it++)ring=ring.map(function(v,a){return Math.max(v,(ring[(a+A-1)%A]+v*2+ring[(a+1)%A])/4);});ring=ring.map(function(v,a){return (ring[(a+A-1)%A]+v*2+ring[(a+1)%A])/4;});
  var toes=fp.filter(function(p){return p[2]>tz-.05;}),ix=sd*9;toes.forEach(function(p){if(Math.abs(p[0])<Math.abs(ix))ix=p[0];});var heel=fp.filter(function(p){return p[2]<hz+.03;}),hx=0;heel.forEach(function(p){hx+=p[0];});hx/=heel.length||1;
  G[sd]={fp:fp,hz:hz,tz:tz,L:L,cx:cx,cz:cz,ring:ring,A:A,ix:ix+sd*.012,hx:hx};});return c._fg=G;}
function footTop(f,x,z){var t=0;f.fp.forEach(function(p){if(Math.abs(p[0]-x)<.009&&Math.abs(p[2]-z)<.009&&p[1]>t)t=p[1];});return t;}
function footSole(c,G,h){var P=[],I=[];[1,-1].forEach(function(sd){var f=G[sd],A=f.A,b=P.length/3,lv=[[-h,-.004],[-h+.004,0],[.004,0],[.008,-.004]],mg=.007;
  lv.forEach(function(l){for(var a=0;a<A;a++){var th=a/A*Math.PI*2,r=f.ring[a]+mg+l[1];P.push(f.cx+Math.sin(th)*r,l[0],f.cz+Math.cos(th)*r);}});
  for(var k=0;k<lv.length-1;k++)for(var a=0;a<A;a++){var a1=(a+1)%A,p0=b+k*A+a,p1=b+k*A+a1;I.push(p0,p0+A,p1,p1,p0+A,p1+A);}
  var tc=P.length/3;P.push(f.cx,.008,f.cz);var bc=tc+1;P.push(f.cx,-h,f.cz);for(a=0;a<A;a++){var a2=(a+1)%A;I.push(tc,b+3*A+a2,b+3*A+a);I.push(bc,b+a,b+a2);}});
 var N=accN(P,I);if(N[1]>0)N=N.map(function(v){return -v;});return MHV.mk(P,N,I);}
function thongStraps(c,G,rad,lift){lift=lift||0;var P=[],N=[],I=[];[1,-1].forEach(function(sd){var f=G[sd],pz=f.tz-.058,px=f.ix+sd*.012,pt=[px,footTop(f,px,pz)+.004+lift,pz-.004];
  var zA=f.hz+f.L*.5,A=f.A,inn=null,out=null;for(var a=0;a<A;a++){var th=a/A*Math.PI*2,r=f.ring[a]+.004,x=f.cx+Math.sin(th)*r,z=f.cz+Math.cos(th)*r;if(Math.abs(z-zA)<.012){if(!inn||Math.abs(x)<Math.abs(inn[0]))inn=[x,.008,z];if(!out||Math.abs(x)>Math.abs(out[0]))out=[x,.008,z];}}
  [inn,out].forEach(function(e){if(!e)return;var pts=[];for(var k=0;k<=16;k++){var t=k/16,x=pt[0]+(e[0]-pt[0])*t,z=pt[2]+(e[2]-pt[2])*t,y=pt[1]+(e[1]-pt[1])*t;y=Math.max(y,footTop(f,x,z)+.004+lift);pts.push([x,y,z]);}
   for(var it=0;it<6;it++)pts=pts.map(function(p,i){if(!i||i===pts.length-1)return p;var q=[(pts[i-1][0]+2*p[0]+pts[i+1][0])/4,(pts[i-1][1]+2*p[1]+pts[i+1][1])/4,(pts[i-1][2]+2*p[2]+pts[i+1][2])/4];q[1]=Math.max(q[1],footTop(f,q[0],q[2])+.004);return q;});
   tubeFree(pts,rad,P,N,I);});
  tubeFree([[px,.006,pz],[px,(pt[1]+.006)/2,pz-.002],pt],.0028,P,N,I);});
 return MHV.mk(P,N,I);}
function soles(c,h,m,round){var P=[],N=[],I=[],BP=c.m.body.cpu.pos,S=c.m.body.cpu.seg;[1,-1].forEach(function(sd){var pts=[];for(var i=0,n=BP.length/3;i<n;i++)if(S[i*5+3]>.5&&S[i*5+1]>1.9&&BP[i*3+1]<.05&&BP[i*3]*sd>0)pts.push([BP[i*3],BP[i*3+2]]);
  var cx=0,cz=0;pts.forEach(function(p){cx+=p[0];cz+=p[1];});cx/=pts.length;cz/=pts.length;var A=40,ring=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,sx=Math.sin(th),sz=Math.cos(th),hh=0;pts.forEach(function(p){var d=(p[0]-cx)*sx+(p[1]-cz)*sz;if(d>hh)hh=d;});ring.push(hh+m);}
  for(var it=0;it<4;it++)ring=ring.map(function(v,a){return (ring[(a+A-1)%A]+v*2+ring[(a+1)%A])/4;});
  var b=P.length/3;for(var k=0;k<2;k++)for(a=0;a<A;a++){var th3=a/A*Math.PI*2,r=ring[a]-(k&&round?.004:0);P.push(cx+Math.sin(th3)*r,k?.01:-h,cz+Math.cos(th3)*r);N.push(Math.sin(th3),k?.6:-.3,Math.cos(th3));}
  var tc=P.length/3;P.push(cx,.01,cz);N.push(0,1,0);for(a=0;a<A;a++){var a1=(a+1)%A;I.push(b+a,b+a1,b+A+a,b+a1,b+A+a1,b+A+a);I.push(tc,b+A+a,b+A+a1);}});
 return MHV.mk(P,N,I);}
function accN(P,I){var N=new Array(P.length).fill(0);for(var i=0;i<I.length;i+=3){var a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[d]-P[a],vy=P[d+1]-P[a+1],vz=P[d+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;[a,b,d].forEach(function(t){N[t]+=nx;N[t+1]+=ny;N[t+2]+=nz;});}
 for(i=0;i<N.length;i+=3){var l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l;}return N;}
/* boné justo: copa que acompanha a cabeça, sem buracos */
function capCutF(c){if(c._capCut)return c._capCut;var K=c.K,cz=CORD.midZ(c.m.body,K.eye[1]+.03);return c._capCut=function(x,z){var dz=z-cz,r=Math.hypot(x,dz)||1,f=sstep(-.06,.06,cz+dz/r*.09);return {y:(K.brow+.012)*f+(K.eye[1]-.02)*(1-f),f:f};};}
function capDome(c,fr,bk,off,band){var K=c.K,b=c.m.body,R=b.cpu.rst,cz=CORD.midZ(b,K.eye[1]+.03),A=56,L=18,P=[],I=[],yt=-9,lim=function(x,y,z){return y>K.eye[1]-.06&&Math.abs(x)<.13;};
 for(var i=0;i<R.length;i+=3)if(Math.abs(R[i])<.03&&R[i+1]>yt&&R[i+1]<K.neck+.4)yt=R[i+1];
 function cut(th){var f=sstep(-.06,.06,cz+Math.cos(th)*.09);return (K.brow+fr)*f+bk*(1-f);}
 var rows=[];for(var j=0;j<=L;j++){var u=j/L,row=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,y0=cut(th),y=y0+((band?y0+.034:yt-.03)-y0)*u,p=CORD.radial(b,0,cz,th,y,lim);row.push([th,y,p?Math.hypot(p[0],p[2]-cz):null]);}rows.push(row);}
 rows.forEach(function(row,j){row.forEach(function(q,a){if(q[2]==null)q[2]=j?rows[j-1][a][2]:.08;});});
 for(var it=0;it<4;it++)rows.forEach(function(row){var r2=row.map(function(q,a){return (row[(a+A-1)%A][2]+2*q[2]+row[(a+1)%A][2])/4;});row.forEach(function(q,a){q[2]=Math.max(q[2],r2[a]);});});
 for(it=0;it<3;it++)for(j=1;j<L;j++)rows[j].forEach(function(q,a){q[2]=Math.max(q[2],(rows[j-1][a][2]+q[2]*2+rows[j+1][a][2])/4);});
 rows.forEach(function(row,j){var of2=off+.002*Math.pow(j/L,1.5)+.002*Math.max(0,1-j/4);row.forEach(function(q){var th=q[0];q[3]=of2;P.push(Math.sin(th)*(q[2]+of2),q[1],cz+Math.cos(th)*(q[2]+of2));});});
 c._capEdge={cz:cz,A:A,r:rows[0].map(function(q){return q[2]+q[3];}),y:rows[0].map(function(q){return q[1];})};
 var E=band?0:4,top=rows[L];for(var e=1;e<=E;e++){var s=Math.cos(e/(E+1)*Math.PI/2),dy=Math.sin(e/(E+1)*Math.PI/2);top.forEach(function(q){var th=q[0];P.push(Math.sin(th)*(q[2]+q[3])*s,yt-.03+(.03+q[3])*dy,cz+Math.cos(th)*(q[2]+q[3])*s);});}
 var NR=L+1+E;for(j=0;j<NR-1;j++)for(a=0;a<A;a++){var a1=(a+1)%A,p0=j*A+a,p1=j*A+a1,q0=p0+A,q1=p1+A;I.push(p0,q0,p1,p1,q0,q1);}
 if(!band){var ap=P.length/3;P.push(0,yt+off+.004,cz);for(a=0;a<A;a++)I.push((NR-1)*A+a,ap,(NR-1)*A+(a+1)%A);}
 var N=accN(P,I);var o=I.slice(0,3),t=[P[o[0]*3]-0,P[o[0]*3+2]-cz];if(N[o[0]*3]*t[0]+N[o[0]*3+2]*t[1]<0)N=N.map(function(v){return -v;});
 return MHV.mk(P,N,I);}
/* aba do boné: sai para a frente em forma de D, levemente curvada */
function capVisor(c,y,len,off){var K=c.K,b=c.m.body,cz=CORD.midZ(b,K.eye[1]+.03),A=28,P=[],I=[],lim=function(x,yy,z){return yy>K.eye[1]-.06&&Math.abs(x)<.13;},inn=[];
 for(var a=0;a<=A;a++){var th=-1.25+2.5*a/A,p=CORD.radial(b,0,cz,th,y,lim),r=(p?Math.hypot(p[0],p[2]-cz):.085)+off;inn.push([Math.sin(th)*r,cz+Math.cos(th)*r]);}
 var zf=inn[A/2][1];
 for(var k=0;k<2;k++)inn.forEach(function(q,a){var t=(a/A-.5)*2,L2=len*Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),2.2))),ox=q[0]*(1+.05*(1-Math.abs(t))),oz=Math.max(q[1],zf-.012)+L2,dy=-.006-.012*t*t-.004*L2/len;
  var th2=k?.004:0;P.push(q[0],y+th2,q[1]);P.push(ox,y+dy+th2,oz);});
 var W=(A+1)*2;for(var a=0;a<A;a++){var i=a*2;I.push(i,i+1,i+2,i+1,i+3,i+2);I.push(W+i,W+i+2,W+i+1,W+i+1,W+i+2,W+i+3);I.push(i+1,W+i+1,i+3,i+3,W+i+1,W+i+3);}
 I.push(0,W,1,1,W,W+1);I.push(A*2,A*2+1,W+A*2,A*2+1,W+A*2+1,W+A*2);
 return MHV.mk(P,accN(P,I).map(function(v,i){return v;}),I);}
function capBill(c,y,len,curve){var K=c.K,P=[],N=[],I=[],A=24,R=[];for(var a=0;a<=A;a++){var th=-1.2+2.4*a/A,sx=Math.sin(th),sz=Math.cos(th);var p=CORD.radial(c.m.body,0,0,th,y,function(x,yy,z){return yy>1.45;});var r=p?Math.hypot(p[0],p[2]):.09;R.push([sx,sz,r+(c._billOff||.022)]);}
 for(var k=0;k<2;k++)R.forEach(function(q,a){var t=Math.abs(a/A-.5)*2,L2=len*Math.sqrt(Math.max(0,1-Math.pow(t,2.4)));var d=[[q[2],y],[q[2]+L2,y-.012-curve*t*0+(-.004)]];for(var e=0;e<2;e++){var rr=d[e][0],yy=d[e][1]+(k?.0045:0)-curve*t*t*(e?1:0);P.push(q[0]*rr,yy,q[1]*rr);N.push(0,k?1:-1,0);}});
 var W=(A+1)*2;for(var a=0;a<A;a++){var i=a*2;I.push(i,i+1,i+2,i+1,i+3,i+2);I.push(W+i,W+i+2,W+i+1,W+i+1,W+i+2,W+i+3);I.push(i+1,W+i+1,i+3,i+3,W+i+1,W+i+3);}
 return MHV.mk(P,N,I);}
function box(c,s,col){var P=[],N=[],I=[];var F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];F.forEach(function(n){var u=[n[1],n[2],n[0]],v=[n[1]*n[2]-n[2]*n[1]||n[2],n[0],n[1]];var b=P.length/3;var a=[Math.abs(n[0])?0:1,Math.abs(n[1])?0:1,Math.abs(n[2])?0:1];
  var ax=[];for(var k=0;k<3;k++)if(!n[k])ax.push(k);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(function(q){var p=[0,0,0];for(var k=0;k<3;k++)p[k]=n[k]*s[1][k];p[ax[0]]=q[0]*s[1][ax[0]];p[ax[1]]=q[1]*s[1][ax[1]];P.push(s[0][0]+p[0],s[0][1]+p[1],s[0][2]+p[2]);N.push(n[0],n[1],n[2]);});I.push(b,b+1,b+2,b,b+2,b+3);});
 return MHV.mk(P,N,I);}
function cords(c,paths,rad){var P=[],N=[],I=[];paths.forEach(function(p){CORD.tube(c.m.body,p,rad,.001,P,N,I);});return MHV.mk(P,N,I);}
function glasses(c,o){var K=c.K,e=K.eye,P=[],N=[],I=[],zf=K.eyeF+.012,lw={round:.019,rect:.023,cat:.023,shield:.062}[o.kind],lh={round:.019,rect:.015,cat:.016,shield:.021}[o.kind];
 (o.kind==='shield'?[1]:[1,-1]).forEach(function(sd){var cx=o.kind==='shield'?0:sd*(e[0]+.004),b=P.length/3,A=40,cy=e[1]+.002;for(var a=0;a<A;a++){var th=a/A*Math.PI*2,x=Math.cos(th),y=Math.sin(th);if(o.kind!=='round'){var ex=o.kind==='shield'?3.2:4;x=Math.sign(x)*Math.pow(Math.abs(x),2/ex);y=Math.sign(y)*Math.pow(Math.abs(y),2/ex);}
   if(o.kind==='cat'&&y>0)y*=1+Math.max(0,x*sd)*.7;if(o.kind==='shield'&&y<0)y*=1-Math.pow(1-Math.abs(x),3)*.45;var X=cx+x*lw;P.push(X,cy+y*lh,zf-X*X*2.2);N.push(x*.2,y*.2,1);}P.push(cx,cy,zf+.002);N.push(0,0,1);for(a=0;a<A;a++)I.push(b+A,b+a,b+(a+1)%A);});
 var lens=MHV.mk(P,N,I);var fr=[];var ring=function(b0,A){var pts=[];for(var a=0;a<=A;a++){var q=b0+(a%A);pts.push([P[q*3],P[q*3+1],P[q*3+2]+.001]);}return pts;};var nl=o.kind==='shield'?1:2;for(var li=0;li<nl;li++)fr.push(ring(li*41,40));
 var ex2=o.kind==='shield'?lw:e[0]+.004+lw;[1,-1].forEach(function(sd){fr.push([[sd*ex2,e[1]+.008,zf-ex2*ex2*2.2],[sd*.074,e[1]+.012,K.eyeF-.035],[sd*.077,e[1]+.0,K.eyeF-.1]]);});
 if(o.kind!=='shield')fr.push([[e[0]+.004-lw*.95,e[1]+.008,zf],[0,e[1]+.011,zf+.003],[-(e[0]+.004)+lw*.95,e[1]+.008,zf]]);
 var Pf=[],Nf=[],If=[];fr.forEach(function(pts){tubeFree(pts,o.kind==='round'?.0012:.0019,Pf,Nf,If);});return [lens,MHV.mk(Pf,Nf,If)];}
function tubeFree(pts,rad,P,N,I){var S=6,base=P.length/3;for(var i=0;i<pts.length;i++){var a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(t[0],t[1],t[2])||1;t=t.map(function(v){return v/l;});var u=Math.abs(t[1])<.9?[0,1,0]:[1,0,0],w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]];l=Math.hypot(w[0],w[1],w[2]);w=w.map(function(v){return v/l;});u=[w[1]*t[2]-w[2]*t[1],w[2]*t[0]-w[0]*t[2],w[0]*t[1]-w[1]*t[0]];
 for(var k=0;k<S;k++){var an=k/S*Math.PI*2,cs=Math.cos(an),sn=Math.sin(an),d=[u[0]*cs+w[0]*sn,u[1]*cs+w[1]*sn,u[2]*cs+w[2]*sn];P.push(pts[i][0]+d[0]*rad,pts[i][1]+d[1]*rad,pts[i][2]+d[2]*rad);N.push(d[0],d[1],d[2]);}
 if(i>0)for(k=0;k<S;k++){var a0=base+(i-1)*S+k,a1=base+(i-1)*S+(k+1)%S,b0=base+i*S+k,b1=base+i*S+(k+1)%S;I.push(a0,b0,a1,a1,b0,b1);}}}
/* ---------- the wardrobe ---------- */
var BK='#151515',WH='#f2f2f2';
function tee(col,o){return Object.assign({t:'top',col:col,sl:.42,neck:'crew',hemR:-.02,off:.009,smooth:14},o||{});}
var W={
 tsufocus:tee(BK,{dec:{f:[['pr','focus','',0,.21]],b:[['pr','semsufoco','',0,.24]]},fy:.07,by:.12}),
 tcirc:tee(BK,{dec:{f:[['pr','circF','',0,.09,.06]],b:[['pr','circB','',0,.26]]},fy:.06,by:.13}),
 jersey:tee('#e6b916',{neck:'v',vd:.04,polo:'#e6b916',dec:{span:.3,f:[['pr','cbf','',0,.07,.085],['pr','jerS','',0,.042,-.085]]},fy:.07}),
 tdragon:tee('#121212',{dec:{f:[['logo','',WH,0,.1,.065]],b:[['pr','dragon','',0,.3]]},fy:.08,by:.16}),
 tgrafite:tee('#121212',{dec:{f:[['sym','',WH,0,.05,.07]],b:[['pr','grafite','',0,.3]]},fy:.06,by:.14}),
 tsuccess:tee('#1c1f3b',{dec:{f:[['logo','',WH,0,.1,.065]]},fy:.08}),
 tbegeest:tee('#958c62',{dec:{f:[['pr','pdF','',0,.1,.085]],b:[['pr','pdB','',0,.3]]},fy:.08,by:.15}),
 hverde:tee('#5d5b4c',{sl:1.96,off:.03,loose:1,pocket:1,hood:'#5d5b4c',smooth:10,rib:1,cuffs:1,hemBand:'#5d5b4c',dec:{f:[['nil','','',-.17,.01],['oval','#6b695a','#47463b',-.035,.085,0,'rgba(25,25,18,.8)']]},fy:.1}),
 hbege:tee('#d9c7a7',{sl:1.96,off:.03,loose:1,pocket:1,hood:'#d9c7a7',smooth:10,rib:1,cuffs:1,hemBand:'#d9c7a7',dec:{f:[['nil','','',-.17,.01],['oval','#cdb995','#a8946f',-.035,.085,0,'rgba(80,60,35,.7)']]},fy:.1}),
 hoff:tee('#ece8df',{sl:1.96,off:.03,loose:1,pocket:1,hood:'#ece8df',smooth:10,rib:1,cuffs:1,hemBand:'#ece8df',dec:{f:[['nil','','',-.17,.01],['oval','#e0dbcf','#b8b2a4',-.035,.085,0,'rgba(70,65,55,.6)']]},fy:.1}),
 tbranca:tee(WH,{dec:{f:[['logo','','#111',0,.17]],b:[['logo','','#111',0,.3]]},fy:.1,by:.1}),
 regata:tee(BK,{tank:1,neck:'scoop',vd:.07,strap:.045,strapX:.08,off:.017,dec:{f:[['sym','',WH,0,.06]],b:[['logo','',WH,0,.22]]},fy:.12,by:.12}),
 regatab:tee(WH,{tank:1,neck:'scoop',vd:.07,strap:.045,strapX:.08,off:.017,dec:{f:[['sym','','#151515',0,.06]],b:[['logo','','#151515',0,.22]]},fy:.12,by:.12}),
 regatas:tee(BK,{tank:1,neck:'scoop',vd:.07,strap:.045,strapX:.08,off:.017,dec:{f:[['sym','',WH,0,.15,.085]]},fy:.43}),/* S grande na barra, lado esquerdo de quem veste */
 babylook:tee(BK,{sl:.3,off:.004,hemR:.0,dec:{f:[['pr','circF','',0,.08,.05]],b:[['pr','circB','',0,.2]]},fy:.07,by:.12}),
 cropp:tee(BK,{sl:.3,off:.004,crop:1,dec:{f:[['pr','focus','',0,.14]],b:[['pr','semsufoco','',0,.2]]},fy:.07,by:.12}),
 cropdragon:tee('#121212',{sl:.35,off:.004,crop:1,dec:{f:[['logo','',WH,0,.08,.055]],b:[['pr','dragon','',0,.2]]},fy:.08,by:.12}),
 topfaixa:{t:'top',col:WH,tube:0,band:1,off:.003,smooth:3,dec:{f:[['sym','','#111',0,.15]],b:[['logo','','#111',0,.12]]},fy:.2,by:.18},
 halter:{t:'top',col:BK,halter:1,neck:'v',vd:.12,crop:1,off:.003,smooth:3,dec:{f:[['sym','',WH,0,.04]]},fy:.02},
 canelado:tee('#ece8df',{tank:1,strap:.022,strapX:.08,crop:1,off:.003,pat:2,neck:'scoop',dec:{f:[['logo','','#111',0,.12]]},fy:.02}),
 topsfc:tee(BK,{tank:1,strap:.03,strapX:.07,crop:2,off:.003,neck:'scoop',dec:{f:[['sym','',WH,0,.15]]},fy:.2}),
 cropjersey:tee('#efeee6',{neck:'v',vd:.06,sleeveCol:'#d8b414',polo:'#ffffff',crop:1,off:.005,dec:{span:.74,f:[['pr','jerF','',0,.56]],b:[['pr','jerB','',0,.5]]},fy:.31,by:.32}),
 cropverde:tee('#5d5b4c',{sl:1.96,off:.03,loose:1,pocket:1,hood:'#5d5b4c',smooth:10,rib:1,crop:1,cuffs:1,hemBand:'#5d5b4c',dec:{f:[['nil','','',-.17,.01],['oval','#6b695a','#47463b',-.035,.085,0,'rgba(25,25,18,.8)']]},fy:.1}),
 decotev:tee(BK,{tank:1,strap:.03,strapX:.08,crop:1,neck:'v',vd:.13,off:.003,dec:{f:[['sym','',WH,0,.11]],b:[['logo','',WH,0,.13]]},fy:.25,by:.14}),
 tomara:{t:'top',col:BK,tube:1,crop:1,off:.004,smooth:4,dec:{f:[['sym','',WH,0,.15]]},fy:.2},
 corset:{t:'top',col:'#1b1b1b',tube:1,crop:3,off:.004,smooth:4,pat:7,dec:{f:[['sym','',WH,0,.15]]},fy:.2},
 /* jackets */
 cortavento:tee(BK,{t:'coat',sl:1.96,off:.036,smooth:10,neck:'high',zip:WH,hemBand:WH,dec:{f:[['sym','',WH,0,.075,.085],['logo','',WH,.005,.1,-.085]]},fy:.13,by:.12}),
 cortaverde:tee('#5b6440',{t:'coat',sl:1.96,off:.036,smooth:10,neck:'high',zip:BK,dec:{f:[['sym','',BK,0,.075,.085],['logo','',BK,.005,.1,-.085]]},fy:.13,by:.12}),
 jeansjk:tee('#4b6a96',{t:'coat',sl:2.0,off:.034,smooth:10,neck:'v',vd:.08,pat:1,btn:1,dec:{f:[['sym','',WH,0,.07,.09],['logo','',WH,.005,.095,-.09]]},fy:.16,by:.14}),
 puffer:tee('#1b1b1b',{t:'coat',sl:1.96,off:.048,smooth:16,neck:'high',pat:3,zip:'#333',dec:{f:[['sym','',WH,0,.075,.09],['logo','',WH,.005,.1,-.09]]},fy:.13,by:.13}),
 bomber:tee('#cbbfae',{t:'coat',sl:1.96,off:.038,smooth:10,neck:'high',zip:BK,hemBand:BK,dec:{f:[['sym','',BK,0,.075,.085],['logo','',BK,.005,.1,-.085]]},fy:.13,by:.13}),
 /* pants */
 cargo:{t:'bot',col:'#1b1b1b',len:1.97,flare:.03,off:.014,cargo:'#222',dec:{f:[['logo','',WH,0,.07,-.12]],f2:[['sym','',WH,-.3,.14,.1]]}},
 camo:{t:'bot',col:'#5b5f3c',len:1.97,flare:.035,off:.014,pat:5,cargo:'#5b5f3c'},
 jeans:{t:'bot',col:'#3d5a85',len:1.97,flare:.045,off:.016,pat:1,dec:{f:[['logo','',WH,0,.07,-.12]],f2:[['sym','',WH,-.3,.14,.1]]}},
 jogger:{t:'bot',col:'#8a8a8a',len:1.95,flare:.02,off:.012,cuff:'#6a6a6a',dec:{f:[['logo','','#151515',0,.07,-.12]],f2:[['sym','','#151515',-.3,.14,.1]]}},
 wide:{t:'bot',col:'#ece8df',len:2.12,flare:.09,off:.012,loft:1,dec:{f2:[['sym','','#151515',-.47,.14,.1]]}},
 legging:{t:'bot',col:BK,len:2.0,off:.002,dec:{f:[['logo','',WH,0,.06,-.12]],f2:[['sym','',WH,-.47,.13,.1]]}},
 cargobege:{t:'bot',col:'#cdbd9d',len:1.97,flare:.035,off:.014,cargo:'#bba985',dec:{f:[['logo','','#151515',0,.07,-.12]],f2:[['sym','','#151515',-.47,.14,.1]]}},
 sfc:{t:'bot',col:BK,len:.72,flare:.03,off:.014,dec:{span:.5,f:[['oval','#111111','#f2f2f2',.07,.085,.1,'rgba(255,255,255,.9)','hem']]}},
 /* skirts */
 saiap:{t:'skirt',col:BK,hemD:0.165,flare:.03,dec:{f:[['logo','',WH,0,.07,-.1]]}},
 xadrez:{t:'skirt',col:'#2a2a2a',hemD:0.18,flare:.06,pat:4,patC:'#8a1c22',pleat:.008},
 jeansmidi:{t:'skirt',col:'#4b6a96',hemD:0.34,flare:.05,pat:1,slit:[0,.5]},
 longa:{t:'skirt',col:BK,hemD:.92,ankle:1,flare:.07,slit:[.5,.62]},
 saiacargo:{t:'skirt',col:'#cdbd9d',hemD:0.29,flare:.06,slit:[0,.38]},
 /* shorts */
 shortsfc:{t:'bot',col:BK,len:.24,flare:.03,off:.012,dec:{span:.5,f:[['oval','#111111','#f2f2f2',.05,.07,.1,'rgba(255,255,255,.9)','hem']]}},
 shortjeans:{t:'bot',col:'#5b7fb0',len:.22,flare:.02,off:.008,pat:1},
 ciclista:{t:'bot',col:BK,len:.62,off:.002,dec:{f:[['logo','',WH,0,.05,-.12]]}},
 shortmol:{t:'bot',col:'#d9c7a7',len:.24,flare:.02,off:.012,dec:{span:.5,f:[['sym','','#151515',.05,.065,.1,null,'hem']]}},
 berm:{t:'bot',col:'#1d1d1d',len:.82,flare:.04,off:.016,cargo:'#262626',dec:{f:[['logo','',WH,0,.07,-.12]]}},
 bermbege:{t:'bot',col:'#cdbd9d',len:.8,flare:.035,off:.014,dec:{span:.5,f:[['sym','','#151515',.07,.08,.1,null,'hem']]}},
 jorts:{t:'bot',col:'#3d5a85',len:.86,flare:.05,off:.016,pat:1,dec:{span:.5,f:[['sym','',WH,.07,.08,.1,null,'hem']]}},
 /* dresses: top part + lofted skirt */
 vtee:{t:'dress',top:tee(BK,{sl:.45,off:.012,smooth:6}),hemD:0.2,flare:.05,col:'#141414',dec:{f:[['pr','circF','',0,.09,.06]],b:[['pr','circB','',0,.26]]},fy:.06,by:.13},
 vgraf:{t:'dress',top:tee('#121212',{sl:.45,off:.012,smooth:6}),hemD:0.2,flare:.05,col:'#121212',dec:{f:[['sym','',WH,0,.05,.07]],b:[['pr','grafite','',0,.3]]},fy:.08,by:.14},
 slip:{t:'dress',top:{t:'top',tank:1,strap:.009,strapX:.075,neck:'cami',vd:.075,off:.004,smooth:3},hemD:0.195,flare:.06,col:'#141414',dec:{f:[['sym','',WH,0,.032,.07]]},fy:.165},
 longo:{t:'dress',long:1,top:{t:'top',tank:1,strap:.006,strapX:.08,neck:'scoop',vd:.04,off:.004,smooth:3},hemD:0.37,flare:.1,col:'#141414',dec:{f:[['sym','',WH,0,.07,.075]],b:[['pr','circB','',0,.2]]},fy:.6,by:.1},
 vjersey:{t:'dress',top:tee('#e6b916',{neck:'v',vd:.04,off:.01,smooth:6,polo:'#e6b916'}),hemD:0.19,flare:.04,col:'#e6b916',dec:{span:.3,f:[['pr','cbf','',0,.07,.085],['pr','jerS','',0,.042,-.085]]},fy:.07},
 vbege:{t:'dress',top:tee('#d9c7a7',{sl:1.96,off:.014,smooth:8,hood:'#f2ead8'}),hemD:0.19,flare:.04,col:'#d9c7a7',dec:{f:[['logo','','#b9a67f',0,.2]]},fy:.1},
 vdecote:{t:'dress',top:{t:'top',tank:1,strap:.012,strapX:.075,neck:'v',vd:.14,off:.004,smooth:3},hemD:0.21,flare:.07,col:'#151515',dec:{f:[['sym','',WH,0,.075,0]]},fy:.205},
 /* underwear colour */
 calpreta:{t:'uw',col:'#0b0b0c'},calbranca:{t:'uw',col:'#ececec'},calrosa:{t:'uw',col:'#e94f8b'},
 /* accessories */
 corrente:{t:'chain',col:'#c9ccd3'},choker:{t:'choker',col:'#111'},cinto:{t:'belt',col:'#151515'},
 /* hats */
 swirl:{t:'cap',col:'#141414',pr:'swirl',pw:.06},tsdp:{t:'cap',col:'#141414',pr:'tsdp',pw:.1},tsdg:{t:'cap',col:'#d6cdbb',pr:'tsdg',pw:.1},
 b12:{t:'cap',col:'#141414',pr:'b12',pw:.09},capS:{t:'cap',col:'#141414',sym:1,ink:WH,pw:.075},ratos:{t:'cap',col:'#141414',pr:'ratos',pw:.085},gorro:{t:'beanie',col:'#151515'},
 /* glasses */
 gshield:{t:'eyes',kind:'shield',col:'#14141c',fr:'#111'},ground:{t:'eyes',kind:'round',col:'#2a1a0c',fr:'#c9a24a'},grect:{t:'eyes',kind:'rect',col:'#0c0c0c',fr:'#111'},
 gcat:{t:'eyes',kind:'cat',col:'#1a0f0f',fr:'#111'},gneon:{t:'eyes',kind:'shield',col:'#6ac2ff',fr:'#ccc',mir:1},
 /* bags */
 shoulder:{t:'bag',kind:'cross',col:BK},baguete:{t:'bag',kind:'baguette',col:BK},ecobag:{t:'bag',kind:'tote',col:'#ece8df',ink:'#151515'},
 /* socks */
 superstar:{t:'sock',col:WH,h:.3,dec:{f:[['logo','','#111',0,.05]]}},starline:{t:'sock',col:BK,h:.3,band:WH},swirlsock:{t:'sock',col:'#141414',h:.34},
 /* shoes */
 snkw:{t:'shoe',col:WH,ov:'#dcdcdc',sole:WH,out:'#d6d6d6',lace:WH},snkb:{t:'shoe',col:WH,ov:BK,sole:WH,out:BK,lace:WH,high:1},snkg:{t:'shoe',col:'#8e8e8e',ov:'#d8d8d8',sole:WH,out:'#2a2a2a',lace:'#d8d8d8',j4:1},
 snkc:{t:'shoe',col:'#dcc9a6',ov:'#9c7748',sole:'#f3efe4',out:'#6e4f30',lace:'#dcc9a6'},snkchunky:{t:'shoe',col:'#efebe2',ov:'#c9c1b0',sole:'#f6f3ec',out:'#c9c1b0',lace:'#efebe2',chunky:1,eye:1},
 slide:{t:'slide',col:BK,sole:BK},havai:{t:'thong',col:WH,sole:WH},sandp:{t:'sandal',col:BK,sole:BK,plat:.045},sandb:{t:'sandal',col:'#cdbd9d',sole:'#8a6a45',plat:.015}
};
/* ---------- build an item into render objects ---------- */
function decalPos(c,spec,o){/* turn relative y (below neck) into rest metres */var K=c.K,d=JSON.parse(JSON.stringify(spec));['f','b','f2'].forEach(function(s){if(!d[s])return;var y0=K.neck-(s==='b'?(o.by||.12):(o.fy==null?.1:o.fy))-.04;if(o.t==='bot'||o.t==='skirt')y0=K.waist-.06;d[s].forEach(function(e){e[3]=y0+e[3]+(c.sex==='w'&&e[0]==='oval'?.075:0);});});return d;}
/* cloth hangs from what sticks out above it (front and back), tight or loose */
function piercing(c){var R=c.m.body.cpu.rst,N=c.M.nip,b=null;for(var i=0;i<R.length/3;i++){var x=R[i*3],y=R[i*3+1],z=R[i*3+2];if(Math.abs(x)<.008&&y>N[1]-.2&&y<N[1]-.1&&z>0&&(!b||z<b[2]))b=[0,y,z];}if(!b)return null;
 var P=[],Nn=[],I=[];function ball(cx,cy,cz,r){var o=P.length/3,S=12;for(var a=0;a<=S;a++)for(var q=0;q<=S;q++){var th=a/S*Math.PI,ph=q/S*Math.PI*2,nx=Math.sin(th)*Math.cos(ph),ny=Math.cos(th),nz=Math.sin(th)*Math.sin(ph);P.push(cx+nx*r,cy+ny*r,cz+nz*r);Nn.push(nx,ny,nz);}for(a=0;a<S;a++)for(q=0;q<S;q++){var i0=o+a*(S+1)+q,i1=i0+S+1;I.push(i0,i0+1,i1,i0+1,i1+1,i1);}}
 var y=b[1],z=b[2];ball(0,y+.011,z+.004,.0032);ball(0,y-.007,z+.006,.0042);for(var k=0;k<4;k++)ball(0,y-.013-k*.004,z+.006,.0018);ball(0,y-.031,z+.006,.0034);
 return MHV.mk(P,Nn,I);}function drapeFn(c){var N=c.M.nip,R=c.m.body.cpu.rst,SG=c.m.body.cpu.seg,n=R.length/3,zc=CORD.midZ(c.m.body,N[1]);
 var X0=-.26,Y0=N[1]-.5,ST=.005,NX=105,NY=118,HF=new Float32Array(NX*NY).fill(-9),HB=new Float32Array(NX*NY).fill(-9);
 for(var i=0;i<n;i++){if(SG&&(SG[i*5+2]>.3||SG[i*5+4]>.3))continue;var z=R[i*3+2]-zc,xi=Math.round((R[i*3]-X0)/ST),yi=Math.round((R[i*3+1]-Y0)/ST);if(xi<0||yi<0||xi>=NX||yi>=NY)continue;var k=yi*NX+xi;if(z>0){if(z>HF[k])HF[k]=z;}else if(-z>HB[k])HB[k]=-z;}
 var cache={};function field(H,a,b,U){var T=new Float32Array(NX*NY);for(var xi=0;xi<NX;xi++)for(var yi=0;yi<NY;yi++){var best=-9;for(var u=0;u<U&&yi+u<NY;u++){var d=u*ST;for(var dx=-1;dx<=1;dx++){var xx=xi+dx;if(xx<0||xx>=NX)continue;var h=H[(yi+u)*NX+xx];if(h>-9){var v=h-a*d-b*d*d;if(v>best)best=v;}}}T[yi*NX+xi]=best;}return T;}
 function get(side,loose){var k=side+loose;if(!cache[k])cache[k]=loose?field(side?HB:HF,.03,.35,90):field(side?HB:HF,.2,3.4,34);return cache[k];}
 return function(x,y,z,s,off,nx,loose,nz){if((s&&(s[2]>.5||s[3]>.5))||y>N[1]+.08||y<Y0)return 0;var back=(nz==null?z<zc:nz<0)?1:0;if(back&&!loose)return 0;var xi=Math.round((x-X0)/ST),yi=Math.round((y-Y0)/ST);if(xi<0||yi<0||xi>=NX||yi>=NY)return 0;var t=get(back,loose?1:0)[yi*NX+xi];if(t<=-9)return 0;
  var dz=back?zc-z:z-zc,e=Math.max(0,t+off*.5-dz)*Math.min(1,(N[1]+.08-y)/.04)*Math.max(0,Math.min(1,(.75-Math.abs(nx||0))/.4));return back?-e:e;};}
/* ---------- real garment meshes (MakeHuman community assets fitted in cloth.rb) ---------- */
var CROP=function(K){return K.nip[1]-.09;},BCROP=function(K){return K.knee+.1;};
var MESH={tsufocus:{k:'tee'},tcirc:{k:'tee'},tdragon:{k:'tee'},tgrafite:{k:'tee'},tsuccess:{k:'tee'},tbegeest:{k:'tee'},tbranca:{k:'tee'},babylook:{k:'tee'},
 cropp:{k:'tee',crop:CROP},cropdragon:{k:'tee',crop:CROP},jersey:{k:'polo',kw:'tee'},
 cortavento:{k:'hood',coat:1},cortaverde:{k:'hood',coat:1},puffer:{k:'hood',coat:1},jeansjk:{k:'hood',coat:1},bomber:{k:'hood',coat:1},hverde:{k:'hood',pocket:1},hbege:{k:'hood',pocket:1},hoff:{k:'hood',pocket:1},cropverde:{k:'hood',crop:CROP},
 regata:{k:'tank'},regatab:{k:'tank'},regatas:{k:'tank'},canelado:{k:'tank'},topsfc:{k:'tank'},decotev:{k:'tank'},topfaixa:{k:'tube'},tomara:{k:'tube',crop:function(K){return K.nip[1]-.085;}},corset:{k:'tube'},halter:{k:'halter'},
 cargo:{k:'cargo',kw:'slim'},camo:{k:'cargo',kw:'slim'},cargobege:{k:'cargo',kw:'slim'},jeans:{k:'slim'},jogger:{k:'jog'},
 berm:{k:'berm',crop:BCROP},bermbege:{k:'berm',crop:BCROP},jorts:{k:'berm',crop:BCROP},sfc:{k:'berm'},shortsfc:{k:'jshort'},shortmol:{k:'jshort'},shortjeans:{k:'jshort'},
 superstar:{k:'sock',side:[['sym','','#111111',-.07,.075]]},starline:{k:'sock',side:[['logoV','','#f2f2f2',-.115,.15]]},swirlsock:{k:'sock',side:[['pr','swirl','',-.08,.085]]},
 snkw:{k:'snk'},snkb:{k:'snk'},snkg:{k:'snk'},snkc:{k:'snk'},snkchunky:{k:'snk'}};
function yRange(g,key,use){g._yr=g._yr||{};if(g._yr[key])return g._yr[key];var P=g.cpu[use||'pos'],lo=9,hi=-9;for(var i=1;i<P.length;i+=3){if(P[i]<lo)lo=P[i];if(P[i]>hi)hi=P[i];}return g._yr[key]=[lo,hi];}
function jigC(c){if(c._jig)return c._jig;var N=c.M.nip,R=c.m.body.cpu.pos,z=-9;for(var i=0;i<R.length;i+=3)if(Math.abs(Math.abs(R[i])-N[0])<.02&&Math.abs(R[i+1]-N[1])<.02&&R[i+2]>z)z=R[i+2];return c._jig=[N[0],N[1],z,.12];}
/* t\u00eanis feito em volta do p\u00e9 (base Jordan 1 / Jordan 4, liso e sem marca): solado firme com borda reta, cabedal liso, biqueira e calcanhar recortados, cadar\u00e7o */
function sneaker3(c,id,o){var B=c.m.body.cpu,A=96,out=[],gy=9,ST=.004;for(var i=0,n=B.pos.length/3;i<n;i++)if(B.seg[i*5+3]>.5&&B.pos[i*3+1]<gy)gy=B.pos[i*3+1];
 var sole=gy+(o.chunky?.05:.031),hiT=o.high?gy+.15:gy+.088,top=hiT+.03,NL=Math.ceil((top-gy)/ST)+1;
 function hullR(pts,cx,cz){var hp=[];for(var q=0;q<pts.length;q+=2)hp.push([pts[q]-cx,pts[q+1]-cz]);hp.sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});function cr(o2,a,b){return (a[0]-o2[0])*(b[1]-o2[1])-(a[1]-o2[1])*(b[0]-o2[0]);}var lw=[],up=[];hp.forEach(function(p){while(lw.length>1&&cr(lw[lw.length-2],lw[lw.length-1],p)<=0)lw.pop();lw.push(p);});for(var k=hp.length-1;k>=0;k--){var p=hp[k];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}var H=lw.slice(0,-1).concat(up.slice(0,-1)),R=[];
  for(var a=0;a<A;a++){var th=a/A*Math.PI*2,dx=Math.sin(th),dz=Math.cos(th),hm=0;for(var e=0;e<H.length;e++){var p4=H[e],p5=H[(e+1)%H.length],ex=p5[0]-p4[0],ez=p5[1]-p4[1],den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;var t=(p4[0]*ez-p4[1]*ex)/den,u=(p4[0]*dz-p4[1]*dx)/den;if(t>0&&u>=-1e-6&&u<=1+1e-6&&t>hm)hm=t;}R.push(hm);}return R;}
 function sm(R,k){for(var s=0;s<k;s++)R=R.map(function(v,a){return (R[(a+A-1)%A]+2*v+R[(a+1)%A])/4;});return R;}
 function MK(P,N,I){var m=MHV.mk(P,N,I);m.N0=N;return m;}
 [1,-1].forEach(function(sd){var lv=[],fp=[];for(var k=0;k<NL;k++)lv.push([]);
  for(i=0;i<n;i++){if(B.seg[i*5+3]<.5||B.pos[i*3]*sd<=0)continue;var y=B.pos[i*3+1];if(y>top+.01)continue;if(y<gy+.035)fp.push(B.pos[i*3],B.pos[i*3+2]);for(k=Math.max(0,Math.floor((y-gy-.007)/ST));k<=Math.min(NL-1,Math.ceil((y-gy+.007)/ST));k++)lv[k].push(B.pos[i*3],B.pos[i*3+2]);}
  if(!fp.length)return;var fx0=9,fx1=-9,fz0=9,fz1=-9;for(var q=0;q<fp.length;q+=2){fx0=Math.min(fx0,fp[q]);fx1=Math.max(fx1,fp[q]);fz0=Math.min(fz0,fp[q+1]);fz1=Math.max(fz1,fp[q+1]);}
  var fcx=(fx0+fx1)/2,fcz=(fz0+fz1)/2,FR=sm(hullR(fp,fcx,fcz),3),toeZ=fz1;
  /* an\u00e9is por altura: centro pr\u00f3prio de cada fatia */var RG=lv.map(function(p,k){if(p.length<6)return null;var cx=0,cz=0;for(var q=0;q<p.length;q+=2){cx+=p[q];cz+=p[q+1];}cx/=p.length/2;cz/=p.length/2;var R=sm(hullR(p,cx,cz),(gy+k*ST>gy+.07)?6:2);return R.map(function(r,a){var th=a/A*Math.PI*2;return [cx+Math.sin(th)*r,cz+Math.cos(th)*r];});});
  for(k=0;k<NL;k++)if(!RG[k])RG[k]=RG[k-1]||null;for(k=NL-1;k>=0;k--)if(!RG[k])RG[k]=RG[k+1];
  for(var s=0;s<(o.high?16:6);s++)RG=RG.map(function(r,k){var u=RG[Math.max(0,k-1)],d=RG[Math.min(NL-1,k+1)];return r.map(function(p,a){return [(u[a][0]+2*p[0]+d[a][0])/4,(u[a][1]+2*p[1]+d[a][1])/4];});});
  function ring(y,a){var f=Math.max(0,Math.min(NL-1.001,(y-gy)/ST)),k0=Math.floor(f),t=f-k0,p=RG[k0][a%A],q2=RG[k0+1][a%A];return [p[0]+(q2[0]-p[0])*t,p[1]+(q2[1]-p[1])*t];}
  var SOL=[];for(var a5=0;a5<A;a5++){var th5=a5/A*Math.PI*2,r5=FR[a5]+.0082+.018*Math.pow(Math.max(0,Math.cos(th5)),2)+.006*Math.pow(Math.max(0,-Math.cos(th5)),2);SOL.push([fcx+Math.sin(th5)*r5,fcz+Math.cos(th5)*r5]);}
  function solR(cx,cz,dx,dz){var best=0;for(var e=0;e<A;e++){var p4=SOL[e],p5=SOL[(e+1)%A],ex=p5[0]-p4[0],ez=p5[1]-p4[1],den=dx*ez-dz*ex;if(Math.abs(den)<1e-9)continue;var t=((p4[0]-cx)*ez-(p4[1]-cz)*ex)/den,u=((p4[0]-cx)*dz-(p4[1]-cz)*dx)/den;if(t>0&&u>=-1e-6&&u<=1+1e-6&&t>best)best=t;}return best;}
  /* ---- cabedal ---- */var RW=44,UP=[],UN,UI=[],reg=[],cen=[];
  for(var j=0;j<=RW;j++)for(var a=0;a<=A;a++){var th=a/A*Math.PI*2,fr=Math.cos(th),yt=hiT+(o.high?.012:.024)*Math.pow(Math.max(0,fr),4)+(o.high?.0:.01*Math.pow(Math.max(0,-fr),3)),t=j/RW,y=sole-.008+(yt-sole+.008)*t,p=ring(y,a),cx=0,cz=0;
   var bx=p[0],bz=p[1],kk=Math.min(NL-1,Math.max(0,Math.round((y-gy)/ST)));RG[kk].forEach(function(v){cx+=v[0];cz+=v[1];});cx/=A;cz/=A;
   var dx=bx-cx,dz=bz-cz,dl=Math.hypot(dx,dz)||1;var off=.011+.004*Math.max(0,1-(y-sole)/(hiT-sole))+.016*Math.pow(Math.max(0,fr),2)*Math.max(0,1-(y-sole)/.055)+.006*Math.pow(Math.max(0,-fr),2)*Math.max(0,1-(y-sole)/.06)+(j===RW?-.003:0);
   var ux=dx/dl,uz=dz/dl,rr=dl+off,wb=sstep(sole+.03,sole+.001,y);if(wb>0){var rs=solR(cx,cz,ux,uz)-.001;rr=rr+(rs-rr)*wb;}/* desce curvando at\u00e9 a borda do solado */
   UP.push(cx+ux*rr,y,cz+uz*rr);cen.push(cx,y,cz);
   var vz=cz+uz*rr,u=(vz-fz0)/(fz1-fz0),h2=(y-sole)/(hiT-sole),fa=Math.abs(Math.atan2(dx,dz));var FL=fz1-fz0,FH=hiT-sole,toe=(u-(.76+.1*Math.min(1,h2/.45)))*FL,heel=Math.min((.3-.16*h2-u)*FL,(.92-h2)*FH),eye=Math.min((.62-fa)*.04,(u-.38)*FL,(.84-u)*FL,(h2-.32)*FH),col=y-(yt-.013),wing=o.high?Math.min((h2-.55)*FH,(.62-u)*FL):-1;reg.push(o.j4?Math.max(eye,col,Math.min((.2-u)*FL,(.5-h2)*FH)):Math.max(toe,heel,col,wing,o.eye?eye:-1));}
  var W=A+1;for(j=0;j<RW;j++)for(a=0;a<A;a++){var p0=j*W+a;UI.push(p0,p0+1,p0+W,p0+1,p0+W+1,p0+W);}
  /* gola acolchoada: borda arredondada que dobra para dentro e abra\u00e7a a perna */var RL=[[.05,.0045],[.12,.006],[.19,.003],[.23,-.006],[.24,-.02]],prev=RW*W;
  RL.forEach(function(q){var cb=UP.length/3;for(var a=0;a<=A;a++){var tp=RW*W+a;UP.push(UP[tp*3]+(cen[tp*3]-UP[tp*3])*q[0],UP[tp*3+1]+q[1],UP[tp*3+2]+(cen[tp*3+2]-UP[tp*3+2])*q[0]);cen.push(cen[tp*3],cen[tp*3+1],cen[tp*3+2]);reg.push(.01);}
   for(a=0;a<A;a++){var p0=prev+a;UI.push(p0,p0+1,cb+a,p0+1,cb+a+1,cb+a);}prev=cb;});
  function orient(P,I,C){var N=accN(P,I);for(var v=0;v<P.length;v+=3){var l=Math.hypot(N[v],N[v+1],N[v+2])||1,d=(P[v]-C[v])*N[v]+(P[v+2]-C[v+2])*N[v+2];if(d<0)l=-l;N[v]/=l;N[v+1]/=l;N[v+2]/=l;}return N;}
  UN=orient(UP,UI,cen);
  /* corta cada tri\u00e2ngulo exatamente na linha do recorte: divisa reta, sem serrilhado */var I0=[],I1=[],EC={};
  function cut(a,b){var k=a<b?a+'_'+b:b+'_'+a;if(EC[k]!=null)return EC[k];var t=reg[a]/(reg[a]-reg[b]),nv=UP.length/3;for(var q=0;q<3;q++){UP.push(UP[a*3+q]+(UP[b*3+q]-UP[a*3+q])*t);cen.push(cen[a*3+q]+(cen[b*3+q]-cen[a*3+q])*t);}reg.push(0);return EC[k]=nv;}
  for(var f=0;f<UI.length;f+=3){var tv=[UI[f],UI[f+1],UI[f+2]],ins=tv.map(function(v){return reg[v]>=0;}),ni=ins.filter(Boolean).length;if(ni===3){I1.push(tv[0],tv[1],tv[2]);continue;}if(ni===0){I0.push(tv[0],tv[1],tv[2]);continue;}
   var lone=ni===1?ins.indexOf(true):ins.indexOf(false),p=tv[lone],q1=tv[(lone+1)%3],q2=tv[(lone+2)%3],m1=cut(p,q1),m2=cut(p,q2),A1=ni===1?I1:I0,A2=ni===1?I0:I1;A1.push(p,m1,m2);A2.push(m1,q1,q2,m1,q2,m2);}
  UN=orient(UP,UI.concat(I0,I1),cen);
  out.push({mesh:MK(UP,UN,I0),kind:2,cloth:lin(o.col),gloss:o.gloss||.3,nocull:1,snk:1});
  var OP=UP.slice();for(v=0;v<OP.length;v+=3){OP[v]+=UN[v]*.0012;OP[v+2]+=UN[v+2]*.0012;}out.push({mesh:MK(OP,UN,I1),kind:2,cloth:lin(o.ov||o.col),gloss:o.gloss||.32,nocull:1});
  /* ---- solado: parede reta, cantos arredondados, sola por baixo ---- */var SP=[],SC=[],SI=[],rows=[[gy-.001,.007],[gy+.003,.0125],[gy+.009,.0145],[sole-.006,.0145],[sole-.001,.0125],[sole+.002,.009]];
  rows.forEach(function(rw){for(var a=0;a<=A;a++){var th=a/A*Math.PI*2,r=FR[a%A]+rw[1]+.018*Math.pow(Math.max(0,Math.cos(th)),2)+.006*Math.pow(Math.max(0,-Math.cos(th)),2);SP.push(fcx+Math.sin(th)*r,rw[0],fcz+Math.cos(th)*r);SC.push(fcx,rw[0],fcz);}});
  for(j=0;j<rows.length-1;j++)for(a=0;a<A;a++){p0=j*W+a;SI.push(p0,p0+1,p0+W,p0+1,p0+W+1,p0+W);}
  var bc=SP.length/3;SP.push(fcx,gy-.001,fcz);SC.push(fcx,gy+.5,fcz);for(a=0;a<A;a++)SI.push(a,bc,a+1);
  var tc=SP.length/3;SP.push(fcx,sole+.002,fcz);SC.push(fcx,sole-.5,fcz);for(a=0;a<A;a++)SI.push((rows.length-1)*W+a,(rows.length-1)*W+a+1,tc);
  var SN=orient(SP,SI,SC);var so0=[],so1=[];for(f=0;f<SI.length;f+=3){var yy=Math.min(SP[SI[f]*3+1],SP[SI[f+1]*3+1],SP[SI[f+2]*3+1]);(yy<gy+.006?so1:so0).push(SI[f],SI[f+1],SI[f+2]);}
  out.push({mesh:MK(SP,SN,so0),kind:2,cloth:lin(o.sole||WH),gloss:.18,nocull:1});out.push({mesh:MK(SP,SN,so1),kind:2,cloth:lin(o.out||o.sole||WH).map(function(v){return v*.8;}),gloss:.1,nocull:1});
  /* linha da costura do solado */var LP=[],LN=[],LI=[],lp=[];for(a=0;a<=A;a++){var th=a/A*Math.PI*2,r=FR[a%A]+.0148+.018*Math.pow(Math.max(0,Math.cos(th)),2)+.006*Math.pow(Math.max(0,-Math.cos(th)),2);lp.push([fcx+Math.sin(th)*r,sole-.009,fcz+Math.cos(th)*r]);}tubeFree(lp,.0011,LP,LN,LI);out.push({mesh:MK(LP,LN,LI),kind:2,cloth:lin(o.sole||WH).map(function(v){return v*.72;}),gloss:.1,nocull:1});
  /* ---- cadar\u00e7o: 5 passadas sobre o peito do p\u00e9 ---- */var KP=[],KN=[],KI=[],NLc=o.high?7:5;for(var m=0;m<NLc;m++){var y=sole+.034+(hiT-.012-sole-.034)*m/(NLc-1),pts=[];for(var e=-1;e<=1;e+=.25){var aa=Math.round(((e*.42)/(Math.PI*2)*A+A))%A,p=ring(y,aa),kk2=Math.min(NL-1,Math.max(0,Math.round((y-gy)/ST))),cx2=0,cz2=0;RG[kk2].forEach(function(v){cx2+=v[0];cz2+=v[1];});cx2/=A;cz2/=A;var dx2=p[0]-cx2,dz2=p[1]-cz2,dl2=Math.hypot(dx2,dz2)||1,ex2=.0155+.0025*(1-e*e);pts.push([p[0]+dx2/dl2*ex2,y+.002*(1-e*e),p[1]+dz2/dl2*ex2]);}tubeFree(pts,.0022,KP,KN,KI);}
  out.push({mesh:MK(KP,KN,KI),kind:2,cloth:lin(o.lace||o.col),gloss:.15,nocull:1});
 });
 out.forEach(function(r,k){r.sd=k<out.length/2?1:-1;}); var nt=B.idx.length/3;out[0].hide=[[0,nt-1]];out[0].hideY=[-9,hiT-.01];out[0].hk=id;
 return out;}
function smoothCloth(g,K,y0,y1,it){/* alisa a malha (ombros/costas): tira degraus e quinas nas junções, sem encolher */var P=Array.from(g.cpu.pos),I=g.cpu.idx,n=P.length/3,nb=[],i,j;for(i=0;i<n;i++)nb.push([]);for(i=0;i<I.length;i+=3)for(j=0;j<3;j++){var a=I[i+j],b=I[i+(j+1)%3];nb[a].push(b);nb[b].push(a);}
 var W=new Float32Array(n);for(i=0;i<n;i++)W[i]=sstep(y0,y1,P[i*3+1]);function pass(l){var Q=P.slice();for(var v=0;v<n;v++){if(!W[v]||!nb[v].length)continue;var sx=0,sy=0,sz=0,L=nb[v];for(var q=0;q<L.length;q++){sx+=P[L[q]*3];sy+=P[L[q]*3+1];sz+=P[L[q]*3+2];}var m=L.length,f=l*W[v];Q[v*3]+=(sx/m-P[v*3])*f;Q[v*3+1]+=(sy/m-P[v*3+1])*f;Q[v*3+2]+=(sz/m-P[v*3+2])*f;}P=Q;}
 for(i=0;i<it;i++){pass(.55);pass(-.58);}var N=new Float32Array(n*3);for(i=0;i<I.length;i+=3){var A=I[i],B=I[i+1],C=I[i+2],ux=P[B*3]-P[A*3],uy=P[B*3+1]-P[A*3+1],uz=P[B*3+2]-P[A*3+2],vx=P[C*3]-P[A*3],vy=P[C*3+1]-P[A*3+1],vz=P[C*3+2]-P[A*3+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;[A,B,C].forEach(function(k){N[k*3]+=nx;N[k*3+1]+=ny;N[k*3+2]+=nz;});}
 var ON=g.cpu.nrm;for(i=0;i<n;i++){var l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l;if(ON&&ON[i*3]*N[i*3]+ON[i*3+1]*N[i*3+1]+ON[i*3+2]*N[i*3+2]<0){N[i*3]*=-1;N[i*3+1]*=-1;N[i*3+2]*=-1;}if(!W[i]&&ON){N[i*3]=ON[i*3];N[i*3+1]=ON[i*3+1];N[i*3+2]=ON[i*3+2];}}
 g.cpu.pos=new Float32Array(P);g.cpu.nrm=N;g.pos=MHV.buf(P);g.nrm=MHV.buf(N);}
function fixHood(c,g){/* moletom masculino: capuz menor e sem peito estufado */g._orig=Object.assign({},g,{cpu:Object.assign({},g.cpu)});var K=c.K,B=c.m.body.cpu.pos,P=Array.from(g.cpu.pos),i;function midZ(y0,ax){var lo=9,hi=-9;for(var q=0;q<B.length;q+=3)if(Math.abs(B[q+1]-y0)<.01&&Math.abs(B[q])<ax){lo=Math.min(lo,B[q+2]);hi=Math.max(hi,B[q+2]);}return [(lo+hi)/2,hi];}
 var NZ=midZ(K.neck-.03,.04)[0],CH=midZ(K.nip[1],.05),cz=CH[0],front=CH[1];
 var BU=[];for(i=0;i<B.length;i+=3)if(B[i+1]>K.neck-.36)BU.push(B[i],B[i+1],B[i+2]);function dB(x,y,z){var m=9;for(var q=0;q<BU.length;q+=3){var dx=BU[q]-x,dy=BU[q+1]-y,dz=BU[q+2]-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}return Math.sqrt(m);}
 var BZm=midZ(K.neck-.04,.05),PZ=2*BZm[0]-BZm[1],PY=K.neck-.05;/* pivô: nuca */
 for(i=0;i<P.length;i+=3){var x=P[i],y=P[i+1],z=P[i+2];var d0=dB(x,y,z),wh=sstep(.012,.04,d0)*(z>NZ?sstep(K.neck-.13,K.neck-.06,y):sstep(K.neck-.3,K.neck-.16,y));/* na frente só perto da gola: o peito não é capuz *//* só o capuz (longe do corpo), não o ombro */
  if(wh>0){var s=1-HOODK*wh;x=x*s;y=PY+(y-PY)*s;z=PZ+(z-PZ)*s;P[i+1]=y;}
  var wc=sstep(K.nip[1]-.13,K.nip[1]-.04,y)*sstep(K.neck-.05,K.nip[1]+.06,y)*sstep(.0,.04,z-cz);if(wc>0&&z>front&&d0>.024){var zn=front+(z-front)*(1-.75*wc);z=Math.max(zn,z-(d0-.022));}/* peito sem volume, sem encostar na pele */P[i]=x;P[i+2]=z;}
 g.cpu.pos=new Float32Array(P);g.pos=MHV.buf(P);}var HOODK=.3;
function meshBuild(c,id,o,mp){var K=c.K,g=c.cl[mp.k],out=[];if(mp.k==='hood'&&c.sex==='m'&&!g._fx){g._fx=1;fixHood(c,g);}
 if(o.t==='shoe')return c.cache[id]=sneaker3(c,id,o);
 var r={mesh:g,kind:2,cloth:lin(o.col),gloss:o.gloss==null?.18:o.gloss,pat:o.pat||0,patC:o.patC?lin(o.patC):null,nocull:1,cov:1,hide:g.hide,hk:id,off:(o.t==='top'||o.t==='coat')?.012:o.t==='bot'?.005:0};out.push(r);
 if(mp.crop){var cy=mp.crop(K);r.clip=[cy,9];r.hideY=[cy+.02,9];}else if(g._hem&&(o.t==='top'||o.t==='dress'))r.clip=[g._hem,9];/* barra reta e limpa */
 if(o.t==='sock'){var top=o.h||.3;r.clip=[-9,top-.006];r.hideY=[-9,top-.02];r.pat=6;/* punho liso da mesma cor da meia: borda reta, sem pontas soltas */out.push({mesh:legRing(c,top-.028,top,.008,.002),kind:2,cloth:lin(o.col),gloss:.15,pat:6,nocull:1});}
 if(mp.coat){/* jaqueta: sem capuz, gola alta e zíper na frente */var nk=K.neck-.055;r.hs=2;r.clip=[r.clip?r.clip[0]:-9,nk];r.hideY=[r.hideY?r.hideY[0]:-9,nk-.02];
  var gb=c.m.body;var ocj={neck:'crew'};out.push({mesh:MHV.garment(gb,function(x,y,z,s){if(Math.abs(x)>.3||s[4]>.45)return -1;var fv=(z>0&&Math.abs(x)<.11)?Math.min(y-(K.nip[1]-.03),.11-Math.abs(x)):-1;return Math.min(neckCut(K,ocj,x,y,z),Math.max(y-(nk-.03),fv));},{off:.02,smooth:10}),kind:2,cloth:r.cloth,gloss:r.gloss,pat:r.pat,patC:r.patC,nocull:1,cov:1,hs:1});/* frente fechada no mesmo tecido até a gola: sem abertura em V */
  out.push({mesh:neckRib(c,ocj,.03,.026),kind:2,cloth:lin(o.col).map(function(v){return v*.85;}),gloss:.2,pat:o.zip===BK||o.hemBand?6:0,nocull:1,cov:1,hs:1});/* gola lisa no lugar da coleira */if(g._orig)r.mesh=g._orig;/* jaqueta usa a malha original (sem o capuz encolhido do moletom) */

  var GP=g.cpu.pos,GR=g.cpu.rst,lo=9;for(var q=0;q<GR.length;q+=3)if(Math.abs(GR[q])<.03&&GR[q+2]>0&&GR[q+1]<lo)lo=GR[q+1];if(mp.crop)lo=Math.max(lo,mp.crop(K));
  var zp=[];for(var yy=K.neck+.012;yy>lo+.01;yy-=.012){var best=null;for(q=0;q<GP.length;q+=3){if(GP[q+2]>.02&&Math.abs(GP[q+1]-yy)<.008&&Math.abs(GP[q])<.012&&(!best||GP[q+2]>best[2]))best=[0,GP[q+1],GP[q+2]];}if(best){best[1]=yy;best[2]+=.017;zp.push(best);}}
  if(zp.length>2){var ZP=[],ZN=[],ZI=[];tubeFree(zp,.0035,ZP,ZN,ZI);out.push({mesh:MHV.mk(ZP,ZN,ZI),kind:2,cloth:lin(o.zip||'#888'),gloss:.7,nocull:1});}}
 if(o.t==='shoe'){/* tênis liso: cabedal de uma cor e solado de outra, sem estampa inventada */var sy=yRange(g,'r','rst'),soY=sy[0]+(o.chunky?.05:.03);r.det=null;r.cloth=lin(o.col);r.gloss=.28;r.pat=0;r.clip=[soY,9];
  out.push(Object.assign({},r,{clip:[-9,soY],cloth:lin(o.sole||o.col),gloss:.15,hide:null,hk:null}));
  out.push(Object.assign({},r,{clip:[soY-.002,soY+.004],cloth:lin(o.sole||o.col).map(function(v){return v*.75;}),gloss:.1,hide:null,hk:null,off:.002}));}
 var dec=o.dec?JSON.parse(JSON.stringify(o.dec)):null;
 if(dec&&o.t==='bot'&&dec.f){var R0=g.cpu.rst,hy=9;for(var i0=0;i0<R0.length;i0+=3)if(Math.abs(R0[i0])>.06&&R0[i0+1]<hy)hy=R0[i0+1];if(mp.crop)hy=Math.max(hy,mp.crop(K));dec.f.forEach(function(e){if(e[7]==='hem')e[3]=hy+e[3]-(K.waist-.06);});}
 if(mp.pocket){dec=dec||{};if(dec.f)dec.f.forEach(function(e){if(e[0]==='oval'){e[3]-=.05;e[4]*=1.25;}});var y0=K.neck-(o.fy==null?.1:o.fy)-.04,pc=(c.sex==='w'?K.waist-.02:K.cr+.2);var sc=lin(o.col).map(function(v){return Math.pow(v,1/2.2)*.62*255|0;});dec.f2=[['pocket','','rgb('+sc.join(',')+')',pc-y0,.3,0,.17]];}
 if(dec&&mp.k==='hood'&&dec.b)dec.b.forEach(function(e){e[3]-=.15;});/* hood mesh: back print in the middle of the back, under the hood */
 if(dec&&ART){if(o.t==='sock')dec=null;else{var D=decalTex(c,id,decalPos(c,dec,o));if(D){r.tex=D.tex;['f','b','f2'].forEach(function(s){if(D[s])r['d'+s.toUpperCase()]=D[s];});}}}
 if(mp.side&&ART){var top2=o.h||.3,R=g.cpu.rst,zs=0,zn=0;for(var i=0;i<R.length;i+=3)if(R[i]>0&&Math.abs(R[i+1]-(top2-.09))<.03){zs+=R[i+2];zn++;}var zc=zn?zs/zn:0;
  var D2=decalTex(c,id,{span:.25,s:mp.side.map(function(e){var q=e.slice();q[3]=top2+e[3];return q;})});if(D2){r.tex=D2.tex;r.dS=[D2.s[0],[zc,D2.s[1][1],.25,.25]];}}
 if(o.sleeveCol){/* jersey: sleeves in their own colour */var sx=K.shx-.005,body=MHV.sub(g,function(x,y,z){return Math.abs(x)<sx&&(!mp.crop||y>mp.crop(K));}),sl=MHV.sub(g,function(x,y,z){return Math.abs(x)>=sx;});r.idx=body.idx;r.n=body.n;out.push(Object.assign({},r,{idx:sl.idx,n:sl.n,cloth:lin(o.sleeveCol),tex:null,dF:null,dB:null,dF2:null,hide:null}));}
 if(mp.k==='hood'&&!mp.coat){/* hoodie: close the jacket V with a crew neck in the same fabric */var hb=c.m.body,oc={neck:null},lo=c.sex==='w'?K.nip[1]+.02:K.neck-.26;out.push({mesh:MHV.garment(hb,function(x,y,z,s){if(s[2]>.3||s[4]>.45||z<.005)return -1;return Math.min(neckCut(K,oc,x,y,z),y-lo,.14-Math.abs(x));},{off:.012,smooth:6}),kind:2,cloth:lin(o.col),gloss:r.gloss,pat:0,cov:1,nocull:1});out.push({mesh:MHV.garment(hb,function(x,y,z,s){if(s[2]>.3||s[4]>.45)return -1;return .011-Math.abs(neckCut(K,oc,x,y,z)-.011);},{off:.017,smooth:6}),kind:2,cloth:lin(o.col).map(function(v){return v*.82;}),gloss:r.gloss,pat:6,cov:1,nocull:1});}
 if(mp.k==='tee'&&c.sex==='m'&&!o.polo&&!o.sleeveCol){/* camiseta masculina: gola careca certinha. corta a borda irregular da malha e põe a gola canelada lisa por cima */var ocn={neck:'crew'},sb=MHV.sub(g,function(x,y,z){return neckCut(K,ocn,x,y,z)>.02;});r.idx=sb.idx;r.n=sb.n;out.push({mesh:neckRib(c,ocn,.028,.03),kind:2,cloth:lin(o.col).map(function(v){return v*.8;}),gloss:r.gloss,pat:6,cov:1,nocull:1});}
 if(o.polo&&mp.k==='tee'&&c.cl.polo){/* women: collar of the fitted polo over the tee */var PL=c.cl.polo,cs=MHV.sub(PL,function(x,y,z){return y>K.neck-.075;});out.push(Object.assign({},r,{mesh:PL,idx:cs.idx,n:cs.n,tex:null,dF:null,dB:null,dF2:null,hide:null,clip:null,hideY:null,off:.014}));}
 c.cache[id]=out;return out;}
function build(c,id){if(c.cache[id])return c.cache[id];var o=W[id],K=c.K,b=c.m.body,out=[];if(!o)return [];var MP=MESH[id]&&(c.sex==='w'&&MESH[id].kw?Object.assign({},MESH[id],{k:MESH[id].kw}):MESH[id]);if(MP&&MP.k==='tank'&&c.sex==='m')MP=null;/* regata masculina: peça inteiriça feita do próprio corpo, sem emendas */if(c.cl&&MP&&c.cl[MP.k])return meshBuild(c,id,o,MP);
 var drape=c.drape||(c.drape=drapeFn(c));var col=lin(o.col),cl={kind:2,cloth:col,gloss:o.gloss==null?.18:o.gloss,pat:o.pat||0,patC:o.patC?lin(o.patC):null};
 function add(mesh,ex){var r=Object.assign({mesh:mesh},cl,ex||{});out.push(r);return r;}
 function decals(r,spec){if(!spec||!ART)return;var D=decalTex(c,id,decalPos(c,spec,o));if(!D)return;r.tex=D.tex;['f','b','f2'].forEach(function(s){if(D[s])r['d'+s.toUpperCase()]=D[s];});}
 function topMesh(t){var hem=c.sex==='w'&&t.crop!==1&&t.crop!==2?K.nip[1]-.105:t.crop===1?K.nip[1]-.09:t.crop===2?K.nip[1]-.075:t.crop===3?K.waist-.02:(c.sex==='w'?K.cr+.1:K.cr+.09)+(t.hemR||0);
  if(t.tube){return MHV.garment(b,topFn(K,{neck:'x',hem:hem,tube:K.nip[1]+(t.tube===1?.045:.05)}),{off:t.off,smooth:t.smooth});}
  if(t.band){return MHV.garment(b,function(x,y,z,s){if(s[2]>.35)return -1;return Math.min(K.nip[1]+.04-y,y-(K.nip[1]-.05));},{off:t.off,smooth:t.smooth});}
  return MHV.garment(b,topFn(K,{neck:t.neck,vd:t.vd,hem:hem,sl:t.sl,tank:t.tank,strap:t.strap,strapX:t.strapX,halter:t.halter,sx:c.sex==='m'}),{off:function(x,y,z,s){var wl=(s[2]<.3&&y<K.waist+.06)?Math.max(0,.026-t.off)*Math.min(1,(K.waist+.06-y)/.05):0;return wl+(c.sex==='m'&&!t.loose&&!t.tank?Math.max(t.off,.017):t.off)*(c.sex==='w'&&t.loose&&s[2]<.3?.55:1)*(s[2]>.3?(1-.4*Math.min(1,Math.max(0,s[0]-.4)/1.4)):1)+(s[2]>.3&&c.sex==='w'&&t.loose?.006:0);},push:function(x,y,z,s,nx,ny,nz){return drape(x,y,z,s,t.off,nx,c.sex==='m'&&!t.tank,nz);},smooth:Math.max(t.smooth||0,c.sex==='m'?24:10)});}
 if(o.t==='top'||o.t==='coat'){var r=add(topMesh(o.t==='coat'&&o.loose==null?Object.assign({},o,{loose:1}):o));r.cov=1;decals(r,o.dec);if(o.hood){var HD=hoodDown(c,c.sex==='w'?o.off*.55:o.off),rc=lin(o.col).map(function(v){return v+(1-v)*.5;});add(HD.shell,{cloth:lin(o.col),pat:0,nocull:1,cov:1});add(MHV.garment(b,function(x,y,z,s){if(s[2]>.3||s[4]>.45||z<c.hzN)return -1;var t=(y-HD.vy)/(K.neck+.03-HD.vy);if(t<0)return t;return Math.min(.02+t*.15-Math.abs(x),K.neck+.035-y);},{off:function(x,y,z,s){return (c.sex==='w'?o.off*.55:o.off)*.7+.002;},smooth:6}),{cloth:lin(o.col).map(function(v){return v*.72;}),cov:1});
  [HD.rim,HD.v1,HD.v2].forEach(function(L){var P2=[],N2=[],I2=[];CORD.tube(c.m.body,L,.014,0,P2,N2,I2);add(MHV.mk(P2,N2,I2),{cloth:lin(o.col),pat:6,cov:1});});[HD.v1,HD.v2].forEach(function(L){var P3=[],N3=[],I3=[];CORD.tube(c.m.body,L.map(function(p){return [p[0],p[1]+.008,p[2]+.004];}),.0022,0,P3,N3,I3);add(MHV.mk(P3,N3,I3),{cloth:rc});});}if(o.zip&&o.t==='coat')add(zipLine(c,o,drape,c.sex==='w'?K.nip[1]-.105:K.cr+.09+(o.hemR||0)),{cloth:lin(o.zip),gloss:.6});
  if(o.hemBand)add(MHV.garment(b,function(x,y,z,s){if(s[4]>.4||s[2]>.3||s[3]>.5)return -1;var h=c.sex==='w'?K.nip[1]-.105:K.cr+.09+(o.hemR||0);return .024-Math.abs(y-(h+.022));},{off:o.off+.006,smooth:6}),{cloth:lin(o.hemBand),cov:1});
if(o.sleeveCol&&!o.tank){var sc0=o.sl==null?.4:o.sl;add(MHV.garment(b,function(x,y,z,s){if(s[2]<.55||s[4]>.45)return -1;return (sc0-s[0])*.1;},{off:function(x,y,z,s){return (c.sex==='m'&&!o.loose?Math.max(o.off,.017):o.off)*(1-.4*Math.min(1,Math.max(0,s[0]-.4)/1.4))+.0025;},smooth:6}),{cloth:lin(o.sleeveCol),cov:1});}
  if(o.polo){var nk=function(x,y,z,s){if(s[2]>.3||s[4]>.45)return -1;var v=neckCut(K,o,x,y,z);return .02-Math.abs(v+.012);};add(MHV.garment(b,nk,{off:function(x,y,z,s){return o.off+.006+Math.max(0,.012-Math.abs(neckCut(K,o,x,y,z)+.012))*.8;},smooth:6}),{cloth:lin(o.polo),gloss:.25,pat:0});}
if(o.pocket&&!(c.sex==='w')){var ph=(c.sex==='w'?K.nip[1]-.105:K.cr+.09)+(o.hemR||0)+.03,pt=ph+.17;add(MHV.garment(b,function(x,y,z,s){if(s[2]>.3||z<.02)return -1;var ax=Math.abs(x),hw=.1+.055*Math.min(1,Math.max(0,(pt-y)/.08));return Math.min(y-ph,pt-y,hw-ax);},{off:o.off+.009,push:function(x,y,z,s,nx,ny,nz){return drape(x,y,z,s,o.off,nx,1,nz);},smooth:o.smooth}),{cloth:col.map(function(v){return v*.94;}),cov:1});}  if(o.cuffs)add(MHV.garment(b,function(x,y,z,s){if(s[2]<.3)return -1;return .035-Math.abs(s[0]-(o.sl-.03));},{off:o.off*.62+.004,smooth:4}),{cloth:col.map(function(v){return v*.85;}),pat:6,cov:1});
  if(o.btn)add(zipLine(c,o,drape,c.sex==='w'?K.nip[1]-.105:K.cr+.09+(o.hemR||0)),{cloth:lin('#c9a24a'),gloss:.7});}
 else if(o.t==='bot'){var top=c.sex==='w'?K.waist-.035:K.waist+(o.len<1?-.01:0);var hang=o.loft||(c.sex==='m'&&o.off>=.01);if(hang){var lh=o.len>=1.9?(o.cuff?K.ank+.035:Math.max(.02,K.ank-.035)):K.cr-(K.cr-K.ank)*Math.min(1,o.len/1.9),r5=add(MHV.garment(b,botFn(K,{top:top,len:.32}),{off:o.off,smooth:8}));decals(r5,o.dec);r5.nocull=1;[1,-1].forEach(function(sd){var rl=add(loft(c,{top:K.cr-.02,hem:lh,flare:o.loft?(o.flare||.02)*.5:.004,margin:o.off+.003,side:sd,tight:1,drop:c.sex==='m'?(o.cuff?.972:.986):0}),{nocull:1});if(o.dec&&o.dec.f2)decals(rl,{f2:o.dec.f2});if(o.cuff)add(loft(c,{top:lh+.055,hem:lh-.004,margin:.007,side:sd,tight:1}),{cloth:lin(o.cuff),pat:6,nocull:1});});}else if(0){add(loft(c,{top:K.cr+.04,hem:Math.max(.02,K.ank-.07),flare:o.flare,margin:o.off,side:1,tight:1}),{nocull:1});add(loft(c,{top:K.cr+.04,hem:Math.max(.02,K.ank-.07),flare:o.flare,margin:o.off,side:-1,tight:1}),{nocull:1});}
  else{var r2=add(MHV.garment(b,botFn(K,{top:top,len:o.len}),{off:function(x,y,z,s){return o.off+(o.flare||0)*Math.max(0,Math.min(s[1],1.85)-.15)*sstep(.3,.7,s[3])*.55;},smooth:o.off>.01?8:3}));decals(r2,o.dec);r2.nocull=1;}
  add(MHV.garment(b,function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;return .018-Math.abs(y-(top-.018));},{off:o.off+.002,smooth:4}),{cloth:col.map(function(v){return v*.8;})});
  if(o.cargo)[1,-1].forEach(function(sd){add(box(c,[[sd*.135,K.knee+.16,.0],[.012,.06,.045]]),{cloth:lin(o.cargo)});});
  if(o.cuff)add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return .05-Math.abs(s[1]-o.len+.04)*1;},{off:o.off+.004,smooth:4}),{cloth:lin(o.cuff),pat:6});}
 else if(o.t==='skirt'){/* saia justa: do cós até a virilha colada no corpo como as blusas; dali para baixo fecha entre as pernas seguindo as coxas */var tp=K.waist-.005;/* uma peça só do cós até a barra, sem emenda na virilha *//* saia de verdade: colada do cós ao bumbum, depois cai reta entre as pernas */var r0=add(hugLoft(c,{cr:K.cr,nodip:1,top:tp,hem:o.ankle?K.ank+.012:K.cr+.06-o.hemD,L:44,flare:o.flare*.05,margin:.0065,pleat:o.pleat,slit:o.slit?[o.slit[0],K.cr-o.hemD*(1-o.slit[1])]:null}),{nocull:1});decals(r0,o.dec);
  add(MHV.garment(b,function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;return .016-Math.abs(y-(tp-.016));},{off:.012,smooth:4}),{cloth:col.map(function(v){return v*.8;})});}
 else if(o.t==='dress'){var tt=Object.assign({},o.top);var hem2=K.cr-.11;/* peça inteiriça colada (versão aprovada): sem saia por cima */var r4=add(MHV.garment(b,topFn(K,{legY:K.cr-.11,neck:tt.neck,vd:tt.vd,hem:hem2,sl:tt.sl||.4,tank:tt.tank,strap:tt.strap,strapX:tt.strapX}),{off:tt.off,smooth:tt.smooth,}),{cloth:lin(o.col),nocull:1});var yW=K.waist-.03,hemL=o.long?K.knee-.035:K.cr-.075;r4.clip=[yW-.035,9];decals(r4,o.dec);/* da cintura para baixo: peça lisa feita do zero, que começa na mesma superfície da parte de cima, contorna o bumbum e afina como saia lápis até a barra (fotos de referência) */var rl=add(hugLoft(c,{cr:K.cr,nodip:1,ref:r4.mesh.cpu.pos,refI:r4.mesh.cpu.idx,refN:r4.mesh.cpu.nrm,refExact:1,rout0:-.0025,rout:.0006,blo:yW-.05,bhi:yW-.01,top:yW+.004,hem:hemL,flare:0,margin:Math.max(.004,tt.off-.004),L:o.long?90:48,fallY:.045,taper:o.long?.989:.984}),{cloth:lin(o.col),nocull:1});rl.clip=[hemL+.005,yW+.004];['tex','dF','dB','dF2','dS','gloss','pat','patC'].forEach(function(k){if(r4[k]!=null)rl[k]=r4[k];});
  /* parte de baixo continua a de cima: mesma pele, sem degrau nem segunda camada na cintura */if(tt.hood&&c.cl&&c.cl.hood){/* mesmo capuz dos moletons: o cabelo assenta por cima dele igual */var HM=c.cl.hood,hs=MHV.sub(HM,function(x,y,z){return y>K.neck-.085;});out.push({mesh:HM,idx:hs.idx,n:hs.n,kind:2,cloth:lin(o.col),pat:0,nocull:1,cov:1,hs:2});}
  else if(tt.hood){var HD2=hoodDown(c,tt.off*1.6);add(HD2.shell,{cloth:lin(o.col),pat:0,nocull:1,cov:1});add(MHV.garment(b,function(x,y,z,s){if(s[2]>.3||s[4]>.45||z<c.hzN)return -1;var t=(y-HD2.vy)/(K.neck+.03-HD2.vy);if(t<0)return t;return Math.min(.02+t*.15-Math.abs(x),K.neck+.035-y);},{off:function(){return tt.off*1.6*.7+.002;},smooth:6}),{cloth:lin(o.col).map(function(v){return v*.72;}),cov:1});}
  if(o.belt)add(MHV.garment(b,function(x,y,z,s){if(s[2]>.3)return -1;return .02-Math.abs(y-K.waist);},{off:tt.off+.012,smooth:6}),{cloth:lin(o.belt)});}
 else if(o.t==='sock'){var r5=add(MHV.garment(b,sockFn(K,{h:o.h}),{off:.0025,smooth:10}),{pat:6});if(o.band)add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return .012-Math.abs(y-(o.h-.03));},{off:.003,smooth:4}),{cloth:lin(o.band)});}
 else if(o.t==='shoe'){var hh=o.chunky?.05:.028;/* sole slightly wider than the shell */add(shell(c,o.high?.16:.075,o.chunky?.012:.008,.02),{gloss:.3,nocull:1});if(o.high)add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(.16-y,y-.06);},{off:.012,smooth:8}),{gloss:.3});add(soles(c,hh,o.chunky?.02:.014,1),{cloth:lin(o.sole),gloss:.25});
  add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||z<.02)return -1;return Math.min(.022-Math.abs(x-(x>0?1:-1)*.098),y-.06,(o.high?.16:.105)-y);},{off:.016,smooth:6}),{cloth:lin(o.lace||'#ddd'),pat:2});}
 else if(o.t==='slide'||o.t==='thong'||o.t==='sandal'){var ph=o.plat||.016,FG=footGeo(c);add(footSole(c,FG,ph),{cloth:lin(o.sole),gloss:.2,nocull:1});
  var so=o.sk?.016:0;function band(z0f,z1f,yMin){return MHV.garment(b,function(x,y,z,s){if(s[3]<.5||(s[1]<1.9&&!so))return -1;/* com meia: tira inteira por cima, sem buraco nos dedos */var f=FG[x>0?1:-1],z0=f.hz+f.L*z0f,z1=f.hz+f.L*z1f;return Math.min(z-z0,z1-z,y-(yMin||.004));},{off:.007+so,smooth:8});}
  if(o.t==='slide')add(so?archBand(c,FG,.44,.75,.0195,.006):band(.44,.75),{cloth:lin(o.col),gloss:.3,nocull:1});
  else if(o.t==='thong')add(thongStraps(c,FG,.0042,so),{cloth:lin(o.col),gloss:.35,nocull:1});
  else{add(so?archBand(c,FG,.66,.77,.0195,.006):band(.66,.77),{cloth:lin(o.col),gloss:.3,nocull:1});add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(.007-Math.abs(y-.082),.3-y);},{off:.005+so,smooth:6}),{cloth:lin(o.col),gloss:.3,nocull:1});
   add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||s[1]<1.9)return -1;var f=FG[x>0?1:-1];return Math.min(.009-Math.abs(x-f.hx),f.hz+.035-z,.085-y,y-.004);},{off:.006+so,smooth:6}),{cloth:lin(o.col),gloss:.3,nocull:1});
   add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||s[1]<1.9)return -1;var f=FG[x>0?1:-1];return Math.min(.009-Math.abs(x-f.ix),z-(f.hz+f.L*.3),f.hz+f.L*.7-z,.085-y,y-.004);},{off:.006,smooth:6}),{cloth:lin(o.col),gloss:.3,nocull:1});}}
 else if(o.t==='cap'){var cap=add(capDome(c,.012,K.eye[1]-.005,.007),{gloss:.12,nocull:1});add(capVisor(c,K.brow+.02,.07,.012),{nocull:1});
  if(ART){var D=decalTex(c,id,{f:[o.sym?['sym','',o.ink||WH,K.brow+.047,o.pw*.62]:o.txt?['txt',o.txt,o.ink||WH,K.brow+.047,o.pw*.62]:['pr',o.pr,'',K.brow+.047,o.pw*.62]]});cap.tex=D.tex;cap.dF=D.f;}}
 else if(o.t==='beanie'){/* touca colada: segue a cabeça, barra dobrada só um pouco mais grossa */add(capDome(c,.0,K.eye[1]-.02,.008),{pat:6,nocull:1});var be=c._capEdge;add(capDome(c,.0,K.eye[1]-.02,.013,K.brow+.032),{pat:2,nocull:1});c._capEdge=be;}
 else if(o.t==='eyes'){var g=glasses(c,o);add(g[0],{cloth:lin(o.col),gloss:1,nocull:1,lens:1});add(g[1],{cloth:lin(o.fr),gloss:.6});}
 else if(o.t==='chain'||o.t==='belt'){/* montados por cima da roupa em scene() */}
 else if(o.t==='choker')add(MHV.garment(b,function(x,y,z,s){return .009-Math.abs(y-(K.neck+.025));},{off:.003,smooth:3}));
 else if(o.t==='bag'){/* montada por cima da roupa em scene() */}
 c.cache[id]=out;return out;}
function smoothPath(p){var o=[];for(var i=0;i<p.length-1;i++)for(var k=0;k<8;k++){var t=k/8;o.push([p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t,p[i][2]+(p[i+1][2]-p[i][2])*t]);}o.push(p[p.length-1]);for(var it=0;it<6;it++)for(i=1;i<o.length-1;i++)o[i]=[(o[i-1][0]+2*o[i][0]+o[i+1][0])/4,(o[i-1][1]+2*o[i][1]+o[i+1][1])/4,(o[i-1][2]+2*o[i][2]+o[i+1][2])/4];return o;}
function archBand(c,FG,z0f,z1f,off,yMin){/* tira em arco liso por cima do pé (com meia): segue o contorno de fora, sem buracos */var B=c.m.body.cpu,P=[],N=[],I=[],ZS=10,AS=28;[1,-1].forEach(function(sd){var f=FG[sd],base=P.length/3,rows=[];
 for(var j=0;j<=ZS;j++){var zs=f.hz+f.L*(z0f+(z1f-z0f)*j/ZS),pts=[];for(var i=0,n=B.pos.length/3;i<n;i++){var x=B.pos[i*3],y=B.pos[i*3+1],z=B.pos[i*3+2];if(x*sd<=0||B.seg[i*5+3]<.5||y>.16||Math.abs(z-zs)>.011)continue;pts.push([x,y]);}
  var cx=0,mnx=9,mxx=-9;pts.forEach(function(p){mnx=Math.min(mnx,p[0]);mxx=Math.max(mxx,p[0]);});cx=(mnx+mxx)/2;var cy=(yMin||.004),row=[];
  for(var a=0;a<=AS;a++){var th=-.35+(Math.PI+.7)*a/AS,dx=Math.cos(th),dy=Math.sin(th),best=0;pts.forEach(function(p){var qx=p[0]-cx,qy=p[1]-cy,t=qx*dx+qy*dy,perp=Math.abs(qx*dy-qy*dx);if(perp<.006&&t>best)best=t;});row.push(best);}
  for(var p2=0;p2<3;p2++)row=row.map(function(v,a){return Math.max(v,((row[Math.max(0,a-1)]+row[Math.min(AS,a+1)])/2+v)/2);});rows.push({cx:cx,cy:cy,zs:zs,r:row});}
 for(var p4=0;p4<2;p4++)rows=rows.map(function(R,j){return {cx:R.cx,cy:R.cy,zs:R.zs,r:R.r.map(function(v,a){return Math.max(v,rows[Math.max(0,j-1)].r[a],rows[Math.min(ZS,j+1)].r[a],R.r[Math.max(0,a-1)],R.r[Math.min(AS,a+1)]);})};});/* sem vincos: a tira nunca afunda entre fatias */
 for(var p3=0;p3<3;p3++)rows=rows.map(function(R,j){return {cx:R.cx,cy:R.cy,zs:R.zs,r:R.r.map(function(v,a){return Math.max(v,(rows[Math.max(0,j-1)].r[a]+rows[Math.min(ZS,j+1)].r[a]+2*v)/4);})};});
 rows.forEach(function(R){for(var a=0;a<=AS;a++){var th=-.35+(Math.PI+.7)*a/AS,rr=R.r[a]+off;P.push(R.cx+Math.cos(th)*rr,R.cy+Math.sin(th)*rr,R.zs);N.push(Math.cos(th),Math.sin(th),0);}});
 for(j=0;j<ZS;j++)for(var a=0;a<AS;a++){var q=base+j*(AS+1)+a;I.push(q,q+1,q+AS+1,q+1,q+AS+2,q+AS+1);}});return MHV.mk(P,N,I);}
function hood(c,off){var K=c.K,pts=[];for(var a=0;a<=30;a++){var th=Math.PI*.42+Math.PI*1.16*a/30;var hy0=K.neck-.04,p=CORD.radial(c.m.body,0,c.hzN==null?(c.hzN=CORD.midZ(c.m.body,hy0)):c.hzN,th,hy0+.02*Math.abs(Math.cos(th)),function(x){return Math.abs(x)<.14;});if(p)pts.push(p);}
 var P=[],N=[],I=[];CORD.tube(c.m.body,pts,.028,off+.004,P,N,I);return MHV.mk(P,N,I);}
function zipLine(c,o,drape,hem){var K=c.K,b=c.m.body,pts=[],lo=(hem||K.cr+.03)+.012;for(var y=K.neck-.01;y>lo;y-=.02){var p=CORD.face(b,0,y,1,function(x,yy,z){return true;});if(p){if(drape)p[2]+=drape(p[0],p[1],p[2],[0,0,0,0,0],o.off,0,o.loose||o.t==='coat',1);pts.push(p);}}var P=[],N=[],I=[];CORD.tube(b,pts,.003,o.off+.002,P,N,I);return MHV.mk(P,N,I);}
function hoodDown(c,off){/* hood lying down on the upper back, collar standing around the neck */
 var K=c.K,yt=K.neck+.022,yb=K.neck-.22,L=22,A=40,th0=Math.PI*.38,P=[],N=[],I=[],cz=c.hzN==null?(c.hzN=CORD.midZ(c.m.body,K.neck-.04)):c.hzN,prev=null,G=[];
 for(var j=0;j<=L;j++){var t=j/L,y=yt+(yb-yt)*t,lim=y>K.neck-.06?.075:.075+.07*Math.min(1,(K.neck-.06-y)/.1),pts=hull(c,Math.min(y,K.neck-.005),function(x){return Math.abs(x)<lim;}),row=[];
  for(var a=0;a<=A;a++){var th=th0+(Math.PI*2-2*th0)*a/A,sx=Math.sin(th),sz=Math.cos(th),h=0;for(var q=0;q<pts.length;q+=2){var d=pts[q]*sx+(pts[q+1]-cz)*sz;if(d>h)h=d;}
   if(!pts.length&&prev)h=prev[a];var back=Math.max(0,-sz),side=1-Math.abs((a/A)*2-1);
   var pf=t<.3?Math.sin(Math.PI*.5*(t+.06)/.36):Math.max(0,1-Math.pow((t-.3)/.7,1.6)),bulge=.062*Math.pow(back,1.3)*Math.min(1,pf)+.006*(1-t);
   if(y>K.neck-.005)h=Math.max(h,prev?prev[a]:h);row.push(h+off*(.45+.55*Math.min(1,back*2+t*2))+bulge);}
  prev=row;G.push(row);}
 for(var s=0;s<3;s++)G=G.map(function(row,j){return row.map(function(v,a){var u=G[Math.max(0,j-1)][a],d=G[Math.min(L,j+1)][a],l=row[Math.max(0,a-1)],rr=row[Math.min(A,a+1)];return (v*4+u+d+l+rr)/8;});});
 var ybA=function(a){var th=th0+(Math.PI*2-2*th0)*a/A,bk=Math.max(0,-Math.cos(th));return K.neck-.05+(yb-K.neck+.05)*Math.pow(bk,1.4);},HC={};
 for(j=0;j<=L;j++){for(var a2=0;a2<=A;a2++){var th2=th0+(Math.PI*2-2*th0)*a2/A,y2=yt+(ybA(a2)-yt)*j/L,yk=Math.round(Math.min(y2,K.neck-.005)*200),hp=HC[yk]||(HC[yk]=hull(c,yk/200,function(x){return Math.abs(x)<.15;})),hh=0;for(var q2=0;q2<hp.length;q2+=2){var dd=hp[q2]*Math.sin(th2)+(hp[q2+1]-cz)*Math.cos(th2);if(dd>hh)hh=dd;}var rr=Math.max(G[j][a2],hh+off*.8+.004);P.push(Math.sin(th2)*rr,y2,cz+Math.cos(th2)*rr);}}
 var W=A+1;for(j=0;j<=L;j++)for(a2=0;a2<=A;a2++){var l=j*W+Math.max(0,a2-1),r2=j*W+Math.min(A,a2+1),u=Math.max(0,j-1)*W+a2,dn=Math.min(L,j+1)*W+a2;
  var tx=[P[r2*3]-P[l*3],P[r2*3+1]-P[l*3+1],P[r2*3+2]-P[l*3+2]],ty=[P[dn*3]-P[u*3],P[dn*3+1]-P[u*3+1],P[dn*3+2]-P[u*3+2]],nn=[tx[1]*ty[2]-tx[2]*ty[1],tx[2]*ty[0]-tx[0]*ty[2],tx[0]*ty[1]-tx[1]*ty[0]],ll=Math.hypot(nn[0],nn[1],nn[2])||1;N.push(-nn[0]/ll,-nn[1]/ll,-nn[2]/ll);}
 for(j=0;j<L;j++)for(a2=0;a2<A;a2++){var a0=j*W+a2;I.push(a0,a0+W,a0+1,a0+1,a0+W,a0+W+1);}
 var rim=[];for(a2=0;a2<=A;a2++){var th3=th0+(Math.PI*2-2*th0)*a2/A,rr3=G[0][a2]+.004;rim.push([Math.sin(th3)*rr3,yt+.002,cz+Math.cos(th3)*rr3]);}
 /* front: hood edges cross into a V on the chest */
 var e1=rim[0],e2=rim[A],vy=K.neck-.075,vp=CORD.face(c.m.body,0,vy,1,function(){return true;});var vz=vp?vp[2]+off+.008:cz+.12;
 function seg(p0,p1,out){for(var k=0;k<=8;k++){var tt=k/8;out.push([p0[0]+(p1[0]-p0[0])*tt,p0[1]+(p1[1]-p0[1])*tt,p0[2]+(p1[2]-p0[2])*tt+.012*Math.sin(Math.PI*tt)]);}}
 var v1=[],v2=[];seg(e1,[-.012,vy,vz],v1);seg(e2,[.012,vy,vz],v2);
 c._hood={G:G,yt:yt,yb:yb,th0:th0,A:A,L:L,cz:cz,ybA:ybA,off:off};(c._hoods=c._hoods||{})[off]=c._hood;
 return {shell:MHV.mk(P,N,I),rim:rim,v1:v1,v2:v2,vy:vy,vz:vz};}
/* ---------- scene assembly ---------- */
var HAIRSTY=null;
function scene(sex,st){var c=CH[sex];if(!c||!c.t)return null;var m=c.m,t=c.t,S=[],look=st.look||{},K=c.K;
 var skinT=st.skinT||[1.02,.84,.72];S.push({mesh:m.body,tex:t[0],gloss:.6,tint:skinT});S.push({mesh:m.eyes,tex:t[1],gloss:1});
 var hc=st.hair||[.09,.065,.055],hat=look.hat&&W[look.hat];
 
 var ho={mesh:m.hair,tex:t[4],kind:1,gloss:.35,blend:2,tint:hc,gray:1};
 if(hat){var hk=hat.t;c.hairHat=c.hairHat||{};if(!c.hairHat[hk]){var fr=hk==='cap'?.012:.012,bk=hk==='cap'?K.eye[1]-.03:K.eye[1]-.03,src=m.hair;var CC=hk==='cap'?capCutF(c):null;c.hairHat[hk]=MHV.sub(src,function(x,y,z){if(CC)return true;var f=sstep(-.06,.06,z);return y<(K.brow+fr)*f+bk*(1-f)+(hk==='beanie'?.012:.0)||(z<-.02&&y<bk+.01);});}var hh2=c.hairHat[hk];ho.idx=hh2.idx;ho.n=hh2.n;}
 if(hat&&(hat.t==='cap'||hat.t==='beanie')){build(c,look.hat);var CE=c._capEdge;if(CE){if(!c.hairCap){/* cabelo achatado por baixo do boné: encosta na cabeça dentro da copa e sai solto pela borda */var HP=m.hair.cpu.pos,NP=new Float32Array(HP.length),BPh=m.body.cpu.pos,SGh=m.body.cpu.seg,CCh=capCutF(c),hc0=[0,K.eye[1]+.02,CE.cz],NA=72,NE=40,GR=new Float32Array(NA*NE);
   function bin(x,y,z){var dx=x-hc0[0],dy=y-hc0[1],dz=z-hc0[2],d=Math.hypot(dx,dy,dz),az=Math.atan2(dx,dz),el=Math.asin(Math.max(-1,Math.min(1,dy/(d||1))));return [Math.floor(((az/(Math.PI*2))+.5)*NA)%NA,Math.max(0,Math.min(NE-1,Math.floor((el/Math.PI+.5)*NE))),d];}
   for(var bq=0;bq<BPh.length;bq+=3){if(SGh[bq/3*5+4]<.3||BPh[bq+1]<K.neck)continue;var bb=bin(BPh[bq],BPh[bq+1],BPh[bq+2]);if(bb[2]>GR[bb[1]*NA+bb[0]])GR[bb[1]*NA+bb[0]]=bb[2];}
   function skinD(a,e){var m2=0;for(var da=-1;da<=1;da++)for(var de=-1;de<=1;de++){var ee=e+de;if(ee<0||ee>=NE)continue;var v=GR[ee*NA+(a+da+NA)%NA];if(v>m2)m2=v;}return m2;}
   for(var q=0;q<HP.length;q+=3){var x=HP[q],y=HP[q+1],z=HP[q+2];NP[q]=x;NP[q+1]=y;NP[q+2]=z;var d=CCh(x,z).y-y;if(d>.08)continue;var bb2=bin(x,y,z),sD=skinD(bb2[0],bb2[1]);if(!sD)continue;var tgt=sD+.004;if(bb2[2]<=tgt)continue;var w=d<=0?1:1-sstep(0,.08,d),D2=bb2[2]+(tgt-bb2[2])*w,k2=D2/bb2[2];
    NP[q]=hc0[0]+(x-hc0[0])*k2;NP[q+1]=hc0[1]+(y-hc0[1])*k2;NP[q+2]=hc0[2]+(z-hc0[2])*k2;}
   c.hairCap=MHV.mk(NP,m.hair.cpu.nrm,m.hair.cpu.idx,m.hair.cpu.uv);}ho.mesh=Object.assign({},m.hair,{pos:c.hairCap.pos,rst:c.hairCap.rst});
   if(!c.capUnder){var CC2=capCutF(c);c.capUnder=MHV.garment(m.body,function(x,y,z,s){if(s[4]<.5)return -1;var q=CC2(x,z);if(q.f>.6)return -1;return Math.min(y-(q.y-.075),q.y+.012-y,(.6-q.f)*.3);},{off:.003,smooth:6});}
   S.push({mesh:c.capUnder,kind:2,cloth:hc.map(function(v){return v*.55;}),gloss:.1});}}
 S.push(ho);
 S.push({mesh:m.brow,tex:t[2],kind:1,blend:1,gloss:0,tint:hc.map(function(v){return Math.min(1,v*2.2);})},{mesh:m.lash,tex:t[3],kind:1,blend:1,gloss:0});
 /* base underwear, always on */
 if(!c.uw){c.uw=sex==='w'?[(c.cupM=CORD.cups(m.body,c.M)).cup,MHV.garment(m.body,GAR.bikiniBot(c.M),{off:.0016,smooth:4,depth:4})]:[MHV.garment(m.body,botFn(K,{top:K.cr+.15,len:.3}),{off:.004,smooth:10,depth:4})];if(sex==='m'){var bt=K.cr+.15;c.uwBand={mesh:MHV.garment(m.body,function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;return .019-Math.abs(y-(bt-.017));},{off:.0062,smooth:4}),kind:2,cloth:lin('#0d0d0d'),gloss:.3};if(ART){var LS=[-.1,0,.1].map(function(xx){return ['logo','',WH,bt-.017,.062,xx];});var D=decalTex(c,'_boxer',{f:LS,b:LS.map(function(e){return e.slice();})});c.uwBand.tex=D.tex;c.uwBand.dF=D.f;c.uwBand.dB=D.b;}}if(sex==='w'){c.cords=CORD.bikini(m.body,c.M,'top');c.cordsB=CORD.bikini(m.body,c.M,'bot');}}
 var uwc=look.uw&&W[look.uw]?lin(W[look.uw].col):sex==='m'?[.014,.014,.016]:[.045,.045,.05];c.uw.forEach(function(g,i){if(sex==='w'&&i===0&&(look.top||look.dress))return;if(sex==='w'&&i===0){S.push({mesh:g,kind:2,cloth:uwc,gloss:.45,nocull:1});S.push({mesh:c.cupM.pipe,kind:1,tint:[.16,.16,.17],gloss:.5});return;}if(i===(sex==='w'?1:0)&&(look.bot||look.dress))return;S.push({mesh:g,kind:2,cloth:uwc,gloss:.35});if(sex==='m'&&c.uwBand)S.push(c.uwBand);});
 if(sex==='w'&&!look.dress&&!look.coat){if(c.pierce===undefined)c.pierce=piercing(c);if(c.pierce)S.push({mesh:c.pierce,kind:1,tint:[.86,.86,.9],gloss:.95});}var ct=uwc.map(function(v){return Math.max(v,.02);});if(c.cords&&!look.top&&!look.dress)S.push({mesh:c.cords,kind:1,tint:ct,gloss:.4});if(c.cordsB&&!look.dress&&!look.bot)S.push({mesh:c.cordsB,kind:1,tint:ct,gloss:.4});
 var sh=look.shoe&&W[look.shoe];S.lift=sh?(sh.t==='shoe'?(sh.chunky?.05:.028):(sh.plat||.016)):0;
 ['sock','shoe','bot','dress','top','acc','coat','bag','hat','eyes'].forEach(function(k){var iid=look[k];if(k==='shoe'&&iid&&look.sock&&W[iid]&&/slide|thong|sandal/.test(W[iid].t)){/* com meia: tiras por cima da meia */if(!W[iid+'_s'])W[iid+'_s']=Object.assign({},W[iid],{sk:1});iid+='_s';}if(iid)build(c,iid).forEach(function(o){if(k==='top'&&look.coat&&o.cov&&!(MESH[look.coat]&&c.cl))return;S.push(o);});});
 var HS=S.filter(function(o){return o.hide;});if(HS.length){var hk=HS.map(function(o){return o.hk;}).join(";");c.hideC=c.hideC||{};if(!c.hideC[hk]){var bp=m.body.cpu.pos,bi=m.body.cpu.idx,R=[];HS.forEach(function(o){var rg=o.hide;if(o.hideY){var Y=o.hideY;rg=[];o.hide.forEach(function(g){for(var t=g[0];t<=g[1];t++){var cy=(bp[bi[t*3]*3+1]+bp[bi[t*3+1]*3+1]+bp[bi[t*3+2]*3+1])/3;if(cy>Y[0]&&cy<Y[1])rg.push([t,t]);}});}R.push(rg);});c.hideC[hk]=MHV.hideIdx(m.body,R);}S[0].idx=c.hideC[hk].idx;S[0].n=c.hideC[hk].n;}
 var BO=look.bot&&MESH[look.bot]&&c.cl&&c.cl[(sex==='w'&&MESH[look.bot].kw)||MESH[look.bot].k],SO=S.filter(function(o){return o.mesh===(c.cl&&c.cl.sock);})[0];if(BO&&SO&&W[look.bot].len>=1.9){var hy=yRange(BO,'r','rst')[0]+.035;S[S.indexOf(SO)]=Object.assign({},SO,{clip:[-9,Math.min(SO.clip?SO.clip[1]:9,hy)]});}
 var SN=sh&&c.cl&&c.cl.snk&&S.filter(function(o){return o.mesh===c.cl.snk||o.snk;})[0],BJ=BO?S.findIndex(function(o){return o.mesh===BO;}):-1;if(SN&&BJ>=0&&W[look.bot].len>=1.9){/* long trousers fall over the sneaker: widen the hem around the shoe collar */var fk=look.bot+'|'+sex;c.flC=c.flC||{};if(!c.flC[fk]){var sp=c.cl.snk.cpu.pos,bp2=BO.cpu.pos,hy2=yRange(BO,'p')[0],cen=[[0,0,0],[0,0,0]];for(var q=0;q<sp.length;q+=3)if(sp[q+1]>.06&&sp[q+1]<.13){var sd=sp[q]>0?0:1;cen[sd][0]+=sp[q];cen[sd][1]+=sp[q+2];cen[sd][2]++;}cen=cen.map(function(v){return [v[0]/(v[2]||1),v[1]/(v[2]||1)];});var Rs=[0,0],Rp=[0,0],np=[0,0];for(q=0;q<sp.length;q+=3)if(sp[q+1]>.05&&sp[q+1]<.14){sd=sp[q]>0?0:1;if(sp[q+2]<cen[sd][1]+.03)Rs[sd]=Math.max(Rs[sd],Math.hypot(sp[q]-cen[sd][0],sp[q+2]-cen[sd][1]));}for(q=0;q<bp2.length;q+=3)if(bp2[q+1]<hy2+.04){sd=bp2[q]>0?0:1;Rp[sd]+=Math.hypot(bp2[q]-cen[sd][0],bp2[q+2]-cen[sd][1]);np[sd]++;}var amt=Math.max(0,Math.max(Rs[0]+.012-Rp[0]/(np[0]||1),Rs[1]+.012-Rp[1]/(np[1]||1)));c.flC[fk]=hy2>.1?{}:{fl:[cen[0][0],cen[0][1],cen[1][0],cen[1][1]],flh:[hy2+.11,Math.min(.026,amt),hy2+.015]};}S[BJ]=Object.assign({},S[BJ],c.flC[fk]);}
 var TID=(look.coat&&MESH[look.coat])?look.coat:look.top,TM=TID&&MESH[TID],TO=TM&&!TM.crop&&c.cl&&c.cl[(sex==='w'&&TM.kw)||TM.k],BI=BO?S.findIndex(function(o){return o.mesh===BO;}):-1;if(TO&&BI>=0&&!(look.coat&&!MESH[look.coat])){/* top hangs over the bottom: drop the bottom's hidden waist so it cannot poke through */var ty=TO._hem?TO._hem+.004:yRange(TO,'r','rst')[0]+.025;S[BI]=Object.assign({},S[BI],{clip:[-9,ty]});}
 if(sh&&MESH[look.shoe]&&c.cl)S.lift=Math.max(0,-yRange(c.cl.snk,'p')[0]);
 var MH=[look.coat,look.top].filter(function(id){return id&&MESH[id]&&MESH[id].k==='hood'&&c.cl&&c.cl.hood;})[0]||(look.dress&&W[look.dress]&&W[look.dress].top&&W[look.dress].top.hood&&c.cl&&c.cl.hood?look.dress:null);
 if(MH){var HO2=S.filter(function(o){return o.blend===2;})[0];if(HO2){var hm=m.hair,hd=c.cl.hood,hsf=hat&&(hat.t==='cap'||hat.t==='beanie')&&c.hairCap?'C':hat?'H':'';
  /* o cabelo cai por cima: capuz, gola e ombro da jaqueta assentam por baixo dele */
  var TG=S.filter(function(o){return o.mesh===hd||o.hs;});if(!hm._setC)hm._setC=new Map();
  var HP=hsf==='C'?c.hairCap.cpu.pos:hm.cpu.pos,CS=.015,X0=-.4,Y0=0,NX=Math.ceil(.8/CS),NY=Math.ceil(2.2/CS),NG=NX*NY,Fz=null,BZ=null;
  function cell(x,y){var i=Math.floor((x-X0)/CS),j=Math.floor((y-Y0)/CS);return i<0||j<0||i>=NX||j>=NY?-1:j*NX+i;}
  function prep(){if(Fz)return;Fz=new Float32Array(NG).fill(-9);for(var q=0;q<HP.length;q+=3){if(HP[q+2]>.03)continue;var k=cell(HP[q],HP[q+1]);if(k>=0&&HP[q+2]>Fz[k])Fz[k]=HP[q+2];}
   BZ=new Float32Array(NG).fill(-9);var BPp=m.body.cpu.pos;for(q=0;q<BPp.length;q+=3){if(BPp[q+2]>0)continue;k=cell(BPp[q],BPp[q+1]);if(k>=0&&(BZ[k]===-9||BPp[q+2]<BZ[k]))BZ[k]=BPp[q+2];}}
  function settle(gm,mar,soft,so){so=so||0;mar+=so;prep();var hp=gm.cpu.pos,Hz=new Float32Array(NG).fill(9),SS=new Float32Array(NG),q,k;
   for(q=0;q<hp.length;q+=3){if(hp[q+2]>.03)continue;k=cell(hp[q],hp[q+1]);if(k>=0&&hp[q+2]<Hz[k])Hz[k]=hp[q+2];}
   for(k=0;k<NG;k++)SS[k]=(Hz[k]<9&&Fz[k]>-9)?Math.min(.18,Math.max(0,(Fz[k]+mar)-Hz[k])):0;
   function pass(mx){var T=new Float32Array(NG);for(var j=0;j<NY;j++)for(var i=0;i<NX;i++){var m2=0,s=0,n=0;for(var dj=-1;dj<=1;dj++)for(var di=-1;di<=1;di++){var ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=NX||jj>=NY)continue;var v=SS[jj*NX+ii];if(v>m2)m2=v;s+=v;n++;}T[j*NX+i]=mx?m2:s/n;}SS=T;}
   if(!soft){pass(1);pass(1);}for(var it=0;it<(soft?2:5);it++)pass(0);
   function samp(x,y){var fx=(x-X0)/CS-.5,fy=(y-Y0)/CS-.5,i=Math.floor(fx),j=Math.floor(fy),tx=fx-i,ty=fy-j;function g(a,b){return a<0||b<0||a>=NX||b>=NY?0:SS[b*NX+a];}return (g(i,j)*(1-tx)+g(i+1,j)*tx)*(1-ty)+(g(i,j+1)*(1-tx)+g(i+1,j+1)*tx)*ty;}
   var NP=new Float32Array(hp);for(q=0;q<hp.length;q+=3){var zz=hp[q+2];if(zz>.03)continue;var w=Math.min(1,(.03-zz)/.06),nz=zz+samp(hp[q],hp[q+1])*w,kb=cell(hp[q],hp[q+1]),lim=-9;if(kb>=0){for(var dj2=-1;dj2<=1;dj2++)for(var di2=-1;di2<=1;di2++){var kk2=kb+dj2*NX+di2;if(kk2>=0&&kk2<NG&&BZ[kk2]>-9)lim=lim===-9?BZ[kk2]:Math.min(lim,BZ[kk2]);}}if(lim>-9)nz=Math.min(nz,Math.max(zz,lim-.012+so));NP[q+2]=nz;}
   return MHV.mk(NP,gm.cpu.nrm,gm.cpu.idx,gm.cpu.uv).pos;}
  TG.forEach(function(o){var so=typeof o.off==='number'?o.off:0,key=hsf+so,cm=hm._setC.get(o.mesh);if(!cm){cm={};hm._setC.set(o.mesh,cm);}if(!cm[key])cm[key]=(o.mesh===hd||o.hs===2)?settle(o.mesh,.032,0,so):settle(o.mesh,.022,1,so);var ix=S.indexOf(o);S[ix]=Object.assign({},o,{mesh:Object.assign({},o.mesh,{pos:cm[key]})});});}}
 var hid=[look.coat,look.coat?null:look.top,look.coat||(c.cl&&c.cl.hood)?null:look.dress].filter(function(id){return id&&W[id]&&(W[id].hood||(W[id].top&&W[id].top.hood));})[0],hasHood=!!hid;if(hid&&c._hoods){var wi=W[hid],hoff=wi.t==='dress'?wi.top.off*1.6:(c.sex==='w'?wi.off*.55:wi.off);if(c._hoods[hoff]){c._hood=c._hoods[hoff];}}
 if(hasHood&&c._hood&&!hat){var HO=S.filter(function(o){return o.blend===2;})[0];if(HO){if(!c.hairHood||c.hairHoodK!==c._hood){c.hairHoodK=c._hood;var H=c._hood,hm=m.hair,HP=hm.cpu.pos,NP=new Float32Array(HP.length);for(var q=0;q<HP.length;q+=3){var x=HP[q],y=HP[q+1],z=HP[q+2],dz=z-H.cz,r0=Math.hypot(x,dz);NP[q]=x;NP[q+1]=y;NP[q+2]=z;if(dz>-.01||r0<1e-4)continue;var th=Math.atan2(x,dz);if(th<0)th+=Math.PI*2;var af=(th-H.th0)/(Math.PI*2-2*H.th0)*H.A;if(af<0||af>H.A)continue;var ai=Math.round(af),yb=H.ybA(ai),fade=1;if(y>H.yt+.04)continue;var jf=(H.yt-y)/(H.yt-yb)*H.L;if(jf<0){fade=1-(-jf/H.L)*(H.yt-yb)/.04;jf=0;}if(jf>H.L){fade=Math.max(0,1-(y<yb?(yb-y)/.12:0));jf=H.L;}var jr=Math.round(jf),R=0;for(var dj3=-1;dj3<=1;dj3++)for(var di3=-1;di3<=1;di3++){var gr=H.G[Math.max(0,Math.min(H.G.length-1,jr+dj3))],gv=gr&&gr[Math.max(0,Math.min(gr.length-1,ai+di3))];if(gv>R)R=gv;}R+=.022;var need=(R-r0)*fade;if(need>0){var k2=(r0+need)/r0;NP[q]=x*k2;NP[q+2]=H.cz+dz*k2;}}
   c.hairHood=MHV.mk(NP,hm.cpu.nrm,hm.cpu.idx,hm.cpu.uv);c.hairHood.tex=hm.tex;c.hairHood.lm=hm.lm;}var keep=HO.mesh;HO.mesh=Object.assign({},keep,{pos:c.hairHood.pos,rst:c.hairHood.rst});}}
 /* bolsas: penduradas no ombro ou transversal, sempre por cima da roupa */
 var BG=look.bag&&W[look.bag];if(BG&&BG.t==='bag'){var bkey=look.bag+'|'+['top','coat','dress','bot','acc'].map(function(k){return look[k]||'';}).join(',');c.bagC=c.bagC||{};
  if(!c.bagC[bkey]){var b=m.body,BPp=b.cpu.pos,SGb=b.cpu.seg,czB=CORD.midZ(b,K.waist),candB=[],xlB=.23,sd=-1;for(var ib=0;ib<BPp.length;ib+=3){var yb2=BPp[ib+1];if(yb2<K.cr-.15||yb2>K.neck+.06||Math.abs(BPp[ib])>xlB||(SGb&&(SGb[ib/3*5+2]>.25||SGb[ib/3*5+4]>.5)))continue;candB.push(BPp[ib],yb2,BPp[ib+2]);}
   S.forEach(function(o){if(o.kind!==2||!o.mesh||!o.mesh.cpu||o.mesh===m.body||o.blend||o.isBag)return;var Pp=o.mesh.cpu.pos,Nn=o.mesh.cpu.nrm,Ii=o.mesh.cpu.idx,of=o.off||0,seen={};for(var t=0;t<Ii.length;t++){var i=Ii[t]*3;if(seen[i])continue;seen[i]=1;var y=Pp[i+1];if(y<K.cr-.15||y>K.neck+.06||Math.abs(Pp[i])>xlB)continue;var x=Pp[i]+(Nn?Nn[i]*of:0),z=Pp[i+2]+(Nn?Nn[i+2]*of:0);candB.push(x,y,z);}});
   function RB(th,y){var r=.08,sx=Math.sin(th),sz=Math.cos(th);for(var i=0;i<candB.length;i+=3){var dx=candB[i],dz=candB[i+2]-czB,l=Math.hypot(dx,dz);if(l<1e-4||Math.abs(candB[i+1]-y)>.012)continue;if((dx*sx+dz*sz)/l>.993&&l>r)r=l;}return r;}
   function at(th,y,g){var r=RB(th,y)+g;return [Math.sin(th)*r,y,czB+Math.cos(th)*r];}
   function shTop(x){var best=null;for(var i=0;i<BPp.length;i+=3){if(Math.abs(BPp[i]-x)<.012&&BPp[i+1]>K.sh-.06&&BPp[i+1]<K.neck+.01&&(!best||BPp[i+1]>best[1]))best=[x,BPp[i+1],BPp[i+2]];}best=best||[x,K.sh+.03,czB];var top=best[1];for(var i2=0;i2<candB.length;i2+=3)if(Math.abs(candB[i2]-x)<.015&&Math.abs(candB[i2+2]-best[2])<.03&&candB[i2+1]>top)top=candB[i2+1];return [x,top+.007,best[2]];}
   function rbox(cn,u,v,w,a,bb,d,e){var P=[],I=[],NA=24,NB=12;for(var j=0;j<=NB;j++){var ph=-Math.PI/2+Math.PI*j/NB;for(var k=0;k<NA;k++){var th=k/NA*Math.PI*2,f=function(q){return (q<0?-1:1)*Math.pow(Math.abs(q),e);},cx=f(Math.cos(ph)*Math.cos(th))*a,cy=f(Math.sin(ph))*bb,cw=f(Math.cos(ph)*Math.sin(th))*d;P.push(cn[0]+u[0]*cx+v[0]*cy+w[0]*cw,cn[1]+u[1]*cx+v[1]*cy+w[1]*cw,cn[2]+u[2]*cx+v[2]*cy+w[2]*cw);}}
    for(j=0;j<NB;j++)for(k=0;k<NA;k++){var k1=(k+1)%NA,p0=j*NA+k,p1=j*NA+k1;I.push(p0,p1,p0+NA,p1,p1+NA,p0+NA);}var N=accN(P,I),o0=[P[NB/2*NA*3]-cn[0],P[NB/2*NA*3+1]-cn[1],P[NB/2*NA*3+2]-cn[2]];if(N[NB/2*NA*3]*o0[0]+N[NB/2*NA*3+1]*o0[1]+N[NB/2*NA*3+2]*o0[2]<0)N=N.map(function(q){return -q;});return MHV.mk(P,N,I);}
   function wrap(p0,p1,n){var o=[];for(var i=0;i<=n;i++){var t=i/n;o.push([p0[0]+(p1[0]-p0[0])*t,p0[1]+(p1[1]-p0[1])*t,p0[2]+(p1[2]-p0[2])*t]);}return o;}
   function strap(pts,rad,col){var P=[],N=[],I=[];pts=smoothPath(pts).map(function(p,i,A){if(i<3||i>A.length-4||p[1]>K.sh-.02)return p;var dz=p[2]-czB,r=Math.hypot(p[0],dz),th=Math.atan2(p[0],dz),need=RB(th,p[1])+.007;if(r>=need)return p;return [Math.sin(th)*need,p[1],czB+Math.cos(th)*need];});for(var it=0;it<80;it++)pts=pts.map(function(p,i){if(i===0||i===pts.length-1||p[1]>K.sh-.03)return p;var a=pts[i-1],c2=pts[i+1];var q=[(a[0]+2*p[0]+c2[0])/4,(a[1]+2*p[1]+c2[1])/4,(a[2]+2*p[2]+c2[2])/4];return Math.hypot(q[0],q[2]-czB)>=Math.hypot(p[0],p[2]-czB)?q:[p[0],q[1],p[2]];});tubeFree(pts,rad,P,N,I);return {mesh:MHV.mk(P,N,I),kind:2,cloth:lin(col),gloss:.35,nocull:1,isBag:1};}
   var kd=BG.kind,bth=kd==='cross'?sd*.95:sd*1.12,by=kd==='cross'?K.waist-.05:kd==='baguette'?K.waist+.03:K.cr+.01,hw=kd==='tote'?.15:kd==='baguette'?.11:.1,hh=kd==='tote'?.16:kd==='baguette'?.05:.07,hd=kd==='tote'?.022:.032;
   var rOut=Math.max(RB(bth,by-hh*.6),RB(bth,by),RB(bth,by+hh*.6),RB(bth-.25,by),RB(bth+.25,by))+hd+.008,nrm=[Math.sin(bth),0,Math.cos(bth)],tg=[Math.cos(bth),0,-Math.sin(bth)],cn=[nrm[0]*rOut,by,czB+nrm[2]*rOut];
   var out=[{mesh:rbox(cn,tg,[0,1,0],nrm,hw,hh,hd,.28),kind:2,cloth:lin(BG.col),gloss:kd==='tote'?.12:.45,nocull:1,isBag:1}];
   var bc=kd==='tote'?'#151515':BG.col,sx=shTop(sd*.11),topY=by+hh*.92;
   if(kd==='cross'){var osx=shTop(-sd*.1),a0=[cn[0]-tg[0]*hw*.85,topY,cn[2]-tg[2]*hw*.85],a1=[cn[0]+tg[0]*hw*.85,topY,cn[2]+tg[2]*hw*.85];
    out.push(strap(wrap(a1,osx,14).concat(wrap(osx,a0,18).slice(1)),.0055,'#1d1d1d'));
    out.push({mesh:box(c,[[cn[0]+nrm[0]*(hd+.002),by+hh*.25,cn[2]+nrm[2]*(hd+.002)],[.016,.01,.003]]),kind:2,cloth:lin('#c9ccd3'),gloss:.9,isBag:1});}
   else{var ins=kd==='tote'?.07:.075,e0=[cn[0]-tg[0]*ins,topY,cn[2]-tg[2]*ins],e1=[cn[0]+tg[0]*ins,topY,cn[2]+tg[2]*ins];
    var fEnd=Math.cos(bth)>0?e1:e0,bEnd=fEnd===e1?e0:e1;if(fEnd[2]<bEnd[2]){var tq=fEnd;fEnd=bEnd;bEnd=tq;}out.push(strap(wrap(fEnd,sx,12).concat(wrap(sx,bEnd,12).slice(1)),kd==='tote'?.007:.005,bc));
    if(kd==='baguette')out.push({mesh:box(c,[[cn[0]+nrm[0]*(hd+.002),by,cn[2]+nrm[2]*(hd+.002)],[.02,.008,.003]]),kind:2,cloth:lin('#c9ccd3'),gloss:.9,isBag:1});}
   c.bagC[bkey]=out;}
  c.bagC[bkey].forEach(function(o){S.push(o);});}

 /* corrente e cinto: sempre por cima da roupa que estiver no corpo, justos e sem deformar */
 var AC=look.acc&&W[look.acc];if(AC&&(AC.t==='chain'||AC.t==='belt')){var lkey=AC.t+'|'+['top','coat','dress','bot','bag'].map(function(k){return look[k]||'';}).join(',');c.layC=c.layC||{};
  if(!c.layC[lkey]){var b=m.body,isC=AC.t==='chain',y0=isC?K.neck-.1:K.waist-.06,y1=isC?K.neck+.03:K.waist,xl=isC?.14:.2,cz=CORD.midZ(b,isC?K.neck-.03:K.waist-.03),cand=[];
   S.forEach(function(o){if(o.kind!==2||!o.mesh||!o.mesh.cpu||o.mesh===m.body||o.blend)return;var Pp=o.mesh.cpu.pos,Nn=o.mesh.cpu.nrm,of=o.off||0;for(var i=0;i<Pp.length;i+=3){var y=Pp[i+1];if(y<y0||y>y1||Math.abs(Pp[i])>xl)continue;var x=Pp[i]+(Nn?Nn[i]*of:0),z=Pp[i+2]+(Nn?Nn[i+2]*of:0)-cz;cand.push(Math.atan2(x,z),Math.hypot(x,z),y);}});
   var lim=function(x){return Math.abs(x)<xl;};
   function R(th,y,dy){var p=CORD.radial(b,0,cz,th,y,lim),r=p?Math.hypot(p[0],p[2]-cz)+.004:null,lr=0;for(var i=0;i<cand.length;i+=3){var d=Math.abs(cand[i]-th);if(d>Math.PI)d=2*Math.PI-d;if(d<.09&&Math.abs(cand[i+2]-y)<dy&&cand[i+1]>lr&&(!r||cand[i+1]<r+(isC?.045:.09)))lr=cand[i+1];}return Math.max(r||0,lr?lr+.004:0);}
   function sm(a){for(var it=0;it<4;it++){var n=a.length;a=a.map(function(v,i){return Math.max(v,(a[(i+n-1)%n]+2*v+a[(i+1)%n])/4);});}return a;}
   var out=[];
   if(isC){var A=48,ys=[],rs=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2-Math.PI,cf=Math.max(0,Math.cos(th));ys.push(K.neck-.006-.05*Math.pow(cf,1.8));rs.push(R(th,ys[a],.012));}rs=sm(rs);for(var z0=0;z0<rs.length;z0++)if(!rs[z0])rs[z0]=.06;
    var pts=[];for(a=0;a<=A;a++){var q=a%A,th2=q/A*Math.PI*2-Math.PI;pts.push([Math.sin(th2)*rs[q],ys[q],cz+Math.cos(th2)*rs[q]]);}
    var P=[],N=[],I=[];tubeFree(pts,.0026,P,N,I);out.push({mesh:MHV.mk(P,N,I),kind:1,tint:lin(AC.col),gloss:.9});
    var fp=pts[A/2];out.push({mesh:box(c,[[0,fp[1]-.013,fp[2]+.001],[.01,.012,.0022]]),kind:1,tint:lin(AC.col),gloss:.95});}
   else{var A2=72,yb=K.waist-.03,hb=.017,rr=[];for(var a2=0;a2<A2;a2++){var t2=a2/A2*Math.PI*2-Math.PI;rr.push(Math.max(R(t2,yb-hb,.01),R(t2,yb+hb,.01)));}rr=sm(rr);
    var P2=[],I2=[];[yb-hb,yb+hb].forEach(function(yy){for(var a3=0;a3<=A2;a3++){var t3=(a3%A2)/A2*Math.PI*2-Math.PI,r3=rr[a3%A2]+.003;P2.push(Math.sin(t3)*r3,yy,cz+Math.cos(t3)*r3);}});
    for(a2=0;a2<A2;a2++){var s0=a2,s1=a2+1,u0=A2+1+a2,u1=u0+1;I2.push(s0,s1,u0,s1,u1,u0);}
    var BN=accN(P2,I2),fl=(BN[A2/2*3+2]<0)?-1:1;out.push({mesh:MHV.mk(P2,BN.map(function(v){return v*fl;}),I2),kind:2,cloth:lin(AC.col),gloss:.4,nocull:1});
    var fr=rr[A2/2]+.003;out.push({mesh:box(c,[[0,yb,cz+fr+.004],[.024,.019,.004]]),kind:2,cloth:lin('#c9ccd3'),gloss:.9});}
   c.layC[lkey]=out;}
  c.layC[lkey].forEach(function(o){S.push(o);});}
 return S;}
return {W:W,jigC:jigC,load:load,scene:scene,lin:lin,setArt:function(a){ART=a;},base:function(b){BASE=b;},ch:CH,build:build,clear:function(){Object.keys(CH).forEach(function(k){if(CH[k].cache)CH[k].cache={};});}};
})();
