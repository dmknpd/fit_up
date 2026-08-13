import { HttpLink, ApolloLink } from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import { CombinedGraphQLErrors } from '@apollo/client/errors';
import { SetContextLink } from '@apollo/client/link/context';
import { ApolloClient, InMemoryCache } from '@apollo/client-integration-nextjs';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { getEnvOrThrow } from '../env';
import { ROUTES } from '../routes';

export function makeClient() {
  const isServer = typeof window === 'undefined';

  // Attach JWT from Supabase session to every request (browser only)
  const authLink = new SetContextLink(async (prevContext) => {
    if (isServer) return prevContext;

    const supabase = createSupabaseBrowserClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    const token = session?.access_token;

    return {
      headers: {
        ...prevContext.headers,
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
    };
  });

  // Handle auth errors and network failures
  const errorLink = new ErrorLink(({ error }) => {
    if (CombinedGraphQLErrors.is(error)) {
      for (const err of error.errors) {
        if (err.extensions?.code === 'UNAUTHENTICATED') {
          if (!isServer) {
            window.location.href = ROUTES.LANDING;
          }
          return;
        }
      }
      // GraphQL errors (validation, etc.) – handled by the form
      return;
    }
    console.error('GraphQL network error:', error);
  });

  const apiUrl = getEnvOrThrow('NEXT_PUBLIC_API_URL');

  const httpLink = new HttpLink({
    uri: `${apiUrl}/graphql`,
  });

  return new ApolloClient({
    link: ApolloLink.from([errorLink, authLink, httpLink]),
    cache: new InMemoryCache(),
  });
}
