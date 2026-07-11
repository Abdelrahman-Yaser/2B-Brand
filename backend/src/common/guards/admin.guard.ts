import {
  Injectable, CanActivate, ExecutionContext, ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard } from './jwt-auth.guard';

// Decorator to mark routes as admin-only
export const AdminOnly = () => (target: any, key: string, descriptor: PropertyDescriptor) => {
  Reflect.defineMetadata('admin_only', true, descriptor.value);
  return descriptor;
};

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user    = request.user;

    if (!user) throw new ForbiddenException('مش مسجل دخول');
    if (user.role !== 'admin') {
      throw new ForbiddenException('مش مسموح — بس الأدمن يدخل هنا');
    }
    return true;
  }
}
