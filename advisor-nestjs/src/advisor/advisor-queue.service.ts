import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import amqp from 'amqplib';
import { MarketService } from '../market/market.service.js';
import { MailService } from '../mail/mail.service.js';
import { GroqAdvisorService } from './groq-advisor.service.js';
import type {
    AdviceRequestEvent,
    AdviceResponseEvent,
    EmailVerificationEvent,
} from './advisor.interfaces.js';

@Injectable()
export class AdvisorQueueService implements OnModuleInit {
    private readonly logger = new Logger(AdvisorQueueService.name);
    private readonly EXCHANGE = 'advisor.exchange';
    private readonly REQUEST_QUEUE = 'advisor.request.queue';
    private readonly RESPONSE_ROUTING_KEY = 'advisor.response';
    private readonly EMAIL_QUEUE = 'email.verification.queue';
    private channel: amqp.Channel;

    private readonly QUEUE_ARGS = {
        'x-dead-letter-exchange': 'advisor.dlx',
        'x-dead-letter-routing-key': 'advisor.dlq',
    };

    constructor(
        private readonly marketService: MarketService,
        private readonly groqAdvisorService: GroqAdvisorService,
        private readonly mailService: MailService,
    ) {}

    async onModuleInit(): Promise<void> {
        const url = process.env.RABBITMQ_URL || 'amqp://kali:kali@127.0.0.1:5672';
        const connection = await amqp.connect(url);
        this.channel = await connection.createChannel();

        await this.channel.assertExchange(this.EXCHANGE, 'direct', { durable: true });
        await this.channel.assertQueue(this.REQUEST_QUEUE, { durable: true, arguments: this.QUEUE_ARGS });
        await this.channel.assertQueue(this.EMAIL_QUEUE, { durable: true, arguments: this.QUEUE_ARGS });

        this.logger.log('Conectado ao RabbitMQ e escutando filas de IA e email...');

        await this.channel.consume(this.REQUEST_QUEUE, async (msg) => {
            if (!msg) return;
            try {
                const request = JSON.parse(msg.content.toString()) as AdviceRequestEvent;
                this.logger.log(`Pedido de IA recebido para Goal id: ${request.goalId}`);

                const market = await this.marketService.getThermometer();
                const aiResult = await this.groqAdvisorService.generateAdvice(request, market);

                const responseEvent: AdviceResponseEvent = {
                    goalId: request.goalId,
                    headline: aiResult.headline,
                    explanation: aiResult.explanation,
                    avoidWarning: aiResult.avoidWarning,
                    suggestedMixJson: JSON.stringify(aiResult.suggestedMix),
                    marketSnapshotJson: JSON.stringify(market),
                };

                this.channel.publish(
                    this.EXCHANGE,
                    this.RESPONSE_ROUTING_KEY,
                    Buffer.from(JSON.stringify(responseEvent)),
                    { contentType: 'application/json', persistent: true },
                );

                this.logger.log(`Palpite da IA devolvido para o core (Goal ID: ${request.goalId})`);
                this.channel.ack(msg);
            } catch (error) {
                this.logger.error('X Erro ao processar pedido de IA', error);
                this.channel.nack(msg, false, false);
            }
        });

        await this.channel.consume(this.EMAIL_QUEUE, async (msg) => {
            if (!msg) return;
            try {
                const event = JSON.parse(msg.content.toString()) as EmailVerificationEvent;
                await this.mailService.sendVerificationEmail(event.name, event.email, event.code);
                this.channel.ack(msg);
            } catch (error) {
                this.logger.error('X Erro ao enviar email de verificação', error);
                this.channel.nack(msg, false, false);
            }
        });
    }

    publishMarketAlert(event: {
        symbol: string;
        changePercent: number;
        trend: string;
        affectedGoalType: string;
    }): void {
        this.channel.publish(
            this.EXCHANGE,
            'market.alert',
            Buffer.from(JSON.stringify(event)),
            { contentType: 'application/json', persistent: true },
        );
        this.logger.warn(`!! Alerta de mercado publicado em market.alert: ${event.symbol} (${event.changePercent}%)`);
    }
}