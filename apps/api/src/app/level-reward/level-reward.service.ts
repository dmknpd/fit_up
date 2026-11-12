import { Injectable } from '@nestjs/common';
import type { Prisma } from '../prisma/generated/client';
import { WheelTicketService } from '../wheel/wheel-ticket/wheel-ticket.service';

@Injectable()
export class LevelRewardService {
  constructor(private readonly wheelTicketService: WheelTicketService) {}

  async grantForLevel(
    userId: string,
    level: number,
    tx: Prisma.TransactionClient,
  ) {
    return this.wheelTicketService.grantUpToLevel(userId, level, tx);
  }
}
