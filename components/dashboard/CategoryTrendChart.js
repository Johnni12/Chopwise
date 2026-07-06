"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "@/components/ui/Card";

const COLORS = ["#2563eb", "#0f766e", "#9333ea"];

export default function CategoryTrendChart({ data, categories }) {
  if (!data || data.length === 0 || !categories || categories.length === 0) {
    return (
      <Card>
        <div className="space-y-3 text-center">
          <p className="text-lg font-semibold text-slate-900">No category trend data yet</p>
          <p className="text-sm text-slate-500">
            Track spending trends for your top categories once you add expenses.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Category trends</h2>
          <p className="mt-1 text-sm text-slate-500">
            See how the top categories are changing over the selected range.
          </p>
        </div>
      </div>
      <div style={{ height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 12 }} />
            <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
            <Tooltip formatter={(value) => new Intl.NumberFormat("en-NG", {
              style: "currency",
              currency: "NGN",
              minimumFractionDigits: 2,
            }).format(value)} />
            <Legend />
            {categories.map((categoryKey, index) => (
              <Line
                key={categoryKey}
                type="monotone"
                dataKey={categoryKey}
                stroke={COLORS[index % COLORS.length]}
                strokeWidth={3}
                dot={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
