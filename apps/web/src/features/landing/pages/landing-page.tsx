import Image from 'next/image';

import { NavLink } from '@/components/atoms/NavLink';
import high_knees from '@/assets/images/high_knees.gif';

export default function LandingPage() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-6 lg:flex-row lg:gap-0">
      <div className="flex w-full items-center justify-center lg:w-1/2 lg:p-8">
        <Image
          src={high_knees}
          alt="cat running"
          width={480}
          height={360}
          priority
          className="h-auto w-full max-w-[280px] object-contain sm:max-w-sm lg:max-w-none"
        />
      </div>

      <div className="flex w-full flex-col items-center justify-center gap-6 lg:w-1/2 lg:gap-8 lg:p-8">
        <h1 className="text-center text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
          Train, level up, repeat.
        </h1>
        <div className="flex w-full flex-col gap-3 sm:gap-4 md:max-w-md lg:max-w-none">
          <NavLink href="/register" size="lg" asButton>
            Get Started
          </NavLink>
          <NavLink href="/login" variant="outline" size="lg" asButton>
            I already have an account
          </NavLink>
        </div>
      </div>
    </div>
  );
}
