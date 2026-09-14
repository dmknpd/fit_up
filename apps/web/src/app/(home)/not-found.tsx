export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-lg bg-card p-8 rounded-lg text-center">
        <h1 className="text-3xl font-bold mb-4">Page not found</h1>
        <p className="text-muted-foreground">
          The page you are looking for doesn&apos;t exist or you don&apos;t have
          access to it.
        </p>
      </div>
    </div>
  );
}
