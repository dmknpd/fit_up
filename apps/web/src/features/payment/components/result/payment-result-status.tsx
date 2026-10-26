import { CircleAlert, CircleCheck, CircleX, Clock } from 'lucide-react';
import type { ReactNode } from 'react';

import { CardTitle } from '@/components/ui/card';
import type { PaymentResultState } from '@/features/payment/utils/resolve-payment-result-state';

interface ResultViewConfig {
  icon: ReactNode;
  title: string;
  description: string;
}

const resultViewConfig = {
  canceled: {
    icon: <CircleAlert className="size-16 text-muted-foreground" />,
    title: 'Payment canceled',
    description: 'You can try again whenever you are ready.',
  },
  notFound: {
    icon: <CircleAlert className="size-16 text-muted-foreground" />,
    title: 'Payment not found',
    description: "We couldn't find the payment for this checkout.",
  },
  pending: {
    icon: <Clock className="size-16 text-amber-500" />,
    title: 'Confirming payment',
    description:
      'Waiting for the payment provider to confirm. This usually takes a few seconds.',
  },
  succeeded: {
    icon: <CircleCheck className="size-16 text-mint-600" />,
    title: 'Payment successful',
    description: 'Coins have been added to your balance.',
  },
  refunded: {
    icon: <CircleAlert className="size-16 text-muted-foreground" />,
    title: 'Payment refunded',
    description: 'The payment was refunded, coins were removed.',
  },
  failed: {
    icon: <CircleX className="size-16 text-destructive" />,
    title: 'Payment failed',
    description: "The payment wasn't completed, so you weren't charged.",
  },
} satisfies Record<PaymentResultState, ResultViewConfig>;

interface PaymentResultStatusProps {
  state: PaymentResultState;
}

export const PaymentResultStatus = ({ state }: PaymentResultStatusProps) => {
  const { icon, title, description } = resultViewConfig[state];

  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {icon}
      <CardTitle className="text-2xl font-semibold">{title}</CardTitle>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
};
