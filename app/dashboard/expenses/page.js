import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Expense from "@/models/Expense";
import Card from "@/components/ui/Card";
import ExpenseForm from "@/components/dashboard/ExpenseForm";
import ExpenseList from "@/components/dashboard/ExpenseList";

export default async function DashboardExpensesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return null;
  }

  await connectDB();

  const now = new Date();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const rawExpenses = await Expense.find({
    user: session.user.id,
    date: {
      $gte: new Date(year, month - 1, 1),
      $lt: new Date(year, month, 1),
    },
  })
    .sort({ date: -1 })
    .lean();

  const expenses = rawExpenses.map((expense) => ({
    ...expense,
    _id: expense._id?.toString(),
    user: expense.user?.toString?.() ?? expense.user,
    date: expense.date ? new Date(expense.date).toISOString() : null,
    createdAt: expense.createdAt
      ? new Date(expense.createdAt).toISOString()
      : null,
    updatedAt: expense.updatedAt
      ? new Date(expense.updatedAt).toISOString()
      : null,
  }));

  const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Expenses</h1>
        <p className="mt-1 text-sm text-slate-500">
          Log spending and review your expense history.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.8fr]">
        <Card className="order-2 lg:order-1">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">
                Total spent
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                ₦{totalSpent.toFixed(2)}
              </p>
            </div>
          </div>

          <ExpenseList initialExpenses={expenses} />
        </Card>

        <Card className="order-1 lg:order-2">
          <h2 className="text-xl font-semibold text-slate-900">Add expense</h2>
          <p className="mt-2 text-sm text-slate-500">
            Record a new expense and keep your spending history up to date.
          </p>
          <div className="mt-6">
            <ExpenseForm />
          </div>
        </Card>
      </div>
    </div>
  );
}
