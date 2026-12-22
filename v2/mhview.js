/* SUCOF Fashion 3D viewer: tiny WebGL renderer for MakeHuman (CC0) meshes */
var MHV=(function(){
var VS='attribute vec3 aP,aN,aR;attribute vec2 aT;attribute float aK;uniform mat4 uM,uPV;uniform float uOff;uniform vec4 uFl;uniform vec3 uFlH;uniform vec4 uJig,uJigC;varying vec3 vP,vN,vR,vO;varying vec2 vT;varying float vK;void main(){vO=aN;vec3 p=aP+aN*uOff;if(uJig.w>0.){float r=length(vec2(abs(p.x)-uJigC.x,p.y-uJigC.y))/uJigC.w;float jw=(1.-smoothstep(.45,1.,r))*smoothstep(uJigC.z-.15,uJigC.z-.05,p.z);p+=uJig.xyz*jw;}if(uFlH.y>0.&&p.y<uFlH.x){vec2 c=p.x>0.?uFl.xy:uFl.zw;vec2 d=p.xz-c;float l=length(d);float t=clamp((uFlH.x-p.y)/(uFlH.x-uFlH.z),0.,1.);t=t*t*(3.-2.*t);if(l>1e-4)p.xz+=d/l*uFlH.y*t;}vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*aN;vT=aT;vR=aR;vK=aK;gl_Position=uPV*w;}';
var FS=['precision highp float;varying vec3 vP,vN,vR,vO;varying vec2 vT;varying float vK;uniform sampler2D uTex;uniform vec3 uTint,uCam,uCloth;uniform float uKind,uHasTex,uGloss,uGray,uPat;uniform vec3 uPatC;uniform vec4 uDF,uDFP,uDB,uDBP,uDF2,uDF2P,uDS,uDSP;uniform sampler2D uTex2;uniform float uHasDet;uniform vec3 uCloth2;uniform vec2 uClip;',
'float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
'float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}',
'vec3 pat(vec3 c,vec3 r){float k=uPat;vec2 q=vec2(r.x+r.z*.7,r.y);',
' if(k<.5)return c*(.96+.06*nz(q*900.));',
' if(k<1.5){vec2 qj=vec2(atan(r.x,r.z)*.16,r.y);return c*(.86+.12*nz(qj*vec2(260.,30.))+.05*nz(qj*vec2(900.,900.)));}',
' if(k<2.5)return c*(.84+.16*smoothstep(.2,.8,abs(sin(q.x*780.))));',
' if(k<3.5){float b=abs(fract(r.y*13.)-.5)*2.;return c*(.55+.45*smoothstep(0.,.35,b))*(1.+.15*smoothstep(.6,1.,1.-b));}',
' if(k<4.5){q=vec2(atan(r.x,r.z)*.17684,r.y);vec2 g=fract(q*vec2(9.,9.));float a=step(.5,g.x),b=step(.5,g.y);vec3 cc=mix(c,uPatC,.6*a*b+.3*max(a,b)-.3*a*b);return cc*(1.+.25*step(.92,fract(q.x*36.))+.25*step(.92,fract(q.y*36.)));}',
' if(k<5.5){float n=nz(q*22.)+.5*nz(q*55.);return n<.62?c:(n<.9?c*.55:mix(c,vec3(.55,.5,.38),.6));}',
' if(k<6.5)return c*(.72+.28*smoothstep(.1,.9,abs(sin(q.x*520.))));',
' return c*(.75+.25*smoothstep(.0,.6,abs(sin(atan(r.x,r.z)*40.))));}',
'vec4 dec(vec4 R,vec4 P,vec2 p){vec2 u=(p-P.xy)/P.zw+.5;if(R.z<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec4(0.);return texture2D(uTex,R.xy+u*R.zw);}',
'vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}',
'void main(){if(vK<0.||vR.y>uClip.y||vR.y<uClip.x)discard;vec4 t=uHasTex>.5?texture2D(uTex,vT):vec4(1.);',
' if(uKind>1.5){vec3 bc=uCloth;if(uHasDet>.5){float L=dot(texture2D(uTex2,vT).rgb,vec3(.3,.59,.11));float mm=smoothstep(.3,.6,L);bc=mix(uCloth,uCloth2,mm)*mix(.78+.75*L,.82+.2*L,mm);}vec3 cc=pat(bc,vR);float e=smoothstep(0.,.0025,vK);cc*=.8+.2*e;',
'  float fz=normalize(vO).z;vec4 s=vec4(0.);if(fz>.0)s=dec(uDF,uDFP,vR.xy)*smoothstep(.0,.2,fz);else s=dec(uDB,uDBP,vec2(-vR.x,vR.y))*smoothstep(.0,.2,-fz);cc=mix(cc,pow(s.rgb,vec3(2.2)),s.a);',
'  float sx=vR.x<0.?-1.:1.,fx=normalize(vO).x*sx;if(fx>.2){s=dec(uDS,uDSP,vec2(uDSP.x-(vR.z-uDSP.x)*sx,vR.y))*smoothstep(.2,.45,fx);cc=mix(cc,pow(s.rgb,vec3(2.2)),s.a);}',
'  if(fz>.2){s=dec(uDF2,uDF2P,vR.xy)*smoothstep(.2,.45,fz);cc=mix(cc,pow(s.rgb,vec3(2.2)),s.a);}',
'  t=vec4(pow(cc,vec3(1./2.2)),1.);}',
' if(t.a<.04)discard;',
' vec3 a=pow(t.rgb,vec3(2.2))*uTint;if(uGray>.5){float l=dot(pow(t.rgb,vec3(2.2)),vec3(.3,.59,.11));a=vec3(l)*uTint*3.;}',
' vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;vec3 V=normalize(uCam-vP);',
' vec3 L1=normalize(vec3(-.5,.75,.8)),L2=normalize(vec3(.9,.35,-.45)),L3=normalize(vec3(.2,-.6,.7));',
' float d1=dot(n,L1),d2=max(dot(n,L2),0.),d3=max(dot(n,L3),0.);',
' vec3 c;',
' if(uKind<.5){float w=max((d1+.45)/1.45,0.);vec3 sss=vec3(1.,.42,.3);',
'  c=a*(vec3(1.,.95,.9)*(mix(w*w,max(d1,0.),.55)*1.25)+sss*.16*w*(1.-max(d1,0.)));',
' }else c=a*vec3(1.,.96,.92)*max(d1*.85+.15,0.)*1.2;',
' float cl=step(1.5,uKind);c+=a*mix(vec3(.62,.66,.9),vec3(.72,.72,.76),cl)*d2*.55+a*vec3(.5,.4,.4)*d3*.18;',
' c+=a*mix(vec3(.11,.11,.15),vec3(.2,.19,.2),n.y*.5+.5);',
' vec3 H=normalize(L1+V);float fr=pow(1.-max(dot(n,V),0.),5.);',
' float g=uGloss;c+=vec3(1.)*pow(max(dot(n,H),0.),mix(14.,70.,g))*(.035+fr*.5)*g*1.6*step(0.,d1);',
' vec3 H2=normalize(L2+V);c+=mix(vec3(.7,.75,1.),vec3(.6),cl)*pow(max(dot(n,H2),0.),30.)*.12*g;',
' c+=mix(vec3(.55,.55,.75),vec3(.25)*sqrt(a)+.01,cl)*fr*.12;',
' c=pow(aces(c*1.05),vec3(1./2.2));',
' gl_FragColor=vec4(c*t.a,t.a);}'].join('\n');
var gl,pr,L={},cv,meshes={},texs={},base='';
function mat4Persp(f,a,n,fa){var t=1/Math.tan(f/2);return [t/a,0,0,0,0,t,0,0,0,0,(fa+n)/(n-fa),-1,0,0,2*fa*n/(n-fa),0];}
function mul(a,b){var o=new Array(16);for(var i=0;i<4;i++)for(var j=0;j<4;j++){var s=0;for(var k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s;}return o;}
function lookAt(e,c){var z=[e[0]-c[0],e[1]-c[1],e[2]-c[2]],l=Math.hypot.apply(0,z);z=z.map(function(v){return v/l;});var x=[z[2],0,-z[0]];l=Math.hypot.apply(0,x);x=x.map(function(v){return v/l;});var y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];
 return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-(x[0]*e[0]+x[1]*e[1]+x[2]*e[2]),-(y[0]*e[0]+y[1]*e[1]+y[2]*e[2]),-(z[0]*e[0]+z[1]*e[1]+z[2]*e[2]),1];}
function init(c){cv=c;gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)return false;
 gl.getExtension('OES_element_index_uint');
 function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o;}
 pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 ['aP','aN','aT','aR','aK'].forEach(function(n){L[n]=gl.getAttribLocation(pr,n);});
 ['uM','uPV','uOff','uTex','uTint','uCam','uKind','uHasTex','uGloss','uCloth','uGray','uPat','uPatC','uDF','uDFP','uDB','uDBP','uDF2','uDF2P','uDS','uDSP','uTex2','uHasDet','uCloth2','uClip','uFl','uFlH','uJig','uJigC'].forEach(function(n){L[n]=gl.getUniformLocation(pr,n);});
 return true;}
