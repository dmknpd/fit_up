import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Prisma } from '../prisma/generated/client';
import { UserAccessoryService } from './accessory/user-accessory.service';
import { CatService } from './cat/cat.service';
import { UserCatService } from './cat/user-cat.service';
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
    private readonly catService: CatService,
    private readonly userCatService: UserCatService,
    private readonly userAccessoryService: UserAccessoryService,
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

  async findOptions(userId: string) {
    const [cats, accessories] = await Promise.all([
      this.userCatService.findAllOwned(userId),
      this.userAccessoryService.findAllOwned(userId),
    ]);

    return { cats, accessories };
  }

  private async create(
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

  async createDefault(userId: string, tx?: Prisma.TransactionClient) {
    const cat = await this.catService.findDefaultOrThrow(tx);

    await this.userCatService.grant(userId, cat.id, tx);

    return this.create(userId, { catId: cat.id, accessoryId: null }, tx);
  }

  async update(userId: string, input: UpdateCharacterInput) {
    await this.findByUserIdOrThrow(userId);
    await this.assertItemsOwned(userId, input);

    return this.prisma.character.update({
      where: { userId },
      data: input,
      select: characterSelect,
    });
  }

  private async assertItemsOwned(
    userId: string,
    input: UpdateCharacterInput,
    tx?: Prisma.TransactionClient,
  ) {
    await this.userCatService.findOwnedByIdOrThrow(userId, input.catId, tx);

    if (input.accessoryId) {
      await this.userAccessoryService.findOwnedByIdOrThrow(
        userId,
        input.accessoryId,
        tx,
      );
    }
  }
}
