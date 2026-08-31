import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import type { Request, Response } from 'express';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { formatGraphQLError } from '../../common/utils/format-graphql-error';
import { join } from 'path';

import { DataLoaderModule } from './data-loader/data-loader.module';
import { DataLoadersService } from './data-loader/data-loaders.service';

@Module({
  imports: [
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      imports: [DataLoaderModule],
      inject: [DataLoadersService],
      useFactory: (dataLoaders: DataLoadersService) => ({
        autoSchemaFile: join(
          process.cwd(),
          'libs/graphql-schema/src/schema.gql',
        ),
        sortSchema: true,
        formatError: formatGraphQLError,
        context: ({ req, res }: { req: Request; res: Response }) => ({
          req,
          res,
          loaders: dataLoaders.createLoaders(),
        }),
      }),
    }),
  ],
})
export class GraphqlModule {}
