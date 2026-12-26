import { areaName } from './areas.mjs';
import { TRADES } from './trades.mjs';

const API = 'https://data.cityofchicago.org/resource/ydr8-5enu.json';
const TYPES = "permit_type in('PERMIT - NEW CONSTRUCTION','PERMIT - RENOVATION/ALTERATION')";
const DAY = 864e5;

/* ---------- who is on the permit ---------- */

const LISTED = [
  [/ELECTRICAL/, 'electrical'],
  [/PLUMB/, 'plumbing'],
  [/VENTILATION|REFRIGERATION/, 'HVAC'],
  [/MASONRY/, 'masonry'],
];

export function contacts(p) {
  const out = [];
  for (let i = 1; i <= 15; i++) {
    const type = (p[`contact_${i}_type`] || '').toUpperCase();
    const name = (p[`contact_${i}_name`] || '').trim();
    if (type && name) out.push({ type, name });
  }
  return out;
}

// The person to call is the general contractor, found by contact type.
// contact_1 is usually the owner or the architect, never assume it's the GC.
// A homeowner acting as their own GC doesn't count: that's a private person.
export function findGC(p) {
  const hit = contacts(p).find((c) => /GENERAL CONTRACTOR/.test(c.type) && !/OWNER/.test(c.type));
  return hit ? prettyCompany(hit.name) : null;
}

export function listedTrades(p) {
  const cs = contacts(p);
  return LISTED.filter(([re]) => cs.some((c) => re.test(c.type))).map(([, name]) => name);
}

const SMALL = new Set(['of', 'and', 'the', 'for', 'at', 'by', 'in', 'on']);
const THREE = new Set('THE AND FOR NEW ONE TWO ALL ART SKY SUN RED BIG TOP KEY OAK ELM ASH BAY SEA AIR PRO MAX ACE FOX LEE KIM RAY DAN TOM TIM JIM BOB JOE SAM BEN RON DON VAN LOU MAC BLU ZEN ARC SON INN HUB MAN BUD GUS ROY GEO ECO DEL LOS LAS SAN EYE OUR YOU FIX CAN'.split(' '));

const COMPANY_TYPE = /[,\s]+(INCORPORATED|INC|LLC|L\.L\.C|CORP|CORPORATION|LTD|L\.?P|CO)\.?$/i;
const ENDING = { INC: 'Inc', INCORPORATED: 'Inc', CORP: 'Corp', CORPORATION: 'Corp', LTD: 'Ltd', CO: 'Co', 'L.L.C': 'LLC', 'L.P': 'LP' };

