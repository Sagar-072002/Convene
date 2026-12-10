import Link from "next/link";

export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
      <h1 className="text-xl font-semibold text-slate-900">Not found</h1>
      <p className="max-w-md text-sm text-slate-600">This page does not exist, or it belongs to another organization.</p>
      <Link href="/dashboard" className="text-sm font-semibold text-indigo-600 hover:underline">
        Back to the dashboard
      </Link>
    </div>
  );
}
