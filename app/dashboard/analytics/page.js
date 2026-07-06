import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Budget from "@/models/Budget";
import Expense from "@/models/Expense";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import Card from "@/components/ui/Card";
import AnalyticsControls from "@/components/dashboard/AnalyticsControls";
import AnalyticsChart from "@/components/dashboard/AnalyticsChart";
import CategoryTrendChart from "@/components/dashboard/CategoryTrendChart";
import TrendChart from "@/components/dashboard/TrendChart";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTH_SHORT_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatCurrency(value) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
  }).format(value);
}

function formatMonth(month) {
  return MONTH_NAMES[month - 1] || "";
}

export default async function DashboardAnalyticsPage({ searchParams }) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/login");
  }

  await connectDB();

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const params = await searchParams;
  const requestedMonth = Number(params?.month);
  const requestedYear = Number(params?.year);
  const requestedCategory = String(params?.category || "").trim();
  const requestedRange = Number(params?.range);

  const isRequestedYearValid =
    Number.isInteger(requestedYear) && requestedYear >= 2000 && requestedYear <= currentYear;

  const month =
    Number.isInteger(requestedMonth) && requestedMonth >= 1 && requestedMonth <= 12 &&
    isRequestedYearValid &&
    !(requestedYear === currentYear && requestedMonth > currentMonth)
      ? requestedMonth
      : currentMonth;

  const year = isRequestedYearValid ? requestedYear : currentYear;

  const category = EXPENSE_CATEGORIES.includes(requestedCategory)
    ? requestedCategory
    : "All";

  const rangeOptions = [3, 6, 12];
  const range = rangeOptions.includes(requestedRange) ? requestedRange : 6;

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

  const historyStart = new Date(year, month - range, 1);
  const historyData = await Expense.find({
    user: session.user.id,
    date: { $gte: historyStart, $lt: new Date(year, month, 1) },
  }).lean();

  const previousDate = new Date(year, month - 2, 1);
  const prevMonth = previousDate.getMonth() + 1;
  const prevYear = previousDate.getFullYear();

  const [previousBudgets, previousExpenses] = await Promise.all([
    Budget.find({ user: session.user.id, month: prevMonth, year: prevYear }).lean(),
    Expense.find({
      user: session.user.id,
      date: {
        $gte: new Date(prevYear, prevMonth - 1, 1),
        $lt: new Date(prevYear, prevMonth, 1),
      },
    }).lean(),
  ]);

  const totalBudgeted = budgets.reduce((sum, budget) => sum + budget.amount, 0);
  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const remaining = totalBudgeted - totalSpent;
  const budgetCoverage = totalBudgeted ? Math.min((totalSpent / totalBudgeted) * 100, 100) : 0;
  const recentBudgetedCategories = budgets.length;
  const onTrack = remaining >= 0;

  const previousBudgeted = previousBudgets.reduce((sum, budget) => sum + budget.amount, 0);
  const previousSpent = previousExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const previousRemaining = previousBudgeted - previousSpent;
  const spentDiff = totalSpent - previousSpent;
  const budgetDiff = totalBudgeted - previousBudgeted;
  const remainingDiff = remaining - previousRemaining;
  const diffClass = (value) => (value >= 0 ? "text-emerald-600" : "text-rose-600");
  const diffPrefix = (value) => (value >= 0 ? "+" : "");
  const selectedCategoryLabel = category === "All" ? "All categories" : category;
  const selectedRangeLabel = range === 3 ? "Last 3 months" : range === 12 ? "Last 12 months" : "Last 6 months";

  const categorySummary = EXPENSE_CATEGORIES.map((categoryKey) => {
    const categorySpent = expenses
      .filter((expense) => expense.category === categoryKey)
      .reduce((sum, expense) => sum + expense.amount, 0);
    const categoryBudget = budgets
      .filter((budget) => budget.category === categoryKey)
      .reduce((sum, budget) => sum + budget.amount, 0);

    return {
      category: categoryKey,
      spent: categorySpent,
      budget: categoryBudget,
      remaining: categoryBudget - categorySpent,
    };
  })
    .filter((item) => item.spent > 0 || item.budget > 0)
    .filter((item) => category === "All" || item.category === category);

  const topCategories = [...categorySummary]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 3);
  const expenseCategories = categorySummary.filter((item) => item.spent > 0).length;
  const overspentCategories = categorySummary.filter((item) => item.spent > item.budget);

  const selectedTrendCategories =
    category === "All"
      ? [...categorySummary]
          .sort((a, b) => b.spent - a.spent)
          .slice(0, 3)
          .map((item) => item.category)
      : [category];

  const historyTotals = Array.from({ length: range }, (_, index) => {
    const cur = new Date(year, month - range + index, 1);
    return {
      month: cur.getMonth() + 1,
      year: cur.getFullYear(),
    };
  });

  const selectedMonthLabel = formatMonth(month);
  const trendData = historyTotals.map(({ month: m, year: y }) => {
    const label = `${MONTH_SHORT_NAMES[m - 1]} ${String(y).slice(-2)}`;
    const monthTotal = historyData
      .filter((expense) => {
        const date = new Date(expense.date);
        return date.getFullYear() === y && date.getMonth() + 1 === m;
      })
      .reduce((sum, expense) => sum + expense.amount, 0);

    return {
      label,
      spent: monthTotal,
    };
  });

  const categoryTrendData = historyTotals.map(({ month: m, year: y }) => {
    const label = `${MONTH_SHORT_NAMES[m - 1]} ${String(y).slice(-2)}`;
    const row = { label };

    selectedTrendCategories.forEach((categoryKey) => {
      const monthlyTotal = historyData
        .filter((expense) => {
          const date = new Date(expense.date);
          return date.getFullYear() === y && date.getMonth() + 1 === m && expense.category === categoryKey;
        })
        .reduce((sum, expense) => sum + expense.amount, 0);

      row[categoryKey] = monthlyTotal;
    });

    return row;
  });

  const highestOverspentCategory = overspentCategories
    .sort((a, b) => b.spent - a.spent)[0] || null;

  const warningMessage = highestOverspentCategory
    ? `${highestOverspentCategory.category} is over budget by ${formatCurrency(
        highestOverspentCategory.spent - highestOverspentCategory.budget
      )}`
    : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review spending performance and budget coverage for the selected month.
          </p>
        </div>

        <AnalyticsControls
          month={month}
          year={year}
          category={category}
          range={range}
          currentMonth={currentMonth}
          currentYear={currentYear}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
        <div>
          <p className="text-sm text-slate-500">Viewing</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {selectedMonthLabel} {year} · {selectedCategoryLabel} · {selectedRangeLabel}
          </p>
        </div>
      </div>

      {(budgets.length === 0 && expenses.length === 0) ? (
        <Card className="rounded-3xl border-dashed border-slate-300 bg-slate-50 text-center">
          <p className="text-lg font-semibold text-slate-900">No analytics data yet</p>
          <p className="mt-2 text-sm text-slate-500">
            Add your first budget or expense entry to start tracking spending trends and category performance.
          </p>
        </Card>
      ) : null}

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
          <p className="text-sm text-slate-500">Remaining budget</p>
          <p className={`mt-2 text-2xl font-bold ${remaining < 0 ? "text-rose-600" : "text-slate-900"}`}>
            {formatCurrency(remaining)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Budget coverage</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{Math.round(budgetCoverage)}%</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Spent vs last month</p>
          <p className={`mt-2 text-2xl font-bold ${diffClass(spentDiff)}`}>{formatCurrency(totalSpent)}</p>
          <p className={`mt-1 text-sm ${diffClass(spentDiff)}`}>
            {diffPrefix(spentDiff)}{formatCurrency(spentDiff)} vs {formatMonth(prevMonth)} {prevYear}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Budget change</p>
          <p className={`mt-2 text-2xl font-bold ${diffClass(budgetDiff)}`}>{formatCurrency(totalBudgeted)}</p>
          <p className={`mt-1 text-sm ${diffClass(budgetDiff)}`}>
            {diffPrefix(budgetDiff)}{formatCurrency(budgetDiff)} vs {formatMonth(prevMonth)} {prevYear}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Remaining change</p>
          <p className={`mt-2 text-2xl font-bold ${diffClass(remainingDiff)}`}>{formatCurrency(remaining)}</p>
          <p className={`mt-1 text-sm ${diffClass(remainingDiff)}`}>
            {diffPrefix(remainingDiff)}{formatCurrency(remainingDiff)} vs {formatMonth(prevMonth)} {prevYear}
          </p>
        </Card>
      </div>

      {warningMessage ? (
        <Card className="border-rose-200 bg-rose-50">
          <p className="text-sm font-semibold text-rose-700">Overspending alert</p>
          <p className="mt-2 text-lg font-bold text-rose-900">{warningMessage}</p>
          <p className="mt-1 text-sm text-rose-700">
            Review the listed category budgets or adjust your spending plan for this month.
          </p>
        </Card>
      ) : (
        <Card className="border-slate-200 bg-slate-50">
          <p className="text-sm font-semibold text-slate-700">Spend alert</p>
          <p className="mt-2 text-lg font-bold text-slate-900">No major overspending detected</p>
          <p className="mt-1 text-sm text-slate-500">
            Your spending is currently within budget for selected categories.
          </p>
        </Card>
      )}

      <TrendChart data={trendData} />
      <CategoryTrendChart data={categoryTrendData} categories={selectedTrendCategories} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Status</p>
          <p className={`mt-2 text-2xl font-bold ${onTrack ? "text-emerald-600" : "text-rose-600"}`}>
            {onTrack ? "On track" : "Over budget"}
          </p>
          <p className="mt-2 text-sm text-slate-500">
            {onTrack ? "You are under budget for this month." : "You are spending more than planned."}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Budgeted categories</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{recentBudgetedCategories}</p>
          <p className="mt-2 text-sm text-slate-500">Categories with at least one planned budget.</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Categories spent</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">{expenseCategories}</p>
          <p className="mt-2 text-sm text-slate-500">Categories with recorded expenses this month.</p>
        </Card>
      </div>

      <AnalyticsChart categorySummary={categorySummary} />

      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Category breakdown</h2>
              <p className="mt-1 text-sm text-slate-500">
                Compare spending to planned budgets for the selected month.
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs uppercase tracking-[0.2em] text-slate-600">
              {formatMonth(month)} {year}
            </span>
          </div>

          {categorySummary.length === 0 ? (
            <p className="text-sm text-slate-500">No budget or expense data yet for this month.</p>
          ) : (
            <div className="space-y-4">
              {categorySummary.map((item) => (
                <div key={item.category} className="rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{item.category}</p>
                      <p className="text-sm text-slate-500">
                        {formatCurrency(item.spent)} spent · {formatCurrency(item.budget)} budgeted
                      </p>
                    </div>
                    <div className="text-right text-sm font-semibold text-slate-900">
                      {item.remaining >= 0 ? "+" : ""}{formatCurrency(item.remaining)}
                    </div>
                  </div>
                  <div className="mt-3 space-y-2">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Spend vs budget</div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${item.spent > item.budget ? "bg-rose-500" : "bg-slate-900"}`}
                        style={{ width: item.budget ? `${Math.min((item.spent / item.budget) * 100, 100)}%` : "100%" }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Top spending categories</h2>
            <p className="mt-1 text-sm text-slate-500">
              Your three highest expense categories this month.
            </p>
          </div>
          {topCategories.length === 0 ? (
            <p className="text-sm text-slate-500">No spending data yet for this month.</p>
          ) : (
            <div className="space-y-4">
              {topCategories.map((category) => (
                <div key={category.category} className="rounded-3xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-900">{category.category}</p>
                      <p className="text-sm text-slate-500">{formatCurrency(category.spent)} spent</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-900">{category.budget ? `${Math.round((category.spent / category.budget) * 100)}%` : "—"}</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                    <div
                      className="h-full rounded-full bg-slate-900"
                      style={{ width: `${Math.min((category.spent / Math.max(category.budget, 1)) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
