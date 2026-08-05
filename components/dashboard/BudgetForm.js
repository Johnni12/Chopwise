"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { budgetSchema } from "@/lib/validations";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

const MONTHS = [
  { value: 1, label: "January" },
  { value: 2, label: "February" },
  { value: 3, label: "March" },
  { value: 4, label: "April" },
  { value: 5, label: "May" },
  { value: 6, label: "June" },
  { value: 7, label: "July" },
  { value: 8, label: "August" },
  { value: 9, label: "September" },
  { value: 10, label: "October" },
  { value: 11, label: "November" },
  { value: 12, label: "December" },
];

export default function BudgetForm({
  initialData = null,
  onSuccess,
  submitLabel = "Save budget",
  onCancel,
}) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const defaultValues = useMemo(
    () => ({
      category: initialData?.category ?? EXPENSE_CATEGORIES[0],
      amount: initialData?.amount ?? "",
      month: initialData?.month ?? new Date().getMonth() + 1,
      year: initialData?.year ?? new Date().getFullYear(),
    }),
    [initialData],
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    resolver: zodResolver(budgetSchema),
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  const onSubmit = async (data) => {
    setSubmitting(true);
    const isEditing = Boolean(initialData?.id || initialData?._id);
    const method = isEditing ? "PATCH" : "POST";
    const payload = isEditing
      ? { id: initialData._id ?? initialData.id, ...data }
      : data;

    try {
      const response = await fetch("/api/budgets", {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || "Unable to save budget");
      }

      const budget = await response.json();

      if (onSuccess) {
        onSuccess(budget);
      }

      if (!isEditing) {
        toast.success("Budget created successfully");
        reset({
          category: EXPENSE_CATEGORIES[0],
          amount: "",
          month: new Date().getMonth() + 1,
          year: new Date().getFullYear(),
        });
        router.refresh();
      } else {
        toast.success("Budget updated successfully");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        Category
      </label>
      <select
        {...register("category")}
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
      >
        {EXPENSE_CATEGORIES.map((category) => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
      {errors.category && (
        <p className="text-xs text-red-500">{errors.category.message}</p>
      )}

      <Input
        label="Amount"
        type="number"
        step="0.01"
        placeholder="100"
        {...register("amount")}
        error={errors.amount?.message}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">
            Month
          </label>
          <select
            {...register("month")}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-200"
          >
            {MONTHS.map((month) => (
              <option key={month.value} value={month.value}>
                {month.label}
              </option>
            ))}
          </select>
          {errors.month && (
            <p className="mt-1 text-xs text-red-500">{errors.month.message}</p>
          )}
        </div>

        <div>
          <Input
            label="Year"
            type="number"
            placeholder="2025"
            {...register("year")}
            error={errors.year?.message}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="submit" loading={submitting} className="w-full">
          {submitLabel}
        </Button>
        {initialData && onCancel ? (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            className="w-full"
          >
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
