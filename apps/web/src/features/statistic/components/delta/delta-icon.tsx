import { ArrowDown, ArrowUp, Minus } from 'lucide-react';

interface DeltaIconProps {
  delta: number;
}

export function DeltaIcon({ delta }: DeltaIconProps) {
  if (delta > 0) {
    return <ArrowUp className="h-3.5 w-3.5 text-red-500" />;
  }
  if (delta < 0) {
    return <ArrowDown className="h-3.5 w-3.5 text-green-500" />;
  }
  return <Minus className="h-3.5 w-3.5 text-muted-foreground" />;
}
