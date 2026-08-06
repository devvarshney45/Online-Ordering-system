import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserRole } from '@prisma/client';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const mockAuthService = {
      register: jest.fn(),
      login: jest.fn(),
      refreshToken: jest.fn(),
      logout: jest.fn(),
      getMe: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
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
      authService.register.mockResolvedValue(expectedResult as any);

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
      authService.login.mockResolvedValue(expectedResult as any);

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
        role: UserRole.CUSTOMER,
      };
      const mockProfile = { id: 'usr-123', email: 'user@example.com', role: UserRole.CUSTOMER };
      authService.getMe.mockResolvedValue(mockProfile as any);

      const response = await controller.getMe(userPayload);
      expect(authService.getMe).toHaveBeenCalledWith('usr-123');
      expect(response).toEqual(mockProfile);
    });
  });
});
