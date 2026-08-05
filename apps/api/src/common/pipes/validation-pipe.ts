import {
  ValidationPipe,
  ValidationError,
  BadRequestException,
} from '@nestjs/common';

export const validationPipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  exceptionFactory: (errors: ValidationError[]) => {
    const formatted = errors.map((err) => ({
      field: err.property,
      errors: Object.values(err.constraints ?? {}),
    }));
    return new BadRequestException(formatted);
  },
});
