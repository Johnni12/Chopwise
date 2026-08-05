"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import BudgetForm from "@/components/dashboard/BudgetForm";

function formatMonth(month) {
  return new Date(2023, month - 1, 1).toLocaleString("default", {
    month: "long",
  });
}

export default function BudgetList({ initialBudgets }) {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const [budgets, setBudgets] = useState(initialBudgets || []);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [total, setTotal] = useState(
    initialBudgets ? initialBudgets.length : 0,
  );
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingBudget, setEditingBudget] = useState(null);
  const router = useRouter();

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pagedBudgets = budgets;

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/budgets?page=${page}&limit=${pageSize}&month=${month}&year=${year}`,
        );
        if (!res.ok) throw new Error("Failed to load budgets");
        const data = await res.json();
        if (!mounted) return;
        setBudgets(
          (data.items || []).map((b) => ({
            ...b,
            _id: b._id?.toString?.() ?? b._id,
          })),
        );
        setTotal(data.total || 0);
      } catch (err) {
        // ignore
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [page, month, year]);

  const handleDelete = async (id) => {
    setDeletingId(id);

    try {
      const response = await fetch("/api/budgets", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Unable to delete budget");
      }

      setBudgets((current) => current.filter((budget) => budget._id !== id));
      toast.success("Budget deleted");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete budget");
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (budget) => {
    setEditingBudget(budget);
  };

  const handleUpdateSuccess = (updatedBudget) => {
    const normalized = {
      ...updatedBudget,
      _id: updatedBudget._id?.toString?.() ?? updatedBudget._id,
    };

    setBudgets((current) =>
      current.map((budget) =>
        budget._id === normalized._id ? normalized : budget,
      ),
    );
    setEditingBudget(null);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      {editingBudget ? (
        <Card>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Edit budget
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Update your budget details and save the changes.
            </p>
          </div>
          <BudgetForm
            initialData={editingBudget}
            onSuccess={handleUpdateSuccess}
            submitLabel="Save changes"
            onCancel={() => setEditingBudget(null)}
          />
        </Card>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-slate-200">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-slate-600">Month</label>
            <select
              value={month}
              onChange={(e) => {
                setMonth(parseInt(e.target.value));
                setPage(1);
              }}
              className="rounded border px-2 py-1"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2023, m - 1, 1).toLocaleString("default", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
            <label className="text-sm text-slate-600">Year</label>
            <select
              value={year}
              onChange={(e) => {
                setYear(parseInt(e.target.value));
                setPage(1);
              }}
              className="rounded border px-2 py-1"
            >
              {Array.from({ length: 3 }, (_, i) => year - 1 + i).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <div className="text-sm text-slate-600">
            {loading ? "Loading..." : `${total} items`}
          </div>
        </div>
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Month</th>
              <th className="px-4 py-3 font-semibold">Amount</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {budgets.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-6 text-center text-sm text-slate-500"
                >
                  No budgets yet. Create one on the right.
                </td>
              </tr>
            ) : (
              pagedBudgets.map((budget) => (
                <tr key={budget._id} className="border-t border-slate-200">
                  <td className="px-4 py-3 text-slate-700">
                    {budget.category}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {formatMonth(budget.month)} {budget.year}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    ₦{budget.amount.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 space-x-2">
                    <Button
                      type="button"
                      variant="secondary"
                      className="px-3 py-1.5"
                      onClick={() => handleEdit(budget)}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="secondary"
                      loading={deletingId === budget._id}
                      className="px-3 py-1.5"
                      onClick={() => handleDelete(budget._id)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {total > pageSize && (
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-slate-600">
            Page {page} of {totalPages}
          </div>
          <div className="flex items-center space-x-2">
            <button
              className="rounded px-3 py-1 text-sm bg-slate-100"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Prev
            </button>
            <button
              className="rounded px-3 py-1 text-sm bg-slate-100"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
