/** Missing values are null, never silently interpreted as zero. */
function optionalNumber(value, name, { max = Infinity, integer = false } = {}) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > max || (integer && !Number.isSafeInteger(value))) {
    throw new RangeError(`${name} must be a finite non-negative ${integer ? 'safe integer' : 'number'}${max === Infinity ? '' : ` <= ${max}`}`);
  }
  return value;
}
function numberRequired(value, name, constraints) {
  const result = optionalNumber(value, name, constraints);
  if (result === null) throw new TypeError(`${name} is required`);
  return result;
}
function object(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError('Expected an input object');
  return value;
}
function finite(value) {
  if (!Number.isFinite(value)) throw new RangeError('Calculation exceeds finite numeric range');
  return value;
}
function ratio(numerator, denominator, multiplier = 1) {
  return numerator === null || denominator === null || denominator === 0 ? null : finite((numerator / denominator) * multiplier);
}
function difference(amount, ...costs) {
  return [amount, ...costs].includes(null) ? null : finite(costs.reduce((balance, cost) => balance - cost, amount));
}

/**
 * Calculate descriptive campaign metrics from one comparable reporting window.
 * Currency amounts must all use the same currency. Fees, variable costs and
 * refund reserve must be non-overlapping totals for this window.
 */
export function campaignMetrics(raw) {
  const input = object(raw);
  const spend = optionalNumber(input.spend, 'spend');
  const impressions = optionalNumber(input.impressions, 'impressions', { integer: true });
  const clicks = optionalNumber(input.clicks, 'clicks', { integer: true });
  const visits = optionalNumber(input.visits, 'visits', { integer: true });
  const checkoutStarts = optionalNumber(input.checkoutStarts, 'checkoutStarts', { integer: true });
  const purchases = optionalNumber(input.purchases, 'purchases', { integer: true });
  const grossRevenue = optionalNumber(input.grossRevenue, 'grossRevenue');
  const fees = optionalNumber(input.fees, 'fees');
  const variableCosts = optionalNumber(input.variableCosts, 'variableCosts');
  const refundReserve = optionalNumber(input.refundReserve, 'refundReserve');
  const warnings = [];
  if (clicks !== null && impressions !== null && clicks > impressions) warnings.push('CLICKS_EXCEED_IMPRESSIONS');
  if (purchases !== null && visits !== null && purchases > visits) warnings.push('PURCHASES_EXCEED_VISITS');
  if (purchases !== null && checkoutStarts !== null && purchases > checkoutStarts) warnings.push('PURCHASES_EXCEED_CHECKOUT_STARTS');
  if (grossRevenue !== null && purchases === 0 && grossRevenue > 0) warnings.push('REVENUE_WITHOUT_PURCHASES');
  const missing = Object.entries({ spend, impressions, clicks, visits, checkoutStarts, purchases, grossRevenue, fees, variableCosts, refundReserve })
    .filter(([, value]) => value === null).map(([name]) => name);
  return {
    cpm: ratio(spend, impressions, 1000),
    ctrPercent: warnings.includes('CLICKS_EXCEED_IMPRESSIONS') ? null : ratio(clicks, impressions, 100),
    cpc: ratio(spend, clicks),
    cpa: ratio(spend, purchases),
    grossRoas: ratio(grossRevenue, spend),
    pageConversionPercent: warnings.includes('PURCHASES_EXCEED_VISITS') ? null : ratio(purchases, visits, 100),
    checkoutConversionPercent: warnings.includes('PURCHASES_EXCEED_CHECKOUT_STARTS') ? null : ratio(purchases, checkoutStarts, 100),
    estimatedContribution: difference(grossRevenue, spend, fees, variableCosts, refundReserve),
    missing,
    warnings
  };
}

/**
 * Calculate the advertising cost per sale that would leave zero contribution
 * or the chosen contribution target. Percentages apply to gross unit revenue,
 * from 0 to 100; fixedFee and variableCost are amounts per sale.
 */
export function unitEconomics(raw) {
  const input = object(raw);
  const price = numberRequired(input.price, 'price');
  const feePercent = numberRequired(input.feePercent, 'feePercent', { max: 100 });
  const refundReservePercent = numberRequired(input.refundReservePercent, 'refundReservePercent', { max: 100 });
  const fixedFee = numberRequired(input.fixedFee, 'fixedFee');
  const variableCost = numberRequired(input.variableCost, 'variableCost');
  const desiredContribution = numberRequired(input.desiredContribution, 'desiredContribution');
  const percentageFees = finite(price * (feePercent / 100));
  const refundReserve = finite(price * (refundReservePercent / 100));
  const contributionBeforeAds = difference(price, percentageFees, refundReserve, fixedFee, variableCost);
  const target = finite(contributionBeforeAds - desiredContribution);
  const warnings = [];
  if (contributionBeforeAds < 0) warnings.push('NEGATIVE_CONTRIBUTION_BEFORE_ADS');
  if (target < 0) warnings.push('TARGET_NOT_FEASIBLE');
  return {
    percentageFees,
    refundReserve,
    contributionBeforeAds,
    breakEvenCpa: contributionBeforeAds >= 0 ? contributionBeforeAds : null,
    targetCpa: target >= 0 ? target : null,
    targetFeasible: target >= 0,
    warnings
  };
}
