// ---------- centre-ville : façades et volumes tirés du LiDAR ----------
// types : 5 bureaux à trame de béton, 6 condos à balcons, 7 pierre et brique anciennes, 8 mur-rideau, 9 sans fenêtre, 10 toit, 11 Place Bonaventure
// vf : x le long du mur (m), y hauteur (m), z type, w hauteur du sommet + graine
const VILLE = `
float sd=fract(vf.w),tp=floor(vf.w),y=vf.y,x=vf.x;vec2 px=max(fwidth(vf.xy),1e-4);float grn=ns(vf.xy*vec2(.5,.35)+sd*90.),fin=ns(vf.xy*2.7);
if(t==10){vec2 q=vf.xy/vec2(2.2,7.);vec2 g=abs(fract(q)-.5),fg=max(fwidth(q),1e-4);float jo=(1.-smoothstep(.0,.03+fg.x,.5-g.x))*.10*(1.-smoothstep(.2,.8,fg.x));diffuseColor.rgb*=(.80+.26*ns(vf.xy*.12+sd*50.)+.16*ns(vf.xy*.9))*(1.-jo);}
else if(t==11){float fx=fwidth(x),rb=smoothstep(.12,.3,abs(fract(x/1.6)-.5));diffuseColor.rgb*=mix(mix(.70,1.,rb),.86,smoothstep(.3,1.,fx))*(.9+.16*ns(vf.xy*vec2(.12,.05)+3.));float et=fract((y-6.)/9.);diffuseColor.rgb*=y>5.&&et<.09?.62:1.;}
else if(t==9){float l=abs(fract(y/.35)-.5);diffuseColor.rgb*=(.88+.14*grn)*mix(.92,mix(.74,1.,smoothstep(.1,.3,l)),1.-smoothstep(.15,.6,px.y/.35));}
else{
vec2 sz=t==5?vec2(3.,3.7):t==6?vec2(4.6,3.):t==7?vec2(2.7,3.9):vec2(1.5,3.9);
vec2 lo_=t==5?vec2(.16,.26):t==6?vec2(.08,.17):t==7?vec2(.27,.2):vec2(.045,.045),hi_=t==5?vec2(.84,.86):t==6?vec2(.92,.93):t==7?vec2(.73,.8):vec2(.955,.79);
float rz=step(y,4.6)*step(12.,tp);if(rz>.5){sz=vec2(t==7?3.6:5.2,4.6);lo_=vec2(.07,.13);hi_=vec2(.93,.74);}
float yy=rz>.5?y:(tp>12.?y-4.6:y);vec2 c=vec2(x,yy)/sz,f=fract(c),id=floor(c);vec2 fw=max(fwidth(vec2(x,y)/sz),1e-4);
vec2 e=smoothstep(lo_-fw,lo_+fw,f)*(1.-smoothstep(hi_-fw,hi_+fw,f));float lx=smoothstep(.3,1.,fw.x),ly=smoothstep(.3,1.,fw.y);
float wn=mix(e.x,hi_.x-lo_.x,lx)*mix(e.y,hi_.y-lo_.y,ly),hh=h(id+sd*17.);gh=hh;
float haut_=smoothstep(tp-1.5-px.y,tp-1.5+px.y,y);wn*=1.-haut_;if(y<0.)wn=0.;
vec3 mur=diffuseColor.rgb*(.90+.14*grn+.07*fin*(1.-smoothstep(.1,.5,px.x)));float net=1.-max(lx,ly);
if(t==5){mur*=mix(1.,mix(.80,1.06,smoothstep(.10,.13,abs(f.x-.5)*-1.+.5)),0.);mur*=1.-.14*net*(1.-smoothstep(.0,.06,abs(f.y-.18)));}
if(t==7){float jt=(1.-smoothstep(.0,.05,abs(fract(y/.45)-.5)*-1.+.5))*(1.-smoothstep(.1,.35,px.y/.45));mur*=1.-.10*jt;float li=smoothstep(.79,.80,f.y)*(1.-smoothstep(.87,.88,f.y))*step(.2,f.x)*step(f.x,.8);mur*=1.+.22*li*net;mur*=1.-.2*net*smoothstep(.15,.17,f.y)*(1.-smoothstep(.19,.2,f.y))*step(.24,f.x)*step(f.x,.76);}
float bal=0.;if(t==6&&rz<.5){float col=mod(id.x+floor(sd*7.),3.);bal=step(col,.5)*(1.-haut_)*step(0.,y);float gd=smoothstep(.10,.12,f.y)*(1.-smoothstep(.42,.44,f.y));float dl=1.-smoothstep(.09-fw.y,.09+fw.y,f.y);mur=mix(mur,mix(vec3(.60),mur,.25),bal*mix(dl,.09,ly));wn*=1.-.35*bal*mix(gd,.3,ly);mur*=1.-.35*bal*(1.-dl)*(1.-ly);}
if(t==8){float sp=smoothstep(.80,.82,f.y);mur*=mix(1.,.72,sp*(1.-ly));}
if(rz>.5){float en=smoothstep(.76,.78,f.y)*(1.-smoothstep(.93,.95,f.y));mur=mix(mur,mix(mur*.5,vec3(h(vec2(id.x,sd)),h(vec2(sd,id.x+3.)),h(vec2(id.x+7.,sd)))*.35,step(.62,hh)),en*(1.-lx)*.85);}
mur*=mix(1.,t==7?1.14:.90,haut_);mur*=.72+.28*smoothstep(0.,5.,y);
vec3 gl=t==8?mix(diffuseColor.rgb*.42,vec3(.02,.03,.04),.35):vec3(.022,.028,.036);gl*=.75+.5*hh;
if(t!=8&&rz<.5)gl=mix(gl,vec3(.20,.19,.17),step(.72,h(id.yx+sd*5.))*.55*net);
gw=wn*(t==8?.95:t==6?.8:.7);diffuseColor.rgb=mix(mur,gl,wn*.96);
float on=rz>.5?.75:mix(.27,step(t==6?.66:.74,h(id+sd*3.1)),max(net,.45));totalEmissiveRadiance+=mix(vec3(1.,.72,.38),vec3(.85,.92,1.),step(t==6?.95:.6,h(id.yx+sd)))*wn*night*on*(.10+.26*h(id.yx*1.7+sd));}
`;
// édifices reconnus : [x, y, type, couleur du mur]
const REPERES = [
  [80431, 694, 5, '#b9bdbd'],
  [80670, 263, 5, '#b7a99a'],
  [81006, 580, 8, '#3b3a38'],
  [80374, 500, 5, '#c6c0b4'],
  [80770, -65, 11, '#afa89b'],
  [80404, 76, 5, '#a08a78'],
];
// passage de la voie dans un mur, au centre-ville : [début, fin] sur le mur (0 à 1), bas et haut de l'ouverture
const trou = (pA, pB) => {
  const proche = pt => {
      let iMin = 0,
        dMin = 1e12;
      for (let i = 30; i < 84; i++) {
        const d2 = (trace.x[i] - pt[0]) ** 2 + (trace.y[i] - pt[1]) ** 2;
        if (d2 < dMin) ((dMin = d2), (iMin = i));
      }
      const ex = pt[0] - trace.x[iMin],
        ey = pt[1] - trace.y[iMin];
      return [iMin * DS + ex * hx[iMin] + ey * hy[iMin], ex * hy[iMin] - ey * hx[iMin]];
    },
    [sa, oa] = proche(pA),
    [sc_, oc] = proche(pB);
  if (oa * oc > 0 || Math.abs(oc - oa) < 1) return;
  const part = oa / (oa - oc),
    s = mix(sa, sc_, part),
    marge = 5.8 / Math.abs(oc - oa);
  if (!LGN.ville || s < TM || s > 2050) return;
  const z = at(s).z;
  return [Math.max(0, part - marge), Math.min(1, part + marge), z - 1.4, z + 7];
};
const villeG = (L_, org) => {
  const pts = [],
    norm = [],
    cl = [],
    fa = [],
    ix = [],
    lin = hexa => {
      const rvb = teinte(hexa);
      return [rvb.r, rvb.g, rvb.b];
    },
    PAL = {
      2: ['#8d5f4d', '#7a5548', '#a08b78', '#b9b0a1', '#8d877e', '#a5745c'],
      4: ['#c9c7c0', '#a9aaa8', '#8f9698', '#bdb4a5', '#9a6f5a'],
      5: ['#c4bfb4', '#a8a49b', '#8c8780', '#b5a48e', '#d0cdc6', '#85756a'],
      6: ['#55585b', '#d3d1cb', '#8a5a48', '#a89f92', '#6f7377', '#b9ada0', '#3f4347'],
      7: ['#a49d90', '#8e8779', '#8a5644', '#9c6a52', '#b3a994', '#7d6f62'],
      8: ['#7f98a3', '#5f7c88', '#93a5a8', '#4d6470', '#8c9aa0', '#6f8f94'],
      9: ['#77787a', '#8d8c88', '#5f6265'],
    },
    TT = (
      season === 2 ? ['#dfe6ec', '#d2dae1'] : ['#7d7c78', '#92908a', '#5a5a59', '#6d6963', '#a5a49f', '#64615d']
    ).map(lin),
    pt = (x, y, z, nx, ny, nz, coul, tu, tv_, type, graine) => {
      pts.push(x - org.x, z - org.z, -(y - org.y));
      norm.push(nx, nz, -ny);
      cl.push(coul[0], coul[1], coul[2]);
      fa.push(tu, tv_, type, graine);
    };
  for (const iBat in PAL) PAL[iBat] = PAL[iBat].map(lin);
  for (const [bx, by, g_, , N_] of L_) {
    const sd = ((bx * 7 + by * 13 + 9973) % 997) / 1010 + 0.005,
      g0 = g_ / 10;
    let hBase = 0,
      A0 = 0;
    const R_ = N_.map(([lo, hi, cs]) => {
      hBase = Math.max(hBase, hi / 10);
      return cs.map((coin, rang) => {
        const contour = [];
        let aire = 0;
        for (let i = 0; i < coin.length; i += 2) contour.push([coin[i] / 10, coin[i + 1] / 10]);
        for (let i = 0; i < contour.length; i++) {
          const p1 = contour[i],
            p2 = contour[(i + 1) % contour.length];
          aire += p1[0] * p2[1] - p2[0] * p1[1];
        }
        if (aire > 0 === rang > 0) contour.reverse(); // contour antihoraire, trous horaires
        if (!rang && lo === 0) A0 += Math.abs(aire / 2);
        return contour;
      });
    });
    const vieux = (bx > 81250 && by > -460 && by < 360) || (bx > 81400 && by >= 360 && by < 900),
      grif = bx > 80520 && bx < 81480 && by < -440 && by > -1400;
    let ty = 2,
      cW = null;
    if (hBase > 75) ty = sd < 0.45 ? 8 : sd < 0.6 ? 6 : 5;
    else if (hBase > 26) ty = grif ? 6 : vieux ? 7 : sd < 0.4 ? 5 : sd < 0.7 ? 6 : sd < 0.85 ? 8 : 7;
    else if (A0 > 1500 && hBase < 14) ty = 4;
    else if (vieux) ty = 7;
    else if (hBase > 13) ty = grif ? (sd < 0.6 ? 6 : 7) : sd < 0.45 ? 7 : sd < 0.7 ? 5 : 2;
    for (const [x, y, type, coul] of REPERES)
      if (Math.hypot(bx - x, by - y) < 62 && hBase > 40) {
        ty = type;
        cW = lin(coul);
      }
    cW = cW || PAL[ty][((sd * 9973) | 0) % PAL[ty].length];
    const cR = TT[((sd * 3331) | 0) % TT.length];
    N_.forEach(([lo_, hi_], iNiv) => {
      const lo = lo_ / 10,
        hi = hi_ / 10,
        q0 = R_[iNiv],
        // dernier petit étage : local technique
        tech = lo > 9 && hi - lo < 7.5 && hi > hBase - 9 && q0[0].length < 14 && iNiv > 0,
        type = tech ? 9 : ty,
        coul = tech ? PAL[9][((sd * 77) | 0) % 3] : cW,
        etage = Math.floor(hi) + 1 + sd,
        par = tech ? 0 : 0.7;
      for (const anneau of q0)
        for (let i = 0; i < anneau.length; i++) {
          const p1 = anneau[i],
            p2 = anneau[(i + 1) % anneau.length],
            dx = p2[0] - p1[0],
            dy = p2[1] - p1[1],
            dist = Math.hypot(dx, dy);
          if (dist < 0.25) continue;
          const ux = dx / dist,
            uy = dy / dist,
            u0 = (p1[0] - bx) * ux + (p1[1] - by) * uy + 500,
            z0 = lo > 0 ? lo : -3,
            pan = (t0, t1, b0, b1) => {
              if (t1 - t0 < 0.001 || b1 - b0 < 0.1) return;
              const base = pts.length / 3;
              for (const [coin, z] of [
                [t0, b0],
                [t1, b0],
                [t1, b1],
                [t0, b1],
              ])
                pt(p1[0] + dx * coin, p1[1] + dy * coin, g0 + z, uy, -ux, 0, coul, u0 + dist * coin, z, type, etage);
              ix.push(base, base + 1, base + 2, base, base + 2, base + 3);
            },
            z1 = hi + par,
            tr = trou(p1, p2);
          if (tr && tr[2] < g0 + z1 && tr[3] > g0 + z0) {
            const [p0, p1, o0, o1] = tr;
            pan(0, p0, z0, z1);
            pan(p1, 1, z0, z1);
            pan(p0, p1, z0, o0 - g0);
            pan(p0, p1, Math.max(z0, o1 - g0), z1);
          } else pan(0, 1, z0, z1);
        }
      const v2 = q0.map(anneau => anneau.map(pt => new T3.Vector2(pt[0], pt[1]))),
        base = pts.length / 3;
      let tr = [];
      try {
        tr = T3.ShapeUtils.triangulateShape(v2[0], v2.slice(1));
      } catch {
        tr = T3.ShapeUtils.triangulateShape(v2[0], []);
      }
      for (const anneau of q0)
        for (const pt2 of anneau)
          pt(pt2[0], pt2[1], g0 + hi, 0, 0, 1, cR, pt2[0] - bx + 500, pt2[1] - by + 500, 10, etage);
      for (const tri of tr) ix.push(base + tri[0], base + tri[1], base + tri[2]);
    });
  }
  const geo = new T3.BufferGeometry();
  geo.setAttribute('position', new T3.Float32BufferAttribute(pts, 3));
  geo.setAttribute('normal', new T3.Float32BufferAttribute(norm, 3));
  geo.setAttribute('color', new T3.Float32BufferAttribute(cl, 3));
  geo.setAttribute('fa', new T3.Float32BufferAttribute(fa, 4));
  geo.setIndex(ix);
  return geo;
};
