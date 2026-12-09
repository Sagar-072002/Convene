import Link from "next/link";

export default function EventNotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center">
      <h1 className="text-2xl font-semibold text-slate-900">Event not found</h1>
      <p className="max-w-md text-sm text-slate-600">This event does not exist, is not published yet, or is no longer available.</p>
      <Link href="/" className="text-sm font-semibold text-indigo-600 hover:underline">
        Go to Convene
      </Link>
    </main>
  );
}
