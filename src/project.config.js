// Bare by Biograpi Living. Measurements and wording for the site live in this file.
// Source: biograpi.ge project page (-1 parking, 1 commercial, 2-5 residential) and the
// Bitrix24 catalogue (section BARE): 47 apartments on floors 2-5, 2 commercial units, 20 parking spaces.

export const PROJECT = {
  id: 'bare',
  commitMeta: 'bare-commit',
  storage: {
    lang: 'bare-lang',
    overview: 'bare-overview',
    chunk: 'bare-chunk-reload',
  },
  siteUrl: 'https://bare.biograpi.ge/',
  name: { ka: 'ბარე', en: 'Bare', ru: 'Баре' },
  brandLine: { ka: 'ბიოგრაფი ლივინგ', en: 'Biograpi Living', ru: 'Биографи Ливинг' },
  // No 3D model yet: there are no floor plans, so the site is the render view, the floor list and the cards.
  has3d: false,
  // The roof "apartment types" shortcut needs apartment types, which the catalogue does not have.
  roofTypes: false,
  // One residential building. The id is the site block code.
  block: { id: 'BR' },
  blocks: [
    { id: 'BR', top: 5, mark: 'B', name: { ka: 'ბარე', en: 'Bare', ru: 'Баре' }, storeys: { ka: 'სართულები 2–5', en: 'Floors 2–5', ru: 'Этажи 2–5' } },
  ],
  geometry: {
    // biograpi.ge: -1 parking, 1 commercial, 2-5 residential.
    aboveGround: 5,
    belowGround: 1,
    residentialFrom: 2,
    residentialTo: 5,
    apartmentsPerFloor: 12,
    // Not published. Kept only so shared helpers have a number; the site shows no heights.
    floorToFloorM: 3.2,
    firstResidentialElevationM: 4.5,
    ceilingM: 3.0,
    podiumTopM: 4.5,
  },
  podium: {
    commercial: 'ground',
  },
  plates: { P: [2, 3, 4, 5] },
  map: {
    // Niko Lomouri Street, Avlabari (OpenStreetMap street centre, not the building).
    lat: 41.6960469,
    lng: 44.8126311,
    google: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Niko Lomouri St 3, Avlabari, Tbilisi'),
  },
  // As published on biograpi.ge (project page: "ნიკო ლომოურის ქ. N3", "Niko Lomouri St. N3", "улица Нико Ломоури, 3").
  address: {
    ka: 'ნიკო ლომოურის ქ. N3, ავლაბარი, თბილისი',
    en: 'Niko Lomouri St. N3, Avlabari, Tbilisi',
    ru: 'улица Нико Ломоури, 3, Авлабари, Тбилиси',
  },
  contact: {
    phone: '0322 500 505',
    tel: 'tel:+995322500505',
    whatsappPhone: '577 35 35 81',
    whatsapp: 'https://api.whatsapp.com/send?phone=995577353581',
  },
  lead: { url: '' },
};

export const BLOCK_IDS = PROJECT.blocks.map((b) => b.id);
export const blockInfo = (id) => PROJECT.blocks.find((b) => b.id === id) || null;
export const blockTop = (id) => blockInfo(id)?.top ?? PROJECT.geometry.residentialTo;

export function floorElevation(floor) {
  const g = PROJECT.geometry;
  if (floor >= g.residentialFrom && floor <= g.residentialTo) {
    return Math.round((g.firstResidentialElevationM + (floor - g.residentialFrom) * g.floorToFloorM) * 100) / 100;
  }
  if (floor === 1) return 0;
  return null;
}

export function floorTop(floor) {
  const g = PROJECT.geometry;
  const base = floorElevation(floor);
  if (base == null) return null;
  if (floor < g.residentialTo) return floorElevation(floor + 1);
  return Math.round((base + g.ceilingM) * 100) / 100;
}

export function plateOf(floor) {
  const f = Number(floor);
  return Object.keys(PROJECT.plates).find((k) => PROJECT.plates[k].includes(f)) || null;
}
