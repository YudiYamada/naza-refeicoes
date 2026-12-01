import { z } from "zod";

export const MealSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  price_cents: z.number().int().nonnegative(),
  created_at: z.string(),
});

export const CreateMealInputSchema = z.object({
  name: z.string().trim().min(1, "Informe o nome da refeição"),
  price_cents: z.number().int().nonnegative("Preço inválido"),
});

export type Meal = z.infer<typeof MealSchema>;
export type CreateMealInput = z.infer<typeof CreateMealInputSchema>;
