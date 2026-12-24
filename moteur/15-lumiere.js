// ---------- lumière ----------
let evT = 2,
  nightF = 0,
  sunI = 2,
  met = 0,
  LD = vec(0, 1, 0);
const Kd = 4.3;
function light() {
  const decl = [0.38, -0.12, -0.4][season],
    lat = 0.794,
    ha = ((hour - 12.6) / 12) * Math.PI,
    se = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha),
    haut = Math.asin(se),
    az = Math.atan2(
      -Math.cos(decl) * Math.sin(ha),
      Math.sin(decl) * Math.cos(lat) - Math.cos(decl) * Math.sin(lat) * Math.cos(ha),
    ),
    degres = haut * 57.3;
  unif.sd.value.set(Math.sin(az) * Math.cos(haut), Math.sin(haut), -Math.cos(az) * Math.cos(haut)).normalize();
  const sd = unif.sd.value,
    S3 = [sd.x, sd.y, sd.z];
  nightF = clamp((3.5 - degres) / 9, 0, 1);
  unif.night.value = nightF;
  const [optR, optM] = atmT(RE + 80, Math.max(sd.y, -0.012)),
    transm = KX.map(coef => Math.exp(-(coef * optR + KM * 1.1 * optM))),
    dim = [1, 0.72, 0.8, 0.16][met],
    vis = clamp((degres + 1) / 2.5, 0, 1);
  let av = [0, 0, 0],
    poids = 0;
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      const elev = 0.12 + i * 0.42,
        azim = j * 1.047 + 0.3,
        poids_ = Math.sin(elev) * Math.cos(elev),
        lum = atm([Math.cos(azim) * Math.cos(elev), Math.sin(elev), Math.sin(azim) * Math.cos(elev)], S3);
      for (let k = 0; k < 3; k++) av[k] += lum[k] * Kd * poids_;
      poids += poids_;
    }
  av = av.map(val => val / poids);
  const eclat = transm.map(val => val * Kd * vis),
    cv = [0.1, 0.3, 0.2, 0.75][met];
  av = av.map(
    (val, canal) =>
      mix(
        val,
        (eclat[0] * 0.3 + eclat[1] * 0.5 + eclat[2] * 0.2) * Math.max(sd.y, 0.05) * 0.24 +
          ((av[0] + av[1] + av[2]) / 3) * 0.8,
        cv,
      ) +
      [0.014, 0.018, 0.034][canal] * nightF,
  );
  const mE = Math.max(...eclat, 1e-4);
  if (degres > -1.2) {
    LD.copy(sd);
    sun.color.setRGB(eclat[0] / mE, eclat[1] / mE, eclat[2] / mE);
    sunI = mE * dim;
  } else {
    LD.set(0.42, 0.62, -0.55).normalize();
    sun.color.set('#9db8e8');
    sunI = 0.16 * nightF;
  }
  const mA = Math.max(...av, 1e-4),
    al = season === 2 ? 0.75 : 0.2,
    intens = Math.PI * mA * 1.65;
  amb.color.setRGB(av[0] / mA, av[1] / mA, av[2] / mA);
  amb.intensity = intens;
  amb.userData.i = intens;
  const gE = canal =>
    ((al * (eclat[canal] * dim * Math.max(sd.y, 0) + Math.PI * av[canal])) / intens) * [1, 0.96, 0.86][canal];
  amb.groundColor.setRGB(gE(0), gE(1), gE(2));
  SU.sI.value = Kd;
  SU.sun.value.setRGB(eclat[0] * dim, eclat[1] * dim, eclat[2] * dim);
  SU.amb.value.setRGB(...av);
  SU.cl.value.set([0.535, 0.43, 0.56, 0.25][met], SU.cl.value.y, [1, 0.95, 1, 0.8][met]);
  unif.sc.value.setRGB((eclat[0] * dim) / Math.PI, (eclat[1] * dim) / Math.PI, (eclat[2] * dim) / Math.PI);
  unif.ac.value.setRGB(...av);
  unif.sky.value.setRGB(...av);
  unif.win.value = season === 2 ? 1 : 0;
  X_.fog.value.set([1, 1.5, 1.7, 5.5][met], [0, 0, 0.0065, 0.0006][met], 0);
  sE.userData.gd.material.color.setRGB(
    (gE(0) * intens) / Math.PI,
    (gE(1) * intens) / Math.PI,
    (gE(2) * intens) / Math.PI,
  );
  matieres.tree.map = season === 2 ? TS.bare : TS.dec;
  for (const rame of [train, onc]) rame.userData.gl.emissiveIntensity = 0.02 + nightF * 0.43;
  $('hro').textContent = Math.floor(hour) + (EN ? ':' : ' h ') + String(Math.round((hour % 1) * 60)).padStart(2, '0');
  evT = clamp(
    0.4 / Math.pow((0.22 * (eclat[1] * dim * Math.max(sd.y, 0) + Math.PI * av[1])) / Math.PI + 0.012, 0.86),
    1,
    5.2,
  );
  snM.color.set(season === 2 ? 0xffffff : 0xaebccb);
  snM.opacity = season === 2 ? 0.85 : 0.4;
  bakeSky();
}