function buf(t,d){var b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW);return b;}
function load(key,url){return fetch(url).then(function(r){return r.arrayBuffer();}).then(function(ab){var n=new DataView(ab).getUint32(0,true);var h=JSON.parse(new TextDecoder().decode(new Uint8Array(ab,4,n)));var o=4+n,m={};
 Object.keys(h).forEach(function(k){var p=h[k];var R=function(e,isI){if(!e)return null;var t=e[2]||(isI?'u32':'f32'),s=e[3]||1,A;if(t==='f32')return new Float32Array(ab.slice(o+e[0],o+e[0]+e[1]*4));if(t==='u32')return new Uint32Array(ab.slice(o+e[0],o+e[0]+e[1]*4));
  A=t==='i16'?new Int16Array(ab.slice(o+e[0],o+e[0]+e[1]*2)):t==='u8'?new Uint8Array(ab.slice(o+e[0],o+e[0]+e[1])):new Uint16Array(ab.slice(o+e[0],o+e[0]+e[1]*2));if(t==='u16i')return Uint32Array.from(A);var F=new Float32Array(A.length);for(var i=0;i<A.length;i++)F[i]=A[i]*s;return F;};
  var cpu={seg:R(p.seg),uv:R(p.uv),nrm:R(p.nrm),pos:R(p.pos),idx:R(p.idx,1),rst:R(p.rst)};if(p.nrm&&p.nrm[2]==='i16'){var Nn=cpu.nrm;for(var q=0;q<Nn.length;q+=3){var l=Math.hypot(Nn[q],Nn[q+1],Nn[q+2])||1;Nn[q]/=l;Nn[q+1]/=l;Nn[q+2]/=l;}}m[k]={cpu:cpu,lm:p.lm,rst:cpu.rst?buf(gl.ARRAY_BUFFER,cpu.rst):null,pos:buf(gl.ARRAY_BUFFER,cpu.pos),nrm:buf(gl.ARRAY_BUFFER,cpu.nrm),uv:buf(gl.ARRAY_BUFFER,cpu.uv),idx:buf(gl.ELEMENT_ARRAY_BUFFER,cpu.idx),n:p.idx[1],tex:p.tex,hide:p.hide};});
 meshes[key]=m;return m;});}
