// ---------- réseau routier (RRN) ----------
const un = (deltas, echelle) => {
    const vals = new Float64Array(deltas.length);
    let cumul = 0;
    for (let i = 0; i < deltas.length; i++) {
      cumul += deltas[i];
      vals[i] = cumul * echelle;
    }
    return vals;
  },
  RW = [11.6, 15.4, 9, 8, 7, 6.2, 5.6, 19],
  rIdx = new Map();
const RD = reseau.r.map((brut, id) => {
  const [classe, ln, nom, drapeaux] = brut,
    x = un(brut[4], 0.2),
    y = un(brut[5], 0.2),
    ss = un(brut[6], 1),
    nb = x.length;
  // chaussées écartées de la gare de Laval
  if (classe === 0 || classe === 2)
    for (let i = 0; i < nb; i++)
      if (pli(ss[i]) > LS - 180 && pli(ss[i]) < LE + 265) {
        const pt = at(ss[i]),
          of = (x[i] - pt.x) * pt.hy - (y[i] - pt.y) * pt.hx,
          ab = Math.abs(of);
        if (ab > 12 && ab < 36) {
          const ecart = ecr(ss[i]) * Math.sign(of);
          x[i] += pt.hy * ecart;
          y[i] -= pt.hx * ecart;
        }
      }
  const tw = drapeaux & 1,
    ty =
      drapeaux & 2
        ? 6
        : classe === 2
          ? 5
          : classe <= 1 && !tw
            ? ln <= 2
              ? 0
              : ln === 3
                ? 1
                : 7
            : tw
              ? classe <= 4
                ? 2
                : 4
              : 3,
    cumul = new Float64Array(nb);
  for (let i = 1; i < nb; i++) cumul[i] = cumul[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]);
  const route = {
    id,
    k: classe,
    ln,
    name: reseau.names[nom],
    tw,
    ty,
    x,
    y,
    s: ss,
    d: cumul,
    h: un(brut[7], 0.01), // profil en long calculé par ride/profil.py
    br: brut[8] || null,
    off: null,
    g: null,
  };
  let c0 = -1,
    st = 0;
  for (let i = 0; i < nb - 1; i++) {
    const ci = clamp(Math.floor((ss[i] + ss[i + 1]) / 2 / CL), 0, Math.floor((longLigne - 1) / CL));
    if (ci !== c0) {
      if (c0 >= 0) (rIdx.get(c0) || rIdx.set(c0, []).get(c0)).push([route, st, i]);
      c0 = ci;
      st = i;
    }
  }
  if (c0 >= 0) (rIdx.get(c0) || rIdx.set(c0, []).get(c0)).push([route, st, nb - 1]);
  return route;
});
function rH(route, iDeb, iFin) {
  const nb = route.x.length;
  if (!route.off) {
    route.off = new Float32Array(nb).fill(NaN);
    route.g = new Float32Array(nb);
  }
  for (let i = iDeb; i <= iFin; i++)
    if (isNaN(route.off[i])) {
      const pt = at(route.s[i]),
        of = (route.x[i] - pt.x) * pt.hy - (route.y[i] - pt.y) * pt.hx,
        sol = gnd(route.s[i], of);
      route.off[i] = of;
      route.g[i] = sol;
      if (Math.abs(of) > 300) route.h[i] = Math.max(route.h[i], sol + 0.3); // au loin, le relief dessiné est trop grossier pour être creusé
    }
}
const roadT = (() => {
  const toile = document.createElement('canvas');
  toile.width = 1024;
  toile.height = 512;
  const ctx = toile.getContext('2d');
  for (let type = 0; type < 8; type++) {
    const gauche = type * 128,
      larg = RW[type],
      px = metres => gauche + 4 + (metres / larg) * 120,
      ln = (metres, larg, cl, da) => {
        ctx.fillStyle = cl;
        if (da) for (const y of [0, 256]) ctx.fillRect(px(metres) - larg / 2, y, larg, 90);
        else ctx.fillRect(px(metres) - larg / 2, 0, larg, 512);
      };
    ctx.fillStyle = type === 6 ? '#a08c6c' : type === 4 ? '#6b6c6a' : '#56585a';
    ctx.fillRect(gauche, 0, 128, 512);
    for (let i = 0; i < 1400; i++) {
      const clair = rnd() < 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${clair},${clair},${clair},.05)`;
      ctx.fillRect(gauche + rnd() * 128, rnd() * 512, 3, 6);
    }
    const jaune = '#f2b632',
      blanc = '#f4f3ee';
    if (type === 0 || type === 1 || type === 7) {
      const voies = type === 0 ? 2 : type === 1 ? 3 : 4;
      ln(1.2, 2.4, jaune);
      for (let i = 1; i < voies; i++) ln(1.2 + i * 3.7, 2.2, blanc, 1);
      ln(1.2 + voies * 3.7, 2.4, blanc);
    }
    if (type === 2) {
      ln(larg / 2, 2.4, jaune, 1);
      ln(0.9, 2, blanc);
      ln(larg - 0.9, 2, blanc);
    }
    if (type === 3) {
      ln(larg / 2, 2, blanc, 1);
      ln(0.4, 2, jaune);
    }
    if (type === 5) {
      ln(0.7, 2.4, jaune);
      ln(larg - 0.9, 2.4, blanc);
    }
  }
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  texture.wrapT = T3.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
})();
// arbres : silhouettes feuillues détaillées (512 px), 3 plans croisés + 1 plan horizontal
function spr(kind) {
  const cote = 512,
    toile = document.createElement('canvas');
  toile.width = cote * 2;
  toile.height = cote;
  const ctx = toile.getContext('2d');
  const R1 = rnd;
  const leaf = (x, y, rayon, clair) => {
    ctx.fillStyle = `rgb(${clair},${clair},${clair})`;
    ctx.beginPath();
    ctx.ellipse(x, y, rayon, rayon * 0.62, R1() * 3.14, 0, 7);
    ctx.fill();
  };
  const br = (x, y, angle, long, larg, niveau) => {
    const x2 = x + Math.cos(angle) * long,
      y2 = y + Math.sin(angle) * long;
    ctx.strokeStyle = kind === 'bare' ? '#a79d94' : '#4a4038';
    ctx.lineWidth = larg;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (niveau > 0)
      for (let i = 0; i < (niveau > 3 ? 3 : kind === 'bare' ? 4 : 2); i++)
        br(
          x + (x2 - x) * (0.55 + 0.45 * R1()),
          y + (y2 - y) * (0.55 + 0.45 * R1()),
          angle + (R1() - 0.5) * 1.5,
          long * (0.6 + 0.25 * R1()),
          Math.max(larg * 0.6, 1.1),
          niveau - 1,
        );
  };
  ctx.lineCap = 'round';
  if (kind === 'con') {
    ctx.fillStyle = '#4a4038';
    ctx.fillRect(cote / 2 - 7, cote * 0.86, 14, cote * 0.14);
    for (let i = 0; i < 5200; i++) {
      const part = Math.pow(R1(), 0.72),
        y = cote * (0.03 + 0.88 * part),
        lay = 0.78 + 0.22 * Math.sin(part * 46),
        etendue = cote * 0.235 * part * lay + 3,
        x = cote / 2 + (R1() + R1() - 1) * etendue,
        sh = (x - cote / 2) / etendue;
      const long = 70 + 90 * R1() * (1 - 0.35 * part) + 45 * -sh;
      ctx.strokeStyle = `rgb(${long},${long},${long})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + Math.sign(x - cote / 2) * (6 + 9 * R1()), y + 5 + 7 * R1());
      ctx.stroke();
    }
    for (let i = 0; i < 2600; i++) {
      const angle = R1() * 6.28,
        rayon = Math.sqrt(R1()),
        x = cote * 1.5 + Math.cos(angle) * rayon * cote * 0.22,
        y = cote / 2 + Math.sin(angle) * rayon * cote * 0.22;
      leaf(x, y, 4 + 4 * R1(), 150 - 85 * rayon + 50 * R1());
    }
  } else {
    br(cote / 2, cote, -1.57, cote * 0.3, 17, kind === 'bare' ? 5 : 3);
    if (kind === 'dec') {
      const boules = [];
      for (let i = 0; i < 26; i++) {
        const angle = R1() * 6.28,
          rayon = Math.sqrt(R1());
        boules.push([
          cote / 2 + Math.cos(angle) * rayon * cote * 0.25,
          cote * 0.4 + Math.sin(angle) * rayon * cote * 0.28,
          cote * (0.07 + 0.07 * R1()),
        ]);
      }
      boules.sort((prem, suiv) => suiv[1] - prem[1]);
      for (const [x, y, boule] of boules)
        for (let i = 0; i < 230; i++) {
          const angle = R1() * 6.28,
            ecart = Math.pow(R1(), 0.55) * boule * 1.15,
            fx = x + Math.cos(angle) * ecart,
            fy = y + Math.sin(angle) * ecart;
          const clair = clamp(
            118 + (-(fy - y) / boule) * 46 + (-(fx - x) / boule) * 20 + (cote * 0.4 - y) * 0.22 + (R1() - 0.5) * 62,
            34,
            250,
          );
          leaf(fx, fy, 3 + 4.2 * R1(), clair | 0);
        }
      for (let i = 0; i < 4200; i++) {
        const angle = R1() * 6.28,
          rayon = Math.sqrt(R1()),
          bord = 0.86 + 0.14 * Math.sin(angle * 5 + 1),
          fx = cote * 1.5 + Math.cos(angle) * rayon * cote * 0.27 * bord,
          fy = cote / 2 + Math.sin(angle) * rayon * cote * 0.27 * bord;
        leaf(fx, fy, 4 + 4.5 * R1(), clamp(205 - 110 * rayon + (R1() - 0.5) * 70, 30, 250) | 0);
      }
    } else
      for (let i = 0; i < 14; i++) {
        const angle = (i / 14) * 6.28;
        ctx.save();
        br(cote * 1.5, cote / 2, angle, cote * 0.11, 5, 3);
        ctx.restore();
      }
  }
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}
function maisT(feuilles, ep) {
  const texture = tex(512, 256, (ctx, larg, haut) => {
    for (let i = 0; i < 230; i++) {
      const x = rnd() * larg,
        t0 = haut * (0.03 + 0.2 * rnd()),
        part = i / 230;
      ctx.strokeStyle = ctx.fillStyle = feuilles[(rnd() * 4) | 0];
      ctx.globalAlpha = 1;
      ctx.filter = `brightness(${(0.45 + 0.6 * part).toFixed(2)})`;
      for (const xs of [x - larg, x, x + larg]) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xs, haut);
        ctx.lineTo(xs, t0);
        ctx.stroke();
        for (let iFeuille = 0; iFeuille < 8; iFeuille++) {
          const y = t0 + 14 + ((haut - t0 - 14) * iFeuille) / 8,
            penche = ((iFeuille + i) % 2 ? 1 : -1) * (16 + ((i * 7 + iFeuille * 5) % 15));
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.moveTo(xs, y + 10);
          ctx.quadraticCurveTo(xs + penche * 0.6, y - 16, xs + penche, y + 9);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = ep;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, t0);
      ctx.lineTo(x + 2, t0 - 9);
      ctx.stroke();
    }
  });
  return texture;
}
const herbT = (() => {
    const toile = document.createElement('canvas');
    toile.width = 256;
    toile.height = 128;
    const ctx = toile.getContext('2d');
    for (let i = 0; i < 420; i++) {
      const x = 8 + rnd() * 240,
        long = (26 + rnd() * 96) * Math.pow(1 - Math.abs(x - 128) / 132, 0.7),
        devers_ = (rnd() - 0.5) * 34,
        vert = (90 + rnd() * 140) | 0;
      ctx.strokeStyle = `rgb(${vert},${vert},${(vert * 0.8) | 0})`;
      ctx.lineWidth = 1.6 + rnd() * 1.6;
      ctx.beginPath();
      ctx.moveTo(x, 128);
      ctx.quadraticCurveTo(x + devers_ * 0.3, 128 - long * 0.6, x + devers_, 128 - long);
      ctx.stroke();
    }
    const texture = new T3.CanvasTexture(toile);
    texture.colorSpace = T3.SRGBColorSpace;
    return texture;
  })(),
  fenT = (() => {
    const toile = document.createElement('canvas');
    toile.width = 256;
    toile.height = 128;
    const ctx = toile.getContext('2d');
    ctx.strokeStyle = '#9aa0a0';
    ctx.lineWidth = 2.4;
    for (let i = 0; i <= 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 16, 0);
      ctx.lineTo(i * 16, 128);
      ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 3 + i * 15);
      ctx.lineTo(256, 3 + i * 15);
      ctx.stroke();
    }
    const texture = new T3.CanvasTexture(toile);
    texture.colorSpace = T3.SRGBColorSpace;
    texture.wrapS = texture.wrapT = T3.RepeatWrapping;
    texture.anisotropy = 8;
    return texture;
  })();
