// ---------- atmosphère physique (Rayleigh + Mie), nuages ----------
const RE = 6371e3,
  RA = 6471e3,
  KR = [5.8e-6, 13.5e-6, 33.1e-6],
  KX = [7.6e-6, 17.4e-6, 33.4e-6],
  KM = 6.5e-6,
  G_ = 0.78;
const hitA = (rayon, mu) => {
  const demi = rayon * mu,
    reste = rayon * rayon - RA * RA;
  return -demi + Math.sqrt(Math.max(demi * demi - reste, 0));
};
function atmT(rayon, mu) {
  const trajet = hitA(rayon, mu),
    nbPas = 8,
    ds = trajet / nbPas;
  let optR = 0,
    optM = 0;
  for (let i = 0; i < nbPas; i++) {
    const dist = (i + 0.5) * ds,
      rh = Math.sqrt(rayon * rayon + dist * dist + 2 * rayon * dist * mu) - RE;
    if (rh < -2000) return [1e9, 1e9];
    optR += Math.exp(-rh / 8000) * ds;
    optM += Math.exp(-rh / 1200) * ds;
  }
  return [optR, optM];
}
function atm(dirVue, s) {
  const r0 = RE + 80,
    mu = dirVue[1],
    trajet = hitA(r0, mu),
    nbPas = 14,
    out = [0, 0, 0],
    cosVS = dirVue[0] * s[0] + dirVue[1] * s[1] + dirVue[2] * s[2],
    pR = 0.0597 * (1 + cosVS * cosVS),
    pM =
      (0.1194 * ((1 - G_ * G_) * (1 + cosVS * cosVS))) / ((2 + G_ * G_) * Math.pow(1 + G_ * G_ - 2 * G_ * cosVS, 1.5));
  let oR = 0,
    oM = 0;
  for (let i = 0; i < nbPas; i++) {
    const t0 = trajet * (i / nbPas) ** 2,
      t1 = trajet * ((i + 1) / nbPas) ** 2,
      ds = t1 - t0,
      dist = (t0 + t1) / 2,
      rr = Math.sqrt(r0 * r0 + dist * dist + 2 * r0 * dist * mu),
      alt = rr - RE,
      dR = Math.exp(-alt / 8000) * ds,
      dM = Math.exp(-alt / 1200) * ds;
    oR += dR;
    oM += dM;
    const ms = (r0 * s[1] + dist * cosVS) / rr,
      [dR2, dM2] = atmT(rr, ms);
    for (let k = 0; k < 3; k++) {
      const transm = Math.exp(-(KX[k] * (oR + dR2) + KM * 1.1 * (oM + dM2)));
      out[k] += transm * (KR[k] * dR * pR + KM * dM * pM);
    }
  }
  return out;
}
const SKYF = `
const float RE=6371e3,RA=6471e3,G_=.78;const vec3 KR=vec3(5.8e-6,13.5e-6,33.1e-6),KX=vec3(7.6e-6,17.4e-6,33.4e-6);const float KM=6.5e-6;
float hitA(float r,float mu){float b=r*mu;return -b+sqrt(max(b*b-r*r+RA*RA,0.));}
vec2 aT(float r,float mu){float L=hitA(r,mu),ds=L/8.;vec2 o=vec2(0.);for(int i=0;i<8;i++){float t=(float(i)+.5)*ds,h=sqrt(r*r+t*t+2.*r*t*mu)-RE;if(h<-2000.)return vec2(1e9);o+=exp(-h/vec2(8000.,1200.))*ds;}return o;}
vec3 atm(vec3 d,vec3 s){float r=RE+80.,mu=max(d.y,.004),L=hitA(r,mu),c=dot(d,s),pR=.0597*(1.+c*c),pM=.1194*((1.-G_*G_)*(1.+c*c))/((2.+G_*G_)*pow(1.+G_*G_-2.*G_*c,1.5));vec3 o=vec3(0.);vec2 od=vec2(0.);for(int i=0;i<20;i++){float a0=float(i)/20.,a1=float(i+1)/20.;float t0=L*a0*a0,t1=L*a1*a1,ds=t1-t0,t=(t0+t1)*.5,rr=sqrt(r*r+t*t+2.*r*t*mu),h=rr-RE;vec2 dn=exp(-h/vec2(8000.,1200.))*ds;od+=dn;float ms=(r*s.y+t*c)/rr;vec2 q=aT(rr,ms);vec3 T=exp(-(KX*(od.x+q.x)+KM*1.1*(od.y+q.y)));o+=T*(KR*dn.x*pR+KM*dn.y*pM);}return o;}`;
const CLF =
  NS +
  `
uniform vec3 cl;// couverture, dérive, épaisseur
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.62,1.18,-1.18,1.62)*p+7.3;a*=.5;}return s;}
float cloud(vec2 w){vec2 p=w/1700.+vec2(cl.y,cl.y*.4);float w1=ns(p*.35+3.);float f=fb(p+.55*vec2(ns(p*1.7),ns(p*1.7+19.)))+.16*(w1-.5);return smoothstep(cl.x,cl.x+.24,f);}`;
const SU = {
  sd: unif.sd,
  sI: { value: 1 },
  cl: { value: vec(0.6, 0, 1) },
  cp: { value: new T3.Vector2() },
  tS: { value: null },
  sun: { value: teinte('#fff') },
  night: unif.night,
  amb: { value: teinte('#fff') },
  under: { value: 0 },
};
const atmM = new T3.ShaderMaterial({
  side: T3.BackSide,
  depthTest: false,
  depthWrite: false,
  uniforms: SU,
  vertexShader:
    'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:
    'precision highp float;varying vec3 d;uniform vec3 sd;uniform float sI,night;' +
    SKYF +
    `void main(){vec3 v=normalize(d);vec3 c=atm(v,sd)*sI;{float l=dot(c,vec3(.3,.5,.2));c+=l*vec3(.05,.09,.20)*(1.-night);}c+=night*mix(vec3(.030,.034,.050),vec3(.006,.010,.024),clamp(v.y*2.5,0.,1.));gl_FragColor=vec4(c,1.);}`,
});
// dôme : atmosphère précalculée + nuages éclairés + soleil/lune + étoiles
const domF =
  `precision highp float;varying vec3 d;uniform vec3 sd,sun,amb;uniform vec2 cp;uniform float night,env;uniform samplerCube tS;` +
  CLF +
  `
void main(){vec3 v=normalize(d);vec3 vs=normalize(vec3(v.x,max(v.y,.004),v.z));vec3 c=textureCube(tS,vs).rgb;float s=max(dot(v,sd),0.);
if(env<.5){if(night>.05){vec3 q=v*420.;vec3 i=floor(q);float r=h(i.xy+i.z*37.);float t=length(fract(q)-.5);c+=night*step(.9975,r)*smoothstep(.32,.0,t)*.5*smoothstep(.02,.2,v.y);}}
if(v.y>.012){vec2 w=cp+vec2(v.x,-v.z)/v.y*1500.;float f=smoothstep(.012,.10,v.y),k=cloud(w);if(k>.003){vec2 L=vec2(sd.x,-sd.z)/max(sd.y,.18);float o=cloud(w+L*160.)*.6+cloud(w+L*420.)*.6;float ph=.85+.35*pow(s,3.);float bt=exp(-1.9*o)*(.55+.45*(1.-k));vec3 cc=sun*bt*ph*.36*cl.z+amb*(.62-.22*k);float a=k*f*.96;c=mix(c,cc,a);}
float ci=fb(w/vec2(9000.,2600.)+31.);c=mix(c,sun*.30*(.8+.3*pow(s,3.))+amb*.45,smoothstep(.52,.86,ci)*.45*f);}
gl_FragColor=vec4(c,1.);}`;
const domM = elev =>
  new T3.ShaderMaterial({
    uniforms: { ...SU, env: { value: elev } },
    side: T3.BackSide,
    depthWrite: false,
    depthTest: false,
    vertexShader: atmM.vertexShader,
    fragmentShader: domF,
  });
