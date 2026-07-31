import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import high_knees from '@/assets/images/high_knees.gif';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-8">
      <div className="flex w-1/2 items-center justify-center p-8">
        <Image
          src={high_knees}
          alt="cat running"
          width={480}
          height={360}
          priority
          className="w-full h-auto object-contain"
        />
      </div>

      <div className="flex w-1/2 flex-col items-center justify-center gap-8 p-8">
        <h1 className="text-center text-5xl font-bold tracking-tight">
          Train, level up, repeat.
        </h1>
        <div className="flex flex-col gap-4 w-full">
          <Button
            className="py-5 text-base"
            size="lg"
            render={<Link href="/register" />}
            nativeButton={false}
          >
            Get Started
          </Button>
          <Button
            className="py-5 text-base"
            variant="outline"
            size="lg"
            render={<Link href="/login" />}
            nativeButton={false}
          >
            I already have an account
          </Button>
        </div>
      </div>
    </div>
  );
}
