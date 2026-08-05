import { HttpException } from '@nestjs/common';
import { GraphQLFormattedError } from 'graphql';

interface ErrorWithOriginal {
  originalError?: unknown;
}

export function formatGraphQLError(
  formattedError: GraphQLFormattedError,
  error: unknown,
): GraphQLFormattedError {
  const originalError = (error as ErrorWithOriginal).originalError;

  if (originalError instanceof HttpException) {
    const response = originalError.getResponse();

    if (
      typeof response === 'object' &&
      response !== null &&
      'field' in response &&
      'errors' in response &&
      formattedError.extensions
    ) {
      formattedError.extensions.code = 'BAD_REQUEST';
      formattedError.extensions.originalError = response;
    }
  }

  return formattedError;
}
