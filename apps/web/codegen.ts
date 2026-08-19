import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: '../../libs/graphql-schema/src/schema.gql',
  documents: ['src/**/*.{ts,tsx}'],
  ignoreNoDocuments: true,
  generates: {
    'src/lib/graphql/__generated__/': {
      preset: 'client',
      config: {
        scalars: {
          DateTime: 'string',
        },
      },
      presetConfig: {
        useTypeImports: true,
        fragmentMasking: false,
      },
    },
  },
};

export default config;
