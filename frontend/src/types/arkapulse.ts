export type RiskProfile = 'CONSERVATIVE' | 'MODERATE' | 'AGGRESSIVE' | null;
export type GoalType = 'TRAVEL' | 'PURCHASE' | 'RETIREMENT' | 'INSURANCE_RESERVE';
export type GoalStatus = 'PENDING_AI' | 'COMPLETED' | 'FAILED';
export type MarketTrend = 'BULL' | 'BEAR' | 'NEUTRAL';

export interface Customer {
  id: number;
  name: string;
  email: string;
  isVerified?: boolean;
  verified?: boolean;
  riskProfile: RiskProfile;
  createdAt: string;
}

export interface CreateCustomerPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  responseCustomer: Customer;
}

export interface VerifyCodePayload {
  email: string;
  code: string;
}

export interface SuitabilityPayload {
  ageScore: number;
  lossToToleranceScore: number;
  experienceScore: number;
}

export interface CreateGoalPayload {
  customerId: number;
  type: GoalType;
  title: string;
  targetAmount: number;
  horizonMonths: number;
  status: GoalStatus;
}

export interface Goal {
  id: number;
  customerId: number;
  type: GoalType;
  title: string;
  targetAmount: number;
  horizonMonths: number;
  status: GoalStatus;
  createdAt: string;
}

export interface SuggestedMixItem {
  assetClass: string;
  percentage: number;
  reason: string;
}

export interface Recommendation {
  id: number;
  goalId: number;
  headline: string;
  explanation: string;
  avoidWarning: string;
  suggestedMixJson: string;
  marketSnapshotJson: string;
  createdAt: string;
}

export interface AssetPulse {
  symbol: string;
  name: string;
  price: number;
  changePercent: number;
  trend: MarketTrend;
}

export interface MarketThermometer {
  updatedAt: string;
  selicRate: number;
  assets: AssetPulse[];
}

export interface SimulateAlertPayload {
  symbol: string;
  changePercent: number;
  affectedGoalType: GoalType;
}
