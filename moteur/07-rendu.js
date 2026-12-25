// ---------- post-traitement ----------
const HF = { type: T3.HalfFloatType, minFilter: T3.LinearFilter, magFilter: T3.LinearFilter, depthBuffer: false };
const FS = new T3.Mesh(
  new T3.BufferGeometry().setAttribute('position', new T3.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)),
);
FS.frustumCulled = false;
const fsS = new T3.Scene().add(FS),
  fsC = new T3.Camera();
const pass = (matiere, cible) => {
  FS.material = matiere;
  rn.setRenderTarget(cible);
  rn.render(fsS, fsC);
};
const PM = (uniformes, fragment) =>
  new T3.ShaderMaterial({
    uniforms: uniformes,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: 'varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: 'precision highp float;varying vec2 uv_;' + fragment,
  });
const X_ = {
  tC: { value: null },
  tD: { value: null },
  tAO: { value: null },
  iP: { value: new T3.Matrix4() },
  P: { value: new T3.Matrix4() },
  cw: { value: new T3.Matrix4() },
  px: { value: new T3.Vector2() },
  pa: { value: new T3.Vector2() },
  cam: { value: vec(0, 0, 0) },
  fog: { value: vec(1, 0, 0) },
  tun: { value: 0 },
  aoI: { value: 1 },
  snowG: { value: 0 },
};
const POS = `uniform sampler2D tD;uniform mat4 iP;vec3 vp(vec2 u){float z=texture2D(tD,u).r;vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.);return p.xyz/p.w;}`;
// calculée à définition réduite : son point tombe pile entre deux pixels de la profondeur, et l'arrondi de la puce graphique
// change d'une ligne à l'autre (rayures sur le sol). On se cale donc une fois sur le centre d'un pixel, et tout part de là.
const aoM = PM(
  { ...X_ },
  POS +
    `uniform mat4 P;uniform vec2 px;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec2 cal(vec2 u){return(floor(u/px+.01)+.5)*px;}
void main(){vec2 c=cal(uv_);float z=texture2D(tD,c).r;if(z>=1.){gl_FragColor=vec4(1.);return;}vec3 p=vp(c);float D=-p.z;vec3 a=vp(c+vec2(px.x,0.))-p,a2=p-vp(c-vec2(px.x,0.)),b=vp(c+vec2(0.,px.y))-p,b2=p-vp(c-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(a2.z)?a:a2,abs(b.z)<abs(b2.z)?b:b2));
float R=mix(1.6,14.,smoothstep(30.,700.,D));float r=clamp(R*P[1][1]*.5/D,.004,.12);float t=h(gl_FragCoord.xy)*6.283,o=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,g=t+float(i)*2.39996;vec2 u=cal(c+vec2(cos(g)*px.x/px.y,sin(g))*r*sqrt(f));vec3 v=vp(u)-p;float d=length(v)+1e-4;o+=max(dot(n,v)/d-.12,0.)*smoothstep(R*2.2,R*.3,d);}
gl_FragColor=vec4(clamp(1.-o/12.*2.5,0.,1.));}`,
);
const atM = PM(
  { ...X_, ...SU, env: { value: 0 } },
  POS +
    `uniform sampler2D tC,tAO;uniform mat4 cw;uniform vec2 pa;uniform vec3 cam,fog,sd,sun,amb;uniform float tun,aoI,night;uniform samplerCube tS;` +
    CLF +
    `
void main(){vec3 c=texture2D(tC,uv_).rgb;float z=texture2D(tD,uv_).r;if(z>=1.){gl_FragColor=vec4(c,tun>.5?0.:1.);return;}
vec3 p=vp(uv_),w=mat3(cw)*p;float D=length(w);vec3 v=w/D;
float ao=0.;for(int i=0;i<4;i++)ao+=texture2D(tAO,uv_+(vec2(float(i&1),float(i>>1))*2.-1.)*pa).r;ao*=.25;c*=mix(1.,ao,aoI*(1.-smoothstep(900.,2600.,D)));
if(tun>.5){c=mix(c,vec3(.006,.008,.009),1.-exp(-D*.010));gl_FragColor=vec4(c,0.);return;}
vec2 g=vec2(cam.x+w.x,cam.y-w.z);float al=cam.z+w.y;
if(sd.y>.03){float k=cloud(g+vec2(sd.x,-sd.z)/max(sd.y,.12)*max(1500.-al*0.,0.));c*=mix(vec3(1.),vec3(.42,.46,.54),k*.85*smoothstep(.03,.15,sd.y));}
vec3 fc=textureCube(tS,normalize(vec3(v.x,max(v.y,.0)+.035,v.z))).rgb;float b=1.-exp(-pow(D*fog.x*5.2e-5,1.12));
c*=mix(vec3(1.),vec3(.97,.985,1.),b);c=mix(c,fc,b);
if(fog.y>0.){float H=22.,h0=fog.z,dy=w.y/H,q=exp(-max(cam.z-h0,-30.)/H)*(abs(dy)<.001?1.:(1.-exp(-dy))/dy);float n=.72+.5*ns(g*.0035+cl.y*9.)*1.;float m=1.-exp(-fog.y*q*D*n);float s=pow(max(dot(v,sd),0.),5.);c=mix(c,amb*.85+sun*(.06+.34*s),clamp(m,0.,.97));}
gl_FragColor=vec4(c,0.);}`,
);
const dn1 = PM(
    { t: { value: null }, px: { value: new T3.Vector2() }, th: { value: 0 } },
    `uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);float W=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y));float w=(x==0?2.:1.)*(y==0?2.:1.);vec3 s=min(texture2D(t,uv_+o*px).rgb,vec3(40.));if(th>0.){float l=max(s.r,max(s.g,s.b));s*=max(l-th,0.)/max(l,1e-4);w/=1.+l*.25;}c+=s*w;W+=w;}gl_FragColor=vec4(c/W,1.);}`,
  ),
  up1 = PM(
    { t: { value: null }, px: { value: new T3.Vector2() } },
    `uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){float w=(x==0?2.:1.)*(y==0?2.:1.);c+=texture2D(t,uv_+vec2(float(x),float(y))*px).rgb*w;}gl_FragColor=vec4(c/16.,1.);}`,
  );
