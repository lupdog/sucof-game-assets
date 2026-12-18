/* SUCOF Fashion 3D: wardrobe built on MakeHuman (CC0) bodies */
var F3=(function(){
var BASE='mh/',CH={},ART=null,cv=null,ok=false;
function lin(h){h=(h||'#000').replace('#','');if(h.length===3)h=h.replace(/./g,'$&$&');var n=parseInt(h,16);return [n>>16&255,n>>8&255,n&255].map(function(v){return Math.pow(v/255,2.2);});}
function sstep(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
/* ---------- character loading ---------- */
function load(sex){if(CH[sex])return CH[sex].p;var c=CH[sex]={sex:sex,cache:{}};
 c.p=MHV.load(sex,BASE+'mh_'+sex+'.q.bin').then(function(m){c.m=m;var T=function(n){return n?MHV.tex(BASE+n.replace(/\.(png|jpg)$/,'.webp')):Promise.resolve(null);};
  return Promise.all([T('skin_'+sex+'.jpg'),T('eye.png'),T(m.brow.tex),T(m.lash.tex),T(m.hair.tex)]).then(function(t){c.t=t;marks(c);return c;});});return c.p;}
function marks(c){var b=c.m.body,M=GAR.marks(b),L=b.lm,e=c.m.eyes.cpu.pos,ex=[0,0,0],n=0,ez=-9;for(var i=0;i<e.length;i+=3){if(e[i]>0){ex[0]+=e[i];ex[1]+=e[i+1];ex[2]+=e[i+2];n++;}ez=Math.max(ez,e[i+2]);}
 c.M=M;c.K={neck:L.neck01[1],sh:L['clavicle.L'][1],nip:M.nip,cr:M.cr,hip:L['upperleg01.L'][1],knee:L['lowerleg01.L'][1],ank:L['foot.L'][1],top:L.head_t[1],eye:[ex[0]/n,ex[1]/n,ex[2]/n],eyeF:ez,w:c.sex==='w'};
 c.K.shx=Math.abs(L['upperarm01.L'][0]);c.K.waist=c.K.cr+(c.K.w?.205:.2);c.K.brow=c.K.eye[1]+.03;}
/* ---------- decals: one canvas per item (front | back | 2nd front) ---------- */
var DS=1024,SPAN=.44;/* atlas cell 512px = SPAN metres */
function decalTex(c,id,spec){if(!spec)return null;var k=document.createElement('canvas');k.width=DS*2;k.height=DS/2;var x=k.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
 var out={},sides=[['f',0],['b',1],['f2',2]];sides.forEach(function(s){var L=spec[s[0]];if(!L)return;var ox=s[1]*DS/2,cy=null;
  L.forEach(function(d){/* d=[kind,name,col,yMetres,wMetres,xMetres] */var px=DS/2/SPAN,y=d[3],w=d[4],xx=d[5]||0;if(cy===null)cy=y;var X=ox+DS/4+xx*px,Y=DS/4-(y-cy)*px;
   x.save();x.beginPath();x.rect(ox,0,DS/2,DS/2);x.clip();
   if(d[0]==='pr'){if(ART.light&&ART.light(d[1])){var t=document.createElement('canvas');t.width=t.height=DS/2;var tx=t.getContext('2d');ART.print(tx,d[1],DS/4+xx*px,Y,w*px);var im=tx.getImageData(0,0,t.width,t.height),q=im.data;for(var i=0;i<q.length;i+=4){var mx=Math.max(q[i],q[i+1],q[i+2]);var al=Math.min(1,Math.max(0,(mx-28)/90));q[i+3]=al*q[i+3];}tx.putImageData(im,0,0);x.drawImage(t,ox,0);}else ART.print(x,d[1],X,Y,w*px);}else if(d[0]==='logo')ART.logo(x,X,Y,w*px,d[2]);else if(d[0]==='sym')ART.sym(x,X,Y,w*px/1.5,d[2]);else if(d[0]==='bar'){x.fillStyle=d[2];x.fillRect(X-w*px/2,Y-d[6]*px/2,w*px,d[6]*px);}
   x.restore();});
  out[s[0]]=[[s[1]/4,0,1/4,1],[0,cy,SPAN,SPAN]];});
 out.tex=MHV.tex2(k);return out;}
/* ---------- garment shapes (rest pose metres; s=[armT,legT,armW,legW,headW]) ---------- */
function neckCut(K,o,x,y,z){var f=sstep(-.04,.04,z),ax=Math.abs(x);var back=K.neck-.012,front=K.neck-.05+3*ax*ax;
 if(o.neck==='v')front=Math.min(front,K.neck-.04-(o.vd||.1)*Math.max(0,1-ax/.075));
 if(o.neck==='scoop')front=Math.min(front,K.neck-.06-(o.vd||.06)*Math.max(0,1-Math.pow(ax/.09,2)));
 if(o.neck==='high')front=K.neck-.005,back=K.neck+.01;
 return (front*f+back*(1-f))-y;}
function topFn(K,o){var hem=o.hem;return function(x,y,z,s){if(s[4]>.45)return -1;if(s[3]>.5&&y<K.cr+.04)return -1;var v=Math.min(neckCut(K,o.tank&&o.neck==='crew'?Object.assign({},o,{neck:'scoop',vd:.03}):o,x,y,z),y-hem);
  if(o.tank){var ax=Math.abs(x);if(s[2]>.3)v=Math.min(v,(K.shx-.012-Math.abs(x))*.5);{var top=(o.strapX||.085)+(o.strap||.03),t2=sstep(K.nip[1]-.03,K.nip[1]+.09,y),xa=K.shx+.01+(top-K.shx-.01)*t2;v=Math.min(v,xa-ax);}}
  if(s[2]>.3)v=Math.min(v,(((o.tank||o.tube||o.halter)?-.08:(o.sl==null?.4:o.sl))-s[0])*.1);
  if(o.tube)v=Math.min(v,o.tube-y,.35-s[2]*1.6);
  if(o.halter){var ax2=Math.abs(x);v=Math.min(v,.35-s[2]*1.6);if(y>K.nip[1]+.03)v=Math.min(v,z>0?.028-Math.abs(ax2-(.05-(y-K.nip[1])*.25)):-1);}
  return v;};}
function botFn(K,o){return function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;var v=o.top-y;if(s[3]>.5){if(y<K.cr+.06)v=Math.min(v,(o.len-s[1])*.1);}else v=Math.min(v,y-(K.cr-.04));return v;};}
function sockFn(K,o){return function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(s[1]-1.55,o.h-y);};}
function shoeFn(K,o){return function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(s[1]-(o.from||1.93),y<.012?-1:1);};}
function headFn(K,o){return function(x,y,z,s){if(s[4]<.5)return -1;var f=sstep(-.06,.06,z),cut=(K.brow+(o.fr||.035))*f+(o.bk||K.eye[1]+.035)*(1-f);if(o.ear&&Math.abs(x)>.07&&z<.04&&z>-.06)cut=Math.max(cut,K.eye[1]+.045);return y-cut;};}
/* ---------- lofted (loose) pieces in posed space ---------- */
function hull(c,yl,filt){var P=c.m.body.cpu.pos,S=c.m.body.cpu.seg,pts=[];for(var i=0,n=P.length/3;i<n;i++){if(Math.abs(P[i*3+1]-yl)<.014&&S[i*5+2]<.3&&S[i*5+4]<.3&&(!filt||filt(P[i*3],P[i*3+1],P[i*3+2],i)))pts.push(P[i*3],P[i*3+2]);}return pts;}
function loft(c,o){/* o:{top,hem,flare,margin,pleat,slit,side,A} */var A=o.A||72,L=o.L||30,P=[],N=[],I=[],grid=[],prev=null,cx0=0,cz0=0;
 for(var j=0;j<=L;j++){var y=o.top+(o.hem-o.top)*j/L,pts=hull(c,y,o.side?function(x,yy,z,i){return x*o.side>0&&c.m.body.cpu.seg[i*5+3]>.5;}:null),cx=0,cz=0,n=pts.length/2;
  if(n){for(var q=0;q<pts.length;q+=2){cx+=pts[q];cz+=pts[q+1];}cx/=n;cz/=n;if(!o.side)cx=0;cx0=cx;cz0=cz;}else{cx=cx0;cz=cz0;}
  var row=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,sx=Math.sin(th),sz=Math.cos(th),h=0;for(q=0;q<pts.length;q+=2){var d=(pts[q]-cx)*sx+(pts[q+1]-cz)*sz;if(d>h)h=d;}
   if(!n&&prev)h=prev[a];if(prev&&!o.tight)h=Math.max(h,prev[a]*.995);row.push(h);}
  for(var it=0;it<3;it++)row=row.map(function(v,a){return (row[(a+A-1)%A]+v*2+row[(a+1)%A])/4;});
  prev=row;grid.push({y:y,cx:cx,cz:cz,r:row});}
 for(var vs=0;vs<6;vs++){var nr=grid.map(function(g,j){if(j===0||j===L)return g.r;return g.r.map(function(v,a){return (grid[j-1].r[a]+2*v+grid[j+1].r[a])/4;});});grid.forEach(function(g,j){g.r=nr[j];});var ncx=grid.map(function(g,j){return j&&j<L?[(grid[j-1].cx+2*g.cx+grid[j+1].cx)/4,(grid[j-1].cz+2*g.cz+grid[j+1].cz)/4]:[g.cx,g.cz];});grid.forEach(function(g,j){g.cx=ncx[j][0];g.cz=ncx[j][1];});}
 grid.forEach(function(g,j){var t=j/L;for(var a=0;a<=A;a++){var th=a/A*Math.PI*2,r=g.r[a%A]+(o.margin||.012)+(o.flare||0)*Math.pow(t,1.3);if(o.pleat)r+=o.pleat*Math.abs(Math.sin(th*(o.pn||22)))*t;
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

function soles(c,h,m,round){var P=[],N=[],I=[],BP=c.m.body.cpu.pos,S=c.m.body.cpu.seg;[1,-1].forEach(function(sd){var pts=[];for(var i=0,n=BP.length/3;i<n;i++)if(S[i*5+3]>.5&&S[i*5+1]>1.9&&BP[i*3+1]<.05&&BP[i*3]*sd>0)pts.push([BP[i*3],BP[i*3+2]]);
  var cx=0,cz=0;pts.forEach(function(p){cx+=p[0];cz+=p[1];});cx/=pts.length;cz/=pts.length;var A=40,ring=[];for(var a=0;a<A;a++){var th=a/A*Math.PI*2,sx=Math.sin(th),sz=Math.cos(th),hh=0;pts.forEach(function(p){var d=(p[0]-cx)*sx+(p[1]-cz)*sz;if(d>hh)hh=d;});ring.push(hh+m);}
  for(var it=0;it<4;it++)ring=ring.map(function(v,a){return (ring[(a+A-1)%A]+v*2+ring[(a+1)%A])/4;});
  var b=P.length/3;for(var k=0;k<2;k++)for(a=0;a<A;a++){var th3=a/A*Math.PI*2,r=ring[a]-(k&&round?.004:0);P.push(cx+Math.sin(th3)*r,k?.01:-h,cz+Math.cos(th3)*r);N.push(Math.sin(th3),k?.6:-.3,Math.cos(th3));}
  var tc=P.length/3;P.push(cx,.01,cz);N.push(0,1,0);for(a=0;a<A;a++){var a1=(a+1)%A;I.push(b+a,b+a1,b+A+a,b+a1,b+A+a1,b+A+a);I.push(tc,b+A+a,b+A+a1);}});
 return MHV.mk(P,N,I);}
function capBill(c,y,len,curve){var K=c.K,P=[],N=[],I=[],A=24,R=[];for(var a=0;a<=A;a++){var th=-1.05+2.1*a/A,sx=Math.sin(th),sz=Math.cos(th);var p=CORD.radial(c.m.body,0,0,th,y,function(x,yy,z){return yy>1.45;});var r=p?Math.hypot(p[0],p[2]):.09;R.push([sx,sz,r+.022]);}
 for(var k=0;k<2;k++)R.forEach(function(q,a){var t=Math.abs(a/A-.5)*2,L2=len*(1-t*t*.55);var d=[[q[2],y],[q[2]+L2,y-.012-curve*t*0+(-.004)]];for(var e=0;e<2;e++){var rr=d[e][0],yy=d[e][1]+(k?.0045:0)-curve*t*t*(e?1:0);P.push(q[0]*rr,yy,q[1]*rr);N.push(0,k?1:-1,0);}});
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
 jersey:tee('#efe8cf',{neck:'v',vd:.06,dec:{f:[['pr','jerF','',0,.42]],b:[['pr','jerB','',0,.42]]},fy:.18,by:.18}),
 tdragon:tee('#121212',{dec:{f:[['pr','dragon','',0,.24]],b:[['logo','',WH,0,.2]]},fy:.15,by:.1}),
 tgrafite:tee('#121212',{dec:{f:[['sym','',WH,0,.05,.07]],b:[['pr','grafite','',0,.3]]},fy:.06,by:.14}),
 tsuccess:tee('#1c1f3b',{dec:{f:[['pr','success','',0,.22]],b:[['logo','',WH,0,.2]]},fy:.15,by:.1}),
 tbegeest:tee('#cbbfae',{dec:{f:[['pr','circular','',0,.22]],b:[['pr','circular','',0,.24]]},fy:.15,by:.15}),
 hverde:tee('#5b6440',{sl:1.96,off:.014,hood:'#c8c9b0',smooth:8,rib:1,dec:{f:[['logo','','#7c8560',0,.2]]},fy:.1}),
 hbege:tee('#d9c7a7',{sl:1.96,off:.014,hood:'#f2ead8',smooth:8,rib:1,dec:{f:[['logo','','#b9a67f',0,.2]]},fy:.1}),
 hoff:tee('#ece8df',{sl:1.96,off:.014,hood:'#ffffff',smooth:8,rib:1,dec:{f:[['logo','','#c8c3b6',0,.2]]},fy:.1}),
 tbranca:tee(WH,{dec:{f:[['logo','','#111',0,.17]],b:[['logo','','#111',0,.3],['sym','','#111',-.1,.07]]},fy:.1,by:.1}),
 regata:tee(BK,{tank:1,strap:.035,strapX:.085,dec:{f:[['sym','',WH,0,.06]],b:[['logo','',WH,0,.22]]},fy:.12,by:.12}),
 babylook:tee(BK,{sl:.3,off:.004,hemR:.0,dec:{f:[['pr','circF','',0,.08,.05]],b:[['pr','circB','',0,.2]]},fy:.07,by:.12}),
 cropp:tee(BK,{sl:.3,off:.004,crop:1,dec:{f:[['pr','focus','',0,.14]],b:[['pr','semsufoco','',0,.2]]},fy:.07,by:.12}),
 cropdragon:tee('#121212',{sl:.35,off:.004,crop:1,dec:{f:[['pr','dragon','',0,.16]],b:[['logo','',WH,0,.16]]},fy:.12,by:.1}),
 topfaixa:{t:'top',col:WH,tube:0,band:1,off:.003,smooth:3,dec:{f:[['sym','','#111',0,.05]]},fy:0},
 halter:{t:'top',col:BK,halter:1,neck:'v',vd:.12,crop:1,off:.003,smooth:3,dec:{f:[['sym','',WH,0,.04]]},fy:.02},
 canelado:tee('#ece8df',{tank:1,strap:.022,strapX:.08,crop:1,off:.003,pat:2,neck:'scoop',dec:{f:[['logo','','#111',0,.12]]},fy:.02}),
 topsfc:tee(BK,{tank:1,strap:.03,strapX:.07,crop:2,off:.003,neck:'scoop',dec:{f:[['bar','',WH,0,.16,0,.03],['logo','','#111',0,.11]]},fy:-.005}),
 cropjersey:tee('#efe8cf',{neck:'v',vd:.06,crop:1,off:.005,dec:{f:[['pr','jerF','',0,.42]],b:[['pr','jerB','',0,.42]]},fy:.18,by:.18}),
 cropverde:tee('#5b6440',{sl:1.96,off:.012,crop:1,hood:'#c8c9b0',smooth:8,rib:1,dec:{f:[['logo','','#7c8560',0,.16]]},fy:.1}),
 decotev:tee(BK,{tank:1,strap:.03,strapX:.08,crop:1,neck:'v',vd:.13,off:.003,dec:{f:[['sym','',WH,0,.035,.06]]},fy:-.06}),
 tomara:{t:'top',col:BK,tube:1,crop:1,off:.004,smooth:4,dec:{f:[['sym','',WH,0,.035,.07]]},fy:-.02},
 corset:{t:'top',col:'#1b1b1b',tube:1,crop:3,off:.004,smooth:4,pat:7,dec:{f:[['logo','',WH,0,.1]]},fy:-.06},
 /* jackets */
 cortavento:tee(BK,{t:'coat',sl:1.96,off:.022,smooth:10,neck:'high',zip:WH,hemBand:WH,dec:{b:[['logo','',WH,0,.26]]},by:.12}),
 cortaverde:tee('#5b6440',{t:'coat',sl:1.96,off:.022,smooth:10,neck:'high',zip:BK,dec:{b:[['logo','',BK,0,.26]]},by:.12}),
 jeansjk:tee('#4b6a96',{t:'coat',sl:2.0,off:.018,smooth:8,neck:'v',vd:.08,pat:1,btn:1,dec:{b:[['pr','grafite','',0,.3]]},by:.14}),
 puffer:tee('#1b1b1b',{t:'coat',sl:1.96,off:.04,smooth:16,neck:'high',pat:3,zip:'#333',dec:{b:[['pr','circB','',0,.22]]},by:.13}),
 bomber:tee('#cbbfae',{t:'coat',sl:1.96,off:.024,smooth:10,neck:'high',zip:BK,hemBand:BK,dec:{b:[['pr','circular','',0,.22]]},by:.13}),
 /* pants */
 cargo:{t:'bot',col:'#1b1b1b',len:1.97,flare:.03,off:.014,cargo:'#222',dec:{f:[['logo','',WH,0,.07,-.12]]}},
 camo:{t:'bot',col:'#5b5f3c',len:1.97,flare:.035,off:.014,pat:5,cargo:'#5b5f3c'},
 jeans:{t:'bot',col:'#3d5a85',len:1.97,flare:.045,off:.016,pat:1,dec:{f:[['logo','',WH,0,.07,-.12]]}},
 jogger:{t:'bot',col:'#8a8a8a',len:1.95,flare:.02,off:.012,cuff:'#6a6a6a',dec:{f:[['logo','','#151515',0,.07,-.12]]}},
 wide:{t:'bot',col:'#ece8df',len:2.12,flare:.09,off:.012,loft:1},
 legging:{t:'bot',col:BK,len:2.0,off:.002,dec:{f:[['logo','',WH,0,.06,-.12]]}},
 cargobege:{t:'bot',col:'#cdbd9d',len:1.97,flare:.035,off:.014,cargo:'#bba985',dec:{f:[['logo','','#151515',0,.07,-.12]]}},
 sfc:{t:'bot',col:BK,len:.72,flare:.03,off:.014,dec:{f:[['logo','',WH,0,.07,-.12]]}},
 /* skirts */
 saiap:{t:'skirt',col:BK,hemD:.27,flare:.03,dec:{f:[['logo','',WH,0,.07,-.1]]}},
 xadrez:{t:'skirt',col:'#2a2a2a',hemD:.3,flare:.06,pat:4,patC:'#8a1c22',pleat:.008},
 jeansmidi:{t:'skirt',col:'#4b6a96',hemD:.62,flare:.05,pat:1,slit:[0,.5]},
 longa:{t:'skirt',col:BK,hemD:.92,flare:.07,slit:[.5,.62]},
 saiacargo:{t:'skirt',col:'#cdbd9d',hemD:.52,flare:.06,slit:[0,.38]},
 /* shorts */
 shortsfc:{t:'bot',col:BK,len:.38,flare:.03,off:.012,dec:{f:[['sym','',WH,0,.035,-.1]]}},
 shortjeans:{t:'bot',col:'#5b7fb0',len:.22,flare:.02,off:.008,pat:1},
 ciclista:{t:'bot',col:BK,len:.62,off:.002,dec:{f:[['logo','',WH,0,.05,-.12]]}},
 shortmol:{t:'bot',col:'#d9c7a7',len:.35,flare:.03,off:.012},
 berm:{t:'bot',col:'#1d1d1d',len:1.02,flare:.04,off:.016,cargo:'#262626',dec:{f:[['logo','',WH,0,.07,-.12]]}},
 bermbege:{t:'bot',col:'#cdbd9d',len:.98,flare:.035,off:.014},
 jorts:{t:'bot',col:'#3d5a85',len:1.08,flare:.05,off:.016,pat:1},
 /* dresses: top part + lofted skirt */
 vtee:{t:'dress',top:tee(BK,{sl:.45,off:.012,smooth:6}),hemD:.42,flare:.05,col:'#141414',dec:{f:[['pr','circF','',0,.09,.06]],b:[['pr','circB','',0,.26]]},fy:.06,by:.13},
 vgraf:{t:'dress',top:tee('#121212',{sl:.45,off:.012,smooth:6}),hemD:.42,flare:.05,col:'#121212',dec:{f:[['pr','dragon','',0,.24]],b:[['pr','grafite','',0,.3]]},fy:.15,by:.14},
 slip:{t:'dress',top:{t:'top',tank:1,strap:.006,strapX:.08,neck:'scoop',vd:.04,off:.004,smooth:3},hemD:.4,flare:.06,col:'#141414',dec:{f:[['sym','',WH,0,.03,.06]]},fy:-.02},
 longo:{t:'dress',top:{t:'top',tank:1,strap:.006,strapX:.08,neck:'scoop',vd:.04,off:.004,smooth:3},hemD:.95,flare:.12,col:'#141414',dec:{b:[['pr','circB','',0,.2]]},by:.1},
 vjersey:{t:'dress',top:tee('#efe8cf',{neck:'v',vd:.06,off:.01,smooth:6}),hemD:.38,flare:.04,col:'#f5d21f',belt:'#1a8a3a',dec:{f:[['pr','jerF','',0,.42]],b:[['pr','jerB','',0,.42]]},fy:.18,by:.18},
 vbege:{t:'dress',top:tee('#d9c7a7',{sl:1.96,off:.014,smooth:8,hood:'#f2ead8'}),hemD:.38,flare:.04,col:'#d9c7a7',dec:{f:[['logo','','#b9a67f',0,.2]]},fy:.1},
 vdecote:{t:'dress',top:{t:'top',tank:1,strap:.012,strapX:.075,neck:'v',vd:.14,off:.004,smooth:3},hemD:.45,flare:.07,col:'#151515',dec:{f:[['sym','',WH,0,.03,.07]]},fy:-.08},
 /* underwear colour */
 calpreta:{t:'uw',col:'#0b0b0c'},calbranca:{t:'uw',col:'#ececec'},calrosa:{t:'uw',col:'#e94f8b'},
 /* accessories */
 corrente:{t:'chain',col:'#c9ccd3'},choker:{t:'choker',col:'#111'},cinto:{t:'belt',col:'#151515'},
 /* hats */
 swirl:{t:'cap',col:'#141414',pr:'swirl',pw:.06},tsdp:{t:'cap',col:'#141414',pr:'tsdp',pw:.1},tsdg:{t:'cap',col:'#d6cdbb',pr:'tsdg',pw:.1},
 b12:{t:'cap',col:'#141414',pr:'b12',pw:.09},ratos:{t:'cap',col:'#141414',pr:'ratos',pw:.085},gorro:{t:'beanie',col:'#151515'},
 /* glasses */
 gshield:{t:'eyes',kind:'shield',col:'#14141c',fr:'#111'},ground:{t:'eyes',kind:'round',col:'#2a1a0c',fr:'#c9a24a'},grect:{t:'eyes',kind:'rect',col:'#0c0c0c',fr:'#111'},
 gcat:{t:'eyes',kind:'cat',col:'#1a0f0f',fr:'#111'},gneon:{t:'eyes',kind:'shield',col:'#6ac2ff',fr:'#ccc',mir:1},
 /* bags */
 shoulder:{t:'bag',kind:'cross',col:BK},baguete:{t:'bag',kind:'baguette',col:BK},ecobag:{t:'bag',kind:'tote',col:'#ece8df',ink:'#151515'},
 /* socks */
 superstar:{t:'sock',col:WH,h:.3,dec:{f:[['logo','','#111',0,.05]]}},starline:{t:'sock',col:BK,h:.3,band:WH},swirlsock:{t:'sock',col:'#141414',h:.34},
 /* shoes */
 snkw:{t:'shoe',col:WH,sole:'#e6e6e6',lace:'#bbb'},snkb:{t:'shoe',col:BK,sole:WH,high:1},snkg:{t:'shoe',col:'#8b8b8b',sole:'#2a2a2a'},
 snkc:{t:'shoe',col:'#d9c7a7',sole:WH},snkchunky:{t:'shoe',col:'#ece8df',sole:'#cfc8b8',chunky:1},
 slide:{t:'slide',col:BK,sole:BK},havai:{t:'thong',col:WH,sole:WH},sandp:{t:'sandal',col:BK,sole:BK,plat:.045},sandb:{t:'sandal',col:'#cdbd9d',sole:'#8a6a45',plat:.015}
};
/* ---------- build an item into render objects ---------- */
function decalPos(c,spec,o){/* turn relative y (below neck) into rest metres */var K=c.K,d=JSON.parse(JSON.stringify(spec));['f','b','f2'].forEach(function(s){if(!d[s])return;var y0=K.neck-(s==='b'?(o.by||.12):(o.fy==null?.1:o.fy))-.04;if(o.t==='bot'||o.t==='skirt')y0=K.waist-.06;d[s].forEach(function(e){e[3]=y0+e[3];});});return d;}
function build(c,id){if(c.cache[id])return c.cache[id];var o=W[id],K=c.K,b=c.m.body,out=[];if(!o)return [];
 var col=lin(o.col),cl={kind:2,cloth:col,gloss:o.gloss==null?.18:o.gloss,pat:o.pat||0,patC:o.patC?lin(o.patC):null};
 function add(mesh,ex){var r=Object.assign({mesh:mesh},cl,ex||{});out.push(r);return r;}
 function decals(r,spec){if(!spec||!ART)return;var D=decalTex(c,id,decalPos(c,spec,o));if(!D)return;r.tex=D.tex;['f','b','f2'].forEach(function(s){if(D[s])r['d'+s.toUpperCase()]=D[s];});}
 function topMesh(t){var hem=t.crop===1?K.nip[1]-.09:t.crop===2?K.nip[1]-.075:t.crop===3?K.waist-.02:(c.sex==='w'?K.cr+.1:K.cr+.06)+(t.hemR||0);
  if(t.tube){return MHV.garment(b,topFn(K,{neck:'x',hem:hem,tube:K.nip[1]+(t.tube===1?.045:.05)}),{off:t.off,smooth:t.smooth});}
  if(t.band){return MHV.garment(b,function(x,y,z,s){if(s[2]>.35)return -1;return Math.min(K.nip[1]+.04-y,y-(K.nip[1]-.05));},{off:t.off,smooth:t.smooth});}
  return MHV.garment(b,topFn(K,{neck:t.neck,vd:t.vd,hem:hem,sl:t.sl,tank:t.tank,strap:t.strap,strapX:t.strapX,halter:t.halter}),{off:function(x,y,z,s){return t.off*(1+.6*Math.max(0,s[0]-.2)*(t.sl>1?1:0));},smooth:t.smooth});}
 if(o.t==='top'||o.t==='coat'){var r=add(topMesh(o));decals(r,o.dec);if(o.hood)add(hood(c,o.off),{cloth:lin(o.col),pat:0});if(o.zip&&o.t==='coat')add(zipLine(c,o),{cloth:lin(o.zip),gloss:.6});
  if(o.hemBand)add(MHV.garment(b,function(x,y,z,s){if(s[4]>.4||s[2]>.3||s[3]>.5)return -1;var h=c.sex==='w'?K.cr+.1:K.cr+.04;return .016-Math.abs(y-(h+.014));},{off:o.off+.003,smooth:4}),{cloth:lin(o.hemBand)});
  if(o.btn)add(zipLine(c,o),{cloth:lin('#c9a24a'),gloss:.7});}
 else if(o.t==='bot'){var top=K.waist+(o.len<1?-.01:0);if(o.loft){add(MHV.garment(b,botFn(K,{top:top,len:.25}),{off:o.off,smooth:4}));add(loft(c,{top:K.cr+.04,hem:Math.max(.02,K.ank-.07),flare:o.flare,margin:o.off,side:1,tight:1}),{nocull:1});add(loft(c,{top:K.cr+.04,hem:Math.max(.02,K.ank-.07),flare:o.flare,margin:o.off,side:-1,tight:1}),{nocull:1});}
  else{var r2=add(MHV.garment(b,botFn(K,{top:top,len:o.len}),{off:function(x,y,z,s){return o.off+(o.flare||0)*Math.max(0,Math.min(s[1],1.85)-.15)*(s[3]>.5?1:0)*.55;},smooth:o.off>.01?8:3}));decals(r2,o.dec);r2.nocull=1;}
  add(MHV.garment(b,function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;return .018-Math.abs(y-(top-.018));},{off:o.off+.002,smooth:4}),{cloth:col.map(function(v){return v*.8;})});
  if(o.cargo)[1,-1].forEach(function(sd){add(box(c,[[sd*.135,K.knee+.16,.0],[.012,.06,.045]]),{cloth:lin(o.cargo)});});
  if(o.cuff)add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return .05-Math.abs(s[1]-o.len+.04)*1;},{off:o.off+.004,smooth:4}),{cloth:lin(o.cuff),pat:6});}
 else if(o.t==='skirt'){var tp=K.waist-.005;add(MHV.garment(b,function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;return Math.min(tp-y,y-(K.cr+.02));},{off:.006,smooth:4}));var r3=add(loft(c,{top:K.cr+.06,hem:K.cr+.06-o.hemD,flare:o.flare,margin:.01,pleat:o.pleat,slit:o.slit?[o.slit[0],K.cr-o.hemD*(1-o.slit[1])]:null}),{nocull:1});decals(r3,o.dec);
  add(MHV.garment(b,function(x,y,z,s){if(s[2]>.35||s[4]>.3)return -1;return .016-Math.abs(y-(tp-.016));},{off:.009,smooth:4}),{cloth:col.map(function(v){return v*.8;})});}
 else if(o.t==='dress'){var tt=Object.assign({},o.top);var hem2=K.cr+.04;var r4=add(MHV.garment(b,topFn(K,{neck:tt.neck,vd:tt.vd,hem:hem2,sl:tt.sl||.4,tank:tt.tank,strap:tt.strap,strapX:tt.strapX}),{off:tt.off,smooth:tt.smooth}),{cloth:lin(o.col)});decals(r4,o.dec);
  add(loft(c,{top:K.cr+.09,hem:K.cr+.06-o.hemD,flare:o.flare,margin:tt.off+.006}),{nocull:1});if(tt.hood)add(hood(c,tt.off));
  if(o.belt)add(MHV.garment(b,function(x,y,z,s){if(s[2]>.3)return -1;return .02-Math.abs(y-K.waist);},{off:tt.off+.012,smooth:6}),{cloth:lin(o.belt)});}
 else if(o.t==='sock'){var r5=add(MHV.garment(b,sockFn(K,{h:o.h}),{off:.0025,smooth:10}),{pat:6});if(o.band)add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return .012-Math.abs(y-(o.h-.03));},{off:.003,smooth:4}),{cloth:lin(o.band)});}
 else if(o.t==='shoe'){var hh=o.chunky?.05:.028;/* sole slightly wider than the shell */add(shell(c,o.high?.16:.075,o.chunky?.012:.008,.02),{gloss:.3,nocull:1});if(o.high)add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5)return -1;return Math.min(.16-y,y-.06);},{off:.012,smooth:8}),{gloss:.3});add(soles(c,hh,o.chunky?.02:.014,1),{cloth:lin(o.sole),gloss:.25});
  add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||z<.02)return -1;return Math.min(.022-Math.abs(x-(x>0?1:-1)*.098),y-.06,(o.high?.16:.105)-y);},{off:.016,smooth:6}),{cloth:lin(o.lace||'#ddd'),pat:2});}
 else if(o.t==='slide'||o.t==='thong'||o.t==='sandal'){var ph=o.plat||.016;add(soles(c,ph,.008),{cloth:lin(o.sole)});
  if(o.t==='slide')add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||s[1]<2.05)return -1;return Math.min(.035-Math.abs(s[1]-2.35),y-.012);},{off:.006,smooth:10}));
  else if(o.t==='thong')add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||s[1]<2.05)return -1;return Math.min(.007-Math.abs((s[1]-2.15)-Math.abs(Math.abs(x)-.09)*1.5),y-.01);},{off:.004,smooth:4}));
  else add(MHV.garment(b,function(x,y,z,s){if(s[3]<.5||s[1]<1.95)return -1;return Math.max(.008-Math.abs(s[1]-2.0),.008-Math.abs(s[1]-2.4));},{off:.004,smooth:4}));}
 else if(o.t==='cap'){var cap=add(MHV.garment(b,headFn(K,{fr:.016,bk:K.eye[1]-.005}),{off:.028,smooth:14}),{gloss:.12});add(capBill(c,K.brow+.016,.07,.014),{nocull:1});
  if(ART){var D=decalTex(c,id,{f:[['pr',o.pr,'',K.brow+.055,o.pw]]});cap.tex=D.tex;cap.dF=D.f;}}
 else if(o.t==='beanie'){add(MHV.garment(b,headFn(K,{fr:.012,bk:K.eye[1]-.03}),{off:.032,smooth:14}),{pat:6});add(MHV.garment(b,function(x,y,z,s){if(s[4]<.5)return -1;var f=sstep(-.06,.06,z),cut=(K.brow+.012)*f+(K.eye[1]-.03)*(1-f);return Math.min(y-cut,cut+.035-y);},{off:.04,smooth:14}),{pat:2});}
 else if(o.t==='eyes'){var g=glasses(c,o);add(g[0],{cloth:lin(o.col),gloss:1,nocull:1,lens:1});add(g[1],{cloth:lin(o.fr),gloss:.6});}
 else if(o.t==='chain'){var ch=[];for(var a=0;a<=40;a++){var th=a/40*Math.PI*2;ch.push(CORD.radial(b,0,-.005,th,K.neck-.03-.06*Math.max(0,Math.cos(th)),function(x,y){return Math.abs(x)<.12;}));}add(cords(c,[ch],.0028),{gloss:.9});add(box(c,[[0,K.neck-.1,(ch[0]||[0,0,.1])[2]+.006],[.012,.012,.002]]),{gloss:.9});}
 else if(o.t==='choker')add(MHV.garment(b,function(x,y,z,s){return .009-Math.abs(y-(K.neck+.025));},{off:.003,smooth:3}));
 else if(o.t==='belt'){add(MHV.garment(b,function(x,y,z,s){if(s[2]>.3||s[4]>.3)return -1;return .016-Math.abs(y-(K.waist-.03));},{off:.02,smooth:6}),{gloss:.4});var fz=CORD.face(b,0,K.waist-.03,1);add(box(c,[[0,K.waist-.03,(fz?fz[2]:.1)+.022],[.024,.018,.004]]),{cloth:lin('#c9ccd3'),gloss:.9});}
 else if(o.t==='bag'){var BP=c.m.body.cpu.pos,sd=-1,hx=0,hy=0,hz=0,hn=0;for(var i=0;i<BP.length;i+=3){if(BP[i]*sd>.12&&BP[i+1]>K.cr-.05&&BP[i+1]<K.cr+.05){hx=Math.max(hx,Math.abs(BP[i]));}}
  var bx,bs;if(o.kind==='cross'){bx=[sd*(hx+.03),K.cr+.02,.03];bs=[.028,.06,.085];}else if(o.kind==='baguette'){bx=[sd*(hx+.035),K.nip[1]-.07,-.0];bs=[.03,.045,.1];}else{bx=[sd*(hx+.04),K.cr-.02,.0];bs=[.02,.15,.13];}
  add(box(c,[bx,bs]),{gloss:.3});var strap=o.kind==='cross'?[[bx[0],bx[1]+bs[1],bx[2]],CORD.face(b,sd*.06,K.nip[1]+.02,1),CORD.face(b,-sd*.09,K.sh+.02,1),CORD.face(b,-sd*.06,K.nip[1],-1),[bx[0],bx[1]+bs[1],bx[2]-.04]]:[[bx[0],bx[1]+bs[1],bx[2]+bs[2]*.6],[sd*(hx+.0),K.sh+.03,.03],[sd*(hx-.04),K.sh+.04,-.0],[bx[0],bx[1]+bs[1],bx[2]-bs[2]*.6]];
  add(MHV.mk.apply(null,(function(){var P=[],N=[],I=[];tubeFree(smoothPath(strap.filter(Boolean)),.006,P,N,I);return [P,N,I];})()),{cloth:lin(o.kind==='tote'?o.col:'#222'),gloss:.3});}
 c.cache[id]=out;return out;}
