import { campaignMetrics, unitEconomics } from '../src/index.js';

console.log('Synthetic campaign (BRL), for demonstration only:');
console.log(campaignMetrics({
  spend: 150, impressions: 10000, clicks: 300, visits: 240, checkoutStarts: 30,
  purchases: 12, grossRevenue: 238.8, fees: 20, variableCosts: 12, refundReserve: 8
}));
console.log('Hypothetical unit economics (BRL):');
console.log(unitEconomics({
  price: 50, feePercent: 10, refundReservePercent: 4,
  fixedFee: 1, variableCost: 2, desiredContribution: 10
}));
