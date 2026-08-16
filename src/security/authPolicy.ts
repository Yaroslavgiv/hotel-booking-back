import { UserRole } from '../models/User';
import { ForbiddenError, UnauthorizedError } from '../utils/errors';
import { AuthenticatedUser } from './tokenService';

export function requireAuthenticatedUser(
  user: AuthenticatedUser | null
): AuthenticatedUser {
  if (!user) {
    throw new UnauthorizedError('Для выполнения операции необходимо войти в систему');
  }
  return user;
}

export function requireRole(
  user: AuthenticatedUser | null,
  allowedRoles: readonly UserRole[]
): AuthenticatedUser {
  const authenticatedUser = requireAuthenticatedUser(user);
  if (!allowedRoles.includes(authenticatedUser.role)) {
    throw new ForbiddenError('Недостаточно прав для выполнения операции');
  }
  return authenticatedUser;
}
