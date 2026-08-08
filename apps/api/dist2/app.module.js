"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const event_emitter_1 = require("@nestjs/event-emitter");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_module_1 = require("./common/prisma.module");
const redis_service_1 = require("./common/redis.service");
const env_validation_1 = require("./common/env.validation");
const auth_module_1 = require("./modules/auth/auth.module");
const menu_module_1 = require("./modules/menu/menu.module");
const cart_module_1 = require("./modules/cart/cart.module");
const orders_module_1 = require("./modules/orders/orders.module");
const branches_module_1 = require("./modules/branches/branches.module");
const qr_codes_module_1 = require("./modules/qr-codes/qr-codes.module");
const kitchen_module_1 = require("./modules/kitchen/kitchen.module");
const notifications_module_1 = require("./modules/notifications/notifications.module");
const reporting_module_1 = require("./modules/reporting/reporting.module");
const coupons_module_1 = require("./modules/coupons/coupons.module");
const loyalty_module_1 = require("./modules/loyalty/loyalty.module");
const tenants_module_1 = require("./modules/tenants/tenants.module");
const payments_module_1 = require("./modules/payments/payments.module");
const checkout_module_1 = require("./modules/checkout/checkout.module");
const customers_module_1 = require("./modules/customers/customers.module");
const delivery_module_1 = require("./modules/delivery/delivery.module");
const admin_config_module_1 = require("./modules/admin-config/admin-config.module");
const tables_module_1 = require("./modules/tables/tables.module");
const inventory_module_1 = require("./modules/inventory/inventory.module");
const shifts_module_1 = require("./modules/shifts/shifts.module");
const subscriptions_module_1 = require("./modules/subscriptions/subscriptions.module");
const pos_module_1 = require("./modules/pos/pos.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                validate: env_validation_1.validateEnvironment,
            }),
            event_emitter_1.EventEmitterModule.forRoot(),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            menu_module_1.MenuModule,
            cart_module_1.CartModule,
            orders_module_1.OrdersModule,
            branches_module_1.BranchesModule,
            qr_codes_module_1.QrCodesModule,
            kitchen_module_1.KitchenModule,
            notifications_module_1.NotificationsModule,
            reporting_module_1.ReportingModule,
            coupons_module_1.CouponsModule,
            loyalty_module_1.LoyaltyModule,
            tenants_module_1.TenantsModule,
            payments_module_1.PaymentsModule,
            checkout_module_1.CheckoutModule,
            customers_module_1.CustomersModule,
            delivery_module_1.DeliveryModule,
            admin_config_module_1.AdminConfigModule,
            tables_module_1.TablesModule,
            inventory_module_1.InventoryModule,
            shifts_module_1.ShiftsModule,
            subscriptions_module_1.SubscriptionsModule,
            pos_module_1.PosModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService, redis_service_1.RedisService],
        exports: [redis_service_1.RedisService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map