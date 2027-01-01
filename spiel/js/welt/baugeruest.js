/* Bauteile für die Baustelle: Gerüst aus Rohren und Planken, Bauzaun, Kegel. Gleiche Teile werden zusammen gezeichnet */
const BAUSTELLE = (() => {
  const Y = V3(0, 1, 0),
    viele = (geo, mat, M) => {
      const m = new THREE.InstancedMesh(geo, mat, M.length);
      M.forEach((a, i) => m.setMatrixAt(i, a));
      m.castShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false;
      return m;
    };
  const bau = () => {
    const rohr = [],
      holz = [],
      kupplung = [],
      fuss = [];
    const q = new THREE.Quaternion(),
      R = (a, b, c, d, e, f, dick = 1) => {
        const u = V3(a, b, c),
          v = V3(d, e, f),
          l = u.distanceTo(v);
        q.setFromUnitVectors(Y, v.clone().sub(u).normalize());
        rohr.push(new THREE.Matrix4().compose(u.add(v).multiplyScalar(0.5), q.clone(), V3(dick, l, dick)));
      },
      K = (liste, x, y, z, b, h, t) => liste.push(new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion(), V3(b, h, t)));
    return {
      R,
      /* gerader Abschnitt von (x0,z0) nach (x1,z1), aussen = Richtung weg vom Haus */
      reihe: (x0, z0, x1, z1, ax, az, lagen, oben) => {
        const l = Math.hypot(x1 - x0, z1 - z0),
          n = Math.round(l / 2.5),
          tief = 0.8,
          ux = (x1 - x0) / l,
          uz = (z1 - z0) / l;
        for (let i = 0; i <= n; i++) {
          const x = x0 + ((x1 - x0) * i) / n,
            z = z0 + ((z1 - z0) * i) / n;
          R(x, 0, z, x, oben - 1.1, z);
          R(x + ax * tief, 0, z + az * tief, x + ax * tief, oben, z + az * tief);
          K(fuss, x, 0.06, z, 0.3, 0.1, 0.3);
          K(fuss, x + ax * tief, 0.06, z + az * tief, 0.3, 0.1, 0.3);
          for (const y of lagen) {
            R(x, y - 0.08, z, x + ax * tief, y - 0.08, z + az * tief);
            for (const s of [0, tief]) K(kupplung, x + ax * s, y - 0.08, z + az * s, 0.1, 0.1, 0.1);
            K(kupplung, x + ax * tief, y + 1, z + az * tief, 0.09, 0.09, 0.09);
          }
        }
        for (const y of lagen) {
          for (const s of [0, tief]) R(x0 + ax * s, y - 0.14, z0 + az * s, x1 + ax * s, y - 0.14, z1 + az * s);
          for (const h of [0.5, 1]) R(x0 + ax * tief, y + h, z0 + az * tief, x1 + ax * tief, y + h, z1 + az * tief, 0.8);
          const mx = (x0 + x1) / 2 + (ax * tief) / 2,
            mz = (z0 + z1) / 2 + (az * tief) / 2,
            quer = Math.abs(ux) > Math.abs(uz);
          for (const s of [-0.24, 0, 0.24])
            K(holz, mx + (quer ? 0 : s), y, mz + (quer ? s : 0), quer ? l : 0.22, 0.045, quer ? 0.22 : l);
          /* Bordbrett */
          K(holz, mx + ax * 0.44, y + 0.1, mz + az * 0.44, quer ? l : 0.03, 0.16, quer ? 0.03 : l);
        }
        /* Diagonale im ersten und letzten Feld */
        for (const i of [0, n - 1])
          for (let k = 0; k < lagen.length; k++) {
            const a = i / n,
              b = (i + 1) / n,
              u = k ? lagen[k - 1] : 0.1,
              p = (f) => [x0 + (x1 - x0) * f + ax * tief, z0 + (z1 - z0) * f + az * tief],
              [s, e] = k % 2 ? [p(b), p(a)] : [p(a), p(b)];
            R(s[0], u, s[1], e[0], lagen[k], e[1], 0.8);
          }
      },
      /* Treppenturm vor der Wand, Läufe im Wechsel nach links und rechts */
      treppe: (x0, x1, z, lagen) => {
        const t = 0.8;
        for (const x of [x0, x1]) for (const s of [0, t]) R(x, 0, z + s, x, lagen[lagen.length - 1] + 1.1, z + s);
        let u = 0;
        lagen.forEach((y, k) => {
          const [a, b] = k % 2 ? [x1 - 0.45, x0 + 0.5] : [x0 + 0.45, x1 - 0.5];
          for (const s of [0.12, t - 0.12]) {
            R(a, u + 0.05, z + s, b, y, z + s, 1.2);
            R(a, u + 1, z + s, b, y + 0.95, z + s, 0.8);
          }
          const n = Math.round((y - u) / 0.22);
          for (let i = 1; i < n; i++) K(holz, a + ((b - a) * i) / n, u + ((y - u) * i) / n, z + t / 2, 0.24, 0.035, 0.56);
          K(holz, k % 2 ? x0 + 0.25 : x1 - 0.25, y, z + t / 2, 0.5, 0.045, t);
          for (const s of [0, t]) R(x0, y - 0.1, z + s, x1, y - 0.1, z + s);
          R(x0, y + 1, z + t, x1, y + 1, z + t, 0.8);
          u = y;
        });
      },
      fertig: () => {
        const g = new THREE.Group();
        g.add(
          viele(cylG(0.027, 0.027, 1, 8), std('#aab2b6', { metalness: 0.75, roughness: 0.4 }), rohr),
          viele(box(1, 1, 1), std('#a8705a', { roughness: 0.85 }), holz),
          viele(box(1, 1, 1), std('#9a5b3c', { metalness: 0.4, roughness: 0.6 }), kupplung),
          viele(box(1, 1, 1), std('#8f8b82', { roughness: 0.95 }), fuss),
        );
        return g;
      },
    };
  };
  /* Bauzaun entlang von Punkten, Gitter als durchsichtiges Bild */
  const gitter = canvasTex(64, 64, (g) => {
    g.fillStyle = '#b9c0c3';
    g.fillRect(0, 0, 5, 64);
    g.fillRect(32, 0, 5, 64);
    g.fillRect(0, 0, 64, 4);
  });
  gitter.wrapS = gitter.wrapT = THREE.RepeatWrapping;
  gitter.anisotropy = 8;
  const zaun = (punkte) => {
    const b = bau(),
      g = new THREE.Group(),
      P = [],
      U = [],
      N = [];
    for (let i = 1; i < punkte.length; i++) {
      const [ax, az] = punkte[i - 1],
        [ex, ez] = punkte[i],
        l = Math.hypot(ex - ax, ez - az),
        n = Math.max(1, Math.round(l / 3.3));
      for (let k = 0; k < n; k++) {
        const p = (f) => [ax + (ex - ax) * f, az + (ez - az) * f],
          [a, c] = p((k + 0.012) / n),
          [d, e] = p((k + 0.988) / n);
        b.R(a, 0.06, c, a, 2.05, c, 1);
        b.R(d, 0.06, e, d, 2.05, e, 1);
        b.R(a, 2, c, d, 2, e, 0.9);
        b.R(a, 0.2, c, d, 0.2, e, 0.9);
        const L = l / n / 0.22;
        P.push(a, 0.2, c, d, 0.2, e, d, 2, e, a, 0.2, c, d, 2, e, a, 2, c);
        U.push(0, 0, L, 0, L, 6, 0, 0, L, 6, 0, 6);
        for (let j = 0; j < 6; j++) N.push(0, 1, 0);
      }
    }
    const m = new THREE.BufferGeometry();
    m.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    m.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
    m.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.add(
      new THREE.Mesh(
        m,
        std('#fff', { map: gitter, transparent: true, side: THREE.DoubleSide, depthWrite: false, roughness: 0.6 }),
      ),
      b.fertig(),
    );
    return g;
  };
  const kegel = () => {
    const g = new THREE.Group(),
      o = std('#e2571f', { roughness: 0.6 }),
      w = std('#f4f4f2', { roughness: 0.5 });
    g.add(mesh(box(0.36, 0.04, 0.36), o, 0, 0.02, 0), mesh(cylG(0.03, 0.13, 0.62, 20), o, 0, 0.35, 0));
    g.add(mesh(cylG(0.072, 0.095, 0.14, 20), w, 0, 0.4, 0));
    return g;
  };
  return { bau, zaun, kegel };
})();
