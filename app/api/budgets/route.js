import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import Budget from "@/models/Budget";
import { budgetSchema } from "@/lib/validations";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const budgets = await Budget.find({ user: session.user.id })
    .sort({ year: -1, month: -1, category: 1 })
    .lean();

  return NextResponse.json(budgets, { status: 200 });
}

export async function POST(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = budgetSchema.safeParse(body);

  if (!result.success) {
    const firstError = result.error.errors[0]?.message || "Invalid input";
    return NextResponse.json({ message: firstError }, { status: 400 });
  }

  await connectDB();

  try {
    const budget = await Budget.create({
      user: session.user.id,
      category: result.data.category,
      amount: result.data.amount,
      month: result.data.month,
      year: result.data.year,
    });

    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        { message: "A budget already exists for that category and month." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to create budget. Please try again." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id, ...data } = body;
  const result = budgetSchema.safeParse(data);

  if (!id) {
    return NextResponse.json({ message: "Budget id is required" }, { status: 400 });
  }

  if (!result.success) {
    const firstError = result.error.errors[0]?.message || "Invalid input";
    return NextResponse.json({ message: firstError }, { status: 400 });
  }

  await connectDB();

  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: id, user: session.user.id },
      {
        category: result.data.category,
        amount: result.data.amount,
        month: result.data.month,
        year: result.data.year,
      },
      { new: true }
    ).lean();

    if (!budget) {
      return NextResponse.json({ message: "Budget not found" }, { status: 404 });
    }

    return NextResponse.json(budget, { status: 200 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        { message: "A budget already exists for that category and month." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to update budget. Please try again." },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id } = body;

  if (!id) {
    return NextResponse.json({ message: "Budget id is required" }, { status: 400 });
  }

  await connectDB();

  const budget = await Budget.findOneAndDelete({ _id: id, user: session.user.id });

  if (!budget) {
    return NextResponse.json({ message: "Budget not found" }, { status: 404 });
  }

  return NextResponse.json({ message: "Deleted" }, { status: 200 });
}
