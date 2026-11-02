import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma } from '../../prisma/generated/client';

export const ownedAccessorySelect = {
  id: true,
  name: true,
  imgPath: true,
} satisfies Prisma.AccessorySelect;

export type OwnedAccessory = Prisma.AccessoryGetPayload<{
  select: typeof ownedAccessorySelect;
}>;

@Injectable()
export class UserAccessoryService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllOwned(userId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const rows = await db.userAccessory.findMany({
      where: { userId },
      orderBy: { accessory: { name: 'asc' } },
      select: { accessory: { select: ownedAccessorySelect } },
    });

    return rows.map(({ accessory }) => accessory);
  }

  async findOwnedIds(
    userId: string,
    accessoryIds: string[],
  ): Promise<string[]> {
    if (accessoryIds.length === 0) {
      return [];
    }

    const rows = await this.prisma.userAccessory.findMany({
      where: { userId, accessoryId: { in: accessoryIds } },
      select: { accessoryId: true },
    });

    return rows.map(({ accessoryId }) => accessoryId);
  }

  async findOwnedByIdOrThrow(
    userId: string,
    accessoryId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<OwnedAccessory> {
    const db = tx ?? this.prisma;

    const owned = await db.userAccessory.findFirst({
      where: { userId, accessoryId },
      select: { accessory: { select: ownedAccessorySelect } },
    });

    if (!owned) {
      throw new ForbiddenException(
        `Accessory "${accessoryId}" is not owned by the user`,
      );
    }

    return owned.accessory;
  }

  async grant(
    userId: string,
    accessoryId: string,
    tx?: Prisma.TransactionClient,
  ) {
    const db = tx ?? this.prisma;

    await db.userAccessory.createMany({
      data: [{ userId, accessoryId }],
      skipDuplicates: true,
    });
  }

  async claim(
    userId: string,
    accessoryId: string,
    tx: Prisma.TransactionClient,
  ) {
    const owned = await tx.userAccessory.findFirst({
      where: { userId, accessoryId },
      select: { id: true },
    });

    if (owned) {
      throw new ConflictException(
        `Accessory "${accessoryId}" is already owned by the user`,
      );
    }

    return tx.userAccessory.create({ data: { userId, accessoryId } });
  }
}
