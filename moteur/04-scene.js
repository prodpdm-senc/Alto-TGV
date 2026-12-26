// ---------- scène ----------
const cv = $('gl'),
  rn = (() => {
    try {
      return new T3.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
    } catch (err) {
      panne(trad`Ce navigateur ne peut pas afficher la 3D. Essayez-en un autre, ou activez WebGL.`);
      throw err;
    }
  })();
// l'appareil a repris la mémoire graphique (fréquent sur iPhone après une longue pause)
cv.addEventListener('webglcontextlost', evt => {
  evt.preventDefault();
  panne(trad`L’affichage 3D s’est interrompu.`);
});
rn.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
rn.toneMapping = T3.NoToneMapping;
rn.debug.checkShaderErrors = !!window.__noloop; // la vérification bloque l'image à chaque nouveau matériau : réservée aux tests
const sc = new T3.Scene(),
  cam = new T3.PerspectiveCamera(60, 1, 0.5, 15000);
const sun = new T3.DirectionalLight(0xffffff, 2),
  amb = new T3.HemisphereLight(0xffffff, 0x666655, 1);
sc.add(sun, sun.target, amb);
let shOn = true;
rn.shadowMap.enabled = true;
rn.shadowMap.type = T3.PCFSoftShadowMap;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.near = 50;
sun.shadow.camera.far = 1800;
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.35;
const vec = (x, y, z) => new T3.Vector3(x, y, z),
  teinte = hexa => new T3.Color(hexa);
const lt = new T3.DataTexture(land.d, land.W, land.H, T3.RedFormat, T3.UnsignedByteType);
lt.minFilter = lt.magFilter = T3.NearestFilter;
lt.unpackAlignment = 1;
lt.needsUpdate = true;
const TX = (taille, format) => {
  const texture = new T3.DataTexture(
    new Uint8Array(taille * taille * 4).fill(90),
    taille,
    taille,
    T3.RGBAFormat,
    T3.UnsignedByteType,
  );
  texture.wrapS = texture.wrapT = T3.RepeatWrapping;
  texture.magFilter = T3.LinearFilter;
  texture.minFilter = T3.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
};
const unif = {
  tC: { value: TX(2048) },
  tM: { value: TX(1024) },
  sd: { value: vec(0, 1, 0) },
  sc: { value: teinte('#fff') },
  ac: { value: teinte('#888') },
  win: { value: 0 },
  tV: { value: null }, // sol du centre-ville (pk/vs.jpg)
  vil: { value: 0 },
  lo: { value: new T3.Vector2(trace.x0, trace.y0) },
  sky: { value: teinte('#aac') },
  night: { value: 0 },
};
const NS = `float h(vec2 p){p=mod(p,1021.);p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
// terrain ; avec { tH, tK } : photo aérienne et cultures du tronçon (ride/champs.py)
const mkTerr = ch => {
  const mt = new T3.MeshLambertMaterial({ color: 0xffffff, side: T3.DoubleSide });
  if (ch) mt.defines = { CHAMP: 1 };
  mt.onBeforeCompile = rep => {
    Object.assign(rep.uniforms, unif, ch);
    rep.vertexShader = rep.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nattribute vec2 wp;attribute float near;varying vec2 vw;varying float vnr;varying vec3 vwp;\n#ifdef CHAMP\nattribute vec3 uh;varying vec3 vh;\n#endif\n',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvw=wp;vnr=near;vwp=(modelMatrix*vec4(position,1.)).xyz;\n#ifdef CHAMP\nvh=uh;\n#endif\n',
      );
    rep.fragmentShader =
      'precision highp float;\n' +
      rep.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform sampler2D tC,tM,tV;uniform float vil;uniform samplerCube tE;uniform vec3 sd,sc,ac,sky;uniform vec2 lo;uniform float win;varying vec2 vw;varying float vnr;varying vec3 vwp;float gW;\n#ifdef CHAMP\nuniform sampler2D tH,tK;varying vec3 vh;\n#endif\n' +
            NS,
        )
        .replace(
          '#include <map_fragment>',
          `
