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
exports.BranchesController = void 0;
const common_1 = require('@nestjs/common');
const swagger_1 = require('@nestjs/swagger');
const branches_service_1 = require('./branches.service');
const branches_dto_1 = require('./dto/branches.dto');
const current_user_decorator_1 = require('../../common/decorators/current-user.decorator');
const public_decorator_1 = require('../../common/decorators/public.decorator');
let BranchesController = class BranchesController {
  branchesService;
  constructor(branchesService) {
    this.branchesService = branchesService;
  }
  async create(user, dto) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.create(tenantId, dto);
  }
  async findAll(user) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.findAll(tenantId);
  }
  async getBranches(tenantId) {
    return this.branchesService.findAll(tenantId || 'demo-gourmet');
  }
  async findOne(user, id) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.findOne(tenantId, id);
  }
  async update(user, id, dto) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.update(tenantId, id, dto);
  }
  async remove(user, id) {
    const tenantId = user?.tenantId || 'demo-gourmet';
    return this.branchesService.remove(tenantId, id);
  }
};
exports.BranchesController = BranchesController;
__decorate(
  [
    (0, common_1.Post)(),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create a new branch' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Branch created successfully' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, branches_dto_1.CreateBranchDto]),
    __metadata('design:returntype', Promise),
  ],
  BranchesController.prototype,
  'create',
  null,
);
__decorate(
  [
    (0, common_1.Get)(),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get all branches for current tenant' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object]),
    __metadata('design:returntype', Promise),
  ],
  BranchesController.prototype,
  'findAll',
  null,
);
__decorate(
  [
    (0, common_1.Get)('tenant/:tenantId'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({
      summary: 'List branches for a specific tenant (public/storefront)',
    }),
    __param(0, (0, common_1.Param)('tenantId')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [String]),
    __metadata('design:returntype', Promise),
  ],
  BranchesController.prototype,
  'getBranches',
  null,
);
__decorate(
  [
    (0, common_1.Get)(':id'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get branch details by ID' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  BranchesController.prototype,
  'findOne',
  null,
);
__decorate(
  [
    (0, common_1.Patch)(':id'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Update branch details' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String, branches_dto_1.UpdateBranchDto]),
    __metadata('design:returntype', Promise),
  ],
  BranchesController.prototype,
  'update',
  null,
);
__decorate(
  [
    (0, common_1.Delete)(':id'),
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: 'Delete a branch' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata('design:type', Function),
    __metadata('design:paramtypes', [Object, String]),
    __metadata('design:returntype', Promise),
  ],
  BranchesController.prototype,
  'remove',
  null,
);
exports.BranchesController = BranchesController = __decorate(
  [
    (0, swagger_1.ApiTags)('Branches'),
    (0, common_1.Controller)('branches'),
    __metadata('design:paramtypes', [branches_service_1.BranchesService]),
  ],
  BranchesController,
);
//# sourceMappingURL=branches.controller.js.map
