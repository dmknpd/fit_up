import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidateIf,
} from 'class-validator';

@ValidatorConstraint({ name: 'isXor', async: false })
class IsXorConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments) {
    const [relatedPropertyName] = args.constraints as [string];
    const relatedValue = (args.object as Record<string, unknown>)[
      relatedPropertyName
    ];

    const currentIsSet = value !== undefined && value !== null;
    const relatedIsSet = relatedValue !== undefined && relatedValue !== null;

    return currentIsSet !== relatedIsSet;
  }

  defaultMessage(args: ValidationArguments) {
    const [relatedPropertyName] = args.constraints as [string];
    return `Exactly one of "${args.property}" or "${relatedPropertyName}" must be provided`;
  }
}

export function IsXor(property: string, validationOptions?: ValidationOptions) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'isXor',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [property],
      validator: IsXorConstraint,
    });

    // Apply ValidateIf to ensure that the property is only validated if the related property is not set
    ValidateIf((o: Record<string, unknown>) => o[propertyName] != null)(
      object,
      propertyName,
    );
  };
}