vec2 w=vw;float D=length(vwp),d1=smoothstep(700.,40.,D),d2=smoothstep(140.,8.,D);vec2 jt=(vec2(ns(w*.16),ns(w*.16+41.))-.5)*9.+(vec2(ns(w*.7),ns(w*.7+13.))-.5)*4.;
vec2 uv=(w+jt*smoothstep(3000.,300.,D)-lo)/20480.;vec3 k=pow(texture2D(tC,uv).rgb,vec3(1.43));float cx=0.,ru=0.;
#ifdef CHAMP
cx=smoothstep(.0,.09,min(vh.x,1.-vh.x));k=mix(k,pow(texture2D(tH,vh.xy).rgb,vec3(1.43)),cx);
#endif
if(vil>.5){vec2 q=(w-vec2(79300.,-1700.))/2600.;vec2 b=smoothstep(vec2(0.),vec2(.06),q)*(1.-smoothstep(vec2(.94),vec2(1.),q));float f=b.x*b.y;if(f>0.){vec3 v=texture2D(tV,q).rgb;ru=f*smoothstep(-.008,.008,v.b-v.r);k=mix(k,pow(v,vec3(1.43)),f);cx=max(cx,f);}}
vec4 mk=texture2D(tM,uv);float lum=dot(k,vec3(.3,.6,.1));k=max(mix(vec3(lum),k*vec3(.93,1.,1.04),mix(.72,1.05,mk.g))-.006,0.)*.52;
float wa=smoothstep(.45,.6,mk.r),fo=mk.g,bu=mk.b;gW=wa;float a=ns(w*.05),b=ns(w*.9),c=ns(w*4.3);
float open_=(1.-fo)*(1.-bu)*(1.-wa);k*=1.+d1*((b-.5)*.34+(a-.5)*.16)*(1.-.6*cx)+d2*(c-.5)*.5;
k=mix(k,k*vec3(.80,.86,.74),open_*d2*smoothstep(.55,.8,ns(w*2.1+7.)));k=mix(k,k*(.55+.5*b),fo*d1*.6);
if(win>.5){vec3 sn=vec3(.74,.79,.86)*(.94+.1*a+.05*b*d1);vec3 fl=mix(sn,vec3(.20,.21,.2)+k*.4,.62);k=mix(sn,fl,fo);k=mix(k,mix(vec3(lum*.8+.12),sn,.5),bu*.8);k=mix(k,vec3(.60,.67,.74),wa);k=mix(k,vec3(.17,.175,.185)+.10*b,ru*.8);}
float eg=smoothstep(.25,.75,vnr+(b-.5)*.5)*(1.-wa);if(eg>0.)k=mix(k,win>.5?vec3(.7,.75,.82):mix(vec3(.16,.17,.075),vec3(.24,.21,.15),b)*(.8+.5*c*d2+.2*a),.85*eg);

#ifdef CHAMP
if(abs(vh.z)<398.){vec4 cu=texture2D(tK,vec2(vh.z/800.+.5,vh.y));float ty=floor(cu.r*255.+.5);if(ty>.5&&win<.5){float an=cu.g*255./180.*3.14159265,p=dot(w,vec2(-sin(an),cos(an)))/(ty<2.5?.76:ty<3.5?6.:.38),fw=length(vec2(dFdx(p),dFdy(p)))*1.3;float ra=smoothstep(17.,25.,abs(vh.z))*(1.-smoothstep(.12,.42,fw))*(1.-smoothstep(.1,.4,eg));float r=.5+.5*cos(p*6.2831853);
k*=1.+ra*(ty>2.5&&ty<3.5?.08:.34)*(r-.5);if(ty<2.5||ty>3.5)k=mix(k,k*vec3(1.45,1.30,.98)+.012,ra*r*smoothstep(.42,.62,c*.6+b*.4)*.6);}}
#endif
diffuseColor.rgb=k;`,
        )
        .replace(
          '#include <opaque_fragment>',
          `if(gW>.5&&win<.5){vec3 vd=normalize(vwp);float dd=length(vwp);vec2 q1=vw*.22,q2=vw*.85,q3=vw*.045;float at_=1./(1.+dd*.0016);vec3 nn=normalize(vec3((ns(q1)-.5)*.10+(ns(q2)-.5)*.08*at_+(ns(q3)-.5)*.05,1.,(ns(q1+9.)-.5)*.10+(ns(q2+5.)-.5)*.08*at_+(ns(q3+4.)-.5)*.05));vec3 rr=reflect(vd,nn);rr.y=abs(rr.y)+.01;float fr=.03+.97*pow(1.-max(dot(-vd,nn),0.),5.);vec3 deep=mix(vec3(.010,.024,.026),vec3(.020,.036,.034),ns(vw*.004))*(sc*max(sd.y,0.)*1.6+ac*2.);outgoingLight=mix(deep,textureCube(tE,rr).rgb,clamp(fr,0.,.92))+sc*pow(max(dot(rr,sd),0.),420.)*9.;}
