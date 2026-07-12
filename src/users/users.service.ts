import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepository: Repository<UserEntity>,
  ) {}

  async createUser(email: string, passwordHash: string): Promise<UserEntity> {
    const user = this.usersRepository.create({
      email: this.normalizeEmail(email),
      passwordHash,
    });

    return this.usersRepository.save(user);
  }

  findByEmail(email: string): Promise<UserEntity | null> {
    return this.usersRepository.findOneBy({
      email: this.normalizeEmail(email),
    });
  }

  findById(id: number): Promise<UserEntity | null> {
    return this.usersRepository.findOneBy({ id });
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
