import { z } from "zod";

import {
  type CreateMealInput,
  CreateMealInputSchema,
  type Meal,
  MealSchema,
} from "../../../features/meals/schemas/meal";
import { getDb } from "../client";

export async function listMeals(): Promise<Meal[]> {
  const db = await getDb();
  const rows = await db.select<unknown[]>(
    "SELECT id, name, price_cents, created_at FROM meals ORDER BY id DESC",
  );

  return z.array(MealSchema).parse(rows);
}

export async function createMeal(rawInput: CreateMealInput): Promise<void> {
  const input = CreateMealInputSchema.parse(rawInput);
  const db = await getDb();

  await db.execute("INSERT INTO meals (name, price_cents) VALUES ($1, $2)", [
    input.name,
    input.price_cents,
  ]);
}
