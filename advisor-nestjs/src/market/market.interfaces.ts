export type MarketTrend = 'BULL' | 'BEAR' | 'NEUTRAL';

export interface AssetPulse{
    symbol: string;
    name: string;
    price: number;
    changePercent: number;
    trend: MarketTrend;
}

export interface MarketThermometer{
    updatedAt: string;
    selicRate: number;
    assets: AssetPulse[];
}