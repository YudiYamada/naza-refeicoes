import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import {
  advanceOrderStatus,
  createOrder,
  deleteOrder,
  getCurrentOrderDateKey,
  listOrdersForDate,
  updateOrder,
} from "../../../lib/db/repositories/orders.repo";
import { clientsQueryKey } from "../../clients/hooks/use-clients";
import type {
  AdvanceOrderStatusInput,
  CreateOrderInput,
  DeleteOrderInput,
  UpdateOrderInput,
} from "../schemas/order";

export const ordersQueryKey = ["orders"] as const;

function millisecondsUntilNextLocalDay(): number {
  const now = new Date();
  const nextDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    1,
  );

  return Math.max(nextDay.getTime() - now.getTime(), 1000);
}

export function useCurrentOrderDate() {
  const [dateKey, setDateKey] = useState(getCurrentOrderDateKey);

  useEffect(() => {
    const refreshDate = () => setDateKey(getCurrentOrderDateKey());
    const timer = window.setTimeout(
      refreshDate,
      millisecondsUntilNextLocalDay(),
    );

    window.addEventListener("focus", refreshDate);
    document.addEventListener("visibilitychange", refreshDate);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("focus", refreshDate);
      document.removeEventListener("visibilitychange", refreshDate);
    };
  }, [dateKey]);

  return dateKey;
}

export function useOrdersForDate(dateKey: string) {
  return useQuery({
    queryKey: [...ordersQueryKey, dateKey],
    queryFn: () => listOrdersForDate(dateKey),
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateOrderInput) => createOrder(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ordersQueryKey }),
        queryClient.invalidateQueries({ queryKey: clientsQueryKey }),
      ]);
    },
  });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateOrderInput) => updateOrder(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ordersQueryKey }),
        queryClient.invalidateQueries({ queryKey: clientsQueryKey }),
      ]);
    },
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: DeleteOrderInput) => deleteOrder(input),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ordersQueryKey }),
        queryClient.invalidateQueries({ queryKey: clientsQueryKey }),
      ]);
    },
  });
}

export function useAdvanceOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AdvanceOrderStatusInput) =>
      advanceOrderStatus(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ordersQueryKey });
    },
  });
}
