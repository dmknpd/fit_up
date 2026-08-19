import { ValidationException } from './validation.exception';

export class AlreadyExistException extends ValidationException {
  constructor(field: string) {
    super({ [field]: `This ${field} already exists` });
  }
}
