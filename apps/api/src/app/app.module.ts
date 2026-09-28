import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaExceptionFilter } from '../common/filter/prisma-exception.filter';

import { AuthModule } from './auth/auth.module';
import { CharacterModule } from './character/character.module';
import { GraphqlModule } from './graphql/graphql.module';
import { StorageModule } from './storage/storage.module';
import { ExercisesModule } from './exercise/exercise.module';
import { PrismaModule } from './prisma/prisma.module';
import { QuestModule } from './quest/quest.module';
import { UserQuestModule } from './quest/user-quest/user-quest.module';
import { UserModule } from './user/user.module';
import { WorkoutModule } from './workout/workout.module';
import { XpModule } from './xp/xp.module';
import { AppCacheModule } from './cache/cache.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    GraphqlModule,
    AppCacheModule,
    AuthModule,
    StorageModule,
    CharacterModule,
    QuestModule,
    UserQuestModule,
    UserModule,
    ExercisesModule,
    WorkoutModule,
    XpModule,
  ],
  controllers: [],
  providers: [{ provide: APP_FILTER, useClass: PrismaExceptionFilter }],
})
export class AppModule {}
