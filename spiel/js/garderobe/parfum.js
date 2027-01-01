/* Garderobe: zwei Parfüms im Spiegelschrank, benutzen mit Sprühnebel. Flakon frei gezeichnet */
GAR.bau.push(() => {
  const S = GAR.schrank,
    { m } = GAR;
  const flakon = (d) => {
    const g = new THREE.Group(),
      L = (P, mat) => {
        const o = new THREE.Mesh(
          new THREE.LatheGeometry(
            P.map(([a, b]) => new THREE.Vector2(a, b)),
            28,
          ),
          mat,
        );
        o.castShadow = true;
        g.add(o);
        return o;
      };
    L(
      [
        [0, 0.008],
        [0.03, 0.008],
        [0.032, 0.014],
        [0.032, 0.082],
        [0, 0.084],
      ],
      std(d.saft, { roughness: 0.1, envMapIntensity: 0.9, emissive: d.saft, emissiveIntensity: 0.18 }),
    );
    L(
      [
        [0, 0],
        [0.036, 0],
        [0.04, 0.005],
        [0.04, 0.09],
        [0.034, 0.102],
        [0.017, 0.108],
        [0.016, 0.116],
        [0, 0.116],
      ],
      std('#eaf3f6', { transparent: true, opacity: 0.32, roughness: 0.02, envMapIntensity: 2, depthWrite: false }),
    ).renderOrder = 3;
    L(
      [
        [0, 0.114],
        [0.018, 0.114],
        [0.019, 0.118],
        [0.019, 0.158],
        [0.017, 0.161],
        [0, 0.161],
      ],
      std(d.kappe, { metalness: 0.95, roughness: 0.22 }),
    );
    const e = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0405, 0.0405, 0.066, 20, 1, true, -1, 2),
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        map: canvasTex(256, 208, (c, w, h) => {
          c.clearRect(0, 0, w, h);
          c.fillStyle = '#1d4f93';
          c.textAlign = 'center';
          c.font = '700 46px Georgia,serif';
          c.fillText('THE FLOW', w / 2, 62, w * 0.94);
          c.font = 'italic 32px Georgia,serif';
          c.fillText('from', w / 2, 106);
          c.font = '700 50px Georgia,serif';
          c.fillText('Züri', w / 2, 166);
        }),
      }),
    );
    e.position.y = 0.052;
    e.renderOrder = 4;
    g.add(e);
    g.scale.setScalar(1.35);
    return g;
  };
  DUEFTE.forEach((d, i) => {
    d.g = flakon(d);
    d.platz = V3(S.x - 0.16 + i * 0.32, S.brett, S.z);
    d.g.position.copy(d.platz);
    bad.add(d.g);
  });
  /* Nebel */
  const N = 70,
    punkt = canvasTex(32, 32, (g) => {
      const q = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      q.addColorStop(0, 'rgba(255,255,255,.9)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 32, 32);
    }),
    geo = new THREE.BufferGeometry(),
    ort = new Float32Array(N * 3),
    tempo = Array.from({ length: N }, () => V3(0, 0, 0));
  geo.setAttribute('position', new THREE.BufferAttribute(ort, 3));
  const nebelM = new THREE.PointsMaterial({
      map: punkt,
      size: 0.05,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      color: '#fff3e2',
    }),
    nebel = new THREE.Points(geo, nebelM);
  nebel.frustumCulled = false;
  nebel.visible = false;
  nebel.renderOrder = 5;
  bad.add(nebel);
  const stoss = (von, nach) => {
    for (let i = 0; i < N; i++) {
      von.toArray(ort, i * 3);
      tempo[i]
        .subVectors(nach, von)
        .normalize()
        .multiplyScalar(0.35 + Math.random() * 0.75)
        .add(V3((Math.random() - 0.5) * 0.4, (Math.random() - 0.35) * 0.4, (Math.random() - 0.5) * 0.4));
    }
    nebelM.opacity = 0.95;
    nebel.visible = true;
    GAR.pfft();
  };
  /* Lage des Griffs der linken Hand in der Welt, gleich gerechnet wie bei der Trinkflasche */
  const griff = () => {
    const H = HAND[me.cfg.sex],
      [hd, hi] = H.vL.map((x) => V3(...x)),
      up = V3(0, 0, 0).crossVectors(hd, hi).negate().normalize(),
      k = me.hoehe / 1.72;
    let b = null;
    me.root.traverse((o) => o.isBone && o.name === 'wrist.L' && (b = o));
    b.updateWorldMatrix(true, false);
    const p = hd
        .clone()
        .multiplyScalar(H.l - 0.016 * k)
        .addScaledVector(hi, 0.034 + 0.011 * k)
        .addScaledVector(up, 0.004),
      q = new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(V3(0, 0, 0).crossVectors(up, hi).normalize(), up, hi),
      );
    return { p: b.localToWorld(p), q: b.getWorldQuaternion(new THREE.Quaternion()).multiply(q) };
  };
  /* hält man gerade die Trinkflasche, verschwindet sie so lange */
  const trinkflasche = (an) => me.root.traverse((o) => o.userData.fl && (o.visible = an));
  GAR.duft = null; // { d, z } solange gesprüht wird
  GAR.benutzen = (id) => {
    if (GAR.duft || GAR.schrank.auf < 0.5) return;
    if (save.sex === 'k') {
      GAR.gesicht = 4;
      GAR.kindWillNicht('Nein! Das Parfüm will ich nicht ausprobieren!');
      return;
    }
    trinkflasche(false);
    GAR.duft = { d: DUEFTE.find((d) => d.id === id), z: 0, n: 0 };
    vel = 0;
    $('card').hidden = true;
  };
  /* nach me.animate aufrufen, der Arm folgt dann dem Ziel */
  GAR.sprueh = (dt) => {
    if (nebel.visible) {
      for (let i = 0; i < N; i++) {
        tempo[i].multiplyScalar(Math.exp(-dt * 4));
        ort[i * 3] += tempo[i].x * dt;
        ort[i * 3 + 1] += tempo[i].y * dt;
        ort[i * 3 + 2] += tempo[i].z * dt;
      }
      geo.attributes.position.needsUpdate = true;
      nebelM.opacity -= dt * 0.55;
      if (nebelM.opacity <= 0) nebel.visible = false;
    }
    const s = GAR.duft;
    if (!s) return;
    s.z += dt;
    const w = ss(0.1, 0.75, s.z) * (1 - ss(2.5, 3.1, s.z)),
      q = me.root.getWorldQuaternion(new THREE.Quaternion()),
      r = (x, y, z) => V3(x, y, z).applyQuaternion(q),
      k_ = me.hoehe / 1.72,
      hals = me.ort('mund').add(r(0.01, -0.105 * k_, -0.03)),
      /* Finger nach vorne, Handfläche zur Mitte: so steht der Flakon aufrecht in der geschlossenen Hand */
      hd = r(-0.3, 0.2, 0.93),
      hp = r(-0.95, 0, -0.31),
      mitte = hals.clone().add(r(0.075, -0.075 * k_, 0.15 * k_)),
      ziel = mitte
        .clone()
        .addScaledVector(hd, -0.062 * k_)
        .addScaledVector(hp, -0.045 * k_);
    me.cfg.geste = { w: 1, hand: { halt: ss(0.3, 0.6, s.z) * (1 - ss(2.8, 3.1, s.z)) }, head: [-0.05 * w, 0.16 * w, 0.1 * w] };
    me.greifArm('L', { ziel, hd, hp, w, pol: V3(0.6, -1, -0.05) });
    /* Flakon sitzt genau im Griff, Achse zur Daumenseite, Etikett von der Handfläche weg */
    const g = griff();
    /* Etikett zur Kamera drehen */
    g.q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), 0.55));
    const hoch = V3(0, 1, 0).applyQuaternion(g.q),
      k = ss(0.35, 0.75, s.z) * (1 - ss(2.55, 2.95, s.z)),
      gr = 1.35 - 0.5 * k;
    s.d.g.scale.setScalar(gr);
    s.d.g.position.lerpVectors(s.d.platz, g.p.clone().addScaledVector(hoch, -0.058 * gr), k);
    s.d.g.quaternion.identity().slerp(g.q, k);
    if ((s.n === 0 && s.z > 1.05) || (s.n === 1 && s.z > 1.6)) {
      s.n++;
      stoss(s.d.g.position.clone().addScaledVector(hoch, 0.15 * gr), hals);
    }
    if (s.z > 3.2) {
      me.cfg.geste = null;
      trinkflasche(true);
      s.d.g.position.copy(s.d.platz);
      s.d.g.scale.setScalar(1.35);
      s.d.g.quaternion.identity();
      GAR.duft = null;
      GAR.gesicht = 4;
      GAR.sag('Ahh, jetzt rieche ich nicht mehr nach Neopren und Tauchen!', 6);
      karte = null;
    }
  };
});