function tex(url){if(texs[url])return Promise.resolve(texs[url]);return new Promise(function(res){var i=new Image();i.crossOrigin='anonymous';i.onload=function(){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);texs[url]=t;res(t);};i.onerror=function(){res(null);};i.src=url;});}
function draw(m,o){var g=null;
 if(m.k){gl.bindBuffer(gl.ARRAY_BUFFER,m.k);gl.enableVertexAttribArray(L.aK);gl.vertexAttribPointer(L.aK,1,gl.FLOAT,false,0,0);}else{gl.disableVertexAttribArray(L.aK);gl.vertexAttrib1f(L.aK,1);}
 if(m.rst){gl.bindBuffer(gl.ARRAY_BUFFER,m.rst);gl.enableVertexAttribArray(L.aR);gl.vertexAttribPointer(L.aR,3,gl.FLOAT,false,0,0);}else{gl.disableVertexAttribArray(L.aR);gl.vertexAttrib3f(L.aR,0,0,0);}
 gl.uniform3fv(L.uCloth,o.cloth||[1,1,1]);gl.uniform1f(L.uGray,o.gray?1:0);gl.uniform1f(L.uPat,o.pat||0);gl.uniform3fv(L.uPatC,o.patC||[0,0,0]);var Z=[0,0,0,0],U=[0,0,1,1];gl.uniform4fv(L.uDF,o.dF?o.dF[0]:Z);gl.uniform4fv(L.uDFP,o.dF?o.dF[1]:U);gl.uniform4fv(L.uDB,o.dB?o.dB[0]:Z);gl.uniform4fv(L.uDBP,o.dB?o.dB[1]:U);gl.uniform4fv(L.uDF2,o.dF2?o.dF2[0]:Z);gl.uniform4fv(L.uDF2P,o.dF2?o.dF2[1]:U);gl.uniform4fv(L.uDS,o.dS?o.dS[0]:Z);gl.uniform4fv(L.uDSP,o.dS?o.dS[1]:U);gl.uniform3fv(L.uCloth2,o.cloth2||o.cloth||[1,1,1]);gl.uniform1f(L.uHasDet,o.det?1:0);gl.uniform2fv(L.uClip,o.clip||[-9,9]);gl.uniform4fv(L.uFl,o.fl||[0,0,0,0]);gl.uniform3fv(L.uFlH,o.flh||[0,0,0]);if(o.det){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,o.det);gl.uniform1i(L.uTex2,1);gl.activeTexture(gl.TEXTURE0);}gl.bindBuffer(gl.ARRAY_BUFFER,m.pos);gl.enableVertexAttribArray(L.aP);gl.vertexAttribPointer(L.aP,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,m.nrm);gl.enableVertexAttribArray(L.aN);gl.vertexAttribPointer(L.aN,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,m.uv);gl.enableVertexAttribArray(L.aT);gl.vertexAttribPointer(L.aT,2,gl.FLOAT,false,0,0);
 gl.uniform1f(L.uOff,o.off||0);gl.uniform3fv(L.uTint,o.tint||[1,1,1]);gl.uniform1f(L.uKind,o.kind||0);gl.uniform1f(L.uGloss,o.gloss==null?.5:o.gloss);
 gl.uniform1f(L.uHasTex,o.tex?1:0);if(o.tex){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,o.tex);gl.uniform1i(L.uTex,0);}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,g?g.idx:(o.idx||m.idx));gl.drawElements(gl.TRIANGLES,g?g.n:(o.n||m.n),gl.UNSIGNED_INT,0);}
