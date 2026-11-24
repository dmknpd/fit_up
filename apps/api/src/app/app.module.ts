import { Module } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { PrismaExceptionFilter } from '../common/filter/prisma-exception.filter';

import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { CampaignModule } from './campaign/campaign.module';
import { CharacterModule } from './character/character.module';
import { CoinModule } from './coin/coin.module';
import { GraphqlModule } from './graphql/graphql.module';
import { StorageModule } from './storage/storage.module';
import { ExercisesModule } from './exercise/exercise.module';
import { NotificationModule } from './notification/notification.module';
import { PaymentModule } from './payment/payment.module';
import { PrismaModule } from './prisma/prisma.module';
import { PurchaseModule } from './purchase/purchase.module';
import { QueueModule } from './queue/queue.module';
import { QuestModule } from './quest/quest.module';
import { SupportTicketModule } from './support-ticket/support-ticket.module';
import { UserModule } from './user/user.module';
import { WorkoutModule } from './workout/workout.module';
import { WheelModule } from './wheel/wheel.module';
import { XpModule } from './xp/xp.module';
import { AppCacheModule } from './cache/cache.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    HealthModule,
    GraphqlModule,
    AppCacheModule,
    QueueModule,
    AuditModule,
    AuthModule,
    StorageModule,
    CharacterModule,
    QuestModule,
    SupportTicketModule,
    NotificationModule,
    UserModule,
    ExercisesModule,
    WorkoutModule,
    XpModule,
    WheelModule,
    CoinModule,
    PaymentModule,
    PurchaseModule,
    CampaignModule,
  ],
  controllers: [],
  providers: [{ provide: APP_FILTER, useClass: PrismaExceptionFilter }],
})
export class AppModule {}
