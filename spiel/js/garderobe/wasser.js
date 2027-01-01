/* Wasser auf dem Körper: Strahlen treffen die Figur, spritzen ab, Tropfen laufen der Haut entlang und fallen unten ab.
   Dafür wird die stehende Figur einmal vermessen: Höhenkarte für die Treffer, Netz mit dem Gefälle für die Tropfen */
const WASSER = { f: null, karte: null, netz: null, uhr: 0 };
GAR.bau.push(() => {
  const viel = SCHONEN.klein ? 0.55 : 1,
    N1 = Math.round(260 * viel), // Strahlen
    N2 = Math.round(230 * viel), // laufende Tropfen
    N3 = Math.round(320 * viel), // Spritzer
    R0 = 0.235, // Radius der Brause
    OBEN = 2.32,
    BODEN = 0.045,
    Z = 0.025, // Zelle der Höhenkarte
    G = 28, // Zellen vom Zentrum bis zum Rand
    o = new THREE.Object3D(),
    HOCH = V3(0, 1, 0),
    v = V3(0, 0, 0),
    w = V3(0, 0, 0),
    r = () => Math.random();
  const inst = (geo, mat, n) => {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.frustumCulled = false;
    m.visible = false;
    bad.add(m);
    return m;
  };
  const strahlM = inst(
      box(0.0032, 1, 0.0032),
      new THREE.MeshBasicMaterial({ color: '#fff4e4', transparent: true, opacity: 0.6, depthWrite: false }),
      N1,
    ),
    /* Tropfen mit Schweif: unten rund, oben dünn */
    tropfM = inst(
      new THREE.LatheGeometry(
        [
          [0, -0.5],
          [0.55, -0.44],
          [0.95, -0.3],
          [1, -0.16],
          [0.72, 0.02],
          [0.4, 0.2],
          [0.2, 0.38],
          [0, 0.5],
        ].map(([a, b]) => new THREE.Vector2(a, b)),
        8,
      ),
      std('#ffffff', {
        transparent: true,
        opacity: 0.5,
        roughness: 0.03,
        metalness: 0.15,
        envMapIntensity: 3.2,
        depthWrite: false,
      }),
      N2,
    );
  strahlM.renderOrder = 4;
  tropfM.renderOrder = 3;
  const sg = new THREE.BufferGeometry(),
    sp = new Float32Array(N3 * 3).fill(-9);
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const spritz = new THREE.Points(
    sg,
    new THREE.PointsMaterial({
      size: 0.013,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      color: '#fff6ea',
      map: canvasTex(32, 32, (g) => {
        const q = g.createRadialGradient(16, 16, 2, 16, 16, 15);
        q.addColorStop(0, '#fff');
        q.addColorStop(0.5, 'rgba(255,255,255,.75)');
        q.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = q;
        g.fillRect(0, 0, 32, 32);
      }),
    }),
  );
  spritz.frustumCulled = false;
  spritz.visible = false;
  spritz.renderOrder = 5;
  bad.add(spritz);
  /* Dampf */
  const dampfT = canvasTex(64, 64, (g) => {
      const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, 'rgba(255,240,222,.55)');
      q.addColorStop(1, 'rgba(255,240,222,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 64, 64);
    }),
    dampf = Array.from({ length: 9 }, () => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dampfT, transparent: true, opacity: 0, depthWrite: false }));
      s.visible = false;
      s.u = r();
      bad.add(s);
      return s;
    });

  const S = Array.from({ length: N1 }, () => ({ x: 0, z: 0, y: OBEN, h: 0, z0: r() * 0.5, t: 0 })),
    T = Array.from({ length: N2 }, () => ({ an: false, warte: r() * 1.5 })),
    K = Array.from({ length: N3 }, () => ({ an: false, v: V3(0, 0, 0), boden: false }));
  let ki = 0;
  const stoss = (x, y, z, vx, vy, vz, boden) => {
    const k = K[(ki = (ki + 1) % N3)];
    k.an = true;
    k.v.set(vx, vy, vz);
    k.boden = !!boden;
    sp[ki * 3] = x;
    sp[ki * 3 + 1] = y;
    sp[ki * 3 + 2] = z;
  };

  /* gleiche Punkte verschweissen und Nachbarn sammeln, einmal je Netz */
  const gemerkt = new WeakMap(),
    nachbarn = (g) => {
      let q = gemerkt.get(g);
      if (q && q.index === g.index) return q;
      const P = g.attributes.position,
        I = g.index,
        M = new Map(),
        rep = new Int32Array(P.count).fill(-1),
        nb = new Map();
      const punkt = (i) => {
          if (rep[i] >= 0) return rep[i];
          const k = Math.round(P.getX(i) * 5000) + '_' + Math.round(P.getY(i) * 5000) + '_' + Math.round(P.getZ(i) * 5000),
            j = M.get(k);
          if (j === undefined) M.set(k, i);
          return (rep[i] = j === undefined ? i : j);
        },
        kante = (a, b) => {
          let s = nb.get(a);
          if (!s) nb.set(a, (s = new Set()));
          s.add(b);
        };
      const ecken = [];
      for (let i = 0; i < I.count; i += 3) {
        const a = punkt(I.getX(i)),
          b = punkt(I.getX(i + 1)),
          c = punkt(I.getX(i + 2));
        ecken.push(a, b, c);
        (kante(a, b), kante(b, a), kante(b, c), kante(c, b), kante(a, c), kante(c, a));
      }
      q = { index: I, nb, ecken };
      gemerkt.set(g, q);
      return q;
    };
  const ort = (m, i, z) => {
    z.fromBufferAttribute(m.geometry.attributes.position, i);
    m.boneTransform(i, z);
    return z.applyMatrix4(m.matrixWorld);
  };
  /* stehende Figur vermessen */
  const vermessen = (f, mx, mz) => {
    const n = G * 2 + 1,
      H = new Float32Array(n * n).fill(BODEN),
      start = [],
      netze = [];
    let top = 0;
    const karte = (p) => {
      const a = Math.round((p.x - mx) / Z) + G,
        b = Math.round((p.z - mz) / Z) + G;
      if (a < 0 || b < 0 || a >= n || b >= n) return;
      if (p.y > H[b * n + a]) H[b * n + a] = p.y;
      if (p.y > top) top = p.y;
    };
    f.root.updateMatrixWorld(true);
    f.root.traverseVisible((m) => {
      if (!m.isMesh || !m.geometry.attributes.position) return;
      const P = m.geometry.attributes.position;
      if (!m.isSkinnedMesh) {
        for (let i = 0; i < P.count; i++) karte(v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld));
        return;
      }
      if (!m.geometry.index) return;
      const q = nachbarn(m.geometry),
        pos_ = new Map(),
        nor = new Map();
      for (const i of q.nb.keys()) {
        const p = ort(m, i, V3(0, 0, 0));
        pos_.set(i, p);
        nor.set(i, V3(0, 0, 0));
        karte(p);
      }
      const e1 = V3(0, 0, 0),
        e2 = V3(0, 0, 0);
      for (let i = 0; i < q.ecken.length; i += 3) {
        const [a, b, c] = [q.ecken[i], q.ecken[i + 1], q.ecken[i + 2]];
        e1.subVectors(pos_.get(b), pos_.get(a));
        e2.subVectors(pos_.get(c), pos_.get(a));
        e1.cross(e2);
        nor.get(a).add(e1);
        nor.get(b).add(e1);
        nor.get(c).add(e1);
      }
      const ab = new Map();
      for (const [i, s] of q.nb) {
        const p = pos_.get(i);
        nor.get(i).normalize();
        /* die zwei steilsten Wege nach unten */
        const l = [];
        for (const j of s) {
          const z = pos_.get(j),
            d = z.distanceTo(p),
            g = (p.y - z.y) / (d || 1);
          if (g > 0.12) l.push([g, j]);
        }
        l.sort((a, b) => b[0] - a[0]);
        ab.set(
          i,
          l.slice(0, 2).map((x) => x[1]),
        );
      }
      const N = netze.push({ m, nor, ab }) - 1;
      for (const [i, p] of pos_) start.push([N, i, p.x - mx, p.y, p.z - mz, nor.get(i).y]);
    });
    /* Lücken der Karte mit dem höchsten Nachbarn füllen */
    const F = H.slice();
    for (let b = 1; b < n - 1; b++)
      for (let a = 1; a < n - 1; a++) {
        let h = H[b * n + a];
        if (h > BODEN + 0.01) continue;
        let k = 0;
        for (const d of [-1, 1, -n, n]) if (H[b * n + a + d] > BODEN + 0.3) (k++, (h = Math.max(h, H[b * n + a + d])));
        if (k >= 2) F[b * n + a] = h;
      }
    WASSER.karte = { F, n, mx, mz, top };
    /* wo Wasser auftrifft: oben liegende Stellen unter der Brause, dazu Gesicht und Nacken unter dem Haar */
    const hoehe = (x, z) => F[(Math.round(z / Z) + G) * n + Math.round(x / Z) + G] || 0;
    WASSER.netz = {
      netze,
      start: start.filter(([, , x, y, z, ny]) => {
        const d = Math.hypot(x, z);
        if (d > R0 + 0.06 || y < 0.6) return false;
        return (ny > 0.1 && y > hoehe(x, z) - 0.05) || (y > top - 0.2 && y < top - 0.05 && ny > -0.5);
      }),
    };
    for (const k of T) k.an = false;
    /* nasse Haut glänzt */
    f.root.traverse((m) => {
      if (m.isSkinnedMesh && m.userData.eigen && !m.userData.nass) {
        m.userData.nass = true;
        m.material.roughness = 0.2;
        m.material.envMapIntensity = 1.5;
      }
    });
  };
  const treffer = (x, z, f) => {
    const k = WASSER.karte;
    if (k) {
      const a = Math.round((x - k.mx) / Z) + G,
        b = Math.round((z - k.mz) / Z) + G;
      return a < 0 || b < 0 || a >= k.n || b >= k.n ? BODEN : k.F[b * k.n + a];
    }
    /* in Bewegung genügen Kopf und Schultern */
    const d = Math.hypot(x - f.root.position.x, z - f.root.position.z);
    return d < 0.1 ? f.hoehe : d < 0.2 ? f.hoehe - 0.3 : BODEN;
  };
  /* wer duscht gerade: du selbst oder der nächste Mitspieler */
  const wer = () => {
    for (const d of GAR.duschen) if (Math.hypot(pos.x - d.x, pos.z - d.z) < 0.6) return [me, d];
    for (const p of window.MP?.andere?.values() || [])
      if (p.f && p.f.root.parent === bad && p.f.root.visible)
        for (const d of GAR.duschen) if (Math.hypot(p.f.root.position.x - d.x, p.f.root.position.z - d.z) < 0.6) return [p.f, d];
    return [null, null];
  };
  const alt = V3(0, 0, 0);
  let altH = 0;
  GAR.tick.push((dt) => {
    const [f, d] = wer(),
      an = !!f;
    for (const q of GAR.duschen) q.echt = q === d;
    strahlM.visible = tropfM.visible = spritz.visible = an;
    for (const s of dampf) s.visible = an;
    if (!an) {
      WASSER.f = WASSER.karte = WASSER.netz = null;
      WASSER.uhr = 0;
      return;
    }
    const P = f.root.position,
      geht = alt.distanceTo(P) > dt * 0.1 || Math.abs(wrap(f.root.rotation.y - altH)) > dt * 0.25 || WASSER.f !== f;
    alt.copy(P);
    altH = f.root.rotation.y;
    WASSER.f = f;
    if (geht) {
      WASSER.uhr = 0;
      WASSER.karte = WASSER.netz = null;
    } else if (!WASSER.karte && (WASSER.uhr += dt) > 0.15) vermessen(f, d.x, d.z);

    /* Strahlen */
    S.forEach((s, i) => {
      s.t += dt;
      if (s.t > s.z0) {
        const u = s.t - s.z0,
          y = OBEN - 1.5 * u - 4.9 * u * u;
        if (!s.h) {
          const a = r() * 6.283,
            q = Math.sqrt(r()) * R0;
          s.x = d.x + Math.cos(a) * q;
          s.z = d.z + Math.sin(a) * q;
          s.h = treffer(s.x, s.z, f);
        }
        if (y <= s.h) {
          const boden = s.h <= BODEN + 0.02,
            m = boden ? 1 : r() < 0.75 ? 2 : 1;
          for (let k = 0; k < m; k++) {
            /* vom Körper weg, am Boden nach allen Seiten */
            const a = boden ? r() * 6.283 : Math.atan2(s.z - P.z, s.x - P.x) + (r() - 0.5) * 2,
              q = (boden ? 0.25 : 0.35) + r() * 0.6;
            stoss(s.x, s.h + 0.006, s.z, Math.cos(a) * q, 0.45 + r() * (boden ? 0.7 : 0.9), Math.sin(a) * q, boden);
          }
          s.t = 0;
          s.z0 = r() * 0.12;
          s.h = 0;
          o.scale.setScalar(0);
        } else {
          const l = Math.min((1.5 + 9.8 * u) * 0.021, OBEN - y);
          o.position.set(s.x, Math.max(y, s.h) + l / 2, s.z);
          o.scale.set(1, l, 1);
        }
      } else o.scale.setScalar(0);
      o.quaternion.identity();
      o.updateMatrix();
      strahlM.setMatrixAt(i, o.matrix);
    });
    strahlM.instanceMatrix.needsUpdate = true;

    /* Tropfen auf der Haut */
    const netz = WASSER.netz;
    T.forEach((k, i) => {
      if (netz && !k.an && (k.warte -= dt) < 0 && netz.start.length) {
        const q = netz.start[(r() * netz.start.length) | 0];
        Object.assign(k, {
          an: true,
          n: q[0],
          a: q[1],
          b: -1,
          u: 0,
          v: 0.12 + r() * 0.3,
          d: 0.0017 + r() * 0.0024,
          ph: r() * 9,
          alter: 0,
        });
      }
      o.scale.setScalar(0);
      if (k.an && netz) {
        const q = netz.netze[k.n];
        if (k.b < 0) {
          const l = q.ab.get(k.a);
          if (l && l.length) {
            k.b = l[l.length > 1 && r() < 0.3 ? 1 : 0];
            k.l = Math.max(0.002, ort(q.m, k.a, v).distanceTo(ort(q.m, k.b, w)));
          } else {
            /* tiefste Stelle: Finger, Kinn, Saum. Hier fällt der Tropfen ab */
            ort(q.m, k.a, v);
            if (r() < 0.8) stoss(v.x, v.y - 0.004, v.z, 0, -0.05, 0, false);
            k.an = false;
            k.warte = r() * 0.5;
          }
        }
        if (k.an) {
          k.alter += dt;
          /* mal stocken, mal rinnen */
          const eile = k.v * (0.35 + 1.1 * Math.max(0, Math.sin(t * 2.3 + k.ph) + 0.45));
          k.u += (eile * dt) / k.l;
          ort(q.m, k.a, v);
          ort(q.m, k.b, w);
          const na = q.nor.get(k.a),
            nb = q.nor.get(k.b),
            u = Math.min(1, k.u);
          o.up.copy(HOCH);
          o.position.lerpVectors(v, w, u);
          o.position.x += (na.x + (nb.x - na.x) * u) * 0.0022;
          o.position.y += (na.y + (nb.y - na.y) * u) * 0.0022;
          o.position.z += (na.z + (nb.z - na.z) * u) * 0.0022;
          /* längs der Laufrichtung, Schweif oben */
          v.sub(w).normalize();
          if (!k.r) k.r = V3(0, 1, 0);
          k.r.lerp(v, 1 - Math.exp(-dt * 9)).normalize();
          o.quaternion.setFromUnitVectors(HOCH, k.r);
          const ein = Math.min(1, k.alter * 5);
          o.scale.set(k.d * ein, (0.011 + eile * 0.07) * ein, k.d * ein);
          if (k.u >= 1) {
            k.a = k.b;
            k.b = -1;
            k.u = 0;
          }
        }
      }
      o.updateMatrix();
      tropfM.setMatrixAt(i, o.matrix);
    });
    tropfM.instanceMatrix.needsUpdate = true;

    /* Spritzer und fallende Tropfen */
    K.forEach((k, i) => {
      if (!k.an) return;
      k.v.y -= 9.8 * dt;
      sp[i * 3] += k.v.x * dt;
      sp[i * 3 + 1] += k.v.y * dt;
      sp[i * 3 + 2] += k.v.z * dt;
      if (sp[i * 3 + 1] < BODEN) {
        k.an = false;
        sp[i * 3 + 1] = -9;
      }
    });
    sg.attributes.position.needsUpdate = true;

    dampf.forEach((s, i) => {
      s.u += dt * 0.13;
      if (s.u > 1) s.u -= 1;
      const a = i * 2.4 + t * 0.1;
      s.position.set(d.x + Math.cos(a) * 0.4, 0.3 + s.u * 2.1, d.z + Math.sin(a) * 0.4);
      s.scale.setScalar(0.7 + s.u * 0.8);
      s.material.opacity = 0.17 * Math.sin(s.u * Math.PI);
    });
  });
});
