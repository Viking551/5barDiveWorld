/* Parkierte Autos: welches Modell wo steht. Die Modelle selbst sind in autos/modelle.js */
{
  const stelle = (name, farbe, x, z, r, schild) => {
    const g = baueAuto(name, farbe, schild),
      l = MODELLE[name].lang / 2;
    g.rotation.y = r;
    W(g, x, Y0, z);
    autos.push(g);
    block.push([x - 1.15, x + 1.15, z - l + 0.1, z + l - 0.1]);
    for (const d of [-1.4, 0, 1.4]) soft.push([x, Y0 + 0.8, z + d, name === 'bus' || name === 'gelaende' ? 1.7 : 1.45]);
  };
  stelle('familie', '#1a6f8f', 8.4, 12.2, 0, 'EGLI');
  stelle('sport', '#1b1e22', -8.9, 12.2, Math.PI, 'D12');
  stelle('crossover', '#6f9160', -17.2, 12.2, Math.PI, 'HECHT');
  stelle('gelaende', '#7c9ba3', -20, 12.2, 0, 'TROCKI');
  stelle('kompakt', '#9c1c26', -22.7, 12.2, 0, 'KREBS');
  stelle('bus', '#eeeae0', 16.4, 12.3, 0, '5BAR');
}
