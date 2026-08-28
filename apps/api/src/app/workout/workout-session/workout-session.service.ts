import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { workoutPlanInclude } from '../workout-plan/workout-plan.service';
import { StartWorkoutSessionInput } from './workout-session.input';

@Injectable()
export class WorkoutSessionService {
  constructor(private readonly prisma: PrismaService) {}

  async start(userId: string, input: StartWorkoutSessionInput) {
    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id: input.workoutPlanId, deletedAt: null },
      select: { id: true },
    });

    if (!plan) {
      throw new NotFoundException(
        `WorkoutPlan with id "${input.workoutPlanId}" not found`,
      );
    }

    return this.prisma.workoutSession.create({
      data: {
        userId,
        workoutPlanId: input.workoutPlanId,
      },
      include: { logs: true },
    });
  }

  async findActive(userId: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { userId, endedAt: null },
      orderBy: { startedAt: 'desc' },
      include: {
        logs: { orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }] },
      },
    });

    if (!session) {
      return null;
    }

    return { ...session, logs: this.serializeLogs(session.logs) };
  }

  async findOne(userId: string, id: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id, userId },
      include: {
        logs: { orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }] },
      },
    });

    if (!session) {
      throw new NotFoundException(`WorkoutSession with id "${id}" not found`);
    }

    return { ...session, logs: this.serializeLogs(session.logs) };
  }

  async end(userId: string, id: string) {
    const session = await this.prisma.workoutSession.findFirst({
      where: { id, userId },
      select: { id: true, endedAt: true, workoutPlanId: true },
    });

    if (!session) {
      throw new NotFoundException(`WorkoutSession with id "${id}" not found`);
    }

    if (session.endedAt) {
      return this.findOne(userId, id);
    }

    const plan = await this.prisma.workoutPlan.findUnique({
      where: { id: session.workoutPlanId },
      select: { xpReward: true },
    });

    if (!plan) {
      throw new NotFoundException(
        `WorkoutPlan with id "${session.workoutPlanId}" not found`,
      );
    }

    const updated = await this.prisma.workoutSession.update({
      where: { id },
      data: { endedAt: new Date(), xpAwarded: plan.xpReward },
      include: {
        logs: { orderBy: [{ loggedAt: 'asc' }, { setNumber: 'asc' }] },
      },
    });

    return { ...updated, logs: this.serializeLogs(updated.logs) };
  }

  async workoutPlan(session: { workoutPlanId: string }) {
    return this.prisma.workoutPlan.findUnique({
      where: { id: session.workoutPlanId },
      include: workoutPlanInclude,
    });
  }

  // --- Helpers ---
  private serializeLogs(logs: { weight: { toNumber(): number } | null }[]) {
    return logs.map((log) => ({
      ...log,
      weight: log.weight ? log.weight.toNumber() : null,
    }));
  }
}
