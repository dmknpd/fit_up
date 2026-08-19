import { Injectable } from '@nestjs/common';
import { differenceInYears, startOfDay, endOfDay } from 'date-fns';
import { roundTo, dateRangeFilter } from '../../../common/utils';
import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from '../profile/profile.service';
import { CreateBodyMetricInput, BodyMetricFilter } from './body-metric.input';
import { BodyMetric } from './body-metric.model';
import type { Prisma } from '../../prisma/generated/client';
import { Sex } from '../../prisma/generated/enums';

@Injectable()
export class BodyMetricService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly profileService: ProfileService,
  ) {}

  async upsert(
    userId: string,
    input: CreateBodyMetricInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;
    const createdAt = input.createdAt ?? new Date();
    const dayStart = startOfDay(createdAt);
    const dayEnd = endOfDay(createdAt);

    const existing = await db.userBodyMetric.findFirst({
      where: {
        userId,
        createdAt: { gte: dayStart, lte: dayEnd },
      },
    });

    if (existing) {
      return this.update(existing.id, { weightKg: input.weightKg }, tx);
    }

    return db.userBodyMetric.create({
      data: {
        userId,
        weightKg: input.weightKg,
        createdAt,
      },
    });
  }

  async findMany(userId: string, filter?: BodyMetricFilter) {
    const metrics = await this.prisma.userBodyMetric.findMany({
      where: {
        userId,
        ...dateRangeFilter(filter),
      },
      orderBy: { createdAt: 'desc' },
    });

    return metrics.map((metric) => ({
      ...metric,
      weightKg: metric.weightKg.toNumber(),
    }));
  }

  async update(
    id: string,
    data: { weightKg: number },
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;

    return db.userBodyMetric.update({
      where: { id },
      data,
    });
  }

  async getStats(userId: string, filter?: BodyMetricFilter) {
    const [metrics, profile] = await Promise.all([
      this.findMany(userId, filter),
      this.profileService.findByIdOrThrow(userId),
    ]);

    const heightM = profile.heightCm / 100;

    const result = metrics.map((m) =>
      computeMetricData(m, heightM, profile.sex, profile.birthday),
    );

    return result;
  }
}

function computeMetricData(
  metric: BodyMetric,
  heightM: number,
  sex: Sex,
  birthday: Date,
) {
  const bmi = computeBmi(metric.weightKg, heightM);
  const bodyFatPercent = computeCunBae(bmi, sex, birthday);

  return {
    id: metric.id,
    weightKg: metric.weightKg,
    bmi: roundTo(bmi, 2),
    bodyFatPercent: roundTo(bodyFatPercent, 2),
    createdAt: metric.createdAt,
  };
}

function computeBmi(weightKg: number, heightM: number): number {
  return weightKg / (heightM * heightM);
}

function computeCunBae(bmi: number, sex: Sex, birthday: Date): number {
  const age = differenceInYears(new Date(), birthday);
  const s = sex === Sex.male ? 0 : 1;

  // CUN-BAE formula: Clinica Universidad de Navarra - Body Adiposity Estimator
  return (
    -44.988 +
    0.503 * age +
    10.689 * s +
    3.172 * bmi -
    0.026 * bmi * bmi +
    0.181 * bmi * s -
    0.02 * bmi * age -
    0.005 * bmi * bmi * s +
    0.00021 * bmi * bmi * age
  );
}