/* garment from body: fn(x,y,z,s)>0 inside (rest metres; s=[armT,legT,armW,legW,headW]); opt.off = offset or fn; opt.smooth = iterations */
function garment(m,fn,opt){opt=opt||{};var depth=opt.depth==null?3:opt.depth;var C=m.cpu,R=C.rst,P=C.pos,N=C.nrm,T=C.uv,SG=C.seg,I=C.idx;
 var oP=[],oN=[],oT=[],oR=[],oK=[],oS=[],oI=[],map={},vk={};
 function ev(id){return fn(oR[id*3],oR[id*3+1],oR[id*3+2],oS.slice(id*5,id*5+5));}
 function base(i){if(map[i]!=null)return map[i];var id=oR.length/3,k;for(k=0;k<3;k++){oP.push(P[i*3+k]);oN.push(N[i*3+k]);oR.push(R[i*3+k]);}for(k=0;k<5;k++)oS.push(SG?SG[i*5+k]:0);oT.push(T[i*2],T[i*2+1]);oK.push(ev(id));map[i]=id;return id;}
 function mid(a,b){var key=a<b?a+'_'+b:b+'_'+a;if(vk[key]!=null)return vk[key];var id=oR.length/3,k;for(k=0;k<3;k++){oP.push((oP[a*3+k]+oP[b*3+k])/2);oR.push((oR[a*3+k]+oR[b*3+k])/2);}for(k=0;k<5;k++)oS.push((oS[a*5+k]+oS[b*5+k])/2);
  var nx=oN[a*3]+oN[b*3],ny=oN[a*3+1]+oN[b*3+1],nz=oN[a*3+2]+oN[b*3+2],l=Math.hypot(nx,ny,nz)||1;oN.push(nx/l,ny/l,nz/l);oT.push((oT[a*2]+oT[b*2])/2,(oT[a*2+1]+oT[b*2+1])/2);oK.push(ev(id));vk[key]=id;return id;}
 function tri(a,b,c,d){var ka=oK[a],kb=oK[b],kc=oK[c];if(ka<=0&&kb<=0&&kc<=0){if(d<depth)return;var cx=(oR[a*3]+oR[b*3]+oR[c*3])/3,cy=(oR[a*3+1]+oR[b*3+1]+oR[c*3+1])/3,cz=(oR[a*3+2]+oR[b*3+2]+oR[c*3+2])/3,s=[];for(var k=0;k<5;k++)s.push((oS[a*5+k]+oS[b*5+k]+oS[c*5+k])/3);if(fn(cx,cy,cz,s)<=0)return;}
  if(!(ka>0&&kb>0&&kc>0)&&d>0){var ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);tri(a,ab,ca,d-1);tri(ab,b,bc,d-1);tri(ca,bc,c,d-1);tri(ab,bc,ca,d-1);return;}
  oI.push(a,b,c);}
 for(var i=0;i<I.length;i+=3)tri(base(I[i]),base(I[i+1]),base(I[i+2]),depth);
 /* bordas lisas: cada ponto que ficou do lado de fora do corte vai para cima da linha do corte */
 if(!opt.rough){var acc={};for(var ii=0;ii<oI.length;ii+=3)for(var e=0;e<3;e++){var a0=oI[ii+e];if(oK[a0]>0)continue;for(var f=1;f<3;f++){var b0=oI[ii+(e+f)%3];if(oK[b0]<=0)continue;(acc[a0]=acc[a0]||[]).push([b0,oK[b0]/(oK[b0]-oK[a0])]);}}
  Object.keys(acc).forEach(function(kk){var a=+kk,L=acc[a],m=L.length,np=[0,0,0],nr=[0,0,0],nn=[0,0,0],nt=[0,0],j;L.forEach(function(q){var b=q[0],t=Math.max(0,Math.min(1,q[1]));for(j=0;j<3;j++){np[j]+=oP[b*3+j]+(oP[a*3+j]-oP[b*3+j])*t;nr[j]+=oR[b*3+j]+(oR[a*3+j]-oR[b*3+j])*t;nn[j]+=oN[b*3+j]+(oN[a*3+j]-oN[b*3+j])*t;}for(j=0;j<2;j++)nt[j]+=oT[b*2+j]+(oT[a*2+j]-oT[b*2+j])*t;});
   var ln=Math.hypot(nn[0],nn[1],nn[2])||1;for(j=0;j<3;j++){oP[a*3+j]=np[j]/m;oR[a*3+j]=nr[j]/m;oN[a*3+j]=nn[j]/ln;}for(j=0;j<2;j++)oT[a*2+j]=nt[j]/m;oK[a]=0;});}
 /* bake offset */var n=oR.length/3,off=opt.off||0,Pin=oP.slice();for(i=0;i<n;i++){var o=typeof off==='function'?off(oR[i*3],oR[i*3+1],oR[i*3+2],oS.slice(i*5,i*5+5)):off;for(var k=0;k<3;k++)oP[i*3+k]+=oN[i*3+k]*o;if(opt.push)oP[i*3+2]+=opt.push(oR[i*3],oR[i*3+1],oR[i*3+2],oS.slice(i*5,i*5+5),oN[i*3],oN[i*3+1],oN[i*3+2]);}
 /* smoothing: hides toes/bumps under fabric, never sinks below the skin offset */
 if(opt.smooth){/* weld uv-seam duplicates so smoothing never opens cracks */var wk={},can=new Int32Array(n);for(i=0;i<n;i++){var key=Math.round(oR[i*3]*2e4)+'_'+Math.round(oR[i*3+1]*2e4)+'_'+Math.round(oR[i*3+2]*2e4);if(wk[key]==null)wk[key]=i;can[i]=wk[key];}
  var nb=[],ec={};for(i=0;i<n;i++)nb.push([]);for(i=0;i<oI.length;i+=3){var A=can[oI[i]],B=can[oI[i+1]],Cc=can[oI[i+2]];nb[A].push(B,Cc);nb[B].push(A,Cc);nb[Cc].push(A,B);[[A,B],[B,Cc],[Cc,A]].forEach(function(e){var kk=e[0]<e[1]?e[0]+'_'+e[1]:e[1]+'_'+e[0];ec[kk]=(ec[kk]||0)+1;});}
  var bnd=new Uint8Array(n);Object.keys(ec).forEach(function(kk){if(ec[kk]===1){var p=kk.split('_');bnd[+p[0]]=1;bnd[+p[1]]=1;}});
  var P0=oP.slice();for(var it=0;it<opt.smooth;it++){var nP=oP.slice();for(i=0;i<n;i++){if(can[i]!==i||bnd[i])continue;var L=nb[i];if(!L.length)continue;var s=[0,0,0];for(var q=0;q<L.length;q++)for(k=0;k<3;k++)s[k]+=oP[L[q]*3+k];for(k=0;k<3;k++)nP[i*3+k]=oP[i*3+k]*.5+s[k]/L.length*.5;
    var dd=(nP[i*3]-P0[i*3])*oN[i*3]+(nP[i*3+1]-P0[i*3+1])*oN[i*3+1]+(nP[i*3+2]-P0[i*3+2])*oN[i*3+2];if(dd<0)for(k=0;k<3;k++)nP[i*3+k]-=oN[i*3+k]*dd;}for(i=0;i<n;i++)if(can[i]!==i)for(k=0;k<3;k++)nP[i*3+k]=nP[can[i]*3+k];oP=nP;}}
