"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";

const monthNames = [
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

export default function AnalyticsControls({
  month,
  year,
  category,
  range,
  currentMonth,
  currentYear,
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState({
    month,
    year,
    category,
    range,
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const query = new URLSearchParams({
      month: String(formState.month),
      year: String(formState.year),
      range: String(formState.range),
    });

    if (formState.category && formState.category !== "All") {
      query.set("category", formState.category);
    }

    startTransition(() => {
      router.push(`/dashboard/analytics?${query.toString()}`);
    });
  };

  const handleChange = (key) => (event) => {
    setFormState((current) => ({
      ...current,
      [key]: event.target.value,
    }));
  };

  const handlePrev = () => {
    const previousDate = new Date(year, month - 2, 1);
    const query = new URLSearchParams({
      month: String(previousDate.getMonth() + 1),
      year: String(previousDate.getFullYear()),
      range: String(range),
    });
    if (category && category !== "All") {
      query.set("category", category);
    }
    startTransition(() => {
      router.push(`/dashboard/analytics?${query.toString()}`);
    });
  };

  const handleNext = () => {
    const nextDate = new Date(year, month, 1);
    const query = new URLSearchParams({
      month: String(nextDate.getMonth() + 1),
      year: String(nextDate.getFullYear()),
      range: String(range),
    });
    if (category && category !== "All") {
      query.set("category", category);
    }
    startTransition(() => {
      router.push(`/dashboard/analytics?${query.toString()}`);
    });
  };

  const handleCurrent = () => {
    const query = new URLSearchParams({
      month: String(currentMonth),
      year: String(currentYear),
      range: String(range),
    });
    if (category && category !== "All") {
      query.set("category", category);
    }
    startTransition(() => {
      router.push(`/dashboard/analytics?${query.toString()}`);
    });
  };

  const showNext = !(month === currentMonth && year === currentYear);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={handlePrev} variant="secondary" disabled={isPending}>
          Prev month
        </Button>
        {showNext ? (
          <Button onClick={handleNext} variant="secondary" disabled={isPending}>
            Next month
          </Button>
        ) : null}
        <Button onClick={handleCurrent} variant="secondary" disabled={isPending}>
          Current month
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2">
        <select
          name="month"
          value={formState.month}
          onChange={handleChange("month")}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
        >
          {monthNames.map((name, index) => (
            <option key={name} value={index + 1}>
              {name}
            </option>
          ))}
        </select>

        <select
          name="year"
          value={formState.year}
          onChange={handleChange("year")}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
        >
          {Array.from({ length: 5 }, (_, index) => currentYear - index).map((optionYear) => (
            <option key={optionYear} value={optionYear}>
              {optionYear}
            </option>
          ))}
        </select>

        <select
          name="category"
          value={formState.category}
          onChange={handleChange("category")}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
        >
          <option value="All">All categories</option>
          {EXPENSE_CATEGORIES.map((categoryOption) => (
            <option key={categoryOption} value={categoryOption}>
              {categoryOption}
            </option>
          ))}
        </select>

        <select
          name="range"
          value={formState.range}
          onChange={handleChange("range")}
          className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 shadow-sm"
        >
          <option value={3}>Last 3 months</option>
          <option value={6}>Last 6 months</option>
          <option value={12}>Last 12 months</option>
        </select>

        <Button type="submit" loading={isPending}>
          Update
        </Button>
      </form>
    </div>
  );
}
