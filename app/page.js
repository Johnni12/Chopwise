import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";

export default async function Home() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 py-12 text-slate-900">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-slate-500">ChopWise</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-tight text-slate-900 sm:text-6xl">
          Budget and expense tracking made simple.
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-600">
          Sign in to manage budgets, track expenses, and review your analytics in one streamlined dashboard.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
        <Link
          href="/login"
          className="rounded-full bg-slate-900 px-8 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Sign in
        </Link>
        <Link
          href="/register"
          className="rounded-full border border-slate-300 bg-white px-8 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-400"
        >
          Create account
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-left shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Budgets</h2>
          <p className="mt-2 text-sm text-slate-600">
            Plan your monthly spending by category and keep your finances aligned.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-left shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Expenses</h2>
          <p className="mt-2 text-sm text-slate-600">
            Log transactions fast and review what you’ve spent each month.
          </p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 text-left shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Analytics</h2>
          <p className="mt-2 text-sm text-slate-600">
            See spending trends, category breakdowns, and budget coverage at a glance.
          </p>
        </div>
      </div>
    </main>
  );
}
