/* Garderobe: Oberflächen. Schiefer und Platten sind gerechnet */
GAR.bau.push(() => {
  const n = SCHONEN.klein ? 256 : 512;
  const schiefer = (u, v, o = 0) => {
    const w = fbm(u * 3 + o, v * 3 + o, 3, 3),
      a = fbm(u * 5 + w * 2.2, v * 5 + w * 1.3, 5, 5),
      ader = Math.pow(1 - Math.abs(fbm(u * 4 + w * 1.6 + 7, v * 4 - w * 1.2 + 3, 4, 4) * 2 - 1), 26),
      k = clamp((a - 0.28) * 1.75),
      c = mx([50, 46, 43], [128, 119, 110], k),
      r = fbm(u * 3 + 11, v * 3 + 5, 3, 3);
    return [c[0] + ader * 34 + r * 12, c[1] + ader * 31 + r * 6, c[2] + ader * 28];
  };
  const wand = pix(n, (u, v) => schiefer(u, v)),
    /* vier Platten zu 1.2 x 0.6 m auf 2.4 x 1.2 m */
    platten = pix(n, (u, v) => {
      const r = Math.floor(v * 4),
        x = (u * 2 + (r % 2) * 0.5) % 2,
        f = x % 1,
        e = (v * 4) % 1,
        h = hash(Math.floor(x) + 3, r + 1);
      if (f < 0.006 || f > 0.994 || e < 0.012 || e > 0.988) return [30, 26, 23];
      const c = schiefer(u, v, Math.floor(h * 9));
      return c.map((q) => q * (0.72 + h * 0.3));
    });
  const m = (o, s, quer) => {
    const q = std(o.color || '#fff', { envMapIntensity: 0.35, ...o });
    q.userData = { s, quer };
    return q;
  };
  GAR.m = {
    wand: m({ map: wand, normalMap: FELSN, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.62 }, 0.4),
    tuer: m({ color: '#b9aca0', map: wand, roughness: 0.5 }, 0.55),
    boden: m({ map: platten, roughness: 0.3, metalness: 0.05, envMapIntensity: 0.16 }, 1 / 2.4),
    decke: m({ color: '#c2b29f', map: PUTZ, roughness: 0.95 }, 0.5),
    teak: m({ map: HOLZ([104, 56, 30], [176, 106, 62], 5), roughness: 0.5 }, 0.8, true),
    fuge: m({ color: '#0d0b0a', roughness: 0.9 }, 1),
    metall: m({ color: '#a59788', metalness: 0.9, roughness: 0.28, envMapIntensity: 1 }, 1),
    messing: m({ color: '#b98a4a', metalness: 0.9, roughness: 0.3, envMapIntensity: 1 }, 1),
    topf: m({ color: '#2b2725', map: PUTZ, roughness: 0.55 }, 1),
    erde: m({ color: '#1c130d', roughness: 1 }, 1),
    tuch: m({ color: '#a8937b', normalMap: KORN, roughness: 1 }, 5),
    polster: m({ color: '#cbbfae', normalMap: KORN, roughness: 1 }, 4),
    keramik: m({ color: '#efe9df', roughness: 0.18, envMapIntensity: 0.9 }, 1),
    flasche: m({ color: '#2a1a10', roughness: 0.15, envMapIntensity: 1 }, 1),
    etikett: m({ color: '#d9cfbf', roughness: 0.9 }, 1),
    matte: m({ color: '#37302b', normalMap: KORN, roughness: 1 }, 3),
    led: new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc88f').multiplyScalar(2.3) }),
    nische: new THREE.MeshBasicMaterial({ color: new THREE.Color('#c9793a').multiplyScalar(0.85) }),
    glas: std('#dfeae6', {
      transparent: true,
      opacity: 0.12,
      roughness: 0.03,
      envMapIntensity: 1.6,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  };
  /* Lichtschein auf Wand und Boden: heller Rand, der ausläuft */
  const verlauf = canvasTex(8, 128, (g, w, h) => {
    const q = g.createLinearGradient(0, 0, 0, h);
    q.addColorStop(0, '#fff');
    q.addColorStop(0.25, '#777');
    q.addColorStop(0.6, '#1e1e1e');
    q.addColorStop(1, '#000');
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
  });
  GAR.schein = (w, h, x, y, z, rx = 0, ry = 0, rz = 0, st = 0.5) => {
    const q = GAR.einzeln(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map: verlauf,
        color: new THREE.Color('#ffab63').multiplyScalar(st),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      x,
      y,
      z,
    );
    q.rotation.order = 'YXZ';
    q.rotation.set(rx, ry, rz);
    return q;
  };
});
