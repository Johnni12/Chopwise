"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "@/components/ui/Card";

const COLORS = [
  "#0f766e",
  "#1d4ed8",
  "#9333ea",
  "#047857",
  "#b91c1c",
  "#ca8a04",
  "#0ea5e9",
];

export default function AnalyticsChart({ categorySummary }) {
  if (!categorySummary || categorySummary.length === 0) {
    return (
      <Card>
        <div className="space-y-3 text-center">
          <p className="text-lg font-semibold text-slate-900">No chart data yet</p>
          <p className="text-sm text-slate-500">
            Add budgets or expenses for the current month, and the spend distribution and budget comparison charts will appear here.
          </p>
        </div>
      </Card>
    );
  }

  const pieData = categorySummary.map((item) => ({
    name: item.category,
    value: item.spent,
  }));

  const barData = categorySummary.map((item) => ({
    category: item.category,
    Spent: item.spent,
    Budget: item.budget,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Spend distribution</h2>
            <p className="mt-1 text-sm text-slate-500">
              See how your spending is divided across categories.
            </p>
          </div>
        </div>
        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={3}
                label={(entry) => `${entry.name}`}
              >
                {pieData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: "NGN",
                minimumFractionDigits: 2,
              }).format(value)} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Budget vs spend</h2>
            <p className="mt-1 text-sm text-slate-500">
              Compare actual spending against budgets by category.
            </p>
          </div>
        </div>
        <div style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barData} margin={{ top: 20, right: 16, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="category" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip formatter={(value) => new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: "NGN",
                minimumFractionDigits: 2,
              }).format(value)} />
              <Legend />
              <Bar dataKey="Budget" fill="#0f766e" />
              <Bar dataKey="Spent" fill="#1d4ed8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
