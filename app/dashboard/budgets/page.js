import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Budget from "@/models/Budget";
import Card from "@/components/ui/Card";
import BudgetForm from "@/components/dashboard/BudgetForm";
import BudgetList from "@/components/dashboard/BudgetList";

function formatMonth(month) {
  return new Date(2023, month - 1, 1).toLocaleString("default", {
    month: "long",
  });
}

export default async function DashboardBudgetsPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return null;
  }

  await connectDB();

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const budgets = await Budget.find({ user: session.user.id, month, year })
    .sort({ category: 1 })
    .lean();

  const totalBudget = budgets.reduce((sum, budget) => sum + budget.amount, 0);

  const normalizedBudgets = budgets.map((budget) => ({
    ...budget,
    _id: budget._id?.toString(),
    user: budget.user?.toString?.() ?? budget.user,
    createdAt: budget.createdAt
      ? new Date(budget.createdAt).toISOString()
      : null,
    updatedAt: budget.updatedAt
      ? new Date(budget.updatedAt).toISOString()
      : null,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Budgets</h1>
        <p className="mt-1 text-sm text-slate-500">
          Create and review budgets for upcoming months.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <Card className="order-2 lg:order-1">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">
                Total budgeted
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                ₦{totalBudget.toFixed(2)}
              </p>
            </div>
          </div>

          <BudgetList initialBudgets={normalizedBudgets} />
        </Card>

        <Card className="order-1 lg:order-2">
          <h2 className="text-xl font-semibold text-slate-900">New budget</h2>
          <p className="mt-2 text-sm text-slate-500">
            Add a category budget for the month you want to plan.
          </p>
          <div className="mt-6">
            <BudgetForm />
          </div>
        </Card>
      </div>
    </div>
  );
}
