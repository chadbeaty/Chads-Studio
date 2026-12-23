// The trades a visitor can pick.
//
// listedAs: the contact type the city uses when that trade is on the permit.
//           Trades without one never show up on a Chicago permit at all.
// wants:    which jobs are worth showing (see describe() in jobs.mjs).
// name:     matches a GC who does this trade in-house, so we skip them.
export const TRADES = [
  { slug: 'drywall', label: 'Drywall', noun: 'drywall', wants: 'inside', name: /DRYWALL|PLASTER/ },
  { slug: 'painting', label: 'Painting', noun: 'painting', wants: 'inside', name: /PAINT/ },
  { slug: 'flooring', label: 'Flooring', noun: 'flooring', wants: 'inside', name: /FLOOR/ },
  { slug: 'tile', label: 'Tile', noun: 'tile', wants: 'inside', name: /TILE/ },
  { slug: 'carpentry', label: 'Carpentry', noun: 'carpentry', wants: 'inside', name: /CARPENT|MILLWORK/ },
  { slug: 'insulation', label: 'Insulation', noun: 'insulation', wants: 'inside', name: /INSULAT/ },
  { slug: 'electrical', label: 'Electrical', noun: 'electrical', wants: 'wired', listedAs: 'electrical', name: /ELECTRIC/ },
  { slug: 'plumbing', label: 'Plumbing', noun: 'plumbing', wants: 'wired', listedAs: 'plumbing', name: /PLUMB/ },
  { slug: 'hvac', label: 'HVAC', noun: 'HVAC', wants: 'wired', listedAs: 'HVAC', name: /HEATING|COOLING|HVAC|MECHANICAL/ },
  { slug: 'masonry', label: 'Masonry', noun: 'masonry', wants: 'brick', listedAs: 'masonry', name: /MASON|TUCKPOINT|BRICK/ },
  { slug: 'roofing', label: 'Roofing', noun: 'roofing', wants: 'roof', name: /ROOF/ },
  { slug: 'concrete', label: 'Concrete', noun: 'concrete', wants: 'slab', name: /CONCRETE|CEMENT/ },
];

export const tradeBySlug = (s) => TRADES.find((t) => t.slug === s);
