import { Module } from '@nestjs/common';
import { MarketModule } from '../market/market.module.js';
import { MailModule } from '../mail/mail.module.js';
import { GroqAdvisorService } from './groq-advisor.service.js';
import { AdvisorQueueService } from './advisor-queue.service.js';
import { MarketAlertController } from './market-alert.controller.js';

@Module({
    imports: [MarketModule, MailModule],
    providers: [GroqAdvisorService, AdvisorQueueService],
    controllers: [MarketAlertController],
})
export class AdvisorModule {}