import { Injectable, Logger } from '@nestjs/common';
import Groq from 'groq-sdk';
import type { MarketThermometer } from '../market/market.interfaces.js';
import type { AdviceRequestEvent, AiParsedAdvice } from './advisor.interfaces.ts';

@Injectable()
export class GroqAdvisorService {
    private readonly logger = new Logger(GroqAdvisorService.name);
    private readonly groq: Groq;

    constructor() {
        this.groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    }

    async generateAdvice(
        request: AdviceRequestEvent,
        market: MarketThermometer,
    ): Promise<AiParsedAdvice> {
        const systemPrompt = `Você é um consultor financeiro educacional brasileiro do app ArkaPulse.
                              Responda ESTRITAMENTE em JSON válido com exatamente estas chaves:
                              {
                                "headline": "Frase curta de destaque (máx 120 caracteres)",
                                "explanation": "Explicação simples e direta cruzando o perfil, objetivo, prazo e as altas/baixas do mercado hoje",
                                "avoidWarning": "O que o cliente deve evitar neste objetivo",
                                "suggestedMix": [
                                    { "assetClass": "Nome do investimento", "percentage": 70, "reason": "Motivo simples" }
                                ]
                              }`;

        const marketSummary = market.assets
            .map((a) => `${a.symbol} (${a.name}): R$ ${a.price} | variação ${a.changePercent}% | tendência ${a.trend}`)
            .join('\n');

        const userPrompt = `Cliente: ${request.customerName}
        Perfil de Risco: ${request.riskProfile}
        Objetivo: ${request.goalType} (${request.goalTitle})
        Valor Alvo: R$ ${request.targetAmount}
        Prazo: ${request.horizonMonths} meses

        Termômetro do Mercado Hoje (Selic: ${market.selicRate}%):
        ${marketSummary}`;

        const rawJson = await this.callGroqWithFallback(systemPrompt, userPrompt);
        return JSON.parse(rawJson) as AiParsedAdvice;
    }

    private async callGroqWithFallback(systemPrompt: string, userPrompt: string): Promise<string> {
        try {
            this.logger.log('Chamando modelo Groq (openai/gpt-oss-120b)...');
            return await this.requestCompletion('openai/gpt-oss-120b', systemPrompt, userPrompt);
        } catch (error: any) {
            this.logger.warn(`X Falha/Rate Limit no 120b (${error?.status ?? error?.message}). Acionando fallback openai/gpt-oss-120b`);
            return await this.requestCompletion('openai/gpt-oss-20b', systemPrompt, userPrompt);
        }
    }

    private async requestCompletion(
        model: string,
        systemPrompt: string,
        userPrompt: string,
    ): Promise<string> {
        const completion = await this.groq.chat.completions.create({
            model,
            temperature: 0.4,
            response_format: { type: 'json_object' },
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
        });

        return completion.choices[0]?.message?.content ?? '{}';
    }
}