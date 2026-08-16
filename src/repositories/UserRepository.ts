import { Repository } from 'typeorm';
import { AppDataSource } from '../database/dataSource';
import { User } from '../models/User';
import { NotFoundError } from '../utils/errors';

export class UserRepository {
  private readonly repository: Repository<User>;

  constructor() {
    this.repository = AppDataSource.getRepository(User);
  }

  async create(user: Pick<User, 'name' | 'email' | 'passwordHash' | 'role'>): Promise<User> {
    return await this.repository.save(this.repository.create(user));
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    return await this.repository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findByIdOrFail(id: number): Promise<User> {
    const user = await this.repository.findOneBy({ id });
    if (!user) {
      throw new NotFoundError(`Пользователь с id ${id} не найден`);
    }
    return user;
  }
}
