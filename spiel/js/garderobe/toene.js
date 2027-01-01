/* Garderobe: Wasserrauschen und Sprühstoss, beides gerechnet */
{
  let quelle = null,
    regler = null,
    puffer = null;
  const laeuft = () => TON.ctx && TON.ctx.state === 'running',
    rausch = () => {
      if (puffer) return puffer;
      const c = TON.ctx,
        b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
        d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return (puffer = b);
    };
  GAR.rauschen = (laut) => {
    if (!laeuft()) return;
    if (!quelle) {
      if (!laut) return;
      const c = TON.ctx,
        f = c.createBiquadFilter();
      quelle = c.createBufferSource();
      regler = c.createGain();
      regler.gain.value = 0;
      quelle.buffer = rausch();
      quelle.loop = true;
      f.type = 'bandpass';
      f.frequency.value = 1900;
      f.Q.value = 0.35;
      quelle.connect(f).connect(regler).connect(c.destination);
      quelle.start();
    }
    regler.gain.setTargetAtTime(TON.an() ? laut : 0, TON.ctx.currentTime, 0.15);
  };
  GAR.pfft = () => {
    if (!laeuft() || !TON.an()) return;
    const c = TON.ctx,
      q = c.createBufferSource(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      z = c.currentTime;
    q.buffer = rausch();
    f.type = 'highpass';
    f.frequency.value = 4200;
    g.gain.setValueAtTime(0, z);
    g.gain.linearRampToValueAtTime(0.09, z + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, z + 0.28);
    q.connect(f).connect(g).connect(c.destination);
    q.start(z, Math.random());
    q.stop(z + 0.3);
  };
}
