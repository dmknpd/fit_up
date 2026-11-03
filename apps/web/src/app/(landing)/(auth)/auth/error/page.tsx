import { pageMetadata } from '@/lib/metadata';
import { PAGE_METADATA } from '@/lib/page-metadata';

export const metadata = pageMetadata(PAGE_METADATA.AUTH_ERROR);

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    error_code?: string;
    error_description?: string;
  }>;
}) {
  const params = await searchParams;
  const error = params.error;
  const errorCode = params.error_code;
  const description = params.error_description;

  return (
    <div className="w-full max-w-lg bg-card p-8 rounded-lg text-center">
      <div className="mb-4 text-5xl">⚠️</div>
      <h1 className="text-3xl font-bold mb-4">Something went wrong</h1>

      {errorCode && (
        <p className="text-sm font-mono text-gray-500 mb-1">
          [{error}]{errorCode}
        </p>
      )}
      {description && <p className="text-gray-700">{description}</p>}
    </div>
  );
}
