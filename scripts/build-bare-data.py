#!/usr/bin/env python3
"""Build public/data/apartments.json for Bare from the Bitrix24 catalogue export.

Input: scripts/bare-bitrix-2026-12-11.txt, one tab separated row per unit (its header
describes the columns). It was read, read-only, from the Bitrix24 product catalogue,
iblock 15, section BARE. It holds no client or deal data.

Only apartments (ფართის ტიპი = ბინა) go into the site: the 2 commercial units and the
20 parking spaces are counted in the project facts instead. The catalogue has no floor
drawings for Bare, so a card shows the room count, area, view, side, status and, for an
available apartment, the price.

Usage: python3 -I scripts/build-bare-data.py
"""
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'scripts' / 'bare-bitrix-2026-12-11.txt'
OUT = ROOT / 'public' / 'data' / 'apartments.json'
SNAPSHOT = {'date': '2026-12-11', 'time': '15:40'}
BLOCK = 'BR'
STATUS = {'A': 'available', 'R': 'reserved', 'S': 'sold', 'Q': 'queue', 'N': 'nfs'}

# The catalogue's "ხედი" values, in the order the export encodes them.
VIEW = [
    {'ka': 'ეზო', 'en': 'Yard', 'ru': 'Двор'},
    {'ka': 'აბდუშელიშვილის ქუჩა', 'en': 'Abdushelishvili Street', 'ru': 'ул. Абдушелишвили'},
    {'ka': 'აბდუშელიშვილისა და ლომოურის ქუჩები', 'en': 'Abdushelishvili and Lomouri Streets', 'ru': 'ул. Абдушелишвили и Ломоури'},
    {'ka': 'ლომოურის ქუჩა', 'en': 'Lomouri Street', 'ru': 'ул. Ломоури'},
    {'ka': 'აბდუშელიშვილის ქუჩა და ეზო', 'en': 'Abdushelishvili Street and yard', 'ru': 'ул. Абдушелишвили и двор'},
    {'ka': 'ეზო და ლომოურის ქუჩა', 'en': 'Yard and Lomouri Street', 'ru': 'Двор и ул. Ломоури'},
    None,  # not set in the catalogue
]
# The catalogue's "მხარე" values in the same order, as compass codes.
SIDES = ['SE', 'NW', 'N', 'NE', 'E', 'S', 'SE', 'SE/NW', 'S/E', None]
# Room count → type key. Three units have no room count in the catalogue.
KIND = {'1': 'r1', '2': 'r2', '3': 'r3', '4': 'r4', '': 'apartment'}


def rows():
    for line in SRC.read_text(encoding='utf-8').splitlines():
        if not line or line.startswith('#'):
            continue
        f = line.split('\t')
        if len(f) != 14:
            raise SystemExit(f'expected 14 columns, got {len(f)}: {f[:4]}')
        yield f


def main():
    apts, kinds, extra = [], Counter(), Counter()
    for pos, r in enumerate(rows(), 1):
        (_bid, kind, floor, number, name, rooms, living, summer,
         total, _per_m2, view, side, st, price) = r
        if kind != 'A':
            extra[kind] += 1
            continue
        status = STATUS[st]
        area = round(float(total), 2)
        type_key = f'{BLOCK}-{KIND[rooms]}'
        kinds[KIND[rooms]] += 1
        a = {
            'id': f'{BLOCK}-{int(floor):02d}-{int(number):03d}',
            'block': BLOCK,
            'floor': int(floor),
            'number': str(int(number)),
            'name': name,
            'position': pos,
            'type_key': type_key,
            'area_m2': area,
            'living_m2': round(float(living), 2),
            'summer_m2': round(max(float(summer), 0.0) + 0.0, 2),
            'status': status,
            'source': 'bitrix24',
        }
        if SIDES[int(side)]:
            a['orientation'] = SIDES[int(side)]
        if VIEW[int(view)]:
            a['view'] = VIEW[int(view)]
        if status == 'available' and float(price) > 0:
            p = float(price)
            a['price_usd'] = int(p) if p == int(p) else round(p, 2)
            a['price_per_m2_usd'] = round(p / area, 2)
        apts.append(a)

    if len(apts) != 47:
        raise SystemExit(f'expected 47 apartments, got {len(apts)}')
    per_floor = Counter(a['floor'] for a in apts)
    if sorted(per_floor) != [2, 3, 4, 5]:
        raise SystemExit(f'unexpected floors: {sorted(per_floor)}')

    doc = {
        'schema_version': 2,
        'meta': {
            'project': 'Bare by Biograpi Living',
            'updated': SNAPSHOT['date'],
            'residential_floors': [2, 5],
            'notes': [
                '47 apartments on floors 2–5 (Bitrix24 catalogue, section BARE, apartments only). '
                f"The same section holds {extra['C']} commercial units on floor 1 and {extra['P']} parking spaces on floor -1, "
                'which the site counts in the project facts but does not list.',
                f"Status and list price are the Bitrix24 catalog snapshot of {SNAPSHOT['date']} {SNAPSHOT['time']} Asia/Tbilisi. "
                'Prices are stored only for available apartments.',
                'The catalogue has no floor drawing for Bare: a card shows the room count, area, view, side and status. '
                'Three apartments on floor 4 (30, 36, 37) have no room count, view or side in the catalogue.',
                'Apartment names are the catalogue names: Georgian grape varieties.',
            ],
            'site_snapshot': {'date': SNAPSHOT['date'], 'time': SNAPSHOT['time'], 'note': 'Bitrix24 catalog, read-only'},
        },
        'blocks': [{
            'id': BLOCK,
            'name': {'ka': 'ბარე', 'en': 'Bare', 'ru': 'Баре'},
            'floors': 5,
            'residential_floors': [2, 5],
            'has_data': True,
            'apartments_per_floor': max(per_floor.values()),
        }],
        'types': [
            {'key': f'{BLOCK}-{k}', 'block': BLOCK, 'kind': k, 'bedrooms': None}
            for k in ['r1', 'r2', 'r3', 'r4', 'apartment'] if kinds[k]
        ],
        'apartments': apts,
    }
    OUT.write_text(json.dumps(doc, ensure_ascii=False, separators=(', ', ': ')), encoding='utf-8')
    free = Counter(a['floor'] for a in apts if a['status'] == 'available')
    print('wrote', OUT)
    print('apartments', len(apts), 'per floor', dict(sorted(per_floor.items())), 'free', dict(sorted(free.items())))
    print('types', dict(kinds), 'other units', dict(extra))


if __name__ == '__main__':
    main()
