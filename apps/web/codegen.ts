import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  schema: '../../libs/graphql-schema/src/schema.gql',
  documents: ['src/features/**/graphql/*.graphql'],
  ignoreNoDocuments: true,
  generates: {
    'src/lib/__generated__/graphql.ts': {
      plugins: ['typescript'],
    },
    'src/features/': {
      preset: 'near-operation-file',
      presetConfig: {
        extension: '.generated.ts',
        folder: '__generated__',
      },
      plugins: ['typescript-operations', 'typescript-react-apollo'],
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
