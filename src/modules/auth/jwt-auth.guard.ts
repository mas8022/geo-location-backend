import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { AuthUser } from './auth-user.type';

export type AuthRequest = Request & {
  user: AuthUser;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();

    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('توکن ارسال نشده است');
    }

    const token = authorization.slice(7);

    try {
      request.user = await this.jwtService.verifyAsync<AuthUser>(token);

      return true;
    } catch {
      throw new UnauthorizedException('توکن نامعتبر است');
    }
  }
}
