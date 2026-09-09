import { Spinner } from '../ui/spinner';

export const PageLoader = () => {
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <Spinner className="size-16" />
    </div>
  );
};
