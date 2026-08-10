import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { CombinedGraphQLErrors } from '@apollo/client/errors';

interface GraphQLExtension {
  originalError?: {
    fields?: Record<string, string | string[]>;
  };
}

function hasFields(extensions: unknown): extensions is GraphQLExtension {
  if (typeof extensions !== 'object' || extensions === null) return false;
  if (!('originalError' in extensions)) return false;

  const originalError = extensions.originalError;

  return (
    typeof originalError === 'object' &&
    originalError !== null &&
    'fields' in originalError
  );
}

export function setServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
): void {
  if (!CombinedGraphQLErrors.is(error)) return;

  for (const gqlError of error.errors) {
    if (!hasFields(gqlError.extensions)) continue;

    const fields = gqlError.extensions.originalError?.fields;
    if (!fields) continue;

    for (const [name, message] of Object.entries(fields)) {
      setError(name as Path<T>, {
        type: 'server',
        message:
          typeof message === 'string'
            ? message
            : Array.isArray(message)
              ? message[0]
              : String(message),
      });
    }
    return;
  }

  console.error('Unhandled server error:', error);
}
