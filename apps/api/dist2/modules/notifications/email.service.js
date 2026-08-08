"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = require('nodemailer');
let EmailService = EmailService_1 = class EmailService {
    logger = new common_1.Logger(EmailService_1.name);
    transporter;
    previewAccount;
    fromAddress;
    async onModuleInit() {
        await this.initTransporter();
    }
    async initTransporter() {
        const smtpHost = process.env.SMTP_HOST;
        const smtpUser = process.env.SMTP_USER;
        const smtpPass = process.env.SMTP_PASS;
        const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
        if (smtpHost && smtpUser && smtpPass) {
            this.transporter = nodemailer.createTransport({
                host: smtpHost,
                port: smtpPort,
                secure: smtpPort === 465,
                auth: { user: smtpUser, pass: smtpPass },
                tls: { rejectUnauthorized: false },
            });
            this.fromAddress = process.env.SMTP_FROM || `"Restaurant SaaS" <${smtpUser}>`;
            this.logger.log(`✉️  Email service initialized with SMTP: ${smtpHost}:${smtpPort}`);
        }
        else {
            try {
                const testAccount = await nodemailer.createTestAccount();
                this.previewAccount = {
                    user: testAccount.user,
                    pass: testAccount.pass,
                    host: testAccount.smtp.host,
                };
                this.transporter = nodemailer.createTransport({
                    host: testAccount.smtp.host,
                    port: testAccount.smtp.port,
                    secure: testAccount.smtp.secure,
                    auth: { user: testAccount.user, pass: testAccount.pass },
                });
                this.fromAddress = `"Restaurant SaaS [Dev]" <${testAccount.user}>`;
                this.logger.log(`✉️  Email service using Ethereal test account: ${testAccount.user}. Preview URLs will be logged.`);
            }
            catch {
                this.logger.warn('⚠️  Could not create Ethereal test account. Emails will only be logged.');
                this.transporter = nodemailer.createTransport({ jsonTransport: true });
                this.fromAddress = '"Restaurant SaaS" <noreply@restaurantsaas.local>';
            }
        }
    }
    async send(to, subject, html, text) {
        try {
            const info = await this.transporter.sendMail({
                from: this.fromAddress,
                to,
                subject,
                text,
                html,
            });
            const preview = nodemailer.getTestMessageUrl(info);
            if (preview) {
                this.logger.log(`✉️  Email sent to ${to} | Preview URL: ${preview}`);
            }
            else {
                this.logger.log(`✉️  Email sent to ${to} | Message ID: ${info.messageId}`);
            }
            return info;
        }
        catch (err) {
            this.logger.error(`❌ Failed to send email to ${to}: ${err.message}`);
        }
    }
    async sendOrderConfirmation(data) {
        const subject = `Order Confirmed #${data.orderNumber} — ${data.tenantName}`;
        const itemsHtml = data.items
            ? data.items
                .map((i) => `<tr><td>${i.name}</td><td>${i.quantity}</td><td>$${i.price.toFixed(2)}</td></tr>`)
                .join('')
            : '';
        const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#2563eb;padding:24px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">✅ Order Confirmed!</h1>
        </div>
        <div style="padding:24px">
          <p>Hi <strong>${data.customerName}</strong>,</p>
          <p>Your order <strong>#${data.orderNumber}</strong> has been received and is being prepared.</p>
          ${itemsHtml ? `
          <h3 style="color:#1e40af">Order Items</h3>
          <table style="width:100%;border-collapse:collapse">
            <thead><tr style="background:#f3f4f6">
              <th style="text-align:left;padding:8px">Item</th>
              <th style="text-align:left;padding:8px">Qty</th>
              <th style="text-align:left;padding:8px">Price</th>
            </tr></thead>
            <tbody>${itemsHtml}</tbody>
          </table>` : ''}
          ${data.totalAmount ? `<p style="font-size:18px;margin-top:16px">Total: <strong>$${data.totalAmount.toFixed(2)}</strong></p>` : ''}
          <p style="color:#6b7280;font-size:14px;margin-top:24px">Thank you for ordering from ${data.tenantName}!</p>
        </div>
      </div>`;
        const text = `Order Confirmed #${data.orderNumber}\n\nHi ${data.customerName},\nYour order has been received.\nTotal: $${data.totalAmount?.toFixed(2) || 'N/A'}\n\nThank you from ${data.tenantName}!`;
        await this.send(data.to, subject, html, text);
    }
    async sendStatusUpdate(data) {
        const subject = `Order #${data.orderNumber} Update — ${data.newStatus?.replace(/_/g, ' ')}`;
        const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#059669;padding:24px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">📦 Order Update</h1>
        </div>
        <div style="padding:24px">
          <p>Hi <strong>${data.customerName}</strong>,</p>
          <p>Your order <strong>#${data.orderNumber}</strong> status has been updated to:</p>
          <div style="background:#f0fdf4;border:2px solid #059669;border-radius:8px;padding:16px;text-align:center;margin:16px 0">
            <span style="font-size:24px;font-weight:bold;color:#059669">${data.newStatus?.replace(/_/g, ' ')}</span>
          </div>
          <p style="color:#6b7280;font-size:14px">Order ID: ${data.orderId}</p>
        </div>
      </div>`;
        const text = `Order #${data.orderNumber} is now: ${data.newStatus?.replace(/_/g, ' ')}`;
        await this.send(data.to, subject, html, text);
    }
    async sendDeliveryOtp(data) {
        const subject = `🔐 Your Delivery OTP for Order #${data.orderNumber}`;
        const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#7c3aed;padding:24px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">🚗 Your Delivery is on the Way!</h1>
        </div>
        <div style="padding:24px">
          <p>Hi <strong>${data.customerName}</strong>,</p>
          <p>Great news! Your order <strong>#${data.orderNumber}</strong> is out for delivery${data.driverName ? ` with <strong>${data.driverName}</strong>` : ''}.</p>
          <p>When the driver arrives, show them this OTP to confirm delivery:</p>
          <div style="background:#f5f3ff;border:3px solid #7c3aed;border-radius:12px;padding:24px;text-align:center;margin:20px 0">
            <div style="font-size:48px;font-weight:bold;letter-spacing:12px;color:#7c3aed">${data.otp}</div>
            <p style="color:#6b7280;font-size:12px;margin-top:8px">Do not share this code with anyone other than your delivery driver</p>
          </div>
          ${data.deliveryAddress ? `<p><strong>Delivery to:</strong> ${data.deliveryAddress}</p>` : ''}
          <p style="color:#6b7280;font-size:14px;margin-top:16px">This OTP will expire once used or if the order is cancelled.</p>
        </div>
      </div>`;
        const text = `Your delivery OTP for order #${data.orderNumber}: ${data.otp}\n\nDo NOT share this with anyone except your delivery driver.`;
        await this.send(data.to, subject, html, text);
    }
    async sendDeliveryComplete(data) {
        const subject = `Order #${data.orderNumber} Delivered Successfully!`;
        const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#10b981;padding:24px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">✅ Order Delivered!</h1>
        </div>
        <div style="padding:24px">
          <p>Hi <strong>${data.customerName}</strong>,</p>
          <p>Your order <strong>#${data.orderNumber}</strong> has been delivered successfully. Enjoy your meal!</p>
          <p style="color:#6b7280;font-size:14px">Thank you for choosing ${data.tenantName}. We hope to see you again soon!</p>
        </div>
      </div>`;
        const text = `Your order #${data.orderNumber} has been delivered. Thank you from ${data.tenantName}!`;
        await this.send(data.to, subject, html, text);
    }
    async sendCancellation(data) {
        const subject = `Order #${data.orderNumber} Cancelled`;
        const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden">
        <div style="background:#ef4444;padding:24px;text-align:center">
          <h1 style="color:#fff;margin:0;font-size:22px">❌ Order Cancelled</h1>
        </div>
        <div style="padding:24px">
          <p>Hi <strong>${data.customerName}</strong>,</p>
          <p>Your order <strong>#${data.orderNumber}</strong> has been cancelled.</p>
          <p>If you have questions, please contact ${data.tenantName} directly.</p>
        </div>
      </div>`;
        const text = `Your order #${data.orderNumber} has been cancelled. Contact ${data.tenantName} for details.`;
        await this.send(data.to, subject, html, text);
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)()
], EmailService);
//# sourceMappingURL=email.service.js.map