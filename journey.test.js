const { test } = require('node:test');
const assert = require('node:assert/strict');
const { priceQuote, gbp, example, buildJourney } = require('./journey.js');

test('the itemised example includes both beams and reconciles to the penny', () => {
  const q = priceQuote(example);
  assert.equal(q.lines[1].amount, 320000);
  assert.equal(q.net, 2380000);
  assert.equal(q.vat, 476000);
  assert.equal(q.total, 2856000);
  assert.equal(q.deposit, 714000);
  assert.equal(q.balance, 2142000);
  assert.equal(q.balance + q.deposit, q.total);
  assert.equal(gbp(q.total), '£28,560');
});

test('half-penny rounding is applied to the deposit only once', () => {
  const q = priceQuote([{ label: 'Sample', units: 1, unitPence: 102 }], 0, 25);
  assert.equal(q.deposit, 26);
  assert.equal(gbp(q.balance), '£0.76');
  assert.equal(q.deposit + q.balance, 102);
});

test('invalid amounts, quantities and rates are rejected', () => {
  const item = { label: 'Sample', units: 1, unitPence: 100 };
  for (const units of [-1, 0, 1.4]) assert.throws(() => priceQuote([{ ...item, units }]));
  for (const unitPence of [-1, 1.5, NaN, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => priceQuote([{ ...item, unitPence }]));
  }
  assert.throws(() => priceQuote([]));
  assert.throws(() => priceQuote([item], -1));
  assert.throws(() => priceQuote([item], 20, 101));
});

test('both routes visit all 12 stages, including completion before the balance', () => {
  const phone = buildJourney('phone');
  const form = buildJourney('form');
  assert.notEqual(phone[0].event, form[0].event);
  assert.deepEqual(phone.slice(2), form.slice(2));
  assert.equal(phone.length, 12);
  assert.equal(new Set(phone.map(step => step.stage)).size, 12);
  assert.equal(phone.filter(step => step.quote).length, 1);
  assert.deepEqual(phone.slice(-3).map(step => step.stage), ['Complete', 'Balance paid', 'Closed']);
  assert.throws(() => buildJourney('unknown'));
});

test('a different price list updates the conversation and event log', () => {
  const quote = priceQuote([{ label: 'Sample', units: 1, unitPence: 10000 }], 20, 10);
  const journey = buildJourney('form', quote);
  assert.match(journey[4].event, /£120/);
  assert.match(journey[6].text, /£12 deposit/);
  assert.match(journey[10].text, /£108/);
});
