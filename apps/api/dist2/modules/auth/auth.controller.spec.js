"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const testing_1 = require("@nestjs/testing");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const client_1 = require("@prisma/client");
describe('AuthController', () => {
    let controller;
    let authService;
    beforeEach(async () => {
        const mockAuthService = {
            register: jest.fn(),
            login: jest.fn(),
            refreshToken: jest.fn(),
            logout: jest.fn(),
            getMe: jest.fn(),
        };
        const module = await testing_1.Test.createTestingModule({
            controllers: [auth_controller_1.AuthController],
            providers: [{ provide: auth_service_1.AuthService, useValue: mockAuthService }],
        }).compile();
        controller = module.get(auth_controller_1.AuthController);
        authService = module.get(auth_service_1.AuthService);
    });
    it('should be defined', () => {
        expect(controller).toBeDefined();
    });
    describe('register', () => {
        it('should delegate register call to AuthService', async () => {
            const dto = {
                tenantId: 'tenant-123',
                email: 'new@example.com',
                password: 'Password123!',
                firstName: 'Jane',
                lastName: 'Doe',
            };
            const expectedResult = {
                user: { id: 'usr-1', ...dto },
                accessToken: 'tok1',
                refreshToken: 'tok2',
            };
            authService.register.mockResolvedValue(expectedResult);
            const response = await controller.register(dto);
            expect(authService.register).toHaveBeenCalledWith(dto);
            expect(response).toEqual(expectedResult);
        });
    });
    describe('login', () => {
        it('should delegate login call to AuthService', async () => {
            const dto = {
                tenantId: 'tenant-123',
                email: 'user@example.com',
                password: 'Password123!',
            };
            const expectedResult = { accessToken: 'tok1', refreshToken: 'tok2' };
            authService.login.mockResolvedValue(expectedResult);
            const response = await controller.login(dto);
            expect(authService.login).toHaveBeenCalledWith(dto);
            expect(response).toEqual(expectedResult);
        });
    });
    describe('getMe', () => {
        it('should retrieve user profile by sub ID from CurrentUser decorator', async () => {
            const userPayload = {
                sub: 'usr-123',
                tenantId: 'tenant-123',
                email: 'user@example.com',
                role: client_1.UserRole.CUSTOMER,
            };
            const mockProfile = { id: 'usr-123', email: 'user@example.com', role: client_1.UserRole.CUSTOMER };
            authService.getMe.mockResolvedValue(mockProfile);
            const response = await controller.getMe(userPayload);
            expect(authService.getMe).toHaveBeenCalledWith('usr-123');
            expect(response).toEqual(mockProfile);
        });
    });
});
//# sourceMappingURL=auth.controller.spec.js.map