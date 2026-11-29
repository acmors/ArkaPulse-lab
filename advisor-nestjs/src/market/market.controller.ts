import { Controller, Get } from '@nestjs/common';
import { MarketService } from './market.service.js';

@Controller('market')
export class MarketController {
    constructor(private readonly marketService: MarketService) {}

    @Get('thermometer')
    async getThermometer() {
        return this.marketService.getThermometer();
    }
}