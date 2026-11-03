import './global.css';
import { Nunito } from 'next/font/google';
import { cn } from '@/lib/utils';
import { ApolloProvider } from '@/lib/apollo/provider';
import { Toaster } from '@/components/ui/toast';
import { APP_NAME } from '@/lib/page-metadata';

const nunito = Nunito({ subsets: ['latin'], variable: '--font-sans' });

export const metadata = {
  title: {
    template: `%s · ${APP_NAME}`,
    default: APP_NAME,
  },
  description: 'Train, complete quests and level up your character.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn('font-sans', nunito.variable)}>
      <body>
        <ApolloProvider>
          {children}
          <Toaster />
        </ApolloProvider>
      </body>
    </html>
  );
}
