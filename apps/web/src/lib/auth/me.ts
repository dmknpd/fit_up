import { cache } from 'react';

import { query } from '@/lib/apollo/server';
import { graphql } from '@/lib/graphql/__generated__';

import { isAdmin } from './session';

const GetMeQuery = graphql(`
  query GetMe {
    me {
      id
      username
    }
  }
`);

export const getMe = cache(async () => {
  const { data } = await query({ query: GetMeQuery });

  return data?.me ?? null;
});

export const getCurrentUser = async () => {
  const me = await getMe();

  if (!me) return null;

  return { ...me, isAdmin: await isAdmin() };
};
