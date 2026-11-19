import { HttpLink } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import {
  registerApolloClient,
  ApolloClient,
  InMemoryCache,
} from '@apollo/client-integration-nextjs';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getEnvOrThrow } from '@/lib/env';

// Use the internal API URL in Docker; fall back to the public URL
const apiUrl =
  process.env.INTERNAL_API_URL ?? getEnvOrThrow('NEXT_PUBLIC_API_URL');

export const { getClient, query, PreloadQuery } = registerApolloClient(() => {
  const authLink = new SetContextLink(async () => {
    const supabase = await createSupabaseServerClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const headers: Record<string, string> = {};
    if (session?.access_token) {
      headers.authorization = `Bearer ${session.access_token}`;
    }

    return { headers };
  });

  const httpLink = new HttpLink({
    uri: `${apiUrl}/graphql`,
  });

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: authLink.concat(httpLink),
  });
});
