import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { PrismaService } from '../../prisma/prisma.service';
import { StorageService } from '../../storage/storage.service';
import { PaginationArgs } from '../../../common/graphql/pagination.args';
import {
  CreateWorkoutPlanInput,
  UpdateWorkoutPlanInput,
} from './workout-plan.input';
import { WorkoutPlanService, workoutPlanInclude } from './workout-plan.service';

describe('WorkoutPlanService', () => {
  let service: WorkoutPlanService;

  const prismaMock = {
    workoutPlan: {
      create: vi.fn(),
      update: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
    },
  };

  const storageMock = {
    removeFile: vi.fn().mockResolvedValue(true),
  };

  const exercise = {
    exerciseId: 'ex-1',
    targetSets: 3,
    targetReps: 12,
    restSeconds: 60,
    orderIndex: 1,
  };

  const plan = {
    id: 'p-1',
    slug: 'push-day-prime',
    title: 'Push Day Prime',
    description: null,
    imagePath: null,
    xpReward: 100,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    exercises: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new WorkoutPlanService(
      prismaMock as unknown as PrismaService,
      storageMock as unknown as StorageService,
    );
  });

  afterEach(() => {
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
      prismaMock.workoutPlan.create.mockResolvedValue(plan);

      await expect(service.create(input)).resolves.toEqual(plan);

      expect(prismaMock.workoutPlan.create).toHaveBeenCalledWith({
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
      prismaMock.workoutPlan.create.mockResolvedValue(plan);
      const minimalInput: CreateWorkoutPlanInput = {
        title: 'Leg Day',
        xpReward: 80,
        exercises: [exercise],
      };

      await service.create(minimalInput);

      expect(prismaMock.workoutPlan.create).toHaveBeenCalledWith({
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
  });

  describe('update', () => {
    const input: UpdateWorkoutPlanInput = {
      id: 'p-1',
      title: 'Push Day Pro',
      xpReward: 150,
      exercises: [exercise],
    };

    it('throws NotFoundException when the plan does not exist', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.update(input)).rejects.toBeInstanceOf(
        NotFoundException,
      );
      expect(prismaMock.workoutPlan.update).not.toHaveBeenCalled();
    });

    it('updates the plan, replaces its exercises and slugifies the title', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({ imagePath: null });
      prismaMock.workoutPlan.update.mockResolvedValue(plan);

      await expect(service.update(input)).resolves.toEqual(plan);

      expect(prismaMock.workoutPlan.update).toHaveBeenCalledWith({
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
      expect(storageMock.removeFile).not.toHaveBeenCalled();
    });

    it('removes the previous image when it is replaced', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        imagePath: 'old.png',
      });
      prismaMock.workoutPlan.update.mockResolvedValue(plan);

      await service.update({ ...input, imagePath: 'new.png' });

      expect(storageMock.removeFile).toHaveBeenCalledWith('old.png');
    });

    it('does not remove the image when it stays the same', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue({
        imagePath: 'same.png',
      });
      prismaMock.workoutPlan.update.mockResolvedValue(plan);

      await service.update({ ...input, imagePath: 'same.png' });

      expect(storageMock.removeFile).not.toHaveBeenCalled();
    });
  });

  describe('findPaginated', () => {
    it('returns items with pagination metadata', async () => {
      prismaMock.workoutPlan.findMany.mockResolvedValue([plan]);
      prismaMock.workoutPlan.count.mockResolvedValue(25);
      const pagination: PaginationArgs = { page: 2, limit: 10 };

      await expect(service.findPaginated(pagination)).resolves.toEqual({
        items: [plan],
        pagination: { page: 2, limit: 10, totalCount: 25, totalPages: 3 },
      });

      expect(prismaMock.workoutPlan.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        skip: 10,
        take: 10,
        include: workoutPlanInclude,
        orderBy: { createdAt: 'desc' },
      });
      expect(prismaMock.workoutPlan.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });

    it('returns an empty page with zero pages when nothing matches', async () => {
      prismaMock.workoutPlan.findMany.mockResolvedValue([]);
      prismaMock.workoutPlan.count.mockResolvedValue(0);
      const pagination: PaginationArgs = { page: 1, limit: 12 };

      await expect(service.findPaginated(pagination)).resolves.toEqual({
        items: [],
        pagination: { page: 1, limit: 12, totalCount: 0, totalPages: 0 },
      });
    });
  });

  describe('findManyByIds', () => {
    it('finds plans by the given ids', async () => {
      prismaMock.workoutPlan.findMany.mockResolvedValue([plan]);

      await expect(service.findManyByIds(['p-1', 'p-2'])).resolves.toEqual([
        plan,
      ]);

      expect(prismaMock.workoutPlan.findMany).toHaveBeenCalledWith({
        where: { id: { in: ['p-1', 'p-2'] } },
        include: workoutPlanInclude,
      });
    });
  });

  describe('findOne', () => {
    it('returns the plan when found', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(plan);

      await expect(service.findOne('p-1')).resolves.toEqual(plan);

      expect(prismaMock.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { id: 'p-1', deletedAt: null },
        include: workoutPlanInclude,
      });
    });

    it('throws NotFoundException when the plan is not found', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.findOne('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('findOneBySlug', () => {
    it('returns the plan when found by slug', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(plan);

      await expect(service.findOneBySlug('push-day-prime')).resolves.toEqual(
        plan,
      );

      expect(prismaMock.workoutPlan.findUnique).toHaveBeenCalledWith({
        where: { slug: 'push-day-prime', deletedAt: null },
        include: workoutPlanInclude,
      });
    });

    it('throws NotFoundException when no plan matches the slug', async () => {
      prismaMock.workoutPlan.findUnique.mockResolvedValue(null);

      await expect(service.findOneBySlug('nope')).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('soft-deletes the plan by setting deletedAt', async () => {
      const deletedAt = new Date('2026-01-15T10:00:00Z');

      vi.useFakeTimers({ now: deletedAt });

      prismaMock.workoutPlan.update.mockResolvedValue(plan);

      await expect(service.delete('p-1')).resolves.toEqual(plan);

      expect(prismaMock.workoutPlan.update).toHaveBeenCalledWith({
        where: { id: 'p-1' },
        data: { deletedAt },
        include: workoutPlanInclude,
      });
    });
  });
});
