import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Budget from "@/models/Budget";
import Expense from "@/models/Expense";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import Card from "@/components/ui/Card";
import OverviewChart from "@/components/dashboard/OverviewChart";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(value);
}

function getTopCategories(expenses, budgets) {
  const categoryTotals = EXPENSE_CATEGORIES.map((category) => {
    const spent = expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0);
    const budget = budgets
      .filter((budget) => budget.category === category)
      .reduce((sum, budget) => sum + budget.amount, 0);

    return { category, spent, budget, remaining: budget - spent };
  });

  return categoryTotals
    .filter((item) => item.spent > 0 || item.budget > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);
}

export default async function DashboardOverviewPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  const firstName = session.user.name?.split(" ")[0] || "there";

  await connectDB();

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const [budgets, expenses] = await Promise.all([
    Budget.find({ user: session.user.id, month, year }).lean(),
    Expense.find({
      user: session.user.id,
      date: {
        $gte: new Date(year, month - 1, 1),
        $lt: new Date(year, month, 1),
      },
    }).lean(),
  ]);

  const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const remaining = totalBudgeted - totalSpent;
  const budgetCoverage = totalBudgeted ? Math.min((totalSpent / totalBudgeted) * 100, 100) : 0;
  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);
  const topCategories = getTopCategories(expenses, budgets);
  const categorySummary = EXPENSE_CATEGORIES.map((category) => {
    const spent = expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + expense.amount, 0);
    const budget = budgets
      .filter((budget) => budget.category === category)
      .reduce((sum, budget) => sum + budget.amount, 0);

    return {
      category,
      spent,
      budget,
      remaining: budget - spent,
    };
  }).filter((item) => item.spent > 0 || item.budget > 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {firstName} 👋
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Here&apos;s a snapshot of your finances.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <p className="text-sm text-slate-500">Total spent</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatCurrency(totalSpent)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Total budgeted</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{formatCurrency(totalBudgeted)}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Remaining</p>
          <p className={`mt-2 text-2xl font-bold ${remaining < 0 ? "text-rose-600" : "text-slate-900"}`}>
            {formatCurrency(remaining)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Budget coverage</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{Math.round(budgetCoverage)}%</p>
        </Card>
      </div>

      <OverviewChart categorySummary={categorySummary} />

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.8fr]">
        <Card>
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Monthly progress</h2>
              <p className="mt-1 text-sm text-slate-500">Track your current month spending and budget health.</p>
            </div>
            <div className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
              {budgets.length} budget{budgets.length === 1 ? "" : "s"}
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-full bg-slate-200 p-1">
              <div
                className="h-3 rounded-full bg-slate-900"
                style={{ width: `${budgetCoverage}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-500">
              <div>
                <p className="font-medium text-slate-900">Expense entries</p>
                <p>{expenses.length}</p>
              </div>
              <div>
                <p className="font-medium text-slate-900">Top category</p>
                <p>{topCategories[0]?.category ?? "N/A"}</p>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Recent expenses</h3>
            {recentExpenses.length === 0 ? (
              <p className="text-sm text-slate-500">No expenses recorded for this month yet.</p>
            ) : (
              <div className="space-y-3">
                {recentExpenses.map((expense) => (
                  <div key={expense._id} className="flex items-center justify-between rounded-3xl border border-slate-200 bg-white px-4 py-3">
                    <div>
                      <p className="font-medium text-slate-900">{expense.title}</p>
                      <p className="text-xs text-slate-500">{expense.category}</p>
                    </div>
                    <p className="font-semibold text-slate-900">{formatCurrency(expense.amount)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-slate-900">Quick actions</h2>
            <p className="mt-1 text-sm text-slate-500">Jump directly to budgets or add expenses with a single click.</p>
          </div>
          <div className="flex flex-col gap-3">
            <Link
              href="/dashboard/budgets"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Manage budgets
            </Link>
            <Link
              href="/dashboard/expenses"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              Review expenses
            </Link>
            <Link
              href="/dashboard/analytics"
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
            >
              View analytics
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
