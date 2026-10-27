import {
  BadRequestException,
  Controller,
  Headers,
  Logger,
  Post,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { PaymentService } from '../payment.service';
import { StripeService } from './stripe.service';

@Controller('payments/stripe')
export class StripeWebhookController {
  private readonly logger = new Logger(StripeWebhookController.name);

  constructor(
    private readonly stripeService: StripeService,
    private readonly paymentService: PaymentService,
  ) {}

  @Post('webhook')
  async handleWebhook(
    @Req() request: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature?: string,
  ) {
    if (!request.rawBody) {
      throw new BadRequestException('Raw request body is required');
    }

    if (!signature) {
      throw new BadRequestException('Missing "stripe-signature" header');
    }

    const event = this.stripeService.parseWebhookEvent(
      request.rawBody,
      signature,
    );

    if (!event) {
      return { received: true };
    }

    const handled = await this.paymentService.handleWebhookEvent(event);

    this.logger.log(
      `Stripe webhook "${event.kind}" for payment "${event.paymentId}": handled=${handled}`,
    );

    return { received: true };
  }
}
