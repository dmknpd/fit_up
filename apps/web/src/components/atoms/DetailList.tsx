import { Children, isValidElement, type ReactNode } from 'react';

interface DetailListProps {
  children: ReactNode;
}

export function DetailList({ children }: DetailListProps) {
  const items = Children.toArray(children);
  const count = items.length;

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.map((item, index) => {
        const spansFullRow = count % 2 !== 0 && index === count - 1;

        return (
          <div
            key={isValidElement(item) ? (item.key ?? index) : index}
            className={spansFullRow ? 'sm:col-span-2' : undefined}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
}
