import { NotFoundException } from '@nestjs/common';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { PaginationArgs } from '../../../common/graphql/pagination.args';
import { AuditLogService } from '../../audit/audit-log.service';
import type { Prisma } from '../../prisma/generated/client';
import { AuditEntity } from '../../prisma/generated/enums';
import { mockCacheService } from '../../cache/cache.testing';
import {
  registerCacheService,
  resetCacheService,
} from '../../cache/cache.registry';
import { PrismaService } from '../../prisma/prisma.service';
import type { StorageQueueService } from '../../queue/storage/storage-queue.service';
import {
  CreateWorkoutPlanInput,
  UpdateWorkoutPlanInput,
} from './workout-plan.input';
import { WorkoutPlanService, workoutPlanInclude } from './workout-plan.service';

describe('WorkoutPlanService', () => {
  let service: WorkoutPlanService;

  const prisma = mockDeep<PrismaService>();
  const tx = mockDeep<Prisma.TransactionClient>();
  const storageQueue = mockDeep<StorageQueueService>();
  const auditLogService = mockDeep<AuditLogService>();
  const cache = mockCacheService();

  const adminId = 'admin-1';

  const exercise = {
    exerciseId: 'ex-1',
    targetSets: 3,
    targetReps: 12,
    restSeconds: 60,
    orderIndex: 1,
  };

  const planRow = {
    id: 'p-1',
    slug: 'push-day-prime',
    title: 'Push Day Prime',
    description: null,
    imagePath: null,
    xpReward: 100,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  const plan = { ...planRow, exercises: [] };

  const planExercise = {
    id: 'wpe-1',
    workoutPlanId: 'p-1',
    exerciseId: 'ex-1',
    targetSets: 3,
    targetReps: null,
    targetDurationSeconds: null,
    restSeconds: 60,
    orderIndex: 1,
  };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(tx);
    mockReset(storageQueue);
    mockReset(auditLogService);
    registerCacheService(cache);

    prisma.$transaction.mockImplementation((fn) =>
      (fn as (client: Prisma.TransactionClient) => Promise<unknown>)(tx),
    );

    service = new WorkoutPlanService(prisma, storageQueue, auditLogService);
  });

  afterEach(() => {
    resetCacheService();
    vi.useRealTimers();
  });

  describe('create', () => {
    const input: CreateWorkoutPlanInput = {
      title: 'Push Day Prime',
      description: 'Chest, shoulders and triceps',
      imagePath: undefined,
      xpReward: 100,
      exercises: [exercise],
    };

    it('creates a plan with a slugified title and connected exercises', async () => {
      tx.workoutPlan.create.mockResolvedValue(plan);

      await expect(service.create(input, adminId)).resolves.toEqual(plan);

      expect(tx.workoutPlan.create).toHaveBeenCalledWith({
        data: {
          title: 'Push Day Prime',
          description: 'Chest, shoulders and triceps',
          imagePath: undefined,
          xpReward: 100,
          slug: 'push-day-prime',
          exercises: {
            create: [
              {
                exercise: { connect: { id: 'ex-1' } },
                targetSets: 3,
                targetReps: 12,
                restSeconds: 60,
                orderIndex: 1,
              },
            ],
          },
        },
        include: workoutPlanInclude,
      });
    });

    it('creates a plan without optional fields', async () => {
      tx.workoutPlan.create.mockResolvedValue(plan);
      const minimalInput: CreateWorkoutPlanInput = {
        title: 'Leg Day',
        xpReward: 80,
        exercises: [exercise],
      };

      await service.create(minimalInput, adminId);

      expect(tx.workoutPlan.create).toHaveBeenCalledWith({
        data: {
          title: 'Leg Day',
          xpReward: 80,
          slug: 'leg-day',
          exercises: {
            create: [
              {
                exercise: { connect: { id: 'ex-1' } },
                targetSets: 3,
                targetReps: 12,
                restSeconds: 60,
                orderIndex: 1,
              },
            ],
          },
        },
        include: workoutPlanInclude,
      });
    });

    it('audits the created plan in the same transaction', async () => {
      tx.workoutPlan.create.mockResolvedValue(plan);

      await service.create(input, adminId);

      expect(auditLogService.logCreate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.workout_plan,
          entityId: 'p-1',
          after: plan,
        },
        tx,
      );
    });
  });

  describe('update', () => {
    const input: UpdateWorkoutPlanInput = {
      id: 'p-1',
      title: 'Push Day Pro',
      xpReward: 150,
      exercises: [exercise],
    };

    it('throws NotFoundException when the plan does not exist', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.update(input, adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(tx.workoutPlan.update).not.toHaveBeenCalled();
    });

    it('updates the plan, replaces its exercises and slugifies the title', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(plan);
      tx.workoutPlan.update.mockResolvedValue(plan);

      await expect(service.update(input, adminId)).resolves.toEqual(plan);

      expect(prisma.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        include: workoutPlanInclude,
      });
      expect(tx.workoutPlan.update).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        data: {
          title: 'Push Day Pro',
          xpReward: 150,
          slug: 'push-day-pro',
          exercises: {
            deleteMany: {},
            create: [
              {
                exercise: { connect: { id: 'ex-1' } },
                targetSets: 3,
                targetReps: 12,
                restSeconds: 60,
                orderIndex: 1,
              },
            ],
          },
        },
        include: workoutPlanInclude,
      });
      expect(storageQueue.delete).not.toHaveBeenCalled();
    });

    it('audits the update with the previous plan in the same transaction', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(plan);
      tx.workoutPlan.update.mockResolvedValue(plan);

      await service.update(input, adminId);

      expect(auditLogService.logUpdate).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.workout_plan,
          entityId: 'p-1',
          before: plan,
          after: plan,
        },
        tx,
      );
    });

    it('deletes the previous image when it is replaced', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue({
        ...plan,
        imagePath: 'old.png',
      });
      tx.workoutPlan.update.mockResolvedValue(plan);

      await service.update({ ...input, imagePath: 'new.png' }, adminId);

      expect(storageQueue.delete).toHaveBeenCalledWith('old.png');
    });

    it('does not delete the image when it stays the same', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue({
        ...plan,
        imagePath: 'same.png',
      });
      tx.workoutPlan.update.mockResolvedValue(plan);

      await service.update({ ...input, imagePath: 'same.png' }, adminId);

      expect(storageQueue.delete).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    it('returns items with pagination metadata', async () => {
      prisma.workoutPlan.findMany.mockResolvedValue([plan]);
      prisma.workoutPlan.count.mockResolvedValue(25);
      const pagination: PaginationArgs = { page: 2, limit: 10 };

      await expect(service.findPaginated(pagination)).resolves.toEqual({
        items: [plan],
        pagination: { page: 2, limit: 10, totalCount: 25, totalPages: 3 },
      });

      expect(prisma.workoutPlan.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 10,
        take: 10,
        include: workoutPlanInclude,
        orderBy: { createdAt: 'desc' },
      });
      expect(prisma.workoutPlan.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns an empty page with zero pages when nothing matches', async () => {
      prisma.workoutPlan.findMany.mockResolvedValue([]);
      prisma.workoutPlan.count.mockResolvedValue(0);
      const pagination: PaginationArgs = { page: 1, limit: 12 };

      await expect(service.findPaginated(pagination)).resolves.toEqual({
        items: [],
        pagination: { page: 1, limit: 12, totalCount: 0, totalPages: 0 },
      });
    });
  });

  describe('findManyByIds', () => {
    it('finds plans by the given ids', async () => {
      prisma.workoutPlan.findMany.mockResolvedValue([plan]);

      await expect(service.findManyByIds(['p-1', 'p-2'])).resolves.toEqual([
        plan,
      ]);

      expect(prisma.workoutPlan.findMany).toHaveBeenCalledWith({
        where: { id: { in: ['p-1', 'p-2'] } },
        include: workoutPlanInclude,
      });
    });
  });

  describe('findPlanExerciseOrThrow', () => {
    it('returns the target sets and rest for the exercise in the plan', async () => {
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(planExercise);

      await expect(
        service.findPlanExerciseOrThrow('p-1', 'ex-1'),
      ).resolves.toEqual(planExercise);

      expect(prisma.workoutPlanExercise.findFirst).toHaveBeenCalledWith({
        where: { workoutPlanId: 'p-1', exerciseId: 'ex-1' },
        select: { targetSets: true, restSeconds: true },
      });
    });

    it('throws NotFoundException when the exercise is not in the plan', async () => {
      prisma.workoutPlanExercise.findFirst.mockResolvedValue(null);

      await expect(
        service.findPlanExerciseOrThrow('p-1', 'ex-1'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('assertExists', () => {
    it('resolves when the plan exists and is not deleted', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(planRow);

      await expect(service.assertExists('p-1')).resolves.toBeUndefined();

      expect(prisma.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        select: { id: true },
      });
    });

    it('throws NotFoundException when the plan is missing', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.assertExists('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findProgressTargetsOrThrow', () => {
    it('returns the xp reward and the summed target sets', async () => {
      const planWithTargets = {
        ...planRow,
        exercises: [{ targetSets: 3 }, { targetSets: 4 }],
      };
      prisma.workoutPlan.findUnique.mockResolvedValue(planWithTargets);

      await expect(service.findProgressTargetsOrThrow('p-1')).resolves.toEqual({
        xpReward: 100,
        totalTargetSets: 7,
      });

      expect(prisma.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1' },
        select: {
          xpReward: true,
          exercises: { select: { targetSets: true } },
        },
      });
    });

    it('throws NotFoundException when the plan does not exist', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(
        service.findProgressTargetsOrThrow('nope'),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the plan when found', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(plan);

      await expect(service.findByIdOrThrow('p-1')).resolves.toEqual(plan);

      expect(prisma.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        include: workoutPlanInclude,
      });
    });

    it('throws NotFoundException when the plan is not found', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.findByIdOrThrow('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findOneBySlug', () => {
    it('returns the plan when found by slug', async () => {
      prisma.workoutPlan.findUnique
        .mockResolvedValueOnce(planRow)
        .mockResolvedValueOnce(plan);

      await expect(service.findOneBySlug('push-day-prime')).resolves.toEqual(
        plan,
      );

      expect(prisma.workoutPlan.findUnique).toHaveBeenNthCalledWith(1, {
        where: { slug: 'push-day-prime', deletedAt: null },
        select: { id: true },
      });
      expect(prisma.workoutPlan.findUnique).toHaveBeenNthCalledWith(2, {
        where: { id: 'p-1', deletedAt: null },
        include: workoutPlanInclude,
      });
    });

    it('throws NotFoundException when no plan matches the slug', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.findOneBySlug('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('soft-deletes the plan by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');

      vi.useFakeTimers({ now: deletedAt });

      prisma.workoutPlan.findUnique.mockResolvedValue(plan);
      tx.workoutPlan.update.mockResolvedValue(plan);

      await expect(service.delete('p-1', adminId)).resolves.toEqual(plan);

      expect(tx.workoutPlan.update).toHaveBeenCalledWith({
        where: { id: 'p-1' },
        data: { deletedAt },
        include: workoutPlanInclude,
      });
    });

    it('audits the deletion with the previous plan in the same transaction', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(plan);
      tx.workoutPlan.update.mockResolvedValue(plan);

      await service.delete('p-1', adminId);

      expect(auditLogService.logDelete).toHaveBeenCalledWith(
        {
          adminId,
          entityType: AuditEntity.workout_plan,
          entityId: 'p-1',
          before: plan,
        },
        tx,
      );
    });

    it('throws NotFoundException when the plan is already deleted', async () => {
      prisma.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.delete('p-1', adminId)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(tx.workoutPlan.update).not.toHaveBeenCalled();
    });
  });
});
