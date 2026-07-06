"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import ExpenseForm from "@/components/dashboard/ExpenseForm";

function formatDate(dateValue) {
  const date = new Date(dateValue);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  const year = date.getUTCFullYear();
  return `${month}/${day}/${year}`;
}

export default function ExpenseList({ initialExpenses }) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [deletingId, setDeletingId] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const router = useRouter();

  const handleDelete = async (id) => {
    setDeletingId(id);

    try {
      const response = await fetch("/api/expenses", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Unable to delete expense");
      }

      setExpenses((current) => current.filter((expense) => expense._id !== id));
      toast.success("Expense deleted");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to delete expense");
    } finally {
      setDeletingId(null);
    }
  };

  const handleEdit = (expense) => {
    setEditingExpense(expense);
  };

  const handleUpdateSuccess = (updatedExpense) => {
    setExpenses((current) =>
      current.map((expense) =>
        expense._id === updatedExpense._id
          ? { ...updatedExpense, date: updatedExpense.date ? new Date(updatedExpense.date).toISOString() : null }
          : expense
      )
    );
    setEditingExpense(null);
  };

  return (
    <div className="space-y-6">
      {editingExpense ? (
        <Card>
          <div className="mb-4">
            <h2 className="text-lg font-semibold text-slate-900">Edit Expense</h2>
            <p className="mt-1 text-sm text-slate-500">Update the expense details and save your changes.</p>
          </div>
          <ExpenseForm
            initialData={editingExpense}
            onSuccess={handleUpdateSuccess}
            submitLabel="Save changes"
            onCancel={() => setEditingExpense(null)}
          />
        </Card>
      ) : null}

      <div className="overflow-hidden rounded-3xl border border-slate-200">
      <table className="min-w-full border-collapse text-left text-sm">
        <thead className="bg-slate-100 text-slate-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Title</th>
            <th className="px-4 py-3 font-semibold">Category</th>
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold">Amount</th>
            <th className="px-4 py-3 font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-sm text-slate-500">
                No expenses recorded yet.
              </td>
            </tr>
          ) : (
            expenses.map((expense) => (
              <tr key={expense._id} className="border-t border-slate-200">
                <td className="px-4 py-3 text-slate-700">{expense.title}</td>
                <td className="px-4 py-3 text-slate-700">{expense.category}</td>
                <td className="px-4 py-3 text-slate-700">
                  {formatDate(expense.date)}
                </td>
                <td className="px-4 py-3 font-semibold text-slate-900">
                  ₦{expense.amount.toFixed(2)}
                </td>
                <td className="px-4 py-3 space-x-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="px-3 py-1.5"
                    onClick={() => handleEdit(expense)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    loading={deletingId === expense._id}
                    className="px-3 py-1.5"
                    onClick={() => handleDelete(expense._id)}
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
  </div>
  );
}
