// Tap zones over static/house.svg, in the drawing's own units (400 x 424).
export const ZONES = {
  roofing: [0, 22, 264, 70], masonry: [268, 22, 132, 70],
  insulation: [14, 92, 124, 84], drywall: [142, 92, 120, 84], painting: [268, 92, 118, 84],
  carpentry: [14, 184, 124, 84], tile: [142, 184, 120, 84], flooring: [268, 184, 118, 84],
  plumbing: [14, 276, 124, 84], hvac: [142, 276, 120, 84], electrical: [268, 276, 118, 84],
  concrete: [0, 360, 400, 64],
};
export const zoneStyle = (slug) => {
  const [x, y, w, h] = ZONES[slug]; const pc = (n, of) => `${+((n / of) * 100).toFixed(2)}%`;
  return `left:${pc(x, 400)};top:${pc(y, 424)};width:${pc(w, 400)};height:${pc(h, 424)}`;
};
