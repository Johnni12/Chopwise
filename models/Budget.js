import mongoose from "mongoose";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";

const BudgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: EXPENSE_CATEGORIES,
      required: true,
    },
    amount: {
      type: Number,
      required: [true, "Budget amount is required"],
      min: [0, "Amount cannot be negative"],
    },
    month: {
      // 1-12
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true }
);

// A user can only have ONE budget per category per month/year.
// This prevents duplicate budget entries at the database level.
BudgetSchema.index(
  { user: 1, category: 1, month: 1, year: 1 },
  { unique: true }
);

export default mongoose.models.Budget || mongoose.model("Budget", BudgetSchema);
