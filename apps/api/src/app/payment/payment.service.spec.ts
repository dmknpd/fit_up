import { NotFoundException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockDeep, mockReset } from 'vitest-mock-extended';

import { CoinPackService } from '../coin/coin-pack/coin-pack.service';
import { CoinTransactionService } from '../coin/coin-transaction/coin-transaction.service';
import type { Prisma } from '../prisma/generated/client';
import {
  Currency,
  PaymentProvider,
  PaymentStatus,
} from '../prisma/generated/enums';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationQueueService } from '../queue/notification/notification-queue.service';
import { PaymentService } from './payment.service';
import { StripeService } from './stripe/stripe.service';

describe('PaymentService', () => {
  let service: PaymentService;

  const prisma = mockDeep<PrismaService>();
  const coinTransactionService = mockDeep<CoinTransactionService>();
  const coinPackService = mockDeep<CoinPackService>();
  const stripeService = mockDeep<StripeService>();
  const notificationQueue = mockDeep<NotificationQueueService>();
  const configService = {
    getOrThrow: () => 'http://localhost:3000',
  } as unknown as ConfigService;

  const coinPack = {
    id: '0f7cbb0f-0a55-4a5e-a4a1-c5f2f9f9a1d1',
    name: 'starter',
    imgPath: 'coin-packs/starter.png',
    coins: 100,
    price: 5,
    currency: Currency.USD,
    createdAt: new Date('2026-01-15T10:00:00Z'),
    updatedAt: new Date('2026-01-15T10:00:00Z'),
    deletedAt: null,
  };

  const pendingPayment = {
    id: '1a2b3c4d-0000-4000-8000-000000000001',
    userId: '2a2b3c4d-0000-4000-8000-000000000002',
    coinPackId: coinPack.id,
    provider: PaymentProvider.stripe,
    status: PaymentStatus.pending,
    providerPaymentId: null,
    paidAt: null,
    createdAt: new Date('2026-01-15T10:05:00Z'),
    updatedAt: new Date('2026-01-15T10:05:00Z'),
  };

  const foundPayment: Prisma.PaymentGetPayload<{
    include: { coinPack: true };
  }> = { ...pendingPayment, coinPack };

  beforeEach(() => {
    mockReset(prisma);
    mockReset(coinTransactionService);
    mockReset(coinPackService);
    mockReset(stripeService);
    mockReset(notificationQueue);
    service = new PaymentService(
      coinTransactionService,
      coinPackService,
      prisma,
      configService,
      stripeService,
      notificationQueue,
    );

    prisma.$transaction.mockImplementation(async (callback) =>
      callback(prisma as unknown as Prisma.TransactionClient),
    );
  });

  describe('createStripeCoinPackPayment', () => {
    beforeEach(() => {
      coinPackService.findByIdOrThrow.mockResolvedValue(coinPack);
      prisma.payment.create.mockResolvedValue(pendingPayment);
    });

    it('creates a pending payment and returns the provider checkout url', async () => {
      stripeService.createCoinPackCheckout.mockResolvedValue({
        checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1',
      });

      await expect(
        service.createStripeCoinPackPayment(pendingPayment.userId, coinPack.id),
      ).resolves.toEqual({
        paymentId: pendingPayment.id,
        checkoutUrl: 'https://checkout.stripe.com/c/pay/cs_test_1',
      });

      expect(prisma.payment.create).toHaveBeenCalledWith({
        data: {
          userId: pendingPayment.userId,
          coinPackId: coinPack.id,
          provider: PaymentProvider.stripe,
        },
      });
      expect(stripeService.createCoinPackCheckout).toHaveBeenCalledWith({
        paymentId: pendingPayment.id,
        coinPackId: coinPack.id,
        name: coinPack.name,
        coins: coinPack.coins,
        price: coinPack.price,
        currency: coinPack.currency,
        successUrl:
          'http://localhost:3000/payment/result?checkout=success&payment_id=1a2b3c4d-0000-4000-8000-000000000001&session_id={CHECKOUT_SESSION_ID}',
        cancelUrl:
          'http://localhost:3000/payment/result?checkout=cancel&payment_id=1a2b3c4d-0000-4000-8000-000000000001',
      });
      expect(prisma.payment.update).not.toHaveBeenCalled();
    });

    it('marks the payment as failed when the provider call fails', async () => {
      stripeService.createCoinPackCheckout.mockRejectedValue(
        new Error('stripe is down'),
      );
      prisma.payment.update.mockResolvedValue({
        ...pendingPayment,
        status: PaymentStatus.failed,
      });

      await expect(
        service.createStripeCoinPackPayment(pendingPayment.userId, coinPack.id),
      ).rejects.toThrow('stripe is down');

      expect(prisma.payment.update).toHaveBeenCalledWith({
        where: { id: pendingPayment.id },
        data: { status: PaymentStatus.failed },
      });
    });

    it('still surfaces the provider error when marking as failed breaks', async () => {
      stripeService.createCoinPackCheckout.mockRejectedValue(
        new Error('stripe is down'),
      );
      prisma.payment.update.mockRejectedValue(new Error('db is down'));

      await expect(
        service.createStripeCoinPackPayment(pendingPayment.userId, coinPack.id),
      ).rejects.toThrow('stripe is down');
    });

    it('does not touch payments when the coin pack is unknown', async () => {
      coinPackService.findByIdOrThrow.mockRejectedValue(new Error('not found'));

      await expect(
        service.createStripeCoinPackPayment(pendingPayment.userId, coinPack.id),
      ).rejects.toThrow('not found');

      expect(stripeService.createCoinPackCheckout).not.toHaveBeenCalled();
      expect(prisma.payment.create).not.toHaveBeenCalled();
    });
  });

  describe('findByIdOrThrow', () => {
    it('returns the payment with its coin pack', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);

      await expect(service.findByIdOrThrow(pendingPayment.id)).resolves.toEqual(
        foundPayment,
      );

      expect(prisma.payment.findUnique).toHaveBeenCalledWith({
        where: { id: pendingPayment.id },
        include: { coinPack: true },
      });
    });

    it('reads through the given transaction client', async () => {
      const tx = mockDeep<Prisma.TransactionClient>();
      tx.payment.findUnique.mockResolvedValue(foundPayment);

      await service.findByIdOrThrow(pendingPayment.id, tx);

      expect(prisma.payment.findUnique).not.toHaveBeenCalled();
      expect(tx.payment.findUnique).toHaveBeenCalledWith({
        where: { id: pendingPayment.id },
        include: { coinPack: true },
      });
    });

    it('throws when the payment does not exist', async () => {
      prisma.payment.findUnique.mockResolvedValue(null);

      await expect(
        service.findByIdOrThrow(pendingPayment.id),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('findByIdForUser', () => {
    it('returns the payment with its coin pack', async () => {
      prisma.payment.findFirst.mockResolvedValue(foundPayment);

      await expect(
        service.findByIdForUser(pendingPayment.userId, pendingPayment.id),
      ).resolves.toEqual(foundPayment);

      expect(prisma.payment.findFirst).toHaveBeenCalledWith({
        where: { id: pendingPayment.id, userId: pendingPayment.userId },
        include: { coinPack: true },
      });
    });

    it('returns null when the payment does not belong to the user', async () => {
      prisma.payment.findFirst.mockResolvedValue(null);

      await expect(
        service.findByIdForUser('other-user', pendingPayment.id),
      ).resolves.toBeNull();
    });
  });

  describe('fulfillCheckout', () => {
    const params = {
      paymentId: pendingPayment.id,
      providerPaymentId: 'pi_test_1',
    };

    it('marks the payment as paid and credits the coins in one transaction', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });

      await expect(service.fulfillCheckout(params)).resolves.toBe(true);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: {
          id: pendingPayment.id,
          status: PaymentStatus.pending,
        },
        data: {
          status: PaymentStatus.succeeded,
          paidAt: expect.any(Date),
          providerPaymentId: 'pi_test_1',
        },
      });
      expect(coinTransactionService.createDeposit).toHaveBeenCalledWith(
        {
          userId: pendingPayment.userId,
          amount: coinPack.coins,
          paymentId: pendingPayment.id,
        },
        prisma,
      );
      expect(notificationQueue.coinDeposit).toHaveBeenCalledWith({
        userId: pendingPayment.userId,
        coins: coinPack.coins,
        packName: coinPack.name,
      });
    });

    it('enqueues the notification only after the transaction has committed', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });

      let committed = false;
      prisma.$transaction.mockImplementation(async (callback) => {
        const result = await callback(
          prisma as unknown as Prisma.TransactionClient,
        );
        committed = true;

        return result;
      });
      notificationQueue.coinDeposit.mockImplementation(async () => {
        expect(committed).toBe(true);
      });

      await expect(service.fulfillCheckout(params)).resolves.toBe(true);

      expect(notificationQueue.coinDeposit).toHaveBeenCalledTimes(1);
    });

    it('does not notify about coins that were rolled back', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      coinTransactionService.createDeposit.mockRejectedValue(
        new Error('ledger is down'),
      );

      await expect(service.fulfillCheckout(params)).rejects.toThrow(
        'ledger is down',
      );

      expect(notificationQueue.coinDeposit).not.toHaveBeenCalled();
    });

    it('does nothing when the payment is no longer pending', async () => {
      const succeededPayment: Prisma.PaymentGetPayload<{
        include: { coinPack: true };
      }> = { ...foundPayment, status: PaymentStatus.succeeded };
      prisma.payment.findUnique.mockResolvedValue(succeededPayment);

      await expect(service.fulfillCheckout(params)).resolves.toBe(false);

      expect(prisma.payment.updateMany).not.toHaveBeenCalled();
      expect(coinTransactionService.createDeposit).not.toHaveBeenCalled();
      expect(notificationQueue.coinDeposit).not.toHaveBeenCalled();
    });

    it('does nothing when another worker has already claimed the payment', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.fulfillCheckout(params)).resolves.toBe(false);

      expect(coinTransactionService.createDeposit).not.toHaveBeenCalled();
      expect(notificationQueue.coinDeposit).not.toHaveBeenCalled();
    });

    it('throws when the payment is unknown', async () => {
      prisma.payment.findUnique.mockResolvedValue(null);

      await expect(service.fulfillCheckout(params)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      expect(coinTransactionService.createDeposit).not.toHaveBeenCalled();
    });

    it('propagates ledger errors so the payment stays pending', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });
      coinTransactionService.createDeposit.mockRejectedValue(
        new Error('ledger is down'),
      );

      await expect(service.fulfillCheckout(params)).rejects.toThrow(
        'ledger is down',
      );
    });

    it('refuses to fulfill checkout when the provider charged another amount', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);

      await expect(
        service.fulfillCheckout({
          ...params,
          amountTotal: 1,
          currency: 'usd',
        }),
      ).resolves.toBe(false);

      expect(prisma.payment.updateMany).not.toHaveBeenCalled();
      expect(coinTransactionService.createDeposit).not.toHaveBeenCalled();
    });

    it('refuses to fulfill checkout when the provider charged another currency', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);

      await expect(
        service.fulfillCheckout({
          ...params,
          amountTotal: 500,
          currency: 'eur',
        }),
      ).resolves.toBe(false);

      expect(prisma.payment.updateMany).not.toHaveBeenCalled();
    });

    it('fulfills when the provider amount matches the coin pack', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });

      await expect(
        service.fulfillCheckout({
          ...params,
          amountTotal: 500,
          currency: 'usd',
        }),
      ).resolves.toBe(true);

      expect(coinTransactionService.createDeposit).toHaveBeenCalledTimes(1);
    });
  });

  describe('handleWebhookEvent', () => {
    const succeededSession = {
      kind: 'checkout' as const,
      paymentId: pendingPayment.id,
      providerPaymentId: 'pi_test_1',
      outcome: 'succeeded' as const,
      amountTotal: 500,
      currency: 'usd',
    };

    it('credits the coins of a paid session', async () => {
      prisma.payment.findUnique.mockResolvedValue(foundPayment);
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });

      await expect(service.handleWebhookEvent(succeededSession)).resolves.toBe(
        true,
      );

      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: pendingPayment.id, status: PaymentStatus.pending },
        data: {
          status: PaymentStatus.succeeded,
          paidAt: expect.any(Date),
          providerPaymentId: 'pi_test_1',
        },
      });
      expect(coinTransactionService.createDeposit).toHaveBeenCalledTimes(1);
    });

    it('marks the payment as failed for a failed async payment', async () => {
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });

      await expect(
        service.handleWebhookEvent({
          ...succeededSession,
          outcome: 'failed',
        }),
      ).resolves.toBe(true);

      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: pendingPayment.id, status: PaymentStatus.pending },
        data: { status: PaymentStatus.failed },
      });
      expect(coinTransactionService.createDeposit).not.toHaveBeenCalled();
    });

    it('marks the payment as expired for an expired session', async () => {
      prisma.payment.updateMany.mockResolvedValue({ count: 1 });

      await expect(
        service.handleWebhookEvent({
          ...succeededSession,
          outcome: 'expired',
        }),
      ).resolves.toBe(true);

      expect(prisma.payment.updateMany).toHaveBeenCalledWith({
        where: { id: pendingPayment.id, status: PaymentStatus.pending },
        data: { status: PaymentStatus.expired },
      });
    });

    it('ignores a failure for a payment that is no longer pending', async () => {
      prisma.payment.updateMany.mockResolvedValue({ count: 0 });

      await expect(
        service.handleWebhookEvent({
          ...succeededSession,
          outcome: 'failed',
        }),
      ).resolves.toBe(false);
    });

    it('ignores a redelivered webhook for an already fulfilled payment', async () => {
      const succeededPayment: Prisma.PaymentGetPayload<{
        include: { coinPack: true };
      }> = { ...foundPayment, status: PaymentStatus.succeeded };
      prisma.payment.findUnique.mockResolvedValue(succeededPayment);

      await expect(service.handleWebhookEvent(succeededSession)).resolves.toBe(
        false,
      );

      expect(coinTransactionService.createDeposit).not.toHaveBeenCalled();
    });

    describe('refund', () => {
      const refundEvent = {
        kind: 'refund' as const,
        providerPaymentId: 'pi_test_1',
      };

      const succeededPayment: Prisma.PaymentGetPayload<{
        include: { coinPack: true };
      }> = { ...foundPayment, status: PaymentStatus.succeeded };

      it('marks the payment as refunded and revokes its coins', async () => {
        prisma.payment.findUnique.mockResolvedValue(succeededPayment);
        prisma.payment.updateMany.mockResolvedValue({ count: 1 });

        await expect(service.handleWebhookEvent(refundEvent)).resolves.toBe(
          true,
        );

        expect(prisma.payment.findUnique).toHaveBeenCalledWith({
          where: {
            provider_providerPaymentId: {
              provider: PaymentProvider.stripe,
              providerPaymentId: 'pi_test_1',
            },
          },
          include: { coinPack: true },
        });
        expect(prisma.payment.updateMany).toHaveBeenCalledWith({
          where: {
            id: succeededPayment.id,
            status: PaymentStatus.succeeded,
          },
          data: { status: PaymentStatus.refunded },
        });
        expect(coinTransactionService.createRefund).toHaveBeenCalledWith(
          {
            userId: succeededPayment.userId,
            amount: -coinPack.coins,
            paymentId: succeededPayment.id,
          },
          prisma,
        );
        expect(notificationQueue.coinRefund).toHaveBeenCalledWith({
          userId: succeededPayment.userId,
          coins: coinPack.coins,
          packName: coinPack.name,
        });
      });

      it('enqueues the refund notification only after the transaction has committed', async () => {
        prisma.payment.findUnique.mockResolvedValue(succeededPayment);
        prisma.payment.updateMany.mockResolvedValue({ count: 1 });

        let committed = false;
        prisma.$transaction.mockImplementation(async (callback) => {
          const result = await callback(
            prisma as unknown as Prisma.TransactionClient,
          );
          committed = true;

          return result;
        });
        notificationQueue.coinRefund.mockImplementation(async () => {
          expect(committed).toBe(true);
        });

        await expect(service.handleWebhookEvent(refundEvent)).resolves.toBe(
          true,
        );

        expect(notificationQueue.coinRefund).toHaveBeenCalledTimes(1);
      });

      it('does not notify about coins that were rolled back', async () => {
        prisma.payment.findUnique.mockResolvedValue(succeededPayment);
        prisma.payment.updateMany.mockResolvedValue({ count: 1 });
        coinTransactionService.createRefund.mockRejectedValue(
          new Error('ledger is down'),
        );

        await expect(service.handleWebhookEvent(refundEvent)).rejects.toThrow(
          'ledger is down',
        );

        expect(notificationQueue.coinRefund).not.toHaveBeenCalled();
      });

      it('does nothing when the provider payment is unknown', async () => {
        prisma.payment.findUnique.mockResolvedValue(null);

        await expect(service.handleWebhookEvent(refundEvent)).resolves.toBe(
          false,
        );

        expect(prisma.payment.updateMany).not.toHaveBeenCalled();
        expect(coinTransactionService.createRefund).not.toHaveBeenCalled();
        expect(notificationQueue.coinRefund).not.toHaveBeenCalled();
      });

      it('does nothing when the payment was never fulfilled', async () => {
        prisma.payment.findUnique.mockResolvedValue({
          ...foundPayment,
          status: PaymentStatus.failed,
        });

        await expect(service.handleWebhookEvent(refundEvent)).resolves.toBe(
          false,
        );

        expect(prisma.payment.updateMany).not.toHaveBeenCalled();
        expect(coinTransactionService.createRefund).not.toHaveBeenCalled();
        expect(notificationQueue.coinRefund).not.toHaveBeenCalled();
      });

      it('does nothing when another worker has already refunded', async () => {
        prisma.payment.findUnique.mockResolvedValue(succeededPayment);
        prisma.payment.updateMany.mockResolvedValue({ count: 0 });

        await expect(service.handleWebhookEvent(refundEvent)).resolves.toBe(
          false,
        );

        expect(coinTransactionService.createRefund).not.toHaveBeenCalled();
        expect(notificationQueue.coinRefund).not.toHaveBeenCalled();
      });

      it('propagates ledger errors so the payment stays succeeded', async () => {
        prisma.payment.findUnique.mockResolvedValue(succeededPayment);
        prisma.payment.updateMany.mockResolvedValue({ count: 1 });
        coinTransactionService.createRefund.mockRejectedValue(
          new Error('ledger is down'),
        );

        await expect(service.handleWebhookEvent(refundEvent)).rejects.toThrow(
          'ledger is down',
        );
      });
    });
  });
});
