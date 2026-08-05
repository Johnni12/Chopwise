import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Expense from "@/models/Expense";
import { expenseSchema } from "@/lib/validations";

export async function GET(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  // parse query params for pagination and filtering
  const url = new URL(request.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page")) || 1);
  const limit = Math.max(1, parseInt(url.searchParams.get("limit")) || 10);
  const month = url.searchParams.get("month")
    ? parseInt(url.searchParams.get("month"))
    : null;
  const year = url.searchParams.get("year")
    ? parseInt(url.searchParams.get("year"))
    : null;

  await connectDB();

  const filter = { user: session.user.id };

  if (month && year) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);
    filter.date = { $gte: start, $lt: end };
  }

  const total = await Expense.countDocuments(filter);

  const expenses = await Expense.find(filter)
    .sort({ date: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return NextResponse.json({ items: expenses, total }, { status: 200 });
}

export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = expenseSchema.safeParse(body);

  if (!result.success) {
    const firstError = result.error.errors[0]?.message || "Invalid input";
    return NextResponse.json({ message: firstError }, { status: 400 });
  }

  await connectDB();

  const expense = await Expense.create({
    user: session.user.id,
    title: result.data.title,
    amount: result.data.amount,
    category: result.data.category,
    date: result.data.date,
    notes: result.data.notes,
  });

  return NextResponse.json(expense, { status: 201 });
}

export async function DELETE(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id } = body;

  if (!id) {
    return NextResponse.json(
      { message: "Expense id is required" },
      { status: 400 },
    );
  }

  await connectDB();

  const expense = await Expense.findOneAndDelete({
    _id: id,
    user: session.user.id,
  });

  if (!expense) {
    return NextResponse.json({ message: "Expense not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Deleted" }, { status: 200 });
}

export async function PATCH(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, ...data } = body;
  const result = expenseSchema.safeParse(data);

  if (!id) {
    return NextResponse.json(
      { message: "Expense id is required" },
      { status: 400 },
    );
  }

  if (!result.success) {
    const firstError = result.error.errors[0]?.message || "Invalid input";
    return NextResponse.json({ message: firstError }, { status: 400 });
  }

  await connectDB();

  const expense = await Expense.findOneAndUpdate(
    { _id: id, user: session.user.id },
    {
      title: result.data.title,
      amount: result.data.amount,
      category: result.data.category,
      date: result.data.date,
      notes: result.data.notes,
    },
    { new: true },
  ).lean();

  if (!expense) {
    return NextResponse.json({ message: "Expense not found" }, { status: 404 });
  }

  return NextResponse.json(expense, { status: 200 });
}
