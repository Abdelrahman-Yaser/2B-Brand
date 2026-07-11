import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../users/user.entity';
import { RegisterDto, LoginDto } from './auth.dto';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.userRepository.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('البريد الإلكتروني مستخدم من قبل');

    // Explicit whitelist — never trust the DTO blindly, even if its current
    // shape looks safe. role is always forced to CUSTOMER on self-registration.
    const user = this.userRepository.create({
      name: dto.name,
      email: dto.email,
      password: dto.password,
      phone: dto.phone,
      role: UserRole.CUSTOMER,
    });
    await this.userRepository.save(user);

    // Send welcome email (non-blocking)
    this.mailService.sendWelcome({ name: user.name, email: user.email }).catch(() => {});

    const token = this.generateToken(user);
    return { user: this.sanitizeUser(user), token };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('بيانات غلط');

    const valid = await user.validatePassword(dto.password);
    if (!valid) throw new UnauthorizedException('بيانات غلط');

    if (!user.isActive) {
      throw new UnauthorizedException('الحساب معطّل، تواصل مع الدعم');
    }

    const token = this.generateToken(user);
    return { user: this.sanitizeUser(user), token };
  }

  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    return this.sanitizeUser(user);
  }

  private generateToken(user: User) {
    return this.jwtService.sign({ sub: user.id, email: user.email, role: user.role });
  }

  private sanitizeUser(user: User) {
    const { password, ...result } = user as any;
    return result;
  }
}