up1.blending = T3.AdditiveBlending;
up1.transparent = true;
const fiM = PM(
  {
    ...X_,
    tB: { value: null },
    tR: { value: null },
    tH: { value: null },
    dv: { value: vec(0, 0, 0) },
    pV: { value: new T3.Matrix4() },
    tA_: { value: vec(0, 0, 0) },
    tB_: { value: vec(0, 0, 0) },
    hT: { value: 0 },
    ex: { value: 1 },
    gr: { value: 0 },
    dof: { value: vec(0, 0, 0) },
    bl: { value: 0.06 },
    cine: { value: 0 },
  },
  POS +
    `uniform sampler2D tC,tB,tR,tH;uniform mat4 cw,pV;uniform vec3 dv,tA_,tB_,dof;uniform vec2 px;uniform float ex,gr,hT,bl,cine,tun;float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 RRT(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){c*=ex/.6;const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(O*RRT(I*c),0.,1.);}
void main(){vec2 u=uv_;vec3 p=vp(u);float D=length(p);vec3 w=mat3(cw)*p;float mv=1.;if(hT>.5){vec3 ab=tB_-tA_;float t=clamp(dot(w-tA_,ab)/dot(ab,ab),0.,1.);mv=smoothstep(2.6,4.2,length(w-tA_-ab*t));}
vec4 q=pV*vec4(w+dv,1.);vec2 vel=q.w>.05?(q.xy/q.w*.5+.5-u)*mv:vec2(0.);if(texture2D(tD,u).r>=1.)vel=vec2(0.);float vl=length(vel);vel*=min(1.,.055/max(vl,1e-5));
vec3 c;if(vl>.0012){float j=h(gl_FragCoord.xy)-.5;c=vec3(0.);for(int i=0;i<9;i++)c+=texture2D(tC,u+vel*((float(i)+.5+j)/9.-.5)).rgb;c/=9.;}else c=texture2D(tC,u).rgb;
if(dof.x>0.){float k=clamp(abs(1./D-1./dof.x)*dof.y,0.,1.);if(k>.02){vec3 b=vec3(0.);float W=0.;for(int i=0;i<16;i++){float a=float(i)*2.39996+h(gl_FragCoord.xy)*6.28,r=sqrt((float(i)+.5)/16.)*k*.011;vec3 s=min(texture2D(tC,u+vec2(cos(a)*px.x/px.y,sin(a))*r).rgb,vec3(8.));float g=1.+dot(s,vec3(.5));b+=s*g;W+=g;}c=mix(c,b/W,smoothstep(.02,.2,k));}}
c+=(texture2D(tB,u).rgb)*bl;
vec2 e=u-.5;c*=1.-dot(e,e)*mix(.42,.75,cine);c=aces(c);c=mix(c,c*c*(3.-2.*c),.22);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c,c*vec3(1.03,1.,.96)+vec3(0.,.004,.012)*(1.-l),.6*cine+.3);
c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy+gr*61.)-.5)*mix(.008,.022,cine);gl_FragColor=vec4(c,1.);}`,
);
// coupe du tunnel : par pixel, le sol dans la bande A (axe et demi-largeur) et les bâtiments devant la coupe laissent voir rtO ; il en reste un fantôme et ses arêtes
const ovM = new T3.ShaderMaterial({
  transparent: true,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    tO: { value: null },
    tD: X_.tD,
    iP: X_.iP,
    cw: X_.cw,
    px: X_.px,
    k: { value: 0 },
    ech: { value: 1 }, // vue reculée : la coupe porte plus loin
    A: { value: Array.from({ length: 33 }, () => new T3.Vector4()) },
  },
  vertexShader: 'varying vec2 uv_;void main(){uv_=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:
    'varying vec2 uv_;' +
    POS +
    `uniform sampler2D tO;uniform mat4 cw;uniform vec2 px;uniform float k,ech;uniform vec4 A[33];
void main(){vec4 o=texture2D(tO,uv_);if(o.a<.02)discard;float z=texture2D(tD,uv_).r;if(z>=1.)discard;vec3 v=vp(uv_),p=(cw*vec4(v,0.)).xyz;float d=1e9,g=0.;
for(int i=0;i<32;i++){vec2 a=A[i].xz,b=A[i+1].xz-a;float l=dot(b,b);if(l<1.)continue;float t=clamp(dot(p.xz-a,b)/l,0.,1.),q=length(p.xz-a-b*t)-mix(A[i].w,A[i+1].w,t);if(q<d){d=q;g=mix(A[i].y,A[i+1].y,t);}}
float w=fwidth(d),L=length(v),h=smoothstep(5.,8.,p.y-g),m=max(1.-smoothstep(-.5,.5+w,d),h*(1.-smoothstep(90.,130.,d)));
float e=abs(vp(uv_+vec2(px.x,0.)).z+vp(uv_-vec2(px.x,0.)).z-2.*v.z)+abs(vp(uv_+vec2(0.,px.y)).z+vp(uv_-vec2(0.,px.y)).z-2.*v.z);
float ar=smoothstep(.03,.07,e/L)*h,bd=(1.-smoothstep(w,w*2.2,abs(d)))*(1.-h);vec3 c=mix(o.rgb,vec3(.93,.98,1.),max(ar*.22,bd*.85/(ech*ech)));
gl_FragColor=vec4(c,o.a*k*m*mix(${REG.tunnel.sol.toFixed(2)},${REG.tunnel.batiments.toFixed(2)},h)*(1.-smoothstep(1100.*ech,1500.*ech,L)));}`,
});
let rtO = null,
  rtM = null,
  rtF = null,
  rtAO = null,
  rtR = null,
  bl_ = [],
  qual = { ao: true, ms: 4 };
