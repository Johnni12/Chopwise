"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "@/components/ui/Card";

export default function OverviewChart({ categorySummary }) {
  if (!categorySummary || categorySummary.length === 0) {
    return (
      <Card>
        <div className="space-y-3 text-center">
          <p className="text-lg font-semibold text-slate-900">No spending chart data</p>
          <p className="text-sm text-slate-500">
            Add budgets or expenses for the current month to see spend distribution by category.
          </p>
        </div>
      </Card>
    );
  }

  const chartData = [...categorySummary]
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Spend by category</h2>
          <p className="mt-1 text-sm text-slate-500">
            View your top spending categories for the current month.
          </p>
        </div>
      </div>
      <div style={{ height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 16, right: 8, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="category" tick={{ fill: "#64748b", fontSize: 12 }} />
            <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
            <Tooltip formatter={(value) => new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: "NGN",
              minimumFractionDigits: 2,
            }).format(value)} />
            <Bar dataKey="spent" fill="#2563eb" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
