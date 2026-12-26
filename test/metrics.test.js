import { test } from 'node:test';
import assert from 'node:assert/strict';
import { campaignMetrics, unitEconomics } from '../src/index.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-10, `${actual} != ${expected}`);
const input = { price: 50, feePercent: 10, refundReservePercent: 4, fixedFee: 1, variableCost: 2, desiredContribution: 10 };

test('known full campaign example', () => {
  const m = campaignMetrics({ spend: 150, impressions: 10000, clicks: 300, visits: 240, checkoutStarts: 30, purchases: 12, grossRevenue: 238.8, fees: 20, variableCosts: 12, refundReserve: 8 });
  close(m.cpm, 15); close(m.ctrPercent, 3); close(m.cpc, .5); close(m.cpa, 12.5);
  close(m.grossRoas, 1.592); close(m.pageConversionPercent, 5); close(m.checkoutConversionPercent, 40);
  close(m.estimatedContribution, 48.8); assert.deepEqual(m.missing, []); assert.deepEqual(m.warnings, []);
});
test('missing is distinct from zero', () => {
  const m = campaignMetrics({ spend: 10, purchases: 0, impressions: 100, clicks: 0, grossRevenue: 0 });
  assert.equal(m.cpa, null); assert.equal(m.ctrPercent, 0); assert.equal(m.cpc, null); assert.equal(m.grossRoas, 0);
  assert.equal(m.estimatedContribution, null); assert.ok(m.missing.includes('fees')); assert.ok(!m.missing.includes('purchases'));
});
test('explicit zero cost is valid', () => {
  assert.equal(campaignMetrics({spend: 0, grossRevenue: 0, fees: 0, variableCosts: 0, refundReserve: 0}).estimatedContribution, 0);
});
test('empty inputs produce no invented data', () => {
  const m = campaignMetrics({});
  assert.equal(m.missing.length, 10);
  for (const [key, value] of Object.entries(m)) if (key !== 'missing' && key !== 'warnings') assert.equal(value, null);
});
test('inconsistent funnels flag and suppress affected ratios', () => {
  const m = campaignMetrics({clicks: 10, impressions: 5, purchases: 5, visits: 4, checkoutStarts: 3});
  assert.equal(m.ctrPercent, null); assert.equal(m.pageConversionPercent, null); assert.equal(m.checkoutConversionPercent, null);
  assert.deepEqual(m.warnings, ['CLICKS_EXCEED_IMPRESSIONS', 'PURCHASES_EXCEED_VISITS', 'PURCHASES_EXCEED_CHECKOUT_STARTS']);
});
test('revenue with zero attributed purchases is flagged', () => {
  assert.deepEqual(campaignMetrics({purchases: 0, grossRevenue: 50}).warnings, ['REVENUE_WITHOUT_PURCHASES']);
});
test('negative, fractional counts, infinity, NaN and strings are rejected', () => {
  for (const example of [{spend: -1}, {clicks: 1.5}, {spend: NaN}, {spend: Infinity}, {purchases: '2'}]) {
    assert.throws(() => campaignMetrics(example), RangeError);
  }
});
test('zero-denominator ratios and undefined output', () => {
  const m = campaignMetrics({spend: 0, impressions: 0, clicks: 0, purchases: 0, grossRevenue: 0});
  assert.equal(m.cpm, null); assert.equal(m.grossRoas, null); assert.equal(m.cpa, null);
  assert.doesNotMatch(JSON.stringify(m), /NaN|Infinity/);
});
test('finite inputs cannot silently create infinite outputs', () => {
  assert.throws(() => campaignMetrics({spend: Number.MAX_VALUE, impressions: 1}), RangeError);
});
test('unit economics distinguishes target CPA from break-even CPA', () => {
  const m = unitEconomics(input);
  close(m.percentageFees, 5); close(m.refundReserve, 2); close(m.breakEvenCpa, 40); close(m.targetCpa, 30);
  assert.equal(m.targetFeasible, true);
});
test('infeasible target is not presented as a spending recommendation', () => {
  const m = unitEconomics({...input, desiredContribution: 45});
  assert.equal(m.breakEvenCpa, 40); assert.equal(m.targetCpa, null); assert.equal(m.targetFeasible, false);
  assert.ok(m.warnings.includes('TARGET_NOT_FEASIBLE'));
});
test('negative pre-ad contribution is flagged', () => {
  const m = unitEconomics({...input, variableCost: 60});
  assert.equal(m.breakEvenCpa, null); assert.equal(m.targetCpa, null);
  assert.ok(m.warnings.includes('NEGATIVE_CONTRIBUTION_BEFORE_ADS'));
});
test('required costs must be explicit and percentages bounded', () => {
  assert.throws(() => unitEconomics({...input, feePercent: undefined}), TypeError);
  assert.throws(() => unitEconomics({...input, feePercent: 101}), RangeError);
});
