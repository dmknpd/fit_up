import { ValidationPipe, ValidationError } from '@nestjs/common';
import { ValidationException } from '../exception/validation.exception';

export const validationPipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  exceptionFactory: (errors: ValidationError[]) => {
    const fields: Record<string, string> = {};
    for (const err of errors) {
      const messages = Object.values(err.constraints ?? {});
      if (messages.length > 0) {
        fields[err.property] = messages[0];
      }
    }
    return new ValidationException(fields);
  },
});
