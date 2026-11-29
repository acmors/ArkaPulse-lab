import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { Redis } from 'ioredis';
import { AssetPulse, MarketThermometer, MarketTrend } from './market.interfaces.js';

@Injectable()
export class MarketService {
    private readonly logger = new Logger(MarketService.name);
    private readonly redis: Redis;
    private readonly CACHE_KEY = 'arkapulse:market:thermometer';
    private readonly CACHE_TTL_SECONDS = 300; // 5 minutos

    constructor() {
        this.redis = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: Number(process.env.REDIS_PORT) || 6379,
        });
    }

    async getThermometer(): Promise<MarketThermometer> {
        const cached = await this.redis.get(this.CACHE_KEY);
        if (cached) {
            this.logger.log('Termômetro retornado do Redis Cache');
            return JSON.parse(cached) as MarketThermometer;
        }

        this.logger.log('Buscando cotações reais na AwesomeAPI e Brapi');
        const [currencies, brapiData] = await Promise.all([
            this.fetchCurrenciesAndCrypto(),
            this.fetchBrazilianStocks(),
        ]);

        const thermometer: MarketThermometer = {
            updatedAt: new Date().toISOString(),
            selicRate: brapiData.selic,
            assets: [...currencies, ...brapiData.stocks],
        };

        await this.redis.set(
            this.CACHE_KEY,
            JSON.stringify(thermometer),
            'EX',
            this.CACHE_TTL_SECONDS,
        );

        return thermometer;
    }

    async applySimulatedShock(symbol: string, changePercent: number): Promise<MarketThermometer> {
        const thermometer = await this.getThermometer();

        thermometer.updatedAt = new Date().toISOString();
        thermometer.assets = thermometer.assets.map((asset) => {
            if (asset.symbol.toUpperCase() === symbol.toUpperCase()) {
                return {
                    ...asset,
                    changePercent,
                    trend: this.classifyTrend(changePercent),
                };
            }
            return asset;
        });

        await this.redis.set(
            this.CACHE_KEY,
            JSON.stringify(thermometer),
            'EX',
            this.CACHE_TTL_SECONDS,
        );

        this.logger.warn(`Mudança de mercado simulado aplicado no Redis: ${symbol} (${changePercent}%)`);
        return thermometer;
    }

    private async fetchCurrenciesAndCrypto(): Promise<AssetPulse[]> {
        try {
            const { data } = await axios.get(
                'https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL,BTC-BRL',
                { timeout: 5000 },
            );

            const items = [
                { key: 'USDBRL', symbol: 'USD-BRL', name: 'Dólar Americano' },
                { key: 'EURBRL', symbol: 'EUR-BRL', name: 'Euro' },
                { key: 'BTCBRL', symbol: 'BTC-BRL', name: 'Bitcoin' },
            ];

            return items.map(({ key, symbol, name }) => {
                const quote = data[key];
                const changePercent = Number(quote.pctChange);
                return {
                    symbol,
                    name,
                    price: Number(quote.bid),
                    changePercent,
                    trend: this.classifyTrend(changePercent),
                };
            });
        } catch (error) {
            this.logger.warn('X Falha na AwesomeAPI necessário verificar. Usando fallback de moedas.');
            return [
                { symbol: 'USD-BRL', name: 'Dólar Americano', price: 5.75, changePercent: -0.9, trend: 'BEAR' },
                { symbol: 'EUR-BRL', name: 'Euro', price: 6.15, changePercent: 0.2, trend: 'NEUTRAL' },
                { symbol: 'BTC-BRL', name: 'Bitcoin', price: 520000, changePercent: 2.1, trend: 'BULL' },
            ];
        }
    }

    private async fetchBrazilianStocks(): Promise<{ selic: number; stocks: AssetPulse[] }> {
        const token = process.env.BRAPI_TOKEN;
        try {
            if (!token) throw new Error('BRAPI_TOKEN não configurado');

            const { data } = await axios.get(
                `https://brapi.dev/api/quote/PETR4,ITUB4,VALE3?token=${token}`,
                { timeout: 5000 },
            );

            const stocks: AssetPulse[] = data.results.map((item: any) => {
                const changePercent = Number((item.regularMarketChangePercent ?? 0).toFixed(2));
                return {
                    symbol: item.symbol,
                    name: item.shortName || item.symbol,
                    price: Number(item.regularMarketPrice),
                    changePercent,
                    trend: this.classifyTrend(changePercent),
                };
            });

            return { selic: 10.75, stocks };
        } catch (error) {
            this.logger.warn('⚠X Falha/sem token na Brapi usando fallback da B3.');
            return {
                selic: 10.75,
                stocks: [
                    { symbol: 'PETR4', name: 'Petrobras PN', price: 38.2, changePercent: 1.45, trend: 'BULL' },
                    { symbol: 'ITUB4', name: 'Itaú Unibanco PN', price: 34.8, changePercent: 0.3, trend: 'NEUTRAL' },
                    { symbol: 'VALE3', name: 'Vale ON', price: 61.5, changePercent: -1.2, trend: 'BEAR' },
                ],
            };
        }
    }

    private classifyTrend(changePercent: number): MarketTrend {
        if (changePercent >= 0.5) return 'BULL';
        if (changePercent <= -0.5) return 'BEAR';
        return 'NEUTRAL';
    }
}