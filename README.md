# Radar Lab Metrics

A small, dependency-free JavaScript library for transparent campaign metrics and unit economics. Built as a standalone open-source companion to Radar Lab, a digital-marketing workflow tool being developed in Brazil.

**Status:** early prototype (0.1.0). This is an independent module, not the commercial platform. No external adoption statistics are claimed. It is not yet distributed through npm; this repository is the source distribution.

## Why this exists

Small teams building marketing dashboards often need the same basic calculations. Missing information, zero denominators and inconsistent reporting windows can yield misleading output if handled carelessly. This library makes those cases explicit and provides deterministic formulas, typed interfaces and reproducible synthetic examples. It does not use network requests, API keys, customer datasets, tracking or external dependencies.

## Quick start

Requires Node.js 20 or later. Clone or download the repository and run:

```sh
npm test
npm run demo
```

Example for use within a local source checkout:

```js
import { campaignMetrics, unitEconomics } from './src/index.js';

const campaign = campaignMetrics({
  spend: 150, impressions: 10000, clicks: 300,
  purchases: 12, grossRevenue: 238.80
});
console.log(campaign.cpa); // 12.5
console.log(campaign.grossRoas); // approximately 1.592

const plan = unitEconomics({
  price: 50, feePercent: 10, refundReservePercent: 4,
  fixedFee: 1, variableCost: 2, desiredContribution: 10
});
console.log(plan.breakEvenCpa); // 40
console.log(plan.targetCpa); // 30
```

Inputs use one currency and one comparable reporting window. Percentages are expressed as 0–100, not fractions; monetary values are ordinary numbers (round for display, not intermediate calculations).

| Output | Calculation / handling |
|---|---|
| CPM | spend / impressions × 1,000 |
| CTR | clicks / impressions × 100 |
| CPC | spend / clicks |
| CPA | spend / purchases |
| Gross ROAS | gross revenue / spend |
| Page conversion | purchases / visits × 100 |
| Checkout conversion | purchases / checkout starts × 100 |
| Estimated contribution | gross revenue − spend − fees − variable costs − refund reserve |
| Break-even CPA | price − percentage fees − fixed fee − variable cost − refund reserve |
| Target CPA | break-even CPA − desired unit contribution |

Absent data and ratios with zero denominators return `null`; an actual zero remains zero. If funnel counts violate comparable-stage assumptions, affected percentage metrics are suppressed with a warning. Multiple events per person or attribution differences may explain a flagged count; check source and event definitions before interpreting it. Non-finite values and negative inputs are rejected. Fees, costs and reserves must not overlap. The contribution estimate excludes fixed overhead and taxes unless captured in appropriate non-overlapping costs; it is not accounting profit. Target CPA is not an instruction to spend.

TypeScript declarations are provided. The library is deterministic and does not predict sales, guarantee performance or recommend budgets.

## Development and contribution

See [CONTRIBUTING.md](CONTRIBUTING.md), [ROADMAP.md](ROADMAP.md), [SECURITY.md](SECURITY.md) and the [Portuguese documentation](README.pt-BR.md).

## License

MIT. See [LICENSE](LICENSE).
