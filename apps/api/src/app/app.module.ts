import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { formatGraphQLError } from '../common/utils/format-graphql-error';
import { PrismaExceptionFilter } from '../common/filter/prisma-exception.filter';
import { join } from 'path';

import { AuthModule } from './auth/auth.module';
import { StorageModule } from './storage/storage.module';
import { ExercisesModule } from './exercises/exercises.module';
import { PrismaModule } from './prisma/prisma.module';
import { UserModule } from './user/user.module';
import { WorkoutModule } from './workout/workout.module';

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
    StorageModule,
    UserModule,
    ExercisesModule,
    WorkoutModule,
  ],
  controllers: [],
  providers: [{ provide: APP_FILTER, useClass: PrismaExceptionFilter }],
})
export class AppModule {}
