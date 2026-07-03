import { z } from "zod";
import { EXPENSE_CATEGORIES } from "@/lib/constants/categories";

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters").max(50),
    email: z.string().email("Enter a valid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const expenseSchema = z.object({
  title: z.string().min(1, "Title is required").max(100),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  category: z.enum(EXPENSE_CATEGORIES, {
    errorMap: () => ({ message: "Select a valid category" }),
  }),
  date: z.coerce.date(),
  notes: z.string().max(500).optional().or(z.literal("")),
});

export const budgetSchema = z.object({
  category: z.enum(EXPENSE_CATEGORIES, {
    errorMap: () => ({ message: "Select a valid category" }),
  }),
  amount: z.coerce.number().positive("Budget amount must be greater than 0"),
  month: z.coerce.number().int().min(1).max(12),
  year: z.coerce.number().int().min(2000).max(2100),
});
