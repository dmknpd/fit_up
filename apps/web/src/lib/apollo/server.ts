import { HttpLink } from '@apollo/client';
import { SetContextLink } from '@apollo/client/link/context';
import {
  registerApolloClient,
  ApolloClient,
  InMemoryCache,
} from '@apollo/client-integration-nextjs';
import { createSupabaseClient } from '@/lib/supabase/server';
import { getEnvOrThrow } from '@/lib/env';

export const { getClient, query } = registerApolloClient(() => {
  const authLink = new SetContextLink(async () => {
    const supabase = await createSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return {
      headers: {
        authorization: session?.access_token
          ? `Bearer ${session.access_token}`
          : '',
      },
    };
  });

  const httpLink = new HttpLink({
    uri: `${getEnvOrThrow('NEXT_PUBLIC_API_URL')}/graphql`,
  });

  return new ApolloClient({
    cache: new InMemoryCache(),
    link: authLink.concat(httpLink),
  });
});