#include <opaque_fragment>`,
        );
  };
  return mt;
};
const terrM = mkTerr();
{
  const lambert = T3.ShaderLib.lambert,
    basique = T3.ShaderLib.basic;
  for (const shader of [lambert, basique, T3.ShaderLib.phong])
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <fog_fragment>', '')
      .replace('#include <tonemapping_fragment>', '#include <fog_fragment>\n#include <tonemapping_fragment>');
}
// tuiles satellite : fenêtre torique 4x4 (10 m/pixel)
const TL = new Set(trace.tl.map(tuileXY => tuileXY.join())),
  slot = new Array(16).fill(''),
  pend = new Set();
const BL = new Map(),
  blob_ = url => {
    let promesse = BL.get(url);
    if (!promesse) {
      promesse = charge(url).then(rep => rep.blob());
      promesse.catch(() => BL.delete(url));
    }
    BL.delete(url);
    BL.set(url, promesse); // la plus récente à la fin
    if (BL.size > 48) {
      const [vieille, image] = BL.entries().next().value;
      BL.delete(vieille);
      image.then(im => im.close && im.close()).catch(() => 0); // image décodée (cabine) : mémoire rendue tout de suite
    }
    return promesse;
  };
const echecs = new Map();
async function tile(cle, tx, ty, i) {
  pend.add(cle);
  try {
    const saison = season === 0 ? 'ete' : 'aut',
      [photo, masque] = await Promise.all(
        [`pk/${saison}${tx}_${ty}.jpg`, `pk/m${tx}_${ty}.webp`].map(async url =>
          createImageBitmap(await blob_(url), {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        ),
      );
    if (want.has(cle)) {
      for (const [im, dst, z] of [
        [photo, unif.tC.value, 512],
        [masque, unif.tM.value, 256],
      ]) {
        const texture = new T3.Texture(im);
        texture.flipY = false;
        rn.copyTextureToTexture(new T3.Vector2((tx & 3) * z, (ty & 3) * z), texture, dst);
        texture.dispose();
        im.close && im.close();
      }
      slot[i] = cle;
    }
    echecs.delete(cle);
  } catch (err) {
    // réseau absent ou fichier manquant : on le note, et on espace les nouvelles demandes (4 s, 8 s… 64 s au plus)
    const rates = (echecs.get(cle)?.n || 0) + 1;
    if (rates === 1) console.warn('tuile satellite ' + cle + ' : ' + err.message);
    echecs.set(cle, { n: rates, t: performance.now() + 2000 * 2 ** Math.min(rates, 5) });
  }
  pend.delete(cle);
}
let want = new Set();
function tiles(s) {
  const pt = at(clamp(s + 2600, 0, longLigne - 1)),
    tx0 = Math.round((pt.x - trace.x0) / 5120 - 2),
    ty0 = Math.round((pt.y - trace.y0) / 5120 - 2),
    jobs = [];
  want = new Set();
  for (let di = 0; di < 4; di++)
    for (let dj = 0; dj < 4; dj++) {
      const tx = tx0 + di,
        ty = ty0 + dj,
        cle = (season === 0 ? 'e' : 'a') + tx + ',' + ty;
      if (!TL.has(tx + ',' + ty)) continue;
      want.add(cle);
      const i = (tx & 3) * 4 + (ty & 3);
      if (slot[i] !== cle && !pend.has(cle) && !(echecs.get(cle)?.t > performance.now()))
        jobs.push(tile(cle, tx, ty, i));
    }
  return Promise.all(jobs);
}
// données par tronçon
const BD = new Map(),
  CD = new Map();
function lz(cache, cle, demande) {
  let val = cache.get(cle);
  if (val === undefined) {
    val = demande()
      .then(donnees => {
        cache.set(cle, donnees);
        return donnees;
      })
      .catch(() => {
        cache.set(cle, null);
        return null;
      });
    cache.set(cle, val);
  }
  return val;
}
const needB = ci => lz(BD, (ci / 10) | 0, async () => (await charge(`pk/b${(ci / 10) | 0}.json`)).json()),
  needC = zone => lz(CD, zone, async () => pixels(await (await charge(`pk/c${zone}.webp`)).blob(), 1));
// sol agricole : une photo par tronçon de 500 m, cultures par 20 km
const HD = new Map(),
  KD = new Map(),
  hk = ci => (season === 0 ? 'e' : 'a') + ci,
  needH = ci =>
    ci < LGN.champs[0] || ci >= LGN.champs[1]
      ? null
      : lz(HD, hk(ci), async () => {
          const brute = await (await charge(`pk/h${hk(ci)}.jpg`)).blob();
          if (brute.close) return brute; // déjà décodée (planches de la cabine)
          return createImageBitmap(brute, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
        }),
  needK = ci =>
    ci < LGN.champs[0] || ci >= LGN.champs[1]
      ? null
      : lz(KD, (ci / 40) | 0, async () => pixels(await (await charge(`pk/k${(ci / 40) | 0}.webp`)).blob(), 3));
// culture en (s, décalage) : [type, sens des rangs en degrés, numéro du champ] ; 1 maïs, 2 soya, 3 foin, 4 céréale, 5 légumes et petits fruits
const cult = (s, dec) => {
  const ci = (s / CL) | 0,
    cultures = KD.get((ci / 40) | 0),
    i = ((dec + 400) / 4) | 0;
  if (!cultures || !cultures.d || dec < -400 || i > 199) return [0, 0, 0];
  const idx = (((s - ((ci / 40) | 0) * 20000) / 4) | 0) * 200 + i;
  return [cultures.d[idx * 3], cultures.d[idx * 3 + 1], cultures.d[idx * 3 + 2]];
};
// centre-ville de Montréal : bâtiments à étages décalés tirés du LiDAR (ride/ville.py), pour les tronçons 0 à 9
let VD = null,
  solP = null,
  solV = 0; // 0 : pas demandé, 1 : en cours, 2 : prêt
const VDm = new Map(),
  needV = ci => (LGN.ville && ci < 10 ? lz(VDm, 0, async () => (VD = await (await charge('pk/v.json')).json())) : null),
  // sol urbain : chargé près de Montréal, libéré après le km 9
  solVille = s => {
    if (!LGN.ville) return;
    if (s < 7000 && !solV) {
      solV = 1;
      solP = charge('pk/vs.jpg')
        .then(rep => rep.blob())
        .then(bitmap =>
          createImageBitmap(bitmap, {
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }),
        )
        .then(i => {
          const texture = new T3.Texture(i);
          texture.flipY = false;
          texture.anisotropy = 8;
          texture.needsUpdate = true;
          unif.tV.value = texture;
          unif.vil.value = 1;
          solV = 2;
        })
        .catch(() => (solV = 3));
    } else if (s > 9000 && solV === 2) {
      const texture = unif.tV.value;
      unif.vil.value = 0;
      unif.tV.value = null;
      texture.dispose();
      texture.image.close();
      solV = 0;
    }
  },
  dansV = (x, y) => VD && x > VD.b[0] && y > VD.b[1] && x < VD.b[2] && y < VD.b[3];
const cq = ci => {
  const qDeb = ((ci * CL) / 8) | 0,
    qFin = Math.min((((ci + 1) * CL) / 8) | 0, Math.floor(((nbPts - 1) * 25) / 8) - 1);
  return [(qDeb / 2500) | 0, (qFin / 2500) | 0];
};
function ready(ci) {
  if (ci < 10) solVille(ci * CL);
  const attentes = [
    needB(ci),
    needV(ci),
    ci < 10 && solV === 1 ? solP : null,
    needH(ci),
    needK(ci),
    ...cq(ci).map(needC),
  ];
  return attentes.every(x => !(x instanceof Promise)) ? true : Promise.all(attentes);
}