const TS = { dec: spr('dec'), con: spr('con'), bare: spr('bare') };
const matieres = {
  bal: lam(0xffffff, { map: balT, side: T3.DoubleSide }),
  rail: new T3.MeshStandardMaterial({
    color: 0xb9b4ac,
    metalness: 0.7,
    roughness: 0.5,
    envMapIntensity: 0.7,
    side: T3.DoubleSide,
  }),
  con: lam(0xc9c5bb),
  conD: lam(0x9b978e),
  mast: lam(0x7d878a),
  wire: new T3.LineBasicMaterial({ color: 0x2c3336 }),
  tree: lam(0xffffff, { map: TS.dec, alphaTest: 0.42, side: T3.DoubleSide }),
  con2: lam(0xffffff, { map: TS.con, alphaTest: 0.42, side: T3.DoubleSide }),
  herb: lam(0xffffff, { map: herbT, alphaTest: 0.35, side: T3.DoubleSide }),
  chem: lam(0x857a66, { side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }),
  maisE: lam(0xffffff, {
    map: maisT(['#3f6b2a', '#4f7d33', '#2f5522', '#6a8f3d'], '#c9b26a'),
    alphaTest: 0.4,
    side: T3.DoubleSide,
  }),
  maisA: lam(0xffffff, {
    map: maisT(['#94804f', '#85703f', '#a39060', '#6f5b36'], '#654c2f'),
    alphaTest: 0.4,
    side: T3.DoubleSide,
  }),
  balle: lam(0xc2a765),
  noir: bas(0x141515),
  betail: lam(0xffffff),
  fen: lam(0xffffff, { map: fenT, transparent: true, alphaTest: 0.12, side: T3.DoubleSide }),
  post: lam(0x7b6a58),
  bld: lam(0xffffff, { vertexColors: true, side: T3.DoubleSide }),
  road: lam(0xffffff, {
    map: roadT,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -12,
    side: T3.DoubleSide,
  }),
  bank: lam(0xffffff, { vertexColors: true, side: T3.DoubleSide }),
  lampM: lam(0x8d9699),
  glow: bas(new T3.Color(2.6, 1.7, 0.8)),
  oldL: bas(0xe4322b, { side: T3.DoubleSide, fog: false, transparent: true, opacity: 0.8 }),
  tun: lam(0x6d7274, { side: T3.BackSide, emissive: 0x2a2c2c }),
  lamp: bas(0xffe9bd, { fog: false }),
  car: new T3.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.78,
    metalness: 0,
    envMapIntensity: 0.35,
  }),
  plat: lam(0xd6d1c5),
  glass: lam(0x244650),
  gla: new T3.MeshStandardMaterial({
    color: 0x7fa6ad,
    transparent: true,
    opacity: 0.5,
    roughness: 0.12,
    metalness: 0.3,
    side: T3.DoubleSide,
  }),
  grav: lam(0x8d877b, { side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
  via: lam(0xbdb8ac, { side: T3.DoubleSide }),
  acou: lam(0xa9ab9f, { side: T3.DoubleSide }),
  trf: lam(0x5f6d68),
  isol: lam(0xe8e4da),
  raye: lam(0xc7332a),
  slp: lam(0x8a867c, { side: T3.DoubleSide }),
  etcs: lam(0xffffff, { map: null }),
  jau: lam(0xe8b92e, { side: T3.DoubleSide }),
  wall: lam(0xb5b1a7, { side: T3.DoubleSide }),
  red: lam(0xc4602a),
};
for (const cle of ['tree', 'con2', 'herb'])
  matieres[cle].onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
    );
  };
