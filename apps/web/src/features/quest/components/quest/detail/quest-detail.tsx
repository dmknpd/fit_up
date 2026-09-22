'use client';

import { useSuspenseQuery } from '@apollo/client/react';
import { PencilIcon, TrashIcon } from 'lucide-react';

import { Button } from '@/components/atoms/Button';
import { NavLink } from '@/components/atoms/NavLink';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { QuestDetail_QuestFragment } from '@/lib/graphql/__generated__/graphql';
import { ROUTES } from '@/lib/routes';
import { formatDate, humanize } from '@/lib/utils';
import { DeleteQuestModal } from '../modals/delete-quest-modal';
import { GetQuestDetailQuery } from './quest-detail.queries';
import { AdminOnly } from '@/lib/auth/auth-context';

const getQuestFields = (quest: QuestDetail_QuestFragment) => [
  { label: 'Type', value: humanize(quest.type) },
  { label: 'Goal', value: humanize(quest.goal) },
  { label: 'Target', value: String(quest.targetValue) },
  { label: 'XP reward', value: `${quest.xpReward} XP` },
  { label: 'Created', value: formatDate(quest.createdAt) },
  { label: 'Updated', value: formatDate(quest.updatedAt) },
];

interface QuestDetailProps {
  slug: string;
}

export function QuestDetail({ slug }: QuestDetailProps) {
  const { data } = useSuspenseQuery(GetQuestDetailQuery, {
    variables: { slug },
  });

  const quest = data.quest;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl capitalize">{quest.title}</CardTitle>
        {quest.description && (
          <CardDescription>{quest.description}</CardDescription>
        )}
        <CardAction>
          <AdminOnly>
            <div className="flex items-center gap-2">
              <NavLink
                asButton
                variant="secondary"
                size="sm"
                href={ROUTES.QUESTS_EDIT(quest.slug)}
              >
                <PencilIcon data-icon="inline-start" />
                Edit
              </NavLink>
              <DeleteQuestModal
                quest={quest}
                redirectTo={ROUTES.QUESTS_LIST}
                trigger={
                  <Button variant="destructive" size="sm">
                    <TrashIcon data-icon="inline-start" />
                    Delete
                  </Button>
                }
              />
            </div>
          </AdminOnly>
        </CardAction>
      </CardHeader>

      <CardContent>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {getQuestFields(quest).map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-1">
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

export function QuestDetailSkeleton() {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72" />
        <CardAction>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-24" />
          </div>
        </CardAction>
      </CardHeader>

      <CardContent>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-5 w-24" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