function mkRT() {
  const s = rn.getDrawingBufferSize(new T3.Vector2()),
    larg = s.x,
    haut = s.y;
  for (const cible of [rtO, rtM, rtF, rtAO, rtR, ...bl_]) cible && cible.dispose();
  const texture = new T3.DepthTexture(larg, haut, T3.UnsignedIntType);
  rtM = new T3.WebGLRenderTarget(larg, haut, {
    type: T3.HalfFloatType,
    samples: qual.ms,
    depthTexture: texture,
    minFilter: T3.LinearFilter,
    magFilter: T3.LinearFilter,
  });
  rtF = new T3.WebGLRenderTarget(larg, haut, HF);
  rtO = new T3.WebGLRenderTarget(larg, haut, { samples: qual.ms });
  const ka = rn.getPixelRatio() > 2 ? 3 : 2; // occlusion : la moitié de la définition, le tiers sur un écran très dense
  rtAO = new T3.WebGLRenderTarget((larg / ka) | 0, (haut / ka) | 0, { ...HF, type: T3.UnsignedByteType });
  rtR = new T3.WebGLRenderTarget(larg >> 2, haut >> 2, HF);
  bl_ = [];
  for (let i = 1; i <= 6; i++) bl_.push(new T3.WebGLRenderTarget(Math.max(larg >> i, 2), Math.max(haut >> i, 2), HF));
  X_.tD.value = texture;
  X_.px.value.set(1 / larg, 1 / haut);
  X_.pa.value.set((0.75 * ka) / larg, (0.75 * ka) / haut);
}
let expo = 1.1;
function present(opts) {
  const commun = X_;
  commun.iP.value.copy(cam.projectionMatrixInverse);
  commun.P.value.copy(cam.projectionMatrix);
  commun.cw.value.copy(cam.matrixWorld);
  commun.cam.value.set(opts.O.x, opts.O.y, opts.O.z);
  SU.cp.value.set(opts.O.x, opts.O.y);
  commun.tun.value = opts.under ? 1 : 0;
  commun.aoI.value = qual.ao ? 0.8 : 0;
  rn.setRenderTarget(rtM);
  rn.clear();
  rn.render(sc, cam);
  const sh = rn.shadowMap.autoUpdate;
  rn.shadowMap.autoUpdate = false;
  commun.tC.value = rtM.texture;
  if (qual.ao) pass(aoM, rtAO);
  commun.tAO.value = rtAO.texture;
  pass(atM, rtF);
  let src = rtF.texture;
  for (let i = 0; i < bl_.length; i++) {
    dn1.uniforms.t.value = src;
    dn1.uniforms.th.value = i ? 0 : 0.95;
    dn1.uniforms.px.value.set(1 / (i ? bl_[i - 1].width : rtF.width), 1 / (i ? bl_[i - 1].height : rtF.height));
    pass(dn1, bl_[i]);
    src = bl_[i].texture;
  }
  const ac = rn.autoClear;
  rn.autoClear = false;
  for (let i = bl_.length - 1; i > 0; i--) {
    up1.uniforms.t.value = bl_[i].texture;
    up1.uniforms.px.value.set(1 / bl_[i].width, 1 / bl_[i].height);
    pass(up1, bl_[i - 1]);
  }
  rn.autoClear = ac;

  const finaux = fiM.uniforms;
  finaux.tC = X_.tC;
  commun.tC.value = rtF.texture;
  finaux.tB.value = bl_[0].texture;
  finaux.tR.value = rtR.texture;
  finaux.dv.value.set(opts.dv[0], opts.dv[2], -opts.dv[1]);
  finaux.pV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  finaux.hT.value = opts.hT ? 1 : 0;
  if (opts.hT) {
    finaux.tA_.value.copy(opts.hT[0]);
    finaux.tB_.value.copy(opts.hT[1]);
  }
  const te = opts.under ? 2.8 : evT;
  expo = opts.snap ? te : mix(expo, te, 0.04);
  finaux.ex.value = expo;
  finaux.gr.value = (finaux.gr.value + 0.618) % 1;
  finaux.cine.value = opts.cine ? 1 : 0;
  finaux.dof.value.set(...(opts.dof || [0, 0, 0]));
  pass(fiM, null);
  if (!opts.cine) {
    const autoAvant = rn.autoClear;
    rn.autoClear = false;
    rn.setRenderTarget(null);
    if (ovS.visible) {
      rn.setClearColor(0, 0);
      rn.setRenderTarget(rtO);
      rn.clear();
      rn.render(ovS, cam);
      rn.setClearColor(0x020303, 1);
      ovM.uniforms.tO.value = rtO.texture;
      pass(ovM, null);
    }
    cam.layers.set(1);
    rn.render(sc, cam);
    cam.layers.set(0);
    if (CAB) CAB.devant();
    rn.autoClear = autoAvant;
  }
  rn.shadowMap.autoUpdate = sh;
}
