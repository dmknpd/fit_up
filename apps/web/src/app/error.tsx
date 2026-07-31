'use client';

export default function RootError() {
  return (
    <div className="w-full max-w-lg bg-mint-50 p-8 rounded-lg text-center">
      <div className="mb-4 text-5xl">⚠️</div>
      <h1 className="text-3xl font-bold mb-4">Something went wrong</h1>
    </div>
  );
}
