import test from 'node:test'; import assert from 'node:assert/strict';
import { zgNow, dostavlja, firstDay, addDays, izvanZagreba } from '../src/rules.mjs';
import { DELIVERY as D } from '../src/config.mjs';
const at = (iso, h) => ({ iso, h }), W = '2027-01-20', S = '2027-01-24';
test('zagrebačko vrijeme, zima i ljeto', () => { assert.deepEqual(zgNow(new Date('2027-01-20T23:30:00Z')), { iso: '2027-01-21', h: .5 }); assert.equal(zgNow(new Date('2027-07-01T12:00:00Z')).h, 14); });
test('do 14 h danas, poslije najranije sutra', () => { assert.equal(dostavlja(W, at(W, 13.98), D), true); assert.equal(dostavlja(W, at(W, 14), D), false); assert.equal(firstDay(at(W, 13), D), W); assert.equal(firstDay(at(W, 14), D), '2027-01-21'); });
test('nedjeljom do 12 h', () => { assert.equal(dostavlja(S, at(S, 11.9), D), true); assert.equal(dostavlja(S, at(S, 12), D), false); assert.equal(firstDay(at(S, 12), D), '2027-01-25'); });
test('Valentinovo samo unaprijed, zatvoreni dani i prošlost', () => { assert.equal(dostavlja('2027-02-14', at('2027-02-14', 8), D), false); assert.equal(dostavlja('2027-02-14', at('2027-02-13', 20), D), true); assert.equal(dostavlja('2027-01-01', at('2026-12-31', 9), D), false); assert.equal(dostavlja('2027-01-19', at(W, 9), D), false); assert.equal(dostavlja('x', at(W, 9), D), false); assert.equal(firstDay(at('2026-12-31', 15), D), '2027-01-02'); assert.equal(addDays('2027-02-28', 1), '2027-03-01'); });
test('dostava samo unutar Zagreba', () => { assert.equal(izvanZagreba('Samoborska cesta'), false); assert.equal(izvanZagreba('Ulica 1, Velika Gorica'), true); });