/* shade by the fabric's own surface: recompute normals (welded, so seams stay soft) */
if(opt.smooth||opt.push){var wk2={},cn=new Int32Array(n);for(i=0;i<n;i++){var kq=Math.round(oR[i*3]*2e4)+'_'+Math.round(oR[i*3+1]*2e4)+'_'+Math.round(oR[i*3+2]*2e4);if(wk2[kq]==null)wk2[kq]=i;cn[i]=wk2[kq];}
 var an=new Float32Array(n*3);for(i=0;i<oI.length;i+=3){var a=oI[i]*3,b=oI[i+1]*3,c=oI[i+2]*3,e1x=oP[b]-oP[a],e1y=oP[b+1]-oP[a+1],e1z=oP[b+2]-oP[a+2],e2x=oP[c]-oP[a],e2y=oP[c+1]-oP[a+1],e2z=oP[c+2]-oP[a+2],nx=e1y*e2z-e1z*e2y,ny=e1z*e2x-e1x*e2z,nz=e1x*e2y-e1y*e2x;
  var on=oN[a]*nx+oN[a+1]*ny+oN[a+2]*nz;if(on<0){nx=-nx;ny=-ny;nz=-nz;}[oI[i],oI[i+1],oI[i+2]].forEach(function(v){var t=cn[v]*3;an[t]+=nx;an[t+1]+=ny;an[t+2]+=nz;});}
 for(i=0;i<n;i++){var t=cn[i]*3,l=Math.hypot(an[t],an[t+1],an[t+2]);if(l>1e-12){oN[i*3]=an[t]/l;oN[i*3+1]=an[t+1]/l;oN[i*3+2]=an[t+2]/l;}}}
