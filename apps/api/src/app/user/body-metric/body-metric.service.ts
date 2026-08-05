import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBodyMetricInput } from './body-metric.input';

@Injectable()
export class BodyMetricService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, input: CreateBodyMetricInput) {
    return this.prisma.userBodyMetric.create({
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
