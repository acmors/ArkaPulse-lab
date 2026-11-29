import { Body, Controller, Post } from '@nestjs/common';
import { MarketService } from '../market/market.service.js';
import { AdvisorQueueService } from './advisor-queue.service.js';

interface SimulateAlertDto {
    symbol: string;
    changePercent: number;
    affectedGoalType: string;
}

@Controller('market')
export class MarketAlertController {
    constructor(
        private readonly marketService: MarketService,
        private readonly advisorQueueService: AdvisorQueueService,
    ) {}

    @Post('simulate-alert')
    async simulateAlert(@Body() body: SimulateAlertDto) {
        const updatedMarket = await this.marketService.applySimulatedShock(
            body.symbol,
            body.changePercent,
        );

        const trend = body.changePercent >= 0.5 ? 'BULL' : body.changePercent <= -0.5 ? 'BEAR' : 'NEUTRAL';

        this.advisorQueueService.publishMarketAlert({
            symbol: body.symbol,
            changePercent: body.changePercent,
            trend,
            affectedGoalType: body.affectedGoalType,
        });

        return {
            message: 'Alerta de mercado disparado via RabbitMQ.',
            alert: { ...body, trend },
            thermometer: updatedMarket,
        };
    }
}