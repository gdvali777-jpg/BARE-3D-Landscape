import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CONTACT, whatsappHref, whatsappMessage } from '../../src/data/adapter.js';

// Bare has one building, so the unit line names the floor and the apartment only.
const unit = { block: 'BR', floor: 14, number: '120' };
const expected = {
  ka: {
    project: 'გამარჯობა, Bare 3D ტურიდან გწერთ. [BARE-3D]',
    unit: 'გამარჯობა, Bare 3D ტურიდან გწერთ (სართული 14, ბინა 120). [BARE-3D]',
  },
  en: {
    project: "Hello, I'm writing from the Bare 3D tour. [BARE-3D]",
    unit: "Hello, I'm writing from the Bare 3D tour (floor 14, apt 120). [BARE-3D]",
  },
  ru: {
    project: 'Здравствуйте, пишу из 3D-тура Bare. [BARE-3D]',
    unit: 'Здравствуйте, пишу из 3D-тура Bare (этаж 14, кв. 120). [BARE-3D]',
  },
};

test('whatsapp text is the project line or the unit line, with no price or id', () => {
  for (const lang of ['ka', 'en', 'ru']) {
    const project = whatsappMessage(lang, null);
    const named = whatsappMessage(lang, unit);
    assert.equal(project, expected[lang].project);
    assert.equal(named, expected[lang].unit);
    assert.equal(named.includes('[BARE-3D]'), true);
    assert.equal(/\$|BR-\d{2}-/.test(named), false);
    const href = whatsappHref(lang, unit);
    const url = new URL(href);
    assert.equal(url.searchParams.get('phone'), '995577353581');
    assert.equal(url.searchParams.get('text'), named);
    assert.equal(href.startsWith(`${CONTACT.whatsapp}&text=`), true);
    assert.equal(href.includes('tel:'), false);
  }
});
