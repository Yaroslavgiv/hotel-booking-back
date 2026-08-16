import { UserRole } from '../../models/User';
import { requireAuthenticatedUser, requireRole } from '../../security/authPolicy';
import { ForbiddenError, UnauthorizedError } from '../../utils/errors';

const user = {
  id: 1,
  name: 'User',
  email: 'user@example.com',
  role: UserRole.USER,
};

describe('authPolicy', () => {
  it('requires an authenticated user', () => {
    expect(requireAuthenticatedUser(user)).toBe(user);
    expect(() => requireAuthenticatedUser(null)).toThrow(UnauthorizedError);
  });

  it('enforces allowed roles', () => {
    expect(requireRole(user, [UserRole.USER])).toBe(user);
    expect(() => requireRole(user, [UserRole.ADMIN])).toThrow(ForbiddenError);
  });
});
