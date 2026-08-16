import bcrypt from 'bcryptjs';
import { User, UserRole } from '../../models/User';
import { UserRepository } from '../../repositories/UserRepository';
import { TokenService } from '../../security/tokenService';
import { AuthService } from '../../services/AuthService';
import { ConflictError, UnauthorizedError } from '../../utils/errors';

describe('AuthService', () => {
  const user = {
    id: 1,
    name: 'Иван Иванов',
    email: 'ivan@example.com',
    role: UserRole.USER,
  } as User;

  let repository: jest.Mocked<UserRepository>;
  let tokenService: jest.Mocked<TokenService>;
  let service: AuthService;

  beforeEach(() => {
    repository = {
      create: jest.fn(),
      findByEmailWithPassword: jest.fn(),
      findByIdOrFail: jest.fn(),
    } as unknown as jest.Mocked<UserRepository>;
    tokenService = {
      createAccessToken: jest.fn().mockReturnValue('access-token'),
      expiresIn: 3600,
    } as unknown as jest.Mocked<TokenService>;
    service = new AuthService(repository, tokenService, 4);
  });

  it('registers a normalized user with a password hash', async () => {
    repository.findByEmailWithPassword.mockResolvedValue(null);
    repository.create.mockImplementation(async (data) => ({ id: 1, ...data } as User));

    const result = await service.register(
      '  Иван   Иванов ',
      ' IVAN@EXAMPLE.COM ',
      'Secure2026Password'
    );

    expect(result.accessToken).toBe('access-token');
    expect(repository.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Иван Иванов',
        email: 'ivan@example.com',
        role: UserRole.USER,
        passwordHash: expect.any(String),
      })
    );
  });

  it('rejects a duplicate email', async () => {
    repository.findByEmailWithPassword.mockResolvedValue(user);

    await expect(
      service.register(user.name, user.email, 'Secure2026Password')
    ).rejects.toThrow(ConflictError);
  });

  it('logs in with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('Secure2026Password', 4);
    repository.findByEmailWithPassword.mockResolvedValue({ ...user, passwordHash });

    await expect(service.login(user.email, 'Secure2026Password')).resolves.toEqual({
      accessToken: 'access-token',
      expiresIn: 3600,
      user: { ...user, passwordHash },
    });
  });

  it('does not reveal whether an email exists', async () => {
    repository.findByEmailWithPassword.mockResolvedValue(null);

    await expect(service.login('missing@example.com', 'Secure2026Password')).rejects.toThrow(
      UnauthorizedError
    );
  });
});
