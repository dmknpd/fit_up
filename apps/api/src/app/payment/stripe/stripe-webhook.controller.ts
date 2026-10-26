import {
  BadRequestException,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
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
  @HttpCode(HttpStatus.OK)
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

    const result = this.stripeService.parseWebhookEvent(
      request.rawBody,
      signature,
    );

    if (!result) {
      return { received: true };
    }

    const handled = await this.paymentService.handleCheckoutSession(result);

    this.logger.log(
      `Stripe webhook for payment "${result.paymentId}": handled=${handled}`,
    );

    return { received: true };
  }
}
