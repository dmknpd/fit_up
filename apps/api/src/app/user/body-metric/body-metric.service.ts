import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBodyMetricInput } from './body-metric.input';
import type { Prisma } from '../../prisma/generated/client';

@Injectable()
export class BodyMetricService {
  constructor(private readonly prisma: PrismaService) {}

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

  async findByUserId(userId: string) {
    return this.prisma.userBodyMetric.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
