import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type BadgeGroupItem = {
  id: string;
  name: string;
};

interface BadgeGroupProps {
  items: BadgeGroupItem[];
  maxVisible?: number;
  label?: string;
  className?: string;
}

export function BadgeGroup({
  items,
  maxVisible = 4,
  label = 'items',
  className,
}: BadgeGroupProps) {
  const visibleItems = items.slice(0, maxVisible);
  const hiddenCount = items.length - visibleItems.length;
  const hiddenNames = items
    .slice(maxVisible)
    .map((item) => item.name)
    .join(', ');

  return (
    <div className={cn('flex flex-wrap gap-1.5', className)}>
      {visibleItems.map((item) => (
        <Badge key={item.id} variant="secondary">
          {item.name}
        </Badge>
      ))}
      {hiddenCount > 0 && (
        <Badge
          variant="outline"
          title={hiddenNames}
          aria-label={`${hiddenCount} more ${label}: ${hiddenNames}`}
        >
          +{hiddenCount} more
        </Badge>
      )}
    </div>
  );
}
