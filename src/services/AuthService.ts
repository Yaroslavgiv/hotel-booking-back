import bcrypt from 'bcryptjs';
import { User, UserRole } from '../models/User';
import { UserRepository } from '../repositories/UserRepository';
import { TokenService } from '../security/tokenService';
import { ConflictError, UnauthorizedError } from '../utils/errors';
import { normalizeGuestEmail, normalizeGuestName } from '../utils/inputValidator';
import { validatePassword } from '../utils/passwordValidator';

const FALLBACK_PASSWORD_HASH =
  '$2b$12$ggNNdXGbrRUr1imFZr7MmuhC783tIO8nPRp2IfvyVanIuFCAKrLgS';

export interface AuthResult {
  accessToken: string;
  expiresIn: number;
  user: User;
}

export class AuthService {
  constructor(
    private readonly userRepository = new UserRepository(),
    private readonly tokenService = TokenService.fromEnvironment(),
    private readonly passwordCost = 12
  ) {}

  async register(name: string, email: string, password: string): Promise<AuthResult> {
    const normalizedName = normalizeGuestName(name);
    const normalizedEmail = normalizeGuestEmail(email);
    validatePassword(password);

    if (await this.userRepository.findByEmailWithPassword(normalizedEmail)) {
      throw new ConflictError('Пользователь с таким email уже зарегистрирован');
    }

    const passwordHash = await bcrypt.hash(password, this.passwordCost);
    const user = await this.userRepository.create({
      name: normalizedName,
      email: normalizedEmail,
      passwordHash,
      role: UserRole.USER,
    });
    return this.createAuthResult(user);
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const normalizedEmail = normalizeGuestEmail(email);
    const user = await this.userRepository.findByEmailWithPassword(normalizedEmail);
    const passwordMatches = await bcrypt.compare(
      password,
      user?.passwordHash ?? FALLBACK_PASSWORD_HASH
    );
    if (!user || !passwordMatches) {
      throw new UnauthorizedError('Неверный email или пароль');
    }
    return this.createAuthResult(user);
  }

  async getUser(id: number): Promise<User> {
    return await this.userRepository.findByIdOrFail(id);
  }

  private createAuthResult(user: User): AuthResult {
    return {
      accessToken: this.tokenService.createAccessToken(user),
      expiresIn: this.tokenService.expiresIn,
      user,
    };
  }
}
