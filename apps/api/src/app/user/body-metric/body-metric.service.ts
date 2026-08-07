import { Injectable } from '@nestjs/common';
import { differenceInYears } from 'date-fns';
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

  async create(
    userId: string,
    input: CreateBodyMetricInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;

    return db.userBodyMetric.create({
      data: {
        userId,
        ...input,
      },
    });
  }

  async findMany(userId: string, filter?: BodyMetricFilter) {
    return this.prisma.userBodyMetric.findMany({
      where: {
        userId,
        ...dateRangeFilter(filter),
      },
      orderBy: { createdAt: 'desc' },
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
