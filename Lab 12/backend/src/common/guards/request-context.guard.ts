import { CanActivate, ExecutionContext, Injectable, InternalServerErrorException } from '@nestjs/common';
import { RequestWithId } from '../interfaces/request-with-id.interface';

@Injectable()
export class RequestContextGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<RequestWithId>();

    if (!request.requestId) {
      throw new InternalServerErrorException('Request context was not initialized.');
    }

    return true;
  }
}
