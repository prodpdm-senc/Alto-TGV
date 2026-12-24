// ---------- caméra : gestes ----------
{
  const ps = new Map();
  let pd = 0;
  const zm = z => clamp(z, mode === 'chase' ? 0.05 : 0.35, 3);
  cv.onpointerdown = evt => {
    cv.setPointerCapture(evt.pointerId);
    ps.set(evt.pointerId, [evt.clientX, evt.clientY]);
  };
  cv.onpointerup = cv.onpointercancel = evt => {
    ps.delete(evt.pointerId);
    pd = 0;
  };
  cv.onpointermove = evt => {
    const doigt = ps.get(evt.pointerId);
    if (!doigt) return;
    const dx = evt.clientX - doigt[0],
      dy = evt.clientY - doigt[1];
    ps.set(evt.pointerId, [evt.clientX, evt.clientY]);
    if (ps.size === 2) {
      const [d1, d2] = [...ps.values()],
        dist = Math.hypot(d1[0] - d2[0], d1[1] - d2[1]);
      if (pd) zoom = zm((zoom * pd) / dist);
      pd = dist;
    } else {
      yaw += dx * 0.005;
      pit = clamp(pit + dy * 0.004, -0.5, 1.1);
    }
  };
  cv.addEventListener(
    'wheel',
    evt => {
      evt.preventDefault();
      zoom = zm(zoom * Math.exp(evt.deltaY * 0.001));
    },
    { passive: false },
  );
}
