import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { formatGraphQLError } from '../common/utils/format-graphql-error';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { ExercisesModule } from './exercises/exercises.module';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'libs/graphql-schema/src/schema.gql'),
      sortSchema: true,
      formatError: formatGraphQLError,
    }),
    AuthModule,
    UserModule,
    ExercisesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
