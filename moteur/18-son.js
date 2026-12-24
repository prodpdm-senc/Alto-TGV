// ---------- son ----------
let au = null;
$('snd').onchange = evt => {
  if (evt.target.checked && !au) {
    const audio = new (window.AudioContext || webkitAudioContext)(),
      tampon = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
      ech = tampon.getChannelData(0);
    let dernier = 0;
    for (let i = 0; i < ech.length; i++) {
      dernier = (dernier + 0.03 * (Math.random() * 2 - 1)) / 1.03;
      ech[i] = dernier * 4;
    }
    const mkS = (type, acuite) => {
      const s = audio.createBufferSource();
      s.buffer = tampon;
      s.loop = true;
      const filtre = audio.createBiquadFilter();
      filtre.type = type;
      filtre.Q.value = acuite;
      const gain = audio.createGain();
      gain.gain.value = 0;
      s.connect(filtre).connect(gain).connect(audio.destination);
      s.start();
      return { f: filtre, g: gain };
    };
    au = { a: audio, lo: mkS('lowpass', 0.7), hi: mkS('bandpass', 0.8) };
  }
  if (au) evt.target.checked ? au.a.resume() : au.a.suspend();
};
function sound(vitesse, tun) {
  if (!au) return;
  const maintenant = au.a.currentTime,
    part = play ? vitesse / 89 : 0;
  au.lo.f.frequency.setTargetAtTime(90 + part * 260, maintenant, 0.2);
  au.lo.g.gain.setTargetAtTime(part * 0.5 * (tun ? 1.7 : 1), maintenant, 0.2);
  au.hi.f.frequency.setTargetAtTime(400 + part * 1500, maintenant, 0.2);
  au.hi.g.gain.setTargetAtTime(part * part * 0.55 * (tun ? 1.8 : 1), maintenant, 0.2);
}