/* costura: pontos que estão no mesmo lugar do corpo ficam juntos, sem rachadura */
{var gw={},gk=new Array(n);for(i=0;i<n;i++){var kw=Math.round(oR[i*3]*1500)+'_'+Math.round(oR[i*3+1]*1500)+'_'+Math.round(oR[i*3+2]*1500);(gw[kw]=gw[kw]||[]).push(i);}
 Object.keys(gw).forEach(function(kw){var L=gw[kw];if(L.length<2)return;var s=[0,0,0],t=[0,0,0];L.forEach(function(v){for(var k=0;k<3;k++){s[k]+=oP[v*3+k];t[k]+=oN[v*3+k];}});var tl=Math.hypot(t[0],t[1],t[2])||1;L.forEach(function(v){for(var k=0;k<3;k++){oP[v*3+k]=s[k]/L.length;oN[v*3+k]=t[k]/tl;}});});}
if(opt&&opt.post)opt.post(oP,oN,oI);return {pos:buf(gl.ARRAY_BUFFER,new Float32Array(oP)),nrm:buf(gl.ARRAY_BUFFER,new Float32Array(oN)),uv:buf(gl.ARRAY_BUFFER,new Float32Array(oT)),rst:buf(gl.ARRAY_BUFFER,(function(){/* decals ride on the fabric: follow the smoothed surface, flattened onto the projection plane */var D=new Float32Array(oR);for(var q=0;q<n;q++){D[q*3]+=oP[q*3]-Pin[q*3];D[q*3+1]+=oP[q*3+1]-Pin[q*3+1];}return D;})()),k:buf(gl.ARRAY_BUFFER,new Float32Array(oK)),idx:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(oI)),n:oI.length,cpu:{pos:new Float32Array(oP),nrm:new Float32Array(oN),rst:new Float32Array(oR),idx:new Uint32Array(oI),k:new Float32Array(oK)}};}
/* scene: list of {mesh, tex, tint, kind, gloss, blend} */
function render(list,ang,cam){var W=cv.clientWidth*Math.min(2,window.devicePixelRatio||1)|0,H=cv.clientHeight*Math.min(2,window.devicePixelRatio||1)|0;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
 gl.viewport(0,0,W,H);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(pr);
 cam=cam||{y:.92,d:4.2,ty:.9,fov:.5};
 /* the figure turns; camera and lights stay, so it is always lit from the front */
 var ca=Math.cos(ang),sa=Math.sin(ang);
 /* soft bust sway: a damped spring driven by how fast the figure turns */
 if(cam.jig){var now=performance.now(),J=render._j;if(!J||now-J.t>300)J=render._j={a:ang,t:now,w:0,s:0,v:0};var dt=Math.min(.05,Math.max(.004,(now-J.t)/1000)),om=(ang-J.a)/dt,w0=J.w;J.w+=(om-J.w)*.5;var acc=(J.w-w0)/dt;J.a=ang;J.t=now;J.v+=(-170*J.s-7*J.v-.07*acc)*dt;J.s+=J.v*dt;if(J.s>.022){J.s=.022;J.v=0;}if(J.s<-.022){J.s=-.022;J.v=0;}gl.uniform4fv(L.uJig,[J.s,-.35*Math.abs(J.s),0,1]);gl.uniform4fv(L.uJigC,cam.jig);}else gl.uniform4fv(L.uJig,[0,0,0,0]);
 gl.uniformMatrix4fv(L.uM,false,[ca,0,-sa,0,0,1,0,0,sa,0,ca,0,0,0,0,1]);
 var e=[0,cam.y,cam.d],PV=mul(mat4Persp(cam.fov,W/H,.1,20),lookAt(e,[0,cam.ty,0]));gl.uniformMatrix4fv(L.uPV,false,PV);gl.uniform3fv(L.uCam,e);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.CULL_FACE);
 list.forEach(function(o){if(!o.blend){if(o.nocull)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);draw(o.mesh,o);}});
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);
 list.forEach(function(o){if(o.blend){gl.depthMask(o.blend===2);draw(o.mesh,o);}});
 gl.depthMask(true);}
