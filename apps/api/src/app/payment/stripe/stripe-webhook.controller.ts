import {
  BadRequestException,
  Controller,
  Headers,
  Post,
  Req,
} from '@nestjs/common';
import type { RawBodyRequest } from '@nestjs/common';
import type { Request } from 'express';
import { PaymentService } from '../payment.service';
import { StripeService } from './stripe.service';

@Controller('payments/stripe')
export class StripeWebhookController {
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

    await this.paymentService.handleWebhookEvent(event);

    return { received: true };
  }
}
