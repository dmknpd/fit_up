import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type { Prisma } from '../../prisma/generated/client';

export const ownedCatSelect = {
  id: true,
  name: true,
  imgPath: true,
} satisfies Prisma.CatSelect;

export type OwnedCat = Prisma.CatGetPayload<{ select: typeof ownedCatSelect }>;

@Injectable()
export class UserCatService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllOwned(userId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    const rows = await db.userCat.findMany({
      where: { userId },
      orderBy: { cat: { name: 'asc' } },
      select: { cat: { select: ownedCatSelect } },
    });

    return rows.map(({ cat }) => cat);
  }

  async findOwnedIds(userId: string, catIds: string[]): Promise<string[]> {
    if (catIds.length === 0) {
      return [];
    }

    const rows = await this.prisma.userCat.findMany({
      where: { userId, catId: { in: catIds } },
      select: { catId: true },
    });

    return rows.map(({ catId }) => catId);
  }

  async findOwnedByIdOrThrow(
    userId: string,
    catId: string,
    tx?: Prisma.TransactionClient,
  ): Promise<OwnedCat> {
    const db = tx ?? this.prisma;

    const owned = await db.userCat.findFirst({
      where: { userId, catId },
      select: { cat: { select: ownedCatSelect } },
    });

    if (!owned) {
      throw new ForbiddenException(`Cat "${catId}" is not owned by the user`);
    }

    return owned.cat;
  }

  async grant(userId: string, catId: string, tx?: Prisma.TransactionClient) {
    const db = tx ?? this.prisma;

    await db.userCat.createMany({
      data: [{ userId, catId }],
      skipDuplicates: true,
    });
  }

  async claim(userId: string, catId: string, tx: Prisma.TransactionClient) {
    const owned = await tx.userCat.findFirst({
      where: { userId, catId },
      select: { id: true },
    });

    if (owned) {
      throw new ConflictException(
        `Cat "${catId}" is already owned by the user`,
      );
    }

    return tx.userCat.create({ data: { userId, catId } });
  }
}
