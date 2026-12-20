import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { NextFunction, Response } from 'express';
import { RequestWithId } from '../interfaces/request-with-id.interface';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  private readonly logger = new Logger(RequestContextMiddleware.name);

  use(request: RequestWithId, response: Response, next: NextFunction): void {
    const suppliedId = request.header('x-request-id');
    request.requestId =
      suppliedId && /^[A-Za-z0-9._-]{1,64}$/.test(suppliedId)
        ? suppliedId
        : randomUUID();

    response.setHeader('x-request-id', request.requestId);
    this.logger.log(`${request.method} ${request.originalUrl} [${request.requestId}]`);
    next();
  }
}
