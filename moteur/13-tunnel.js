// ---------- tunnel vu à travers le sol : une coupe (parois de terre, fond, tube, copie de la rame) rendue à part, puis montrée là où le sol et les bâtiments deviennent transparents (ovM dans 07-rendu.js) ----------
const ovS = new T3.Scene(),
  ovT = new T3.Group(),
  ovR = [],
  NA = 33;
let tK = 0,
  ovA = 0;
ovS.add(ovT);
const prof = s => Math.max(gnd(s, 0) - at(s).z, 0),
  ovW = s => {
    let part = 0;
    for (let k = -3; k <= 3; k++) part += prof(clamp(s + k * 50, TM, LAV - 20));
    return 13 + (part / 7) * 0.95;
  }; // demi-largeur de la coupe : plus le tunnel est profond, plus elle est large
{
  const a0 = TM,
    a1 = LAV - 20,
    nb = Math.round((a1 - a0) / 20),
    pt = at(a0),
    vs =
      'attribute vec3 q;varying vec3 Q,N,P;void main(){Q=q;N=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*p;}',
    geo = (pts, nr, idx, x) => {
      const geo = new T3.BufferGeometry();
      geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
      geo.setAttribute('normal', new T3.Float32BufferAttribute(nr, 3));
      geo.setAttribute('q', new T3.Float32BufferAttribute(idx, 3));
      geo.setIndex(x);
      return geo;
    },
    msh = (geo, matiere, tr) => {
      const maille = new T3.Mesh(
        geo,
        new T3.ShaderMaterial({
          transparent: tr,
          depthWrite: !tr,
          side: T3.DoubleSide,
          vertexShader: vs,
          fragmentShader:
            'varying vec3 Q,N,P;float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+1.),f.x),f.y);}void main(){' +
            matiere +
            '}',
        }),
      );
      maille.frustumCulled = false;
      ovT.add(maille);
      return maille;
    };
  // terre : q = (abscisse, profondeur sous le sol, 0 paroi ou 1 fond)
  {
    const pts = [],
      nr = [],
      idx = [],
      x = [],
      sommet = (pt2, of, z, s, dec, prof_, tu, tv_) => {
        pts.push(pt2.x + pt2.hy * of - pt.x, z - pt.z, -(pt2.y - pt2.hx * of - pt.y));
        nr.push(pt2.hy * tu, tv_, pt2.hx * tu);
        idx.push(s, dec, prof_);
      };
    for (let i = 0; i <= nb; i++) {
      const s = a0 + ((a1 - a0) * i) / nb,
        pt = at(s),
        demi = ovW(s),
        fond = pt.z - 4.5,
        solG = Math.max(gnd(s, -demi), fond),
        solD = Math.max(gnd(s, demi), fond);
      sommet(pt, -demi, solG, s, 0, 0, 1, 0);
      sommet(pt, -demi, fond, s, solG - fond, 0, 1, 0);
      sommet(pt, demi, solD, s, 0, 0, -1, 0);
      sommet(pt, demi, fond, s, solD - fond, 0, -1, 0);
      sommet(pt, -demi, fond, s, (solG + solD) / 2 - fond, 1, 0, 1);
      sommet(pt, demi, fond, s, (solG + solD) / 2 - fond, 1, 0, 1);
      // sous la Place Bonaventure, la voie est encore plus haute que la rue : pas de terre à montrer
      if (i && gnd(s, 0) > pt.z - 3) {
        const base = i * 6;
        for (const dk of [0, 2, 4])
          x.push(base + dk, base + dk + 1, base + dk - 6, base + dk + 1, base + dk - 5, base + dk - 6);
      }
    }
    msh(
      geo(pts, nr, idx, x),
      `float d=Q.y+(n2(vec2(Q.x*.03,1.))-.5)*3.*step(1.,Q.y),w=n2(vec2(Q.x*.22,Q.y*.35))*.45+n2(vec2(Q.x*.7,Q.y*.9))*.35+n2(vec2(Q.x*2.,Q.y*2.))*.2;
   vec3 c=mix(vec3(.30,.21,.14),vec3(.50,.39,.27),smoothstep(1.,2.5,d));c=mix(c,vec3(.43,.43,.42),smoothstep(9.,12.,d));c*=.80+.34*w;c*=1.-.09*smoothstep(.4,.6,abs(fract(d*.09)-.5)*2.);
   float g=fwidth(Q.y)*1.1+.06,e=abs(fract(Q.y/10.+.5)-.5)*10.;if(Q.z<.5&&Q.y>5.)c=mix(c,vec3(1.),.30*(1.-smoothstep(g,g*2.,e)));
   c*=mix(1.,.55,clamp(Q.y/45.,0.,1.));if(Q.z>.5)c*=.62;gl_FragColor=vec4(c,1.);`,
      false,
    ).renderOrder = 0;
  }
  {
    const nbSeg = 18,
      pts = [],
      nr = [],
      idx = [],
      x = [];
    for (let i = 0; i <= nb; i++) {
      const s = a0 + ((a1 - a0) * i) / nb,
        pt2 = at(s, 0, 2.6);
      for (let j = 0; j <= nbSeg; j++) {
        const angle = (j / nbSeg) * 2 * Math.PI,
          cosA = Math.cos(angle),
          sinA = Math.sin(angle);
        pts.push(pt2.x + pt2.hy * cosA * 7 - pt.x, pt2.z + sinA * 6 - pt.z, -(pt2.y - pt2.hx * cosA * 7 - pt.y));
        nr.push(pt2.hy * cosA, sinA, pt2.hx * cosA);
        idx.push(s, 0, 0);
        if (i && j) {
          const base = i * (nbSeg + 1) + j;
          x.push(base, base - 1, base - nbSeg - 1, base - 1, base - nbSeg - 2, base - nbSeg - 1);
        }
      }
    }
    msh(
      geo(pts, nr, idx, x),
      'float d=length(P),r=1.-abs(dot(normalize(N),P/d)),w=fwidth(Q.x)*1.2+.4,l=(1.-smoothstep(w,w*2.,abs(fract(Q.x/50.)-.5)*50.))*(1.-smoothstep(500.,1200.,d));gl_FragColor=vec4(.80,.95,1.,clamp(.10+.75*pow(r,2.5)+.4*l,0.,.85));',
      true,
    ).renderOrder = 2;
  }
  const mm = new Map(),
    mv = matiere => {
      if (!mm.has(matiere))
        mm.set(
          matiere,
          new T3.ShaderMaterial({
            side: matiere.side,
            uniforms: {
              t: { value: matiere.map || null },
              c: { value: (matiere.color ? matiere.color.clone() : teinte('#fff')).multiplyScalar(2.2) },
            },
            vertexShader:
              'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader:
              'uniform sampler2D t;uniform vec3 c;varying vec2 u;void main(){vec3 a=c' +
              (matiere.map ? '*texture2D(t,u).rgb' : '') +
              ';gl_FragColor=vec4(pow(min(a,1.),vec3(.4545)),1.);}',
          }),
        );
      return mm.get(matiere);
    };
  for (const voiture of train.userData.cars) {
    voiture.updateMatrixWorld(true);
    const groupe = new T3.Group(),
      iv = voiture.matrixWorld.clone().invert();
    voiture.traverse(objet => {
      if (!objet.isMesh || objet.isInstancedMesh || !objet.visible) return;
      const maille = new T3.Mesh(
        objet.geometry,
        Array.isArray(objet.material) ? objet.material.map(mv) : mv(objet.material),
      );
      maille.matrixAutoUpdate = false;
      maille.matrix.multiplyMatrices(iv, objet.matrixWorld);
      groupe.add(maille);
    });
    groupe.userData.c = voiture;
    ovR.push(groupe);
    ovS.add(groupe);
  }
  ovT.userData.o = pt;
}
function percee(s, oeil) {
  const sAbs = PS(s),
    on = ovA > 0.01 && sAbs > 100 && sAbs < LAV + 900;
  ovS.visible = on;
  if (!on) return;
  const origine = ovT.userData.o,
    uA = ovM.uniforms.A.value;
  ovM.uniforms.k.value = ovA;
  const rame = at(clamp(sAbs, 0, longLigne - 1)),
    ech = Math.max(1, Math.hypot(rame.x - oeil.x, rame.y - oeil.y, rame.z - oeil.z) / 700);
  ovM.uniforms.ech.value = ech;
  ovT.position.set(origine.x - oeil.x, origine.z - oeil.z, -(origine.y - oeil.y));
  for (let i = 0; i < NA; i++) {
    const z = clamp(sAbs + (i - (NA >> 1)) * 90 * ech, TM, LAV - 20),
      pt = at(z);
    uA[i].set(pt.x - oeil.x, gnd(z, 0) - oeil.z, -(pt.y - oeil.y), ovW(z));
  }
  for (const copie of ovR) {
    const voiture = copie.userData.c;
    copie.visible = voiture.visible && inTun(PS(s - voiture.userData.off));
    copie.position.copy(voiture.position);
    copie.quaternion.copy(voiture.quaternion);
  }
}
// rame articulée : chaque voiture va d'un joint au suivant, donc deux voisines se rejoignent toujours sur l'axe de la voie ;
// le soufflet et son bogie sont au joint, à mi-angle entre les deux voitures
function placeTrain(tr, s, dec, dir, oeil) {
  const { cars, joints } = tr.userData,
    J_ = joints.map(dist => (tr === train ? atT(s - dir * dist, dec) : atV(s - dir * dist, dec))),
    nv = joints.length - 1,
    r_ = joints.map(dist => devers(clamp(s - dir * dist, 0, longLigne))),
    // direction de la voiture i, dans le sens des abscisses croissantes
    D_ = joints.slice(1).map((_, i) => {
      const j1 = J_[i],
        j2 = J_[i + 1],
        dist = Math.hypot(j1.x - j2.x, j1.y - j2.y) || 1;
      return [(dir * (j1.x - j2.x)) / dist, (dir * (j1.y - j2.y)) / dist, (dir * (j1.z - j2.z)) / dist];
    });
  cars.forEach((voiture, rang) => {
    const estVoiture = rang < nv,
      iJoint = estVoiture ? rang : rang - nv + 1, // voiture i, ou soufflet du joint i
      sVoit = s - dir * voiture.userData.off,
      j1 = J_[iJoint],
      j2 = estVoiture ? J_[iJoint + 1] : j1,
      dirV = estVoiture ? D_[iJoint] : D_[iJoint].map((x, j) => x + D_[iJoint - 1][j]),
      dist = Math.hypot(dirV[0], dirV[1]) || 1,
      roulis = estVoiture ? (r_[iJoint] + r_[iJoint + 1]) / 2 : r_[iJoint];
    voiture.visible = sVoit > -1 && sVoit < longLigne;
    voiture.position.set(
      (j1.x + j2.x) / 2 - oeil.x,
      (j1.z + j2.z) / 2 + Math.abs(roulis) * 0.75 - oeil.z,
      -((j1.y + j2.y) / 2 - oeil.y),
    );
    voiture.rotation.order = 'YXZ';
    const rv = dir < 0 !== voiture.userData.rev;
    voiture.rotation.y = -Math.atan2(dirV[0], dirV[1]) + (rv ? Math.PI : 0);
    voiture.rotation.x = Math.atan(dirV[2] / dist) * (rv ? -1 : 1);
    voiture.rotation.z = Math.atan(roulis) * (rv ? -1 : 1); // dévers
  });
}
// neige
const NP = 1500,
  sp = new Float32Array(NP * 3);
