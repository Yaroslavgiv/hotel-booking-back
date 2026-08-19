import jwt, { JwtPayload } from 'jsonwebtoken';
import { User, UserRole } from '../models/User';
import { UnauthorizedError } from '../utils/errors';

export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

interface AccessTokenPayload extends JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: UserRole;
}

export class TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresInSeconds = 3600
  ) {}

  static fromEnvironment(environment: NodeJS.ProcessEnv = process.env): TokenService {
    const secret = environment.JWT_SECRET;
    if (!secret && environment.NODE_ENV === 'production') {
      throw new Error('JWT_SECRET is required in production');
    }
    return new TokenService(secret ?? 'local-development-secret-change-me');
  }

  createAccessToken(user: User): string {
    return jwt.sign(
      { name: user.name, email: user.email, role: user.role },
      this.secret,
      { subject: user.id.toString(), expiresIn: this.expiresInSeconds }
    );
  }

  verifyAccessToken(token: string): AuthenticatedUser {
    try {
      const payload = jwt.verify(token, this.secret) as AccessTokenPayload;
      const id = Number(payload.sub);
      if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error('Invalid subject');
      }
      return { id, name: payload.name, email: payload.email, role: payload.role };
    } catch {
      throw new UnauthorizedError('Токен доступа недействителен или истёк');
    }
  }

  get expiresIn(): number {
    return this.expiresInSeconds;
  }
}

export function extractBearerToken(authorization: string | undefined): string | null {
  if (!authorization) {
    return null;
  }
  const match = /^Bearer\s+(\S+)$/i.exec(authorization.trim());
  if (!match) {
    throw new UnauthorizedError('Используйте заголовок Authorization: Bearer <token>');
  }
  return match[1];
}
