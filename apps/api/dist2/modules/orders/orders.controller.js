'use strict';
var __decorate =
  (this && this.__decorate) ||
  function (decorators, target, key, desc) {
    var c = arguments.length,
      r =
        c < 3
          ? target
          : desc === null
            ? (desc = Object.getOwnPropertyDescriptor(target, key))
            : desc,
      d;
    if (typeof Reflect === 'object' && typeof Reflect.decorate === 'function')
      r = Reflect.decorate(decorators, target, key, desc);
    else
      for (var i = decorators.length - 1; i >= 0; i--)
        if ((d = decorators[i]))
          r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return (c > 3 && r && Object.defineProperty(target, key, r), r);
  };
var __metadata =
  (this && this.__metadata) ||
  function (k, v) {
    if (typeof Reflect === 'object' && typeof Reflect.metadata === 'function')
      return Reflect.metadata(k, v);
  };
var __param =
  (this && this.__param) ||
  function (paramIndex, decorator) {
    return function (target, key) {
      decorator(target, key, paramIndex);
    };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.OrdersController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const orders_service_1 = require('./orders.service');
const orders_dto_1 = require('./dto/orders.dto');
const roles_decorator_1 = require('../../common/decorators/roles.decorator');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
const client_1 = require('@prisma/client');
let OrdersController = class OrdersController {
  ordersService;
  constructor(ordersService) {
    this.ordersService = ordersService;
  }
  async createOrder(tenantIdHeader, dto, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.createOrder(tenantId, dto, user?.sub);
  }
  async listOrders(tenantIdHeader, filters, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.listOrders(tenantId, filters, user?.sub, user?.role);
  }
  async getOrder(tenantIdHeader, id, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.getOrder(tenantId, id, user?.sub, user?.role);
  }
  async updateStatus(tenantIdHeader, id, dto, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.updateOrderStatus(tenantId, id, dto, user?.sub);
  }
  async cancelOrder(tenantIdHeader, id, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.ordersService.cancelOrder(tenantId, id, user.sub, user.role);
  }
};
exports.OrdersController = OrdersController;
__decorate(
  [
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({
      summary: 'Place a new order',
      description:
        'Creates an order for the tenant. Automatically clears cart if cartSessionId provided.',
    }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Order created successfully' }),
    (0, swagger_1.ApiResponse)({
      status: 400,
      description: 'Validation error or unavailable item',
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Branch or menu item not found' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, orders_dto_1.CreateOrderDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  OrdersController.prototype,
  'createOrder',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
      client_1.UserRole.KITCHEN_STAFF,
      client_1.UserRole.CUSTOMER,
    ),
    (0, swagger_1.ApiOperation)({
      summary: 'List orders',
      description: 'Paginated list. Customers see only their own orders.',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Orders list returned' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Query)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, orders_dto_1.OrderFiltersDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  OrdersController.prototype,
  'listOrders',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get order by ID' }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Order UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Order returned' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Access denied' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Order not found' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  OrdersController.prototype,
  'getOrder',
  null,
);
__decorate(
  [
    (0, common_1.Patch)(':id/status'),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
      client_1.UserRole.KITCHEN_STAFF,
      client_1.UserRole.DELIVERY_DRIVER,
    ),
    (0, swagger_1.ApiOperation)({
      summary: 'Update order status',
      description: 'State machine: PENDING → CONFIRMED → PREPARING → READY → DELIVERED → COMPLETED',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Order UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Status updated' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Invalid status transition' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, orders_dto_1.UpdateOrderStatusDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  OrdersController.prototype,
  'updateStatus',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)(
      client_1.UserRole.SUPER_ADMIN,
      client_1.UserRole.TENANT_ADMIN,
      client_1.UserRole.BRANCH_MANAGER,
      client_1.UserRole.CUSTOMER,
    ),
    (0, swagger_1.ApiOperation)({
      summary: 'Cancel an order',
      description:
        'Only allowed for PENDING or CONFIRMED orders. Customers can only cancel their own.',
    }),
    (0, swagger_1.ApiParam)({ name: 'id', description: 'Order UUID' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Order cancelled' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Cannot cancel in current status' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  OrdersController.prototype,
  'cancelOrder',
  null,
);
exports.OrdersController = OrdersController = __decorate(
  [
    (0, swagger_1.ApiTags)('Orders'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, swagger_1.ApiHeader)({
      name: 'x-tenant-id',
      required: false,
      description: 'Tenant ID (fallback if no JWT)',
    }),
    (0, common_1.Controller)('orders'),
    __metadata('design:paramtypes', [orders_service_1.OrdersService]),
  ],
  OrdersController,
);
//# sourceMappingURL=orders.controller.js.map
