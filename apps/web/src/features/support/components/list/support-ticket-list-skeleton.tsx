import { Skeleton } from '@/components/ui/skeleton';

export function SupportTicketListSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i}>
          <div className="flex items-center justify-between gap-4 rounded-xl px-4 py-3 ring-1 ring-foreground/10">
            <div className="flex flex-col gap-1">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-4 w-48" />
            </div>

            <div className="flex flex-col shrink-0 items-end gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
