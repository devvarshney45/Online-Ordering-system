"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var NotificationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsService = exports.NotificationType = void 0;
const common_1 = require("@nestjs/common");
const event_emitter_1 = require("@nestjs/event-emitter");
const bullmq_1 = require("bullmq");
const prisma_service_1 = require("../../common/prisma.service");
const email_service_1 = require("./email.service");
var NotificationType;
(function (NotificationType) {
    NotificationType["ORDER_CREATED"] = "order.created";
    NotificationType["ORDER_STATUS_CHANGED"] = "order.status.changed";
    NotificationType["ORDER_CANCELLED"] = "order.cancelled";
    NotificationType["PAYMENT_SUCCEEDED"] = "order.payment.succeeded";
    NotificationType["PAYMENT_FAILED"] = "order.payment.failed";
    NotificationType["DELIVERY_ASSIGNED"] = "order.delivery.assigned";
    NotificationType["ORDER_DELIVERED"] = "order.delivered";
})(NotificationType || (exports.NotificationType = NotificationType = {}));
let NotificationsService = NotificationsService_1 = class NotificationsService {
    prisma;
    emailService;
    logger = new common_1.Logger(NotificationsService_1.name);
    queue;
    worker;
    QUEUE_NAME = 'notifications';
    constructor(prisma, emailService) {
        this.prisma = prisma;
        this.emailService = emailService;
    }
    onModuleInit() {
        const redisHost = process.env.REDIS_HOST || 'localhost';
        const redisPort = parseInt(process.env.REDIS_PORT || '6379', 10);
        const connection = {
            host: redisHost,
            port: redisPort,
            lazyConnect: true,
            maxRetriesPerRequest: null,
        };
        this.queue = new bullmq_1.Queue(this.QUEUE_NAME, { connection });
        this.worker = new bullmq_1.Worker(this.QUEUE_NAME, async (job) => {
            await this.processNotification(job);
        }, { connection, autorun: false });
        this.worker.on('completed', (job) => {
            this.logger.log(`Notification job ${job.id} completed successfully`);
        });
        this.worker.on('failed', (job, err) => {
            this.logger.error(`Notification job ${job?.id} failed: ${err.message}`);
        });
        this.worker.run().catch((err) => {
            this.logger.warn(`BullMQ worker could not start: ${err.message}. Notifications will be queued or fall back to direct processing.`);
        });
        this.logger.log('NotificationsService initialized with BullMQ queue & Email integration');
    }
    async onModuleDestroy() {
        if (this.worker) {
            await this.worker.close();
        }
        if (this.queue) {
            await this.queue.close();
        }
    }
    async processNotification(job) {
        const { type, tenantId, orderId, data } = job.data;
        this.logger.log(`Processing notification: type=${type}, tenant=${tenantId}, order=${orderId}`);
        let order = null;
        try {
            order = await this.prisma.order.findUnique({
                where: { id: orderId },
                include: {
                    user: true,
                    tenant: true,
                    items: true,
                },
            });
        }
        catch (err) {
            this.logger.warn(`Could not fetch order ${orderId} details: ${err.message}`);
        }
        const emailTo = order?.user?.email || data['email'] || 'customer@example.com';
        const customerName = order?.user?.firstName ||
            data['customerName'] ||
            'Valued Customer';
        const tenantName = order?.tenant?.name || 'Gourmet Restaurant';
        const orderNumber = order?.orderNumber || data['orderNumber'] || orderId.slice(0, 8);
        const totalAmount = order ? Number(order.totalAmount) : data['totalAmount'];
        const emailData = {
            to: emailTo,
            customerName,
            tenantName,
            orderId,
            orderNumber,
            totalAmount,
            deliveryAddress: order?.deliveryAddress || data['deliveryAddress'],
            items: order?.items?.map((i) => ({
                name: i.name || 'Menu Item',
                quantity: i.quantity,
                price: Number(i.unitPrice),
            })),
        };
        switch (type) {
            case NotificationType.ORDER_CREATED:
                await this.emailService.sendOrderConfirmation(emailData);
                break;
            case NotificationType.ORDER_STATUS_CHANGED:
                emailData.newStatus = data['newStatus'];
                await this.emailService.sendStatusUpdate(emailData);
                break;
            case NotificationType.DELIVERY_ASSIGNED:
                emailData.otp = data['otp'];
                if (data['driverId']) {
                    try {
                        const driver = await this.prisma.user.findUnique({
                            where: { id: data['driverId'] },
                        });
                        if (driver) {
                            emailData.driverName = `${driver.firstName} ${driver.lastName}`;
                        }
                    }
                    catch {
                    }
                }
                await this.emailService.sendDeliveryOtp(emailData);
                break;
            case NotificationType.ORDER_DELIVERED:
                await this.emailService.sendDeliveryComplete(emailData);
                break;
            case NotificationType.ORDER_CANCELLED:
                await this.emailService.sendCancellation(emailData);
                break;
            case NotificationType.PAYMENT_SUCCEEDED:
                this.logger.log(`💳 Payment confirmation handled for order ${orderNumber}`);
                break;
            case NotificationType.PAYMENT_FAILED:
                this.logger.warn(`⚠️ Payment failure alert for order ${orderNumber}`);
                break;
            default:
                this.logger.warn(`Unhandled notification type: ${type}`);
        }
    }
    async enqueue(type, tenantId, orderId, data = {}) {
        const payload = {
            type,
            tenantId,
            orderId,
            data,
            createdAt: new Date().toISOString(),
        };
        try {
            await this.queue.add(type, payload);
            this.logger.log(`Enqueued notification: ${type} for order ${orderId}`);
        }
        catch (err) {
            this.logger.warn(`Failed to enqueue notification ${type} for order ${orderId} via Redis (${err.message}). Processing directly...`);
            setImmediate(() => {
                this.processNotification({ data: payload }).catch((procErr) => {
                    this.logger.error(`Direct notification processing failed: ${procErr.message}`);
                });
            });
        }
    }
    async handleOrderCreated(payload) {
        await this.enqueue(NotificationType.ORDER_CREATED, payload.tenantId, payload.orderId, {
            orderNumber: payload.orderNumber,
        });
    }
    async handleOrderStatusChanged(payload) {
        await this.enqueue(NotificationType.ORDER_STATUS_CHANGED, payload.tenantId, payload.orderId, {
            previousStatus: payload.previousStatus,
            newStatus: payload.newStatus,
        });
    }
    async handleOrderCancelled(payload) {
        await this.enqueue(NotificationType.ORDER_CANCELLED, payload.tenantId, payload.orderId);
    }
    async handlePaymentSucceeded(payload) {
        await this.enqueue(NotificationType.PAYMENT_SUCCEEDED, payload.tenantId, payload.orderId, {
            paymentIntentId: payload.paymentIntentId,
            totalAmount: payload.totalAmount,
        });
    }
    async handlePaymentFailed(payload) {
        await this.enqueue(NotificationType.PAYMENT_FAILED, payload.tenantId, payload.orderId, {
            paymentIntentId: payload.paymentIntentId,
        });
    }
    async handleDeliveryAssigned(payload) {
        await this.enqueue(NotificationType.DELIVERY_ASSIGNED, payload.tenantId, payload.orderId, {
            driverId: payload.driverId,
            otp: payload.otp,
        });
    }
    async handleOrderDelivered(payload) {
        await this.enqueue(NotificationType.ORDER_DELIVERED, payload.tenantId, payload.orderId, {
            driverId: payload.driverId,
        });
    }
};
exports.NotificationsService = NotificationsService;
__decorate([
    (0, event_emitter_1.OnEvent)('order.created'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handleOrderCreated", null);
__decorate([
    (0, event_emitter_1.OnEvent)('order.status.changed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handleOrderStatusChanged", null);
__decorate([
    (0, event_emitter_1.OnEvent)('order.cancelled'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handleOrderCancelled", null);
__decorate([
    (0, event_emitter_1.OnEvent)('order.payment.succeeded'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handlePaymentSucceeded", null);
__decorate([
    (0, event_emitter_1.OnEvent)('order.payment.failed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handlePaymentFailed", null);
__decorate([
    (0, event_emitter_1.OnEvent)('order.delivery.assigned'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handleDeliveryAssigned", null);
__decorate([
    (0, event_emitter_1.OnEvent)('order.delivered'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsService.prototype, "handleOrderDelivered", null);
exports.NotificationsService = NotificationsService = NotificationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        email_service_1.EmailService])
], NotificationsService);
//# sourceMappingURL=notifications.service.js.map