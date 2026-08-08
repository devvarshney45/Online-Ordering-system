"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("@nestjs/common");
const roles_guard_1 = require("./roles.guard");
const client_1 = require("@prisma/client");
describe('RolesGuard', () => {
    let rolesGuard;
    let reflector;
    beforeEach(() => {
        reflector = {
            getAllAndOverride: jest.fn(),
        };
        rolesGuard = new roles_guard_1.RolesGuard(reflector);
    });
    const createMockContext = (user) => ({
        getHandler: jest.fn(),
        getClass: jest.fn(),
        switchToHttp: () => ({
            getRequest: () => ({ user }),
        }),
    });
    it('should allow access if no roles are required', () => {
        reflector.getAllAndOverride.mockReturnValue(undefined);
        const context = createMockContext({ role: client_1.UserRole.CUSTOMER });
        expect(rolesGuard.canActivate(context)).toBe(true);
    });
    it('should allow access if user has a required role', () => {
        reflector.getAllAndOverride.mockReturnValue([client_1.UserRole.TENANT_ADMIN, client_1.UserRole.BRANCH_MANAGER]);
        const context = createMockContext({ role: client_1.UserRole.TENANT_ADMIN });
        expect(rolesGuard.canActivate(context)).toBe(true);
    });
    it('should throw ForbiddenException if user lacks required role', () => {
        reflector.getAllAndOverride.mockReturnValue([client_1.UserRole.TENANT_ADMIN]);
        const context = createMockContext({ role: client_1.UserRole.CUSTOMER });
        expect(() => rolesGuard.canActivate(context)).toThrow(common_1.ForbiddenException);
    });
    it('should throw ForbiddenException if user object is missing', () => {
        reflector.getAllAndOverride.mockReturnValue([client_1.UserRole.TENANT_ADMIN]);
        const context = createMockContext(undefined);
        expect(() => rolesGuard.canActivate(context)).toThrow(common_1.ForbiddenException);
    });
});
//# sourceMappingURL=roles.guard.spec.js.map