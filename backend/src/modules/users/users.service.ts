import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll() {
    return this.userRepository.find({
      select: ['id', 'name', 'email', 'role', 'phone', 'isActive', 'createdAt'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('المستخدم مش موجود');
    const { password, ...result } = user as any;
    return result;
  }

  async update(id: string, dto: { name?: string; phone?: string; address?: string }) {
    await this.userRepository.update(id, dto);
    return this.findOne(id);
  }

  async deactivate(id: string) {
    await this.userRepository.update(id, { isActive: false });
    return { message: 'تم التعطيل' };
  }
}
