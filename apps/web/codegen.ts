import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: '../../libs/graphql-schema/src/schema.gql',
  documents: ['src/features/**/graphql/*.gql'],
  ignoreNoDocuments: true,
  generates: {
    'src/lib/graphql/__generated__/graphql.ts': {
      plugins: [
        'typescript',
        'typescript-operations',
        'typescript-react-apollo',
      ],
      config: {
        withHooks: true,
        withComponent: false,
        withHOC: false,
        withRefetchFn: false,
      },
    },
  },
};

export default config;
