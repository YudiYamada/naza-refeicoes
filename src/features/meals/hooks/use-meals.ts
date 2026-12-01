import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createMeal,
  listMeals,
} from "../../../lib/db/repositories/meals.repo";
import type { CreateMealInput } from "../schemas/meal";

export const mealsQueryKey = ["meals"] as const;

export function useMeals() {
  return useQuery({
    queryKey: mealsQueryKey,
    queryFn: listMeals,
  });
}

export function useCreateMeal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateMealInput) => createMeal(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mealsQueryKey });
    },
  });
}
