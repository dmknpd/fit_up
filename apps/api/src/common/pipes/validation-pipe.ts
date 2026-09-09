import { ValidationPipe, ValidationError } from '@nestjs/common';
import { ValidationException } from '../exception/validation.exception';

export const validationPipe = new ValidationPipe({
  whitelist: true,
  transform: true,
  exceptionFactory: (errors: ValidationError[]) =>
    new ValidationException(formatErrors(errors)),
});

function formatErrors(
  errors: ValidationError[],
  prefix = '',
): Record<string, string> {
  const fields: Record<string, string> = {};

  for (const err of errors) {
    const path = prefix ? `${prefix}.${err.property}` : err.property;
    const message = Object.values(err.constraints ?? {})[0];

    if (message) {
      fields[path] = message;
    }

    if (err.children?.length) {
      Object.assign(fields, formatErrors(err.children, path));
    }
  }
  return fields;
}
