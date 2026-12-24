// ---------- mode Cinéma ----------
let sh_ = null;
const SEQ = [1, 5, 0, 4, 2, 3, 0, 1, 5];
function cine(s, vitesse, tun) {
  const at = vAt,
    atT = vAtT,
    isVia = vVia,
    gA = vG,
    a0 = sh_;
  if (!sh_ || wall - sh_.t > sh_.d || sh_.tun !== tun || s < sh_.s - 50 || s > sh_.s + Math.max(vitesse * 30, 900)) {
    const rang = (a0 ? a0.i : -1) + 1;
    let plan = tun ? 8 : SEQ[rang % SEQ.length];
    if (!tun && isVia(s + vitesse * 3) && plan === 3) plan = 5;
    const sd = rang % 2 ? 1 : -1;
    sh_ = { i: rang, n: plan, t: wall, s, sd, tun, d: [7.5, 7, 8.5, 6.5, 6, 8, 5.5, 6.5, 6][plan] };
    if (plan === 0) {
      const sPlan = Math.min(s + Math.max(vitesse * 3.6, 70), longLigne - 20),
        vi = isVia(sPlan),
        pt = at(sPlan, sd * (vi ? 16 : 9.2));
      sh_.f = { s: sPlan, x: pt.x, y: pt.y, z: vi ? Math.max(gA(pt.x, pt.y, sPlan) + 3, pt.z - 2) : pt.z + 1.15 };
    }
  }
  const plan_ = sh_,
    part = clamp((wall - plan_.t) / plan_.d, 0, 1),
    doux = part * part * (3 - 2 * part),
    genre = plan_.n,
    to = (pt, vise, fov, opts = {}) => ({
      x: pt.x,
      y: pt.y,
      z: pt.z,
      dx: vise.x - pt.x,
      dy: vise.y - pt.y,
      dz: vise.z - pt.z,
      fov,
      ...opts,
    }),
    fl = (pt, garde) => {
      pt.z = Math.max(pt.z, gA(pt.x, pt.y, s) + garde);
      return pt;
    };
  if (genre === 0) {
    const cote = plan_.f,
      pt = atT(s - (s > cote.s ? 95 : 3), 2.25, 2.1),
      dist = Math.hypot(pt.x - cote.x, pt.y - cote.y);
    if (s > cote.s + 240) plan_.d = 0;
    return to({ x: cote.x, y: cote.y, z: cote.z }, pt, clamp(2100 / Math.max(dist, 1), 11, 54), {
      k: 'side',
      cs: cote.s,
      dof: [Math.max(dist, 4), 3.2, 0],
    });
  }
  if (genre === 1) {
    const pt = atT(s + mix(17, 3, doux), 2.25 + plan_.sd * mix(6.2, 3.9, doux), mix(0.95, 2.0, doux)),
      pt2 = atT(s - mix(4, 16, doux), 2.25, 2.1);
    const dist = Math.hypot(pt2.x - pt.x, pt2.y - pt.y);
    return to(fl(pt, 0.7), pt2, mix(30, 40, doux), { k: 'chase', dof: [dist * 0.72, 5.5, 0] });
  }
  if (genre === 2) {
    const pt = atT(
        Math.max(s - 205 - 40 * doux, 1),
        2.25 + plan_.sd * (3 + 26 * doux),
        5 + 95 * doux * doux + 3 * doux,
      ),
      pt2 = atT(s - 60 + 160 * doux, 2.25, 3);
    return to(fl(pt, 3), pt2, 44, { k: 'heli' });
  }
  if (genre === 3) {
    const pt = atT(s - 50 + 30 * part, 2.25 + plan_.sd * 9, mix(48, 82, doux)),
      pt2 = atT(s - 50 + 30 * part + 1.5, 2.25, 0);
    return to(pt, pt2, 46, {
      k: 'heli',
      up: [
        pt.hx * Math.cos(0.35 * plan_.sd) - pt.hy * Math.sin(0.35 * plan_.sd),
        pt.hy * Math.cos(0.35 * plan_.sd) + pt.hx * Math.sin(0.35 * plan_.sd),
      ],
    });
  }
  if (genre === 4) {
    const pt = atT(s - mix(31, 24, part), 2.25 + plan_.sd * 2.35, 1.05),
      pt2 = atT(s + 22, 2.25 + plan_.sd * 1.55, 1.25);
    return to(pt, pt2, 58, { k: 'chase', dof: [9, 2.2, 0] });
  }
  if (genre === 5) {
    const pt = at(clamp(s + 260 - 330 * part, 1, longLigne - 1), plan_.sd * (330 + 60 * doux), 58),
      pt2 = atT(s - 85, 2.25, 2);
    return to(fl(pt, 34), pt2, mix(23, 17, doux), { k: 'heli' });
  }
  const pt = at(s + mix(24, 15, doux), 1.4, 2.6),
    pt2 = atT(s - 10, 2.25, 2);
  return to(pt, pt2, 52, { k: 'chase' });
}
function goCine(on) {
  mode = on ? 'cine' : 'chase';
  sh_ = null;
  document.body.classList.toggle('cine', on);
  if (on && !play) {
    play = true;
  }
  if (on && rate > 5) rate = 1;
  ferme();
  mark();
  resize();
}
$('xcin').onclick = () => goCine(false);
addEventListener('keydown', evt => {
  if (evt.key === 'Escape' && mode === 'cine') goCine(false);
  if (evt.key === 'c' && vI < 0 && $('dep').hidden && !/INPUT|SELECT/.test(evt.target.tagName)) goCine(mode !== 'cine');
});
$('met').onchange = evt => {
  met = +evt.target.value;
  light();
};
