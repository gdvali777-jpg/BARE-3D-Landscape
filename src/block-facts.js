import { PROJECT } from './project.config.js';

// Bare facts as published on biograpi.ge (project page, technical details), and the
// Bitrix24 catalogue for the apartment count. Nothing here is estimated.
const L = (ka, en, ru) => ({ ka, en, ru });
const S = (text) => L(text, text, text);
const row = (label, lines) => ({ label, lines });
const group = (title, rows) => ({ title, rows });

const facts = [
  group(L('მდებარეობა', 'Location', 'Расположение'), [
    row(L('მისამართი', 'Address', 'Адрес'), [PROJECT.address]),
    row(L('რუკა', 'Map', 'Карта'), [{ ...S(PROJECT.map.google), href: PROJECT.map.google }]),
  ]),
  group(L('სართულიანობა', 'Storeys', 'Этажность'), [
    row(L('სულ', 'In all', 'Всего'), [L('6 დონე: -1-დან მე-5 სართულამდე', '6 levels, -1 to 5', '6 уровней, с -1 по 5-й')]),
    row(L('საპარკინგე', 'Parking', 'Паркинг'), [L('-1 სართული', 'Floor -1', 'Этаж -1')]),
    row(L('კომერციული', 'Commercial', 'Коммерция'), [L('1 სართული', 'Floor 1', '1-й этаж')]),
    row(L('საცხოვრებელი', 'Residential', 'Жилые'), [L('სართულები 2–5', 'Floors 2–5', 'Этажи 2–5')]),
  ]),
  group(L('ბინები', 'Apartments', 'Квартиры'), [
    row(L('სულ', 'In all', 'Всего'), [L('47 ბინა, სართულზე 6–14', '47 apartments, 6–14 a floor', '47 квартир, 6–14 на этаже')]),
    row(L('მე-5 სართული', 'Floor 5', '5-й этаж'), [L('მანსარდა, 6 ბინა', 'Mansard, 6 apartments', 'Мансарда, 6 квартир')]),
  ]),
  group(L('სხვა ფართები', 'Other space', 'Другие площади'), [
    row(L('კომერციული', 'Commercial', 'Коммерция'), [L('2 ფართი 1 სართულზე', '2 units on floor 1', '2 помещения на 1-м этаже')]),
    row(L('საპარკინგე', 'Parking', 'Паркинг'), [L('20 ადგილი -1 სართულზე', '20 spaces on floor -1', '20 мест на этаже -1')]),
  ]),
];

export const BLOCK_FACT_IDS = ['BR'];
export const BLOCK_FACTS = { BR: facts };

export function factLine(line, lang) {
  if (!line) return '';
  return line[lang] || line.en || line.ka || '';
}
