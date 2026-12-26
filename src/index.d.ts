export interface CampaignInput {
  spend?: number | null;
  impressions?: number | null;
  clicks?: number | null;
  visits?: number | null;
  checkoutStarts?: number | null;
  purchases?: number | null;
  grossRevenue?: number | null;
  fees?: number | null;
  variableCosts?: number | null;
  refundReserve?: number | null;
}
export type CampaignWarning = 'CLICKS_EXCEED_IMPRESSIONS' | 'PURCHASES_EXCEED_VISITS' | 'PURCHASES_EXCEED_CHECKOUT_STARTS' | 'REVENUE_WITHOUT_PURCHASES';
export interface CampaignMetrics {
  cpm: number | null;
  ctrPercent: number | null;
  cpc: number | null;
  cpa: number | null;
  grossRoas: number | null;
  pageConversionPercent: number | null;
  checkoutConversionPercent: number | null;
  estimatedContribution: number | null;
  missing: (keyof CampaignInput)[];
  warnings: CampaignWarning[];
}
export function campaignMetrics(input: CampaignInput): CampaignMetrics;

export interface UnitEconomicsInput {
  price: number;
  feePercent: number;
  refundReservePercent: number;
  fixedFee: number;
  variableCost: number;
  desiredContribution: number;
}
export interface UnitEconomics {
  percentageFees: number;
  refundReserve: number;
  contributionBeforeAds: number;
  breakEvenCpa: number | null;
  targetCpa: number | null;
  targetFeasible: boolean;
  warnings: ('NEGATIVE_CONTRIBUTION_BEFORE_ADS' | 'TARGET_NOT_FEASIBLE')[];
}
export function unitEconomics(input: UnitEconomicsInput): UnitEconomics;
