import { Transform, TransformFnParams } from 'class-transformer';

export function Trim() {
  return Transform(({ value }: TransformFnParams) =>
    typeof value === 'string' ? value.trim() : value,
  );
}

export function LowerCase() {
  return Transform(({ value }: TransformFnParams) =>
    typeof value === 'string' ? value.toLowerCase() : value,
  );
}
