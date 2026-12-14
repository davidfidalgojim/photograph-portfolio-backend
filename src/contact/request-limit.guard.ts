import { CanActivate, ExecutionContext, HttpException, Injectable } from '@nestjs/common';
import type { Request } from 'express';

@Injectable()
export class RequestLimitGuard implements CanActivate {
  private readonly windows = new Map<string, { count: number; until: number }>();

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const now = Date.now();
    const key = req.path + ':' + (req.ip || req.socket.remoteAddress || '');
    for (const [ip, value] of this.windows) if (value.until <= now) this.windows.delete(ip);
    const window = this.windows.get(key) || { count: 0, until: now + 60000 };
    if (window.count >= 5)
      throw new HttpException('Demasiadas solicitudes. Inténtalo en un minuto.', 429);
    window.count++;
    this.windows.set(key, window);
    return true;
  }
}
