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
exports.CartController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const cart_service_1 = require('./cart.service');
const cart_dto_1 = require('./dto/cart.dto');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
let CartController = class CartController {
  cartService;
  constructor(cartService) {
    this.cartService = cartService;
  }
  async getCart(tenantIdHeader, sessionId, branchId, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.getCart(tenantId, sessionId, branchId);
  }
  async addItem(tenantIdHeader, sessionId, dto, branchId, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.addItem(tenantId, sessionId, dto, branchId);
  }
  async updateItem(tenantIdHeader, sessionId, itemId, dto, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.updateItem(tenantId, sessionId, itemId, dto);
  }
  async removeItem(tenantIdHeader, sessionId, itemId, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    return this.cartService.removeItem(tenantId, sessionId, itemId);
  }
  async clearCart(tenantIdHeader, sessionId, user) {
    const tenantId = user?.tenantId ?? tenantIdHeader;
    await this.cartService.clearCart(tenantId, sessionId);
    return { message: 'Cart cleared successfully' };
  }
};
exports.CartController = CartController;
__decorate(
  [
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({
      summary: 'Get active cart',
      description: 'Returns cart contents and totals',
    }),
    (0, swagger_1.ApiResponse)({
      status: 200,
      description: 'Cart retrieved successfully',
      type: cart_dto_1.CartResponseDto,
    }),
    (0, swagger_1.ApiQuery)({
      name: 'branchId',
      required: false,
      description: 'Branch context for item availability',
    }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Headers)('x-session-id')),
    __param(2, (0, common_1.Query)('branchId')),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  CartController.prototype,
  'getCart',
  null,
);
__decorate(
  [
    (0, common_1.Post)('items'),
    (0, swagger_1.ApiOperation)({
      summary: 'Add item to cart',
      description: 'Validates availability and adds item with option customizations',
    }),
    (0, swagger_1.ApiResponse)({
      status: 201,
      description: 'Item added successfully',
      type: cart_dto_1.CartResponseDto,
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Item unavailable or invalid options' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Menu item not found' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Headers)('x-session-id')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Query)('branchId')),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, cart_dto_1.AddCartItemDto, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  CartController.prototype,
  'addItem',
  null,
);
__decorate(
  [
    (0, common_1.Patch)('items/:itemId'),
    (0, swagger_1.ApiOperation)({
      summary: 'Update cart item',
      description: 'Update quantity or options. Set quantity=0 to remove.',
    }),
    (0, swagger_1.ApiParam)({ name: 'itemId', description: 'Cart item ID' }),
    (0, swagger_1.ApiResponse)({
      status: 200,
      description: 'Cart item updated',
      type: cart_dto_1.CartResponseDto,
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Cart item not found in session' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Headers)('x-session-id')),
    __param(2, (0, common_1.Param)('itemId', common_1.ParseUUIDPipe)),
    __param(3, (0, common_1.Body)()),
    __param(4, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, cart_dto_1.UpdateCartItemDto, Object]),
    __metadata('design:returntype', Promise),
  ],
  CartController.prototype,
  'updateItem',
  null,
);
__decorate(
  [
    (0, common_1.Delete)('items/:itemId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove item from cart' }),
    (0, swagger_1.ApiParam)({ name: 'itemId', description: 'Cart item ID' }),
    (0, swagger_1.ApiResponse)({
      status: 200,
      description: 'Item removed',
      type: cart_dto_1.CartResponseDto,
    }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Cart item not found in session' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Headers)('x-session-id')),
    __param(2, (0, common_1.Param)('itemId', common_1.ParseUUIDPipe)),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  CartController.prototype,
  'removeItem',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(),
    (0, swagger_1.ApiOperation)({
      summary: 'Clear cart',
      description: 'Remove all items from the cart',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Cart cleared successfully' }),
    __param(0, (0, common_1.Headers)('x-tenant-id')),
    __param(1, (0, common_1.Headers)('x-session-id')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String, String, Object]),
    __metadata('design:returntype', Promise),
  ],
  CartController.prototype,
  'clearCart',
  null,
);
exports.CartController = CartController = __decorate(
  [
    (0, swagger_1.ApiTags)('Cart'),
    (0, swagger_1.ApiHeader)({
      name: 'x-tenant-id',
      description: 'Tenant identifier (required when not using JWT)',
      required: false,
    }),
    (0, swagger_1.ApiHeader)({
      name: 'x-session-id',
      description: 'Cart session identifier (UUID). Generate on client side for guest carts.',
      required: true,
    }),
    (0, common_1.Controller)('cart'),
    __metadata('design:paramtypes', [cart_service_1.CartService]),
  ],
  CartController,
);
//# sourceMappingURL=cart.controller.js.map