function smoothPath(p){var o=[];for(var i=0;i<p.length-1;i++)for(var k=0;k<8;k++){var t=k/8;o.push([p[i][0]+(p[i+1][0]-p[i][0])*t,p[i][1]+(p[i+1][1]-p[i][1])*t,p[i][2]+(p[i+1][2]-p[i][2])*t]);}o.push(p[p.length-1]);for(var it=0;it<6;it++)for(i=1;i<o.length-1;i++)o[i]=[(o[i-1][0]+2*o[i][0]+o[i+1][0])/4,(o[i-1][1]+2*o[i][1]+o[i+1][1])/4,(o[i-1][2]+2*o[i][2]+o[i+1][2])/4];return o;}
function hood(c,off){var K=c.K,pts=[];for(var a=0;a<=30;a++){var th=Math.PI*.42+Math.PI*1.16*a/30;var p=CORD.radial(c.m.body,0,-.01,th,K.neck-.04+.02*Math.abs(Math.cos(th)),function(x){return Math.abs(x)<.14;});if(p)pts.push(p);}
 var P=[],N=[],I=[];CORD.tube(c.m.body,pts,.028,off+.004,P,N,I);return MHV.mk(P,N,I);}
function zipLine(c,o){var K=c.K,b=c.m.body,pts=[];for(var y=K.neck-.01;y>K.cr+.03;y-=.02){var p=CORD.face(b,0,y,1,function(x,yy,z){return true;});if(p)pts.push(p);}var P=[],N=[],I=[];CORD.tube(b,pts,.003,o.off+.002,P,N,I);return MHV.mk(P,N,I);}
/* ---------- scene assembly ---------- */
var HAIRSTY=null;
function scene(sex,st){var c=CH[sex];if(!c||!c.t)return null;var m=c.m,t=c.t,S=[],look=st.look||{},K=c.K;
 var skinT=st.skinT||[1.02,.84,.72];S.push({mesh:m.body,tex:t[0],gloss:.6,tint:skinT});S.push({mesh:m.eyes,tex:t[1],gloss:1});
 var hc=st.hair||[.09,.065,.055],hat=look.hat&&W[look.hat];
 if(!c.hairCut&&sex==='w'){var cut=MHV.sub(m.hair,function(x,y,z){return !(y<1.6&&Math.abs(x)<.05&&z<-.04);});c.hairCut=cut;c.bun=HAIRX.bun([0,1.632,-.088],[.047,.045,.039]);c.bangs=HAIRX.bangs(m.body,1.712,1.636,.062,.012);}
 var ho={mesh:m.hair,tex:t[4],kind:1,gloss:.35,blend:2,tint:hc,gray:1};if(sex==='w'){ho.idx=c.hairCut.idx;ho.n=c.hairCut.n;}
 if(hat){var hk=hat.t;c.hairHat=c.hairHat||{};if(!c.hairHat[hk]){var fr=hk==='cap'?.016:.012,bk=hk==='cap'?K.eye[1]-.005:K.eye[1]-.03,src=m.hair;c.hairHat[hk]=MHV.sub(src,function(x,y,z){if(sex==='w'&&y<1.6&&Math.abs(x)<.05&&z<-.04)return false;var f=sstep(-.06,.06,z);return y<(K.brow+fr)*f+bk*(1-f)+(hk==='beanie'?.012:.0)||(z<-.02&&y<bk+.01);});}var hh2=c.hairHat[hk];ho.idx=hh2.idx;ho.n=hh2.n;}
 S.push(ho);if(sex==='w'){S.push({mesh:c.bun,tex:t[4],kind:1,gray:1,tint:hc,gloss:.35,blend:2});if(!hat)S.push({mesh:c.bangs,tex:t[4],kind:1,gray:1,tint:hc,gloss:.3,blend:2});}
 S.push({mesh:m.brow,tex:t[2],kind:1,blend:1,gloss:0,tint:hc.map(function(v){return Math.min(1,v*2.2);})},{mesh:m.lash,tex:t[3],kind:1,blend:1,gloss:0});
 /* base underwear, always on */
 if(!c.uw){c.uw=sex==='w'?[MHV.garment(m.body,GAR.bikiniTop(c.M)),MHV.garment(m.body,GAR.bikiniBot(c.M))]:[MHV.garment(m.body,GAR.briefs(c.M))];if(sex==='w')c.cords=CORD.bikini(m.body,c.M);}
 var uwc=look.uw&&W[look.uw]?lin(W[look.uw].col):[.045,.045,.05];c.uw.forEach(function(g,i){if(sex==='w'&&i===0&&(look.top||look.dress))return;if(i===(sex==='w'?1:0)&&(look.bot||look.dress)&&!(look.bot&&W[look.bot]&&W[look.bot].t==='skirt'))return;S.push({mesh:g,kind:2,cloth:uwc,gloss:.35,off:.0018});});
 if(c.cords&&!look.top&&!look.dress)S.push({mesh:c.cords,kind:1,tint:uwc.map(function(v){return Math.max(v,.02);}),gloss:.4});
 var sh=look.shoe&&W[look.shoe];S.lift=sh?(sh.t==='shoe'?(sh.chunky?.05:.028):(sh.plat||.016)):0;
 ['sock','shoe','bot','dress','top','acc','coat','bag','hat','eyes'].forEach(function(k){if(look[k])build(c,look[k]).forEach(function(o){S.push(o);});});
 return S;}
return {W:W,load:load,scene:scene,lin:lin,setArt:function(a){ART=a;},base:function(b){BASE=b;},ch:CH,build:build,clear:function(){Object.keys(CH).forEach(function(k){if(CH[k].cache)CH[k].cache={};});}};
})();