function mk(P,N,I,U,Rr){var u=U?new Float32Array(U):new Float32Array(P.length/3*2);return {rst:buf(gl.ARRAY_BUFFER,new Float32Array(Rr||P)),pos:buf(gl.ARRAY_BUFFER,new Float32Array(P)),nrm:buf(gl.ARRAY_BUFFER,new Float32Array(N)),uv:buf(gl.ARRAY_BUFFER,u),idx:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I)),n:I.length,cpu:{pos:P,idx:I}};}
function sub(m,keep){var P=m.cpu.pos,I=m.cpu.idx,o=[];for(var i=0;i<I.length;i+=3){var a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if(keep((P[a]+P[b]+P[c])/3,(P[a+1]+P[b+1]+P[c+1])/3,(P[a+2]+P[b+2]+P[c+2])/3))o.push(I[i],I[i+1],I[i+2]);}return {idx:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(o)),n:o.length};}
function hideIdx(m,ranges){var I=m.cpu.idx,h=new Uint8Array(I.length/3);ranges.forEach(function(R){R.forEach(function(g){for(var t=g[0];t<=g[1];t++)h[t]=1;});});var o=[];for(var t=0;t<h.length;t++)if(!h[t])o.push(I[t*3],I[t*3+1],I[t*3+2]);return {idx:buf(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(o)),n:o.length};}
function tex2(cnv){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cnv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
return {buf:function(d){return buf(gl.ARRAY_BUFFER,new Float32Array(d));},hideIdx:hideIdx,tex2:tex2,sub:sub,mk:mk,init:init,load:load,tex:tex,render:render,meshes:meshes,garment:garment};
})();
