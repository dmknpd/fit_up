import { Inject, Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { STRIPE_CLIENT } from './stripe.constants';

@Injectable()
export class StripeService {
  constructor(@Inject(STRIPE_CLIENT) readonly client: Stripe) {}
}
