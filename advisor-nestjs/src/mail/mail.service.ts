import { Injectable, Logger } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';

@Injectable()
export class MailService {
    private readonly logger = new Logger(MailService.name);
    private readonly transporter: Transporter | null;

    constructor() {
        const user = process.env.MAIL_USER;
        const pass = process.env.MAIL_PASS;

        this.transporter =
            user && pass
                ? nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user, pass },
                })
                : null;
    }

    async sendVerificationEmail(name: string, email: string, code: string): Promise<void> {
        if (!this.transporter) {
            this.logger.warn(`[DEV - Sem MAIL_USER/MAIL_PASS] Código para ${email}: ${code}`);
            return;
        }

        await this.transporter.sendMail({
            from: `"ArkaPulse" <${process.env.MAIL_USER}>`,
            to: email,
            subject: 'ArkaPulse — Seu código de verificação',
            html: `
        <h2>Olá, ${name}!</h2>
        <p>Use o código abaixo para ativar sua conta no <strong>ArkaPulse</strong>:</p>
        <h1 style="letter-spacing: 6px; color: #10b981;">${code}</h1>
      `,
        });

        this.logger.log(`E-mail de verificação enviado via Gmail SMTP para ${email}`);
    }
}