import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MarketModule } from './market/market.module.js';
import { MailModule } from './mail/mail.module.js';
import { AdvisorModule } from './advisor/advisor.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MarketModule,
    MailModule,
    AdvisorModule,
  ],
})
export class AppModule {}