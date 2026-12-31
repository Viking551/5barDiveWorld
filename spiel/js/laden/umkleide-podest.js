/* Laden: Podest «Transform», Pflanzen */
{
  const { one, A } = LADEN;
  /* Podest */
  const po = mesh(cylG(1.05, 1.08, 0.2, 48), std('#b9b1a3', { map: STEIN, roughness: 0.5 }), 0, 0.1, PODEST.z);
  po.receiveShadow = true;
  inn.add(po);
  /* Schriftzug vorne auf dem Podest, vom Eingang her lesbar */
  const schrift = A(
    new THREE.Mesh(
      new THREE.PlaneGeometry(1.36, 0.34),
      std('#fff', {
        map: canvasTex(1024, 256, (g, w, h) => {
          g.clearRect(0, 0, w, h);
          g.fillStyle = '#2b1d12';
          g.font = '700 230px "Barlow Condensed","Arial Narrow",Arial';
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillText('Transform', w / 2, h * 0.54, w * 0.96);
        }),
        transparent: true,
        roughness: 0.6,
      }),
    ),
    0,
    0.204,
    PODEST.z + 0.58,
  );
  schrift.rotation.x = -Math.PI / 2;
  schrift.receiveShadow = true;
  for (const [x, z] of [
    [-1.9, 6.9],
    [1.9, 6.9],
    [-7.1, 7.2],
    [7.1, 7.2],
  ]) {
    one(mesh(cylG(0.26, 0.2, 0.45, 20), '#3a3d40'), x, 0.22, z);
    {
      const m = A(
        new THREE.Mesh(krone(34, 0.8, z | 0), std('#b9cf9a', { map: LB, alphaTest: 0.42, side: THREE.DoubleSide })),
        x,
        0.95,
        z,
      );
      m.scale.setScalar(0.52);
      m.castShadow = true;
    }
    wBlock.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3]);
  }
}
