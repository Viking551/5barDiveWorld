/* Garderobe: Waschtisch mit drei Spiegeln. Sie spiegeln wirklich, der rechte ist ein Schrank */
GAR.mitte = [-2.75, -1.0, 0.75]; // Spiegelmitten in x
GAR.bau.push(() => {
  const { q, teil, m, schein, einzeln, block } = GAR,
    W = 1.28,
    H = 1.32,
    Y = 1.72,
    SZ = GZ0 + 0.18;
  /* Waschtisch */
  q(m.wand, -3.9, 1.9, 0.78, 0.9, GZ0, GZ0 + 0.62);
  q(m.teak, -3.9, 1.9, 0.3, 0.34, GZ0, GZ0 + 0.52);
  for (const x of [-3.9, 1.84]) q(m.wand, x, x + 0.06, 0, 0.78, GZ0, GZ0 + 0.58);
  q(m.led, -3.8, 1.8, 0.765, 0.778, GZ0 + 0.04, GZ0 + 0.06);
  schein(5.7, 0.45, -1, 0.55, GZ0 + 0.012, 0, 0, 0, 0.6);
  schein(5.7, 0.8, -1, 0.006, GZ0 + 0.95, -Math.PI / 2, 0, 0, 0.35);
  block.push([-3.9, 1.9, GZ0, GZ0 + 0.62]);
  for (const x of GAR.mitte) {
    /* Becken und Hahn */
    q(m.keramik, x - 0.27, x + 0.27, 0.9, 1.0, GZ0 + 0.16, GZ0 + 0.54);
    q(m.fuge, x - 0.235, x + 0.235, 0.998, 1.002, GZ0 + 0.195, GZ0 + 0.505);
    teil(m.messing, cylG(0.014, 0.016, 0.2, 12), x, 1.0, GZ0 + 0.11);
    teil(m.messing, cylG(0.011, 0.011, 0.15, 10), x, 1.1, GZ0 + 0.18, Math.PI / 2);
    /* gerollte Tücher */
    for (let i = 0; i < 5; i++)
      teil(m.polster, cylG(0.055, 0.055, 0.34, 14), x - 0.24 + i * 0.12, 0.395, GZ0 + 0.28, Math.PI / 2);
    /* Lichtrahmen hinter dem Spiegel */
    q(m.led, x - W / 2 - 0.018, x + W / 2 + 0.018, Y - H / 2 - 0.018, Y + H / 2 + 0.018, GZ0 + 0.02, GZ0 + 0.04);
    for (const e of [-1, 1]) schein(H + 0.2, 0.32, x + e * (W / 2 + 0.17), Y, GZ0 + 0.014, 0, 0, e * -Math.PI * 0.5, 0.75);
  }
  /* zwei feste Spiegel: dunkler Kasten, vorne das Spiegelglas */
  for (const x of GAR.mitte.slice(0, 2)) q(m.fuge, x - W / 2, x + W / 2, Y - H / 2, Y + H / 2, GZ0 + 0.03, SZ - 0.003);

  /* Spiegelbild: dieselbe Szene, an der Spiegelebene gekippt */
  const rt = new THREE.WebGLRenderTarget(16, 16, { type: THREE.HalfFloatType }),
    kam = new THREE.PerspectiveCamera(),
    mat4 = new THREE.Matrix4(),
    glasM = new THREE.ShaderMaterial({
      uniforms: { bild: { value: rt.texture }, M: { value: mat4 } },
      vertexShader:
        'uniform mat4 M;varying vec4 v;void main(){vec4 w=modelMatrix*vec4(position,1.);v=M*w;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader:
        'uniform sampler2D bild;varying vec4 v;void main(){vec3 c=texture2DProj(bild,v).rgb*vec3(.9,.91,.9)+vec3(.006,.005,.004);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}',
    }),
    einfach = std('#8e8a85', { metalness: 1, roughness: 0.06, envMapIntensity: 0.9 }),
    scheiben = [];
  const scheibe = (eltern, x, y, z) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.01, H - 0.01), glasM);
    s.position.set(x, y, z);
    eltern.add(s);
    scheiben.push(s);
    return s;
  };
  for (const x of GAR.mitte.slice(0, 2)) scheibe(bad, x, Y, SZ);

  /* Spiegelschrank rechts: offener Kasten, Tür am rechten Rand angeschlagen */
  const x = GAR.mitte[2],
    a = x - W / 2,
    b = x + W / 2,
    u = Y - H / 2,
    o = Y + H / 2;
  q(m.teak, a, b, u, o, GZ0 + 0.03, GZ0 + 0.045);
  q(m.fuge, a, a + 0.015, u, o, GZ0 + 0.045, SZ - 0.02);
  q(m.fuge, b - 0.015, b, u, o, GZ0 + 0.045, SZ - 0.02);
  q(m.fuge, a, b, u, u + 0.015, GZ0 + 0.045, SZ - 0.02);
  q(m.fuge, a, b, o - 0.015, o, GZ0 + 0.045, SZ - 0.02);
  const brett = 1.52;
  for (const y of [brett, 1.98]) q(m.teak, a + 0.015, b - 0.015, y - 0.018, y, GZ0 + 0.045, SZ - 0.03);
  q(m.led, a + 0.03, b - 0.03, 1.95, 1.96, GZ0 + 0.05, GZ0 + 0.06);
  schein(W - 0.04, 0.44, x, 1.74, GZ0 + 0.048, 0, 0, 0, 0.85);
  q(m.tuch, x - 0.5, x - 0.12, u + 0.02, u + 0.1, GZ0 + 0.05, SZ - 0.04);
  q(m.tuch, x - 0.49, x - 0.13, u + 0.1, u + 0.17, GZ0 + 0.05, SZ - 0.04);
  for (let i = 0; i < 3; i++) teil(m.keramik, cylG(0.035, 0.03, 0.09, 16), x + 0.15 + i * 0.12, u + 0.06, GZ0 + 0.11);
  const tuer = new THREE.Group();
  tuer.position.set(b, Y, SZ - 0.018);
  bad.add(tuer);
  const platte = new THREE.Mesh(box(W, H, 0.016), m.fuge);
  platte.position.set(-W / 2, 0, 0.006);
  tuer.add(platte);
  const glasT = scheibe(tuer, -W / 2, 0, 0.018);
  /* dezente Schrift unten in der Ecke */
  const schrift = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.06),
    new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      map: canvasTex(512, 102, (g, w, h) => {
        g.clearRect(0, 0, w, h);
        g.fillStyle = '#fff';
        g.font = '500 62px Barlow,Arial';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText('waswaenzi.ch', w / 2, h * 0.5, w * 0.96);
      }),
    }),
  );
  schrift.position.set(-W + 0.22, -H / 2 + 0.07, 0.021);
  schrift.renderOrder = 4;
  tuer.add(schrift);
  GAR.schrank = { x, brett, z: GZ0 + 0.115, tuer, auf: 0 };

  /* vor dem Zeichnen des Bildes aufrufen */
  const P = V3(0, 0, 0),
    Z = V3(0, 0, 0),
    ebene = new THREE.Vector4(),
    Q = new THREE.Vector4();
  let n = 0;
  GAR.spiegeln = () => {
    const zu = GAR.schrank.auf < 0.01;
    glasT.material = zu ? glasM : einfach;
    const weg = cam.position.z - SZ;
    if (weg < 0.05 || weg > 13 || (SCHONEN.klein && n++ % 2)) return;
    cam.updateMatrixWorld();
    cam.getWorldDirection(Z);
    if (Z.z > 0.55) return;
    const br = Math.min(SCHONEN.klein ? 512 : 1024, innerWidth),
      ho = Math.round((br * innerHeight) / innerWidth);
    if (rt.width !== br || rt.height !== ho) rt.setSize(br, ho);
    P.copy(cam.position);
    P.z = 2 * SZ - P.z;
    Z.add(cam.position);
    Z.z = 2 * SZ - Z.z;
    kam.position.copy(P);
    kam.up.set(0, 1, 0);
    kam.lookAt(Z);
    kam.updateMatrixWorld();
    kam.projectionMatrix.copy(cam.projectionMatrix);
    mat4.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    mat4.multiply(kam.projectionMatrix).multiply(kam.matrixWorldInverse);
    /* alles hinter dem Spiegel abschneiden */
    const v = kam.matrixWorldInverse.elements;
    ebene.set(v[8], v[9], v[10], 0);
    P.set(0, 0, SZ + 0.02).applyMatrix4(kam.matrixWorldInverse);
    ebene.w = -(P.x * ebene.x + P.y * ebene.y + P.z * ebene.z);
    const e = kam.projectionMatrix.elements;
    Q.set((Math.sign(ebene.x) + e[8]) / e[0], (Math.sign(ebene.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    ebene.multiplyScalar(2 / ebene.dot(Q));
    e[2] = ebene.x;
    e[6] = ebene.y;
    e[10] = ebene.z + 1;
    e[14] = ebene.w;
    scheiben.forEach((s) => (s.visible = false));
    const sa = R.shadowMap.autoUpdate;
    R.shadowMap.autoUpdate = false;
    R.setRenderTarget(rt);
    R.clear();
    R.render(bad, kam);
    R.setRenderTarget(null);
    R.shadowMap.autoUpdate = sa;
    scheiben.forEach((s) => (s.visible = true));
  };
});
