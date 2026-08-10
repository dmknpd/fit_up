import type { CodegenConfig } from '@graphql-codegen/cli';

const config: CodegenConfig = {
  overwrite: true,
  schema: '../../libs/graphql-schema/src/schema.gql',
  documents: ['src/lib/graphql/**/*.gql'],
  ignoreNoDocuments: true,
  generates: {
    'src/lib/graphql/__generated__/graphql.ts': {
      plugins: ['typescript-operations', 'typed-document-node'],
      config: {
        avoidOptionals: {
          inputValue: false,
        },
        defaultScalarType: 'unknown',
        scalars: {
          DateTime: 'string',
        },
        nonOptionalTypename: true,
        skipTypeNameForRoot: true,
      },
    },
  },
};

export default config;