export function prettyCompany(raw) {
  let s = raw.replace(/\s+/g, ' ').replace(/\s+,/g, ',').trim().replace(/[,\s]+D\/?B\/?A\b.*$/i, '').replace(/\s+IN$/i, '');
  const end = s.match(COMPANY_TYPE)?.[1].toUpperCase();
  s = s.replace(COMPANY_TYPE, '').replace(/[,\s]+(INC|LLC|CORP|LTD|CO)\.?$/i, '');
  // "1220 LLC" cut to "1220" can't be looked up, so a very short name keeps its ending.
  const keep = end && s.replace(/[^A-Za-z]/g, '').length <= 4 ? ` ${ENDING[end] || end}` : '';
  s = s.replace(keep ? /[,\s]+$/ : /[,.\s]+$/, '');
  return s.split(' ').map((w, i) => {
    const bare = w.replace(/[^A-Za-z]/g, '').toUpperCase();
    if (!bare || /\d/.test(w)) return w.toUpperCase();
    if (SMALL.has(bare.toLowerCase())) return i ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase();
    if (bare === 'HVAC') return 'HVAC';
    if (/^([A-Z]\.)+/.test(w.toUpperCase())) return w.toUpperCase();
    if (['CO', 'MR', 'LA', 'DE', 'ST', 'EL', 'AL', 'ED', 'JO', 'GO', 'MY'].includes(bare)) return w[0].toUpperCase() + w.slice(1).toLowerCase();
    if (bare.length <= 2 || !/[AEIOUY]/.test(bare)) return w.toUpperCase();
    if (bare.length === 3 && !THREE.has(bare)) return w.toUpperCase();
    return w.toLowerCase().replace(/(^|[-/&(.])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/^(Mc|O')([a-z])/, (m, a, b) => a + b.toUpperCase());
  }).join(' ') + keep;
}

/* ---------- what the job is, in plain words ---------- */

const NUM = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5, SIX: 6, SEVEN: 7, EIGHT: 8, NINE: 9, TEN: 10, TWELVE: 12 };
const num = (s) => NUM[s] || Number(s);
const N = '(\\d{1,3}|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|TWELVE)';

const HOUSE = /SINGLE[- ]*FAM|SIGLE FAMILY|\bSFR\b|\bSFH\b|\b(1|ONE)[- ]*(D\.?U\.?|DWELLING|FAMILY)|ROW ?HOUSE|TOWN ?HOME|TOWN ?HOUSE|\bHOME\b|\bHOUSE\b|(?<!MULTI-?\s?FAMILY )\bRESIDENCE\b/;

function units(d) {
  const m = d.match(new RegExp(`\\b${N}[\\s-]*(?:\\(\\d+\\)\\s*)?(?:RESIDENTIAL |APARTMENT |CONDO |NEW )?(?:DWELLING[- ]*UNITS?|D\\.? ?U\\.?'?S?\\b|UNITS?\\b|[- ]?FLATS?\\b|APARTMENTS?\\b)`));
  const n = m ? num(m[1]) : 0;
  return n > 1 && n < 900 ? n : 0;
}

const SPACE = /RESTAURANT|CAFE\b|COFFEE|BAKERY|\bBAR\b(?!S)|SUSHI|RETAIL|\bSTORE\b|SALON|\bSHOP\b|FITNESS|OFFICE|TENANT|COMMERCIAL|CLINIC|MEDICAL|SCHOOL|HOTEL|WAREHOUSE|BUSINESS/;
const HOMES = /SINGLE[- ]*FAM|DWELLING|\bD\.? ?U\b|\bSFR\b|RESIDEN|\bHOME\b|\bHOUSE\b|TOWN ?HO|FLAT\b|APARTMENT|CONDO/;

function place(d) {
  if (/RESTAURANT|CAFE\b|COFFEE|BAKERY|KITCHEN HOOD|\bBAR\b(?!S)/.test(d)) return 'Restaurant';
  if (/HOSPITAL|MEDICAL|CLINIC|DENTAL|\bMRI\b|HEALTH/.test(d)) return 'Medical space';
  if (/SCHOOL|CLASSROOM|UNIVERSITY|\bCPS\b|COLLEGE|DAY ?CARE/.test(d)) return 'School';
  if (/HOTEL/.test(d)) return 'Hotel';
  if (/WAREHOUSE|INDUSTRIAL|FACTORY|MANUFACTUR/.test(d)) return 'Warehouse';
  if (/RETAIL|\bSTORE\b|SALON|SPA\b|SHOP\b|FITNESS|GYM\b|COMMERCIAL (SPACE|UNIT)/.test(d)) return 'Store';
  if (/OFFICE|TENANT|SUITE|BUSINESS (OFFICE|SPACE)/.test(d)) return 'Office';
  if (/CHURCH|WORSHIP/.test(d)) return 'Church';
  return '';
}

// Returns null when the job isn't worth a sub's morning: paperwork changes,
// cranes, tents, demo only. Otherwise a title and what kind of work it needs.
export function describe(p) {
  const d = ` ${(p.work_description || '').toUpperCase().replace(/[*_]+/g, ' ').replace(/\s+/g, ' ')} `;
  if (/REVISIONS? (TO|OF|FOR)|\bREVIS(E|ING)\b|AMEND(MENT)? (TO|OF)|CHANGE OF (GC|CONTRACTOR|ARCHITECT)|REINSTATE/.test(d)) return null;
  if (/TOWER CRANE|\bTENTS?\b/.test(d)) return null;
  // Solar, antennas and the like only count when they're the job, not a side note.
  if (/\bCRANE\b|TRAILER|ANTENNA|TELECOM|SCAFFOLD|\bEV (CHARG|DISPENS)|SOLAR|FIRE ALARM|SWIMMING POOL/.test(d.slice(0, 140))) return null;

  const stories = d.match(new RegExp(`\\b${N}[\\s-]*(?:\\(\\d+\\)\\s*)?(?:1/2[\\s-]*)?STOR(?:Y|IES)`));
  const facts = [];
  if (stories && num(stories[1]) < 100) facts.push(`${num(stories[1])} ${num(stories[1]) === 1 ? 'story' : 'stories'}`);
  if (/BASEMENT/.test(d) && !/NO BASEMENT|WITHOUT (A )?BASEMENT/.test(d)) facts.push('basement');
  if (/GARAGE/.test(d)) facts.push('garage');

  const u = units(d);
  // Some build-outs and rehabs get filed as "new construction". Call them what they are.
  const isNew = /NEW CONSTRUCTION/.test(p.permit_type || '') && !/(RENOVATION|REMODEL(ING)?|REHAB|ALTERATIONS?) (OF|TO) (AN? )?EXIST|BUILD[- ]?OUT|(INSTALL|NEW) INTERIOR PARTITION/.test(d);

  if (isNew) {
    const g = d.search(/GARAGE/);
    const h = d.search(/FAMILY|RESIDENCE|DWELLING|\bUNITS?\b|D\.U|\bHOME\b|APARTMENT|TOWN ?HO|FLAT\b|MIXED/);
    if (g >= 0 && (h < 0 || g < h) && Number(p.reported_cost || 0) < 200000) {
      return { title: 'New garage', facts: [], inside: false, wired: false, brick: /MASONRY|BRICK/.test(d), roof: true, slab: true };
    }
    if (h < 0 && /PERGOLA|FENCE|CANOPY|TRASH ENCLOSURE|\bDECK\b|PORCH|SHED\b|POOL/.test(d) && !/STORY|BUILDING/.test(d)) return null;
    const foundation = /FOUNDATION (ONLY|PERMIT)|FOUNDATION AND (UNDERGROUND|SUPERSTRUCTURE)/.test(d);
    let title;
    if (u > 1) title = u === 2 ? 'New 2-flat' : `New ${u}-unit building`;
    else if (HOUSE.test(d)) title = 'New house';
    else { const k = place(d); title = k ? { Restaurant: 'New restaurant', 'Medical space': 'New medical building', School: 'New school building', Hotel: 'New hotel', Warehouse: 'New warehouse', Store: 'New store', Office: 'New building', Church: 'New church' }[k] : 'New building'; }
    if (foundation) facts.unshift('foundation first');
    return { title, facts, inside: true, wired: true, brick: true, roof: true, slab: true };
  }

  const inside = /INTERIOR (AND EXTERIOR |& EXTERIOR |NON-?STRUCTURAL )?(ALTERATION|REMODEL|RENOVATION|REHAB|BUILD|RENO|WORK|UPGRADE|FINISH|FIT)|GUT[- ]?REHAB|\bGUT\b|BUILD[- ]?OUT|KITCHEN|\bBATH|FINISH(ED|ING)? (THE |EXISTING |OF )*(BASEMENT|ATTIC)|(BASEMENT|ATTIC) (REMODEL|RENOV|FINISH|BUILD)|PARTITION|ADDITION\b(?!AL)|DORMER|CONVER(T|SION)|DE-?CONVER|REHAB|RENOVAT|REMODEL|TENANT (IMPROVE|INTERIOR|ALTER|SPACE)|ALTERATIONS? (TO|OF|AT|FOR|THROUGHOUT)|DRYWALL|FIRE (DAMAGE|RESTORATION)/.test(d);
  const demoOnly = /\bDEMO(LITION)?\b/.test(d) && !/BUILD[- ]?OUT|REMODEL|RENOVAT|NEW (KITCHEN|PARTITION|INTERIOR|RESTAURANT|OFFICE|WALL)|ALTERATION|ADDITION\b|REHAB|CONSTRUCTION OF/.test(d);
  if (demoOnly) return null;
  const outside = /PORCH|\bDECK|BALCON|FACADE|FAÇADE|TUCKPOINT|PARAPET|LINTEL|LANDSCAP|FENCE|STAIR|MASONRY REPAIR|WINDOW REPLACE|REPLACEMENT OF .{0,30}WINDOW/.test(d);
  const porch = /PORCH|\bDECK|BALCON/.test(d);
  const strongInside = /INTERIOR|GUT|BUILD[- ]?OUT|KITCHEN|\bBATH|PARTITION|ADDITION\b(?!AL)|DORMER|CONVER|REHAB|REMODEL|TENANT|FIRE DAMAGE|RENOVATIONS? (AT|OF|TO) (AN |THE )?EXISTING (?!STORE ?FRONT|FACADE)/.test(d);
  const isInside = inside && (!outside || strongInside);

  const add = /ADDITION\b(?!AL)|DORMER|(NEW|ADD) (2ND|SECOND|3RD|THIRD) (FLOOR|STORY)/.test(d);
  const garage = /(NEW|ERECT|PROPOSED|CONSTRUCT|CONSTRUCTION OF).{0,60}GARAGE/.test(d);
  if (!strongInside && garage && !porch) return { title: 'New garage', facts: [], inside: false, wired: false, brick: /MASONRY (?:.{0,20})GARAGE/.test(d), roof: true, slab: true };
  const base = { facts, inside: isInside, wired: isInside, brick: add || /MASONRY|TUCKPOINT|BRICK (REPAIR|WALL)|PARAPET|LINTEL/.test(d), roof: add || /\bROOF(ING)? (REPLACE|REPAIR|ASSEMBLY|COVER)|NEW ROOF\b(?! ?DECK)|RE-?ROOF|GARAGE/.test(d), slab: add || /CONCRETE|FOUNDATION|UNDERPIN|NEW .{0,20}GARAGE|SLAB/.test(d) };

  if (!isInside) {
    if (porch) return { ...base, title: 'Porch or deck job', facts: [], slab: true };
    if (/WINDOW/.test(d)) return { ...base, title: 'Window job', facts: [] };
    if (base.brick) return { ...base, title: 'Brick repair', facts: [] };
    return null;
  }
  // A restaurant on the ground floor of a 3-flat is a restaurant job, so whichever comes first wins.
  const k0 = place(d);
  const shop = d.search(SPACE);
  const homeAt = d.search(HOMES);
  const isShop = k0 && shop >= 0 && (homeAt < 0 || shop < homeAt);
  const home = isShop ? '' : u > 1 ? (u === 2 ? '2-flat' : `${u}-unit building`) : HOUSE.test(d) ? 'House' : '';
  const k = home ? '' : k0;
  if (!home || (stories && num(stories[1]) > 6)) base.facts = facts.filter((f) => !/stor/.test(f));
  let title;
  if (/GUT[- ]?REHAB|\bGUT\b/.test(d)) title = `Gut rehab${home ? `, ${home.toLowerCase()}` : k ? `, ${k.toLowerCase()}` : ''}`;
  else if (add && home) title = `${home} addition`;
  else if (!home && /KITCHEN/.test(d) && /\bBATH/.test(d) && !isShop) title = 'Kitchen and bath remodel';
  else if (/BUILD[- ]?OUT/.test(d) && k) title = `${k} build-out`;
  else if (home) title = `${home} remodel`;
  else if (k) title = `${k} remodel`;
  else title = 'Interior remodel';
  return { ...base, title };
}

/* ---------- the street sign ---------- */

const SUFFIX = new Set(['AVE', 'ST', 'BLVD', 'PL', 'RD', 'DR', 'CT', 'PKWY', 'TER', 'LN', 'SQ', 'PLZ', 'WAY', 'HWY', 'CIR']);
export function streetParts(p) {
  const words = (p.street_name || '').toUpperCase().split(/\s+/).filter(Boolean);
  const suffix = words.length > 1 && SUFFIX.has(words[words.length - 1]) ? words.pop() : '';
  const cap = (w) => (/^\d/.test(w) ? w.toLowerCase() : w[0] + w.slice(1).toLowerCase());
  return { no: p.street_number || '', dir: (p.street_direction || '').toUpperCase(), name: words.map(cap).join(' '), suffix: suffix && suffix[0] + suffix.slice(1).toLowerCase() };
}

/* ---------- one job ---------- */

export function toJob(p) {
  const gc = findGC(p);
  const what = describe(p);
  const st = streetParts(p);
  if (!gc || !what || !st.name) return null;
  const { title, facts, ...needs } = what;
  return {
    id: p.permit_ || p.id,
    title, facts, needs, gc,
    street: st,
    address: [st.no, st.dir, st.name, st.suffix].filter(Boolean).join(' '),
    area: areaName(p.community_area),
    cost: Math.round(Number(p.reported_cost || 0)),
    issued: (p.issue_date || '').slice(0, 10),
    posted: p[':created_at'] || '',
    listed: listedTrades(p),
    scope: (p.work_description || '').replace(/\s+/g, ' ').trim(),
  };
}

export const MIN_COST = 25000;

export function jobsForTrade(jobs, trade) {
  return jobs.filter((j) => j.needs[trade.wants] && j.cost >= MIN_COST
    && !(trade.listedAs && j.listed.includes(trade.listedAs))
    && !trade.name.test(j.gc.toUpperCase()));
}

// Newest first. Same day: the jobs a small or mid-size crew can win come first.
export function rank(jobs) {
  const fit = (j) => (j.cost >= 75000 && j.cost <= 1.5e6 ? 0 : j.cost <= 4e6 ? 1 : 2);
  return [...jobs].sort((a, b) => b.issued.localeCompare(a.issued) || fit(a) - fit(b) || b.cost - a.cost);
}

// One job per GC in a short list, so three jobs means three people to call.
export function spread(jobs, n) {
  const seen = new Set(); const first = []; const rest = [];
  for (const j of jobs) (seen.has(j.gc) ? rest : (seen.add(j.gc), first)).push(j);
  return [...first, ...rest].slice(0, n);
}

/* ---------- words ---------- */

export const money = (n) => {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(n % 1e6 >= 5e4 ? 1 : 0)} million`;
  return `$${n.toLocaleString('en-US')}`;
};
export const niceDate = (iso, opts = { month: 'short', day: 'numeric' }) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });
export const findNumberUrl = (j) => `https://www.google.com/search?q=${encodeURIComponent(`${j.gc} contractor Chicago phone number`)}`;
export const script = (j, trade) => `Saw your permit on ${j.street.name}. Who’s doing your ${trade.noun}?`;
export const notListed = (j, trade) => {
  const never = TRADES.filter((t) => t.wants === 'inside').slice(0, 3).map((t) => t.noun);
  const all = j.needs.inside ? [trade.noun, ...never.filter((n) => n !== trade.noun)] : [trade.noun];
  return [...new Set(all)];
};

/* ---------- the city's feed ---------- */

export async function fetchPermits({ days = 21, fetchImpl = fetch, now = Date.now() } = {}) {
  const since = new Date(now - days * DAY).toISOString().slice(0, 10);
  const qs = new URLSearchParams({
    $select: '*,:created_at',
    $where: `issue_date>='${since}' and ${TYPES}`,
    $order: 'issue_date DESC',
    $limit: '1500',
  });
  const headers = { Accept: 'application/json', 'User-Agent': 'leadfiling' };
  if (process.env.SOCRATA_APP_TOKEN) headers['X-App-Token'] = process.env.SOCRATA_APP_TOKEN;
  let err;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetchImpl(`${API}?${qs}`, { headers, signal: AbortSignal.timeout(12000) });
      if (!r.ok) throw new Error(`city feed ${r.status}`);
      const rows = await r.json();
      if (!Array.isArray(rows)) throw new Error('city feed: not a list');
      return rows;
    } catch (e) { err = e; await new Promise((ok) => setTimeout(ok, 400 * (i + 1))); }
  }
  throw err;
}

export async function getJobs(opts) {
  return rank((await fetchPermits(opts)).map(toJob).filter(Boolean));
}
