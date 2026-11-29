export interface AdviceRequestEvent {
    goalId: number;
    customerId: number;
    customerName: string;
    riskProfile: string;
    goalType: string;
    goalTitle: string;
    targetAmount: number;
    horizonMonths: number;
}

export interface AdviceResponseEvent {
    goalId: number;
    headline: string;
    explanation: string;
    avoidWarning: string;
    suggestedMixJson: string;
    marketSnapshotJson: string;
}

export interface EmailVerificationEvent {
    name: string;
    email: string;
    code: string;
}

export interface AiParsedAdvice {
    headline: string;
    explanation: string;
    avoidWarning: string;
    suggestedMix: Array<{ assetClass: string; percentage: number; reason: string }>;
}