const sky = new T3.Mesh(new T3.SphereGeometry(9000, 48, 32), domM(0));
sky.renderOrder = -10;
sky.frustumCulled = false;
sc.add(sky);
const cubeRT = taille =>
  new T3.WebGLCubeRenderTarget(taille, {
    type: T3.HalfFloatType,
    generateMipmaps: true,
    minFilter: T3.LinearMipmapLinearFilter,
  });
const rtA = cubeRT(256),
  rtE = cubeRT(256),
  ccA = new T3.CubeCamera(1, 2e4, rtA),
  ccE = new T3.CubeCamera(1, 2e4, rtE),
  sA = new T3.Scene(),
  sE = new T3.Scene();
{
  const geo = new T3.SphereGeometry(9000, 48, 32),
    maille = new T3.Mesh(geo, atmM),
    maille2 = new T3.Mesh(geo, domM(1));
  maille.frustumCulled = maille2.frustumCulled = false;
  sA.add(maille);
  sE.add(maille2);
  const gd = new T3.Mesh(
    new T3.CircleGeometry(8900, 32).rotateX(-Math.PI / 2).translate(0, -90, 0),
    new T3.MeshBasicMaterial({ color: 0x55583f }),
  );
  gd.renderOrder = 5;
  sE.add(gd);
  sE.userData.gd = gd;
}
SU.tS.value = rtA.texture;
unif.tE = { value: rtE.texture };
const pm_ = new T3.PMREMGenerator(rn);
let envRT = null;
function bakeSky() {
  const tonAvant = rn.toneMapping;
  rn.toneMapping = T3.NoToneMapping;
  ccA.update(rn, sA);
  ccE.update(rn, sE);
  const ancien = envRT;
  envRT = pm_.fromScene(sE, 0, 1, 2e4);
  sc.environment = envRT.texture;
  ancien && ancien.dispose();
  rn.toneMapping = tonAvant;
}
