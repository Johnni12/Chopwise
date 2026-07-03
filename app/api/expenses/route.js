import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Expense from "@/models/Expense";
import { expenseSchema } from "@/lib/validations";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const expenses = await Expense.find({ user: session.user.id })
    .sort({ date: -1 })
    .lean();

  return NextResponse.json(expenses, { status: 200 });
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
    return NextResponse.json({ message: "Expense id is required" }, { status: 400 });
  }

  await connectDB();

  const expense = await Expense.findOneAndDelete({ _id: id, user: session.user.id });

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
    return NextResponse.json({ message: "Expense id is required" }, { status: 400 });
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
    { new: true }
  ).lean();

  if (!expense) {
    return NextResponse.json({ message: "Expense not found" }, { status: 404 });
  }

  return NextResponse.json(expense, { status: 200 });
}
