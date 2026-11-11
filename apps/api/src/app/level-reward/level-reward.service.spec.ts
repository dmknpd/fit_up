import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { Prisma } from '../prisma/generated/client';
import { WheelTicketService } from '../wheel/wheel-ticket/wheel-ticket.service';
import { LevelRewardService } from './level-reward.service';

describe('LevelRewardService', () => {
  let service: LevelRewardService;

  const wheelTicketService = mockDeep<WheelTicketService>();
  const tx = mockDeep<Prisma.TransactionClient>();

  beforeEach(() => {
    mockReset(wheelTicketService);
    mockReset(tx);
    service = new LevelRewardService(wheelTicketService);
  });

  describe('grantForLevel', () => {
    it('grants wheel tickets for every level reached so far', async () => {
      wheelTicketService.grantUpToLevel.mockResolvedValue({ count: 2 });

      await expect(service.grantForLevel('u-1', 4, tx)).resolves.toEqual({
        count: 2,
      });

      expect(wheelTicketService.grantUpToLevel).toHaveBeenCalledWith(
        'u-1',
        4,
        tx,
      );
    });
  });
});
