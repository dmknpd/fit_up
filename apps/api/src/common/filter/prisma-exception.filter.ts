import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common';
import { Prisma } from '../../app/prisma/generated/client';
import { AlreadyExistException } from '../exception/already-exist.exception';

interface DriverAdapterMeta {
  driverAdapterError?: {
    cause?: {
      kind?: string;
      constraint?: { fields?: string[] };
    };
  };
}

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, _host: ArgumentsHost) {
    switch (exception.code) {
      // P2002: unique constraint violation
      case 'P2002': {
        const meta = exception.meta as DriverAdapterMeta | undefined;
        const field =
          meta?.driverAdapterError?.cause?.constraint?.fields?.[0] ?? 'field';
        throw new AlreadyExistException(field);
      }
      default:
        throw exception;
    }
  }
}
