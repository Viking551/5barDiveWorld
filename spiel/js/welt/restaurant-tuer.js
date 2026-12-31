/* Tür vom Restaurant: Rahmen, Füllungen, Griff und das Schild «Heute geschlossen». Vorne ist -z, Mitte der Tür bei x = 0 */
{
  const g = RESTAURANT.g,
    holz = std('#5f3524', { map: HOLZT, roughness: 0.7 }),
    dunkel = std('#43241a', { roughness: 0.75 }),
    messing = std('#c2a05a', { metalness: 0.9, roughness: 0.28 }),
    stein = std('#a89d88', { roughness: 0.95 }),
    Z = -4.55,
    dazu = (geo, mat, x, y, z) => {
      const m = mesh(geo, mat, x, y, z);
      g.add(m);
      return m;
    };
  dazu(box(1.3, 2.36, 0.12), holz, 0, 1.36, Z);
  for (const s of [-1, 1]) dazu(box(0.12, 2.5, 0.2), dunkel, s * 0.7, 1.4, Z);
  dazu(box(1.52, 0.13, 0.2), dunkel, 0, 2.6, Z);
  dazu(box(1.7, 0.1, 0.46), stein, 0, 0.11, Z - 0.12);
  /* Füllungen: vertieft mit Leiste rundum */
  for (const [y, h] of [
    [0.68, 0.62],
    [1.82, 1.12],
  ]) {
    dazu(box(0.92, h, 0.02), dunkel, 0, y, Z - 0.06);
    dazu(box(0.8, h - 0.12, 0.03), holz, 0, y, Z - 0.065);
  }
  /* Langschild, Drücker und Schloss (von vorne gesehen rechts) */
  const gx = -0.555;
  dazu(box(0.055, 0.27, 0.014), messing, gx, 1.17, Z - 0.068);
  const hals = dazu(cylG(0.013, 0.013, 0.07, 14), messing, gx, 1.22, Z - 0.1);
  hals.rotation.x = Math.PI / 2;
  const griff = dazu(cap(0.013, 0.13, 6, 14), messing, gx + 0.065, 1.22, Z - 0.135);
  griff.rotation.z = Math.PI / 2;
  const loch = dazu(cylG(0.012, 0.012, 0.006, 14), dunkel, gx, 1.1, Z - 0.076);
  loch.rotation.x = Math.PI / 2;
  /* Schild an einer Schnur */
  const B = 0.62,
    H = 0.36,
    sy = 1.76,
    vorn = Z - 0.105;
  dazu(box(B, H, 0.016), std('#efe6d2', { roughness: 0.8 }), 0, sy, vorn + 0.01);
  const schild = new THREE.Mesh(
    new THREE.PlaneGeometry(B, H),
    std('#fff', {
      roughness: 0.8,
      map: canvasTex(1024, 594, (c, w, h) => {
        c.fillStyle = '#f3ead7';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#7c2029';
        c.lineWidth = 16;
        c.strokeRect(34, 34, w - 68, h - 68);
        c.fillStyle = '#7c2029';
        c.textAlign = 'center';
        c.font = '700 150px Georgia, serif';
        c.fillText('Heute', w / 2, 270);
        c.font = '700 142px Georgia, serif';
        c.fillText('geschlossen', w / 2, 440, w - 130);
      }),
    }),
  );
  schild.position.set(0, sy, vorn);
  schild.rotation.y = Math.PI;
  schild.receiveShadow = true;
  g.add(schild);
  const nagel = V3(0, sy + 0.4, vorn + 0.01);
  for (const s of [-1, 1]) {
    const e = V3(s * (B / 2 - 0.05), sy + H / 2, vorn + 0.01),
      schnur = dazu(cylG(0.005, 0.005, e.distanceTo(nagel), 6), dunkel, (e.x + nagel.x) / 2, (e.y + nagel.y) / 2, e.z);
    schnur.quaternion.setFromUnitVectors(V3(0, 1, 0), nagel.clone().sub(e).normalize());
  }
  dazu(ball(0.016, 10, 8), messing, 0, nagel.y, vorn);
}