// maïs : uv.x négatif = dessus du champ (sens des rangs en degrés), sinon lisière avec la texture de tiges
for (const [cle, bas_, haut_] of [
  ['maisE', '.045,.085,.022', '.12,.17,.05'],
  ['maisA', '.105,.08,.045', '.225,.172,.10'],
]) {
  matieres[cle].customProgramCacheKey = () => cle; // sinon three.js réutilise le programme de l'autre saison
  matieres[cle].onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vl;varying float vr;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=position;vr=uv.x;');
    shader.fragmentShader =
      'precision highp float;\n' +
      shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vl;varying float vr;' + NS)
        .replace(
          '#include <map_fragment>',
          `if(vr<-.5){float an=(-vr-1.)/180.*3.14159265;vec2 w=vec2(vl.x,-vl.z),r=vec2(cos(an),sin(an));float p=dot(w,vec2(-r.y,r.x))/.76,l=dot(w,r),fw=fwidth(p);vec2 n=vec2(p,l)+900.;float t=ns(vec2(n.x*2.,n.y*3.)),g=ns(w*.06+50.),f=smoothstep(.2,.7,fw);float ro=mix(smoothstep(-.35,.75,cos(p*6.2831853)+(t-.5)*1.5),.62,f);diffuseColor.rgb=mix(vec3(${bas_})*.45,mix(vec3(${bas_}),vec3(${haut_}),mix(t,.5,f)),ro)*(.72+.34*g+.24*ns(vec2(p*.11,l*.012)+30.));}
else{\n#include <map_fragment>\n}`,
        )
        .replace(
          '#include <normal_fragment_begin>',
          'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;',
        )
        .replace('#include <alphatest_fragment>', 'if(vr>-.5&&diffuseColor.a<.4)discard;');
  };
}
// talus gazonnés et chemins de terre : grain et ornières calculés, sans image à charger
const sol_ = (mt, at_, corps) => {
  mt.customProgramCacheKey = () => corps;
  mt.onBeforeCompile = shader => {
    shader.uniforms.win = unif.win;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vl;' + (at_ ? 'attribute float aU;varying float vu;' : ''),
      )
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvl=position;' + (at_ ? 'vu=aU;' : ''));
    shader.fragmentShader =
      'precision highp float;\n' +
      shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nuniform float win;varying vec3 vl;' + (at_ ? 'varying float vu;' : '') + NS,
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
vec2 w=vl.xz+400.;float D=length(vViewPosition),pr=smoothstep(160.,10.,D),a=ns(w*.09),b=ns(w*.8),c=ns(w*5.);vec3 k=diffuseColor.rgb;
${corps}
diffuseColor.rgb=k;`,
        );
  };
};
sol_(
  matieres.bank,
  0,
  `float he=1.-smoothstep(.20,.26,k.g);if(he>0.){vec3 v=mix(k*vec3(.80,1.02,.82),k*vec3(1.30,1.12,1.05),smoothstep(.3,.75,a*.6+b*.4));k=mix(k,v*(.78+.44*b+pr*(c-.5)*.6),he);}else k*=.90+.12*a+.08*b;`,
);
sol_(
  matieres.chem,
  1,
  `float r=min(abs(vu-.24),abs(vu-.76)),bo=min(vu,1.-vu);float og=1.-smoothstep(.09,.17,r+(b-.5)*.05);float he=max(1.-smoothstep(.02,.09,bo+(b-.5)*.06),(1.-og)*smoothstep(.35,.7,b*.7+a*.3)*smoothstep(260.,60.,D));k*=mix(.80,1.06,og)*(.88+.2*a+pr*(c-.5)*.35);k=mix(k,vec3(.105,.115,.05)*(.75+.5*c),he*.8);if(win>.5)k=mix(vec3(.72,.77,.84)*(.92+.12*b),k*.6+.22,og*.45*smoothstep(.2,.7,b));`,
);
matieres.bld.onBeforeCompile = shader => {
  shader.uniforms.tE = unif.tE;
  shader.uniforms.night = unif.night;
  shader.uniforms.sky = unif.sky;
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec4 fa;varying vec4 vf;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvf=fa;');
  shader.fragmentShader =
    'precision highp float;\n' +
    shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float night;uniform vec3 sky;uniform samplerCube tE;varying vec4 vf;float gw=0.,gh=0.;\n' +
          NS,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
int t=int(vf.z+.5);if(t>4){${VILLE}}else if(t>0){vec2 sz=t==1?vec2(3.6,2.8):t==2?vec2(3.1,3.):t==3?vec2(1.7,3.6):vec2(6.5,5.5);vec2 c=vf.xy/sz,f=fract(c),id=floor(c);vec2 fw=max(fwidth(c),1e-4);vec2 lo_=t==1?vec2(.32,.34):t==2?vec2(.2,.28):t==3?vec2(.05,.2):vec2(.1,.62),hi_=t==1?vec2(.68,.78):t==2?vec2(.8,.82):t==3?vec2(.95,.97):vec2(.9,.84);
vec2 e=smoothstep(lo_-fw,lo_+fw,f)*(1.-smoothstep(hi_-fw,hi_+fw,f));float wn=e.x*e.y;vec2 ar=hi_-lo_;wn=mix(wn,ar.x*ar.y,smoothstep(.35,1.1,max(fw.x,fw.y)));float hh=h(id+vf.w*17.);gh=hh;if(t==1&&hh<.35)wn=0.;if(t==4&&hh<.45)wn=0.;if(vf.y<0.)wn=0.;
diffuseColor.rgb*=.93+.12*ns(vf.xy*vec2(.5,.35)+vf.w*9.);if(t==2)diffuseColor.rgb*=mix(1.,.93,step(f.y,.1));
vec3 glz=vec3(.045,.06,.075);gw=wn*(t==3?.95:t==4?.5:.75);diffuseColor.rgb=mix(diffuseColor.rgb,glz*.5,wn*.94);totalEmissiveRadiance+=mix(vec3(1.,.72,.38),vec3(.85,.92,1.),step(.8,h(id.yx+vf.w)))*wn*night*step(.60,h(id+vf.w*3.1))*(.10+.26*h(id.yx*1.7+vf.w));}
else{float q=ns(vf.xy*.35)*.5+ns(vf.xy*1.7)*.5;diffuseColor.rgb*=.82+.34*q;}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if(gw>.01){vec3 V_=normalize(vViewPosition),N_=normalize(normal+vec3(gh-.5,fract(gh*7.)-.5,0.)*.035);vec3 R_=inverseTransformDirection(reflect(-V_,N_),viewMatrix);float F_=.10+.90*pow(1.-max(dot(N_,V_),0.),4.);outgoingLight+=textureCube(tE,vec3(R_.x,abs(R_.y)*.9+.02,R_.z)).rgb*F_*gw;}
#include <opaque_fragment>`,
      );
};
function merge(gs) {
  let nb = 0,
    ni = 0;
  for (const geo of gs) {
    nb += geo.attributes.position.count;
    ni += geo.index ? geo.index.count : geo.attributes.position.count;
  }
  const pts = new Float32Array(nb * 3),
    norm = new Float32Array(nb * 3),
    uv = new Float32Array(nb * 2),
    ix = new Uint16Array(ni);
  let iPt = 0,
    iIdx = 0;
  for (const geo of gs) {
    pts.set(geo.attributes.position.array, iPt * 3);
    norm.set(geo.attributes.normal.array, iPt * 3);
    if (geo.attributes.uv) uv.set(geo.attributes.uv.array, iPt * 2);
    const nbPt = geo.attributes.position.count;
    if (geo.index) for (let i = 0; i < geo.index.count; i++) ix[iIdx++] = geo.index.array[i] + iPt;
    else for (let i = 0; i < nbPt; i++) ix[iIdx++] = i + iPt;
    iPt += nbPt;
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.BufferAttribute(pts, 3));
  geo.setAttribute('normal', new T3.BufferAttribute(norm, 3));
  geo.setAttribute('uv', new T3.BufferAttribute(uv, 2));
  geo.setIndex(new T3.BufferAttribute(ix, 1));
  return geo;
}
const box = (larg, haut, prof, x = 0, y = 0, z = 0) => new T3.BoxGeometry(larg, haut, prof).translate(x, y, z);
const tint = (geo, couleur) => {
  const positions = geo.attributes.position,
    coul = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const teinte_ = couleur(positions.getX(i), positions.getY(i), positions.getZ(i));
    coul[i * 3] = coul[i * 3 + 1] = coul[i * 3 + 2] = teinte_;
  }
  geo.setAttribute('color', new T3.BufferAttribute(coul, 3));
  return geo;
};
const mkTr = cap => {
    const pts = [],
      Nn = [],
      Uv = [],
      idx = [];
    const carte = (coins, uv) => {
      const base = pts.length / 3;
      for (let i = 0; i < 4; i++) {
        pts.push(...coins[i]);
        const normale = vec(coins[i][0] * 1.1, 0.75 + coins[i][1] * 0.3, coins[i][2] * 1.1).normalize();
        Nn.push(normale.x, normale.y, normale.z);
        Uv.push(...uv[i]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI,
        x = Math.cos(angle) * 0.5,
        z = Math.sin(angle) * 0.5;
      carte(
        [
          [-x, 0, -z],
          [x, 0, z],
          [x, 1, z],
          [-x, 1, -z],
        ],
        [
          [0, 0],
          [0.5, 0],
          [0.5, 1],
          [0, 1],
        ],
      );
    }
    if (cap)
      carte(
        [
          [-0.5, 0.56, 0.5],
          [0.5, 0.56, 0.5],
          [0.5, 0.56, -0.5],
          [-0.5, 0.56, -0.5],
        ],
        [
          [0.5, 0],
          [1, 0],
          [1, 1],
          [0.5, 1],
        ],
      );
    const geo = new T3.BufferGeometry();
    geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
    geo.setAttribute('normal', new T3.Float32BufferAttribute(Nn, 3));
    geo.setAttribute('uv', new T3.Float32BufferAttribute(Uv, 2));
    geo.setIndex(idx);
    return geo;
  },
  gTr = mkTr(1),
  gTc = mkTr(0),
  gMast = merge([box(0.26, 8, 0.26, 0, 3.4, 0), box(3.6, 0.1, 0.1, -1.8, 6.9, 0), box(3.4, 0.07, 0.07, -1.7, 5.7, 0)]),
  gSh = (() => {
    const geo = new T3.CylinderGeometry(1, 1, 1, 20, 1);
    geo.scale(1.75, 1, 1.05);
    geo.translate(0, 0.5, 0);
    return geo;
  })(),
  gBal = new T3.CylinderGeometry(0.75, 0.75, 1.25, 14).rotateZ(Math.PI / 2),
  gCap = (() => {
    const forme = new T3.Shape();
    forme.moveTo(-1.75, 0);
    forme.lineTo(1.75, 0);
    forme.quadraticCurveTo(2.1, 0.9, 3.1, 1.1);
    forme.lineTo(3.1, 1.38);
    forme.lineTo(-3.1, 1.38);
    forme.lineTo(-3.1, 1.1);
    forme.quadraticCurveTo(-2.1, 0.9, -1.75, 0);
    const geo = new T3.ExtrudeGeometry(forme, { depth: 2.1, bevelEnabled: false, curveSegments: 8 });
    geo.translate(0, 0, -1.05);
    return geo;
  })();
const gEt = new T3.PlaneGeometry(0.8, 0.8),
  gPk = new T3.PlaneGeometry(0.75, 0.5);
{
  const toile = document.createElement('canvas');
  toile.width = toile.height = 64;
  const ctx = toile.getContext('2d');
  ctx.fillStyle = '#1c4fa0';
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, 60, 60);
  ctx.fillStyle = '#ffd83a';
  ctx.beginPath();
  ctx.moveTo(12, 14);
  ctx.lineTo(52, 32);
  ctx.lineTo(12, 50);
  ctx.fill();
  const texture = new T3.CanvasTexture(toile);
  texture.colorSpace = T3.SRGBColorSpace;
  matieres.etcs.map = texture;
  matieres.etcs.side = T3.DoubleSide;
}
const PKM = new Map(),
  pkM = km => {
    if (PKM.has(km)) return PKM.get(km);
    const toile = document.createElement('canvas');
    toile.width = 96;
    toile.height = 64;
    const ctx = toile.getContext('2d');
    ctx.fillStyle = '#f4f3ee';
    ctx.fillRect(0, 0, 96, 64);
    ctx.fillStyle = '#15262b';
    ctx.font = '700 44px Overpass,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(km, 48, 35);
    const texture = new T3.CanvasTexture(toile);
    texture.colorSpace = T3.SRGBColorSpace;
    const matiere = lam(0xffffff, { map: texture, side: T3.DoubleSide });
    PKM.set(km, matiere);
    return matiere;
  };
