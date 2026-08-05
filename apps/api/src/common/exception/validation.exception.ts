import { BadRequestException } from '@nestjs/common';

export class ValidationException extends BadRequestException {
  constructor(fields: Record<string, string>) {
    super({ fields });
  }
}