for (let i = 0; i < NP * 3; i++) sp[i] = Math.random();
const sng = new T3.BufferGeometry();
sng.setAttribute('position', new T3.BufferAttribute(new Float32Array(NP * 6), 3));
const snM = new T3.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, depthWrite: false }),
  snow = new T3.LineSegments(sng, snM);
snow.frustumCulled = false;
sc.add(snow);
// outardes en V
const bdG = (() => {
    const geo = new T3.BufferGeometry();
    geo.setAttribute(
      'position',
      new T3.Float32BufferAttribute(
        [
          0, 0, -0.55, 0.95, 0.0, 0.1, 0, 0, 0.28, 0, 0, -0.55, 0, 0, 0.28, -0.95, 0.0, 0.1, -0.09, 0, -0.95, 0.09, 0,
          -0.95, 0, 0, 0.7,
        ],
        3,
      ),
    );
    geo.computeVertexNormals();
    return geo;
  })(),
  bds = new T3.InstancedMesh(bdG, new T3.MeshBasicMaterial({ color: 0x2b2723, side: T3.DoubleSide }), 17);
bds.frustumCulled = false;
sc.add(bds);
const spot = new T3.SpotLight(0xfff0d8, 0, 420, 0.2, 0.7, 1.15);
sc.add(spot, spot.target);
