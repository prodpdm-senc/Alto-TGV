// ---------- bandeau ----------
const stc = $('sc');
let sbg = null;
function strip() {
  const larg = stc.clientWidth,
    haut = stc.clientHeight,
    dpr = Math.min(devicePixelRatio || 1, 2);
  if (!larg) return;
  stc.width = larg * dpr;
  stc.height = haut * dpr;
  sbg = document.createElement('canvas');
  sbg.width = larg * dpr;
  sbg.height = haut * dpr;
  const ctx = sbg.getContext('2d');
  ctx.scale(dpr, dpr);
  {
    const y = 12,
      versX = s => 10 + (s / longLigne) * (larg - 20);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffffff4d';
    ctx.beginPath();
    ctx.moveTo(10, y);
    ctx.lineTo(larg - 10, y);
    ctx.stroke();
    ctx.font = '13px Overpass,sans-serif';
    for (const [s, sGare, align] of [
      [0, LGN.gares[0], 'left'],
      ...GI.map(g => [(LS + LE) / 2 + g.dg, g.nom, 'left']),
      [longLigne, LGN.gares.at(-1), 'right'],
    ]) {
      ctx.fillStyle = '#f6f4ee';
      ctx.beginPath();
      ctx.arc(versX(s), y, 4.5, 0, 7);
      ctx.fill();
      if (s && s < longLigne && larg < 760) continue;
      ctx.fillStyle = '#b9c2c4';
      ctx.textAlign = align;
      ctx.fillText(sGare, align === 'right' ? larg : versX(s), haut - 3);
    }
    return;
  }
}
function drawStrip() {
  if (!sbg) return;
  const ctx = stc.getContext('2d'),
    dpr = stc.width / stc.clientWidth;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, stc.width, stc.height);
  ctx.drawImage(sbg, 0, 0);
  ctx.scale(dpr, dpr);
  {
    const larg = stc.clientWidth,
      versX = s => 10 + (s / longLigne) * (larg - 20);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(versX(DIR > 0 ? 0 : longLigne), 12);
    ctx.lineTo(versX(cur.s), 12);
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.strokeStyle = '#12262c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(versX(cur.s), 12, 8, 0, 7);
    ctx.fill();
    ctx.stroke();
    return;
  }
}
let gare = 0;
const tDep = () => (gare === 1 && op.stop ? marche.tl + marche.dw - 4 : 0); // heure du départ choisi
const seek = s => {
  temps = tAt(marche, avi(PS(clamp(s, 1, longLigne - 1))));
  if (temps < T0) T0 = 0;
  oncS = -1e9;
};
{
  const st = $('strip'),
    vise = evt => {
      const cadre = st.getBoundingClientRect();
      const bord = 10;
      seek(clamp((evt.clientX - cadre.left - bord) / (cadre.width - 2 * bord), 0, 1) * longLigne);
    };
  st.onpointerdown = evt => {
    st.setPointerCapture(evt.pointerId);
    vise(evt);
  };
  st.onpointermove = evt => {
    if (evt.buttons) vise(evt);
  };
}
new ResizeObserver(() => {
  strip();
  drawStrip();
}).observe($('strip'));
