import { User, UserRole } from '../../models/User';
import { extractBearerToken, TokenService } from '../../security/tokenService';
import { UnauthorizedError } from '../../utils/errors';

describe('TokenService', () => {
  const service = new TokenService('test-secret');
  const user = {
    id: 7,
    name: 'Иван Иванов',
    email: 'ivan@example.com',
    role: UserRole.USER,
  } as User;

  it('creates and verifies an access token', () => {
    const token = service.createAccessToken(user);

    expect(service.verifyAccessToken(token)).toEqual({
      id: 7,
      name: user.name,
      email: user.email,
      role: UserRole.USER,
    });
  });

  it('rejects a token signed with another secret', () => {
    const token = new TokenService('other-secret').createAccessToken(user);

    expect(() => service.verifyAccessToken(token)).toThrow(UnauthorizedError);
  });

  it('extracts a case-insensitive Bearer token', () => {
    expect(extractBearerToken('bearer token-value')).toBe('token-value');
    expect(extractBearerToken(undefined)).toBeNull();
  });

  it('rejects malformed authorization headers', () => {
    expect(() => extractBearerToken('Basic credentials')).toThrow(UnauthorizedError);
  });

  it('requires an explicit production secret', () => {
    expect(() => TokenService.fromEnvironment({ NODE_ENV: 'production' })).toThrow(
      'JWT_SECRET is required in production'
    );
  });
});
