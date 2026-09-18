import { UseGuards } from '@nestjs/common';
import { Resolver } from '@nestjs/graphql';
import { GqlAuthGuard } from '../../auth/gql-auth.guard';
import { UserQuest } from './user-quest.model';

@Resolver(() => UserQuest)
@UseGuards(GqlAuthGuard)
export class UserQuestResolver {}
