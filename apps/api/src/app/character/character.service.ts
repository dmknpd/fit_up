import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '../prisma/generated/client';
import { CharacterXpProgress } from './character.model';
import { XpLevelService } from './xp-level/xp-level.service';
import { WorkoutSessionService } from '../workout/workout-session/workout-session.service';
import { CreateCharacterInput, UpdateCharacterInput } from './character.input';

export const characterSelect = {
  id: true,
  userId: true,
  cat: true,
  accessory: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.CharacterSelect;

@Injectable()
export class CharacterService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly workoutSessionService: WorkoutSessionService,
    private readonly xpLevelService: XpLevelService,
  ) {}

  async findByUserId(userId: string) {
    return this.prisma.character.findUnique({
      where: { userId },
      select: characterSelect,
    });
  }

  async findByUserIdOrThrow(userId: string) {
    const character = await this.findByUserId(userId);

    if (!character) {
      throw new NotFoundException('Character not found');
    }

    return character;
  }

  async create(
    userId: string,
    input: CreateCharacterInput,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;

    return db.character.create({
      data: { userId, ...input },
      select: characterSelect,
    });
  }

  async update(userId: string, input: UpdateCharacterInput) {
    await this.findByUserIdOrThrow(userId);

    return this.prisma.character.update({
      where: { userId },
      data: input,
      select: characterSelect,
    });
  }

  async xpProgress(userId: string): Promise<CharacterXpProgress> {
    const currentXp = await this.workoutSessionService.getTotalXp(userId);
    const levelProgress = await this.xpLevelService.computeProgress(currentXp);

    return {
      currentXp,
      ...levelProgress,
    };
  }
}
